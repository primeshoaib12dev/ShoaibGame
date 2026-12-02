import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CITY_AIRPORT_RUNWAY,
  CITY_BOUNDS,
  CITY_BUILDINGS,
  CITY_EXT_GARAGE_POS,
  CITY_HOME_DOOR_POS,
  CITY_HORIZONTAL_ROADS,
  CITY_NPCS,
  CITY_POOL_POS,
  CITY_VERTICAL_ROADS,
  DEFAULT_GAME_SAVE,
  DEFAULT_PARTNER_STATE,
  GF_DIALOGUE_TREE,
  HOUSE_BATH_POS,
  HOUSE_BOUNDS,
  HOUSE_DOOR_POS,
  HOUSE_DRESSING_POS,
  HOUSE_GF_POS,
  HOUSE_KITCHEN_POS,
  HOUSE_SOFA_SIT_POS,
  HOUSE_TV_POS,
  RESIDENTIAL_VILLAS,
  SpawnedCar,
  VICE_SKYLINE_BLOCKS,
  applyStickDeadzone,
  clampCameraZoomFactor,
  clampDt,
  clampTouchSensitivity,
  computeDayNightAtmosphere,
  computeJumpHeight,
  cycleCameraMode,
  cycleDesiRadioStation,
  DESI_RADIO_STATIONS,
  detectNearbyInteraction,
  getCameraModeLabel,
  getGraphicsSettings,
  getInteractionMenuOptions,
  movePlayerWithObstacles,
  normalizeJoystickVector,
  orderCarFromCatalog,
  parseGamepadInput,
  proposeAndMarryNpc,
  resolveCharacterClipState,
  SHAADI_BARAT_POS,
  stepCarPhysics,
  stepCarPhysicsWithAccident,
  unlockOrEquipOutfit,
} from './worldLogic';
import {
  checkBlasterHit,
  checkRacerCollision,
  clampRacerLane,
  computeMiniGameCoinReward,
  stepBlasterTargets,
  stepRacerEntities,
} from './miniGameLogic';

test('clampDt caps huge frame steps to <= 0.05s', () => {
  assert.equal(clampDt(0.5), 0.05);
  assert.equal(clampDt(-1), 0);
  assert.equal(clampDt(0.016), 0.016);
});

test('unlockOrEquipOutfit unlocks affordable outfits and rejects too expensive ones', () => {
  const richSave = { ...DEFAULT_GAME_SAVE, coins: 500 };
  const res1 = unlockOrEquipOutfit(richSave, 'outfit-mafia'); // price 400
  assert.equal(res1.status, 'unlocked');
  assert.equal(res1.save.coins, 100);
  assert.equal(res1.save.selectedOutfitId, 'outfit-mafia');

  // Re-equipping owned outfit costs 0 coins
  const res2 = unlockOrEquipOutfit(res1.save, 'outfit-varsity');
  assert.equal(res2.status, 'equipped');
  assert.equal(res2.save.coins, 100);

  // Too expensive
  const res3 = unlockOrEquipOutfit(res2.save, 'outfit-boss'); // price 1000
  assert.equal(res3.status, 'insufficient_coins');
  assert.equal(res3.save.coins, 100);
});

test('orderCarFromCatalog deducts coins once and delivers car', () => {
  const save = { ...DEFAULT_GAME_SAVE, coins: 500, ownedCarIds: ['car-lamborghini'] };
  const res = orderCarFromCatalog(save, 'car-amber-bike'); // price 350
  assert.equal(res.status, 'ordered');
  assert.equal(res.save.coins, 150);
  assert.ok(res.save.ownedCarIds.includes('car-amber-bike'));

  // Re-ordering owned car is free
  const resFree = orderCarFromCatalog(res.save, 'car-amber-bike');
  assert.equal(resFree.status, 'ordered');
  assert.equal(resFree.save.coins, 150);
});

