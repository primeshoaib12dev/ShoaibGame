import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  AlertTriangle,
  Camera,
  Heart,
  Home,
  Lightbulb,
  Play,
  Radio,
  ShieldAlert,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DialogueBox } from './DialogueBox';
import { GamingMiniGameModal } from './GamingMiniGameModal';
import { InteractionMenu } from './InteractionMenu';
import { NewYearTvModal } from './NewYearTvModal';
import { PhoneModal } from './PhoneModal';
import { TicketCounterModal, VillageShopModal } from './ShopAndTicketModals';
import { TrainJourneyOverlay } from './TrainJourneyOverlay';
import { BuiltInterior, buildCityBuildingInterior } from './InteriorRenderer';
import { MiniGameId } from '../game/miniGameLogic';
import {
  ALL_CITY_OBSTACLES,
  ANAND_VIHAR_TICKET_COUNTER_POS,
  AmazonProduct,
  AmbulanceState,
  BuildingEntrance,
  CITY_AIRPORT_RUNWAY,
  CITY_BOUNDS,
  CITY_BUILDINGS,
  CITY_BUILDING_ENTRANCES,
  CITY_CAR_SPAWN_POS,
  CITY_EXT_GARAGE_POS,
  CITY_GARDEN_GATE_POS,
  CITY_HOME_DOOR_POS,
  CITY_HORIZONTAL_ROADS,
  CITY_NPCS,
  CITY_PACK_PLACEMENTS,
  CITY_PLAYGROUND_POS,
  CITY_POOL_POS,
  CITY_VERTICAL_ROADS,
  CabDestination,
  CameraViewMode,
  CarCatalogItem,
  CityActorState,
  CoinPickup,
  DEFAULT_PARTNER_STATE,
  DESI_RADIO_STATIONS,
  DesiRadioStationId,
  FestivalKind,
  GAO_BUILDINGS,
  GAO_EXTRA_LANDMARKS,
  GAO_INTERACTION_SPOTS,
  GF_DIALOGUE_TREE,
  GraphicsQuality,
  HOUSE_BALCONY_POS,
  HOUSE_BATH_POS,
  HOUSE_BED_APPROACH_POS,
  HOUSE_BED_POS,
  HOUSE_BOUNDS,
  HOUSE_CHAIR_POS,
  HOUSE_CHAIR_STAND_POS,
  HOUSE_CONSOLE_POS,
  HOUSE_DINING_SIT_POS,
  HOUSE_DOOR_POS,
  HOUSE_DRESSING_POS,
  HOUSE_F2_BATH_POS,
  HOUSE_FLOOR_OBSTACLES,
  HOUSE_GAMING_POS,
  HOUSE_GARAGE_CAR_POS,
  HOUSE_GF_POS,
  HOUSE_GUEST2_BED_APPROACH_POS,
  HOUSE_GUEST2_BED_POS,
  HOUSE_GUEST_BED_APPROACH_POS,
  HOUSE_GUEST_BED_POS,
  HOUSE_KITCHEN_POS,
  HOUSE_OBSTACLES,
  HOUSE_OFFICE_POS,
  HOUSE_SHOWER_POS,
  HOUSE_SINK_POS,
  HOUSE_SOFA_SIT_POS,
  HOUSE_SOFA_STAND_POS,
  HOUSE_STAIRS_POS,
  HOUSE_TOILET_POS,
  HOUSE_TV_POS,
  HouseWorkerState,
  INITIAL_CITY_COINS,
  InteractiveObjectKind,
  MansionFloor,
  NearbyInteraction,
  NpcExpression,
  NpcMemoryState,
  OUTFITS,
  PartnerState,
  PersistedGameSave,
  PlayerActionPose,
  RESIDENTIAL_VILLAS,
  SAMUDHYI_MAIDAN_TENT_RECT,
  SAMUDHYI_VENUE_GROUNDS,
  SHAADI_AMBIENT_HINDI_CHATS,
  SHAADI_BARAT_POS,
  SHAADI_EXTRA_SPOTS,
  SHAADI_INTERACTION_SPOTS,
  SpawnedCar,
  StreetNpcState,
  TRAIN_STATIONS,
  TRAIN_WAYPOINTS,
  ControlSchemeMode,
  TimeOfDayPreset,
  TrainState,
  TrainTicketRecord,
  VICE_SKYLINE_BLOCKS,
  VILLAGE_SHOPS,
  VillageShopDef,
  VillageShopItem,
  WEAPONS_CATALOG,
  WeaponId,
  WeatherMode,
  WifeAiState,
  WorldZone,
  applyEatMeal,
  clampCameraZoomFactor,
  clampDt,
  clampTouchSensitivity,
  computeDailyRoutineActivity,
  computeDayNightAtmosphere,
  computeJumpHeight,
  createInitialAmbulanceState,
  createInitialHouseWorkers,
  createInitialNpcMemory,
  createInitialStreetNpcs,
  createInitialTrainState,
  createInitialWifeAiState,
  cycleCameraMode,
  cycleDesiRadioStation,
  detectNearbyInteraction,
  findNearestBulletHit,
  formatGameClock,
  getCameraModeLabel,
  getGraphicsSettings,
  getInteractionMenuOptions,
  getInteriorBounds,
  getInteriorDoorPos,
  getInteriorObstacles,
  isTrafficLaneBlocked,
  movePlayerWithObstacles,
  normalizeJoystickVector,
  parseGamepadInput,
  pickNonRepeatingHindiLine,
  proposeAndMarryNpc,
  reactStreetNpcsToPlayerWave,
  recordNpcConversationMemory,
  resolveCircleRectCollision,
  resolveNpcMemoryNote,
  resolveVehiclePairCollision,
  stepAmbulanceRescue,
  stepCarPhysicsWithAccident,
  stepHouseWorkers,
  stepStreetNpcs,
  stepTrainMovement,
  stepWifeMovement,
  tickHunger,
} from '../game/worldLogic';
import {
  FbxWorkerRig,
  animateFbxWorker,
  loadFbxHouseWorker,
} from '../game/fbxWorkerLoader';
import {
  createAnandViharTicketCounterModel,
  createAutoRickshawModel,
  createBathroomPrivacyCurtainModel,
  createChaupalFestivalPropsModel,
  createCricketGroundModel,
  createCropFarmingFieldModel,
  createElectricityPoleModel,
  createGamingConsoleSetupModel,
  createGaoExtraLandmarkModel,
  createMultiClassExpressTrainModel,
  createParkedBusModel,
  createTractorModel,
  createWeddingBaratProcessionModel,
} from '../game/villageModels';
import {
  GlbActorController,
  createGlbCharacterActor,
} from '../game/glbCharacterLoader';
import {
  attachGlbCarToRig,
  placeCityPackModels,
} from '../game/packModelLoader';
import {
  EmergencyVehicleRig,
  HumanoidRig,
  VehicleRig,
  animateHumanoid,
  createAirportSetModel,
  createAmbulanceModel,
  createBalconyGalleryModel,
  createBrandedRestaurantBuildingModel,
  createChandelierModel,
  createCloudClusterModel,
  createCoinMesh,
  createFestiveWeddingDecorModel,
  createFlowerBushModel,
  createGarageDoorModel,
  createGardenGateModel,
  createGardenLanternModel,
  createGrandStaircaseModel,
  createHeartMesh,
  createHomeOfficeModel,
  createHumanoidModel,
  createKitchenSuiteModel,
  createLifeguardTowerModel,
  createLuxuryBathroomSuiteModel,
  createLuxuryBedModel,
  createLuxuryChairModel,
  createNeonBillboardModel,
  createOceanPierModel,
  createPalmTreeModel,
  createPetrolStationModel,
  createPlaygroundParkModel,
  createPlazaFountainModel,
  createPoliceCarModel,
  createRailTrackLoopModel,
  createResidentialVillaModel,
  createRgbGamingRoomModel,
  createSamudhyiBhawanFacadeModel,
  createSamudhyiGroundCelebrationModel,
  createStreetLampModel,
  createSwimmingPoolModel,
  createTaxiCabModel,
  createTerraceRvModel,
  createTraditionalDiyaPillarModel,
  createTrafficSpecialModel,
  createTrainStationPlatformModel,
  createVehicleModel,
  createViceCityBuilding,
  createVillageCottageModel,
  createVillageCropFieldModel,
  createVillageWellModel,
  createWalkInWardrobeModel,
  createWeddingFlowerUrnModel,
  createWeddingMaidanTentModel,
  createWeddingSideTentModel,
  createWeddingSkyArchModel,
} from '../game/threeModels';
import {
  createAirportRunwayTexture,
  createAsphaltTexture,
  createBillboardTexture,
  createBuildingFacadeTexture,
  createContactShadowTexture,
  createDynamicSkyTexture,
  createGamingScreenTexture,
  createKitchenTileTexture,
  createLuxuryMarbleTexture,
  createNewYearTvScreenTexture,
  createPoolCausticTexture,
  createSidewalkTexture,
  createViceSignTexture,
  createVillageGroundTexture,
  createWoodFloorTexture,
  detectSoftwareWebGL,
  loadCityPackTextures,
} from '../game/threeTextures';
import { soundEngine } from '../utils/audioEngine';

interface GameWorld3DProps {
  save: PersistedGameSave;
  paused: boolean;
  onSetPaused: (paused: boolean) => void;
  onAddCoins: (amount: number) => void;
  onSelectOutfit: (outfitId: string) => {
    status: 'equipped' | 'unlocked' | 'insufficient_coins';
  };
  onOrderCar: (catalogId: string) => {
    status: 'ordered' | 'insufficient_coins';
    car?: CarCatalogItem | null;
  };
  onBookCab: (destinationId: string) => {
    status: 'booked' | 'insufficient_coins';
    destination?: CabDestination;
  };
  onBuyAmazon: (productId: string) => {
    status: 'purchased' | 'already_owned' | 'insufficient_coins';
    product?: AmazonProduct;
  };
  onPurchaseShopItem?: (
    shopId: string,
    itemId: string
  ) => { status: 'purchased' | 'insufficient_coins'; item?: VillageShopItem };
  onPurchaseTrainTicket?: (
    classId: TrainTicketRecord['classId']
  ) => { status: 'purchased' | 'insufficient_coins'; ticket?: TrainTicketRecord };
  onConsumeTrainTicket?: () => void;
  onToggleMute: () => void;
  onBackToLobby: () => void;
}

const HOUSE_SCALE = 0.03; // 1280x920 -> 38.4m x 27.6m 3-Floor Ultra Luxury Mansion
const CITY_SCALE = 0.08; // 3600x2600 -> 288m x 208m Vice City + Gao Village + Railway
const FLOOR_HEIGHT_3D = 4.0;
const JOYSTICK_MAX_RADIUS = 30;

// Reusable scratch vectors outside RAF (zero GC)
const _camTarget = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _tracerDir = new THREE.Vector3();
const _tracerMid = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);

const INITIAL_DRIVEWAY_CARS: SpawnedCar[] = [
  {
    instanceId: 'starter-lambo',
    catalogId: 'car-lamborghini',
    name: 'Lamborghini Revuelto',
    color: '#F5A623',
    accent: '#0B0D10',
    maxSpeed: 420,
    x: CITY_CAR_SPAWN_POS.x,
    y: CITY_CAR_SPAWN_POS.y,
    angle: 0,
    speed: 0,
  },
  {
    instanceId: 'starter-bike',
    catalogId: 'car-amber-bike',
    name: 'Nazim Apex Bike',
    color: '#F5A623',
    accent: '#0B0D10',
    maxSpeed: 370,
    x: CITY_CAR_SPAWN_POS.x + 175,
    y: CITY_CAR_SPAWN_POS.y + 62,
    angle: 0,
    speed: 0,
  },
  {
    instanceId: 'starter-bmw',
    catalogId: 'car-bmw',
    name: 'BMW M4 Coupe',
    color: '#2563EB',
    accent: '#E2E8F0',
    maxSpeed: 375,
    x: CITY_CAR_SPAWN_POS.x + 215,
    y: CITY_CAR_SPAWN_POS.y,
    angle: 0,
    speed: 0,
  },
  {
    instanceId: 'starter-mercedes',
    catalogId: 'car-mercedes',
    name: 'Mercedes-AMG GT',
    color: '#CBD5E1',
    accent: '#0B0D10',
    maxSpeed: 390,
    x: CITY_CAR_SPAWN_POS.x + 325,
    y: CITY_CAR_SPAWN_POS.y,
    angle: 0,
    speed: 0,
  },
  {
    instanceId: 'starter-tata',
    catalogId: 'car-tata',
    name: 'Tata Harrier EV',
    color: '#10B981',
    accent: '#F8FAFC',
    maxSpeed: 330,
    x: CITY_CAR_SPAWN_POS.x + 435,
    y: CITY_CAR_SPAWN_POS.y,
    angle: 0,
    speed: 0,
  },
  {
    instanceId: 'village-tractor',
    catalogId: 'car-tractor',
    name: 'Swaraj Kisan Tractor',
    color: '#DC2626',
    accent: '#FACC15',
    maxSpeed: 210,
    x: 3140,
    y: 2365,
    angle: Math.PI,
    speed: 0,
  },
  {
    instanceId: 'saharsa-auto',
    catalogId: 'car-auto',
    name: 'Bajaj RE Auto-Rickshaw',
    color: '#EAB308',
    accent: '#15803D',
    maxSpeed: 255,
    x: 3360,
    y: 2145,
    angle: Math.PI,
    speed: 0,
  },
  {
    instanceId: 'gao-auto',
    catalogId: 'car-auto',
    name: 'Bajaj RE Auto-Rickshaw',
    color: '#EAB308',
    accent: '#15803D',
    maxSpeed: 255,
    x: 2785,
    y: 1995,
    angle: 0,
    speed: 0,
  },
];