test('detectNearbyInteraction detects GF, TV, Doors, Sofa, and City Cars', () => {
  const nearGf = detectNearbyInteraction({
    zone: 'house',
    playerX: HOUSE_GF_POS.x + 15,
    playerY: HOUSE_GF_POS.y,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearGf.type, 'gf');

  const nearTv = detectNearbyInteraction({
    zone: 'house',
    playerX: HOUSE_TV_POS.x,
    playerY: HOUSE_TV_POS.y + 40,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearTv.type, 'tv');

  const nearSofa = detectNearbyInteraction({
    zone: 'house',
    playerX: HOUSE_SOFA_SIT_POS.x,
    playerY: HOUSE_SOFA_SIT_POS.y,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearSofa.type, 'sofa');
  assert.equal(nearSofa.menuKind, 'sofa');

  const whileSitting = detectNearbyInteraction({
    zone: 'house',
    playerX: HOUSE_SOFA_SIT_POS.x,
    playerY: HOUSE_SOFA_SIT_POS.y,
    drivingCarId: null,
    cars: [],
    isSitting: 'sofa',
  });
  assert.equal(whileSitting.type, 'sofa');
  assert.equal(whileSitting.menuKind, 'sofa');

  const nearExit = detectNearbyInteraction({
    zone: 'house',
    playerX: HOUSE_DOOR_POS.x,
    playerY: HOUSE_DOOR_POS.y - 20,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearExit.type, 'door_exit');

  const nearHome = detectNearbyInteraction({
    zone: 'city',
    playerX: CITY_HOME_DOOR_POS.x,
    playerY: CITY_HOME_DOOR_POS.y + 10,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearHome.type, 'door_enter');

  const sampleCar: SpawnedCar = {
    instanceId: 'car-1',
    catalogId: 'car-obsidian-gtr',
    name: 'Obsidian GT-R',
    color: '#111',
    accent: '#f5a623',
    maxSpeed: 340,
    x: 600,
    y: 400,
    angle: 0,
    speed: 0,
  };
  const nearCar = detectNearbyInteraction({
    zone: 'city',
    playerX: 615,
    playerY: 410,
    drivingCarId: null,
    cars: [sampleCar],
  });
  assert.equal(nearCar.type, 'car');
  assert.equal(nearCar.targetId, 'car-1');
});

test('movePlayerWithObstacles and stepCarPhysics keep actors out of buildings', () => {
  // Building 0 is at x: 120..380, y: 110..280
  const moved = movePlayerWithObstacles(
    110,
    180,
    600,
    0,
    0.05,
    16,
    CITY_BOUNDS,
    CITY_BUILDINGS
  );
  // Should be pushed back outside x <= 120 - 16 = 104
  assert.ok(moved.x <= 105);

  const car: SpawnedCar = {
    instanceId: 'c1',
    catalogId: 'car-obsidian-gtr',
    name: 'Obsidian GT-R',
    color: '#111',
    accent: '#f5a623',
    maxSpeed: 340,
    x: 450,
    y: 420,
    angle: 0,
    speed: 0,
  };
  const nextCar = stepCarPhysics(car, 1, 0, 0.05, CITY_BOUNDS, CITY_BUILDINGS);
  assert.ok(nextCar.speed > 0);
  assert.ok(nextCar.x > car.x);
});

test('camera mode cycling, labels, and touch sensitivity clamping work properly', () => {
  assert.equal(cycleCameraMode('third_person'), 'first_person');
  assert.equal(cycleCameraMode('first_person'), 'second_person');
  assert.equal(cycleCameraMode('second_person'), 'third_person');

  assert.equal(getCameraModeLabel('first_person'), '1st Person');
  assert.equal(getCameraModeLabel('second_person'), '2nd Person');
  assert.equal(getCameraModeLabel('third_person'), '3rd Person');

  assert.equal(clampTouchSensitivity(0.1), 0.4);
  assert.equal(clampTouchSensitivity(5.0), 2.5);
  assert.equal(clampTouchSensitivity(1.36), 1.4);
});

test('normalizeJoystickVector handles deadzone and clamps maximum radius', () => {
  const dead = normalizeJoystickVector(2, 2, 48, 0.12);
  assert.equal(dead.x, 0);
  assert.equal(dead.y, 0);
  assert.equal(dead.magnitude, 0);

  const fullRight = normalizeJoystickVector(120, 0, 48, 0.12);
  assert.ok(Math.abs(fullRight.x - 1) < 1e-6);
  assert.equal(fullRight.y, 0);
  assert.ok(Math.abs(fullRight.magnitude - 1) < 1e-6);

  const diag = normalizeJoystickVector(34, -34, 48, 0.12);
  assert.ok(diag.x > 0 && diag.y < 0);
  assert.ok(diag.magnitude <= 1.0001);
});

test('detectNearbyInteraction detects dressing room, shower bath, and city NPCs', () => {
  const nearDress = detectNearbyInteraction({
    zone: 'house',
    mansionFloor: 2,
    playerX: HOUSE_DRESSING_POS.x,
    playerY: HOUSE_DRESSING_POS.y,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearDress.type, 'dressing');

  const nearBath = detectNearbyInteraction({
    zone: 'house',
    mansionFloor: 1,
    playerX: HOUSE_BATH_POS.x,
    playerY: HOUSE_BATH_POS.y,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearBath.type, 'bathroom');
  assert.equal(nearBath.menuKind, 'bathroom');

  const nearNpc = detectNearbyInteraction({
    zone: 'city',
    playerX: CITY_NPCS[0].x + 10,
    playerY: CITY_NPCS[0].y,
    drivingCarId: null,
    cars: [],
    npcs: CITY_NPCS,
  });
  assert.equal(nearNpc.type, 'npc');
  assert.equal(nearNpc.targetId, CITY_NPCS[0].id);
});

test('stepCarPhysicsWithAccident triggers crash and bounce on high-speed impact', () => {
  const fastCar: SpawnedCar = {
    instanceId: 'lambo',
    catalogId: 'car-lamborghini',
    name: 'Lamborghini Revuelto',
    color: '#F5A623',
    accent: '#0B0D10',
    maxSpeed: 420,
    x: 420,
    y: 420,
    angle: 0,
    speed: 320,
  };
  const hitRes = stepCarPhysicsWithAccident(
    fastCar,
    1,
    0,
    0.05,
    CITY_BOUNDS,
    CITY_BUILDINGS,
    [{ x: 445, y: 420, radius: 22 }]
  );
  assert.equal(hitRes.crashed, true);
  assert.ok(hitRes.impactSpeed > 150);
  assert.ok(hitRes.car.speed < 0);
});

test('proposeAndMarryNpc updates spouseName and married list, and detectNearbyInteraction uses spouseName', () => {
  const zara = CITY_NPCS.find((n) => n.name === 'Zara')!;
  const updated = proposeAndMarryNpc(DEFAULT_PARTNER_STATE, zara);
  assert.equal(updated.spouseName, 'Zara');
  assert.ok(updated.marriedPartnerNames.includes('Alina'));
  assert.ok(updated.marriedPartnerNames.includes('Zara'));

  const nearWife = detectNearbyInteraction({
    zone: 'house',
    playerX: HOUSE_GF_POS.x + 10,
    playerY: HOUSE_GF_POS.y,
    drivingCarId: null,
    cars: [],
    spouseName: updated.spouseName,
  });
  assert.equal(nearWife.type, 'gf');
  assert.equal(nearWife.label, 'Talk to Zara');
});

test('resolveCharacterClipState and computeJumpHeight select valid GLB clips and arcs', () => {
  assert.equal(resolveCharacterClipState({ speed: 0 }), 'Idle');
  assert.equal(resolveCharacterClipState({ speed: 150 }), 'Walk');
  assert.equal(resolveCharacterClipState({ speed: 290 }), 'Run');
  assert.equal(resolveCharacterClipState({ speed: 290, isJumping: true }), 'Jump');
  assert.equal(resolveCharacterClipState({ speed: 0, isSitting: true }), 'SitIdle');
  assert.equal(
    resolveCharacterClipState({ speed: 0, oneShotClip: 'Wave' }),
    'Wave'
  );

  assert.equal(computeJumpHeight(0), 0);
  assert.ok(Math.abs(computeJumpHeight(0.34, 0.68, 1.0) - 1.0) < 1e-6);
  assert.equal(computeJumpHeight(0.7, 0.68, 1.0), 0);
  assert.ok(VICE_SKYLINE_BLOCKS.length >= 6);
});

import {
  AMAZON_PRODUCTS,
  ANAND_VIHAR_TICKET_COUNTER_POS,
  CAB_DESTINATIONS,
  CAR_CATALOG,
  CAR_PACK_MODELS,
  CITY_BUILDING_ENTRANCES,
  CITY_GARDEN_GATE_POS,
  CITY_PACK_PLACEMENTS,
  CityActorState,
  GAO_BUILDINGS,
  GAO_EXTRA_LANDMARKS,
  GAO_INTERACTION_SPOTS,
  HOUSE_BALCONY_POS,
  HOUSE_BED_POS,
  HOUSE_CHAIR_POS,
  HOUSE_CONSOLE_POS,
  HOUSE_FLOOR_OBSTACLES,
  HOUSE_GAMING_POS,
  HOUSE_GARAGE_CAR_POS,
  HOUSE_STAIRS_POS,
  INTERIOR_BOUNDS,
  INTERIOR_DOOR_POS,
  INTERIOR_SERVICE_POS,
  SAMUDHYI_BHAWAN_SCALE,
  SAMUDHYI_MAIDAN_TENT_RECT,
  SAMUDHYI_VENUE_GROUNDS,
  SHAADI_AMBIENT_HINDI_CHATS,
  SHAADI_EXTRA_SPOTS,
  SHAADI_INTERACTION_SPOTS,
  SHAADI_INTERIOR_BOUNDS,
  TRAIN_STATIONS,
  TRAIN_TICKET_CLASSES,
  VILLAGE_SHOPS,
  AMBIENT_HINDI_CHATS,
  applyEatMeal,
  bookCabRide,
  buyAmazonProduct,
  computeDailyRoutineActivity,
  createInitialAmbulanceState,
  createInitialHouseWorkers,
  createInitialNpcMemory,
  createInitialStreetNpcs,
  createInitialTrainState,
  createInitialWifeAiState,
  cycleWeapon,
  findNearestBulletHit,
  formatGameClock,
  getInteriorBounds,
  getInteriorDoorPos,
  getInteriorObstacles,
  isTrafficLaneBlocked,
  pickNonRepeatingHindiLine,
  purchaseShopItem,
  purchaseTrainTicket,
  reactStreetNpcsToPlayerWave,
  recordNpcConversationMemory,
  resolveCarModelUrl,
  resolveNpcMemoryNote,
  resolveVehiclePairCollision,
  stepAmbulanceRescue,
  stepHouseWorkers,
  stepStreetNpcs,
  stepTrainMovement,
  stepWifeMovement,
  tickHunger,
} from './worldLogic';

test('car pack and city pack placements resolve cleanly', () => {
  assert.equal(resolveCarModelUrl('car-lamborghini'), '/models/cars/car_lambo.glb');
  assert.equal(resolveCarModelUrl('car-bmw'), '/models/cars/car_bmw.glb');
  assert.equal(resolveCarModelUrl('car-mercedes'), '/models/cars/car_merc.glb');
  assert.equal(resolveCarModelUrl('car-tata'), '/models/cars/car_tata.glb');
  assert.equal(resolveCarModelUrl('car-amber-bike'), null);
  assert.ok(Object.keys(CAR_PACK_MODELS).length >= 8);
  assert.ok(CITY_PACK_PLACEMENTS.some((p) => p.modelUrl.includes('city_interchange.glb')));
  assert.ok(CITY_PACK_PLACEMENTS.some((p) => p.modelUrl.includes('city_garage.glb')));
});

test('all city buildings are enterable and luxury villa garage car is interactable', () => {
  assert.ok(CITY_BUILDING_ENTRANCES.length >= 13);
  const diner = CITY_BUILDING_ENTRANCES.find((e) => e.id === 'star-diner')!;
  const nearDiner = detectNearbyInteraction({
    zone: 'city',
    playerX: diner.cityX,
    playerY: diner.cityY + 10,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearDiner.type, 'building_enter');
  assert.equal(nearDiner.targetId, 'star-diner');

  const nearInteriorExit = detectNearbyInteraction({
    zone: 'interior',
    playerX: INTERIOR_DOOR_POS.x,
    playerY: INTERIOR_DOOR_POS.y - 10,
    drivingCarId: null,
    cars: [],
    activeInterior: diner,
  });
  assert.equal(nearInteriorExit.type, 'interior_exit');

  const nearService = detectNearbyInteraction({
    zone: 'interior',
    playerX: INTERIOR_SERVICE_POS.x,
    playerY: INTERIOR_SERVICE_POS.y + 15,
    drivingCarId: null,
    cars: [],
    activeInterior: diner,
  });
  assert.equal(nearService.type, 'interior_service');

  const nearIndoorGarage = detectNearbyInteraction({
    zone: 'house',
    playerX: HOUSE_GARAGE_CAR_POS.x,
    playerY: HOUSE_GARAGE_CAR_POS.y + 10,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearIndoorGarage.type, 'garage');
  assert.equal(nearIndoorGarage.menuKind, 'garage');
});

test('autonomous wife roaming AI moves between villa waypoints and pauses when talking', () => {
  let wife = createInitialWifeAiState();
  const startX = wife.x;
  const startY = wife.y;
  for (let i = 0; i < 30; i++) {
    wife = stepWifeMovement(wife, 0.05);
  }
  const movedDist = Math.hypot(wife.x - startX, wife.y - startY);
  assert.ok(movedDist > 20, `expected wife to move, moved ${movedDist}`);
  assert.ok(wife.speed > 0);

  const talkingWife = stepWifeMovement(wife, 0.05, {
    isBusy: true,
    playerX: wife.x + 40,
    playerY: wife.y,
  });
  assert.equal(talkingWife.speed, 0);
});

test('resolveVehiclePairCollision prevents cars from passing through and traffic stops behind blockers', () => {
  const carA = { id: 'a', x: 500, y: 400, angle: 0, speed: 240 };
  const carB = { id: 'b', x: 518, y: 400, angle: Math.PI, speed: 200 };
  const col = resolveVehiclePairCollision(carA, carB);
  assert.ok(col.event !== null);
  assert.ok(col.event!.impactSpeed > 300);
  const postDist = Math.hypot(col.a.x - col.b.x, col.a.y - col.b.y);
  const preDist = Math.hypot(carA.x - carB.x, carA.y - carB.y);
  assert.ok(postDist > preDist);
  assert.ok(col.a.speed <= 0);

  const cruiser = { id: 't1', x: 300, y: 405, angle: 0, speed: 120 };
  const blocker = { id: 'parked', x: 348, y: 405, angle: 0, speed: 0 };
  assert.equal(isTrafficLaneBlocked(cruiser, [cruiser, blocker]), true);
});

test('weapons, bullet ray hit, and ambulance rescue lifecycle work end-to-end', () => {
  assert.equal(cycleWeapon('fists'), 'pistol');
  assert.equal(cycleWeapon('pistol'), 'rifle');
  assert.equal(cycleWeapon('rifle'), 'fists');

  const actors: CityActorState[] = [
    {
      id: 'npc-1',
      name: 'Rohan',
      role: 'Resident',
      kind: 'resident',
      jacketColor: '#3B82F6',
      pantsColor: '#1E293B',
      x: 500,
      y: 400,
      angle: 0,
      hp: 40,
      maxHp: 100,
      status: 'active',
      aimTimer: 0,
      respawnTimer: 0,
    },
  ];

  const hit = findNearestBulletHit(400, 400, 1, 0, 360, actors);
  assert.ok(hit !== null);
  assert.equal(hit!.target.id, 'npc-1');

  actors[0].hp = 0;
  actors[0].status = 'downed';

  let amb = createInitialAmbulanceState();
  const dispatch = stepAmbulanceRescue(amb, actors, 0.05);
  amb = dispatch.ambulance;
  assert.equal(amb.phase, 'dispatched');

  let pickedUp: string | null = null;
  for (let i = 0; i < 160; i++) {
    const step = stepAmbulanceRescue(amb, actors, 0.05);
    amb = step.ambulance;
    if (step.pickedUpActorId) {
      pickedUp = step.pickedUpActorId;
      actors[0].status = 'rescued';
      break;
    }
  }
  assert.equal(pickedUp, 'npc-1');
  assert.equal(amb.phase, 'departing');
});

test('contextual Use detection covers gate, sofa, bed, kitchen, pool, exterior garage, and chair', () => {
  const closedGate = detectNearbyInteraction({
    zone: 'city',
    playerX: CITY_GARDEN_GATE_POS.x,
    playerY: CITY_GARDEN_GATE_POS.y,
    drivingCarId: null,
    cars: [],
    gateOpen: false,
  });
  assert.equal(closedGate.type, 'gate');
  assert.equal(closedGate.menuKind, 'gate');
  assert.equal(closedGate.label, 'Mansion Gate');

  const openedGate = detectNearbyInteraction({
    zone: 'city',
    playerX: CITY_GARDEN_GATE_POS.x,
    playerY: CITY_GARDEN_GATE_POS.y,
    drivingCarId: null,
    cars: [],
    gateOpen: true,
  });
  assert.equal(openedGate.type, 'gate');
  assert.equal(openedGate.label, 'Gate (Open)');

  const nearBed = detectNearbyInteraction({
    zone: 'house',
    mansionFloor: 2,
    playerX: HOUSE_BED_POS.x + 85,
    playerY: HOUSE_BED_POS.y,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearBed.type, 'bed');
  assert.equal(nearBed.menuKind, 'bed');

  const whileLying = detectNearbyInteraction({
    zone: 'house',
    mansionFloor: 2,
    playerX: HOUSE_BED_POS.x,
    playerY: HOUSE_BED_POS.y,
    drivingCarId: null,
    cars: [],
    isLyingDown: true,
  });
  assert.equal(whileLying.type, 'bed');
  assert.equal(whileLying.menuKind, 'bed');

  const nearKitchen = detectNearbyInteraction({
    zone: 'house',
    playerX: HOUSE_KITCHEN_POS.x,
    playerY: HOUSE_KITCHEN_POS.y,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearKitchen.type, 'kitchen');
  assert.equal(nearKitchen.menuKind, 'kitchen');

  const nearPool = detectNearbyInteraction({
    zone: 'city',
    playerX: CITY_POOL_POS.x,
    playerY: CITY_POOL_POS.y,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearPool.type, 'pool');
  assert.equal(nearPool.menuKind, 'pool');

  const nearExtGarage = detectNearbyInteraction({
    zone: 'city',
    playerX: CITY_EXT_GARAGE_POS.x,
    playerY: CITY_EXT_GARAGE_POS.y,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearExtGarage.type, 'garage');
  assert.equal(nearExtGarage.menuKind, 'garage');

  const nearChair = detectNearbyInteraction({
    zone: 'house',
    playerX: HOUSE_CHAIR_POS.x + 25,
    playerY: HOUSE_CHAIR_POS.y,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearChair.type, 'chair');
  assert.equal(nearChair.label, 'Sit on Chair');

  const sittingChair = detectNearbyInteraction({
    zone: 'house',
    playerX: HOUSE_CHAIR_POS.x,
    playerY: HOUSE_CHAIR_POS.y,
    drivingCarId: null,
    cars: [],
    isSitting: 'chair',
  });
  assert.equal(sittingChair.type, 'chair');
  assert.equal(sittingChair.label, 'Stand Up');
});

test('GF_DIALOGUE_TREE omits unwanted baby and bathroom dialogue lines', () => {
  assert.equal('baby_plan' in GF_DIALOGUE_TREE, false);
  assert.equal('bathroom_plan' in GF_DIALOGUE_TREE, false);
  const serialized = JSON.stringify(GF_DIALOGUE_TREE).toLowerCase();
  assert.equal(serialized.includes('prepare for a baby'), false);
  assert.equal(serialized.includes('come to the bathroom'), false);
  assert.equal(serialized.includes('freshen up'), false);
});

test('getInteractionMenuOptions returns exact Hindi contextual options for all interactive objects', () => {
  assert.deepEqual(
    getInteractionMenuOptions('sofa').map((o) => o.label),
    ['सोफे पर बैठें', 'आराम करें', 'खड़े हों']
  );
  assert.deepEqual(
    getInteractionMenuOptions('bed').map((o) => o.label),
    ['सो जाएं', 'लेट जाएं', 'उठें']
  );
  assert.deepEqual(
    getInteractionMenuOptions('tv').map((o) => o.label),
    ['टीवी चालू करें', 'टीवी बंद करें', 'चैनल बदलें', 'टीवी देखें']
  );
  assert.deepEqual(
    getInteractionMenuOptions('bathroom').map((o) => o.label),
    ['टॉयलेट उपयोग करें', 'शॉवर से नहाएं', 'सिंक उपयोग करें', 'हाथ धोएं', 'बाहर निकलें']
  );
  assert.deepEqual(
    getInteractionMenuOptions('kitchen').map((o) => o.label),
    ['खाना बनाएं', 'खाना खाएं', 'पानी पिएं']
  );
  assert.deepEqual(
    getInteractionMenuOptions('garage').map((o) => o.label),
    ['गाड़ी में बैठें', 'गाड़ी से उतरें', 'गैराज खोलें', 'गैराज बंद करें']
  );
  assert.deepEqual(
    getInteractionMenuOptions('gate').map((o) => o.label),
    ['गेट खोलें', 'गेट बंद करें']
  );
  assert.deepEqual(
    getInteractionMenuOptions('pool').map((o) => o.label),
    ['तैरें (स्विमिंग)', 'बाहर निकलें']
  );
  assert.deepEqual(
    getInteractionMenuOptions('stairs', { mansionFloor: 2 }).map((o) => o.id),
    ['floor_1', 'floor_2', 'floor_3']
  );
  assert.deepEqual(
    getInteractionMenuOptions('gaming').map((o) => o.id),
    ['launch_pc_minigame', 'play_pc', 'pet_capy', 'stand_gaming']
  );
  assert.deepEqual(
    getInteractionMenuOptions('balcony').map((o) => o.id),
    ['look_gallery', 'relax_rv']
  );
  assert.deepEqual(
    getInteractionMenuOptions('train').map((o) => o.id),
    ['board_train', 'exit_train']
  );
});

test('open-world city, 3-floor mansion scale, day/night cycle, and graphics quality profiles behave cleanly', () => {
  assert.equal(CITY_BOUNDS.w, 3600);
  assert.equal(CITY_BOUNDS.h, 2600);
  assert.equal(HOUSE_BOUNDS.w, 1280);
  assert.equal(HOUSE_BOUNDS.h, 920);
  assert.ok(HOUSE_FLOOR_OBSTACLES[1].length >= 12);
  assert.ok(HOUSE_FLOOR_OBSTACLES[2].length >= 8);
  assert.ok(HOUSE_FLOOR_OBSTACLES[3].length >= 6);
  assert.ok(CITY_HORIZONTAL_ROADS.length >= 4);
  assert.ok(CITY_VERTICAL_ROADS.length >= 5);
  assert.ok(RESIDENTIAL_VILLAS.length >= 5);
  assert.ok(GAO_BUILDINGS.length >= 5);
  assert.ok(CITY_AIRPORT_RUNWAY.w >= 600);

  const dawn = computeDayNightAtmosphere(6, false);
  assert.equal(dawn.phase, 'dawn');
  const day = computeDayNightAtmosphere(13, false);
  assert.equal(day.phase, 'day');
  assert.equal(day.isNightLightsOn, false);
  const sunset = computeDayNightAtmosphere(18.5, false);
  assert.equal(sunset.phase, 'sunset');
  assert.equal(sunset.isNightLightsOn, true);
  const night = computeDayNightAtmosphere(23, false);
  assert.equal(night.phase, 'night');
  assert.equal(night.isNightLightsOn, true);
  const rainDay = computeDayNightAtmosphere(13, true);
  assert.ok(rainDay.sunIntensity < day.sunIntensity);

  const low = getGraphicsSettings('low');
  const med = getGraphicsSettings('medium');
  const high = getGraphicsSettings('high');
  assert.equal(low.shadowsEnabled, false);
  assert.equal(med.shadowsEnabled, true);
  assert.ok(high.rainParticleCount > med.rainParticleCount);
  assert.ok(high.fogFar > low.fogFar);
});

test('3-floor mansion interactions, express train loop, cab booking, amazon shop, and solid circleBlockers behave cleanly', () => {
  const nearStairs = detectNearbyInteraction({
    zone: 'house',
    mansionFloor: 1,
    playerX: HOUSE_STAIRS_POS.x,
    playerY: HOUSE_STAIRS_POS.y + 10,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearStairs.type, 'stairs');
  assert.equal(nearStairs.menuKind, 'stairs');

  const nearBalconyF2 = detectNearbyInteraction({
    zone: 'house',
    mansionFloor: 2,
    playerX: HOUSE_BALCONY_POS.x,
    playerY: HOUSE_BALCONY_POS.y,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearBalconyF2.type, 'balcony');

  const nearGamingF3 = detectNearbyInteraction({
    zone: 'house',
    mansionFloor: 3,
    playerX: HOUSE_GAMING_POS.x,
    playerY: HOUSE_GAMING_POS.y,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearGamingF3.type, 'gaming');

  // Express train departs after dwell and connects Vice Central & Gao Halt
  let train = createInitialTrainState();
  for (let i = 0; i < 80; i++) {
    train = stepTrainMovement(train, 0.05);
  }
  assert.ok(train.speed > 0);
  const nearTrain = detectNearbyInteraction({
    zone: 'city',
    playerX: TRAIN_STATIONS[1].x,
    playerY: TRAIN_STATIONS[1].y,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearTrain.type, 'train');

  // Cab booking & Amazon shopping
  const richSave = { ...DEFAULT_GAME_SAVE, coins: 1200 };
  const cabRes = bookCabRide(richSave, CAB_DESTINATIONS[0].id);
  assert.equal(cabRes.status, 'booked');
  assert.equal(cabRes.save.coins, 1200 - CAB_DESTINATIONS[0].fare);

  const permItem = AMAZON_PRODUCTS.find((p) => !p.consumable)!;
  const buy1 = buyAmazonProduct(cabRes.save, permItem.id);
  assert.equal(buy1.status, 'purchased');
  assert.ok(buy1.save.purchasedAmazonIds.includes(permItem.id));
  const buyDup = buyAmazonProduct(buy1.save, permItem.id);
  assert.equal(buyDup.status, 'already_owned');

  // Branded interior obstacles + circleBlockers prevent pass-through
  assert.ok(getInteriorObstacles('kfc').length >= 4);
  assert.ok(getInteriorObstacles('mcdonalds').length >= 4);
  assert.ok(getInteriorObstacles('restaurant').length >= 4);

  const blockedByCar = movePlayerWithObstacles(
    470,
    400,
    600,
    0,
    0.05,
    16,
    CITY_BOUNDS,
    [],
    [{ x: 500, y: 400, radius: 26 }]
  );
  assert.ok(blockedByCar.x <= 460);
});

test('wandering street NPCs roam city sidewalks without penetrating obstacles', () => {
  let streetNpcs = createInitialStreetNpcs();
  assert.equal(streetNpcs.length, 18);
  const startPositions = streetNpcs.map((n) => ({ x: n.x, y: n.y }));

  for (let i = 0; i < 40; i++) {
    streetNpcs = stepStreetNpcs(streetNpcs, 0.05);
  }

  let movedCount = 0;
  for (let i = 0; i < streetNpcs.length; i++) {
    const dist = Math.hypot(
      streetNpcs[i].x - startPositions[i].x,
      streetNpcs[i].y - startPositions[i].y
    );
    if (dist > 15) movedCount++;
  }
  assert.ok(movedCount >= 14);
});

test('Samudhyi Bhawan cab stop, shaadi interior obstacles, Hindi dialogues, and feast spots work cleanly', () => {
  const cabStop = CAB_DESTINATIONS.find((d) => d.id === 'samudhyi-bhawan');
  assert.ok(cabStop);
  assert.equal(cabStop!.name, 'Samudhyi Bhawan (Shaadi Hall)');

  const shaadiEnt = CITY_BUILDING_ENTRANCES.find((e) => e.id === 'samudhyi-bhawan');
  assert.ok(shaadiEnt);
  assert.equal(shaadiEnt!.theme, 'shaadi');

  const obs = getInteriorObstacles('shaadi');
  assert.equal(obs.length, 8);
  assert.ok(obs.some((o) => o.label?.includes('Maidan Tent')));

  // Dulha Taslim & Dulhan Alina stage detection
  const nearCouple = detectNearbyInteraction({
    zone: 'interior',
    activeInterior: shaadiEnt!,
    playerX: SHAADI_INTERACTION_SPOTS.stageCouple.x,
    playerY: SHAADI_INTERACTION_SPOTS.stageCouple.y + 10,
    drivingCarId: null,
    cars: [],
    israelPos: { x: 999, y: 999 },
    dilkashPos: { x: 999, y: 999 },
  });
  assert.equal(nearCouple.type, 'shaadi_npc');
  assert.equal(nearCouple.targetId, 'shaadi_couple');

  // Golgappe Wala stall detection
  const nearGolgappe = detectNearbyInteraction({
    zone: 'interior',
    activeInterior: shaadiEnt!,
    playerX: SHAADI_INTERACTION_SPOTS.golgappeStall.x,
    playerY: SHAADI_INTERACTION_SPOTS.golgappeStall.y + 10,
    drivingCarId: null,
    cars: [],
    israelPos: { x: 999, y: 999 },
    dilkashPos: { x: 999, y: 999 },
  });
  assert.equal(nearGolgappe.type, 'shaadi_npc');
  assert.equal(nearGolgappe.targetId, 'shaadi_golgappe');

  // Waiter Israel & Cleaner Dilkash detection
  const nearIsrael = detectNearbyInteraction({
    zone: 'interior',
    activeInterior: shaadiEnt!,
    playerX: 300,
    playerY: 312,
    drivingCarId: null,
    cars: [],
    israelPos: { x: 300, y: 312 },
    dilkashPos: { x: 999, y: 999 },
  });
  assert.equal(nearIsrael.targetId, 'shaadi_israel');

  const nearDilkash = detectNearbyInteraction({
    zone: 'interior',
    activeInterior: shaadiEnt!,
    playerX: 420,
    playerY: 392,
    drivingCarId: null,
    cars: [],
    israelPos: { x: 999, y: 999 },
    dilkashPos: { x: 420, y: 392 },
  });
  assert.equal(nearDilkash.targetId, 'shaadi_dilkash');

  // Dining table & buffet feast menu
  const nearFeast = detectNearbyInteraction({
    zone: 'interior',
    activeInterior: shaadiEnt!,
    playerX: SHAADI_INTERACTION_SPOTS.feastBuffet.x,
    playerY: SHAADI_INTERACTION_SPOTS.feastBuffet.y + 10,
    drivingCarId: null,
    cars: [],
    israelPos: { x: 999, y: 999 },
    dilkashPos: { x: 999, y: 999 },
  });
  assert.equal(nearFeast.type, 'shaadi_feast');
  assert.equal(nearFeast.menuKind, 'shaadi_feast');

  const feastOpts = getInteractionMenuOptions('shaadi_feast');
  assert.ok(feastOpts.some((o) => o.label.includes('Golgappe')));
  assert.ok(feastOpts.some((o) => o.label.includes('Chicken Biryani')));
  assert.ok(feastOpts.some((o) => o.label.includes('Matar Paneer')));
  assert.ok('shaadi_couple' in GF_DIALOGUE_TREE);
  assert.ok('shaadi_israel' in GF_DIALOGUE_TREE);
  assert.ok('shaadi_dilkash' in GF_DIALOGUE_TREE);
  assert.ok('shaadi_golgappe' in GF_DIALOGUE_TREE);
  assert.ok('street_hindi' in GF_DIALOGUE_TREE);
});

test('Samudhyi Bhawan wedding story has exact Hindi lines, choices, and different reactions', () => {
  const couple = GF_DIALOGUE_TREE.shaadi_couple;
  assert.ok(couple.choices.some((c) => c.nextId === 'shaadi_friend_tease'));

  const friend = GF_DIALOGUE_TREE.shaadi_friend_tease;
  assert.equal(friend.text, 'अरे भाई, तू तो उसका आशिक था!');
  assert.equal(friend.choices[0].nextId, 'shaadi_bride_ask');

  const bride = GF_DIALOGUE_TREE.shaadi_bride_ask;
  assert.equal(bride.text, 'किसका आशिक?');
  assert.deepEqual(
    bride.choices.map((c) => c.label),
    ['मजाक था!', 'आयशा का!']
  );

  const majakNode = GF_DIALOGUE_TREE[bride.choices[0].nextId!];
  const ayeshaNode = GF_DIALOGUE_TREE[bride.choices[1].nextId!];
  assert.equal(majakNode.id, 'shaadi_react_majak');
  assert.equal(majakNode.expression, 'happy');
  assert.equal(majakNode.storyMemoryKey, 'majak');

  assert.equal(ayeshaNode.id, 'shaadi_react_ayesha');
  assert.equal(ayeshaNode.expression, 'shocked');
  assert.equal(ayeshaNode.storyMemoryKey, 'ayesha');
  assert.notEqual(majakNode.text, ayeshaNode.text);
});

test('NPC memory records wedding choices and repeat conversations cleanly', () => {
  let mem = createInitialNpcMemory();
  assert.equal(resolveNpcMemoryNote('shaadi_couple', mem), null);

  mem = recordNpcConversationMemory(mem, {
    npcId: 'shaadi_couple',
    topic: 'मजाक था!',
    shaadiAnswer: 'majak',
  });
  assert.equal(mem.shaadiAnswer, 'majak');
  assert.ok(resolveNpcMemoryNote('shaadi_couple', mem)?.includes('मजाक था!'));

  mem = recordNpcConversationMemory(mem, {
    npcId: 'shaadi_guests',
    topic: 'आयशा का!',
    shaadiAnswer: 'ayesha',
  });
  assert.equal(mem.shaadiAnswer, 'ayesha');
  assert.ok(resolveNpcMemoryNote('shaadi_couple', mem)?.includes('आयशा का!'));

  mem = recordNpcConversationMemory(mem, {
    npcId: 'gao_sarpanch',
    topic: 'Gaon greeting',
  });
  assert.ok(resolveNpcMemoryNote('gao_sarpanch', mem)?.includes('1 बार'));
});

test('street NPCs speak ambient Hindi, greet nearby player, and react to waves', () => {
  assert.ok(AMBIENT_HINDI_CHATS.length >= 4);
  assert.ok(SHAADI_AMBIENT_HINDI_CHATS.length >= 4);

  const npcs = createInitialStreetNpcs();
  const target = { ...npcs[0], chatCooldown: 0, chatTimer: 0 };
  const stepped = stepStreetNpcs([target], 0.05, [], {
    x: target.x + 15,
    y: target.y,
  });
  assert.equal(stepped[0].activity, 'reacting');
  assert.equal(stepped[0].expression, 'happy');
  assert.ok(stepped[0].chatLine?.includes('नाज़िम'));

  const waved = reactStreetNpcsToPlayerWave(npcs, npcs[0].x + 20, npcs[0].y);
  assert.equal(waved[0].activity, 'reacting');
  assert.equal(waved[0].expression, 'happy');
  assert.ok((waved[0].chatTimer ?? 0) > 0);
});

test('Samudhyi Bhawan is >= 3x larger with Maidan Tent and Eating & Hunger system works cleanly', () => {
  const baseArea = INTERIOR_BOUNDS.w * INTERIOR_BOUNDS.h;
  const shaadiBounds = getInteriorBounds('shaadi');
  const shaadiArea = shaadiBounds.w * shaadiBounds.h;
  assert.equal(shaadiBounds, SHAADI_INTERIOR_BOUNDS);
  assert.ok(shaadiArea >= baseArea * 3);

  const shaadiDoor = getInteriorDoorPos('shaadi');
  assert.equal(shaadiDoor.x, 590);
  assert.ok(shaadiDoor.y > 700);
  assert.equal(SAMUDHYI_MAIDAN_TENT_RECT.label, 'SAMUDHYI MAIDAN TENT');
  assert.ok(SAMUDHYI_MAIDAN_TENT_RECT.w > 180 && SAMUDHYI_MAIDAN_TENT_RECT.h > 350);

  const mealRes = applyEatMeal(55, 60, {
    name: 'चिकन बिरयानी',
    hungerGain: 40,
    hpGain: 50,
  });
  assert.equal(mealRes.hunger, 95);
  assert.equal(mealRes.hp, 100);
  assert.ok(mealRes.label.includes('चिकन बिरयानी'));

  const walkHunger = tickHunger(80, 0.05, false);
  const runHunger = tickHunger(80, 0.05, true);
  assert.ok(walkHunger < 80);
  assert.ok(runHunger < walkHunger);
});

test('Samudhyi Bhawan 3x exterior scale, surrounding grounds, and cab entrance remain clear', () => {
  assert.equal(SAMUDHYI_BHAWAN_SCALE, 3);
  const shaadiBlock = VICE_SKYLINE_BLOCKS.find((b) => b.label === 'SAMUDHYI BHAWAN');
  assert.ok(shaadiBlock);
  assert.ok(shaadiBlock!.height >= 30);

  const plazaArea = SAMUDHYI_VENUE_GROUNDS.plazaRect.w * SAMUDHYI_VENUE_GROUNDS.plazaRect.h;
  const maidanArea = SAMUDHYI_MAIDAN_TENT_RECT.w * SAMUDHYI_MAIDAN_TENT_RECT.h;
  assert.ok(plazaArea + maidanArea >= 250000);
  assert.equal(SAMUDHYI_VENUE_GROUNDS.sideTents.length, 4);

  const cabStop = CAB_DESTINATIONS.find((d) => d.id === 'samudhyi-bhawan')!;
  const nearAtCab = detectNearbyInteraction({
    zone: 'city',
    playerX: cabStop.x,
    playerY: cabStop.y,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearAtCab.type, 'building_enter');
  assert.equal(nearAtCab.targetId, 'samudhyi-bhawan');
});

test('Anand Vihar -> Saharsa railway ticket counter validates all 5 classes and coin balance', () => {
  assert.equal(TRAIN_TICKET_CLASSES.length, 5);
  assert.deepEqual(
    TRAIN_TICKET_CLASSES.map((c) => c.fare),
    [199, 350, 850, 1200, 2000]
  );

  const broke = { ...DEFAULT_GAME_SAVE, coins: 100 };
  const failRes = purchaseTrainTicket(broke, 'general');
  assert.equal(failRes.status, 'insufficient_coins');
  assert.equal(failRes.save.coins, 100);

  const rich = { ...DEFAULT_GAME_SAVE, coins: 2500 };
  const ok1ac = purchaseTrainTicket(rich, '1ac');
  assert.equal(ok1ac.status, 'purchased');
  assert.equal(ok1ac.save.coins, 500);
  assert.equal(ok1ac.ticket?.fromStation, 'ANAND VIHAR TERMINAL');
  assert.equal(ok1ac.ticket?.toStation, 'SAHARSA JUNCTION');
  assert.equal(ok1ac.ticket?.classId, '1ac');

  const nearCounter = detectNearbyInteraction({
    zone: 'city',
    playerX: ANAND_VIHAR_TICKET_COUNTER_POS.x,
    playerY: ANAND_VIHAR_TICKET_COUNTER_POS.y,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearCounter.type, 'ticket_counter');
  assert.equal(nearCounter.menuKind, 'ticket_counter');
});

test('village upgrade landmarks, shops inventory, Tractor/Auto catalog, and Gao spots work cleanly', () => {
  assert.ok(GAO_EXTRA_LANDMARKS.some((l) => l.kind === 'panchayat'));
  assert.ok(GAO_EXTRA_LANDMARKS.some((l) => l.kind === 'school'));
  assert.ok(GAO_EXTRA_LANDMARKS.some((l) => l.kind === 'hospital'));
  assert.ok(GAO_EXTRA_LANDMARKS.some((l) => l.kind === 'police'));
  assert.ok(GAO_EXTRA_LANDMARKS.some((l) => l.kind === 'bus_stand'));
  assert.ok(CAR_CATALOG.some((c) => c.id === 'car-tractor'));
  assert.ok(CAR_CATALOG.some((c) => c.id === 'car-auto'));

  const shop = VILLAGE_SHOPS[0];
  const item = shop.items[0];
  const rich = { ...DEFAULT_GAME_SAVE, coins: 200 };
  const bought = purchaseShopItem(rich, shop.id, item.id);
  assert.equal(bought.status, 'purchased');
  assert.equal(bought.save.coins, 200 - item.price);
  assert.equal(bought.save.inventoryItems?.[item.id], 1);

  const broke = { ...DEFAULT_GAME_SAVE, coins: 2 };
  assert.equal(purchaseShopItem(broke, shop.id, item.id).status, 'insufficient_coins');

  assert.equal(
    detectNearbyInteraction({
      zone: 'city',
      playerX: shop.x,
      playerY: shop.y,
      drivingCarId: null,
      cars: [],
    }).menuKind,
    'village_shop'
  );
  assert.equal(
    detectNearbyInteraction({
      zone: 'city',
      playerX: GAO_INTERACTION_SPOTS.festivalChaupal.x,
      playerY: GAO_INTERACTION_SPOTS.festivalChaupal.y,
      drivingCarId: null,
      cars: [],
    }).menuKind,
    'chaupal_festival'
  );
  assert.equal(
    detectNearbyInteraction({
      zone: 'city',
      playerX: GAO_INTERACTION_SPOTS.cricketGround.x,
      playerY: GAO_INTERACTION_SPOTS.cricketGround.y,
      drivingCarId: null,
      cars: [],
    }).menuKind,
    'cricket'
  );
  assert.equal(
    detectNearbyInteraction({
      zone: 'city',
      playerX: GAO_INTERACTION_SPOTS.farmingField.x,
      playerY: GAO_INTERACTION_SPOTS.farmingField.y,
      drivingCarId: null,
      cars: [],
    }).menuKind,
    'farming'
  );
});

test('permanent house workers AI runs kitchen-to-dining & cleaning chores, rests at night, and interacts on F1', () => {
  let workers = createInitialHouseWorkers();
  assert.equal(workers.length, 2);
  assert.equal(workers[0].modelUrl, '/models/workers/cook/Modi.fbx');
  assert.equal(workers[1].modelUrl, '/models/workers/housekeeper/Running.fbx');

  // Step during daytime until Cook completes full cycle & increments servedDishTick
  for (let i = 0; i < 1200; i++) {
    workers = stepHouseWorkers(workers, 0.05, 13, { x: 200, y: 200 });
    if (workers[0].servedDishTick >= 1) break;
  }
  assert.ok(workers[0].servedDishTick >= 1);

  // Near worker detection on Floor 1
  const nearWorker = detectNearbyInteraction({
    zone: 'house',
    mansionFloor: 1,
    playerX: workers[0].x + 12,
    playerY: workers[0].y,
    drivingCarId: null,
    cars: [],
    houseWorkers: workers,
  });
  assert.equal(nearWorker.type, 'worker');
  assert.equal(nearWorker.targetId, 'worker_cook');

  // Night rest mode at 23:30
  const nightWorkers = stepHouseWorkers(workers, 0.05, 23.5);
  assert.equal(nightWorkers[0].task, 'sleep_night');
  assert.equal(nightWorkers[1].task, 'sleep_night');

  // Floor 3 console detection
  const nearConsole = detectNearbyInteraction({
    zone: 'house',
    mansionFloor: 3,
    playerX: HOUSE_CONSOLE_POS.x,
    playerY: HOUSE_CONSOLE_POS.y,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearConsole.type, 'console');
  assert.equal(nearConsole.menuKind, 'console');
});

test('24h clock formatting, daily routine phases, non-repeating Hindi lines, and shaadi DJ/photo detection', () => {
  assert.ok(formatGameClock(8.5).includes('सुबह'));
  assert.ok(formatGameClock(14.0).includes('दोपहर'));
  assert.ok(formatGameClock(18.5).includes('शाम'));
  assert.ok(formatGameClock(23.25).includes('रात'));

  assert.equal(computeDailyRoutineActivity(8, 'shopkeeper').shopsOpen, true);
  assert.equal(computeDailyRoutineActivity(23, 'resident').isSleepingTime, true);

  const mem: Record<string, number> = {};
  const first = pickNonRepeatingHindiLine('npc-1', 'gao', mem, 0);
  mem['npc-1'] = first.nextIndex;
  const second = pickNonRepeatingHindiLine('npc-1', 'gao', mem, 0);
  assert.notEqual(second.line, first.line);

  const shaadiEnt = CITY_BUILDING_ENTRANCES.find((e) => e.id === 'samudhyi-bhawan')!;
  assert.equal(
    detectNearbyInteraction({
      zone: 'interior',
      activeInterior: shaadiEnt,
      playerX: SHAADI_EXTRA_SPOTS.djBooth.x,
      playerY: SHAADI_EXTRA_SPOTS.djBooth.y,
      drivingCarId: null,
      cars: [],
      israelPos: { x: 999, y: 999 },
      dilkashPos: { x: 999, y: 999 },
    }).menuKind,
    'shaadi_dj'
  );
  assert.equal(
    detectNearbyInteraction({
      zone: 'interior',
      activeInterior: shaadiEnt,
      playerX: SHAADI_EXTRA_SPOTS.photographer.x,
      playerY: SHAADI_EXTRA_SPOTS.photographer.y,
      drivingCarId: null,
      cars: [],
      israelPos: { x: 999, y: 999 },
      dilkashPos: { x: 999, y: 999 },
    }).menuKind,
    'shaadi_photo'
  );
});

test('gamepad deadzone, button edge parsing, and camera zoom clamping work cleanly', () => {
  assert.equal(applyStickDeadzone(0.08, 0.16), 0);
  assert.ok(applyStickDeadzone(1.0, 0.16) > 0.99);
  assert.ok(applyStickDeadzone(-0.58, 0.16) < -0.45);

  assert.equal(clampCameraZoomFactor(0.2), 0.65);
  assert.equal(clampCameraZoomFactor(3.0), 1.55);
  assert.equal(clampCameraZoomFactor(1.12), 1.12);

  const mkBtns = (activeIdx: number[]) =>
    Array.from({ length: 16 }, (_, idx) => ({
      pressed: activeIdx.includes(idx),
      value: activeIdx.includes(idx) ? 1 : 0,
    }));

  const frame1 = parseGamepadInput(
    {
      id: 'Xbox Wireless Controller',
      axes: [0.85, -0.5, 0.4, 0.05],
      buttons: mkBtns([0, 2, 4, 9]),
    },
    [],
    0.16
  );
  assert.equal(frame1.snapshot.connected, true);
  assert.ok(frame1.snapshot.moveX > 0.7);
  assert.ok(frame1.snapshot.moveY < -0.3);
  assert.ok(frame1.snapshot.lookX > 0.2);
  assert.equal(frame1.snapshot.lookY, 0);
  assert.equal(frame1.snapshot.sprintHeld, true);
  assert.equal(frame1.snapshot.jumpJustPressed, true);
  assert.equal(frame1.snapshot.useJustPressed, true);
  assert.equal(frame1.snapshot.pauseJustPressed, true);

  // Holding the same buttons on frame 2 should not re-trigger edge-triggered actions
  const frame2 = parseGamepadInput(
    {
      id: 'Xbox Wireless Controller',
      axes: [0.02, 0.01, 0, 0],
      buttons: mkBtns([0, 2, 4, 15]),
    },
    frame1.pressedFlags,
    0.16
  );
  assert.equal(frame2.snapshot.jumpJustPressed, false);
  assert.equal(frame2.snapshot.useJustPressed, false);
  assert.equal(frame2.snapshot.moveX, 1); // D-pad right fallback
});

test('Barat procession detection, expanded Shaadi DJ/Photo options, and Superbike + Desi FM Radio cycling work cleanly', () => {
  assert.ok(DEFAULT_GAME_SAVE.ownedCarIds.includes('car-amber-bike'));

  const nearBarat = detectNearbyInteraction({
    zone: 'city',
    playerX: SHAADI_BARAT_POS.x + 12,
    playerY: SHAADI_BARAT_POS.y - 8,
    drivingCarId: null,
    cars: [],
  });
  assert.equal(nearBarat.type, 'shaadi_barat');
  assert.equal(nearBarat.menuKind, 'shaadi_barat');

  assert.deepEqual(
    getInteractionMenuOptions('shaadi_barat').map((o) => o.id),
    ['start_barat', 'fire_crackers', 'dance_barat']
  );
  assert.ok(getInteractionMenuOptions('shaadi_dj').some((o) => o.id === 'dance_stage_solo'));
  assert.ok(getInteractionMenuOptions('shaadi_dj').some((o) => o.id === 'play_dj_track'));
  assert.ok(getInteractionMenuOptions('shaadi_photo').some((o) => o.id === 'stage_photoshoot'));
  assert.ok(getInteractionMenuOptions('console').some((o) => o.id === 'launch_console_minigame'));

  assert.equal(DESI_RADIO_STATIONS.length, 4);
  const s1 = cycleDesiRadioStation('off');
  assert.equal(s1.id, 'desi_beats');
  const s2 = cycleDesiRadioStation(s1.id);
  assert.equal(s2.id, 'shaadi_dj_fm');
  const s3 = cycleDesiRadioStation(s2.id);
  assert.equal(s3.id, 'retro_bollywood');
  const s4 = cycleDesiRadioStation(s3.id);
  assert.equal(s4.id, 'off');
});

test('Gaming Room mini-games (Desi Highway Racer & Neon Target Blaster) physics and coin rewards work cleanly', () => {
  assert.equal(clampRacerLane(-2), 0);
  assert.equal(clampRacerLane(1), 1);
  assert.equal(clampRacerLane(5), 2);

  assert.equal(
    checkRacerCollision(1, { id: 1, lane: 1, y: 0.8, kind: 'traffic', color: '#ef4444' }),
    true
  );
  assert.equal(
    checkRacerCollision(0, { id: 1, lane: 1, y: 0.8, kind: 'traffic', color: '#ef4444' }),
    false
  );

  const stepRes = stepRacerEntities(
    [
      { id: 1, lane: 1, y: 0.78, kind: 'coin', color: '#facc15' },
      { id: 2, lane: 0, y: 1.06, kind: 'traffic', color: '#ef4444' },
    ],
    1,
    0.5,
    0.1
  );
  assert.equal(stepRes.coinsCollected, 1);
  assert.equal(stepRes.crashed, false);
  assert.equal(stepRes.passedScore, 10);
  assert.equal(stepRes.obstacles.length, 0);

  const target = {
    id: 1,
    x: 0.5,
    y: 0.5,
    radius: 0.08,
    vx: 0.6,
    vy: -0.6,
    points: 20,
    color: '#38bdf8',
  };
  assert.equal(checkBlasterHit(0.52, 0.52, target), true);
  assert.equal(checkBlasterHit(0.1, 0.1, target), false);

  const bounced = stepBlasterTargets(
    [{ ...target, x: 0.96, vx: 0.5, y: 0.5, vy: 0 }],
    0.1
  );
  assert.ok(bounced[0].vx < 0);
  assert.ok(bounced[0].x <= 1 - (target.radius + 0.03) + 1e-6);

  assert.equal(computeMiniGameCoinReward(5, 'racer'), 0);
  assert.equal(computeMiniGameCoinReward(100, 'racer'), 35);
  assert.equal(computeMiniGameCoinReward(100, 'blaster'), 45);
  assert.equal(computeMiniGameCoinReward(999, 'blaster'), 180);
});