export const GameWorld3D: React.FC<GameWorld3DProps> = ({
  save,
  paused,
  onSetPaused,
  onAddCoins,
  onSelectOutfit,
  onOrderCar,
  onBookCab,
  onBuyAmazon,
  onPurchaseShopItem,
  onPurchaseTrainTicket,
  onConsumeTrainTicket,
  onToggleMute,
  onBackToLobby,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const minimapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const landscapeKnobRef = useRef<HTMLDivElement | null>(null);

  const [zone, setZone] = useState<WorldZone>('house');
  const [mansionFloor, setMansionFloor] = useState<MansionFloor>(1);
  const [interiorName, setInteriorName] = useState<string>('');
  const [cameraMode, setCameraMode] = useState<CameraViewMode>('third_person');
  const [touchSensitivity, setTouchSensitivity] = useState<number>(1.2);
  const [showCamSettings, setShowCamSettings] = useState<boolean>(false);
  const [accidentBanner, setAccidentBanner] = useState<boolean>(false);
  const [partnerState, setPartnerState] = useState<PartnerState>(DEFAULT_PARTNER_STATE);
  const [cutsceneMode, setCutsceneMode] = useState<'kiss' | 'wedding' | null>(null);
  const [nearby, setNearby] = useState<NearbyInteraction>({ type: null, label: '' });
  const [activeMenuKind, setActiveMenuKind] = useState<InteractiveObjectKind | null>(null);
  const [activeMenuTitle, setActiveMenuTitle] = useState<string>('');
  const [dialogueId, setDialogueId] = useState<string | null>(null);
  const [isTvOpen, setIsTvOpen] = useState(false);
  const [tvOn, setTvOn] = useState(true);
  const [tvChannel, setTvChannel] = useState(0);
  const [isPhoneOpen, setIsPhoneOpen] = useState(false);
  const [weaponId, setWeaponId] = useState<WeaponId>('fists');
  const [wantedLevel, setWantedLevel] = useState<number>(0);
  const [playerHp, setPlayerHp] = useState<number>(100);
  const [hunger, setHunger] = useState<number>(84);
  const [renderedInterior, setRenderedInterior] = useState<string>('');
  const [ambulancePhase, setAmbulancePhase] = useState<AmbulanceState['phase']>('idle');
  const [isRidingTrain, setIsRidingTrain] = useState<boolean>(false);
  const [wifePos, setWifePos] = useState<{ x: number; y: number }>({
    x: Math.round(HOUSE_GF_POS.x),
    y: Math.round(HOUSE_GF_POS.y),
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [ambientSpeech, setAmbientSpeech] = useState<{ speaker: string; text: string } | null>(null);
  const [npcMemory, setNpcMemory] = useState<NpcMemoryState>(() => createInitialNpcMemory());
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>('medium');
  const [weatherMode, setWeatherMode] = useState<WeatherMode>('auto');
  const [timePreset, setTimePreset] = useState<TimeOfDayPreset>('auto');
  const [ticketCounterOpen, setTicketCounterOpen] = useState(false);
  const [activeVillageShop, setActiveVillageShop] = useState<VillageShopDef | null>(null);
  const [trainJourneyOpen, setTrainJourneyOpen] = useState(false);
  const [activeFestival, setActiveFestival] = useState<FestivalKind>('diwali');
  const [gameClockText, setGameClockText] = useState<string>(() => formatGameClock(14.5));
  const [controlScheme, setControlScheme] = useState<ControlSchemeMode>('auto');
  const [showTouchControls, setShowTouchControls] = useState<boolean>(true);
  const [gamepadName, setGamepadName] = useState<string | null>(null);
  const [pointerLocked, setPointerLocked] = useState<boolean>(false);
  const [miniGameOpen, setMiniGameOpen] = useState<MiniGameId | null>(null);
  const [drivingVehicleName, setDrivingVehicleName] = useState<string | null>(null);
  const [drivingSpeedKmh, setDrivingSpeedKmh] = useState<number>(0);
  const [headlightsOn, setHeadlightsOn] = useState<boolean>(false);
  const [radioStation, setRadioStation] = useState<DesiRadioStationId>('off');

  const zoneRef = useRef<WorldZone>('house');
  const mansionFloorRef = useRef<MansionFloor>(1);
  const activeInteriorRef = useRef<BuildingEntrance | null>(null);
  const pendingInteriorSwapRef = useRef<BuildingEntrance | null>(null);
  const forceHudSyncRef = useRef<boolean>(false);
  const pausedRef = useRef<boolean>(paused);
  const overlayOpenRef = useRef<boolean>(false);
  const talkingActiveRef = useRef<boolean>(false);
  const cutsceneRef = useRef<'kiss' | 'wedding' | null>(null);
  const partnerStateRef = useRef<PartnerState>(DEFAULT_PARTNER_STATE);
  const outfitRef = useRef(OUTFITS[0]);
  const purchasedAmazonRef = useRef<string[]>(save.purchasedAmazonIds);
  const playerActorRef = useRef<GlbActorController | null>(null);
  const gfActorRef = useRef<GlbActorController | null>(null);
  const gfPosRef = useRef<{ x: number; y: number }>({ ...HOUSE_GF_POS });
  const wifeAiRef = useRef<WifeAiState>(createInitialWifeAiState());
  const streetNpcsRef = useRef<StreetNpcState[]>(createInitialStreetNpcs());
  const houseWorkersRef = useRef<HouseWorkerState[]>(createInitialHouseWorkers());
  const activeShopIdRef = useRef<string | null>(null);
  const activeWorkerIdRef = useRef<string | null>(null);
  const activeFestivalRef = useRef<FestivalKind>('diwali');
  const photoFlashPulseRef = useRef<number>(0);
  const bathroomSeqRef = useRef<{ stage: 'toilet' | 'shower'; timer: number; onFloor2: boolean } | null>(null);
  const lastLineIndicesRef = useRef<Record<string, number>>({});
  const lastServedDishTickRef = useRef<number>(0);
  const npcMemoryRef = useRef<NpcMemoryState>(createInitialNpcMemory());
  const shaadiReactionRef = useRef<{ expr: NpcExpression; timer: number }>({ expr: 'neutral', timer: 0 });
  const activeShaadiSpeechRef = useRef<{ speaker: string; text: string; timer: number } | null>(null);
  const israelPosRef = useRef<{ x: number; y: number }>({ ...SHAADI_INTERACTION_SPOTS.waiterIsrael });
  const dilkashPosRef = useRef<{ x: number; y: number }>({ ...SHAADI_INTERACTION_SPOTS.cleanerDilkash });
  const trainRef = useRef<TrainState>(createInitialTrainState());
  const isRidingTrainRef = useRef<boolean>(false);
  const cabDispatchPosRef = useRef<{ x: number; y: number; active: boolean }>({ x: 250, y: 425, active: false });
  const showerActiveRef = useRef<boolean>(false);
  const crashEffectTimerRef = useRef<number>(0);
  const headlightsOnRef = useRef<boolean>(false);
  const radioStationRef = useRef<DesiRadioStationId>('off');
  const baratCelebrationTimerRef = useRef<number>(0);
  const isSittingRef = useRef<false | 'sofa' | 'chair'>(false);
  const isLyingDownRef = useRef<boolean>(false);
  const isSwimmingRef = useRef<boolean>(false);
  const isCrouchingRef = useRef<boolean>(false);
  const isRunningRef = useRef<boolean>(false);
  const gateOpenRef = useRef<boolean>(false);
  const garageDoorOpenRef = useRef<boolean>(false);
  const tvOnRef = useRef<boolean>(true);
  const tvChannelRef = useRef<number>(0);
  const actionPoseRef = useRef<PlayerActionPose>('none');
  const activeMenuKindRef = useRef<InteractiveObjectKind | null>(null);
  const activeBedTargetRef = useRef<'master' | 'guest' | 'guest2'>('master');
  const approachTargetRef = useRef<{
    x2d: number;
    y2d: number;
    angle: number;
    pose: PlayerActionPose;
    toast?: string;
    onArrive?: () => void;
  } | null>(null);
  const graphicsQualityRef = useRef<GraphicsQuality>('medium');
  const weatherModeRef = useRef<WeatherMode>('auto');
  const timePresetRef = useRef<TimeOfDayPreset>('auto');
  const jumpTimerRef = useRef<number>(-1);
  const [isSitting, setIsSitting] = useState<false | 'sofa' | 'chair'>(false);
  const [isLyingDown, setIsLyingDown] = useState<boolean>(false);
  const [isSwimming, setIsSwimming] = useState<boolean>(false);
  const [isCrouching, setIsCrouching] = useState<boolean>(false);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [gateOpen, setGateOpen] = useState<boolean>(false);
  const [garageDoorOpen, setGarageDoorOpen] = useState<boolean>(false);
  const [actionPose, setActionPose] = useState<PlayerActionPose>('none');

  const weaponRef = useRef<WeaponId>('fists');
  const weaponCooldownRef = useRef<number>(0);
  const wantedLevelRef = useRef<number>(0);
  const wantedDecayTimerRef = useRef<number>(0);
  const playerHpRef = useRef<number>(100);
  const hungerRef = useRef<number>(84);
  const eatTimerRef = useRef<number>(0);
  const ambulanceRef = useRef<AmbulanceState>(createInitialAmbulanceState());
  const fireRequestedRef = useRef<boolean>(false);

  const cityActorsRef = useRef<CityActorState[]>([
    ...CITY_NPCS.map((n) => ({
      id: n.id,
      name: n.name,
      role: n.role,
      kind: 'resident' as const,
      isFemale: n.isFemale,
      jacketColor: n.jacketColor,
      pantsColor: n.pantsColor,
      dialogueId: n.dialogueId,
      x: n.x,
      y: n.y,
      angle: 0,
      hp: 100,
      maxHp: 100,
      status: 'active' as const,
      aimTimer: 0,
      respawnTimer: 0,
    })),
    {
      id: 'police-1',
      name: 'Officer Diaz',
      role: 'VCPD Officer',
      kind: 'police',
      jacketColor: '#1E3A8A',
      pantsColor: '#0F172A',
      x: 465,
      y: 380,
      angle: 0,
      hp: 100,
      maxHp: 100,
      status: 'rescued',
      aimTimer: 0,
      respawnTimer: 0,
    },
    {
      id: 'police-2',
      name: 'Officer Vance',
      role: 'VCPD Patrol',
      kind: 'police',
      jacketColor: '#1E3A8A',
      pantsColor: '#0F172A',
      x: 945,
      y: 430,
      angle: 0,
      hp: 100,
      maxHp: 100,
      status: 'rescued',
      aimTimer: 0,
      respawnTimer: 0,
    },
  ]);

  // Camera state refs read inside RAF without re-mounting WebGL
  const cameraModeRef = useRef<CameraViewMode>('third_person');
  const sensitivityRef = useRef<number>(1.2);
  const camYawRef = useRef<number>(0);
  const camPitchRef = useRef<number>(0.18);
  const camZoomRef = useRef<number>(1.0);
  const gamepadPrevButtonsRef = useRef<boolean[]>([]);
  const gamepadConnectedRef = useRef<boolean>(false);
  const controlSchemeRef = useRef<ControlSchemeMode>('auto');
  const onSetPausedRef = useRef(onSetPaused);
  onSetPausedRef.current = onSetPaused;

  const snapCameraRef = useRef<boolean>(true);
  const playerRef = useRef({
    x: 640,
    y: 740,
    angle: -Math.PI / 2,
    speed: 0,
  });
  const drivingCarIdRef = useRef<string | null>(null);
  const carsRef = useRef<SpawnedCar[]>(INITIAL_DRIVEWAY_CARS.map((c) => ({ ...c })));
  const pendingCarsRef = useRef<SpawnedCar[]>([]);
  const coinsRef = useRef<CoinPickup[]>(
    INITIAL_CITY_COINS.map((c) => ({ ...c }))
  );

  const keysRef = useRef<Set<string>>(new Set());
  const joyVecRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const joyPointerIdRef = useRef<number | null>(null);
  const onAddCoinsRef = useRef(onAddCoins);
  onAddCoinsRef.current = onAddCoins;
  const onSelectOutfitRef = useRef(onSelectOutfit);
  onSelectOutfitRef.current = onSelectOutfit;
  const actionHandlersRef = useRef<{
    triggerAction: () => void;
    triggerJump: () => void;
    triggerPunch: () => void;
    triggerWave: () => void;
    toggleCrouch: () => void;
    toggleRun: () => void;
    triggerVehicleHorn: () => void;
    toggleHeadlights: () => void;
    cycleVehicleRadio: () => void;
  }>({
    triggerAction: () => {},
    triggerJump: () => {},
    triggerPunch: () => {},
    triggerWave: () => {},
    toggleCrouch: () => {},
    toggleRun: () => {},
    triggerVehicleHorn: () => {},
    toggleHeadlights: () => {},
    cycleVehicleRadio: () => {},
  });

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    cameraModeRef.current = cameraMode;
  }, [cameraMode]);

  useEffect(() => {
    sensitivityRef.current = touchSensitivity;
  }, [touchSensitivity]);

  useEffect(() => {
    graphicsQualityRef.current = graphicsQuality;
  }, [graphicsQuality]);

  useEffect(() => {
    weatherModeRef.current = weatherMode;
  }, [weatherMode]);

  useEffect(() => {
    timePresetRef.current = timePreset;
  }, [timePreset]);

  useEffect(() => {
    controlSchemeRef.current = controlScheme;
  }, [controlScheme]);

  useEffect(() => {
    const onGamepadConnect = (e: GamepadEvent) => {
      gamepadConnectedRef.current = true;
      setGamepadName(e.gamepad.id || 'Controller');
      setToastMsg(`Gamepad Connected: ${(e.gamepad.id || 'Controller').slice(0, 28)}`);
    };
    const onGamepadDisconnect = () => {
      const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : [];
      if (pads.length === 0) {
        gamepadConnectedRef.current = false;
        gamepadPrevButtonsRef.current = [];
        setGamepadName(null);
        setToastMsg('Gamepad Disconnected');
      }
    };
    const onLockChange = () => {
      setPointerLocked(Boolean(document.pointerLockElement));
    };
    window.addEventListener('gamepadconnected', onGamepadConnect);
    window.addEventListener('gamepaddisconnected', onGamepadDisconnect);
    document.addEventListener('pointerlockchange', onLockChange);
    return () => {
      window.removeEventListener('gamepadconnected', onGamepadConnect);
      window.removeEventListener('gamepaddisconnected', onGamepadDisconnect);
      document.removeEventListener('pointerlockchange', onLockChange);
    };
  }, []);

  useEffect(() => {
    activeMenuKindRef.current = activeMenuKind;
  }, [activeMenuKind]);

  useEffect(() => {
    tvOnRef.current = tvOn;
  }, [tvOn]);

  useEffect(() => {
    tvChannelRef.current = tvChannel;
  }, [tvChannel]);

  useEffect(() => {
    weaponRef.current = weaponId;
    playerActorRef.current?.setWeapon(weaponId);
  }, [weaponId]);

  useEffect(() => {
    talkingActiveRef.current = Boolean(dialogueId);
    overlayOpenRef.current = Boolean(
      dialogueId ||
        isTvOpen ||
        isPhoneOpen ||
        ticketCounterOpen ||
        activeVillageShop ||
        trainJourneyOpen ||
        miniGameOpen ||
        paused ||
        cutsceneMode
    );
  }, [dialogueId, isTvOpen, isPhoneOpen, ticketCounterOpen, activeVillageShop, trainJourneyOpen, miniGameOpen, paused, cutsceneMode]);

  useEffect(() => {
    cutsceneRef.current = cutsceneMode;
    if (!cutsceneMode) return;
    const t = window.setTimeout(() => {
      setCutsceneMode(null);
      gfPosRef.current = { ...HOUSE_GF_POS };
    }, 3600);
    return () => window.clearTimeout(t);
  }, [cutsceneMode]);

  useEffect(() => {
    partnerStateRef.current = partnerState;
  }, [partnerState]);

  useEffect(() => {
    const nextOutfit =
      OUTFITS.find((o) => o.id === save.selectedOutfitId) ?? OUTFITS[0];
    outfitRef.current = nextOutfit;
    if (playerActorRef.current) {
      playerActorRef.current.updateOutfit(nextOutfit);
    }
  }, [save.selectedOutfitId]);

  useEffect(() => {
    purchasedAmazonRef.current = save.purchasedAmazonIds;
  }, [save.purchasedAmazonIds]);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 4200);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    if (!accidentBanner) return;
    const t = window.setTimeout(() => setAccidentBanner(false), 2600);
    return () => window.clearTimeout(t);
  }, [accidentBanner]);

  const startDialogueNode = useCallback((nodeId: string) => {
    const node = GF_DIALOGUE_TREE[nodeId];
    if (!node) return;
    soundEngine.speakLine(node.text, node.speaker);
    setDialogueId(nodeId);
  }, []);

  const triggerJump = useCallback(() => {
    if (
      pausedRef.current ||
      overlayOpenRef.current ||
      drivingCarIdRef.current ||
      isSittingRef.current ||
      isLyingDownRef.current ||
      jumpTimerRef.current >= 0
    ) {
      return;
    }
    approachTargetRef.current = null;
    setActiveMenuKind(null);
    if (isCrouchingRef.current) {
      isCrouchingRef.current = false;
      setIsCrouching(false);
    }
    jumpTimerRef.current = 0;
    playerActorRef.current?.triggerOneShot('Jump');
    soundEngine.playClick();
  }, []);

  const toggleRun = useCallback(() => {
    if (pausedRef.current || overlayOpenRef.current) return;
    setIsRunning((prev) => {
      const next = !prev;
      isRunningRef.current = next;
      return next;
    });
    soundEngine.playClick();
  }, []);

  const toggleCrouch = useCallback(() => {
    if (pausedRef.current || overlayOpenRef.current || drivingCarIdRef.current) return;
    approachTargetRef.current = null;
    setActiveMenuKind(null);
    if (isLyingDownRef.current || isSittingRef.current) {
      isLyingDownRef.current = false;
      isSittingRef.current = false;
      setIsLyingDown(false);
      setIsSitting(false);
    }
    setIsCrouching((prev) => {
      const next = !prev;
      isCrouchingRef.current = next;
      return next;
    });
    soundEngine.playClick();
  }, []);

  const triggerPunch = useCallback(() => {
    if (pausedRef.current || overlayOpenRef.current || drivingCarIdRef.current) {
      return;
    }
    approachTargetRef.current = null;
    setActiveMenuKind(null);
    if (isLyingDownRef.current || isSittingRef.current) {
      isLyingDownRef.current = false;
      isSittingRef.current = false;
      setIsLyingDown(false);
      setIsSitting(false);
    }
    playerActorRef.current?.triggerOneShot('Wave');
    if (zoneRef.current === 'city') {
      fireRequestedRef.current = true;
    } else {
      soundEngine.playGunshot('fists');
    }
  }, []);

  const triggerWave = useCallback(() => {
    if (pausedRef.current || overlayOpenRef.current || drivingCarIdRef.current) return;
    approachTargetRef.current = null;
    if (isLyingDownRef.current || isSittingRef.current) {
      isLyingDownRef.current = false;
      isSittingRef.current = false;
      setIsLyingDown(false);
      setIsSitting(false);
    }
    setActiveMenuKind(null);
    actionPoseRef.current = 'none';
    setActionPose('none');
    playerActorRef.current?.triggerOneShot('Wave');
    soundEngine.playClick();
    if (zoneRef.current === 'city') {
      streetNpcsRef.current = reactStreetNpcsToPlayerWave(
        streetNpcsRef.current,
        playerRef.current.x,
        playerRef.current.y
      );
      const greeted = streetNpcsRef.current.find((n) => n.activity === 'reacting' && n.chatLine);
      if (greeted && greeted.chatLine) {
        soundEngine.speakLine(greeted.chatLine, greeted.name);
        setToastMsg(`${greeted.name}: "${greeted.chatLine}"`);
        return;
      }
    } else if (
      zoneRef.current === 'interior' &&
      activeInteriorRef.current?.theme === 'shaadi'
    ) {
      shaadiReactionRef.current = { expr: 'happy', timer: 3.5 };
      activeShaadiSpeechRef.current = {
        speaker: 'Taslim & Alina',
        text: 'नमस्ते नाज़िम भाई! दावत का मज़ा लीजिए!',
        timer: 3.5,
      };
      soundEngine.speakLine('नमस्ते नाज़िम भाई! दावत का मज़ा लीजिए!', 'Taslim');
      setToastMsg('शादी हॉल में सब मुस्कुरा रहे हैं!');
      return;
    }
    setToastMsg('नमस्ते! हाथ हिलाकर अभिवादन किया!');
  }, []);

  const selectWeapon = useCallback((nextWeapon: WeaponId) => {
    setWeaponId(nextWeapon);
    weaponRef.current = nextWeapon;
    playerActorRef.current?.setWeapon(nextWeapon);
    soundEngine.playClick();
    setToastMsg(`Equipped ${WEAPONS_CATALOG[nextWeapon].label}!`);
  }, []);

  const resetDrivingControls = useCallback(() => {
    headlightsOnRef.current = false;
    setHeadlightsOn(false);
    radioStationRef.current = 'off';
    setRadioStation('off');
    soundEngine.setRadioStation('off');
    setDrivingVehicleName(null);
    setDrivingSpeedKmh(0);
  }, []);

  const triggerVehicleHorn = useCallback(() => {
    const car = carsRef.current.find((c) => c.instanceId === drivingCarIdRef.current);
    if (!car) return;
    const kind =
      car.catalogId === 'car-amber-bike'
        ? 'bike'
        : car.catalogId === 'car-tractor'
          ? 'tractor'
          : car.catalogId === 'car-auto'
            ? 'auto'
            : 'car';
    soundEngine.playVehicleHorn(kind);
    setToastMsg('पों-पों! हॉर्न बजाया');
  }, []);

  const toggleHeadlights = useCallback(() => {
    if (!drivingCarIdRef.current) return;
    const next = !headlightsOnRef.current;
    headlightsOnRef.current = next;
    setHeadlightsOn(next);
    soundEngine.playClick();
    setToastMsg(next ? '💡 हेडलाइट ऑन की!' : 'हेडलाइट बंद की।');
  }, []);

  const cycleVehicleRadio = useCallback(() => {
    if (!drivingCarIdRef.current) return;
    const next = cycleDesiRadioStation(radioStationRef.current);
    radioStationRef.current = next.id;
    setRadioStation(next.id);
    soundEngine.setRadioStation(next.id);
    soundEngine.playClick();
    setToastMsg(`📻 ${next.hindiLabel} (${next.name})`);
  }, []);

  const setPoseState = useCallback((pose: PlayerActionPose) => {
    actionPoseRef.current = pose;
    setActionPose(pose);
  }, []);

  const performEatMeal = useCallback(
    (
      mealName: string,
      hungerGain: number,
      hpGain: number,
      pose: PlayerActionPose = 'eat',
      durationSec = 4.2
    ) => {
      const res = applyEatMeal(hungerRef.current, playerHpRef.current, {
        name: mealName,
        hungerGain,
        hpGain,
      });
      hungerRef.current = res.hunger;
      playerHpRef.current = res.hp;
      setHunger(res.hunger);
      setPlayerHp(res.hp);
      eatTimerRef.current = durationSec;
      setPoseState(pose);
      soundEngine.playHealChime();
      setToastMsg(res.label);
    },
    [setPoseState]
  );

  const handleInteractionSelect = useCallback(
    (optionId: string) => {
      const kind = activeMenuKindRef.current;
      if (!kind) return;
      soundEngine.playClick();

      const clearAllStates = () => {
        showerActiveRef.current = false;
        isSittingRef.current = false;
        isLyingDownRef.current = false;
        isSwimmingRef.current = false;
        setIsSitting(false);
        setIsLyingDown(false);
        setIsSwimming(false);
        setPoseState('none');
      };

      if (kind === 'sofa') {
        if (optionId === 'sit' || optionId === 'relax') {
          isCrouchingRef.current = false;
          setIsCrouching(false);
          const pose: PlayerActionPose = optionId === 'relax' ? 'relax' : 'sit';
          approachTargetRef.current = {
            x2d: HOUSE_SOFA_SIT_POS.x,
            y2d: HOUSE_SOFA_SIT_POS.y,
            angle: -Math.PI / 2,
            pose,
            toast:
              optionId === 'relax'
                ? 'Reclining & relaxing on the Luxury Sofa.'
                : 'Sitting on the Grand Salon Sofa.',
            onArrive: () => {
              isSittingRef.current = 'sofa';
              setIsSitting('sofa');
              playerActorRef.current?.triggerOneShot('SitDown');
            },
          };
        } else if (optionId === 'stand_up') {
          approachTargetRef.current = null;
          clearAllStates();
          playerRef.current = {
            x: HOUSE_SOFA_STAND_POS.x,
            y: HOUSE_SOFA_STAND_POS.y,
            angle: Math.PI / 2,
            speed: 0,
          };
          playerActorRef.current?.triggerOneShot('StandUp');
          setActiveMenuKind(null);
          setToastMsg('Stood up from Sofa.');
        }
        return;
      }

      if (kind === 'bed') {
        const isGuest2 = activeBedTargetRef.current === 'guest2';
        const isGuest = activeBedTargetRef.current === 'guest';
        const bedPos = isGuest2
          ? HOUSE_GUEST2_BED_POS
          : isGuest
            ? HOUSE_GUEST_BED_POS
            : HOUSE_BED_POS;
        const standPos = isGuest2
          ? HOUSE_GUEST2_BED_APPROACH_POS
          : isGuest
            ? HOUSE_GUEST_BED_APPROACH_POS
            : HOUSE_BED_APPROACH_POS;

        if (optionId === 'sleep' || optionId === 'lie_down') {
          isCrouchingRef.current = false;
          isSittingRef.current = false;
          setIsCrouching(false);
          setIsSitting(false);
          const pose: PlayerActionPose = optionId === 'sleep' ? 'sleep' : 'lie';
          approachTargetRef.current = {
            x2d: bedPos.x,
            y2d: bedPos.y,
            angle: Math.PI / 2,
            pose,
            toast:
              optionId === 'sleep'
                ? 'Sleeping soundly in Luxury Suite (+30 HP).'
                : 'Lying down on the Luxury Bed (+15 HP).',
            onArrive: () => {
              isLyingDownRef.current = true;
              setIsLyingDown(true);
              const heal = optionId === 'sleep' ? 30 : 15;
              playerHpRef.current = Math.min(100, playerHpRef.current + heal);
              setPlayerHp(playerHpRef.current);
            },
          };
        } else if (optionId === 'wake_up') {
          approachTargetRef.current = null;
          clearAllStates();
          playerRef.current = {
            x: standPos.x,
            y: standPos.y,
            angle: 0,
            speed: 0,
          };
          setActiveMenuKind(null);
          setToastMsg('Woke up refreshed!');
        }
        return;
      }

      if (kind === 'tv') {
        if (optionId === 'tv_on') {
          tvOnRef.current = true;
          setTvOn(true);
          setPoseState('tv_remote');
          eatTimerRef.current = 1.3;
          setToastMsg('4K Smart LED TV चालू कर दिया गया।');
        } else if (optionId === 'tv_off') {
          tvOnRef.current = false;
          setTvOn(false);
          setPoseState('tv_remote');
          eatTimerRef.current = 1.2;
          setToastMsg('LED TV बंद कर दिया गया।');
        } else if (optionId === 'tv_channel') {
          const nextCh = (tvChannelRef.current + 1) % 3;
          tvOnRef.current = true;
          tvChannelRef.current = nextCh;
          setTvOn(true);
          setTvChannel(nextCh);
          setPoseState('tv_remote');
          eatTimerRef.current = 1.2;
          setToastMsg(`टीवी चैनल ${nextCh + 1} पर बदल दिया गया।`);
        } else if (optionId === 'tv_watch') {
          tvOnRef.current = true;
          setTvOn(true);
          setPoseState('watch_tv');
          soundEngine.playNewYearFirework();
          setActiveMenuKind(null);
          setIsTvOpen(true);
        }
        return;
      }

      if (kind === 'bathroom') {
        const onFloor2 = mansionFloorRef.current === 2;
        const bathBase = onFloor2 ? HOUSE_F2_BATH_POS : HOUSE_BATH_POS;
        const showerSpot = onFloor2
          ? { x: HOUSE_F2_BATH_POS.x + 25, y: HOUSE_F2_BATH_POS.y - 25 }
          : HOUSE_SHOWER_POS;
        const toiletSpot = onFloor2
          ? { x: HOUSE_F2_BATH_POS.x - 45, y: HOUSE_F2_BATH_POS.y }
          : HOUSE_TOILET_POS;
        const sinkSpot = onFloor2
          ? { x: HOUSE_F2_BATH_POS.x, y: HOUSE_F2_BATH_POS.y + 35 }
          : HOUSE_SINK_POS;

        if (optionId === 'use_toilet') {
          approachTargetRef.current = {
            x2d: toiletSpot.x,
            y2d: toiletSpot.y,
            angle: 0,
            pose: 'toilet',
            toast: 'बाथरूम का पर्दा बंद करके टॉयलेट का उपयोग कर रहे हैं...',
            onArrive: () => {
              isSittingRef.current = 'chair';
              setIsSitting('chair');
              bathroomSeqRef.current = { stage: 'toilet', timer: 2.2, onFloor2 };
            },
          };
        } else if (optionId === 'take_shower') {
          onSelectOutfitRef.current('outfit-halfpant');
          approachTargetRef.current = {
            x2d: showerSpot.x,
            y2d: showerSpot.y,
            angle: Math.PI / 2,
            pose: 'shower',
            toast: 'शॉवर से नहा रहे हैं (+30 HP)!',
            onArrive: () => {
              showerActiveRef.current = true;
              soundEngine.playWaterShower();
              playerHpRef.current = Math.min(100, playerHpRef.current + 30);
              setPlayerHp(playerHpRef.current);
              bathroomSeqRef.current = { stage: 'shower', timer: 2.8, onFloor2 };
            },
          };
        } else if (optionId === 'use_sink' || optionId === 'wash_hands') {
          approachTargetRef.current = {
            x2d: sinkSpot.x,
            y2d: sinkSpot.y,
            angle: Math.PI / 2,
            pose: 'sink',
            toast:
              optionId === 'wash_hands'
                ? 'सिंक पर हाथ धो रहे हैं (+10 HP)।'
                : 'मार्बल सिंक उपयोग कर रहे हैं।',
            onArrive: () => {
              soundEngine.playWaterShower();
              if (optionId === 'wash_hands') {
                playerHpRef.current = Math.min(100, playerHpRef.current + 10);
                setPlayerHp(playerHpRef.current);
              }
            },
          };
        } else if (optionId === 'exit_bath') {
          approachTargetRef.current = null;
          bathroomSeqRef.current = null;
          clearAllStates();
          playerRef.current = {
            x: bathBase.x - 75,
            y: bathBase.y,
            angle: Math.PI,
            speed: 0,
          };
          setActiveMenuKind(null);
          setToastMsg('बाथरूम से बाहर आ गए।');
        }
        return;
      }

      if (kind === 'kitchen') {
        if (optionId === 'cook_food') {
          approachTargetRef.current = {
            x2d: HOUSE_KITCHEN_POS.x,
            y2d: HOUSE_KITCHEN_POS.y,
            angle: -Math.PI / 2,
            pose: 'cook',
            toast: 'शेफ़ किचन में स्वादिष्ट खाना बना रहे हैं!',
            onArrive: () => {
              soundEngine.playKitchenChopAndSizzle();
            },
          };
        } else if (optionId === 'eat_food') {
          approachTargetRef.current = {
            x2d: HOUSE_DINING_SIT_POS.x,
            y2d: HOUSE_DINING_SIT_POS.y,
            angle: -Math.PI / 2,
            pose: 'eat',
            toast: 'डाइनिंग टेबल पर बैठकर ताज़ा खाना खा रहे हैं!',
            onArrive: () => {
              isSittingRef.current = 'chair';
              setIsSitting('chair');
              playerActorRef.current?.triggerOneShot('SitDown');
              performEatMeal('शाही घर का खाना', 42, 25, 'eat', 4.6);
            },
          };
        } else if (optionId === 'drink_water') {
          approachTargetRef.current = {
            x2d: HOUSE_DINING_SIT_POS.x,
            y2d: HOUSE_DINING_SIT_POS.y,
            angle: -Math.PI / 2,
            pose: 'drink',
            toast: 'ठंडा पानी पी रहे हैं!',
            onArrive: () => {
              performEatMeal('ठंडा पानी', 15, 15, 'drink', 3.4);
            },
          };
        }
        return;
      }

      if (kind === 'garage') {
        if (optionId === 'open_garage') {
          garageDoorOpenRef.current = true;
          setGarageDoorOpen(true);
          soundEngine.playDoor();
          setToastMsg('Luxury Garage door opened!');
        } else if (optionId === 'close_garage') {
          garageDoorOpenRef.current = false;
          setGarageDoorOpen(false);
          soundEngine.playDoor();
          setToastMsg('Luxury Garage door closed.');
        } else if (optionId === 'enter_vehicle') {
          soundEngine.playCarStart();
          garageDoorOpenRef.current = true;
          setGarageDoorOpen(true);
          clearAllStates();
          setActiveMenuKind(null);
          const firstCar = carsRef.current[0];
          if (zoneRef.current === 'house' && firstCar) {
            mansionFloorRef.current = 1;
            setMansionFloor(1);
            firstCar.x = CITY_CAR_SPAWN_POS.x;
            firstCar.y = CITY_CAR_SPAWN_POS.y;
            firstCar.angle = 0;
            firstCar.speed = 0;
            drivingCarIdRef.current = firstCar.instanceId;
            setDrivingVehicleName(firstCar.name);
            zoneRef.current = 'city';
            setZone('city');
            playerRef.current = {
              x: CITY_CAR_SPAWN_POS.x,
              y: CITY_CAR_SPAWN_POS.y,
              angle: 0,
              speed: 0,
            };
            camYawRef.current = Math.PI * 0.5;
            camPitchRef.current = 0.16;
            snapCameraRef.current = true;
            setToastMsg('Rolled out of Mansion Garage in your Supercar!');
          } else if (firstCar) {
            drivingCarIdRef.current = firstCar.instanceId;
            setDrivingVehicleName(firstCar.name);
            setToastMsg(`Driving ${firstCar.name}!`);
          }
        } else if (optionId === 'exit_vehicle') {
          if (drivingCarIdRef.current) {
            const car = carsRef.current.find(
              (c) => c.instanceId === drivingCarIdRef.current
            );
            if (car) {
              car.speed = 0;
              playerRef.current.x = car.x + 36;
              playerRef.current.y = car.y;
            }
            drivingCarIdRef.current = null;
            resetDrivingControls();
            setActiveMenuKind(null);
            setToastMsg('Exited vehicle.');
          } else {
            setToastMsg('You are not inside a vehicle.');
          }
        }
        return;
      }

      if (kind === 'gate') {
        const open = optionId === 'open_gate';
        gateOpenRef.current = open;
        setGateOpen(open);
        soundEngine.playDoor();
        setToastMsg(open ? 'Mansion Entrance Gate opened.' : 'Mansion Entrance Gate closed.');
        return;
      }

      if (kind === 'pool') {
        if (optionId === 'swim') {
          isCrouchingRef.current = false;
          setIsCrouching(false);
          approachTargetRef.current = {
            x2d: CITY_POOL_POS.x,
            y2d: CITY_POOL_POS.y,
            angle: 0,
            pose: 'swim',
            toast: 'Swimming in your Mansion Infinity Pool!',
            onArrive: () => {
              isSwimmingRef.current = true;
              setIsSwimming(true);
              soundEngine.playWaterShower();
            },
          };
        } else if (optionId === 'get_out') {
          approachTargetRef.current = null;
          clearAllStates();
          playerRef.current = {
            x: CITY_POOL_POS.x + 42,
            y: CITY_POOL_POS.y,
            angle: 0,
            speed: 0,
          };
          setActiveMenuKind(null);
          setToastMsg('Stepped out onto the poolside deck.');
        }
        return;
      }

      if (kind === 'stairs') {
        let nextFloor: MansionFloor = mansionFloorRef.current;
        if (optionId === 'floor_1') {
          nextFloor = 1;
        } else if (optionId === 'floor_2') {
          nextFloor = 2;
        } else if (optionId === 'floor_3') {
          nextFloor = 3;
        }
        approachTargetRef.current = null;
        clearAllStates();
        mansionFloorRef.current = nextFloor;
        setMansionFloor(nextFloor);
        playerRef.current = {
          x: nextFloor === 3 ? 455 : HOUSE_STAIRS_POS.x,
          y: HOUSE_STAIRS_POS.y + 52,
          angle: Math.PI / 2,
          speed: 0,
        };
        snapCameraRef.current = true;
        setActiveMenuKind(null);
        soundEngine.playDoor();
        const floorTitle =
          nextFloor === 1
            ? 'Floor 1: Grand Salon, Guest Rooms & Garage'
            : nextFloor === 2
              ? 'Floor 2: Master Suite, 2F Bath & Balcony RV Deck'
              : 'Floor 3: Ultra RGB Gaming Room & Sky Gallery';
        setToastMsg(floorTitle);
        return;
      }

      if (kind === 'gaming') {
        if (optionId === 'launch_pc_minigame') {
          approachTargetRef.current = null;
          isSittingRef.current = 'chair';
          setIsSitting('chair');
          setPoseState('game_pc');
          playerRef.current = {
            x: HOUSE_GAMING_POS.x - 10,
            y: HOUSE_GAMING_POS.y - 45,
            angle: -Math.PI / 2,
            speed: 0,
          };
          playerActorRef.current?.triggerOneShot('SitDown');
          setActiveMenuKind(null);
          setMiniGameOpen('racer');
          setToastMsg('अल्ट्रा RGB PC पर मिनी-गेम शुरू!');
        } else if (optionId === 'play_pc') {
          approachTargetRef.current = {
            x2d: HOUSE_GAMING_POS.x - 10,
            y2d: HOUSE_GAMING_POS.y - 45,
            angle: -Math.PI / 2,
            pose: 'game_pc',
            toast: 'Playing on Ultra RGB PC with Triple Monitors, RGB Chair, Keyboard & Mouse!',
            onArrive: () => {
              isSittingRef.current = 'chair';
              setIsSitting('chair');
              playerActorRef.current?.triggerOneShot('SitDown');
            },
          };
        } else if (optionId === 'pet_capy') {
          approachTargetRef.current = {
            x2d: HOUSE_GAMING_POS.x - 100,
            y2d: HOUSE_GAMING_POS.y - 45,
            angle: -Math.PI / 2,
            pose: 'none',
            toast: 'Petted Desk Capybara ("Capy")! +10 HP vibes!',
            onArrive: () => {
              soundEngine.playHealChime();
              playerHpRef.current = Math.min(100, playerHpRef.current + 10);
              setPlayerHp(playerHpRef.current);
              playerActorRef.current?.triggerOneShot('Wave');
            },
          };
        } else if (optionId === 'stand_gaming') {
          approachTargetRef.current = null;
          clearAllStates();
          playerRef.current = {
            x: HOUSE_GAMING_POS.x,
            y: HOUSE_GAMING_POS.y + 45,
            angle: Math.PI / 2,
            speed: 0,
          };
          playerActorRef.current?.triggerOneShot('StandUp');
          setActiveMenuKind(null);
          setToastMsg('Stepped away from the RGB Gaming Station.');
        }
        return;
      }

      if (kind === 'balcony') {
        if (optionId === 'look_gallery') {
          approachTargetRef.current = {
            x2d: HOUSE_BALCONY_POS.x - 35,
            y2d: HOUSE_BALCONY_POS.y + 20,
            angle: Math.PI / 2,
            pose: 'balcony_view',
            toast: 'Enjoying panoramic outside view from Luxury Gallery!',
          };
        } else if (optionId === 'relax_rv') {
          approachTargetRef.current = {
            x2d: 255,
            y2d: 810,
            angle: -Math.PI / 2,
            pose: 'relax',
            toast: 'Chilling by the 2nd-Floor Terrace RV Sky Lounge (+15 HP)!',
            onArrive: () => {
              isSittingRef.current = 'sofa';
              setIsSitting('sofa');
              soundEngine.playHealChime();
              playerHpRef.current = Math.min(100, playerHpRef.current + 15);
              setPlayerHp(playerHpRef.current);
            },
          };
        }
        return;
      }

      if (kind === 'train') {
        if (optionId === 'board_train') {
          approachTargetRef.current = null;
          clearAllStates();
          isRidingTrainRef.current = true;
          setIsRidingTrain(true);
          setPoseState('train_ride');
          setActiveMenuKind(null);
          soundEngine.playCarStart();
          setToastMsg('Boarded Vice Express Train! Scenic loop between City & Nazimpur Gao.');
        } else if (optionId === 'exit_train') {
          approachTargetRef.current = null;
          clearAllStates();
          isRidingTrainRef.current = false;
          setIsRidingTrain(false);
          playerRef.current = {
            x: Math.max(80, Math.min(CITY_BOUNDS.w - 80, trainRef.current.x - 62)),
            y: Math.max(80, Math.min(CITY_BOUNDS.h - 80, trainRef.current.y)),
            angle: Math.PI,
            speed: 0,
          };
          setActiveMenuKind(null);
          soundEngine.playDoor();
          setToastMsg('Exited Express Train.');
        }
        return;
      }

      if (kind === 'console') {
        if (optionId === 'launch_console_minigame') {
          approachTargetRef.current = null;
          isSittingRef.current = 'chair';
          setIsSitting('chair');
          setPoseState('game_console');
          playerRef.current = {
            x: HOUSE_CONSOLE_POS.x,
            y: HOUSE_CONSOLE_POS.y,
            angle: -Math.PI / 2,
            speed: 0,
          };
          playerActorRef.current?.triggerOneShot('SitDown');
          setActiveMenuKind(null);
          setMiniGameOpen('blaster');
          setToastMsg('कंसोल मिनी-गेम शुरू!');
        } else if (optionId === 'play_console') {
          approachTargetRef.current = {
            x2d: HOUSE_CONSOLE_POS.x,
            y2d: HOUSE_CONSOLE_POS.y,
            angle: -Math.PI / 2,
            pose: 'game_console',
            toast: 'कंसोल और कंट्रोलर से गेम खेल रहे हैं!',
            onArrive: () => {
              isSittingRef.current = 'chair';
              setIsSitting('chair');
              playerActorRef.current?.triggerOneShot('SitDown');
            },
          };
        } else if (optionId === 'stand_gaming') {
          approachTargetRef.current = null;
          clearAllStates();
          playerActorRef.current?.triggerOneShot('StandUp');
          setActiveMenuKind(null);
          setToastMsg('कंट्रोलर रखकर खड़े हो गए।');
        }
        return;
      }

      if (kind === 'ticket_counter') {
        if (optionId === 'open_ticket_counter') {
          setActiveMenuKind(null);
          setTicketCounterOpen(true);
        } else if (optionId === 'board_train') {
          setActiveMenuKind(null);
          setTrainJourneyOpen(true);
        }
        return;
      }

      if (kind === 'village_shop') {
        if (optionId === 'open_shop_counter') {
          const shop =
            VILLAGE_SHOPS.find((s) => s.id === activeShopIdRef.current) ??
            VILLAGE_SHOPS[0];
          setActiveMenuKind(null);
          setActiveVillageShop(shop);
        }
        return;
      }

      if (kind === 'shaadi_dj') {
        if (optionId === 'dance_shaadi') {
          soundEngine.playDjDholBeat();
          approachTargetRef.current = {
            x2d: SHAADI_EXTRA_SPOTS.danceFloor.x,
            y2d: SHAADI_EXTRA_SPOTS.danceFloor.y,
            angle: Math.PI / 2,
            pose: 'dance',
            toast: 'सामुदायिक भवन के DJ डांस फ्लोर पर नाच रहे हैं!',
          };
          setActiveMenuKind(null);
        } else if (optionId === 'dance_stage_solo') {
          soundEngine.playBaratDholAndShehnai();
          approachTargetRef.current = {
            x2d: SHAADI_INTERACTION_SPOTS.stageCouple.x,
            y2d: SHAADI_INTERACTION_SPOTS.stageCouple.y + 38,
            angle: -Math.PI / 2,
            pose: 'dance',
            toast: 'शादी स्टेज पर शानदार डांस परफ़ॉर्मेंस! (+45 Coins)',
            onArrive: () => {
              onAddCoinsRef.current(45);
              shaadiReactionRef.current = { expr: 'happy', timer: 4.5 };
            },
          };
          setActiveMenuKind(null);
        } else if (optionId === 'play_dj_track') {
          soundEngine.playBaratDholAndShehnai();
          onAddCoinsRef.current(15);
          setActiveMenuKind(null);
          setToastMsg('DJ शाहरुख ने ज़ोरदार बारात ढोल और डीजे बीट चला दी! (+15 Coins)');
        } else if (optionId === 'talk_dj') {
          setActiveMenuKind(null);
          startDialogueNode('shaadi_dj');
        }
        return;
      }

      if (kind === 'shaadi_photo') {
        if (optionId === 'stage_photoshoot') {
          soundEngine.playCameraShutter();
          photoFlashPulseRef.current = 1.0;
          onAddCoinsRef.current(60);
          shaadiReactionRef.current = { expr: 'happy', timer: 4.0 };
          setActiveMenuKind(null);
          setToastMsg('📸 दुल्हा-दुल्हन के साथ यादगार स्टेज फ़ोटोशूट पूरा! (+60 Coins)');
        } else if (optionId === 'click_shaadi_photo') {
          soundEngine.playCameraShutter();
          photoFlashPulseRef.current = 1.0;
          onAddCoinsRef.current(40);
          setActiveMenuKind(null);
          startDialogueNode('shaadi_photographer');
        }
        return;
      }

      if (kind === 'shaadi_barat') {
        if (optionId === 'start_barat') {
          baratCelebrationTimerRef.current = 10.0;
          soundEngine.playBaratDholAndShehnai();
          soundEngine.playFireworkCracker();
          onAddCoinsRef.current(50);
          setActiveMenuKind(null);
          setToastMsg('🥁 बारात स्वागत! ढोल, शहनाई और आतिशबाज़ी शुरू! (+50 Coins)');
        } else if (optionId === 'fire_crackers') {
          baratCelebrationTimerRef.current = 8.0;
          soundEngine.playFireworkCracker();
          onAddCoinsRef.current(25);
          setActiveMenuKind(null);
          setToastMsg('🎆 सामुदायिक भवन लॉन में रंगीन आतिशबाज़ी चली! (+25 Coins)');
        } else if (optionId === 'dance_barat') {
          baratCelebrationTimerRef.current = 8.5;
          soundEngine.playBaratDholAndShehnai();
          approachTargetRef.current = {
            x2d: SHAADI_BARAT_POS.x + 28,
            y2d: SHAADI_BARAT_POS.y + 18,
            angle: Math.PI / 2,
            pose: 'dance',
            toast: '💃 बारात के साथ ढोल की ताल पर ज़ोरदार नाच!',
          };
          setActiveMenuKind(null);
        }
        return;
      }

      if (kind === 'chaupal_festival') {
        const festMap: Record<string, { fest: FestivalKind; msg: string }> = {
          fest_holi: { fest: 'holi', msg: 'गाँव चौपाल पर रंग-गुलाल के साथ होली मनाई! (+35 Coins)' },
          fest_diwali: { fest: 'diwali', msg: 'दीये और पटाखों के साथ शुभ दिवाली मनाई! (+35 Coins)' },
          fest_chhath: { fest: 'chhath', msg: 'छठ पूजा का पावन अर्घ्य दिया! (+35 Coins)' },
          fest_eid: { fest: 'eid', msg: 'ईद मिलन और मीठी सेवइयों का जश्न! (+35 Coins)' },
        };
        const cfg = festMap[optionId];
        if (cfg) {
          activeFestivalRef.current = cfg.fest;
          setActiveFestival(cfg.fest);
          onAddCoinsRef.current(35);
          soundEngine.playWeddingCelebration();
          setActiveMenuKind(null);
          setToastMsg(cfg.msg);
          startDialogueNode('gao_festival');
        }
        return;
      }

      if (kind === 'cricket') {
        if (optionId === 'play_cricket') {
          approachTargetRef.current = {
            x2d: GAO_INTERACTION_SPOTS.cricketGround.x,
            y2d: GAO_INTERACTION_SPOTS.cricketGround.y,
            angle: 0,
            pose: 'cricket_play',
            toast: 'गाँव के मैदान में शानदार छक्का मारा! (+40 Coins)',
            onArrive: () => {
              soundEngine.playHealChime();
              onAddCoinsRef.current(40);
              eatTimerRef.current = 3.5;
            },
          };
          setActiveMenuKind(null);
        }
        return;
      }

      if (kind === 'farming') {
        if (optionId === 'farm_irrigate') {
          approachTargetRef.current = {
            x2d: GAO_INTERACTION_SPOTS.farmingField.x,
            y2d: GAO_INTERACTION_SPOTS.farmingField.y,
            angle: -Math.PI / 2,
            pose: 'farm_work',
            toast: 'खेत में सिंचाई और बुवाई पूरी की! (+50 Coins)',
            onArrive: () => {
              soundEngine.playHealChime();
              onAddCoinsRef.current(50);
              eatTimerRef.current = 3.5;
            },
          };
          setActiveMenuKind(null);
        }
        return;
      }

      if (kind === 'worker') {
        if (optionId === 'talk_worker') {
          const dlg = activeWorkerIdRef.current === 'worker_housekeeper' ? 'worker_housekeeper' : 'worker_cook';
          setActiveMenuKind(null);
          startDialogueNode(dlg);
        }
        return;
      }

      if (kind === 'shaadi_feast') {
        if (optionId === 'sit_feast_table') {
          approachTargetRef.current = {
            x2d: 185,
            y2d: 455,
            angle: -Math.PI / 2,
            pose: 'eat',
            toast: 'Table pe baith ke Taslim & Alina ki Shaadi Dawat kha rahe hain!',
            onArrive: () => {
              isSittingRef.current = 'chair';
              setIsSitting('chair');
              playerActorRef.current?.triggerOneShot('SitDown');
              performEatMeal('शाही शादी दावत', 45, 35, 'eat', 4.8);
            },
          };
        } else if (optionId === 'eat_golgappe') {
          performEatMeal('चटपटे गोलगप्पे, चाऊमीन और बर्गर', 35, 35, 'eat', 4.4);
          setActiveMenuKind(null);
        } else if (optionId === 'eat_biryani_korma') {
          performEatMeal('चिकन बिरयानी और शाही कोरमा', 50, 50, 'eat', 4.4);
          setActiveMenuKind(null);
        } else if (optionId === 'eat_pulav_paneer') {
          performEatMeal('पुलाव, पाव भाजी और मटर पनीर', 50, 50, 'eat', 4.4);
          setActiveMenuKind(null);
        } else if (optionId === 'stand_feast_table') {
          approachTargetRef.current = null;
          eatTimerRef.current = 0;
          clearAllStates();
          playerRef.current = {
            x: 185,
            y: 505,
            angle: Math.PI / 2,
            speed: 0,
          };
          playerActorRef.current?.triggerOneShot('StandUp');
          setActiveMenuKind(null);
          setToastMsg('Dawat table se uth gaye.');
        }
      }
    },
    [performEatMeal, setPoseState, startDialogueNode]
  );

  const triggerAction = useCallback(() => {
    if (
      pausedRef.current ||
      dialogueId ||
      isTvOpen ||
      isPhoneOpen ||
      ticketCounterOpen ||
      activeVillageShop ||
      trainJourneyOpen ||
      miniGameOpen ||
      cutsceneRef.current
    )
      return;

    const activeResidentNpcs = cityActorsRef.current
      .filter((a) => a.kind === 'resident' && a.status === 'active' && a.dialogueId)
      .map((a) => ({
        id: a.id,
        name: a.name,
        role: a.role,
        x: a.x,
        y: a.y,
        jacketColor: a.jacketColor,
        pantsColor: a.pantsColor,
        isFemale: a.isFemale,
        dialogueId: a.dialogueId!,
      }));

    const currentNearby = detectNearbyInteraction({
      zone: zoneRef.current,
      mansionFloor: mansionFloorRef.current,
      playerX: playerRef.current.x,
      playerY: playerRef.current.y,
      drivingCarId: drivingCarIdRef.current,
      isRidingTrain: isRidingTrainRef.current,
      trainPos: { x: trainRef.current.x, y: trainRef.current.y },
      cars: carsRef.current,
      gfPos: gfPosRef.current,
      npcs: activeResidentNpcs,
      streetNpcs: streetNpcsRef.current,
      israelPos: israelPosRef.current,
      dilkashPos: dilkashPosRef.current,
      houseWorkers: houseWorkersRef.current,
      spouseName: partnerStateRef.current.spouseName,
      isSitting: isSittingRef.current,
      isLyingDown: isLyingDownRef.current,
      isSwimming: isSwimmingRef.current,
      gateOpen: gateOpenRef.current,
      garageDoorOpen: garageDoorOpenRef.current,
      activeInterior: activeInteriorRef.current,
    });

    if (currentNearby.menuKind) {
      if (currentNearby.menuKind === 'bed') {
        activeBedTargetRef.current =
          currentNearby.targetId === 'guest2'
            ? 'guest2'
            : currentNearby.targetId === 'guest'
              ? 'guest'
              : 'master';
      } else if (currentNearby.menuKind === 'village_shop') {
        activeShopIdRef.current = currentNearby.targetId ?? null;
      } else if (currentNearby.menuKind === 'worker') {
        activeWorkerIdRef.current = currentNearby.targetId ?? 'worker_cook';
      }
      soundEngine.playClick();
      setShowCamSettings(false);
      setActiveMenuKind((prev) =>
        prev === currentNearby.menuKind ? null : currentNearby.menuKind!
      );
      setActiveMenuTitle(currentNearby.label);
      return;
    }

    if (currentNearby.type === 'chair') {
      if (isSittingRef.current) {
        isSittingRef.current = false;
        setIsSitting(false);
        setPoseState('none');
        playerRef.current = {
          x: HOUSE_CHAIR_STAND_POS.x,
          y: HOUSE_CHAIR_STAND_POS.y,
          angle: 0,
          speed: 0,
        };
        playerActorRef.current?.triggerOneShot('StandUp');
        setToastMsg('Stood up from the Lounge Chair.');
      } else {
        isSittingRef.current = 'chair';
        isCrouchingRef.current = false;
        setIsCrouching(false);
        setIsSitting('chair');
        setPoseState('sit');
        playerRef.current = {
          x: HOUSE_CHAIR_POS.x,
          y: HOUSE_CHAIR_POS.y,
          angle: 0,
          speed: 0,
        };
        playerActorRef.current?.triggerOneShot('SitDown');
        setToastMsg('Sitting on the Luxury Lounge Chair.');
      }
      soundEngine.playClick();
      return;
    }

    if (currentNearby.type === 'worker' && currentNearby.targetId) {
      startDialogueNode(currentNearby.targetId);
      return;
    }

    if (currentNearby.type === 'gf') {
      gfActorRef.current?.triggerOneShot('Wave');
      startDialogueNode('start');
      return;
    }

    if (currentNearby.type === 'shaadi_npc' && currentNearby.targetId) {
      startDialogueNode(currentNearby.targetId);
      return;
    }

    if (currentNearby.type === 'npc' && currentNearby.targetId) {
      const npc = CITY_NPCS.find((n) => n.id === currentNearby.targetId);
      if (npc) {
        startDialogueNode(npc.dialogueId);
      }
      return;
    }

    if (currentNearby.type === 'dressing') {
      playerActorRef.current?.triggerOneShot('OpenWardrobe');
      onSelectOutfitRef.current('outfit-halfpant');
      soundEngine.playClick();
      setToastMsg('Walk-in Wardrobe: switched to Lounge Half-Pant!');
      return;
    }

    if (currentNearby.type === 'door_exit') {
      soundEngine.playDoor();
      showerActiveRef.current = false;
      isSittingRef.current = false;
      isLyingDownRef.current = false;
      isSwimmingRef.current = false;
      setIsSitting(false);
      setIsLyingDown(false);
      setIsSwimming(false);
      setPoseState('none');
      setActiveMenuKind(null);
      gfActorRef.current?.setResortMode(false);
      gfPosRef.current = { ...HOUSE_GF_POS };
      zoneRef.current = 'city';
      setZone('city');
      playerRef.current = {
        x: CITY_HOME_DOOR_POS.x,
        y: CITY_HOME_DOOR_POS.y + 32,
        angle: Math.PI / 2,
        speed: 0,
      };
      camYawRef.current = Math.PI * 0.5;
      camPitchRef.current = 0.16;
      snapCameraRef.current = true;
      setToastMsg('Stepped out onto Mansion Estate! Gate & Pool ahead.');
      return;
    }

    if (currentNearby.type === 'door_enter') {
      soundEngine.playDoor();
      drivingCarIdRef.current = null;
      resetDrivingControls();
      isRidingTrainRef.current = false;
      setIsRidingTrain(false);
      isSittingRef.current = false;
      isLyingDownRef.current = false;
      isSwimmingRef.current = false;
      setIsSitting(false);
      setIsLyingDown(false);
      setIsSwimming(false);
      setPoseState('none');
      setActiveMenuKind(null);
      mansionFloorRef.current = 1;
      setMansionFloor(1);
      zoneRef.current = 'house';
      setZone('house');
      playerRef.current = {
        x: HOUSE_DOOR_POS.x,
        y: HOUSE_DOOR_POS.y - 52,
        angle: -Math.PI / 2,
        speed: 0,
      };
      camYawRef.current = 0;
      camPitchRef.current = 0.18;
      snapCameraRef.current = true;
      setToastMsg('Entered your 3-Floor Ultra Luxury Mansion.');
      return;
    }

    if (currentNearby.type === 'building_enter' && currentNearby.targetId) {
      const entrance = CITY_BUILDING_ENTRANCES.find((e) => e.id === currentNearby.targetId);
      if (entrance) {
        soundEngine.playDoor();
        drivingCarIdRef.current = null;
        resetDrivingControls();
        isSittingRef.current = false;
        isLyingDownRef.current = false;
        isSwimmingRef.current = false;
        setIsSitting(false);
        setIsLyingDown(false);
        setIsSwimming(false);
        eatTimerRef.current = 0;
        setPoseState('none');
        setActiveMenuKind(null);
        activeInteriorRef.current = entrance;
        pendingInteriorSwapRef.current = entrance;
        forceHudSyncRef.current = true;
        setInteriorName(entrance.name);
        setRenderedInterior('');
        zoneRef.current = 'interior';
        setZone('interior');
        const iDoor = getInteriorDoorPos(entrance.theme);
        playerRef.current = {
          x: iDoor.x,
          y: entrance.theme === 'shaadi' ? iDoor.y - 110 : iDoor.y - 95,
          angle: -Math.PI / 2,
          speed: 0,
        };
        camYawRef.current = 0;
        camPitchRef.current = entrance.theme === 'shaadi' ? 0.12 : 0.14;
        snapCameraRef.current = true;
        setToastMsg(`Entered ${entrance.name}!`);
      }
      return;
    }

    if (currentNearby.type === 'interior_service' && activeInteriorRef.current) {
      const ent = activeInteriorRef.current;
      onAddCoinsRef.current(ent.serviceRewardCoins);
      const isFoodSpot =
        ent.theme === 'diner' ||
        ent.theme === 'kfc' ||
        ent.theme === 'mcdonalds' ||
        ent.theme === 'restaurant' ||
        ent.theme === 'cafe' ||
        ent.theme === 'hotel';
      if (isFoodSpot) {
        performEatMeal(
          ent.name,
          ent.theme === 'cafe' ? 28 : 48,
          ent.serviceHealHp,
          ent.theme === 'cafe' ? 'drink' : 'eat',
          4.2
        );
      } else {
        playerHpRef.current = Math.min(100, playerHpRef.current + ent.serviceHealHp);
        setPlayerHp(playerHpRef.current);
        soundEngine.playHealChime();
        setToastMsg(`${ent.name}: +${ent.serviceRewardCoins} Coins & +${ent.serviceHealHp} HP!`);
      }
      return;
    }

    if (currentNearby.type === 'interior_exit') {
      const ent = activeInteriorRef.current;
      soundEngine.playDoor();
      activeInteriorRef.current = null;
      forceHudSyncRef.current = true;
      eatTimerRef.current = 0;
      setPoseState('none');
      setInteriorName('');
      setRenderedInterior('');
      zoneRef.current = 'city';
      setZone('city');
      playerRef.current = {
        x: ent ? ent.exitCityX : CITY_HOME_DOOR_POS.x,
        y: ent ? ent.exitCityY : CITY_HOME_DOOR_POS.y + 32,
        angle: Math.PI / 2,
        speed: 0,
      };
      camYawRef.current = Math.PI * 0.5;
      camPitchRef.current = 0.16;
      snapCameraRef.current = true;
      setToastMsg(`Exited ${ent?.name ?? 'building'} onto Vice City streets.`);
      return;
    }

    if (currentNearby.type === 'car' && currentNearby.targetId) {
      if (drivingCarIdRef.current) {
        const car = carsRef.current.find(
          (c) => c.instanceId === drivingCarIdRef.current
        );
        if (car) {
          car.speed = 0;
          playerRef.current.x = car.x + 36;
          playerRef.current.y = car.y;
        }
        drivingCarIdRef.current = null;
        resetDrivingControls();
        soundEngine.playClick();
        setToastMsg('Exited vehicle.');
      } else {
        const targetCar = carsRef.current.find((c) => c.instanceId === currentNearby.targetId);
        isCrouchingRef.current = false;
        isSwimmingRef.current = false;
        setIsCrouching(false);
        setIsSwimming(false);
        setPoseState('none');
        drivingCarIdRef.current = currentNearby.targetId;
        setDrivingVehicleName(targetCar?.name ?? 'Vehicle');
        const autoLights =
          timePresetRef.current === 'night' || timePresetRef.current === 'sunset';
        headlightsOnRef.current = autoLights;
        setHeadlightsOn(autoLights);
        soundEngine.playCarStart();
        setToastMsg(`${targetCar?.name ?? 'Vehicle'}: H हॉर्न · L हेडलाइट · N देसी रेडियो!`);
      }
    }
  }, [
    dialogueId,
    isTvOpen,
    isPhoneOpen,
    ticketCounterOpen,
    activeVillageShop,
    trainJourneyOpen,
    miniGameOpen,
    performEatMeal,
    resetDrivingControls,
    setPoseState,
    startDialogueNode,
  ]);

  actionHandlersRef.current = {
    triggerAction,
    triggerJump,
    triggerPunch,
    triggerWave,
    toggleCrouch,
    toggleRun,
    triggerVehicleHorn,
    toggleHeadlights,
    cycleVehicleRadio,
  };

  // Keyboard & Blur Listeners (PC Keyboard + Mouse Support)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (e.key === 'p' || e.key === 'P') {
          if (
            !pausedRef.current &&
            !dialogueId &&
            !isTvOpen &&
            !ticketCounterOpen &&
            !activeVillageShop &&
            !trainJourneyOpen &&
            !miniGameOpen
          ) {
            setIsPhoneOpen((prev) => !prev);
            soundEngine.playClick();
            return;
          }
        }
        if (
          dialogueId ||
          isTvOpen ||
          isPhoneOpen ||
          ticketCounterOpen ||
          activeVillageShop ||
          trainJourneyOpen ||
          miniGameOpen ||
          showCamSettings
        ) {
          setDialogueId(null);
          setIsTvOpen(false);
          setIsPhoneOpen(false);
          setTicketCounterOpen(false);
          setActiveVillageShop(null);
          setTrainJourneyOpen(false);
          setMiniGameOpen(null);
          setShowCamSettings(false);
          return;
        }
        onSetPaused(!pausedRef.current);
        return;
      }

      if (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter') {
        if (!overlayOpenRef.current && !pausedRef.current) {
          e.preventDefault();
          const currentNearby = detectNearbyInteraction({
            zone: zoneRef.current,
            mansionFloor: mansionFloorRef.current,
            playerX: playerRef.current.x,
            playerY: playerRef.current.y,
            drivingCarId: drivingCarIdRef.current,
            isRidingTrain: isRidingTrainRef.current,
            trainPos: { x: trainRef.current.x, y: trainRef.current.y },
            cars: carsRef.current,
            gfPos: gfPosRef.current,
            npcs: CITY_NPCS,
            houseWorkers: houseWorkersRef.current,
            spouseName: partnerStateRef.current.spouseName,
            isSitting: isSittingRef.current,
            isLyingDown: isLyingDownRef.current,
            gateOpen: gateOpenRef.current,
            activeInterior: activeInteriorRef.current,
          });
          if (e.key === ' ' && !currentNearby.type) {
            triggerJump();
          } else {
            triggerAction();
          }
          return;
        }
      }

      if (e.key === 'f' || e.key === 'F') {
        if (!overlayOpenRef.current) {
          e.preventDefault();
          triggerPunch();
          return;
        }
      }

      if (e.key === 'q' || e.key === 'Q') {
        if (!overlayOpenRef.current) {
          e.preventDefault();
          triggerWave();
          return;
        }
      }

      if (e.key === 'r' || e.key === 'R') {
        if (!overlayOpenRef.current) {
          e.preventDefault();
          toggleRun();
          return;
        }
      }

      if (e.key === 'c' || e.key === 'C') {
        if (!overlayOpenRef.current) {
          e.preventDefault();
          toggleCrouch();
          return;
        }
      }

      if (e.key === 'm' || e.key === 'M') {
        if (!overlayOpenRef.current && mountRef.current) {
          e.preventDefault();
          const canvas = mountRef.current.querySelector('canvas');
          try {
            if (document.pointerLockElement) {
              document.exitPointerLock?.();
            } else if (canvas?.requestPointerLock) {
              canvas.requestPointerLock();
            }
          } catch {
            // Pointer lock may be restricted in embedded preview
          }
          return;
        }
      }

      if (e.key === '1') {
        if (!overlayOpenRef.current) selectWeapon('fists');
        return;
      }
      if (e.key === '2') {
        if (!overlayOpenRef.current) selectWeapon('pistol');
        return;
      }
      if (e.key === '3') {
        if (!overlayOpenRef.current) selectWeapon('rifle');
        return;
      }

      if (e.key === 'j' || e.key === 'J') {
        if (!overlayOpenRef.current) {
          e.preventDefault();
          triggerJump();
          return;
        }
      }

      if (e.key === 'v' || e.key === 'V') {
        if (!overlayOpenRef.current) {
          setCameraMode((prev) => cycleCameraMode(prev));
          soundEngine.playClick();
          return;
        }
      }

      if ((e.key === 'h' || e.key === 'H') && drivingCarIdRef.current) {
        if (!overlayOpenRef.current) {
          e.preventDefault();
          triggerVehicleHorn();
          return;
        }
      }

      if ((e.key === 'l' || e.key === 'L') && drivingCarIdRef.current) {
        if (!overlayOpenRef.current) {
          e.preventDefault();
          toggleHeadlights();
          return;
        }
      }

      if ((e.key === 'n' || e.key === 'N') && drivingCarIdRef.current) {
        if (!overlayOpenRef.current) {
          e.preventDefault();
          cycleVehicleRadio();
          return;
        }
      }

      keysRef.current.add(e.key.toLowerCase());
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    const clearInputs = () => {
      keysRef.current.clear();
      joyVecRef.current = { x: 0, y: 0 };
      joyPointerIdRef.current = null;
      if (landscapeKnobRef.current) {
        landscapeKnobRef.current.style.transform = 'translate3d(0px, 0px, 0px)';
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearInputs);
    document.addEventListener('visibilitychange', clearInputs);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearInputs);
      document.removeEventListener('visibilitychange', clearInputs);
    };
  }, [
    dialogueId,
    isTvOpen,
    isPhoneOpen,
    ticketCounterOpen,
    activeVillageShop,
    trainJourneyOpen,
    miniGameOpen,
    showCamSettings,
    onSetPaused,
    selectWeapon,
    toggleCrouch,
    toggleRun,
    triggerAction,
    triggerJump,
    triggerPunch,
    triggerWave,
    triggerVehicleHorn,
    toggleHeadlights,
    cycleVehicleRadio,
  ]);

  // Virtual Analog Joystick Handlers
  const updateJoystickFromPointer = (
    base: HTMLDivElement,
    clientX: number,
    clientY: number
  ) => {
    const rect = base.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const norm = normalizeJoystickVector(dx, dy, JOYSTICK_MAX_RADIUS, 0.12);
    joyVecRef.current = { x: norm.x, y: norm.y };

    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(dist, JOYSTICK_MAX_RADIUS);
    const kx = dist > 0 ? (dx / dist) * clampedDist : 0;
    const ky = dist > 0 ? (dy / dist) * clampedDist : 0;
    const knob = base.querySelector<HTMLDivElement>('[data-knob="true"]');
    if (knob) {
      knob.style.transform = `translate3d(${kx.toFixed(1)}px, ${ky.toFixed(1)}px, 0px)`;
    }
  };

  const handleJoystickPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    joyPointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateJoystickFromPointer(e.currentTarget, e.clientX, e.clientY);
  };

  const handleJoystickPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateJoystickFromPointer(e.currentTarget, e.clientX, e.clientY);
  };

  const handleJoystickPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    joyPointerIdRef.current = null;
    joyVecRef.current = { x: 0, y: 0 };
    const knob = e.currentTarget.querySelector<HTMLDivElement>('[data-knob="true"]');
    if (knob) {
      knob.style.transform = 'translate3d(0px, 0px, 0px)';
    }
  };

  // Three.js Scene & Simulation Mount (16:9 container-sized via ResizeObserver)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const initW = Math.max(320, container.clientWidth || 960);
    const initH = Math.max(180, container.clientHeight || 540);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(initW, initH, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    const dynamicSky = createDynamicSkyTexture();
    const skyTex = dynamicSky.texture;
    scene.background = skyTex;
    scene.fog = new THREE.FogExp2(0x4a1d54, 0.0042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04
    ).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(54, initW / initH, 0.1, 340);
    camera.position.set(
      playerRef.current.x * HOUSE_SCALE,
      3.12,
      playerRef.current.y * HOUSE_SCALE + 5.0
    );
    camera.lookAt(
      playerRef.current.x * HOUSE_SCALE,
      1.1,
      playerRef.current.y * HOUSE_SCALE - 2.2
    );

    const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x1e293b, 1.05);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.85);
    sunLight.position.set(45, 65, 30);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.near = 5;
      sunLight.shadow.camera.far = 160;
      const d = 52;
      sunLight.shadow.camera.left = -d;
      sunLight.shadow.camera.right = d;
      sunLight.shadow.camera.top = d;
      sunLight.shadow.camera.bottom = -d;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.02;
    }
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.72);
    rimLight.position.set(-35, 24, -40);
    scene.add(rimLight);

    // Volumetric Cloud Clusters (20 pooled clusters controlled by Graphics Quality)
    const cloudGroup = new THREE.Group();
    const cloudClusters: { mesh: THREE.Group; speed: number }[] = [];
    for (let i = 0; i < 20; i++) {
      const c = createCloudClusterModel();
      c.position.set(
        ((i * 41) % 280) - 10,
        34 + (i % 4) * 4.5,
        ((i * 29) % 210) - 10
      );
      c.scale.setScalar(1.2 + (i % 3) * 0.45);
      cloudGroup.add(c);
      cloudClusters.push({ mesh: c, speed: 0.7 + (i % 5) * 0.28 });
    }
    scene.add(cloudGroup);

    // Pre-allocated Rain Particle System (Zero-GC drawRange scaling)
    const MAX_RAIN_DROPS = 1100;
    const rainPositions = new Float32Array(MAX_RAIN_DROPS * 3);
    for (let i = 0; i < MAX_RAIN_DROPS; i++) {
      rainPositions[i * 3] = ((i * 37) % 100) - 50;
      rainPositions[i * 3 + 1] = (i * 19) % 26;
      rainPositions[i * 3 + 2] = ((i * 53) % 100) - 50;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    const rainMat = new THREE.PointsMaterial({
      color: 0xbae6fd,
      size: 0.19,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    });
    const rainPoints = new THREE.Points(rainGeo, rainMat);
    rainPoints.visible = false;
    rainPoints.frustumCulled = false;
    scene.add(rainPoints);

    const shadowTex = createContactShadowTexture();
    const woodTex = createWoodFloorTexture(maxAniso);
    const marbleTex = createLuxuryMarbleTexture(maxAniso);
    const asphaltTex = createAsphaltTexture(maxAniso);
    const sidewalkTex = createSidewalkTexture(maxAniso);
    const runwayTex = createAirportRunwayTexture(maxAniso);
    const causticTex = createPoolCausticTexture(maxAniso);
    const kitchenTileTex = createKitchenTileTexture(maxAniso);
    const tvScreen = createNewYearTvScreenTexture();
    const gamingScreen = createGamingScreenTexture();
    const villageGroundTex = createVillageGroundTexture(maxAniso);
    const cityPackTex = loadCityPackTextures(maxAniso);
    const packDisposables: THREE.Material[] = [];
    let disposed = false;

    // ================= 3-FLOOR ULTRA LUXURY MANSION (1280x920) =================
    const houseGroup = new THREE.Group();
    scene.add(houseGroup);

    const interiorGroup = new THREE.Group();
    interiorGroup.visible = false;
    scene.add(interiorGroup);
    let builtInterior: BuiltInterior | null = null;

    const hw = HOUSE_BOUNDS.w * HOUSE_SCALE; // 38.4m
    const hh = HOUSE_BOUNDS.h * HOUSE_SCALE; // 27.6m
    const wallHeight = 3.85;

    // Scenic Exterior Garden, Pool & City Horizon visible when looking outside from Floor 2/3 Galleries
    const outsideVistaGround = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 120),
      new THREE.MeshStandardMaterial({ map: cityPackTex.grass, roughness: 0.92 })
    );
    outsideVistaGround.rotation.x = -Math.PI / 2;
    outsideVistaGround.position.set(hw / 2, -0.05, hh + 35);
    houseGroup.add(outsideVistaGround);

    const vistaPool = createSwimmingPoolModel(causticTex);
    vistaPool.group.position.set(8.5, 0, hh + 8.5);
    houseGroup.add(vistaPool.group);

    const vistaRoad = new THREE.Mesh(
      new THREE.PlaneGeometry(150, 7.5),
      new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.85 })
    );
    vistaRoad.rotation.x = -Math.PI / 2;
    vistaRoad.position.set(hw / 2, -0.02, hh + 17.5);
    houseGroup.add(vistaRoad);

    for (const [vx, vz, vh, vcol] of [
      [-12, hh + 38, 18, 0x1f2347],
      [6, hh + 42, 24, 0x1b263b],
      [26, hh + 40, 20, 0x3b1e3f],
      [44, hh + 38, 28, 0x1e293b],
    ]) {
      const tb = new THREE.Mesh(
        new THREE.BoxGeometry(10, vh, 10),
        new THREE.MeshStandardMaterial({ color: vcol, roughness: 0.5 })
      );
      tb.position.set(vx, vh / 2, vz);
      houseGroup.add(tb);
    }

    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xe6dfd3,
      roughness: 0.62,
      metalness: 0.05,
    });
    const guestWallMat = new THREE.MeshStandardMaterial({
      color: 0x38302b,
      roughness: 0.55,
      metalness: 0.12,
    });
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xf5a623,
      roughness: 0.25,
      metalness: 0.82,
    });

    // -------- FLOOR 1 (Ground): Gate -> Center Salon (Sofa+TV), Left Guest 1, Right Guest 2, Bath, Kitchen, Garage, Stairs --------
    const floor1Group = new THREE.Group();
    houseGroup.add(floor1Group);

    const houseFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(hw, hh),
      new THREE.MeshStandardMaterial({
        map: marbleTex,
        color: 0xffffff,
        roughness: 0.26,
        metalness: 0.08,
      })
    );
    houseFloor.rotation.x = -Math.PI / 2;
    houseFloor.position.set(hw / 2, 0, hh / 2);
    houseFloor.receiveShadow = true;
    floor1Group.add(houseFloor);

    const floor1Ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(hw, hh),
      new THREE.MeshStandardMaterial({ color: 0x1e1b2e, roughness: 0.85 })
    );
    floor1Ceiling.rotation.x = Math.PI / 2;
    floor1Ceiling.position.set(hw / 2, wallHeight, hh / 2);
    floor1Group.add(floor1Ceiling);

    const salonLight = new THREE.PointLight(0xfef3c7, 2.3, 26);
    salonLight.position.set(640 * HOUSE_SCALE, 3.25, 440 * HOUSE_SCALE);
    const wingLight = new THREE.PointLight(0xbae6fd, 1.8, 24);
    wingLight.position.set(1075 * HOUSE_SCALE, 3.2, 620 * HOUSE_SCALE);
    floor1Group.add(salonLight, wingLight);

    const chandelier = createChandelierModel();
    chandelier.position.set(640 * HOUSE_SCALE, 3.35, 455 * HOUSE_SCALE);
    floor1Group.add(chandelier);

    // Grand Salon Velvet Rug straight inside Gate + Warm Corner Brass Lamps + Potted Palms
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(8.2, 5.8),
      new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.92 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(640 * HOUSE_SCALE, 0.02, 470 * HOUSE_SCALE);
    rug.receiveShadow = true;
    floor1Group.add(rug);

    // Decorative Floor Lamps & Indoor Plants in Living Lounge (purely non-blocking corner accents)
    const lampShadeMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.95,
      roughness: 0.4,
    });
    const planterMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const leafPotMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
    for (const [lx, lz] of [
      [485 * HOUSE_SCALE, 340 * HOUSE_SCALE],
      [795 * HOUSE_SCALE, 340 * HOUSE_SCALE],
    ]) {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.08, 12), goldTrimMat);
      base.position.set(lx, 0.04, lz);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.85, 8), goldTrimMat);
      pole.position.set(lx, 0.95, lz);
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.42, 12), lampShadeMat);
      shade.position.set(lx, 1.92, lz);
      floor1Group.add(base, pole, shade);
    }
    for (const [px, pz] of [
      [430 * HOUSE_SCALE, 830 * HOUSE_SCALE],
      [850 * HOUSE_SCALE, 830 * HOUSE_SCALE],
    ]) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.48, 12), planterMat);
      pot.position.set(px, 0.24, pz);
      const foliage = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), leafPotMat);
      foliage.position.set(px, 0.75, pz);
      floor1Group.add(pot, foliage);
    }

    // Framed Gold Luxury Wall Painting above Living Room Back Arch
    const artCanvas = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 1.45),
      new THREE.MeshBasicMaterial({ map: createBillboardTexture('NAZIM ESTATE', 'ULTRA LUXURY LIVING', '#F5A623') })
    );
    artCanvas.position.set(380 * HOUSE_SCALE, 2.25, 0.22);
    floor1Group.add(artCanvas);

    // Grand Staircase & Glass Lift Core (North-Center)
    const stairsF1 = createGrandStaircaseModel();
    stairsF1.position.set(HOUSE_STAIRS_POS.x * HOUSE_SCALE, 0, 88 * HOUSE_SCALE);
    floor1Group.add(stairsF1);

    const stairsSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 0.58),
      new THREE.MeshBasicMaterial({
        map: createViceSignTexture('STAIRS & LIFT · F1 / F2 / F3', '#0B0D10', '#F5A623'),
        side: THREE.DoubleSide,
      })
    );
    stairsSign.position.set(855 * HOUSE_SCALE, 2.45, 290 * HOUSE_SCALE);
    floor1Group.add(stairsSign);

    // Center Living TV facing South toward Sofa
    const tvFrame = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 2.2, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.25, metalness: 0.85 })
    );
    tvFrame.position.set(HOUSE_TV_POS.x * HOUSE_SCALE, 1.95, 312 * HOUSE_SCALE);
    floor1Group.add(tvFrame);

    const tvDisplay = new THREE.Mesh(
      new THREE.PlaneGeometry(3.92, 1.92),
      new THREE.MeshBasicMaterial({ map: tvScreen.texture })
    );
    tvDisplay.position.set(HOUSE_TV_POS.x * HOUSE_SCALE, 1.95, 312 * HOUSE_SCALE + 0.11);
    floor1Group.add(tvDisplay);

    // Modern Chef Kitchen (North-West Wing)
    const kitchenFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 7.2),
      new THREE.MeshStandardMaterial({ map: kitchenTileTex, roughness: 0.35 })
    );
    kitchenFloor.rotation.x = -Math.PI / 2;
    kitchenFloor.position.set(175 * HOUSE_SCALE, 0.02, 150 * HOUSE_SCALE);
    floor1Group.add(kitchenFloor);

    const kitchenSuite = createKitchenSuiteModel();
    kitchenSuite.scale.setScalar(0.46);
    kitchenSuite.position.set(175 * HOUSE_SCALE, 0, 125 * HOUSE_SCALE);
    floor1Group.add(kitchenSuite);

    // Served Meal Plate & Water Glass sitting neatly on the Dining Tabletop
    const diningTableGroup = new THREE.Group();
    const dPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.14, 0.03, 14),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 })
    );
    dPlate.position.set(0, 0.015, 0);
    const dCurry = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45 })
    );
    dCurry.scale.y = 0.45;
    dCurry.position.set(-0.03, 0.04, 0);
    const dGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.038, 0.12, 10),
      new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.72, roughness: 0.08 })
    );
    dGlass.position.set(0.24, 0.06, 0.04);
    diningTableGroup.add(dPlate, dCurry, dGlass);
    diningTableGroup.position.set(175 * HOUSE_SCALE + 0.56, 0.475, 125 * HOUSE_SCALE + 2.02);
    floor1Group.add(diningTableGroup);

    // Indoor Supercar Garage Display (North-East Wing)
    const garageFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(9.8, 7.2),
      new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.32, metalness: 0.25 })
    );
    garageFloor.rotation.x = -Math.PI / 2;
    garageFloor.position.set(1105 * HOUSE_SCALE, 0.022, 130 * HOUSE_SCALE);
    floor1Group.add(garageFloor);

    const villaGarageCarRig = createVehicleModel({
      color: '#F5A623',
      accent: '#0B0D10',
      catalogId: 'car-lamborghini',
      shadowTexture: shadowTex,
    });
    attachGlbCarToRig({
      rigGroup: villaGarageCarRig.group,
      catalogId: 'car-lamborghini',
      disposables: packDisposables,
      isDisposed: () => disposed,
    });
    villaGarageCarRig.group.position.set(1058 * HOUSE_SCALE, 0, 118 * HOUSE_SCALE);
    villaGarageCarRig.group.rotation.y = Math.PI * 0.1;
    floor1Group.add(villaGarageCarRig.group);

    const villaGarageCar2Rig = createVehicleModel({
      color: '#2563EB',
      accent: '#E2E8F0',
      catalogId: 'car-bmw',
      shadowTexture: shadowTex,
    });
    attachGlbCarToRig({
      rigGroup: villaGarageCar2Rig.group,
      catalogId: 'car-bmw',
      disposables: packDisposables,
      isDisposed: () => disposed,
    });
    villaGarageCar2Rig.group.position.set(1196 * HOUSE_SCALE, 0, 118 * HOUSE_SCALE);
    villaGarageCar2Rig.group.rotation.y = -Math.PI * 0.1;
    floor1Group.add(villaGarageCar2Rig.group);

    // Ground Floor Luxury Bathroom (South-East Wing)
    const bathFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(9.8, 7.5),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.14 })
    );
    bathFloor.rotation.x = -Math.PI / 2;
    bathFloor.position.set(1095 * HOUSE_SCALE, 0.022, 780 * HOUSE_SCALE);
    floor1Group.add(bathFloor);

    const bathSuite = createLuxuryBathroomSuiteModel();
    bathSuite.group.scale.setScalar(0.5);
    bathSuite.group.position.set(1095 * HOUSE_SCALE, 0, 790 * HOUSE_SCALE);
    floor1Group.add(bathSuite.group);

    const f1BathCurtain = createBathroomPrivacyCurtainModel();
    f1BathCurtain.position.set(1055 * HOUSE_SCALE, 0, 765 * HOUSE_SCALE);
    f1BathCurtain.scale.x = 0.35;
    floor1Group.add(f1BathCurtain);

    const showerDrops: THREE.Mesh[] = [];
    const dropGeo = new THREE.SphereGeometry(0.035, 6, 6);
    const dropMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
    for (let i = 0; i < 14; i++) {
      const d = new THREE.Mesh(dropGeo, dropMat);
      d.position.set(
        HOUSE_SHOWER_POS.x * HOUSE_SCALE + ((i % 4) - 1.5) * 0.26,
        0.4 + ((i * 0.37) % 1.8),
        HOUSE_SHOWER_POS.y * HOUSE_SCALE + (Math.floor(i / 4) - 1.5) * 0.26
      );
      d.visible = false;
      showerDrops.push(d);
      floor1Group.add(d);
    }

    // Room Wing Neon Signs on Floor 1
    for (const [sx, sy, sz, label, accent] of [
      [190 * HOUSE_SCALE, 2.75, 280 * HOUSE_SCALE, 'GUEST ROOM 1 (LEFT)', '#EC4899'],
      [1095 * HOUSE_SCALE, 2.75, 280 * HOUSE_SCALE, 'GUEST ROOM 2 (RIGHT)', '#38BDF8'],
      [1095 * HOUSE_SCALE, 2.75, 680 * HOUSE_SCALE, '1F LUXURY BATH', '#38BDF8'],
      [175 * HOUSE_SCALE, 2.85, 30 * HOUSE_SCALE, 'CHEF KITCHEN', '#10B981'],
      [1110 * HOUSE_SCALE, 2.85, 30 * HOUSE_SCALE, 'SUPERCAR GARAGE', '#F5A623'],
    ] as [number, number, number, string, string][]) {
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(2.6, 0.48),
        new THREE.MeshBasicMaterial({
          map: createViceSignTexture(label, '#0B0D10', accent),
          side: THREE.DoubleSide,
        })
      );
      sign.position.set(sx, sy, sz);
      floor1Group.add(sign);
    }

    // Exterior Ground Floor Mansion Perimeter Walls + Gate Exit
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(hw, wallHeight, 0.3), wallMat);
    backWall.position.set(hw / 2, wallHeight / 2, 0);
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, wallHeight, hh), wallMat);
    leftWall.position.set(0, wallHeight / 2, hh / 2);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, wallHeight, hh), wallMat);
    rightWall.position.set(hw, wallHeight / 2, hh / 2);
    floor1Group.add(backWall, leftWall, rightWall);

    const doorX = HOUSE_DOOR_POS.x * HOUSE_SCALE;
    const leftFrontW = doorX - 1.5;
    const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(leftFrontW, wallHeight, 0.3), wallMat);
    frontLeft.position.set(leftFrontW / 2, wallHeight / 2, hh);
    const rightFrontW = hw - (doorX + 1.5);
    const frontRight = new THREE.Mesh(new THREE.BoxGeometry(rightFrontW, wallHeight, 0.3), wallMat);
    frontRight.position.set(doorX + 1.5 + rightFrontW / 2, wallHeight / 2, hh);
    floor1Group.add(frontLeft, frontRight);

    const exitSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 0.7),
      new THREE.MeshBasicMaterial({
        map: createViceSignTexture('MANSION GATE · EXIT TO CITY', '#14181F', '#F5A623'),
        side: THREE.DoubleSide,
      })
    );
    exitSign.position.set(doorX, 2.85, hh - 0.25);
    floor1Group.add(exitSign);

    // Indoor Festive Marigold Garlands & Wedding Fairy Lights inside Mansion Foyer + Living Salon
    const indoorDecor = createFestiveWeddingDecorModel(12, 1.0, 3.3);
    indoorDecor.position.set(doorX, 0.1, hh - 2.2);
    floor1Group.add(indoorDecor);

    const salonFestiveArch = createFestiveWeddingDecorModel(10.5, 1.0, 3.25);
    salonFestiveArch.position.set(hw / 2, 0.05, 5.2);
    floor1Group.add(salonFestiveArch);

    // Render Floor 1 Furniture & Guest Wing Partitions directly from HOUSE_FLOOR_OBSTACLES[1]
    for (const obs of HOUSE_FLOOR_OBSTACLES[1]) {
      if (
        obs.label === 'Garage Car' ||
        obs.label === 'Garage Car 2' ||
        obs.label === 'Kitchen' ||
        obs.label === 'Dining Table' ||
        obs.label === 'GF Shower' ||
        obs.label === 'GF Toilet' ||
        obs.label === 'GF Sink' ||
        obs.label === 'Stairs'
      ) {
        continue;
      }
      const fx = (obs.x + obs.w / 2) * HOUSE_SCALE;
      const fz = (obs.y + obs.h / 2) * HOUSE_SCALE;
      const fw = obs.w * HOUSE_SCALE;
      const fd = obs.h * HOUSE_SCALE;

      if (obs.label === 'Guest Bed 1' || obs.label === 'Guest Bed 2') {
        const gBed = createLuxuryBedModel();
        gBed.scale.setScalar(0.86);
        gBed.position.set(fx, 0, fz);
        if (obs.label === 'Guest Bed 2') gBed.rotation.y = Math.PI;
        floor1Group.add(gBed);
        continue;
      }
      if (obs.label === 'Chair') {
        const luxuryChair = createLuxuryChairModel();
        luxuryChair.position.set(fx, 0, fz);
        luxuryChair.rotation.y = Math.PI * 0.5;
        floor1Group.add(luxuryChair);
        continue;
      }
      if (obs.label === 'Garage Wall') {
        const glassMat = new THREE.MeshPhysicalMaterial({
          color: 0x7dd3fc,
          transparent: true,
          opacity: 0.26,
          roughness: 0.08,
        });
        const glassPanel = new THREE.Mesh(new THREE.BoxGeometry(fw, 2.8, fd), glassMat);
        glassPanel.position.set(fx, 1.4, fz);
        floor1Group.add(glassPanel);
        continue;
      }
      if (obs.label?.includes('Wall')) {
        const pw = new THREE.Mesh(new THREE.BoxGeometry(fw, 3.1, fd), guestWallMat);
        pw.position.set(fx, 1.55, fz);
        pw.castShadow = true;
        floor1Group.add(pw);
        const topTrim = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.08, 0.14, fd + 0.08), goldTrimMat);
        topTrim.position.set(fx, 3.06, fz);
        const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.08, 0.16, fd + 0.08), goldTrimMat);
        baseTrim.position.set(fx, 0.08, fz);
        floor1Group.add(topTrim, baseTrim);
        continue;
      }

      const fh = obs.label === 'Sofa' ? 0.72 : obs.label === 'Table' ? 0.48 : 0.65;
      const col = obs.label === 'Sofa' ? 0xede6d8 : obs.label === 'TV Stand' ? 0x161922 : 0x3b2d22;
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(fw, fh, fd),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.48 })
      );
      mesh.position.set(fx, fh / 2, fz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      floor1Group.add(mesh);

      if (obs.label === 'Sofa') {
        const basePlinth = new THREE.Mesh(
          new THREE.BoxGeometry(fw + 0.08, 0.16, fd + 0.06),
          goldTrimMat
        );
        basePlinth.position.set(fx, 0.08, fz);
        const backrest = new THREE.Mesh(
          new THREE.BoxGeometry(fw, 0.58, 0.36),
          new THREE.MeshStandardMaterial({ color: 0xdfd5c5, roughness: 0.62 })
        );
        backrest.position.set(fx, fh + 0.24, fz + fd / 2 - 0.18);
        const armrestL = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.38, fd),
          new THREE.MeshStandardMaterial({ color: 0xdfd5c5, roughness: 0.62 })
        );
        armrestL.position.set(fx - fw / 2 + 0.16, fh + 0.14, fz);
        const armrestR = armrestL.clone();
        armrestR.position.x = fx + fw / 2 - 0.16;
        floor1Group.add(basePlinth, backrest, armrestL, armrestR);
        for (const px of [-fw * 0.28, 0, fw * 0.28]) {
          const pillow = new THREE.Mesh(
            new THREE.BoxGeometry(0.65, 0.42, 0.24),
            new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.75 })
          );
          pillow.rotation.x = -0.22;
          pillow.position.set(fx + px, fh + 0.18, fz + fd / 2 - 0.48);
          floor1Group.add(pillow);
        }
      } else if (obs.label === 'Table') {
        const glassTop = new THREE.Mesh(
          new THREE.BoxGeometry(fw + 0.12, 0.06, fd + 0.12),
          new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.55, roughness: 0.1 })
        );
        glassTop.position.set(fx, fh + 0.03, fz);
        const vase = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.16, 0.34, 12),
          goldTrimMat
        );
        vase.position.set(fx, fh + 0.22, fz);
        const flowerTop = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 8, 8),
          new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.5 })
        );
        flowerTop.position.set(fx, fh + 0.44, fz);
        const tray = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.24, 0.04, 12),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
        );
        tray.position.set(fx - 0.75, fh + 0.08, fz);
        const teaPot = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 8, 8),
          goldTrimMat
        );
        teaPot.position.set(fx - 0.75, fh + 0.18, fz);
        floor1Group.add(glassTop, vase, flowerTop, tray, teaPot);
      }
    }

    // -------- FLOOR 2: Shoaib & Wife Master Suite + Walk-In Wardrobe + 2F Luxury Bath + Open South Gallery & RV --------
    const floor2Group = new THREE.Group();
    floor2Group.position.y = FLOOR_HEIGHT_3D;
    floor2Group.visible = false;
    houseGroup.add(floor2Group);

    const floor2Slab = new THREE.Mesh(
      new THREE.PlaneGeometry(hw, 21.8),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.42 })
    );
    floor2Slab.rotation.x = -Math.PI / 2;
    floor2Slab.position.set(hw / 2, 0, 10.9);
    floor2Slab.receiveShadow = true;
    floor2Group.add(floor2Slab);

    const floor2Ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(hw, 21.8),
      new THREE.MeshStandardMaterial({ color: 0x1e1b2e, roughness: 0.85 })
    );
    floor2Ceiling.rotation.x = Math.PI / 2;
    floor2Ceiling.position.set(hw / 2, wallHeight, 10.9);
    floor2Group.add(floor2Ceiling);

    const f2Light = new THREE.PointLight(0xfef3c7, 2.2, 26);
    f2Light.position.set(hw / 2, 3.2, 11);
    floor2Group.add(f2Light);

    // North/West/East walls of Floor 2 (South opens onto Balcony Viewing Gallery!)
    const f2BackWall = new THREE.Mesh(new THREE.BoxGeometry(hw, wallHeight, 0.3), wallMat);
    f2BackWall.position.set(hw / 2, wallHeight / 2, 0);
    const f2LeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, wallHeight, 21.8), wallMat);
    f2LeftWall.position.set(0, wallHeight / 2, 10.9);
    const f2RightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, wallHeight, 21.8), wallMat);
    f2RightWall.position.set(hw, wallHeight / 2, 10.9);
    floor2Group.add(f2BackWall, f2LeftWall, f2RightWall);

    const stairsF2 = createGrandStaircaseModel();
    stairsF2.position.set(HOUSE_STAIRS_POS.x * HOUSE_SCALE, 0, 88 * HOUSE_SCALE);
    floor2Group.add(stairsF2);

    const masterBed = createLuxuryBedModel();
    masterBed.scale.setScalar(1.1);
    masterBed.position.set(HOUSE_BED_POS.x * HOUSE_SCALE, 0, HOUSE_BED_POS.y * HOUSE_SCALE);
    floor2Group.add(masterBed);

    const bedFrameArt = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 1.35),
      new THREE.MeshBasicMaterial({ map: createBillboardTexture('NAZIM ♥ ALINA', 'MASTER SUITE', '#FF4D94') })
    );
    bedFrameArt.position.set(HOUSE_BED_POS.x * HOUSE_SCALE, 2.55, 0.22);
    floor2Group.add(bedFrameArt);

    const f2Wardrobe = createWalkInWardrobeModel();
    f2Wardrobe.scale.setScalar(0.5);
    f2Wardrobe.position.set(HOUSE_DRESSING_POS.x * HOUSE_SCALE, 0, 82 * HOUSE_SCALE);
    floor2Group.add(f2Wardrobe);

    const f2Partition = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 3.1, 7.2),
      guestWallMat
    );
    f2Partition.position.set(431 * HOUSE_SCALE, 1.55, 367 * HOUSE_SCALE);
    floor2Group.add(f2Partition);

    // 2F Luxury En-Suite Bathroom
    const f2BathFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(9.6, 11.2),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22 })
    );
    f2BathFloor.rotation.x = -Math.PI / 2;
    f2BathFloor.position.set(1080 * HOUSE_SCALE, 0.02, 295 * HOUSE_SCALE);
    floor2Group.add(f2BathFloor);

    const bath2Suite = createLuxuryBathroomSuiteModel();
    bath2Suite.group.scale.setScalar(0.52);
    bath2Suite.group.position.set(1085 * HOUSE_SCALE, 0, 305 * HOUSE_SCALE);
    floor2Group.add(bath2Suite.group);

    const f2BathCurtain = createBathroomPrivacyCurtainModel();
    f2BathCurtain.position.set(1045 * HOUSE_SCALE, 0, 295 * HOUSE_SCALE);
    f2BathCurtain.scale.x = 0.35;
    floor2Group.add(f2BathCurtain);

    // Open-Air South Balcony Viewing Gallery + Terrace RV Lounge
    const f2Gallery = createBalconyGalleryModel(hw - 0.6, 6.2);
    f2Gallery.position.set(hw / 2, 0, 24.4);
    floor2Group.add(f2Gallery);

    const terraceRv = createTerraceRvModel();
    terraceRv.position.set(188 * HOUSE_SCALE, 0, 728 * HOUSE_SCALE);
    floor2Group.add(terraceRv);

    const balconySofa = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.78, 1.5),
      new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.6 })
    );
    balconySofa.position.set(610 * HOUSE_SCALE, 0.39, 771 * HOUSE_SCALE);
    floor2Group.add(balconySofa);

    for (const [sx, sz, label, accent] of [
      [165 * HOUSE_SCALE, 200 * HOUSE_SCALE, "NAZIM & WIFE SUITE", '#FF4D94'],
      [1080 * HOUSE_SCALE, 125 * HOUSE_SCALE, '2F EN-SUITE BATHROOM', '#38BDF8'],
      [188 * HOUSE_SCALE, 675 * HOUSE_SCALE, 'TERRACE RV SKY LOUNGE', '#F5A623'],
    ] as [number, number, string, string][]) {
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(2.8, 0.5),
        new THREE.MeshBasicMaterial({
          map: createViceSignTexture(label, '#0B0D10', accent),
          side: THREE.DoubleSide,
        })
      );
      sign.position.set(sx, 2.9, sz);
      floor2Group.add(sign);
    }

    // -------- FLOOR 3 (Penthouse): Ultra-Luxury RGB Gaming Room + Most Expensive PC + Capybara + Sky Gallery --------
    const floor3Group = new THREE.Group();
    floor3Group.position.y = FLOOR_HEIGHT_3D * 2;
    floor3Group.visible = false;
    houseGroup.add(floor3Group);

    const floor3Slab = new THREE.Mesh(
      new THREE.PlaneGeometry(hw, 21.8),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.28 })
    );
    floor3Slab.rotation.x = -Math.PI / 2;
    floor3Slab.position.set(hw / 2, 0, 10.9);
    floor3Slab.receiveShadow = true;
    floor3Group.add(floor3Slab);

    const f3BackWall = new THREE.Mesh(new THREE.BoxGeometry(hw, 3.8, 0.3), wallMat);
    f3BackWall.position.set(hw / 2, 1.9, 0);
    const f3LeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.8, 21.8), wallMat);
    f3LeftWall.position.set(0, 1.9, 10.9);
    const f3RightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.8, 21.8), wallMat);
    f3RightWall.position.set(hw, 1.9, 10.9);
    floor3Group.add(f3BackWall, f3LeftWall, f3RightWall);

    const stairsF3 = createGrandStaircaseModel();
    stairsF3.position.set(HOUSE_STAIRS_POS.x * HOUSE_SCALE, 0, 88 * HOUSE_SCALE);
    floor3Group.add(stairsF3);

    const rgbGamingRig = createRgbGamingRoomModel(gamingScreen.texture);
    rgbGamingRig.group.position.set(HOUSE_GAMING_POS.x * HOUSE_SCALE, 0, 278 * HOUSE_SCALE);
    floor3Group.add(rgbGamingRig.group);

    const rgbLight1 = new THREE.PointLight(0xec4899, 2.8, 18);
    rgbLight1.position.set(HOUSE_GAMING_POS.x * HOUSE_SCALE - 3.5, 3.1, 290 * HOUSE_SCALE);
    const rgbLight2 = new THREE.PointLight(0x38bdf8, 2.8, 18);
    rgbLight2.position.set(HOUSE_GAMING_POS.x * HOUSE_SCALE + 3.5, 3.1, 290 * HOUSE_SCALE);
    floor3Group.add(rgbLight1, rgbLight2);

    const f3Sign = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 0.65),
      new THREE.MeshBasicMaterial({
        map: createViceSignTexture('ULTRA RGB GAMING ROOM · CAPY LOUNGE', '#0B0D10', '#A855F7'),
        side: THREE.DoubleSide,
      })
    );
    f3Sign.position.set(HOUSE_GAMING_POS.x * HOUSE_SCALE, 3.35, 195 * HOUSE_SCALE);
    floor3Group.add(f3Sign);

    const f3Gallery = createBalconyGalleryModel(hw - 0.6, 5.8);
    f3Gallery.position.set(hw / 2, 0, 24.5);
    floor3Group.add(f3Gallery);

    const arcadeCab = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 2.1, 1.6),
      new THREE.MeshStandardMaterial({ color: 0x312e81, emissive: 0x4f46e5, emissiveIntensity: 0.35 })
    );
    arcadeCab.position.set(220 * HOUSE_SCALE, 1.05, 300 * HOUSE_SCALE);
    const consoleSetup = createGamingConsoleSetupModel();
    consoleSetup.position.set(HOUSE_CONSOLE_POS.x * HOUSE_SCALE, 0, 265 * HOUSE_SCALE);
    const barCounter = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 1.15, 1.5),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.4 })
    );
    barCounter.position.set(1112 * HOUSE_SCALE, 0.58, 148 * HOUSE_SCALE);
    floor3Group.add(arcadeCab, consoleSetup, barCounter);

    // Floating 3D Hearts Pool for Kiss & Wedding Cutscenes
    const heartsGroup = new THREE.Group();
    heartsGroup.visible = false;
    const heartMeshes: THREE.Group[] = [];
    for (let i = 0; i < 6; i++) {
      const h = createHeartMesh();
      h.scale.setScalar(0.36);
      h.position.set(((i % 3) - 1) * 0.46, 1.95 + i * 0.14, ((i % 2) - 0.5) * 0.28);
      heartMeshes.push(h);
      heartsGroup.add(h);
    }
    houseGroup.add(heartsGroup);

    const gfActor = createGlbCharacterActor({
      modelUrl: '/models/ayesha.glb',
      isFemale: true,
      shadowTexture: shadowTex,
    });
    gfActorRef.current = gfActor;
    gfActor.group.position.set(
      HOUSE_GF_POS.x * HOUSE_SCALE,
      0,
      HOUSE_GF_POS.y * HOUSE_SCALE
    );
    houseGroup.add(gfActor.group);

    // Two Permanent FBX House Workers (Modi Cook & Running Housekeeper) on Floor 1
    let cookFbxRig: FbxWorkerRig | null = null;
    let hkFbxRig: FbxWorkerRig | null = null;
    loadFbxHouseWorker('cook', maxAniso)
      .then((rig) => {
        if (disposed) return;
        const wState = houseWorkersRef.current.find((w) => w.role === 'cook');
        rig.group.position.set(
          (wState?.x ?? 175) * HOUSE_SCALE,
          0,
          (wState?.y ?? 142) * HOUSE_SCALE
        );
        floor1Group.add(rig.group);
        cookFbxRig = rig;
      })
      .catch(() => {
        // Ignore network abort on teardown
      });
    loadFbxHouseWorker('housekeeper', maxAniso)
      .then((rig) => {
        if (disposed) return;
        const wState = houseWorkersRef.current.find((w) => w.role === 'housekeeper');
        rig.group.position.set(
          (wState?.x ?? 640) * HOUSE_SCALE,
          0,
          (wState?.y ?? 615) * HOUSE_SCALE
        );
        floor1Group.add(rig.group);
        hkFbxRig = rig;
      })
      .catch(() => {
        // Ignore network abort on teardown
      });

    // ================= HUGE 3600x2600 OPEN-WORLD CITY + EXPRESS TRAIN + GAO VILLAGE =================
    const cityGroup = new THREE.Group();
    scene.add(cityGroup);

    const cw = CITY_BOUNDS.w * CITY_SCALE; // 288m
    const ch = CITY_BOUNDS.h * CITY_SCALE; // 208m

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(640, 560),
      new THREE.MeshStandardMaterial({
        map: cityPackTex.road,
        color: 0xffffff,
        roughness: 0.88,
        metalness: 0.04,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(cw / 2, 0, ch / 2);
    ground.receiveShadow = true;
    cityGroup.add(ground);

    const villaLawn = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 26),
      new THREE.MeshStandardMaterial({
        map: cityPackTex.grass,
        color: 0xffffff,
        roughness: 0.92,
      })
    );
    villaLawn.rotation.x = -Math.PI / 2;
    villaLawn.position.set(19, 0.02, 16.5);
    villaLawn.receiveShadow = true;
    cityGroup.add(villaLawn);

    const walkway = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 9.5),
      new THREE.MeshStandardMaterial({
        map: cityPackTex.sidewalk,
        color: 0xcbd5e1,
        roughness: 0.85,
      })
    );
    walkway.rotation.x = -Math.PI / 2;
    walkway.position.set(CITY_HOME_DOOR_POS.x * CITY_SCALE, 0.03, 26.2);
    cityGroup.add(walkway);

    // Interactive Mansion Swimming Pool (Caustic Animated Water + Diving Board + Loungers)
    const estatePool = createSwimmingPoolModel(causticTex);
    estatePool.group.position.set(CITY_POOL_POS.x * CITY_SCALE, 0, CITY_POOL_POS.y * CITY_SCALE);
    cityGroup.add(estatePool.group);
    const poolWater = estatePool.waterMesh;

    // Exterior Animated Garage Door on Mansion East Wing
    const extGarageDoor = createGarageDoorModel();
    extGarageDoor.group.position.set(
      CITY_EXT_GARAGE_POS.x * CITY_SCALE,
      0,
      CITY_EXT_GARAGE_POS.y * CITY_SCALE
    );
    cityGroup.add(extGarageDoor.group);

    for (const [bx, bz, col] of [
      [14.2, 23.8, 0xff4d94],
      [16.8, 23.8, 0xf5a623],
      [23.4, 23.8, 0xff4d94],
      [26.2, 23.8, 0xf5a623],
      [2.8, 8.0, 0xff4d94],
      [2.8, 22.8, 0xf5a623],
      [33.5, 12.0, 0xff4d94],
      [33.5, 21.0, 0xf5a623],
    ]) {
      const bush = createFlowerBushModel(col);
      bush.position.set(bx, 0, bz);
      cityGroup.add(bush);
    }

    for (const [lx, lz] of [
      [17.5, 27.5],
      [22.5, 27.5],
      [9.5, 26.5],
      [30.5, 26.5],
    ]) {
      const lantern = createGardenLanternModel();
      lantern.position.set(lx, 0, lz);
      cityGroup.add(lantern);
    }

    // Animated Wrought-Iron Mansion Entrance Gate (Auto-opens + Manual Open/Close via Use menu)
    const gardenGateRig = createGardenGateModel();
    gardenGateRig.group.position.set(
      CITY_GARDEN_GATE_POS.x * CITY_SCALE,
      0,
      CITY_GARDEN_GATE_POS.y * CITY_SCALE
    );
    cityGroup.add(gardenGateRig.group);
    let gateSwing = 0;

    // Ocean Coastline & Beach Promenade along East Edge (x > cw)
    const beach = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 480),
      new THREE.MeshStandardMaterial({ color: 0xd6b888, roughness: 0.92 })
    );
    beach.rotation.x = -Math.PI / 2;
    beach.position.set(cw + 54, 0.015, ch / 2);
    cityGroup.add(beach);

    const ocean = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 480),
      new THREE.MeshStandardMaterial({
        map: cityPackTex.water,
        color: 0x38bdf8,
        emissive: 0x0e7490,
        emissiveIntensity: 0.2,
        roughness: 0.16,
        metalness: 0.52,
      })
    );
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.set(cw + 175, 0.01, ch / 2);
    cityGroup.add(ocean);

    const boardwalk = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.42, 480),
      new THREE.MeshStandardMaterial({ map: cityPackTex.sidewalk, roughness: 0.8 })
    );
    boardwalk.position.set(cw + 1.6, 0.21, ch / 2);
    cityGroup.add(boardwalk);

    const seawallNeon = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.16, 480),
      new THREE.MeshBasicMaterial({ color: 0xff4d94 })
    );
    seawallNeon.position.set(cw + 0.1, 0.48, ch / 2);
    cityGroup.add(seawallNeon);

    const pier = createOceanPierModel();
    pier.position.set(cw + 92, 0.1, 560 * CITY_SCALE);
    cityGroup.add(pier);

    for (const [tx, tz] of [
      [cw + 22, 240 * CITY_SCALE],
      [cw + 24, 880 * CITY_SCALE],
      [cw + 22, 1620 * CITY_SCALE],
    ]) {
      const tower = createLifeguardTowerModel();
      tower.position.set(tx, 0, tz);
      tower.rotation.y = -Math.PI / 2;
      cityGroup.add(tower);
    }

    // Avenue Sidewalk Plazas under Midtown & Civic Districts
    const sidewalkMat = new THREE.MeshStandardMaterial({
      map: cityPackTex.sidewalk,
      roughness: 0.84,
      metalness: 0.05,
    });
    for (const [sx, sz, sw, sd] of [
      [420 * CITY_SCALE, 195 * CITY_SCALE, 680 * CITY_SCALE, 240 * CITY_SCALE],
      [1190 * CITY_SCALE, 200 * CITY_SCALE, 380 * CITY_SCALE, 240 * CITY_SCALE],
      [1190 * CITY_SCALE, 610 * CITY_SCALE, 380 * CITY_SCALE, 280 * CITY_SCALE],
      [260 * CITY_SCALE, 610 * CITY_SCALE, 300 * CITY_SCALE, 240 * CITY_SCALE],
      [2150 * CITY_SCALE, 460 * CITY_SCALE, 980 * CITY_SCALE, 740 * CITY_SCALE],
      [520 * CITY_SCALE, 1140 * CITY_SCALE, 820 * CITY_SCALE, 290 * CITY_SCALE],
    ]) {
      const pad = new THREE.Mesh(new THREE.PlaneGeometry(sw, sd), sidewalkMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(sx, 0.015, sz);
      pad.receiveShadow = true;
      cityGroup.add(pad);
    }

    // Wide Multi-Lane Horizontal & Vertical Highways + Crosswalks
    const cityRoadMats: THREE.MeshStandardMaterial[] = [];
    const laneMat = new THREE.MeshBasicMaterial({ color: 0xf5a623 });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    for (const roadY of CITY_HORIZONTAL_ROADS) {
      const rz = roadY * CITY_SCALE;
      const roadMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.82, metalness: 0.04 });
      cityRoadMats.push(roadMat);
      const roadStrip = new THREE.Mesh(
        new THREE.PlaneGeometry(cw, 7.6),
        roadMat
      );
      roadStrip.rotation.x = -Math.PI / 2;
      roadStrip.position.set(cw / 2, 0.018, rz);
      roadStrip.receiveShadow = true;
      cityGroup.add(roadStrip);

      for (let lx = 6; lx < cw; lx += 9) {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.26), laneMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(lx, 0.026, rz);
        cityGroup.add(dash);
      }
    }

    for (const roadX of CITY_VERTICAL_ROADS) {
      const rx = roadX * CITY_SCALE;
      const vRoadMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.82, metalness: 0.04 });
      cityRoadMats.push(vRoadMat);
      const vStrip = new THREE.Mesh(
        new THREE.PlaneGeometry(7.6, ch),
        vRoadMat
      );
      vStrip.rotation.x = -Math.PI / 2;
      vStrip.position.set(rx, 0.019, ch / 2);
      vStrip.receiveShadow = true;
      cityGroup.add(vStrip);

      for (let lz = 6; lz < ch; lz += 9) {
        const nDash = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 3.8), laneMat);
        nDash.rotation.x = -Math.PI / 2;
        nDash.position.set(rx, 0.027, lz);
        cityGroup.add(nDash);
      }

      for (const roadY of CITY_HORIZONTAL_ROADS) {
        const cz = roadY * CITY_SCALE;
        for (let s = -2; s <= 2; s++) {
          const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 2.2), whiteMat);
          stripe.rotation.x = -Math.PI / 2;
          stripe.position.set(rx + s * 1.1, 0.029, cz - 4.4);
          cityGroup.add(stripe);
        }
      }
    }

    // Central Park & Playground Lawn
    const park = new THREE.Mesh(
      new THREE.PlaneGeometry(380 * CITY_SCALE, 300 * CITY_SCALE),
      new THREE.MeshStandardMaterial({
        map: cityPackTex.grass,
        color: 0xffffff,
        roughness: 0.9,
      })
    );
    park.rotation.x = -Math.PI / 2;
    park.position.set(690 * CITY_SCALE, 0.025, 620 * CITY_SCALE);
    park.receiveShadow = true;
    cityGroup.add(park);

    const playground = createPlaygroundParkModel();
    playground.position.set(
      CITY_PLAYGROUND_POS.x * CITY_SCALE,
      0,
      CITY_PLAYGROUND_POS.y * CITY_SCALE
    );
    cityGroup.add(playground);

    // Airport Runway, Control Tower & Jetliner
    const airportSet = createAirportSetModel(runwayTex);
    airportSet.position.set(
      (CITY_AIRPORT_RUNWAY.x + CITY_AIRPORT_RUNWAY.w / 2) * CITY_SCALE,
      0,
      (CITY_AIRPORT_RUNWAY.y + CITY_AIRPORT_RUNWAY.h / 2) * CITY_SCALE
    );
    cityGroup.add(airportSet);

    // Covered Fuel Canopy outside Vice Petrol Station
    const petrolCanopy = createPetrolStationModel();
    petrolCanopy.position.set(2435 * CITY_SCALE, 0, 770 * CITY_SCALE);
    cityGroup.add(petrolCanopy);

    // Residential Luxury Villas District (South-West Quadrant)
    for (const villa of RESIDENTIAL_VILLAS) {
      const vm = createResidentialVillaModel(villa.wallColor, villa.roofColor);
      vm.position.set(
        (villa.x + villa.w / 2) * CITY_SCALE,
        0,
        (villa.y + villa.h / 2) * CITY_SCALE
      );
      cityGroup.add(vm);
    }

    const vicePalette: Record<
      string,
      { wall: string; win: string; neon: string; h: number }
    > = {
      'NAZIM MANSION': { wall: '#e2e8f0', win: '#fde68a', neon: '#F5A623', h: 9.8 },
      'STAR DINER': { wall: '#4a1d3a', win: '#38bdf8', neon: '#FF4D94', h: 10.5 },
      'NAZIM CLUB': { wall: '#1f2347', win: '#ff4d94', neon: '#38BDF8', h: 14.5 },
      'STAR TOWER': { wall: '#1b263b', win: '#fde047', neon: '#F5A623', h: 27 },
      FOUNTAIN: { wall: '#0284c7', win: '#38bdf8', neon: '#38BDF8', h: 1.3 },
      'GARAGE HUB': { wall: '#262936', win: '#f59e0b', neon: '#F5A623', h: 11.2 },
    };

    for (const b of CITY_BUILDINGS) {
      const bw = b.w * CITY_SCALE;
      const bd = b.h * CITY_SCALE;
      const bx = (b.x + b.w / 2) * CITY_SCALE;
      const bz = (b.y + b.h / 2) * CITY_SCALE;

      if (b.label === 'FOUNTAIN') {
        const fountain = createPlazaFountainModel();
        fountain.position.set(bx, 0, bz);
        cityGroup.add(fountain);
        continue;
      }

      if (b.label === 'GARAGE HUB' || b.label === 'STAR TOWER') {
        const neonCol = b.label === 'GARAGE HUB' ? '#F5A623' : '#38BDF8';
        const signTex = createViceSignTexture(b.label, '#0B0D10', neonCol);
        const signMat = new THREE.MeshBasicMaterial({ map: signTex });
        packDisposables.push(signMat);
        const signW = b.label === 'GARAGE HUB' ? 8.5 : 11;
        const signY = b.label === 'GARAGE HUB' ? 6.6 : 33.8;
        const signGeo = new THREE.PlaneGeometry(signW, 2.2);
        const frontSign = new THREE.Mesh(signGeo, signMat);
        frontSign.position.set(bx, signY, bz + 0.06);
        const backSign = new THREE.Mesh(signGeo, signMat);
        backSign.position.set(bx, signY, bz - 0.06);
        backSign.rotation.y = Math.PI;
        cityGroup.add(frontSign, backSign);
        continue;
      }

      const style = vicePalette[b.label ?? ''] ?? {
        wall: '#242938',
        win: '#fde047',
        neon: '#F5A623',
        h: 11,
      };

      const facadeTex = createBuildingFacadeTexture(
        style.wall,
        style.win,
        maxAniso,
        style.neon
      );
      const signTex = createViceSignTexture(b.label || 'VICE CITY', '#0B0D10', style.neon);
      const bldg = createViceCityBuilding({
        width: bw,
        depth: bd,
        height: style.h,
        label: b.label || 'VICE CITY',
        facadeTexture: facadeTex,
        signTexture: signTex,
        neonColor: style.neon,
        isMansion: b.label === 'NAZIM MANSION',
        hasHelipad: b.label === 'STAR TOWER',
      });
      if (b.label === 'NAZIM MANSION') {
        const mansionDecor = createFestiveWeddingDecorModel(bw, bd, 3.8);
        bldg.add(mansionDecor);
      }
      bldg.position.set(bx, 0, bz);
      cityGroup.add(bldg);
    }

    // Place User's 3D City Pack Architecture & Elevated Highway Interchange
    placeCityPackModels({
      cityGroup,
      placements: CITY_PACK_PLACEMENTS,
      disposables: packDisposables,
      isDisposed: () => disposed,
    });

    // Full Outer Vice City Skyscrapers, Police HQ, Hospital, KFC, McDonald's, Samudhyi Bhawan, Airport & Hotels
    for (const sb of VICE_SKYLINE_BLOCKS) {
      const bw = sb.w * CITY_SCALE;
      const bd = sb.h * CITY_SCALE;
      const bx = (sb.x + sb.w / 2) * CITY_SCALE;
      const bz = (sb.y + sb.h / 2) * CITY_SCALE;
      const facadeTex = createBuildingFacadeTexture(sb.wall, sb.win, maxAniso, sb.neon);
      const signTex = createViceSignTexture(sb.label || 'VICE', '#0B0D10', sb.neon);
      const bldg =
        sb.kind === 'shaadi'
          ? createSamudhyiBhawanFacadeModel({
              width: bw,
              depth: bd,
              height: sb.height,
              facadeTexture: facadeTex,
              signTexture: signTex,
            })
          : sb.kind === 'kfc' || sb.kind === 'mcdonalds' || sb.kind === 'restaurant'
            ? createBrandedRestaurantBuildingModel({
                brand: sb.kind,
                width: bw,
                depth: bd,
                height: sb.height,
                facadeTexture: facadeTex,
                signTexture: signTex,
              })
            : createViceCityBuilding({
                width: bw,
                depth: bd,
                height: sb.height,
                label: sb.label || 'VICE',
                facadeTexture: facadeTex,
                signTexture: signTex,
                neonColor: sb.neon,
                hasHelipad: sb.label === 'CROWN PALACE HOTEL' || sb.label === 'VICE HOSPITAL',
              });
      bldg.position.set(bx, 0, bz);
      if (sb.x > 2900) {
        bldg.rotation.y = -Math.PI / 2;
      }
      cityGroup.add(bldg);
    }

    // Grand 3x Samudhyi Bhawan Wedding Plaza Grounds (Traditional Lighting, Floral Arch, Urns & Side Shamiana Tents)
    const plazaRect = SAMUDHYI_VENUE_GROUNDS.plazaRect;
    const plazaCenterX = plazaRect.x + plazaRect.w / 2;
    const entranceOffsetX = (1695 - plazaCenterX) * CITY_SCALE;
    const samudhyiGround = createSamudhyiGroundCelebrationModel(
      plazaRect.w * CITY_SCALE,
      plazaRect.h * CITY_SCALE,
      entranceOffsetX
    );
    samudhyiGround.position.set(
      plazaCenterX * CITY_SCALE,
      0,
      (plazaRect.y + plazaRect.h / 2) * CITY_SCALE
    );
    const palaceForecourtLight = new THREE.PointLight(0xfde68a, 3.0, 40);
    palaceForecourtLight.position.set(1695 * CITY_SCALE, 5.4, 1408 * CITY_SCALE);
    const westLawnLight = new THREE.PointLight(0xfbbf24, 2.5, 34);
    westLawnLight.position.set(1485 * CITY_SCALE, 5.0, 1580 * CITY_SCALE);
    cityGroup.add(samudhyiGround, palaceForecourtLight, westLawnLight);

    // Elevated Floral Sky-Arch spanning Railway Track linking Samudhyi Palace Plaza to East Maidan Grounds
    const weddingSkyArch = createWeddingSkyArchModel(5.6, 5.4);
    weddingSkyArch.position.set(
      SAMUDHYI_VENUE_GROUNDS.skyArchX * CITY_SCALE,
      0,
      SAMUDHYI_VENUE_GROUNDS.skyArchY * CITY_SCALE
    );
    cityGroup.add(weddingSkyArch);

    // Decorated Exterior Wedding Maidan Tent (Shamiana Pandal beside Samudhyi Bhawan)
    const extMaidanTent = createWeddingMaidanTentModel(
      SAMUDHYI_MAIDAN_TENT_RECT.w * CITY_SCALE,
      SAMUDHYI_MAIDAN_TENT_RECT.h * CITY_SCALE
    );
    extMaidanTent.position.set(
      (SAMUDHYI_MAIDAN_TENT_RECT.x + SAMUDHYI_MAIDAN_TENT_RECT.w / 2) * CITY_SCALE,
      0,
      (SAMUDHYI_MAIDAN_TENT_RECT.y + SAMUDHYI_MAIDAN_TENT_RECT.h / 2) * CITY_SCALE
    );
    const maidanBanner = new THREE.Mesh(
      new THREE.PlaneGeometry(11.5, 1.35),
      new THREE.MeshBasicMaterial({
        map: createViceSignTexture('SHAADI MAIDAN TENT · SHAMIANA LAWN', '#7f1d1d', '#FACC15'),
        side: THREE.DoubleSide,
      })
    );
    maidanBanner.position.set(0, 4.15, -(SAMUDHYI_MAIDAN_TENT_RECT.h * CITY_SCALE) * 0.48);
    extMaidanTent.add(maidanBanner);

    // Additional Side Shamiana Gazebo Tents, Diya Pillars & Flower Urns framing the Surrounding Grounds
    const sideTentN = createWeddingSideTentModel(5.6, 5.6);
    sideTentN.position.set(1600 * CITY_SCALE, 0, 1785 * CITY_SCALE);
    const sideTentE = createWeddingSideTentModel(5.6, 5.6);
    sideTentE.position.set(1785 * CITY_SCALE, 0, 1785 * CITY_SCALE);
    const westLawnTentN = createWeddingSideTentModel(5.6, 5.6);
    westLawnTentN.position.set(1475 * CITY_SCALE, 0, 1475 * CITY_SCALE);
    const westLawnTentS = createWeddingSideTentModel(5.6, 5.6);
    westLawnTentS.position.set(1475 * CITY_SCALE, 0, 1690 * CITY_SCALE);
    cityGroup.add(sideTentN, sideTentE, westLawnTentN, westLawnTentS);

    for (const [lx, lz] of [
      [1892, 1396],
      [2112, 1396],
      [1892, 1826],
      [2112, 1826],
      [1556, 1745],
      [1830, 1745],
      [1540, 1425],
      [1540, 1580],
      [1540, 1715],
    ]) {
      const p = createTraditionalDiyaPillarModel();
      p.position.set(lx * CITY_SCALE, 0, lz * CITY_SCALE);
      const u = createWeddingFlowerUrnModel(1.1);
      u.position.set((lx + (lx < 1860 ? 14 : -14)) * CITY_SCALE, 0, lz * CITY_SCALE);
      cityGroup.add(p, u);
    }

    const maidanWarmLight = new THREE.PointLight(0xfef08a, 2.6, 32);
    maidanWarmLight.position.set(
      (SAMUDHYI_MAIDAN_TENT_RECT.x + SAMUDHYI_MAIDAN_TENT_RECT.w / 2) * CITY_SCALE,
      3.8,
      (SAMUDHYI_MAIDAN_TENT_RECT.y + SAMUDHYI_MAIDAN_TENT_RECT.h / 2) * CITY_SCALE
    );
    cityGroup.add(extMaidanTent, maidanWarmLight);

    // ================= EXPRESS RAILWAY LOOP, STATIONS & NAZIMPUR GAO VILLAGE =================
    const railTrackLoop = createRailTrackLoopModel(TRAIN_WAYPOINTS, CITY_SCALE);
    cityGroup.add(railTrackLoop);

    const viceCentralPlatform = createTrainStationPlatformModel(
      createViceSignTexture('ANAND VIHAR TERMINAL', '#0B0D10', '#F5A623')
    );
    viceCentralPlatform.position.set(
      TRAIN_STATIONS[0].x * CITY_SCALE + 3.6,
      0,
      TRAIN_STATIONS[0].y * CITY_SCALE
    );
    viceCentralPlatform.rotation.y = Math.PI;
    cityGroup.add(viceCentralPlatform);

    const anandTicketCounter = createAnandViharTicketCounterModel(
      createViceSignTexture('ANAND VIHAR · TICKET COUNTER', '#7f1d1d', '#FACC15')
    );
    anandTicketCounter.position.set(
      ANAND_VIHAR_TICKET_COUNTER_POS.x * CITY_SCALE,
      0,
      (ANAND_VIHAR_TICKET_COUNTER_POS.y - 20) * CITY_SCALE
    );
    cityGroup.add(anandTicketCounter);

    const gaoHaltPlatform = createTrainStationPlatformModel(
      createViceSignTexture('SAHARSA JUNCTION', '#0B0D10', '#10B981')
    );
    gaoHaltPlatform.position.set(
      TRAIN_STATIONS[1].x * CITY_SCALE - 3.6,
      0,
      TRAIN_STATIONS[1].y * CITY_SCALE
    );
    cityGroup.add(gaoHaltPlatform);

    const expressTrainRig = createMultiClassExpressTrainModel();
    expressTrainRig.group.position.set(
      trainRef.current.x * CITY_SCALE,
      0,
      trainRef.current.y * CITY_SCALE
    );
    cityGroup.add(expressTrainRig.group);

    // Booked Yellow Taxi Cab Mesh (appears when dispatched via Smartphone Cab Booking)
    const taxiCabRig = createTaxiCabModel(shadowTex);
    taxiCabRig.group.visible = false;
    cityGroup.add(taxiCabRig.group);

    // Nazimpur Gao (Countryside Village in South-East Quadrant)
    const gaoGround = new THREE.Mesh(
      new THREE.PlaneGeometry(1180 * CITY_SCALE, 620 * CITY_SCALE),
      new THREE.MeshStandardMaterial({ map: villageGroundTex, roughness: 0.94 })
    );
    gaoGround.rotation.x = -Math.PI / 2;
    gaoGround.position.set(2800 * CITY_SCALE, 0.022, 2200 * CITY_SCALE);
    gaoGround.receiveShadow = true;
    cityGroup.add(gaoGround);

    for (const gb of GAO_BUILDINGS) {
      const gx = (gb.x + gb.w / 2) * CITY_SCALE;
      const gz = (gb.y + gb.h / 2) * CITY_SCALE;
      if (gb.kind === 'well') {
        const well = createVillageWellModel();
        well.position.set(gx, 0, gz);
        cityGroup.add(well);
      } else if (gb.kind === 'cottage') {
        const cot = createVillageCottageModel(
          gb.wallColor,
          gb.roofColor,
          gb.w * CITY_SCALE,
          gb.h * CITY_SCALE
        );
        cot.position.set(gx, 0, gz);
        cityGroup.add(cot);
        const cSign = new THREE.Mesh(
          new THREE.PlaneGeometry(5.5, 1.1),
          new THREE.MeshBasicMaterial({
            map: createViceSignTexture(gb.label || 'GAO', '#14532D', '#FACC15'),
            side: THREE.DoubleSide,
          })
        );
        cSign.position.set(gx, 4.4, gz + (gb.h * CITY_SCALE) / 2 + 0.25);
        cityGroup.add(cSign);
      }
    }
    for (const [cx, cz] of [
      [2550 * CITY_SCALE, 2060 * CITY_SCALE],
      [2920 * CITY_SCALE, 2060 * CITY_SCALE],
      [2720 * CITY_SCALE, 2380 * CITY_SCALE],
    ]) {
      const crop = createVillageCropFieldModel();
      crop.position.set(cx, 0, cz);
      cityGroup.add(crop);
    }

    // Upgraded Village Landmarks: Panchayat, School, Hospital, Police Chowki, Bus Stand, Tea/Kirana/Sweets/Dhaba
    for (const gl of GAO_EXTRA_LANDMARKS) {
      const gx = (gl.x + gl.w / 2) * CITY_SCALE;
      const gz = (gl.y + gl.h / 2) * CITY_SCALE;
      const landmark = createGaoExtraLandmarkModel(
        gl.kind,
        gl.wallColor,
        gl.roofColor,
        gl.w * CITY_SCALE,
        gl.h * CITY_SCALE,
        createViceSignTexture(gl.label || 'GAO', '#0f172a', '#FACC15')
      );
      landmark.position.set(gx, 0, gz);
      cityGroup.add(landmark);
    }

    // Samudhyi Bhawan West Lawn: Royal Dulha Ghodi Barat Procession, Dhol Players & Fireworks
    const baratRig = createWeddingBaratProcessionModel();
    baratRig.group.position.set(
      SHAADI_BARAT_POS.x * CITY_SCALE,
      0,
      SHAADI_BARAT_POS.y * CITY_SCALE
    );
    baratRig.group.rotation.y = Math.PI * 0.5;
    cityGroup.add(baratRig.group);

    // Parked Village & Saharsa Station Buses
    const gaoBus = createParkedBusModel();
    gaoBus.position.set(2816 * CITY_SCALE, 0, 1985 * CITY_SCALE);
    gaoBus.rotation.y = Math.PI / 2;
    const saharsaBus = createParkedBusModel();
    saharsaBus.position.set(3360 * CITY_SCALE, 0, 2215 * CITY_SCALE);
    saharsaBus.rotation.y = -Math.PI / 4;
    cityGroup.add(gaoBus, saharsaBus);

    // Village Cricket Ground & Interactive Crop Farming Field
    const gaoCricketGround = createCricketGroundModel();
    gaoCricketGround.position.set(
      GAO_INTERACTION_SPOTS.cricketGround.x * CITY_SCALE,
      0,
      GAO_INTERACTION_SPOTS.cricketGround.y * CITY_SCALE
    );
    const gaoCropField = createCropFarmingFieldModel();
    gaoCropField.position.set(
      GAO_INTERACTION_SPOTS.farmingField.x * CITY_SCALE,
      0,
      GAO_INTERACTION_SPOTS.farmingField.y * CITY_SCALE
    );
    cityGroup.add(gaoCricketGround, gaoCropField);

    // Electricity Poles & Street Lights across Nazimpur Gao
    const gaoPoleBulbMats: THREE.MeshStandardMaterial[] = [];
    for (const [px, pz] of [
      [2200, 2120],
      [2440, 2120],
      [2680, 2120],
      [2920, 2120],
      [3160, 2120],
      [2300, 2360],
      [2760, 2360],
    ]) {
      const pole = createElectricityPoleModel();
      pole.group.position.set(px * CITY_SCALE, 0, pz * CITY_SCALE);
      gaoPoleBulbMats.push(pole.bulbMat);
      cityGroup.add(pole.group);
    }

    // 4-Festival Chaupal Props (Holi, Diwali, Chhath, Eid) toggled dynamically
    const chaupalFestivalGroups = new Map<FestivalKind, THREE.Group>();
    for (const fest of ['holi', 'diwali', 'chhath', 'eid'] as FestivalKind[]) {
      const fg = createChaupalFestivalPropsModel(fest);
      fg.position.set(
        GAO_INTERACTION_SPOTS.festivalChaupal.x * CITY_SCALE,
        0,
        GAO_INTERACTION_SPOTS.festivalChaupal.y * CITY_SCALE
      );
      fg.visible = fest === activeFestivalRef.current;
      chaupalFestivalGroups.set(fest, fg);
      cityGroup.add(fg);
    }

    // Vice City Roadside Neon Billboards
    const bb1 = createNeonBillboardModel(
      createBillboardTexture('WELCOME TO VICE CITY', 'OPEN WORLD · MANSION & AIRPORT', '#FF4D94')
    );
    bb1.position.set(38, 0, 29);
    bb1.rotation.y = -0.35;
    cityGroup.add(bb1);

    const bb2 = createNeonBillboardModel(
      createBillboardTexture('NAZIM MOTORS', 'LAMBORGHINI · BMW · MERCEDES · TATA', '#F5A623')
    );
    bb2.position.set(92, 0, 64);
    bb2.rotation.y = 0.28;
    cityGroup.add(bb2);

    // Boulevard Double-Arm Street Lamps across City Highways
    const cityStreetLamps: THREE.Group[] = [];
    for (const [lx, lz] of [
      [14, 30],
      [34, 30],
      [58, 30],
      [84, 30],
      [112, 30],
      [146, 30],
      [182, 30],
      [218, 30],
      [24, 65],
      [64, 65],
      [104, 65],
      [152, 65],
      [196, 65],
      [24, 105],
      [76, 105],
      [132, 105],
      [188, 105],
      [234, 105],
      [36, 148],
      [96, 148],
      [156, 148],
      [216, 148],
    ]) {
      const lamp = createStreetLampModel();
      lamp.position.set(lx, 0, lz);
      cityStreetLamps.push(lamp);
      cityGroup.add(lamp);
    }

    for (const [px, pz] of [
      [55, 165],
      [95, 325],
      [410, 295],
      [530, 325],
      [1020, 325],
      [535, 735],
      [840, 505],
      [1390, 325],
      [1590, 580],
      [2050, 340],
      [2050, 960],
      [2850, 240],
      [2850, 540],
      [2850, 880],
      [2850, 1280],
      [2850, 1760],
      [360, 1420],
      [820, 1420],
      [1320, 1420],
      [360, 1980],
      [940, 1980],
    ]) {
      const palm = createPalmTreeModel();
      palm.position.set(px * CITY_SCALE, 0, pz * CITY_SCALE);
      cityGroup.add(palm);
    }

    // Glowing Entrance Portals for All Enterable Vice City Buildings
    const portalMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const portalInnerMat = new THREE.MeshBasicMaterial({ color: 0xf5a623 });
    for (const ent of CITY_BUILDING_ENTRANCES) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.32, 24), portalMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(ent.cityX * CITY_SCALE, 0.035, ent.cityY * CITY_SCALE);
      const core = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), portalInnerMat);
      core.rotation.x = -Math.PI / 2;
      core.position.set(ent.cityX * CITY_SCALE, 0.04, ent.cityY * CITY_SCALE);
      cityGroup.add(ring, core);
    }

    // Talkable City Residents + VCPD Police Officers using Real GLB Clones
    const cityActorControllers = new Map<string, GlbActorController>();
    for (const actorState of cityActorsRef.current) {
      const isPolice = actorState.kind === 'police';
      const actor = createGlbCharacterActor({
        modelUrl: actorState.isFemale ? '/models/ayesha.glb' : '/models/shoaib.glb',
        isFemale: Boolean(actorState.isFemale),
        isPolice,
        shadowTexture: shadowTex,
        outfit: {
          id: actorState.id,
          name: actorState.name,
          price: 0,
          jacketColor: actorState.jacketColor,
          accentColor: isPolice ? '#F8FAFC' : '#F5A623',
          pantsColor: actorState.pantsColor,
          glasses: isPolice,
        },
      });
      if (actorState.isFemale) {
        actor.setPartnerColors(actorState.jacketColor, actorState.pantsColor);
      }
      if (isPolice) {
        actor.setWeapon('pistol');
      }
      actor.group.position.set(actorState.x * CITY_SCALE, 0, actorState.y * CITY_SCALE);
      actor.group.visible = actorState.status !== 'rescued';
      cityActorControllers.set(actorState.id, actor);
      cityGroup.add(actor.group);
    }

    // Wandering City & Gao Pedestrian NPCs (18 populated walkers across sidewalks & Samudhyi Bhawan)
    const streetNpcRigs = streetNpcsRef.current.map((sNpc) => {
      const rig = createHumanoidModel({
        outfit: {
          id: sNpc.id,
          name: sNpc.name,
          price: 0,
          jacketColor: sNpc.jacketColor,
          accentColor: sNpc.accentColor,
          pantsColor: sNpc.pantsColor,
          glasses: false,
        },
        isFemale: sNpc.isFemale,
      });
      rig.group.position.set(sNpc.x * CITY_SCALE, 0, sNpc.y * CITY_SCALE);
      cityGroup.add(rig.group);
      return rig;
    });

    const coinMeshes = new Map<string, THREE.Mesh>();
    for (const c of coinsRef.current) {
      if (c.collected) continue;
      const cm = createCoinMesh();
      cm.position.set(c.x * CITY_SCALE, 0.9, c.y * CITY_SCALE);
      coinMeshes.set(c.id, cm);
      cityGroup.add(cm);
    }

    const carRigs = new Map<string, VehicleRig>();
    const ensureCarRig = (car: SpawnedCar) => {
      if (carRigs.has(car.instanceId)) return carRigs.get(car.instanceId)!;
      if (car.catalogId === 'car-tractor') {
        const rig = createTractorModel(car.color, car.accent);
        carRigs.set(car.instanceId, rig);
        cityGroup.add(rig.group);
        return rig;
      }
      if (car.catalogId === 'car-auto') {
        const rig = createAutoRickshawModel(car.color, car.accent);
        carRigs.set(car.instanceId, rig);
        cityGroup.add(rig.group);
        return rig;
      }
      const rig = createVehicleModel({
        color: car.color,
        accent: car.accent,
        isBike: car.catalogId === 'car-amber-bike',
        catalogId: car.catalogId,
        shadowTexture: shadowTex,
      });
      attachGlbCarToRig({
        rigGroup: rig.group,
        catalogId: car.catalogId,
        disposables: packDisposables,
        isDisposed: () => disposed,
      });
      carRigs.set(car.instanceId, rig);
      cityGroup.add(rig.group);
      return rig;
    };

    for (const car of carsRef.current) {
      ensureCarRig(car);
    }

    // Multi-Class Open World Traffic (Cars, City Bus, Cargo Truck, Fire Truck, Superbike)
    const trafficCars = [
      {
        id: 'traffic-1',
        x2d: 180,
        y2d: 392,
        vx2d: 115,
        vy2d: 0,
        baseSpeed: 115,
        dirX: 1,
        dirY: 0,
        catalogId: 'car-traffic-1',
        rig: createVehicleModel({ color: '#ec4899', accent: '#ffffff', catalogId: 'car-traffic-1', shadowTexture: shadowTex }),
      },
      {
        id: 'traffic-2',
        x2d: 1460,
        y2d: 416,
        vx2d: -125,
        vy2d: 0,
        baseSpeed: 125,
        dirX: -1,
        dirY: 0,
        catalogId: 'car-traffic-2',
        rig: createVehicleModel({ color: '#06b6d4', accent: '#fef08a', catalogId: 'car-traffic-2', shadowTexture: shadowTex }),
      },
      {
        id: 'traffic-3',
        x2d: 465,
        y2d: 260,
        vx2d: 0,
        vy2d: 110,
        baseSpeed: 110,
        dirX: 0,
        dirY: 1,
        catalogId: 'car-traffic-3',
        rig: createVehicleModel({ color: '#f59e0b', accent: '#0b0d10', catalogId: 'car-traffic-3', shadowTexture: shadowTex }),
      },
      {
        id: 'traffic-bus',
        x2d: 720,
        y2d: 842,
        vx2d: 92,
        vy2d: 0,
        baseSpeed: 92,
        dirX: 1,
        dirY: 0,
        catalogId: 'bus',
        rig: createTrafficSpecialModel('bus', shadowTex),
      },
      {
        id: 'traffic-truck',
        x2d: 2300,
        y2d: 1358,
        vx2d: -96,
        vy2d: 0,
        baseSpeed: 96,
        dirX: -1,
        dirY: 0,
        catalogId: 'truck',
        rig: createTrafficSpecialModel('truck', shadowTex),
      },
      {
        id: 'traffic-firetruck',
        x2d: 1520,
        y2d: 980,
        vx2d: 0,
        vy2d: -112,
        baseSpeed: 112,
        dirX: 0,
        dirY: -1,
        catalogId: 'firetruck',
        rig: createTrafficSpecialModel('firetruck', shadowTex),
      },
      {
        id: 'traffic-bike',
        x2d: 950,
        y2d: 1520,
        vx2d: 0,
        vy2d: 145,
        baseSpeed: 145,
        dirX: 0,
        dirY: 1,
        catalogId: 'car-amber-bike',
        rig: createVehicleModel({ color: '#F5A623', accent: '#111827', isBike: true, catalogId: 'car-amber-bike', shadowTexture: shadowTex }),
      },
      {
        id: 'traffic-sedan-south',
        x2d: 620,
        y2d: 1892,
        vx2d: 118,
        vy2d: 0,
        baseSpeed: 118,
        dirX: 1,
        dirY: 0,
        catalogId: 'car-bmw',
        rig: createVehicleModel({ color: '#8b5cf6', accent: '#f8fafc', catalogId: 'car-bmw', shadowTexture: shadowTex }),
      },
    ];
    for (const tc of trafficCars) {
      if (tc.catalogId.startsWith('car-')) {
        attachGlbCarToRig({
          rigGroup: tc.rig.group,
          catalogId: tc.catalogId,
          disposables: packDisposables,
          isDisposed: () => disposed,
        });
      }
      tc.rig.group.position.set(tc.x2d * CITY_SCALE, 0, tc.y2d * CITY_SCALE);
      tc.rig.group.rotation.y = Math.atan2(tc.dirX, tc.dirY);
      cityGroup.add(tc.rig.group);
    }

    // VCPD Pursuing Police Cruisers Pool (up to 2)
    const policeCruisers: {
      id: string;
      x: number;
      y: number;
      angle: number;
      speed: number;
      active: boolean;
      rig: EmergencyVehicleRig;
    }[] = [
      {
        id: 'vcpd-1',
        x: 1520,
        y: 405,
        angle: Math.PI,
        speed: 0,
        active: false,
        rig: createPoliceCarModel(shadowTex),
      },
      {
        id: 'vcpd-2',
        x: 465,
        y: 1140,
        angle: -Math.PI / 2,
        speed: 0,
        active: false,
        rig: createPoliceCarModel(shadowTex),
      },
    ];
    for (const pc of policeCruisers) {
      pc.rig.group.visible = false;
      cityGroup.add(pc.rig.group);
    }

    // EMS Ambulance Rescue Rig
    const ambulanceRig = createAmbulanceModel(shadowTex);
    ambulanceRig.group.visible = false;
    cityGroup.add(ambulanceRig.group);

    // Pre-allocated Bullet Tracer Pool (8 beams, zero GC)
    const tracerGeo = new THREE.CylinderGeometry(0.032, 0.032, 1, 6);
    tracerGeo.rotateX(Math.PI / 2);
    const tracerPlayerMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    const tracerPoliceMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const tracerPool: { mesh: THREE.Mesh; life: number }[] = [];
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(tracerGeo, i < 6 ? tracerPlayerMat : tracerPoliceMat);
      m.visible = false;
      cityGroup.add(m);
      tracerPool.push({ mesh: m, life: 0 });
    }
    const spawnTracer = (
      x1: number,
      z1: number,
      x2: number,
      z2: number,
      isPoliceShot = false
    ) => {
      const slot = tracerPool.find((t, idx) =>
        isPoliceShot ? idx >= 6 && t.life <= 0 : idx < 6 && t.life <= 0
      ) || tracerPool[0];
      _tracerDir.set(x2 - x1, 0, z2 - z1);
      const len = Math.max(0.5, _tracerDir.length());
      _tracerMid.set((x1 + x2) * 0.5, 1.25, (z1 + z2) * 0.5);
      slot.mesh.position.copy(_tracerMid);
      slot.mesh.scale.set(1, 1, len);
      slot.mesh.lookAt(x2, 1.25, z2);
      slot.mesh.visible = true;
      slot.life = 0.12;
    };

    // Crash Accident Smoke/Spark Burst Group (reused pool)
    const crashBurst = new THREE.Group();
    crashBurst.visible = false;
    const smokeMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xf59e0b : 0x64748b,
        transparent: true,
        opacity: 0.62,
      });
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.22 + (i % 2) * 0.1, 8, 8),
        mat
      );
      puff.position.set(
        ((i % 3) - 1) * 0.4,
        0.55 + i * 0.18,
        ((Math.floor(i / 2) % 3) - 1) * 0.35
      );
      smokeMeshes.push(puff);
      crashBurst.add(puff);
    }
    cityGroup.add(crashBurst);

    // Compact Bullet Impact Spark (zero GC)
    const hitSparkMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.9,
    });
    const hitSpark = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), hitSparkMat);
    hitSpark.visible = false;
    cityGroup.add(hitSpark);
    let hitSparkTimer = 0;

    // ================= PLAYER 3D GLB ACTOR =================
    const playerActor = createGlbCharacterActor({
      modelUrl: '/models/shoaib.glb',
      isFemale: false,
      outfit: outfitRef.current,
      shadowTexture: shadowTex,
    });
    playerActorRef.current = playerActor;
    scene.add(playerActor.group);

    let activeCamPointerId: number | null = null;
    let pointerButton = 0;
    let downX = 0;
    let downY = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;
    const onPointerDown = (e: PointerEvent) => {
      if (joyPointerIdRef.current === e.pointerId) return;
      activeCamPointerId = e.pointerId;
      pointerButton = e.button;
      downX = e.clientX;
      downY = e.clientY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      const locked = document.pointerLockElement === renderer.domElement;
      if (!locked && activeCamPointerId !== e.pointerId) return;
      const dx = locked ? e.movementX : e.clientX - lastPointerX;
      const dy = locked ? e.movementY : e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      const sens = sensitivityRef.current * (locked ? 0.0042 : 0.0065);
      camYawRef.current += dx * sens;
      camPitchRef.current = Math.max(
        -0.35,
        Math.min(0.65, camPitchRef.current + dy * sens * 0.7)
      );
    };
    const onPointerUp = (e: PointerEvent) => {
      const locked = document.pointerLockElement === renderer.domElement;
      if (activeCamPointerId !== e.pointerId && !locked) return;
      if (
        pointerButton === 0 &&
        Math.hypot(e.clientX - downX, e.clientY - downY) < 6 &&
        !overlayOpenRef.current &&
        !pausedRef.current &&
        !drivingCarIdRef.current
      ) {
        if (zoneRef.current === 'city' && weaponRef.current !== 'fists') {
          fireRequestedRef.current = true;
        } else if (locked) {
          actionHandlersRef.current.triggerPunch();
        }
      }
      if (activeCamPointerId === e.pointerId) {
        activeCamPointerId = null;
      }
    };
    const onCanvasContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };
    const onCanvasWheel = (e: WheelEvent) => {
      if (overlayOpenRef.current || pausedRef.current) return;
      e.preventDefault();
      camZoomRef.current = clampCameraZoomFactor(
        camZoomRef.current + (e.deltaY > 0 ? 0.08 : -0.08)
      );
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('contextmenu', onCanvasContextMenu);
    renderer.domElement.addEventListener('wheel', onCanvasWheel, { passive: false });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    // 16:9 Container ResizeObserver
    const syncSize = () => {
      if (!container) return;
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(180, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderer.render(scene, camera);
    };
    const ro = new ResizeObserver(syncSize);
    ro.observe(container);
    window.addEventListener('resize', syncSize);

    let frameId = 0;
    let lastTime = performance.now();
    let hudSyncTimer = 0.12;
    let sirenTimer = 0;
    let tvUpdateTimer = 0;
    let lastNearbyKey = '';
    let lastMenuKindSynced: InteractiveObjectKind | null = null;
    let lastWantedSynced = 0;
    let lastHpSynced = 100;
    let lastHungerSynced = 84;
    let lastAmbPhaseSynced: AmbulanceState['phase'] = 'idle';
    let lastWifeKey = '';
    let lastAmbientSpeechKey = '';
    let lastWetRoadState = false;
    let shaadiChatTimer = 2.0;
    let shaadiChatIdx = 0;
    let lastClockSynced = '';
    let ambientNatureTimer = 6.0;
    let djBeatTimer = 0;
    let autoPhotoFlashTimer = 0;
    let prevAppliedQuality: GraphicsQuality | null = null;
    let lastDrivingNameSynced: string | null = null;
    let lastDrivingSpeedSynced = -1;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 24);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 4);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 24);
        }
      };
      frameId = window.setTimeout(poll, 4);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = clampDt((now - lastTime) / 1000);
      lastTime = now;
      const elapsed = now / 1000;
      const presetHourMapEarly: Record<TimeOfDayPreset, number> = {
        auto: (14.5 + elapsed * 0.05) % 24,
        dawn: 6.4,
        day: 13.0,
        sunset: 18.4,
        night: 23.0,
      };
      const currentHour = presetHourMapEarly[timePresetRef.current];

      // Build or swap themed interior mesh on demand
      if (pendingInteriorSwapRef.current) {
        const nextEnt = pendingInteriorSwapRef.current;
        pendingInteriorSwapRef.current = null;
        if (builtInterior) {
          interiorGroup.remove(builtInterior.group);
          builtInterior.dispose();
        }
        builtInterior = buildCityBuildingInterior(nextEnt.theme, nextEnt.name, maxAniso, woodTex);
        interiorGroup.add(builtInterior.group);
        setRenderedInterior(nextEnt.id);
      }

      while (pendingCarsRef.current.length > 0) {
        const nc = pendingCarsRef.current.shift()!;
        ensureCarRig(nc);
      }

      const activeZone = zoneRef.current;
      houseGroup.visible = activeZone === 'house';
      interiorGroup.visible = activeZone === 'interior';
      cityGroup.visible = activeZone === 'city';
      const curFloor = mansionFloorRef.current;
      const floorY = activeZone === 'house' ? (curFloor - 1) * FLOOR_HEIGHT_3D : 0;
      floor1Group.visible = true;
      floor1Ceiling.visible = curFloor === 1;
      floor2Group.visible = curFloor >= 2;
      floor2Ceiling.visible = curFloor === 2;
      floor3Group.visible = curFloor === 3;
      gfActor.group.visible = activeZone === 'house' && curFloor === 1;

      const scale = activeZone === 'city' ? CITY_SCALE : HOUSE_SCALE;
      const intBounds = getInteriorBounds(activeInteriorRef.current?.theme);
      const iw = intBounds.w * HOUSE_SCALE;
      const ih = intBounds.h * HOUSE_SCALE;
      const roomW = activeZone === 'interior' ? iw : hw;
      const roomH = activeZone === 'interior' ? ih : hh;

      // Always advance Express Train along its scenic track loop
      if (!pausedRef.current && !overlayOpenRef.current) {
        trainRef.current = stepTrainMovement(trainRef.current, dt);
      }
      const tr = trainRef.current;
      expressTrainRig.group.position.set(tr.x * CITY_SCALE, 0, tr.y * CITY_SCALE);
      expressTrainRig.group.rotation.y = Math.atan2(Math.cos(tr.angle), Math.sin(tr.angle));
      for (const tw of expressTrainRig.wheels) {
        tw.rotation.x += dt * (tr.speed * 0.045);
      }

      // Express Train 3-hull solid circle blockers so cars & players never pass through train
      const trainCos = Math.cos(tr.angle);
      const trainSin = Math.sin(tr.angle);
      const trainBlockers = [-48, 0, 48].map((off) => ({
        x: tr.x + trainCos * off,
        y: tr.y + trainSin * off,
        radius: 25,
      }));

      // Poll HTML5 Gamepad API every frame (supports Xbox, PlayStation, Android Bluetooth controllers)
      let gpMoveX = 0;
      let gpMoveY = 0;
      let gpSprintHeld = false;
      if (typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function') {
        const rawPads = navigator.getGamepads();
        let activePad: Gamepad | null = null;
        for (let pi = 0; pi < rawPads.length; pi++) {
          if (rawPads[pi] && rawPads[pi]?.connected) {
            activePad = rawPads[pi];
            break;
          }
        }
        if (activePad) {
          if (!gamepadConnectedRef.current) {
            gamepadConnectedRef.current = true;
            setGamepadName(activePad.id || 'Controller');
          }
          const { snapshot: gp, pressedFlags } = parseGamepadInput(
            activePad,
            gamepadPrevButtonsRef.current,
            0.16
          );
          gamepadPrevButtonsRef.current = pressedFlags;
          if (gp.pauseJustPressed) {
            onSetPausedRef.current(!pausedRef.current);
          }
          if (!pausedRef.current && !overlayOpenRef.current) {
            gpMoveX = gp.moveX;
            gpMoveY = gp.moveY;
            gpSprintHeld = gp.sprintHeld;
            if (Math.abs(gp.lookX) > 0.01 || Math.abs(gp.lookY) > 0.01) {
              const gpSens = sensitivityRef.current * 2.15 * dt;
              camYawRef.current += gp.lookX * gpSens;
              camPitchRef.current = Math.max(
                -0.35,
                Math.min(0.65, camPitchRef.current + gp.lookY * gpSens * 0.72)
              );
            }
            if (drivingCarIdRef.current && activeZone === 'city') {
              if (gp.jumpJustPressed) actionHandlersRef.current.cycleVehicleRadio();
              if (gp.crouchJustPressed) actionHandlersRef.current.toggleHeadlights();
              if (gp.useJustPressed) actionHandlersRef.current.triggerAction();
              if (gp.attackJustPressed) actionHandlersRef.current.triggerVehicleHorn();
            } else {
              if (gp.jumpJustPressed) actionHandlersRef.current.triggerJump();
              if (gp.crouchJustPressed) actionHandlersRef.current.toggleCrouch();
              if (gp.useJustPressed) actionHandlersRef.current.triggerAction();
              if (gp.attackJustPressed) actionHandlersRef.current.triggerPunch();
            }
            if (gp.waveJustPressed) actionHandlersRef.current.triggerWave();
            if (gp.cameraJustPressed) {
              setCameraMode((prev) => cycleCameraMode(prev));
              soundEngine.playClick();
            }
            if (gp.phoneJustPressed) {
              setIsPhoneOpen((prev) => !prev);
              soundEngine.playClick();
            }
          }
        } else if (gamepadConnectedRef.current) {
          gamepadConnectedRef.current = false;
          gamepadPrevButtonsRef.current = [];
          setGamepadName(null);
        }
      }

      if (!pausedRef.current && !overlayOpenRef.current) {
        const k = keysRef.current;
        const j = joyVecRef.current;
        const keyRight = k.has('d') || k.has('arrowright') ? 1 : 0;
        const keyLeft = k.has('a') || k.has('arrowleft') ? 1 : 0;
        const keyDown = k.has('s') || k.has('arrowdown') ? 1 : 0;
        const keyUp = k.has('w') || k.has('arrowup') ? 1 : 0;

        const ix = Math.max(-1, Math.min(1, keyRight - keyLeft + j.x + gpMoveX));
        const iy = Math.max(-1, Math.min(1, keyDown - keyUp + j.y + gpMoveY));
        const inputMag = Math.min(1, Math.hypot(ix, iy));

        if (isRidingTrainRef.current && activeZone === 'city') {
          playerRef.current.x = tr.x - trainCos * 42;
          playerRef.current.y = tr.y - trainSin * 42;
          playerRef.current.angle = tr.angle;
          playerRef.current.speed = 0;
        } else if (drivingCarIdRef.current && activeZone === 'city') {
          const car = carsRef.current.find(
            (c) => c.instanceId === drivingCarIdRef.current
          );
          if (car) {
            const throttle = -iy;
            const steer = ix;
            const res = stepCarPhysicsWithAccident(
              car,
              throttle,
              steer,
              dt,
              CITY_BOUNDS,
              ALL_CITY_OBSTACLES,
              trainBlockers
            );
            Object.assign(car, res.car);
            playerRef.current.x = car.x;
            playerRef.current.y = car.y;
            playerRef.current.angle = car.angle;
            playerRef.current.speed = Math.abs(car.speed);

            if (res.crashed) {
              soundEngine.playCrash();
              crashEffectTimerRef.current = 2.4;
              crashBurst.position.set(car.x * CITY_SCALE, 0.2, car.y * CITY_SCALE);
              crashBurst.visible = true;
              setAccidentBanner(true);
              setToastMsg('CRASH! Watch out for buildings, vehicles & Express Train!');
            }
          }
        } else if (inputMag > 0.05) {
          approachTargetRef.current = null;
          if (
            isSittingRef.current ||
            isLyingDownRef.current ||
            isSwimmingRef.current ||
            showerActiveRef.current ||
            actionPoseRef.current !== 'none'
          ) {
            isSittingRef.current = false;
            isLyingDownRef.current = false;
            isSwimmingRef.current = false;
            showerActiveRef.current = false;
            setIsSitting(false);
            setIsLyingDown(false);
            setIsSwimming(false);
            setPoseState('none');
            playerActorRef.current?.triggerOneShot('StandUp');
          }
          const yaw = camYawRef.current;
          const forwardComp = -iy;
          const rightComp = ix;
          const vx2d =
            forwardComp * Math.sin(yaw) + rightComp * Math.cos(yaw);
          const vy2d =
            forwardComp * -Math.cos(yaw) + rightComp * Math.sin(yaw);
          const worldAng = Math.atan2(vy2d, vx2d);
          const sprinting =
            !isCrouchingRef.current &&
            (k.has('shift') || isRunningRef.current || gpSprintHeld || inputMag > 0.78);
          const baseSpd = isCrouchingRef.current ? 115 : sprinting ? 295 : 175;
          const speed = baseSpd * inputMag;
          const vx = Math.cos(worldAng) * speed;
          const vy = Math.sin(worldAng) * speed;

          const bounds =
            activeZone === 'house'
              ? HOUSE_BOUNDS
              : activeZone === 'interior'
                ? intBounds
                : CITY_BOUNDS;
          const obs =
            activeZone === 'house'
              ? HOUSE_FLOOR_OBSTACLES[curFloor]
              : activeZone === 'interior'
                ? activeInteriorRef.current
                  ? getInteriorObstacles(activeInteriorRef.current.theme)
                  : []
                : ALL_CITY_OBSTACLES;

          const circleBlockers =
            activeZone === 'house'
              ? curFloor === 1
                ? [{ x: gfPosRef.current.x, y: gfPosRef.current.y, radius: 16 }]
                : []
              : activeZone === 'city'
                ? [
                    ...carsRef.current.map((c) => ({ x: c.x, y: c.y, radius: 26 })),
                    ...trafficCars.map((tc) => ({ x: tc.x2d, y: tc.y2d, radius: 26 })),
                    ...policeCruisers
                      .filter((p) => p.active)
                      .map((p) => ({ x: p.x, y: p.y, radius: 26 })),
                    ...(ambulanceRef.current.phase !== 'idle'
                      ? [{ x: ambulanceRef.current.x, y: ambulanceRef.current.y, radius: 26 }]
                      : []),
                    ...(cabDispatchPosRef.current.active
                      ? [{ x: cabDispatchPosRef.current.x, y: cabDispatchPosRef.current.y, radius: 26 }]
                      : []),
                    ...trainBlockers,
                    ...cityActorsRef.current
                      .filter((a) => a.status === 'active')
                      .map((a) => ({ x: a.x, y: a.y, radius: 15 })),
                    ...streetNpcsRef.current.map((s) => ({ x: s.x, y: s.y, radius: 14 })),
                  ]
                : [];

          const moved = movePlayerWithObstacles(
            playerRef.current.x,
            playerRef.current.y,
            vx,
            vy,
            dt,
            16,
            bounds,
            obs,
            circleBlockers
          );
          playerRef.current.x = moved.x;
          playerRef.current.y = moved.y;
          playerRef.current.angle = worldAng;
          playerRef.current.speed = speed;
        } else if (approachTargetRef.current) {
          const ap = approachTargetRef.current;
          const dx = ap.x2d - playerRef.current.x;
          const dy = ap.y2d - playerRef.current.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 10) {
            playerRef.current.x = ap.x2d;
            playerRef.current.y = ap.y2d;
            playerRef.current.angle = ap.angle;
            playerRef.current.speed = 0;
            approachTargetRef.current = null;
            setPoseState(ap.pose);
            if (ap.onArrive) ap.onArrive();
            if (ap.toast) setToastMsg(ap.toast);
          } else {
            const step = Math.min(dist, 195 * dt);
            playerRef.current.x += (dx / dist) * step;
            playerRef.current.y += (dy / dist) * step;
            playerRef.current.angle = Math.atan2(dy, dx);
            playerRef.current.speed = 195;
          }
        } else {
          playerRef.current.speed = 0;
        }

        // Advance Hunger & Timed Eating/Drinking/Remote/Activity Animation Timers
        if (eatTimerRef.current > 0) {
          eatTimerRef.current = Math.max(0, eatTimerRef.current - dt);
          if (
            eatTimerRef.current === 0 &&
            (actionPoseRef.current === 'eat' ||
              actionPoseRef.current === 'drink' ||
              actionPoseRef.current === 'tv_remote' ||
              actionPoseRef.current === 'cricket_play' ||
              actionPoseRef.current === 'farm_work' ||
              actionPoseRef.current === 'dance')
          ) {
            setPoseState('none');
          }
        }
        if (bathroomSeqRef.current) {
          bathroomSeqRef.current.timer -= dt;
          if (bathroomSeqRef.current.timer <= 0) {
            const seq = bathroomSeqRef.current;
            const onF2 = seq.onFloor2;
            const sinkSpot = onF2
              ? { x: HOUSE_F2_BATH_POS.x, y: HOUSE_F2_BATH_POS.y + 35 }
              : HOUSE_SINK_POS;
            if (seq.stage === 'toilet') {
              if (actionPoseRef.current === 'toilet') {
                isSittingRef.current = false;
                setIsSitting(false);
                setPoseState('flush');
                soundEngine.playToiletFlush();
                bathroomSeqRef.current.timer = 1.2;
                setToastMsg('फ्लश करके सिंक पर हाथ धो रहे हैं...');
              } else if (actionPoseRef.current === 'flush') {
                setPoseState('sink');
                playerRef.current = { ...playerRef.current, x: sinkSpot.x, y: sinkSpot.y, speed: 0 };
                soundEngine.playWaterShower();
                bathroomSeqRef.current.timer = 1.6;
              } else {
                setPoseState('none');
                bathroomSeqRef.current = null;
                setToastMsg('फ्रेश होकर बाहर आ गए।');
              }
            } else if (seq.stage === 'shower') {
              if (actionPoseRef.current === 'shower') {
                showerActiveRef.current = false;
                setPoseState('towel');
                bathroomSeqRef.current.timer = 1.6;
                setToastMsg('तौलिए से शरीर सुखा रहे हैं...');
              } else {
                showerActiveRef.current = false;
                setPoseState('none');
                bathroomSeqRef.current = null;
                setToastMsg('नहाना पूरा हो गया!');
              }
            }
          }
        }
        if (!isLyingDownRef.current) {
          hungerRef.current = tickHunger(
            hungerRef.current,
            dt,
            isRunningRef.current && playerRef.current.speed > 190
          );
        }

        // Advance active Jump parabola
        if (jumpTimerRef.current >= 0) {
          jumpTimerRef.current += dt;
          if (jumpTimerRef.current >= 0.68) {
            jumpTimerRef.current = -1;
          }
        }

        // Weapon firing & City Combat / Wanted / Police / Ambulance Simulation
        weaponCooldownRef.current = Math.max(0, weaponCooldownRef.current - dt);
        if (
          fireRequestedRef.current &&
          activeZone === 'city' &&
          !drivingCarIdRef.current
        ) {
          fireRequestedRef.current = false;
          if (weaponCooldownRef.current <= 0) {
            const wSpec = WEAPONS_CATALOG[weaponRef.current];
            weaponCooldownRef.current = wSpec.cooldownSec;
            soundEngine.playGunshot(weaponRef.current);
            const aimX = Math.cos(playerRef.current.angle);
            const aimY = Math.sin(playerRef.current.angle);

            const hit = findNearestBulletHit(
              playerRef.current.x,
              playerRef.current.y,
              aimX,
              aimY,
              wSpec.range,
              cityActorsRef.current,
              28
            );

            if (weaponRef.current !== 'fists') {
              const endX = hit ? hit.hitX : playerRef.current.x + aimX * wSpec.range;
              const endY = hit ? hit.hitY : playerRef.current.y + aimY * wSpec.range;
              spawnTracer(
                playerRef.current.x * CITY_SCALE,
                playerRef.current.y * CITY_SCALE,
                endX * CITY_SCALE,
                endY * CITY_SCALE,
                false
              );
              if (wantedLevelRef.current === 0) {
                wantedLevelRef.current = 1;
                wantedDecayTimerRef.current = 24;
              }
            }

            if (hit) {
              hit.target.hp = Math.max(0, hit.target.hp - wSpec.damage);
              hitSparkTimer = 0.18;
              hitSpark.position.set(hit.hitX * CITY_SCALE, 1.15, hit.hitY * CITY_SCALE);
              hitSpark.visible = true;
              if (hit.target.hp <= 0) {
                hit.target.status = 'downed';
                hit.target.respawnTimer = 14;
                cityActorControllers.get(hit.target.id)?.setDowned(true);
                wantedLevelRef.current = Math.min(5, wantedLevelRef.current + 1);
                wantedDecayTimerRef.current = 30;
                setToastMsg(`${hit.target.name} downed! Ambulance dispatched & VCPD alerted!`);
              }
            }
          }
        } else {
          fireRequestedRef.current = false;
        }

        // City Coins, Solid Car-to-Car Collisions, Traffic, Police & Ambulance
        if (activeZone === 'city') {
          for (const coin of coinsRef.current) {
            if (coin.collected) continue;
            const dist = Math.hypot(
              playerRef.current.x - coin.x,
              playerRef.current.y - coin.y
            );
            if (dist < 34) {
              coin.collected = true;
              const cm = coinMeshes.get(coin.id);
              if (cm) cm.visible = false;
              soundEngine.playCoin();
              onAddCoinsRef.current(coin.amount);
              setToastMsg(`+${coin.amount} Coins collected!`);
            }
          }

          // Activate Police Units if Wanted Stars >= 1
          const wanted = wantedLevelRef.current;
          if (wanted > 0) {
            wantedDecayTimerRef.current -= dt;
            if (wantedDecayTimerRef.current <= 0) {
              wantedLevelRef.current = Math.max(0, wanted - 1);
              wantedDecayTimerRef.current = 18;
            }
            policeCruisers[0].active = true;
            policeCruisers[1].active = wanted >= 2;
            for (const actor of cityActorsRef.current) {
              if (actor.kind === 'police' && actor.status === 'rescued') {
                actor.status = 'active';
                actor.hp = actor.maxHp;
                actor.x = actor.id === 'police-1' ? 465 : 945;
                actor.y = actor.id === 'police-1' ? 410 : 440;
                const ctrl = cityActorControllers.get(actor.id);
                ctrl?.setDowned(false);
                if (ctrl) ctrl.group.visible = true;
              }
            }
          } else {
            policeCruisers[0].active = false;
            policeCruisers[1].active = false;
          }

          // Collect all vehicles into unified solid collision list
          const activeBodies = [
            ...carsRef.current.map((c) => ({
              id: c.instanceId,
              x: c.x,
              y: c.y,
              angle: c.angle,
              speed: c.speed,
            })),
            ...trafficCars.map((tc) => ({
              id: tc.id,
              x: tc.x2d,
              y: tc.y2d,
              angle: Math.atan2(tc.dirY, tc.dirX),
              speed: Math.hypot(tc.vx2d, tc.vy2d),
            })),
            ...policeCruisers
              .filter((p) => p.active)
              .map((p) => ({
                id: p.id,
                x: p.x,
                y: p.y,
                angle: p.angle,
                speed: p.speed,
              })),
          ];

          // Step Traffic Cars with Lane Lookahead Braking (never pass through parked cars!)
          const pedTargets = [
            { x: playerRef.current.x, y: playerRef.current.y },
            ...cityActorsRef.current
              .filter((a) => a.status === 'active')
              .map((a) => ({ x: a.x, y: a.y })),
          ];
          for (const tc of trafficCars) {
            const tcBody = activeBodies.find((b) => b.id === tc.id)!;
            const blocked = isTrafficLaneBlocked(tcBody, activeBodies, pedTargets, 74);
            const targetSpd = blocked ? 0 : tc.baseSpeed;
            const curSpd = Math.hypot(tc.vx2d, tc.vy2d);
            const nextSpd = THREE.MathUtils.damp(curSpd, targetSpd, blocked ? 10 : 3.5, dt);
            tc.vx2d = tc.dirX * nextSpd;
            tc.vy2d = tc.dirY * nextSpd;
            tc.x2d += tc.vx2d * dt;
            tc.y2d += tc.vy2d * dt;
            if (tc.x2d > CITY_BOUNDS.w + 90) tc.x2d = -80;
            if (tc.x2d < -90) tc.x2d = CITY_BOUNDS.w + 80;
            if (tc.y2d > CITY_BOUNDS.h + 90) tc.y2d = -80;
            if (tc.y2d < -90) tc.y2d = CITY_BOUNDS.h + 80;
            tcBody.x = tc.x2d;
            tcBody.y = tc.y2d;
            tcBody.speed = nextSpd;
          }

          // Step Pursuing VCPD Police Cruisers
          for (const pc of policeCruisers) {
            pc.rig.group.visible = pc.active;
            if (!pc.active) continue;
            const dx = playerRef.current.x - pc.x;
            const dy = playerRef.current.y - pc.y;
            const dist = Math.hypot(dx, dy);
            pc.angle = Math.atan2(dy, dx);
            pc.speed = dist > 95 ? Math.min(250, 145 + wanted * 22) : 0;
            const moved = movePlayerWithObstacles(
              pc.x,
              pc.y,
              Math.cos(pc.angle) * pc.speed,
              Math.sin(pc.angle) * pc.speed,
              dt,
              24,
              CITY_BOUNDS,
              ALL_CITY_OBSTACLES
            );
            pc.x = moved.x;
            pc.y = moved.y;
            const b = activeBodies.find((body) => body.id === pc.id);
            if (b) {
              b.x = pc.x;
              b.y = pc.y;
              b.angle = pc.angle;
              b.speed = pc.speed;
            }
          }

          // Step EMS Ambulance Rescue
          const ambStep = stepAmbulanceRescue(
            ambulanceRef.current,
            cityActorsRef.current,
            dt
          );
          ambulanceRef.current = ambStep.ambulance;
          if (ambStep.pickedUpActorId) {
            const patient = cityActorsRef.current.find(
              (a) => a.id === ambStep.pickedUpActorId
            );
            if (patient) {
              patient.status = 'rescued';
              patient.respawnTimer = 10;
              const ctrl = cityActorControllers.get(patient.id);
              if (ctrl) ctrl.group.visible = false;
              soundEngine.playHealChime();
              setToastMsg(`Ambulance picked up ${patient.name} for ER treatment!`);
            }
          }
          if (ambulanceRef.current.phase !== 'idle') {
            activeBodies.push({
              id: 'ems-ambulance',
              x: ambulanceRef.current.x,
              y: ambulanceRef.current.y,
              angle: ambulanceRef.current.angle,
              speed: ambulanceRef.current.speed,
            });
          }

          // Pairwise Solid 2-Circle Vehicle Collision Resolution (Zero Pass-Through!)
          for (let i = 0; i < activeBodies.length; i++) {
            for (let j = i + 1; j < activeBodies.length; j++) {
              const col = resolveVehiclePairCollision(activeBodies[i], activeBodies[j]);
              activeBodies[i] = col.a;
              activeBodies[j] = col.b;
              if (col.event && col.event.impactSpeed > 110) {
                soundEngine.playCrash();
                crashEffectTimerRef.current = 2.0;
                crashBurst.position.set(
                  col.event.contactX * CITY_SCALE,
                  0.35,
                  col.event.contactY * CITY_SCALE
                );
                crashBurst.visible = true;
                if (
                  col.event.idA === drivingCarIdRef.current ||
                  col.event.idB === drivingCarIdRef.current
                ) {
                  setAccidentBanner(true);
                  playerHpRef.current = Math.max(0, playerHpRef.current - 6);
                }
              }
            }
          }

          // Write separated positions & speeds back to every vehicle
          for (const b of activeBodies) {
            const pCar = carsRef.current.find((c) => c.instanceId === b.id);
            if (pCar) {
              pCar.x = b.x;
              pCar.y = b.y;
              pCar.speed = b.speed;
              const r = resolveCircleRectCollision(
                pCar.x,
                pCar.y,
                25,
                CITY_BUILDINGS[0]
              );
              pCar.x = r.x;
              pCar.y = r.y;
              if (drivingCarIdRef.current === pCar.instanceId) {
                playerRef.current.x = pCar.x;
                playerRef.current.y = pCar.y;
              }
              continue;
            }
            const tCar = trafficCars.find((t) => t.id === b.id);
            if (tCar) {
              tCar.x2d = b.x;
              tCar.y2d = b.y;
              tCar.vx2d = Math.cos(b.angle) * Math.max(0, b.speed);
              tCar.vy2d = Math.sin(b.angle) * Math.max(0, b.speed);
              continue;
            }
            const polCar = policeCruisers.find((p) => p.id === b.id);
            if (polCar) {
              polCar.x = b.x;
              polCar.y = b.y;
              polCar.speed = b.speed;
            }
          }

          // Step Wandering Street Pedestrian NPCs (City Sidewalks, Samudhyi Bhawan & Gao)
          const prevStreetSpoke = streetNpcsRef.current.map((n) => n.chatLine);
          streetNpcsRef.current = stepStreetNpcs(
            streetNpcsRef.current,
            dt,
            ALL_CITY_OBSTACLES,
            { x: playerRef.current.x, y: playerRef.current.y }
          );
          const routineNow = computeDailyRoutineActivity(currentHour, 'resident');
          for (let i = 0; i < streetNpcsRef.current.length; i++) {
            const sNpc = streetNpcsRef.current[i];
            if (sNpc.chatLine && sNpc.chatLine !== prevStreetSpoke[i] && sNpc.activity === 'chatting') {
              const zoneKey =
                sNpc.x >= 2100 && sNpc.y >= 1750
                  ? 'gao'
                  : sNpc.x <= 850 && sNpc.y >= 2000
                    ? 'station'
                    : 'city';
              const picked = pickNonRepeatingHindiLine(
                sNpc.id,
                zoneKey,
                lastLineIndicesRef.current,
                Math.floor(elapsed * 10) + i
              );
              lastLineIndicesRef.current[sNpc.id] = picked.nextIndex;
              sNpc.chatLine =
                routineNow.isSleepingTime && zoneKey === 'gao'
                  ? `${picked.line} (${routineNow.activity})`
                  : picked.line;
            }
            const rig = streetNpcRigs[i];
            if (!rig) continue;
            rig.group.position.set(sNpc.x * CITY_SCALE, 0, sNpc.y * CITY_SCALE);
            rig.group.rotation.y = Math.atan2(Math.cos(sNpc.angle), Math.sin(sNpc.angle));
            rig.setExpression?.(sNpc.expression ?? 'neutral');
            const isChatting = sNpc.activity === 'chatting' || sNpc.activity === 'reacting';
            animateHumanoid(rig, { speed: sNpc.speed, talking: isChatting, time: elapsed + i * 0.4 });
          }

          // Sync Traffic, Police Cruiser & Ambulance 3D Rigs + Siren Flash
          for (const tc of trafficCars) {
            tc.rig.group.position.set(tc.x2d * CITY_SCALE, 0, tc.y2d * CITY_SCALE);
            tc.rig.group.rotation.y = Math.atan2(tc.dirX, tc.dirY);
            const spd = Math.hypot(tc.vx2d, tc.vy2d);
            for (const wh of tc.rig.wheels) {
              wh.rotation.x += dt * (spd * 0.06);
            }
          }

          const flashPhase = Math.floor(elapsed * 6) % 2 === 0;
          for (const pc of policeCruisers) {
            if (!pc.active) continue;
            pc.rig.group.position.set(pc.x * CITY_SCALE, 0, pc.y * CITY_SCALE);
            pc.rig.group.rotation.y = Math.atan2(Math.cos(pc.angle), Math.sin(pc.angle));
            pc.rig.redLight.visible = flashPhase;
            pc.rig.blueLight.visible = !flashPhase;
            for (const wh of pc.rig.wheels) {
              wh.rotation.x += dt * (pc.speed * 0.05);
            }
          }

          const amb = ambulanceRef.current;
          ambulanceRig.group.visible = amb.phase !== 'idle';
          if (ambulanceRig.group.visible) {
            ambulanceRig.group.position.set(amb.x * CITY_SCALE, 0, amb.y * CITY_SCALE);
            ambulanceRig.group.rotation.y = Math.atan2(Math.cos(amb.angle), Math.sin(amb.angle));
            ambulanceRig.redLight.visible = flashPhase;
            ambulanceRig.blueLight.visible = !flashPhase;
            for (const wh of ambulanceRig.wheels) {
              wh.rotation.x += dt * (amb.speed * 0.05);
            }
          }

          if (policeCruisers[0].active || amb.phase !== 'idle') {
            sirenTimer += dt;
            if (sirenTimer >= 1.8) {
              sirenTimer = 0;
              soundEngine.playSirenBlip(amb.phase !== 'idle' ? 'ambulance' : 'police');
            }
          }

          // Step Police Officers on Foot & Resident Respawns
          for (const actor of cityActorsRef.current) {
            const ctrl = cityActorControllers.get(actor.id);
            if (actor.status === 'rescued') {
              if (actor.kind === 'resident') {
                actor.respawnTimer -= dt;
                if (actor.respawnTimer <= 0) {
                  actor.status = 'active';
                  actor.hp = actor.maxHp;
                  ctrl?.setDowned(false);
                  if (ctrl) ctrl.group.visible = true;
                }
              }
              continue;
            }
            if (actor.status === 'downed') {
              ctrl?.update(dt, { speed: 0, talking: false, time: elapsed });
              continue;
            }

            let moveSpd = 0;
            if (actor.kind === 'police' && wanted > 0) {
              const dx = playerRef.current.x - actor.x;
              const dy = playerRef.current.y - actor.y;
              const dist = Math.hypot(dx, dy);
              actor.angle = Math.atan2(dy, dx);
              if (dist > 140) {
                moveSpd = 128;
                const m = movePlayerWithObstacles(
                  actor.x,
                  actor.y,
                  (dx / dist) * moveSpd,
                  (dy / dist) * moveSpd,
                  dt,
                  15,
                  CITY_BOUNDS,
                  ALL_CITY_OBSTACLES
                );
                actor.x = m.x;
                actor.y = m.y;
              }
              if (dist < 320) {
                actor.aimTimer += dt;
                if (actor.aimTimer >= 1.35) {
                  actor.aimTimer = 0;
                  soundEngine.playGunshot('pistol');
                  spawnTracer(
                    actor.x * CITY_SCALE,
                    actor.y * CITY_SCALE,
                    playerRef.current.x * CITY_SCALE,
                    playerRef.current.y * CITY_SCALE,
                    true
                  );
                  playerHpRef.current = Math.max(0, playerHpRef.current - 7);
                }
              }
            } else {
              actor.angle = Math.atan2(
                playerRef.current.y - actor.y,
                playerRef.current.x - actor.x
              );
            }

            if (ctrl) {
              ctrl.group.position.set(actor.x * CITY_SCALE, 0, actor.y * CITY_SCALE);
              ctrl.group.rotation.y = Math.atan2(Math.cos(actor.angle), Math.sin(actor.angle));
              ctrl.update(dt, {
                speed: moveSpd,
                talking: actor.kind === 'resident' && talkingActiveRef.current,
                time: elapsed,
              });
            }
          }

          // If Player reaches 0 HP -> Ambulance Emergency Rescue & Revive
          if (playerHpRef.current <= 0) {
            playerHpRef.current = 100;
            wantedLevelRef.current = 0;
            drivingCarIdRef.current = null;
            resetDrivingControls();
            playerRef.current = {
              x: CITY_HOME_DOOR_POS.x,
              y: CITY_HOME_DOOR_POS.y + 32,
              angle: Math.PI / 2,
              speed: 0,
            };
            soundEngine.playSirenBlip('ambulance');
            soundEngine.playHealChime();
            setToastMsg('RESCUED BY AMBULANCE! Restored to 100 HP outside Luxury Villa.');
          }
        }

        // Animate Samudhyi Bhawan Shaadi Hall Staff & Dining Guests (3x Scale + Maidan Tent)
        if (activeZone === 'interior' && builtInterior?.shaadiActors) {
          const sa = builtInterior.shaadiActors;
          const INT_SCALE = 0.03;

          // Waiter Israel roaming around Banquet & Maidan Tent Dining Tables with Serving Tray
          const isT = elapsed * 0.45;
          const ix2d = 590 + Math.cos(isT) * 235;
          const iy2d = 465 + Math.sin(isT) * 115;
          const idx = -Math.sin(isT) * 235;
          const idy = Math.cos(isT) * 115;
          israelPosRef.current = { x: ix2d, y: iy2d };
          sa.israelRig.group.position.set(ix2d * INT_SCALE, 0, iy2d * INT_SCALE);
          sa.israelRig.group.rotation.y = Math.atan2(idx, idy);
          animateHumanoid(sa.israelRig, { speed: 55, talking: false, pose: 'serve', time: elapsed });

          // Shaadi Cleaner Dilkash sweeping Kachra across the hall & tent floor
          const dkT = elapsed * 0.4;
          const dx2d = 755 + Math.sin(dkT) * 155;
          const dy2d = 595 + Math.cos(dkT * 1.4) * 58;
          const ddx = Math.cos(dkT) * 155;
          const ddy = -Math.sin(dkT * 1.4) * 81;
          dilkashPosRef.current = { x: dx2d, y: dy2d };
          sa.dilkashRig.group.position.set(dx2d * INT_SCALE, 0, dy2d * INT_SCALE);
          sa.dilkashRig.group.rotation.y = Math.atan2(ddx, ddy);
          animateHumanoid(sa.dilkashRig, { speed: 46, talking: false, pose: 'sweep', time: elapsed + 0.8 });

          // Golgappe Wala serving & Taslim-Alina facial expression + reaction on stage
          sa.golgappeWala.setExpression?.('happy');
          sa.israelRig.setExpression?.('happy');
          sa.dilkashRig.setExpression?.('neutral');
          animateHumanoid(sa.golgappeWala, { speed: 0, talking: true, pose: 'serve', time: elapsed });

          if (shaadiReactionRef.current.timer > 0) {
            shaadiReactionRef.current.timer = Math.max(0, shaadiReactionRef.current.timer - dt);
            const rExpr = shaadiReactionRef.current.expr;
            sa.taslimRig.setExpression?.(rExpr);
            sa.alinaRig.setExpression?.(rExpr === 'shocked' ? 'angry' : rExpr);
            if (rExpr === 'shocked') {
              sa.taslimRig.headGroup.rotation.y = 0.25 + Math.sin(elapsed * 5.2) * 0.18;
              sa.alinaRig.headGroup.rotation.y = -0.35 + Math.sin(elapsed * 7.5) * 0.25;
              sa.alinaRig.mouthMesh.scale.y = 1.45 + Math.abs(Math.sin(elapsed * 11)) * 0.8;
            } else {
              sa.taslimRig.headGroup.rotation.y = Math.sin(elapsed * 2.2) * 0.18;
              sa.alinaRig.headGroup.rotation.y = -Math.sin(elapsed * 2.2) * 0.18;
              sa.alinaRig.headGroup.rotation.x = Math.sin(elapsed * 4.5) * 0.08;
            }
          } else {
            sa.taslimRig.setExpression?.('happy');
            sa.alinaRig.setExpression?.('happy');
            sa.taslimRig.headGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.16;
            sa.alinaRig.headGroup.rotation.y = -Math.sin(elapsed * 0.9) * 0.16;
            sa.alinaRig.headGroup.rotation.x = 0;
          }

          // Periodic ambient Hindi speech bubbles inside Samudhyi Bhawan
          if (activeShaadiSpeechRef.current) {
            activeShaadiSpeechRef.current.timer -= dt;
            if (activeShaadiSpeechRef.current.timer <= 0) {
              activeShaadiSpeechRef.current = null;
            }
          } else {
            shaadiChatTimer -= dt;
            if (shaadiChatTimer <= 0 && SHAADI_AMBIENT_HINDI_CHATS.length > 0) {
              shaadiChatTimer = 5.2;
              const line = SHAADI_AMBIENT_HINDI_CHATS[shaadiChatIdx % SHAADI_AMBIENT_HINDI_CHATS.length];
              const shaadiSpeakers = [
                'हुरैरा (मेहमान)',
                'सब्बो (मेहमान)',
                'इज़राइल (वेटर)',
                'तसलीम और अलीना',
                'गोलगप्पे वाला',
              ];
              const speaker = shaadiSpeakers[shaadiChatIdx % shaadiSpeakers.length];
              shaadiChatIdx += 1;
              activeShaadiSpeechRef.current = {
                speaker,
                text: line,
                timer: 3.8,
              };
            }
          }

          // Seated Indian-Attire Guests eating food with plate & spoon & chatting warmly around dining tables
          for (let g = 0; g < sa.guestRigs.length; g++) {
            const gr = sa.guestRigs[g];
            gr.setExpression?.(g % 2 === 0 ? 'happy' : 'talking');
            animateHumanoid(gr, {
              speed: 0,
              talking: g % 2 === 1,
              seated: true,
              pose: 'eat_seated',
              time: elapsed + g * 0.95,
            });
          }

          // Animate DJ LED Dance Floor, Baraati Dancers & Wedding Photographer Flash
          if (sa.djTileMats) {
            for (let t = 0; t < sa.djTileMats.length; t++) {
              sa.djTileMats[t].emissive.setHSL((elapsed * 0.55 + t * 0.11) % 1, 0.95, 0.52);
            }
          }
          let dIdx = 0;
          builtInterior.group.traverse((obj) => {
            if (obj.name === 'shaadiDancer') {
              obj.position.y = Math.abs(Math.sin(elapsed * 5.6 + dIdx * 1.1)) * 0.14;
              obj.rotation.y = Math.sin(elapsed * 2.8 + dIdx * 0.9) * 0.65;
              dIdx++;
            }
          });
          if (sa.photographerRig) {
            animateHumanoid(sa.photographerRig, {
              speed: 0,
              talking: false,
              pose: 'none',
              time: elapsed,
            });
          }
          autoPhotoFlashTimer += dt;
          if (autoPhotoFlashTimer >= 5.5) {
            autoPhotoFlashTimer = 0;
            photoFlashPulseRef.current = 0.8;
          }
          if (photoFlashPulseRef.current > 0) {
            photoFlashPulseRef.current = Math.max(0, photoFlashPulseRef.current - dt * 3.8);
          }
          if (sa.photoFlashLight) {
            sa.photoFlashLight.intensity = photoFlashPulseRef.current * 4.5;
          }
          const distDj = Math.hypot(
            playerRef.current.x - SHAADI_EXTRA_SPOTS.djBooth.x,
            playerRef.current.y - SHAADI_EXTRA_SPOTS.djBooth.y
          );
          if (distDj < 190) {
            djBeatTimer += dt;
            if (djBeatTimer >= 2.2) {
              djBeatTimer = 0;
              soundEngine.playDjDholBeat();
            }
          }
        }
      }

      // Tick Bullet Tracer Beams
      for (const t of tracerPool) {
        if (t.life > 0) {
          t.life -= dt;
          if (t.life <= 0) t.mesh.visible = false;
        }
      }

      // Animate Shower Droplets, Bathroom Privacy Curtains & Autonomous House Workers (Modi Cook & Housekeeper)
      if (activeZone === 'house') {
        const privacyClosed =
          actionPoseRef.current === 'toilet' ||
          actionPoseRef.current === 'shower' ||
          actionPoseRef.current === 'towel' ||
          actionPoseRef.current === 'flush';
        f1BathCurtain.scale.x = curFloor === 1 && privacyClosed ? 1.0 : 0.35;
        f2BathCurtain.scale.x = curFloor === 2 && privacyClosed ? 1.0 : 0.35;

        bathSuite.showerWater.visible = showerActiveRef.current;
        for (let i = 0; i < showerDrops.length; i++) {
          const drop = showerDrops[i];
          drop.visible = showerActiveRef.current;
          if (showerActiveRef.current) {
            drop.position.y -= dt * 2.8;
            if (drop.position.y < 0.25) {
              drop.position.y = 2.15;
            }
          }
        }

        if (!pausedRef.current && !overlayOpenRef.current) {
          houseWorkersRef.current = stepHouseWorkers(
            houseWorkersRef.current,
            dt,
            currentHour,
            playerRef.current
          );
        }
        const cookState = houseWorkersRef.current.find((w) => w.role === 'cook');
        if (cookState) {
          if (cookState.servedDishTick > lastServedDishTickRef.current) {
            lastServedDishTickRef.current = cookState.servedDishTick;
            setToastMsg('महाराज ने डाइनिंग टेबल पर ताज़ा खाना परोस दिया है!');
          }
          if (cookFbxRig) {
            cookFbxRig.group.position.set(cookState.x * HOUSE_SCALE, 0, cookState.y * HOUSE_SCALE);
            cookFbxRig.group.rotation.y = Math.atan2(
              Math.cos(cookState.angle),
              Math.sin(cookState.angle)
            );
            animateFbxWorker(
              cookFbxRig,
              cookState.task,
              cookState.speed,
              cookState.chatTimer > 0,
              elapsed
            );
          }
        }
        const hkState = houseWorkersRef.current.find((w) => w.role === 'housekeeper');
        if (hkState && hkFbxRig) {
          hkFbxRig.group.position.set(hkState.x * HOUSE_SCALE, 0, hkState.y * HOUSE_SCALE);
          hkFbxRig.group.rotation.y = Math.atan2(
            Math.cos(hkState.angle),
            Math.sin(hkState.angle)
          );
          animateFbxWorker(
            hkFbxRig,
            hkState.task,
            hkState.speed,
            hkState.chatTimer > 0,
            elapsed + 0.7
          );
        }
      }

      // Animate Bullet Impact Spark
      if (hitSparkTimer > 0) {
        hitSparkTimer = Math.max(0, hitSparkTimer - dt);
        hitSpark.visible = hitSparkTimer > 0 && activeZone === 'city';
        hitSpark.scale.setScalar(0.8 + hitSparkTimer * 3.0);
      } else {
        hitSpark.visible = false;
      }

      // Animate Accident Smoke/Spark Burst
      if (crashEffectTimerRef.current > 0) {
        crashEffectTimerRef.current = Math.max(0, crashEffectTimerRef.current - dt);
        crashBurst.visible = crashEffectTimerRef.current > 0 && activeZone === 'city';
        for (let i = 0; i < smokeMeshes.length; i++) {
          const p = smokeMeshes[i];
          p.position.y = 0.45 + ((elapsed * 2.1 + i * 0.35) % 1.2);
          p.scale.setScalar(0.55 + ((elapsed * 1.3 + i * 0.2) % 0.55));
        }
      } else {
        crashBurst.visible = false;
      }

      // Sync Cutscene Hearts & Autonomous Wife Roaming AI
      const isKissCutscene = cutsceneRef.current === 'kiss' && activeZone === 'house';
      const isWeddingCutscene = cutsceneRef.current === 'wedding' && activeZone === 'house';
      const isCutsceneOrbit = isKissCutscene || isWeddingCutscene;

      if (activeZone === 'house') {
        heartsGroup.visible = isKissCutscene || isWeddingCutscene;
        if (heartsGroup.visible) {
          heartsGroup.position.set(
            (playerRef.current.x + gfPosRef.current.x) * 0.5 * HOUSE_SCALE,
            0,
            (playerRef.current.y + gfPosRef.current.y) * 0.5 * HOUSE_SCALE
          );
          for (let i = 0; i < heartMeshes.length; i++) {
            const hm = heartMeshes[i];
            hm.position.y = 1.9 + ((elapsed * 0.65 + i * 0.25) % 0.95);
            hm.rotation.y = elapsed * 2.2 + i;
          }
        }

        const wifeBusy =
          talkingActiveRef.current ||
          isKissCutscene ||
          isWeddingCutscene ||
          showerActiveRef.current ||
          pausedRef.current;
        if (!wifeBusy) {
          wifeAiRef.current = stepWifeMovement(wifeAiRef.current, dt, {
            isBusy: false,
            playerX: playerRef.current.x,
            playerY: playerRef.current.y,
            circleBlockers:
              curFloor === 1 ? [{ x: playerRef.current.x, y: playerRef.current.y, radius: 16 }] : [],
          });
          gfPosRef.current.x = wifeAiRef.current.x;
          gfPosRef.current.y = wifeAiRef.current.y;
        } else {
          wifeAiRef.current = {
            ...wifeAiRef.current,
            x: gfPosRef.current.x,
            y: gfPosRef.current.y,
            speed: 0,
          };
        }
      }

      // Sync Wife position & animation
      const gfx = gfPosRef.current.x * HOUSE_SCALE;
      const gfz = gfPosRef.current.y * HOUSE_SCALE;
      gfActor.group.position.set(gfx, 0, gfz);

      // Sync 3D Player GLB Actor (with vertical 3-floor offset)
      const px = playerRef.current.x * scale;
      const pz = playerRef.current.y * scale;
      const jumpY =
        jumpTimerRef.current >= 0 ? computeJumpHeight(jumpTimerRef.current) : 0;
      const isFirstPersonFoot =
        cameraModeRef.current === 'first_person' &&
        !drivingCarIdRef.current &&
        !talkingActiveRef.current &&
        !isCutsceneOrbit;
      playerActor.group.visible = !drivingCarIdRef.current && !isFirstPersonFoot;
      playerActor.group.position.set(px, floorY + (isSwimmingRef.current ? -0.15 : jumpY), pz);

      if ((talkingActiveRef.current || isCutsceneOrbit) && activeZone === 'house') {
        playerActor.group.rotation.y = Math.atan2(gfx - px, gfz - pz);
        gfActor.group.rotation.y = Math.atan2(px - gfx, pz - gfz);
      } else {
        playerActor.group.rotation.y = Math.atan2(
          Math.cos(playerRef.current.angle),
          Math.sin(playerRef.current.angle)
        );
        gfActor.group.rotation.y = Math.atan2(
          Math.cos(wifeAiRef.current.angle),
          Math.sin(wifeAiRef.current.angle)
        );
      }

      // Animate Mansion Gate, Garage Door, Pool Ripples & Booked Yellow Cab
      if (activeZone === 'city') {
        const distGate = Math.hypot(
          playerRef.current.x - CITY_GARDEN_GATE_POS.x,
          playerRef.current.y - CITY_GARDEN_GATE_POS.y
        );
        const targetSwing = gateOpenRef.current || distGate < 62 ? 1 : 0;
        gateSwing += (targetSwing - gateSwing) * Math.min(1, dt * 6);
        gardenGateRig.leftPivot.rotation.y = gateSwing * 1.38;
        gardenGateRig.rightPivot.rotation.y = -gateSwing * 1.38;

        const targetDoorY = garageDoorOpenRef.current ? 3.2 : 1.5;
        extGarageDoor.doorPanel.position.y +=
          (targetDoorY - extGarageDoor.doorPanel.position.y) * Math.min(1, dt * 5);

        causticTex.offset.x = (elapsed * 0.03) % 1;
        causticTex.offset.y = (elapsed * 0.025) % 1;

        taxiCabRig.group.visible = cabDispatchPosRef.current.active;
        if (taxiCabRig.group.visible) {
          taxiCabRig.group.position.set(
            cabDispatchPosRef.current.x * CITY_SCALE,
            0,
            cabDispatchPosRef.current.y * CITY_SCALE
          );
          taxiCabRig.group.rotation.y = -Math.PI * 0.35;
        }
      }

      playerActor.update(dt, {
        speed: playerRef.current.speed,
        talking: talkingActiveRef.current,
        kissing: isKissCutscene,
        isSitting: Boolean(isSittingRef.current),
        isCrouching: isCrouchingRef.current,
        isLyingDown: isLyingDownRef.current,
        isJumping: jumpTimerRef.current >= 0,
        actionPose: actionPoseRef.current,
        time: elapsed,
      });
      gfActor.update(dt, {
        speed: wifeAiRef.current.speed,
        talking: talkingActiveRef.current,
        kissing: isKissCutscene,
        time: elapsed + 1.1,
      });

      // Dynamic Day/Night Cycle, Clouds & Rain + Adjustable Graphics Quality
      const curQuality = graphicsQualityRef.current;
      const gfxProfile = getGraphicsSettings(curQuality, isSoftwareGl);
      if (prevAppliedQuality !== curQuality) {
        prevAppliedQuality = curQuality;
        renderer.setPixelRatio(
          Math.min(window.devicePixelRatio || 1, gfxProfile.pixelRatioMax)
        );
        renderer.shadowMap.enabled = gfxProfile.shadowsEnabled;
      }

      const isRainingNow =
        weatherModeRef.current === 'rain' ||
        (weatherModeRef.current === 'auto' && Math.sin(elapsed * 0.035) > 0.72);
      const atmo = computeDayNightAtmosphere(currentHour, isRainingNow);

      // Animate City Cars, Headlight Cones, Samudhyi Barat Procession & Coins
      if (activeZone === 'city') {
        for (const car of carsRef.current) {
          const rig = ensureCarRig(car);
          rig.group.position.set(car.x * CITY_SCALE, 0, car.y * CITY_SCALE);
          rig.group.rotation.y = Math.atan2(
            Math.cos(car.angle),
            Math.sin(car.angle)
          );
          for (const wh of rig.wheels) {
            wh.rotation.x += car.speed * dt * 0.04;
          }
          if (rig.headlightBeams) {
            const isDriven = car.instanceId === drivingCarIdRef.current;
            rig.headlightBeams.visible = isDriven
              ? headlightsOnRef.current
              : atmo.isNightLightsOn;
          }
        }

        if (baratCelebrationTimerRef.current > 0) {
          baratCelebrationTimerRef.current = Math.max(0, baratCelebrationTimerRef.current - dt);
        }
        const baratActive = baratCelebrationTimerRef.current > 0;
        const danceSpeed = baratActive ? 8.2 : 3.4;
        const danceAmp = baratActive ? 0.24 : 0.08;
        for (let di = 0; di < baratRig.dancers.length; di++) {
          const dMesh = baratRig.dancers[di];
          dMesh.position.y = Math.abs(Math.sin(elapsed * danceSpeed + di * 1.4)) * danceAmp;
          dMesh.rotation.y = Math.sin(elapsed * 3.1 + di) * 0.45;
        }
        for (let pi = 0; pi < baratRig.dholPlayers.length; pi++) {
          baratRig.dholPlayers[pi].position.y =
            Math.abs(Math.sin(elapsed * (danceSpeed * 0.8) + pi)) * (danceAmp * 0.55);
        }
        for (let si = 0; si < baratRig.fireworkSparks.length; si++) {
          const sp = baratRig.fireworkSparks[si];
          sp.mesh.visible = baratActive;
          if (baratActive) {
            const cycle = (elapsed * 1.35 + (si % 6) * 0.14) % 1;
            const height = cycle < 0.45 ? 0.5 + cycle * 15 : 7.25 + (cycle - 0.45) * 2.4;
            const spread = cycle < 0.45 ? 0.08 : (cycle - 0.45) * 4.4;
            sp.mesh.position.set(
              sp.baseX + Math.cos(sp.angle) * spread,
              height,
              sp.baseZ + Math.sin(sp.angle) * spread
            );
            const sc = cycle < 0.45 ? 0.45 : Math.max(0.15, 1.35 - (cycle - 0.45) * 2.0);
            sp.mesh.scale.setScalar(sc);
          }
        }

        for (const cm of coinMeshes.values()) {
          if (cm.visible) cm.rotation.y += dt * 2.8;
        }
      }

      // Animate Floor 1 OLED TV & Floor 3 RGB Gaming Room + Capybara
      tvUpdateTimer += dt;
      if (activeZone === 'house' && tvUpdateTimer > 0.12) {
        tvUpdateTimer = 0;
        tvScreen.update(elapsed, tvOnRef.current, tvChannelRef.current);
        const hasOled = purchasedAmazonRef.current.includes('amz-oled-tv');
        tvFrame.scale.setScalar(hasOled ? 1.24 : 1);
        tvDisplay.scale.setScalar(hasOled ? 1.24 : 1);
        if (curFloor === 3) {
          const hasCapyUpgrade = purchasedAmazonRef.current.includes('amz-capy-pc');
          gamingScreen.update(elapsed, hasCapyUpgrade);
          rgbGamingRig.goldCapyBadge.visible = hasCapyUpgrade;
        }
      }
      if (activeZone === 'house' && curFloor === 3) {
        for (let i = 0; i < rgbGamingRig.rgbMats.length; i++) {
          rgbGamingRig.rgbMats[i].color.setHSL((elapsed * 0.25 + i * 0.06) % 1, 0.92, 0.56);
        }
        rgbLight1.color.setHSL((elapsed * 0.22) % 1, 0.9, 0.58);
        rgbLight2.color.setHSL((elapsed * 0.22 + 0.5) % 1, 0.9, 0.58);
        rgbGamingRig.capyGroup.position.y = 1.16 + Math.abs(Math.sin(elapsed * 2.1)) * 0.035;
        rgbGamingRig.capyGroup.rotation.y = Math.sin(elapsed * 1.4) * 0.18;
      }

      for (const bm of gaoPoleBulbMats) {
        bm.emissiveIntensity = atmo.isNightLightsOn ? 2.4 : 0.18;
      }
      for (const [fest, fg] of chaupalFestivalGroups.entries()) {
        fg.visible = fest === activeFestivalRef.current;
      }
      if (activeZone === 'city') {
        ambientNatureTimer -= dt;
        if (ambientNatureTimer <= 0) {
          ambientNatureTimer = 18.0;
          if (currentHour >= 5 && currentHour < 11) {
            soundEngine.playBirdsMorning();
          } else if (currentHour >= 20 || currentHour < 5) {
            soundEngine.playCricketsNight();
          }
        }
      }

      dynamicSky.update(
        atmo.skyTopHex,
        atmo.skyHorizonHex,
        atmo.phase === 'night',
        atmo.phase === 'sunset' || atmo.phase === 'dawn'
      );
      if (activeZone === 'city') {
        scene.fog = new THREE.FogExp2(atmo.fogHex, isRainingNow ? 0.0048 : 0.0028);
        sunLight.intensity = atmo.sunIntensity;
        sunLight.color.set(atmo.sunColorHex);
        hemiLight.intensity = atmo.ambientIntensity;
        sunLight.position.set(
          Math.cos(atmo.sunAngleRad) * 60,
          Math.max(12, Math.abs(Math.sin(atmo.sunAngleRad)) * 68),
          32
        );
      } else {
        scene.fog = new THREE.FogExp2('#1f1433', 0.0022);
        sunLight.intensity = 1.45;
        sunLight.color.set('#fffbeb');
        hemiLight.intensity = 1.15;
      }

      cloudGroup.visible = activeZone === 'city';
      if (cloudGroup.visible) {
        for (let i = 0; i < cloudClusters.length; i++) {
          const cl = cloudClusters[i];
          cl.mesh.visible = i < gfxProfile.cloudCount;
          if (cl.mesh.visible) {
            cl.mesh.position.x += cl.speed * dt;
            if (cl.mesh.position.x > cw + 30) cl.mesh.position.x = -25;
          }
        }
      }

      rainPoints.visible = activeZone === 'city' && isRainingNow;
      if (isRainingNow !== lastWetRoadState) {
        lastWetRoadState = isRainingNow;
        for (const rMat of cityRoadMats) {
          rMat.roughness = isRainingNow ? 0.28 : 0.82;
          rMat.metalness = isRainingNow ? 0.24 : 0.04;
        }
      }
      if (rainPoints.visible) {
        rainGeo.setDrawRange(0, gfxProfile.rainParticleCount);
        rainPoints.position.set(px, 0, pz);
        const arr = rainPositions;
        for (let i = 0; i < gfxProfile.rainParticleCount; i++) {
          const idx = i * 3 + 1;
          arr[idx] -= dt * 24;
          if (arr[idx] < 0) arr[idx] = 25;
        }
        (rainGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      }

      // Camera Rig
      const mode = cameraModeRef.current;
      const pitch = camPitchRef.current;
      const yaw = camYawRef.current;
      const crouchCamDrop =
        isCrouchingRef.current && !drivingCarIdRef.current ? 0.42 : 0;

      if (isCutsceneOrbit) {
        const midX = (px + gfx) / 2;
        const midZ = (pz + gfz) / 2;
        const orbitAng = elapsed * 0.45;
        _camTarget.set(midX, 1.25, midZ);
        _camGoal.set(
          Math.max(1.1, Math.min(roomW - 1.1, midX + Math.sin(orbitAng) * 0.65)),
          1.56,
          Math.max(1.1, Math.min(roomH - 1.1, midZ + 2.35))
        );
      } else if (talkingActiveRef.current && activeZone === 'house') {
        const midX = (px + gfx) / 2;
        const midZ = (pz + gfz) / 2;
        const inBathZone = midX > 17.0 && midZ > 9.0;
        if (inBathZone) {
          _camTarget.set(midX, 0.95, midZ);
          _camGoal.set(
            Math.max(1.2, Math.min(roomW - 1.2, midX - 0.85)),
            2.15,
            Math.max(1.2, midZ - 3.1)
          );
        } else {
          const talkDist = camera.aspect < 1.1 ? 4.0 : 3.1;
          _camTarget.set(midX, 0.88, midZ);
          _camGoal.set(
            Math.max(1.2, Math.min(roomW - 1.2, midX - 0.6)),
            1.82,
            Math.max(1.2, Math.min(roomH - 1.1, midZ + talkDist))
          );
        }
      } else if (mode === 'first_person') {
        const fwdX = Math.sin(yaw);
        const fwdZ = -Math.cos(yaw);
        const eyeY = (drivingCarIdRef.current ? 1.48 : 1.65) - crouchCamDrop;
        _camGoal.set(
          px + (drivingCarIdRef.current ? fwdX * 0.6 : 0),
          eyeY,
          pz + (drivingCarIdRef.current ? fwdZ * 0.6 : 0)
        );
        _camTarget.set(
          _camGoal.x + fwdX * 8,
          eyeY - Math.sin(pitch) * 6,
          _camGoal.z + fwdZ * 8
        );
      } else if (mode === 'second_person') {
        const sideYaw = yaw + 0.55;
        const dist = drivingCarIdRef.current ? 5.8 : 3.2;
        const camH = 1.65 - crouchCamDrop * 0.65 + pitch * 2.2;
        _camTarget.set(px, 1.15 - crouchCamDrop * 0.5, pz);
        _camGoal.set(
          px - Math.sin(sideYaw) * dist,
          camH,
          pz + Math.cos(sideYaw) * dist
        );
      } else {
        const driving = Boolean(drivingCarIdRef.current) && activeZone === 'city';
        const zoom = camZoomRef.current;
        const dist =
          (driving
            ? 9.8
            : activeZone === 'city'
              ? 7.0
              : activeZone === 'interior'
                ? activeInteriorRef.current?.theme === 'shaadi'
                  ? 2.85
                  : 3.1
                : 4.8) * zoom;
        const baseH =
          (driving
            ? 3.8
            : activeZone === 'city'
              ? 3.1
              : activeZone === 'interior'
                ? activeInteriorRef.current?.theme === 'shaadi'
                  ? 2.2
                  : 2.45
                : 2.55) -
          crouchCamDrop * 0.5;
        const activeYaw = driving
          ? Math.atan2(
              Math.cos(playerRef.current.angle),
              -Math.sin(playerRef.current.angle)
            )
          : yaw;
        const fwdX = Math.sin(activeYaw);
        const fwdZ = -Math.cos(activeYaw);
        _camTarget.set(
          px + fwdX * 2.2,
          1.35 - crouchCamDrop * 0.5 - pitch * 1.4,
          pz + fwdZ * 2.2
        );
        _camGoal.set(
          px - fwdX * dist,
          baseH + pitch * 3.2,
          pz - fwdZ * dist
        );
      }

      if (activeZone !== 'city' && mode !== 'first_person') {
        _camGoal.x = Math.max(0.75, Math.min(roomW - 0.75, _camGoal.x));
        _camGoal.z = Math.max(0.75, Math.min(roomH - 0.75, _camGoal.z));
        const dxCam = _camGoal.x - px;
        const dzCam = _camGoal.z - pz;
        const horizDist = Math.hypot(dxCam, dzCam);
        if (horizDist < 2.2) {
          _camGoal.y = Math.max(_camGoal.y, 2.75);
        }
      }

      _camGoal.y += floorY;
      _camTarget.y += floorY;

      if (snapCameraRef.current || (mode === 'first_person' && !talkingActiveRef.current && !isCutsceneOrbit)) {
        camera.position.copy(_camGoal);
        snapCameraRef.current = false;
      } else {
        const dampRate = talkingActiveRef.current || isCutsceneOrbit ? 18 : 9;
        const alpha = 1 - Math.exp(-dampRate * dt);
        camera.position.lerp(_camGoal, alpha);
      }
      camera.lookAt(_camTarget);

      const targetFov =
        drivingCarIdRef.current && mode !== 'first_person'
          ? 54 + Math.min(12, playerRef.current.speed * 0.035)
          : mode === 'first_person'
            ? 66
            : 54;
      if (Math.abs(camera.fov - targetFov) > 0.1) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 6, dt);
        camera.updateProjectionMatrix();
      }

      // Throttled HUD Sync (discrete state changes only + immediate on zone swap)
      hudSyncTimer += dt;
      if (hudSyncTimer >= 0.12 || forceHudSyncRef.current) {
        hudSyncTimer = 0;
        forceHudSyncRef.current = false;
        const activeResidentNpcs = cityActorsRef.current
          .filter((a) => a.kind === 'resident' && a.status === 'active' && a.dialogueId)
          .map((a) => ({
            id: a.id,
            name: a.name,
            role: a.role,
            x: a.x,
            y: a.y,
            jacketColor: a.jacketColor,
            pantsColor: a.pantsColor,
            isFemale: a.isFemale,
            dialogueId: a.dialogueId!,
          }));

        const found = detectNearbyInteraction({
          zone: zoneRef.current,
          mansionFloor: curFloor,
          playerX: playerRef.current.x,
          playerY: playerRef.current.y,
          drivingCarId: drivingCarIdRef.current,
          isRidingTrain: isRidingTrainRef.current,
          trainPos: { x: trainRef.current.x, y: trainRef.current.y },
          cars: carsRef.current,
          gfPos: gfPosRef.current,
          npcs: activeResidentNpcs,
          streetNpcs: streetNpcsRef.current,
          israelPos: israelPosRef.current,
          dilkashPos: dilkashPosRef.current,
          houseWorkers: houseWorkersRef.current,
          spouseName: partnerStateRef.current.spouseName,
          isSitting: isSittingRef.current,
          isLyingDown: isLyingDownRef.current,
          isSwimming: isSwimmingRef.current,
          gateOpen: gateOpenRef.current,
          garageDoorOpen: garageDoorOpenRef.current,
          activeInterior: activeInteriorRef.current,
        });
        const key = `${found.type ?? ''}:${found.label}:${found.targetId ?? ''}`;
        if (key !== lastNearbyKey) {
          lastNearbyKey = key;
          setNearby(found);
        }
        // Hide Interaction Menu automatically when player moves out of range
        if (
          activeMenuKindRef.current &&
          found.menuKind !== activeMenuKindRef.current
        ) {
          lastMenuKindSynced = null;
          setActiveMenuKind(null);
        } else if (found.menuKind !== lastMenuKindSynced) {
          lastMenuKindSynced = found.menuKind ?? null;
        }
        if (wantedLevelRef.current !== lastWantedSynced) {
          lastWantedSynced = wantedLevelRef.current;
          setWantedLevel(lastWantedSynced);
        }
        const roundedHp = Math.round(playerHpRef.current);
        if (roundedHp !== lastHpSynced) {
          lastHpSynced = roundedHp;
          setPlayerHp(roundedHp);
        }
        const roundedHunger = Math.round(hungerRef.current);
        if (roundedHunger !== lastHungerSynced) {
          lastHungerSynced = roundedHunger;
          setHunger(roundedHunger);
        }
        const nextClock = formatGameClock(currentHour);
        if (nextClock !== lastClockSynced) {
          lastClockSynced = nextClock;
          setGameClockText(nextClock);
        }
        if (ambulanceRef.current.phase !== lastAmbPhaseSynced) {
          lastAmbPhaseSynced = ambulanceRef.current.phase;
          setAmbulancePhase(lastAmbPhaseSynced);
        }
        const activeCar =
          activeZone === 'city' && drivingCarIdRef.current
            ? carsRef.current.find((c) => c.instanceId === drivingCarIdRef.current)
            : null;
        const nextDrvName = activeCar ? activeCar.name : null;
        const nextDrvSpeed = activeCar ? Math.round(Math.abs(activeCar.speed) * 0.42) : 0;
        if (nextDrvName !== lastDrivingNameSynced) {
          lastDrivingNameSynced = nextDrvName;
          setDrivingVehicleName(nextDrvName);
        }
        if (nextDrvSpeed !== lastDrivingSpeedSynced) {
          lastDrivingSpeedSynced = nextDrvSpeed;
          setDrivingSpeedKmh(nextDrvSpeed);
        }
        if (activeZone === 'house') {
          const wx = Math.round(gfPosRef.current.x);
          const wy = Math.round(gfPosRef.current.y);
          const wk = `${wx},${wy}`;
          if (wk !== lastWifeKey) {
            lastWifeKey = wk;
            setWifePos({ x: wx, y: wy });
          }
        }

        // Sync nearest ambient Hindi speech (City pedestrians, House Workers on F1, or Samudhyi Bhawan guests) and speak aloud to Nazim
        let nextAmb: { speaker: string; text: string } | null = null;
        if (!overlayOpenRef.current) {
          if (activeZone === 'city') {
            let bestDist = 260;
            for (const sn of streetNpcsRef.current) {
              if (sn.chatLine && (sn.chatTimer ?? 0) > 0) {
                const d = Math.hypot(sn.x - playerRef.current.x, sn.y - playerRef.current.y);
                if (d < bestDist) {
                  bestDist = d;
                  nextAmb = { speaker: sn.name, text: sn.chatLine };
                }
              }
            }
          } else if (activeZone === 'house' && curFloor === 1) {
            let bestWDist = 240;
            for (const hwWorker of houseWorkersRef.current) {
              if (hwWorker.chatLine && hwWorker.chatTimer > 0) {
                const d = Math.hypot(hwWorker.x - playerRef.current.x, hwWorker.y - playerRef.current.y);
                if (d < bestWDist) {
                  bestWDist = d;
                  nextAmb = { speaker: hwWorker.name, text: hwWorker.chatLine };
                }
              }
            }
          } else if (
            activeZone === 'interior' &&
            activeInteriorRef.current?.theme === 'shaadi' &&
            activeShaadiSpeechRef.current
          ) {
            nextAmb = {
              speaker: activeShaadiSpeechRef.current.speaker,
              text: activeShaadiSpeechRef.current.text,
            };
          }
        }
        const nextAmbKey = nextAmb ? `${nextAmb.speaker}|${nextAmb.text}` : '';
        if (nextAmbKey !== lastAmbientSpeechKey) {
          lastAmbientSpeechKey = nextAmbKey;
          setAmbientSpeech(nextAmb);
          if (nextAmb) {
            soundEngine.speakOverheardLine(nextAmb.text, nextAmb.speaker);
          }
        }

        // Draw Live Circular Minimap Radar (fixed North-up so compass N matches top)
        const mmCanvas = minimapCanvasRef.current;
        if (mmCanvas) {
          const mctx = mmCanvas.getContext('2d');
          if (mctx) {
            const mw = mmCanvas.width;
            const mh = mmCanvas.height;
            const mcx = mw / 2;
            const mcy = mh / 2;
            const r = mw / 2;

            mctx.clearRect(0, 0, mw, mh);
            mctx.save();
            mctx.beginPath();
            mctx.arc(mcx, mcy, r - 1, 0, Math.PI * 2);
            mctx.clip();

            mctx.fillStyle = '#071a11';
            mctx.fillRect(0, 0, mw, mh);

            mctx.strokeStyle = 'rgba(52, 211, 153, 0.16)';
            mctx.lineWidth = 1;
            mctx.beginPath();
            mctx.arc(mcx, mcy, r * 0.45, 0, Math.PI * 2);
            mctx.arc(mcx, mcy, r * 0.8, 0, Math.PI * 2);
            mctx.moveTo(mcx, 0);
            mctx.lineTo(mcx, mh);
            mctx.moveTo(0, mcy);
            mctx.lineTo(mw, mcy);
            mctx.stroke();

            const p2dX = playerRef.current.x;
            const p2dY = playerRef.current.y;
            const mapScale = activeZone === 'city' ? 0.068 : 0.1;
            const toMini = (wx: number, wy: number) => ({
              x: mcx + (wx - p2dX) * mapScale,
              y: mcy + (wy - p2dY) * mapScale,
            });

            if (activeZone === 'house') {
              const tl = toMini(0, 0);
              const br = toMini(HOUSE_BOUNDS.w, HOUSE_BOUNDS.h);
              mctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
              mctx.strokeStyle = 'rgba(110, 231, 183, 0.45)';
              mctx.lineWidth = 1.5;
              mctx.fillRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
              mctx.strokeRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);

              for (const ob of HOUSE_FLOOR_OBSTACLES[curFloor]) {
                const p = toMini(ob.x, ob.y);
                mctx.fillStyle = ob.label === 'Stairs' ? '#f59e0b' : 'rgba(148, 163, 184, 0.45)';
                mctx.fillRect(p.x, p.y, ob.w * mapScale, ob.h * mapScale);
              }
              if (curFloor === 1) {
                const doorP = toMini(HOUSE_DOOR_POS.x, HOUSE_DOOR_POS.y);
                mctx.fillStyle = '#34d399';
                mctx.fillRect(doorP.x - 4, doorP.y - 2, 8, 4);

                const wifeP = toMini(gfPosRef.current.x, gfPosRef.current.y);
                mctx.fillStyle = '#FF4D94';
                mctx.beginPath();
                mctx.arc(wifeP.x, wifeP.y, 3.2, 0, Math.PI * 2);
                mctx.fill();
              }
            } else if (activeZone === 'interior') {
              const tl = toMini(0, 0);
              const br = toMini(intBounds.w, intBounds.h);
              mctx.strokeStyle = 'rgba(110, 231, 183, 0.5)';
              mctx.strokeRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
              if (activeInteriorRef.current) {
                for (const ob of getInteriorObstacles(activeInteriorRef.current.theme)) {
                  const op = toMini(ob.x, ob.y);
                  mctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
                  mctx.fillRect(op.x, op.y, ob.w * mapScale, ob.h * mapScale);
                }
              }
              const iDoorPos = getInteriorDoorPos(activeInteriorRef.current?.theme);
              const exitP = toMini(iDoorPos.x, iDoorPos.y);
              mctx.fillStyle = '#34d399';
              mctx.fillRect(exitP.x - 4, exitP.y - 2, 8, 4);
            } else {
              mctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
              for (const ry of CITY_HORIZONTAL_ROADS) {
                const p = toMini(0, ry - 30);
                mctx.fillRect(0, p.y, mw, 60 * mapScale);
              }
              for (const rx of CITY_VERTICAL_ROADS) {
                const p = toMini(rx - 30, 0);
                mctx.fillRect(p.x, 0, 60 * mapScale, mh);
              }

              // Express Railway Loop Track
              mctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
              mctx.lineWidth = 1.6;
              mctx.beginPath();
              TRAIN_WAYPOINTS.forEach((wp, idx) => {
                const pt = toMini(wp.x, wp.y);
                if (idx === 0) mctx.moveTo(pt.x, pt.y);
                else mctx.lineTo(pt.x, pt.y);
              });
              mctx.closePath();
              mctx.stroke();

              // Moving Express Train marker
              const trainP = toMini(trainRef.current.x, trainRef.current.y);
              mctx.fillStyle = '#ef4444';
              mctx.fillRect(trainP.x - 3.5, trainP.y - 3.5, 7, 7);

              // Runway strip
              const rwy = toMini(CITY_AIRPORT_RUNWAY.x, CITY_AIRPORT_RUNWAY.y);
              mctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
              mctx.fillRect(
                rwy.x,
                rwy.y,
                CITY_AIRPORT_RUNWAY.w * mapScale,
                CITY_AIRPORT_RUNWAY.h * mapScale
              );

              // Buildings, Villas & Gao Cottages
              for (const b of ALL_CITY_OBSTACLES) {
                const bp = toMini(b.x, b.y);
                mctx.fillStyle =
                  b.label === 'NAZIM MANSION'
                    ? 'rgba(52, 211, 153, 0.65)'
                    : b.label?.includes('HOSPITAL') || b.label?.includes('KFC')
                      ? 'rgba(239, 68, 68, 0.58)'
                      : b.label?.includes('GAO') || b.label?.includes('SARPANCH') || b.label?.includes('KISAN')
                        ? 'rgba(34, 197, 94, 0.58)'
                        : b.label?.includes('POLICE')
                          ? 'rgba(56, 189, 248, 0.55)'
                          : 'rgba(148, 163, 184, 0.42)';
                mctx.fillRect(bp.x, bp.y, b.w * mapScale, b.h * mapScale);
              }

              // Swimming Pool dot
              const poolP = toMini(CITY_POOL_POS.x, CITY_POOL_POS.y);
              mctx.fillStyle = '#22d3ee';
              mctx.fillRect(poolP.x - 3, poolP.y - 4, 6, 8);

              // Garden gate indicator
              const gateP = toMini(CITY_GARDEN_GATE_POS.x, CITY_GARDEN_GATE_POS.y);
              mctx.fillStyle = gateOpenRef.current ? '#34d399' : '#f59e0b';
              mctx.fillRect(gateP.x - 4, gateP.y - 1.5, 8, 3);

              // Player & ambient cars
              for (const car of carsRef.current) {
                const cp = toMini(car.x, car.y);
                mctx.fillStyle = '#f5a623';
                mctx.fillRect(cp.x - 2.5, cp.y - 2.5, 5, 5);
              }

              // Residents & Police
              for (const actor of cityActorsRef.current) {
                if (actor.status === 'rescued') continue;
                const ap = toMini(actor.x, actor.y);
                mctx.fillStyle =
                  actor.kind === 'police'
                    ? wantedLevelRef.current > 0
                      ? '#ef4444'
                      : '#38bdf8'
                    : '#f472b6';
                mctx.beginPath();
                mctx.arc(ap.x, ap.y, 2.2, 0, Math.PI * 2);
                mctx.fill();
              }
            }

            // Player directional chevron at radar center
            mctx.save();
            mctx.translate(mcx, mcy);
            mctx.rotate(playerRef.current.angle + Math.PI / 2);
            mctx.fillStyle = '#ffffff';
            mctx.strokeStyle = '#10b981';
            mctx.lineWidth = 1.2;
            mctx.beginPath();
            mctx.moveTo(0, -6);
            mctx.lineTo(4.5, 5);
            mctx.lineTo(0, 2.5);
            mctx.lineTo(-4.5, 5);
            mctx.closePath();
            mctx.fill();
            mctx.stroke();
            mctx.restore();

            mctx.restore();
          }
        }
      }

      renderer.render(scene, camera);
      container.dataset.renderedZone = activeZone;
      container.dataset.renderedInterior = activeInteriorRef.current?.id ?? '';
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('contextmenu', onCanvasContextMenu);
      renderer.domElement.removeEventListener('wheel', onCanvasWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('resize', syncSize);
      playerActor.dispose();
      gfActor.dispose();
      for (const workerRig of [cookFbxRig, hkFbxRig]) {
        if (!workerRig) continue;
        workerRig.group.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (const m of mats) {
              if (!m) continue;
              if ('map' in m && m.map && typeof m.map.dispose === 'function') {
                m.map.dispose();
              }
              m.dispose();
            }
          }
        });
      }
      for (const ctrl of cityActorControllers.values()) {
        ctrl.dispose();
      }
      if (builtInterior) {
        builtInterior.dispose();
      }
      skyTex.dispose();
      shadowTex.dispose();
      woodTex.dispose();
      marbleTex.dispose();
      asphaltTex.dispose();
      sidewalkTex.dispose();
      runwayTex.dispose();
      causticTex.dispose();
      kitchenTileTex.dispose();
      rainGeo.dispose();
      rainMat.dispose();
      cityPackTex.dispose();
      for (const m of packDisposables) {
        m.dispose();
      }
      tracerGeo.dispose();
      tracerPlayerMat.dispose();
      tracerPoliceMat.dispose();
      hitSparkMat.dispose();
      tvScreen.texture.dispose();
      gamingScreen.texture.dispose();
      villageGroundTex.dispose();
      soundEngine.setRadioStation('off');
      renderer.dispose();
    };
  }, []);

  const handleDialogueChoice = (nextId: string | null, rewardCoins?: number) => {
    const prevNode = dialogueId ? GF_DIALOGUE_TREE[dialogueId] : null;
    if (prevNode) {
      npcMemoryRef.current = recordNpcConversationMemory(npcMemoryRef.current, {
        npcId: prevNode.id,
        topic: prevNode.speaker,
      });
      setNpcMemory(npcMemoryRef.current);
    }

    if (rewardCoins && rewardCoins > 0) {
      onAddCoins(rewardCoins);
      soundEngine.playCoin();
      setToastMsg(`+${rewardCoins} Coins bonus!`);
    }
    if (nextId && GF_DIALOGUE_TREE[nextId]) {
      const nextNode = GF_DIALOGUE_TREE[nextId];
      if (nextNode.storyMemoryKey) {
        npcMemoryRef.current = recordNpcConversationMemory(npcMemoryRef.current, {
          npcId: nextNode.id,
          topic: nextNode.speaker,
          shaadiAnswer: nextNode.storyMemoryKey,
        });
        setNpcMemory(npcMemoryRef.current);
      }
      if (nextNode.expression === 'happy' || nextNode.expression === 'shocked') {
        soundEngine.playReactionSound(nextNode.expression);
        shaadiReactionRef.current = { expr: nextNode.expression, timer: 6.5 };
        activeShaadiSpeechRef.current = {
          speaker: nextNode.speaker,
          text: nextNode.text,
          timer: 5.0,
        };
      }
      if (nextNode.action === 'kiss_cutscene') {
        gfPosRef.current = { x: 470, y: 310 };
        playerRef.current = { x: 438, y: 310, angle: 0, speed: 0 };
        soundEngine.playRomanticChime();
        setCutsceneMode('kiss');
        setDialogueId(null);
        setToastMsg(`Romantic Kiss Cutscene with Wife ${partnerStateRef.current.spouseName}!`);
        return;
      } else if (nextNode.action === 'bring_home_marry' && nextNode.targetNpcId) {
        const npc = CITY_NPCS.find((n) => n.id === nextNode.targetNpcId);
        if (npc) {
          const updated = proposeAndMarryNpc(partnerStateRef.current, npc);
          setPartnerState(updated);
          partnerStateRef.current = updated;
          gfActorRef.current?.setPartnerColors(
            updated.spouseJacketColor,
            updated.spousePantsColor
          );
          drivingCarIdRef.current = null;
          zoneRef.current = 'house';
          setZone('house');
          gfPosRef.current = { x: 470, y: 310 };
          playerRef.current = { x: 435, y: 310, angle: 0, speed: 0 };
          soundEngine.playWeddingCelebration();
          gfActorRef.current?.triggerOneShot('Wave');
          setCutsceneMode('wedding');
          setDialogueId(null);
          setToastMsg(`Saadi Celebration! Brought ${npc.name} home as Wife!`);
          return;
        }
      }
      soundEngine.speakLine(nextNode.text, nextNode.speaker);
    } else {
      soundEngine.playClick();
    }
    setDialogueId(nextId);
  };

  const handlePhoneOrderCar = (catalogId: string) => {
    const res = onOrderCar(catalogId);
    if (res.status === 'ordered' && res.car) {
      soundEngine.playPhoneRing();
      const existing = carsRef.current.find((c) => c.catalogId === res.car!.id);
      if (existing) {
        existing.x = CITY_CAR_SPAWN_POS.x + 120;
        existing.y = CITY_CAR_SPAWN_POS.y + 75;
        existing.angle = 0;
        existing.speed = 0;
      } else {
        const offset = carsRef.current.length * 115;
        const spawned: SpawnedCar = {
          instanceId: `ord-${Date.now()}`,
          catalogId: res.car.id,
          name: res.car.name,
          color: res.car.color,
          accent: res.car.accent,
          maxSpeed: res.car.maxSpeed,
          x: CITY_CAR_SPAWN_POS.x + offset,
          y: CITY_CAR_SPAWN_POS.y + 75,
          angle: 0,
          speed: 0,
        };
        carsRef.current.push(spawned);
        pendingCarsRef.current.push(spawned);
      }
      setToastMsg(`${res.car.name} delivered to your garden driveway!`);
      return { status: 'ordered' as const, carName: res.car.name };
    }
    return { status: 'insufficient_coins' as const };
  };

  const handlePhoneBookCab = (destinationId: string) => {
    const res = onBookCab(destinationId);
    if (res.status === 'booked' && res.destination) {
      const dest = res.destination;
      soundEngine.playCarStart();
      approachTargetRef.current = null;
      drivingCarIdRef.current = null;
      resetDrivingControls();
      isRidingTrainRef.current = false;
      setIsRidingTrain(false);
      isSittingRef.current = false;
      isLyingDownRef.current = false;
      isSwimmingRef.current = false;
      setIsSitting(false);
      setIsLyingDown(false);
      setIsSwimming(false);
      setPoseState('none');
      setActiveMenuKind(null);
      activeInteriorRef.current = null;
      forceHudSyncRef.current = true;
      setInteriorName('');
      setRenderedInterior('');
      zoneRef.current = 'city';
      setZone('city');
      const faceSouth = dest.id === 'samudhyi-bhawan' || dest.id === 'restaurant';
      playerRef.current = {
        x: dest.x,
        y: dest.y,
        angle: faceSouth ? Math.PI / 2 : -Math.PI / 2,
        speed: 0,
      };
      cabDispatchPosRef.current = {
        x: Math.min(CITY_BOUNDS.w - 60, dest.x + 88),
        y: Math.max(80, Math.min(CITY_BOUNDS.h - 60, dest.y - 12)),
        active: true,
      };
      camYawRef.current = faceSouth ? Math.PI : 0;
      camPitchRef.current = 0.16;
      snapCameraRef.current = true;
      setToastMsg(`Yellow Cab dropped you at ${dest.name}!`);
      return { status: 'booked' as const, destination: dest };
    }
    return { status: 'insufficient_coins' as const };
  };

  const handlePhoneBuyAmazon = (productId: string) => {
    const res = onBuyAmazon(productId);
    if (res.status === 'purchased' && res.product) {
      const p = res.product;
      soundEngine.playHealChime();
      if (p.id === 'amz-feast' && p.healAmount) {
        performEatMeal('Amazon Royal Feast Box', 55, p.healAmount, 'eat', 4.2);
      } else if (p.id === 'amz-rifle') {
        selectWeapon('rifle');
      } else if (p.id === 'amz-perfume') {
        setToastMsg('Gifted Royal Rose Perfume! Wife Alina loves it!');
        return { status: 'purchased' as const, product: p };
      }
      setToastMsg(`Amazon Prime Delivered: ${p.name}!`);
    }
    return res;
  };

  const activeDialogue = dialogueId ? GF_DIALOGUE_TREE[dialogueId] : null;
  const camLabel = getCameraModeLabel(cameraMode);

  const hudCircleBtnClass =
    'rounded-full bg-[#091510]/65 hover:bg-[#0f241b]/85 active:scale-95 border border-emerald-400/55 text-white flex items-center justify-center shadow-lg transition-all touch-none select-none';

  return (
    <div
      data-testid="game-world"
      data-zone={zone}
      data-floor={mansionFloor}
      data-interior={interiorName}
      data-rendered-interior={renderedInterior}
      data-wanted={wantedLevel}
      data-hp={playerHp}
      data-hunger={hunger}
      data-weapon={weaponId}
      data-ambulance={ambulancePhase}
      data-train-riding={isRidingTrain ? 'true' : 'false'}
      data-amazon-count={save.purchasedAmazonIds.length}
      data-wife-pos={`${wifePos.x},${wifePos.y}`}
      data-camera-mode={cameraMode}
      data-crouching={isCrouching ? 'true' : 'false'}
      data-running={isRunning ? 'true' : 'false'}
      data-lying={isLyingDown ? 'true' : 'false'}
      data-sitting={isSitting ? String(isSitting) : 'false'}
      data-swimming={isSwimming ? 'true' : 'false'}
      data-pose={actionPose}
      data-gate-open={gateOpen ? 'true' : 'false'}
      data-garage-open={garageDoorOpen ? 'true' : 'false'}
      data-tv-on={tvOn ? 'true' : 'false'}
      data-tv-channel={tvChannel}
      data-nearby-type={nearby.type ?? 'none'}
      data-nearby-label={nearby.label || 'Use'}
      data-festival={activeFestival}
      data-aspect="16:9"
      className="fixed inset-0 w-screen h-screen bg-[#07080A] flex items-center justify-center overflow-hidden select-none"
    >
      {/* Strict 16:9 Landscape Full-Screen Mobile Stage */}
      <div className="relative w-full max-w-[min(100vw,calc(100vh*16/9))] aspect-video bg-[#1F1433] overflow-hidden shadow-2xl border border-emerald-500/20">
        {/* Isolated 16:9 WebGL Canvas Container */}
        <div ref={mountRef} className="absolute inset-0 z-0 touch-none" />

        {/* TOP HUD BAR: Top-Left Compact Phone + Slim Status | Top-Right Compact Settings, Pause & Circular Minimap */}
        <div className="absolute inset-x-0 top-0 z-10 pointer-events-none flex items-start justify-between gap-2 p-2 sm:p-3">
          {/* Top-Left: Phone Circular Button & Slim Status Strip */}
          <div className="pointer-events-auto flex flex-col items-start gap-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="hud-phone-btn"
                onClick={() => {
                  soundEngine.playClick();
                  setIsPhoneOpen(true);
                }}
                aria-label="Open Mobile Phone"
                className={`w-8 h-8 sm:w-9 sm:h-9 ${hudCircleBtnClass}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="6" y="2" width="12" height="20" rx="2.5" />
                  <line x1="10" y1="5" x2="14" y2="5" />
                  <circle cx="12" cy="18.5" r="0.9" fill="currentColor" stroke="none" />
                </svg>
              </button>

              <div className="flex items-center gap-1.5 rounded-full bg-[#091510]/65 border border-emerald-400/45 px-2 sm:px-2.5 py-0.5 shadow-lg whitespace-nowrap">
                <span className="font-display text-[10px] sm:text-xs font-bold text-white tracking-wide uppercase">
                  {zone === 'house'
                    ? `MANSION F${mansionFloor}`
                    : zone === 'interior'
                      ? interiorName || 'INTERIOR'
                      : isRidingTrain
                        ? 'EXPRESS TRAIN'
                        : 'VICE CITY'}
                </span>
                <span aria-hidden="true" className="text-emerald-400/45">·</span>
                <span
                  data-testid="hud-coins"
                  className="font-display text-[10px] sm:text-xs font-bold text-emerald-300 tabular-nums"
                >
                  {save.coins.toLocaleString()} C
                </span>
                <span aria-hidden="true" className="text-emerald-400/45 hidden sm:inline">·</span>
                <span
                  data-testid="hud-clock"
                  className="hidden sm:inline font-display text-[10px] font-semibold text-amber-200 tabular-nums"
                >
                  {gameClockText}
                </span>
                <span aria-hidden="true" className="text-emerald-400/45">·</span>
                <div className="flex items-center gap-1" aria-label={`Health ${playerHp} out of 100`}>
                  <span className="text-[10px] font-bold text-emerald-300">HP</span>
                  <div className="w-10 sm:w-14 h-1.5 rounded-full bg-black/60 overflow-hidden border border-emerald-400/30">
                    <div
                      className="h-full bg-emerald-400 transition-all duration-150"
                      style={{ width: `${playerHp}%` }}
                    />
                  </div>
                  <span className="text-[10px] sm:text-xs font-bold text-white tabular-nums">
                    {playerHp}
                  </span>
                </div>
                <span aria-hidden="true" className="text-emerald-400/45">·</span>
                <div
                  data-testid="hud-hunger"
                  className="flex items-center gap-1"
                  aria-label={`Food ${hunger} out of 100`}
                >
                  <span className="text-[10px] font-bold text-amber-300">FOOD</span>
                  <div className="w-8 sm:w-12 h-1.5 rounded-full bg-black/60 overflow-hidden border border-amber-400/35">
                    <div
                      className={`h-full transition-all duration-150 ${
                        hunger < 30 ? 'bg-red-400' : 'bg-amber-400'
                      }`}
                      style={{ width: `${hunger}%` }}
                    />
                  </div>
                  <span className="text-[10px] sm:text-xs font-bold text-amber-100 tabular-nums">
                    {hunger}
                  </span>
                </div>
                {wantedLevel > 0 && (
                  <>
                    <span aria-hidden="true" className="text-emerald-400/45">·</span>
                    <div
                      className="flex items-center gap-0.5 text-amber-400"
                      aria-label={`Wanted level ${wantedLevel} stars`}
                    >
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`w-3 h-3 ${
                            idx < wantedLevel ? 'fill-current text-amber-400' : 'text-slate-700'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {ambulancePhase !== 'idle' && (
              <div
                role="status"
                className="rounded-lg bg-emerald-900/90 border border-emerald-300/60 px-2.5 py-1 text-[11px] font-extrabold text-white flex items-center gap-1.5 shadow-lg w-fit"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-white shrink-0" aria-hidden="true" />
                <span>AMBULANCE DISPATCHED</span>
              </div>
            )}

            {accidentBanner && (
              <div
                role="alert"
                className="rounded-lg bg-red-700/90 border border-amber-300 px-2.5 py-1 text-[11px] font-extrabold text-white flex items-center gap-1.5 shadow-xl w-fit"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                <span>CAR ACCIDENT!</span>
              </div>
            )}

            {cutsceneMode && (
              <div
                role="status"
                className="rounded-lg bg-[#091510]/90 border border-[#FF4D94] px-3 py-1.5 text-xs font-bold text-white flex items-center gap-1.5 shadow-2xl"
              >
                <Heart className="w-3.5 h-3.5 text-[#FF4D94] fill-current shrink-0" aria-hidden="true" />
                <span>
                  {cutsceneMode === 'kiss'
                    ? `Romantic Kiss · Nazim & ${partnerState.spouseName}`
                    : `Saadi Celebration · Wife ${partnerState.spouseName}!`}
                </span>
              </div>
            )}

            {toastMsg && !accidentBanner && !cutsceneMode && (
              <div className="md:hidden max-w-[230px] rounded-lg bg-[#091510]/80 border border-emerald-400/40 px-2.5 py-1 text-[11px] font-medium text-emerald-50 shadow">
                {toastMsg}
              </div>
            )}

            {ambientSpeech && !toastMsg && !accidentBanner && !cutsceneMode && !dialogueId && (
              <div
                data-testid="ambient-hindi-speech"
                className="md:hidden max-w-[260px] rounded-lg bg-[#14181F]/88 border border-amber-400/50 px-2.5 py-1 text-[11px] text-amber-100 shadow-lg flex items-center gap-1.5"
              >
                <Volume2 className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                <div>
                  <span className="font-bold text-amber-300">{ambientSpeech.speaker}: </span>
                  <span>“{ambientSpeech.text}”</span>
                </div>
              </div>
            )}
          </div>

          {/* Top-Center (md+): Non-overlapping Toast & Ambient Hindi Dialogue */}
          <div className="hidden md:flex flex-1 flex-col items-center gap-1.5 px-2 pt-0.5 min-w-0">
            {toastMsg && !accidentBanner && !cutsceneMode && (
              <div className="max-w-sm rounded-lg bg-[#091510]/88 border border-emerald-400/45 px-3 py-1.5 text-xs font-medium text-emerald-50 shadow-lg text-center">
                {toastMsg}
              </div>
            )}

            {ambientSpeech && !toastMsg && !accidentBanner && !cutsceneMode && !dialogueId && (
              <div
                data-testid="ambient-hindi-speech"
                className="max-w-md rounded-lg bg-[#14181F]/90 border border-amber-400/50 px-3 py-1.5 text-xs text-amber-100 shadow-lg flex items-center gap-1.5"
              >
                <Volume2 className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                <div>
                  <span className="font-bold text-amber-300">{ambientSpeech.speaker}: </span>
                  <span>“{ambientSpeech.text}”</span>
                </div>
              </div>
            )}
          </div>

          {/* Top-Right: Compact Settings, Pause & Circular Minimap with Compass N */}
          <div className="pointer-events-auto flex items-start gap-1.5 shrink-0">
            <div className="flex items-center gap-1 pt-0.5">
              <button
                type="button"
                data-testid="hud-settings-btn"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveMenuKind(null);
                  setShowCamSettings((prev) => !prev);
                }}
                aria-label="Game Settings"
                aria-expanded={showCamSettings}
                className={`w-8 h-8 sm:w-9 sm:h-9 ${hudCircleBtnClass} ${
                  showCamSettings ? 'ring-2 ring-emerald-300 bg-emerald-900/75' : ''
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="3.2" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
              </button>

              <button
                type="button"
                data-testid="hud-pause-btn"
                onClick={() => {
                  soundEngine.playClick();
                  onSetPaused(true);
                }}
                aria-label="Pause Game"
                className={`w-8 h-8 sm:w-9 sm:h-9 ${hudCircleBtnClass}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <rect x="6" y="5" width="4" height="14" rx="1" />
                  <rect x="14" y="5" width="4" height="14" rx="1" />
                </svg>
              </button>
            </div>

            {/* Circular Radar Minimap with Compass N */}
            <div
              data-testid="hud-minimap"
              aria-label="Minimap with North compass"
              className="relative w-[64px] h-[64px] sm:w-[80px] sm:h-[80px] rounded-full bg-[#07170f]/85 border-2 border-emerald-400/60 shadow-xl overflow-visible shrink-0"
            >
              <canvas
                ref={minimapCanvasRef}
                width={96}
                height={96}
                className="w-full h-full rounded-full block"
              />
              <span
                aria-hidden="true"
                className="absolute -top-1.5 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-full bg-[#091510] border border-emerald-400/70 text-[8px] sm:text-[9px] font-extrabold text-emerald-300 leading-none shadow"
              >
                N
              </span>
            </div>
          </div>
        </div>

        {/* Settings Drawer Modal (Camera View, Touch Sensitivity, Weapon & Audio) */}
        {showCamSettings && (
          <div
            role="region"
            aria-label="Game Settings"
            className="absolute right-3 sm:right-5 top-[88px] sm:top-[110px] z-40 w-64 max-h-[calc(100%-108px)] overflow-y-auto rounded-2xl bg-[#091510]/95 border border-emerald-400/50 p-3.5 shadow-2xl space-y-3 pointer-events-auto"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                HUD &amp; Camera Settings
              </span>
              <button
                type="button"
                onClick={() => setShowCamSettings(false)}
                aria-label="Close Settings"
                className="text-xs font-bold text-slate-300 hover:text-white px-1.5 py-0.5 rounded bg-white/10"
              >
                Close
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCameraMode((prev) => cycleCameraMode(prev));
                }}
                className="flex-1 min-h-[36px] rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-400/45 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                <span>{camLabel}</span>
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                aria-label={save.muted ? 'Unmute Audio' : 'Mute Audio'}
                className="min-h-[36px] px-3 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-400/45 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                {save.muted ? (
                  <VolumeX className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                )}
                <span>{save.muted ? 'Muted' : 'Sound'}</span>
              </button>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-white">
                <span>Touch Look Sensitivity</span>
                <span className="text-emerald-300 tabular-nums">
                  {touchSensitivity.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min={0.4}
                max={2.5}
                step={0.1}
                value={touchSensitivity}
                aria-label="Touch camera sensitivity slider"
                onChange={(e) =>
                  setTouchSensitivity(clampTouchSensitivity(Number(e.target.value)))
                }
                className="w-full accent-emerald-400"
              />
              <div className="flex items-center justify-between gap-1.5">
                {[
                  { label: 'Low', val: 0.7 },
                  { label: 'Med', val: 1.2 },
                  { label: 'High', val: 2.0 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setTouchSensitivity(preset.val)}
                    className={`flex-1 min-h-[30px] rounded-lg text-[11px] font-semibold border transition-colors ${
                      Math.abs(touchSensitivity - preset.val) < 0.15
                        ? 'bg-emerald-500 text-[#04120b] border-emerald-300'
                        : 'bg-black/50 text-slate-300 border-white/15'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-bold text-white block">
                Equipped Combat Gear
              </span>
              <div className="grid grid-cols-3 gap-1">
                {(['fists', 'pistol', 'rifle'] as WeaponId[]).map((wid) => (
                  <button
                    key={wid}
                    type="button"
                    onClick={() => selectWeapon(wid)}
                    className={`min-h-[30px] rounded-lg text-[10px] font-bold border transition-colors ${
                      weaponId === wid
                        ? 'bg-emerald-500 text-[#04120b] border-emerald-300'
                        : 'bg-black/50 text-slate-300 border-white/15'
                    }`}
                  >
                    {WEAPONS_CATALOG[wid].label.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-bold text-white block">
                Graphics Quality
              </span>
              <div className="grid grid-cols-3 gap-1">
                {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    data-testid={`settings-quality-${q}`}
                    onClick={() => {
                      soundEngine.playClick();
                      setGraphicsQuality(q);
                    }}
                    className={`min-h-[28px] rounded-lg text-[10px] font-bold uppercase border transition-colors ${
                      graphicsQuality === q
                        ? 'bg-emerald-500 text-[#04120b] border-emerald-300'
                        : 'bg-black/50 text-slate-300 border-white/15'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-white block">Weather</span>
                <div className="grid grid-cols-3 gap-1">
                  {(['auto', 'clear', 'rain'] as WeatherMode[]).map((w) => (
                    <button
                      key={w}
                      type="button"
                      data-testid={`settings-weather-${w}`}
                      onClick={() => {
                        soundEngine.playClick();
                        setWeatherMode(w);
                      }}
                      className={`min-h-[26px] rounded text-[9px] font-bold uppercase border ${
                        weatherMode === w
                          ? 'bg-emerald-500 text-[#04120b] border-emerald-300'
                          : 'bg-black/50 text-slate-300 border-white/15'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-white block">Time</span>
                <div className="grid grid-cols-3 gap-1">
                  {(['auto', 'day', 'night'] as TimeOfDayPreset[]).map((tp) => (
                    <button
                      key={tp}
                      type="button"
                      data-testid={`settings-time-${tp}`}
                      onClick={() => {
                        soundEngine.playClick();
                        setTimePreset(tp);
                      }}
                      className={`min-h-[26px] rounded text-[9px] font-bold uppercase border ${
                        timePreset === tp
                          ? 'bg-emerald-500 text-[#04120b] border-emerald-300'
                          : 'bg-black/50 text-slate-300 border-white/15'
                      }`}
                    >
                      {tp}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Multi-Platform Controls: Android Touch, Gamepad, Keyboard & Mouse */}
            <div className="pt-1 border-t border-white/10 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-300">
                  Controls (Android / Gamepad / PC)
                </span>
                <span className="text-[9px] font-semibold text-amber-300">
                  {gamepadName ? 'Gamepad Ready' : pointerLocked ? 'Mouse Locked' : 'Ready'}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1">
                {(
                  [
                    { id: 'auto', label: 'Auto' },
                    { id: 'android', label: 'Android' },
                    { id: 'keyboard_mouse', label: 'PC K+M' },
                    { id: 'gamepad', label: 'Gamepad' },
                  ] as { id: ControlSchemeMode; label: string }[]
                ).map((cm) => (
                  <button
                    key={cm.id}
                    type="button"
                    data-testid={`settings-control-${cm.id}`}
                    onClick={() => {
                      soundEngine.playClick();
                      setControlScheme(cm.id);
                      setShowTouchControls(cm.id === 'auto' || cm.id === 'android');
                    }}
                    className={`min-h-[26px] rounded text-[9px] font-bold border ${
                      controlScheme === cm.id
                        ? 'bg-emerald-500 text-[#04120b] border-emerald-300'
                        : 'bg-black/50 text-slate-300 border-white/15'
                    }`}
                  >
                    {cm.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid="settings-toggle-touch"
                  onClick={() => {
                    soundEngine.playClick();
                    setShowTouchControls((prev) => !prev);
                  }}
                  className="flex-1 min-h-[28px] rounded-lg text-[10px] font-bold border border-emerald-400/35 bg-emerald-950/70 text-white"
                >
                  Touch HUD: {showTouchControls ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  data-testid="settings-mouse-lock"
                  onClick={() => {
                    soundEngine.playClick();
                    const canvas = mountRef.current?.querySelector('canvas');
                    try {
                      if (document.pointerLockElement) {
                        document.exitPointerLock?.();
                      } else if (canvas?.requestPointerLock) {
                        canvas.requestPointerLock();
                        setShowCamSettings(false);
                      }
                    } catch {
                      setToastMsg('Drag mouse on screen to rotate camera, Scroll to zoom.');
                    }
                  }}
                  className="flex-1 min-h-[28px] rounded-lg text-[10px] font-bold border border-amber-400/35 bg-amber-950/60 text-amber-200"
                >
                  {pointerLocked ? 'Unlock Mouse' : 'Mouse Look (M)'}
                </button>
              </div>

              <div className="rounded-lg bg-black/45 border border-white/10 p-2 text-[9px] leading-relaxed text-slate-300 space-y-0.5">
                <div><strong className="text-white">PC K+M:</strong> WASD/Arrows Move · Mouse Drag/Lock Look · Wheel Zoom · E/Enter Use · Space Jump · F/Click Hit · C Crouch · Q Wave · R Run · V Cam · P Phone</div>
                <div><strong className="text-white">Gamepad:</strong> L-Stick/D-Pad Move · R-Stick Look · A Jump · B Crouch · X Use · Y/RT Hit · LB Sprint · RB Cam · Start Pause</div>
                <div><strong className="text-white">Android:</strong> Left Stick + Right Touch Look Drag + Compact Action Buttons</div>
              </div>
            </div>
          </div>
        )}

        {/* Contextual GTA-Style Interaction Menu (shows near Use button when active) */}
        {activeMenuKind && (
          <div className="absolute right-[68px] sm:right-[84px] top-1/2 -translate-y-1/2 z-30 pointer-events-auto">
            <InteractionMenu
              kind={activeMenuKind}
              title={activeMenuTitle || activeMenuKind.toUpperCase()}
              options={getInteractionMenuOptions(activeMenuKind, {
                isSitting: Boolean(isSitting),
                isLyingDown,
                isSwimming,
                tvOn,
                tvChannel,
                gateOpen,
                garageDoorOpen,
                drivingCarId: drivingCarIdRef.current,
                mansionFloor,
                isGaming: actionPose === 'game_pc',
                isRidingTrain,
              })}
              onSelect={handleInteractionSelect}
              onBack={() => {
                soundEngine.playClick();
                setActiveMenuKind(null);
              }}
              onClose={() => {
                soundEngine.playClick();
                setActiveMenuKind(null);
              }}
            />
          </div>
        )}

        {/* RIGHT-MIDDLE: Compact Contextual Use / Action Button */}
        {(showTouchControls || Boolean(nearby.type)) && (
          <div className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-10 pointer-events-auto">
            <button
              type="button"
              data-testid="hud-use-btn"
              onClick={triggerAction}
              disabled={!nearby.type}
              aria-label={nearby.type ? nearby.label : 'Use nearby object'}
              className={`w-[50px] h-[50px] sm:w-[58px] sm:h-[58px] rounded-full flex flex-col items-center justify-center gap-0.5 shadow-xl transition-all touch-none select-none border ${
                nearby.type
                  ? 'bg-[#0b2418]/85 hover:bg-[#113524]/95 border-emerald-300 ring-2 ring-emerald-400/45 text-white active:scale-95'
                  : 'bg-[#091510]/55 border-emerald-400/35 text-white/65'
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-white shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 11V6a2 2 0 0 0-4 0v4" />
                <path d="M14 10V4a2 2 0 0 0-4 0v6" />
                <path d="M10 10.5V6a2 2 0 0 0-4 0v8" />
                <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
              </svg>
              <span className="text-[7px] sm:text-[8px] font-extrabold leading-[1.05] px-1 text-center max-w-[46px] sm:max-w-[54px] truncate">
                {nearby.type ? nearby.label : 'Use'}
              </span>
            </button>
          </div>
        )}

        {/* BOTTOM HUD CONTROLS: Compact Bottom-Left Dark-Green Joystick + Run | Compact Bottom-Right Wave, Crouch, Jump, Punch */}
        {showTouchControls && (
          <div className="absolute inset-x-0 bottom-0 z-10 pointer-events-none flex items-end justify-between gap-2 p-2.5 sm:p-4">
            {/* Bottom-Left: Compact Transparent Dark-Green Circular Joystick + Run Button */}
            <div className="pointer-events-auto flex items-end gap-2 sm:gap-2.5 shrink-0">
              <div
                data-testid="virtual-joystick"
                role="application"
                aria-label="Movement joystick"
                onPointerDown={handleJoystickPointerDown}
                onPointerMove={handleJoystickPointerMove}
                onPointerUp={handleJoystickPointerUp}
                onPointerCancel={handleJoystickPointerUp}
                className="relative w-[72px] h-[72px] sm:w-[86px] sm:h-[86px] rounded-full bg-emerald-950/45 border-2 border-emerald-400/55 shadow-2xl flex items-center justify-center touch-none select-none shrink-0"
              >
                <div
                  aria-hidden="true"
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-emerald-300/35 pointer-events-none"
                />
                <div
                  ref={landscapeKnobRef}
                  data-knob="true"
                  aria-hidden="true"
                  className="absolute w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-500/75 border-2 border-white/85 shadow-lg pointer-events-none transition-transform duration-75 ease-out"
                />
              </div>

              <button
                type="button"
                data-testid="hud-run-btn"
                onClick={toggleRun}
                aria-label={isRunning ? 'Stop Running' : 'Run'}
                aria-pressed={isRunning}
                className={`w-9 h-9 sm:w-10 sm:h-10 mb-0.5 rounded-full flex flex-col items-center justify-center shadow-lg transition-all touch-none select-none border ${
                  isRunning
                    ? 'bg-emerald-600/80 border-emerald-200 ring-2 ring-emerald-400/50 text-white'
                    : 'bg-[#091510]/65 hover:bg-[#0f241b]/85 border-emerald-400/55 text-white'
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="15" cy="4.5" r="1.8" fill="currentColor" stroke="none" />
                  <path d="M9 9.5l3.2-1.5 2.8 2 3-1" />
                  <path d="M12.2 8l-2 5.5 3.8 2.5-.8 4.5" />
                  <path d="M10.2 13.5L6.5 18" />
                </svg>
                <span className="text-[7px] font-bold leading-none mt-0.5">Run</span>
              </button>
            </div>

            {/* Bottom-Right: Compact Wave, Crouch, Jump & Punch Circular Buttons */}
            <div className="pointer-events-auto flex items-end gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                data-testid="hud-wave-btn"
                onClick={triggerWave}
                aria-label="Wave"
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex-col ${hudCircleBtnClass}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v4" />
                  <path d="M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v6" />
                  <path d="M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8" />
                  <path d="M6 12v-1a2 2 0 0 0-2-2 2 2 0 0 0-2 2v3a8 8 0 0 0 8 8h2a8 8 0 0 0 8-8V9a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2" />
                </svg>
                <span className="text-[6.5px] sm:text-[7px] font-bold leading-none mt-0.5">Wave</span>
              </button>

              <button
                type="button"
                data-testid="hud-crouch-btn"
                onClick={toggleCrouch}
                aria-label={isCrouching ? 'Stand Up' : 'Crouch'}
                aria-pressed={isCrouching}
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex flex-col items-center justify-center shadow-xl transition-all touch-none select-none border ${
                  isCrouching
                    ? 'bg-emerald-600/80 border-emerald-200 ring-2 ring-emerald-400/50 text-white'
                    : 'bg-[#091510]/65 hover:bg-[#0f241b]/85 border-emerald-400/55 text-white'
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="6.5" r="1.8" fill="currentColor" stroke="none" />
                  <path d="M12 9.5v4l3.2 2.2v3.3" />
                  <path d="M12 13.5l-3.2 2.2v3.3" />
                  <path d="M8.5 11.5h7" />
                </svg>
                <span className="text-[6.5px] sm:text-[7px] font-bold leading-none mt-0.5">Crouch</span>
              </button>

              <button
                type="button"
                data-testid="hud-jump-btn"
                onClick={triggerJump}
                aria-label="Jump"
                className={`w-9 h-9 sm:w-11 sm:h-11 mb-1 rounded-full flex-col ${hudCircleBtnClass}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 4l-4 4h2.5v5h3V8H16l-4-4z" fill="currentColor" stroke="none" />
                  <path d="M6 19.5c2.5-1.5 9.5-1.5 12 0" />
                </svg>
                <span className="text-[7px] sm:text-[7.5px] font-bold leading-none">Jump</span>
              </button>

              <button
                type="button"
                data-testid="hud-punch-btn"
                onClick={triggerPunch}
                aria-label={zone === 'city' && weaponId !== 'fists' ? 'Attack / Fire' : 'Punch'}
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex-col ${hudCircleBtnClass}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 sm:w-5 sm:h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8.5 11V7.5a1.5 1.5 0 0 1 3 0V11" />
                  <path d="M11.5 10.5V6.8a1.5 1.5 0 0 1 3 0v3.7" />
                  <path d="M14.5 10.8V7.8a1.5 1.5 0 0 1 3 0v4.2" />
                  <path d="M6 11a1.5 1.5 0 0 1 2.5 0v2.5H17a2 2 0 0 1 2 2v1.5a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V11z" />
                </svg>
                <span className="text-[7px] sm:text-[8px] font-bold leading-none">Punch</span>
              </button>
            </div>
          </div>
        )}

        {/* Sleek Vehicle Driving HUD Bar: Speed, Horn, Headlights, Desi FM Radio, Exit */}
        {drivingVehicleName && zone === 'city' && (
          <div
            data-testid="driving-hud"
            className="absolute bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-auto flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 rounded-full bg-[#091510]/85 border border-emerald-400/50 shadow-2xl text-white"
          >
            <div className="px-2 border-r border-white/15 flex items-center gap-1.5">
              <span className="text-[10px] sm:text-xs font-extrabold text-amber-300 max-w-[92px] sm:max-w-[140px] truncate">
                {drivingVehicleName}
              </span>
              <span className="text-[10px] sm:text-xs font-mono font-bold tabular-nums text-emerald-300">
                {drivingSpeedKmh} km/h
              </span>
            </div>

            <button
              type="button"
              data-testid="hud-horn-btn"
              onClick={triggerVehicleHorn}
              title="Horn (H)"
              className="min-h-[30px] px-2.5 rounded-full bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-[10px] font-bold text-amber-200 flex items-center gap-1 active:scale-95"
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Horn (H)</span>
            </button>

            <button
              type="button"
              data-testid="hud-lights-btn"
              onClick={toggleHeadlights}
              aria-pressed={headlightsOn}
              title="Headlights (L)"
              className={`min-h-[30px] px-2.5 rounded-full border text-[10px] font-bold flex items-center gap-1 active:scale-95 ${
                headlightsOn
                  ? 'bg-amber-400 text-[#0b1014] border-amber-200'
                  : 'bg-white/8 hover:bg-white/15 border-white/20 text-slate-200'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{headlightsOn ? 'Lights ON' : 'Lights'}</span>
            </button>

            <button
              type="button"
              data-testid="hud-radio-btn"
              onClick={cycleVehicleRadio}
              title="Desi FM Radio (N)"
              className={`min-h-[30px] px-2.5 rounded-full border text-[10px] font-bold flex items-center gap-1 active:scale-95 ${
                radioStation !== 'off'
                  ? 'bg-emerald-500 text-[#04120b] border-emerald-200'
                  : 'bg-white/8 hover:bg-white/15 border-white/20 text-slate-200'
              }`}
            >
              <Radio className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="max-w-[78px] sm:max-w-[110px] truncate">
                {DESI_RADIO_STATIONS.find((s) => s.id === radioStation)?.hindiLabel ?? 'रेडियो'}
              </span>
            </button>

            <button
              type="button"
              data-testid="hud-exit-car-btn"
              onClick={triggerAction}
              className="min-h-[30px] px-2.5 rounded-full bg-rose-500/25 hover:bg-rose-500/40 border border-rose-400/50 text-[10px] font-bold text-rose-200 active:scale-95"
            >
              उतरें (E)
            </button>
          </div>
        )}
      </div>

      {/* Real Talk Dialogue */}
      {activeDialogue && (
        <DialogueBox
          node={activeDialogue}
          spouseName={partnerState.spouseName}
          memoryNote={resolveNpcMemoryNote(activeDialogue.id, npcMemory)}
          onSelectChoice={handleDialogueChoice}
          onClose={() => setDialogueId(null)}
        />
      )}

      {/* Living Room New Year TV */}
      {isTvOpen && <NewYearTvModal onClose={() => setIsTvOpen(false)} />}

      {/* In-Game Smartphone */}
      {isPhoneOpen && (
        <PhoneModal
          save={save}
          onOrderCar={handlePhoneOrderCar}
          onBookCab={handlePhoneBookCab}
          onBuyAmazon={handlePhoneBuyAmazon}
          onSelectOutfit={onSelectOutfit}
          onToggleMute={onToggleMute}
          onClose={() => setIsPhoneOpen(false)}
        />
      )}

      {/* Anand Vihar Terminal Ticket Counter Modal */}
      {ticketCounterOpen && onPurchaseTrainTicket && (
        <TicketCounterModal
          coins={save.coins}
          activeTicket={save.activeTrainTicket}
          onBuyTicket={onPurchaseTrainTicket}
          onBoardTrain={() => {
            setTicketCounterOpen(false);
            setTrainJourneyOpen(true);
          }}
          onClose={() => setTicketCounterOpen(false)}
        />
      )}

      {/* Village Shop Modal (Tea Stall, Kirana, Sweets, Dhaba) */}
      {activeVillageShop && onPurchaseShopItem && (
        <VillageShopModal
          shop={activeVillageShop}
          coins={save.coins}
          inventory={save.inventoryItems ?? {}}
          onBuyItem={(shopId, itemId) => {
            const res = onPurchaseShopItem(shopId, itemId);
            if (res.status === 'purchased' && res.item) {
              performEatMeal(
                res.item.hindiName,
                res.item.hungerGain,
                res.item.hpGain,
                res.item.hungerGain >= 40 ? 'eat' : 'drink',
                3.6
              );
            }
            return res;
          }}
          onClose={() => setActiveVillageShop(null)}
        />
      )}

      {/* Anand Vihar -> Saharsa Junction Interactive Train Journey */}
      {trainJourneyOpen && (
        <TrainJourneyOverlay
          ticket={save.activeTrainTicket ?? null}
          onArriveSaharsa={() => {
            setTrainJourneyOpen(false);
            onConsumeTrainTicket?.();
            activeInteriorRef.current = null;
            drivingCarIdRef.current = null;
            resetDrivingControls();
            isRidingTrainRef.current = false;
            setIsRidingTrain(false);
            setInteriorName('');
            setRenderedInterior('');
            zoneRef.current = 'city';
            setZone('city');
            playerRef.current = { x: 3395, y: 2150, angle: Math.PI, speed: 0 };
            camYawRef.current = -Math.PI / 2;
            camPitchRef.current = 0.16;
            snapCameraRef.current = true;
            setToastMsg('सहरसा जंक्शन पहुँच गए! बाहर ऑटो-रिक्शा और बस तैयार हैं।');
          }}
          onClose={() => setTrainJourneyOpen(false)}
        />
      )}

      {/* Playable F3 Gaming Room Mini-Games (Desi Highway Racer & Neon Target Blaster) */}
      {miniGameOpen && (
        <GamingMiniGameModal
          initialGame={miniGameOpen}
          onEarnCoins={(amount, sourceLabel) => {
            onAddCoinsRef.current(amount);
            setToastMsg(`🎮 ${sourceLabel}: +${amount} Coins जीते!`);
          }}
          onClose={() => {
            setMiniGameOpen(null);
            soundEngine.playClick();
          }}
        />
      )}

      {/* Menu / Pause Modal -> Return to Home Screen */}
      {paused && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-title"
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 pointer-events-auto"
        >
          <div className="w-full max-w-sm rounded-3xl bg-[#14181F] border border-emerald-400/35 p-6 text-center space-y-5 shadow-2xl">
            <div>
              <p className="text-xs font-semibold text-emerald-400">Shoaib Theft Simulator 3D</p>
              <h2
                id="pause-title"
                className="mt-1 font-display text-4xl font-extrabold text-white"
              >
                Game Menu
              </h2>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => onSetPaused(false)}
                className="w-full min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#04120b] font-bold text-sm flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Resume Game</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSetPaused(false);
                  onBackToLobby();
                }}
                className="w-full min-h-[48px] rounded-xl bg-white/8 hover:bg-white/12 border border-white/15 text-white font-semibold text-sm flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span>Home Screen</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
