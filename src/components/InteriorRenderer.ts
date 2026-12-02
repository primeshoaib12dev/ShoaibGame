import * as THREE from 'three';
import {
  getInteriorBounds,
  getInteriorDoorPos,
  INTERIOR_SERVICE_POS,
  InteriorTheme,
} from '../game/worldLogic';
import {
  createCheckeredDinerTexture,
  createLuxuryMarbleTexture,
  createViceSignTexture,
} from '../game/threeTextures';
import {
  createChandelierModel,
  createCushionedBanquetChairModel,
  createFestiveWeddingDecorModel,
  createIndianWeddingCharacterModel,
  createIndianWeddingFoodProp,
  createWeddingMaidanTentModel,
  HumanoidRig,
} from '../game/threeModels';
import {
  createShaadiDjSetupModel,
  createWeddingPhotographerRig,
} from '../game/villageModels';

const INTERIOR_SCALE = 0.03; // 680x480 -> 20.4m x 14.4m; shaadi 1180x840 -> 35.4m x 25.2m (3x area!)

export interface ShaadiInteriorActors {
  israelRig: HumanoidRig;
  dilkashRig: HumanoidRig;
  golgappeWala: HumanoidRig;
  taslimRig: HumanoidRig;
  alinaRig: HumanoidRig;
  guestRigs: HumanoidRig[];
  djTileMats?: THREE.MeshStandardMaterial[];
  photographerRig?: HumanoidRig;
  photoFlashLight?: THREE.PointLight;
}

export interface BuiltInterior {
  group: THREE.Group;
  shaadiActors?: ShaadiInteriorActors;
  dispose: () => void;
}

export function buildCityBuildingInterior(
  theme: InteriorTheme,
  buildingName: string,
  maxAniso: number,
  woodTex: THREE.Texture
): BuiltInterior {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const bounds = getInteriorBounds(theme);
  const doorPos = getInteriorDoorPos(theme);
  const iw = bounds.w * INTERIOR_SCALE;
  const ih = bounds.h * INTERIOR_SCALE;
  const wallH = theme === 'shaadi' ? 4.8 : 3.8;

  const palette: Record<
    InteriorTheme,
    { wall: number; neon: string; floorKind: 'checker' | 'marble' | 'wood' | 'slate'; accent: number }
  > = {
    diner: { wall: 0x3b1c2e, neon: '#FF4D94', floorKind: 'checker', accent: 0xef4444 },
    club: { wall: 0x161233, neon: '#38BDF8', floorKind: 'slate', accent: 0xec4899 },
    tower: { wall: 0x182130, neon: '#F5A623', floorKind: 'marble', accent: 0xf59e0b },
    garage: { wall: 0x1f242c, neon: '#F5A623', floorKind: 'slate', accent: 0xf59e0b },
    hotel: { wall: 0x2c1f35, neon: '#FF4D94', floorKind: 'marble', accent: 0x10b981 },
    mall: { wall: 0x242838, neon: '#38BDF8', floorKind: 'marble', accent: 0xa855f7 },
    police: { wall: 0x172554, neon: '#38BDF8', floorKind: 'slate', accent: 0x2563eb },
    hospital: { wall: 0xdbeafe, neon: '#EF4444', floorKind: 'marble', accent: 0xef4444 },
    fire: { wall: 0x450a0a, neon: '#F97316', floorKind: 'slate', accent: 0xf97316 },
    airport: { wall: 0x1e293b, neon: '#38BDF8', floorKind: 'marble', accent: 0x0ea5e9 },
    fuel: { wall: 0x14532d, neon: '#10B981', floorKind: 'checker', accent: 0x10b981 },
    cafe: { wall: 0x3f2318, neon: '#FBBF24', floorKind: 'wood', accent: 0xf59e0b },
    kfc: { wall: 0x450a0a, neon: '#FFFFFF', floorKind: 'checker', accent: 0xdc2626 },
    mcdonalds: { wall: 0x7f1d1d, neon: '#FACC15', floorKind: 'checker', accent: 0xfacc15 },
    restaurant: { wall: 0x2d1520, neon: '#F5A623', floorKind: 'marble', accent: 0xd97706 },
    shaadi: { wall: 0x5c1125, neon: '#FACC15', floorKind: 'marble', accent: 0xf97316 },
  };

  const cfg = palette[theme];
  let floorTex: THREE.Texture | null = null;
  let floorMat: THREE.MeshStandardMaterial;

  if (cfg.floorKind === 'checker') {
    floorTex = createCheckeredDinerTexture(maxAniso);
    disposables.push(floorTex);
    floorMat = new THREE.MeshStandardMaterial({ map: floorTex, color: 0xffffff, roughness: 0.45 });
  } else if (cfg.floorKind === 'marble') {
    floorTex = createLuxuryMarbleTexture(maxAniso);
    disposables.push(floorTex);
    floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      color: theme === 'shaadi' ? 0xfef3c7 : 0xffffff,
      roughness: 0.25,
      metalness: 0.08,
    });
  } else if (cfg.floorKind === 'wood') {
    floorMat = new THREE.MeshStandardMaterial({ map: woodTex, color: 0xffffff, roughness: 0.65 });
  } else {
    floorMat = new THREE.MeshStandardMaterial({ color: 0x252b36, roughness: 0.62, metalness: 0.18 });
  }
  disposables.push(floorMat);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(iw, ih), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(iw / 2, 0, ih / 2);
  floor.receiveShadow = true;
  group.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ color: cfg.wall, roughness: 0.72 });
  const neonMat = new THREE.MeshBasicMaterial({ color: cfg.neon });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5a623, roughness: 0.25, metalness: 0.85 });
  const accentMat = new THREE.MeshStandardMaterial({ color: cfg.accent, roughness: 0.45 });
  disposables.push(wallMat, neonMat, goldMat, accentMat);

  // Back, Left, Right walls
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(iw, wallH, 0.3), wallMat);
  backWall.position.set(iw / 2, wallH / 2, 0);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, wallH, ih), wallMat);
  leftWall.position.set(0, wallH / 2, ih / 2);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, wallH, ih), wallMat);
  rightWall.position.set(iw, wallH / 2, ih / 2);
  group.add(backWall, leftWall, rightWall);

  // Front wall split by Exit Doorway
  const dx = doorPos.x * INTERIOR_SCALE;
  const frontL = new THREE.Mesh(new THREE.BoxGeometry(dx - 1.6, wallH, 0.3), wallMat);
  frontL.position.set((dx - 1.6) / 2, wallH / 2, ih);
  const frontR = new THREE.Mesh(new THREE.BoxGeometry(iw - (dx + 1.6), wallH, 0.3), wallMat);
  frontR.position.set(dx + 1.6 + (iw - (dx + 1.6)) / 2, wallH / 2, ih);
  group.add(frontL, frontR);

  // Neon ceiling cornice
  const backNeon = new THREE.Mesh(new THREE.BoxGeometry(iw - 0.6, 0.14, 0.14), neonMat);
  backNeon.position.set(iw / 2, wallH - 0.25, 0.2);
  group.add(backNeon);

  // Building Header Banner on Back Wall (higher on shaadi back wall above stage canopy)
  const signTex = createViceSignTexture(buildingName.toUpperCase(), '#0B0D10', cfg.neon);
  const signMat = new THREE.MeshBasicMaterial({ map: signTex });
  disposables.push(signTex, signMat);
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(theme === 'shaadi' ? 9.5 : 5.6, theme === 'shaadi' ? 1.55 : 1.35),
    signMat
  );
  banner.position.set(iw / 2, theme === 'shaadi' ? 4.0 : 3.05, 0.22);
  group.add(banner);

  // Exit Sign & Glowing Floor Ring at Door
  const exitTex = createViceSignTexture('EXIT TO VICE CITY', '#14181F', '#F5A623');
  const exitMat = new THREE.MeshBasicMaterial({ map: exitTex, side: THREE.DoubleSide });
  disposables.push(exitTex, exitMat);
  const exitSign = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.7), exitMat);
  exitSign.position.set(dx, 2.95, ih - 0.22);
  group.add(exitSign);

  const doorPad = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.15, 24), neonMat);
  doorPad.rotation.x = -Math.PI / 2;
  doorPad.position.set(dx, 0.03, doorPos.y * INTERIOR_SCALE);
  group.add(doorPad);

  let shaadiActors: ShaadiInteriorActors | undefined;

  if (theme === 'shaadi') {
    const crimsonCarpetMat = new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.78 });
    const stallWoodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 });
    const creamClothMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.65 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
    const curryMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.4 });
    const riceMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.55 });
    disposables.push(crimsonCarpetMat, stallWoodMat, creamClothMat, steelMat, curryMat, riceMat);

    // Grand Royal Red Aisle Carpet down entire 3x Samudhyi Bhawan hall & Maidan
    const aisle = new THREE.Mesh(new THREE.PlaneGeometry(4.2, ih - 2.6), crimsonCarpetMat);
    aisle.rotation.x = -Math.PI / 2;
    aisle.position.set(iw / 2, 0.026, ih / 2 + 0.4);
    group.add(aisle);

    // Overhead Marigold Wedding Garlands & Fairy Bulbs spanning the wide back wall
    const overheadDecor = createFestiveWeddingDecorModel(24, 1.0, 4.1);
    overheadDecor.position.set(iw / 2, 0.15, 2.2);
    group.add(overheadDecor);

    // 1. Royal Dulha Taslim & Dulhan Alina Mandap Stage (590, 91 -> x=17.7, z=2.73)
    const stageX = 590 * INTERIOR_SCALE;
    const stageZ = 91 * INTERIOR_SCALE;
    const stageBase = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.44, 2.7), crimsonCarpetMat);
    stageBase.position.set(stageX, 0.22, stageZ);
    const stageTrim = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.09, 2.84), goldMat);
    stageTrim.position.set(stageX, 0.42, stageZ);
    const coupleSofa = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.6, 1.15), goldMat);
    coupleSofa.position.set(stageX, 0.74, stageZ - 0.2);
    const coupleBack = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.35, 0.3), crimsonCarpetMat);
    coupleBack.position.set(stageX, 1.32, stageZ - 0.72);
    group.add(stageBase, stageTrim, coupleSofa, coupleBack);

    // Royal 4-Pillar Gold Mandap Stage Canopy & Warm Chandeliers
    const mandapLight = new THREE.PointLight(0xfde68a, 3.2, 24);
    mandapLight.position.set(stageX, 3.85, stageZ + 0.8);
    group.add(mandapLight);

    for (const cz of [ih * 0.28, ih * 0.65]) {
      const ch = createChandelierModel();
      ch.position.set(iw / 2, 4.1, cz);
      group.add(ch);
    }

    for (const px of [stageX - 3.6, stageX + 3.6]) {
      for (const pz of [stageZ - 1.1, stageZ + 1.1]) {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 3.35, 10), goldMat);
        pillar.position.set(px, 2.1, pz);
        group.add(pillar);
      }
    }
    const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(7.7, 0.16, 2.65), crimsonCarpetMat);
    canopyRoof.position.set(stageX, 3.76, stageZ);
    const canopyTrim = new THREE.Mesh(new THREE.BoxGeometry(7.88, 0.12, 2.78), goldMat);
    canopyTrim.position.set(stageX, 3.68, stageZ);
    group.add(canopyRoof, canopyTrim);

    const coupleSignTex = createViceSignTexture('TASLIM (DULHA) ♥ ALINA (DULHAN)', '#7f1d1d', '#FACC15');
    const coupleSignMat = new THREE.MeshBasicMaterial({ map: coupleSignTex });
    disposables.push(coupleSignTex, coupleSignMat);
    const coupleSign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 0.85), coupleSignMat);
    coupleSign.position.set(stageX, 2.75, stageZ - 0.95);
    group.add(coupleSign);

    const taslimRig = createIndianWeddingCharacterModel({ role: 'dulha', seated: true });
    taslimRig.group.position.set(stageX - 0.72, 0.56, stageZ - 0.05);
    const alinaRig = createIndianWeddingCharacterModel({ role: 'dulhan', seated: true });
    alinaRig.group.position.set(stageX + 0.72, 0.56, stageZ - 0.05);
    group.add(taslimRig.group, alinaRig.group);

    // 2. Golgappe Stall (North-West: 165, 116) + Golgappe Wala
    const ggX = 165 * INTERIOR_SCALE;
    const ggZ = 116 * INTERIOR_SCALE;
    const ggCounter = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.98, 1.6), stallWoodMat);
    ggCounter.position.set(ggX, 0.49, ggZ);
    const ggTop = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.1, 1.72), goldMat);
    ggTop.position.set(ggX, 1.0, ggZ);
    const golgappeProp = createIndianWeddingFoodProp('golgappe');
    golgappeProp.position.set(ggX, 1.06, ggZ);
    group.add(ggCounter, ggTop, golgappeProp);

    const ggTex = createViceSignTexture('GOLGAPPE STALL · TEEKHA PAANI', '#7c2d12', '#FACC15');
    const ggMat = new THREE.MeshBasicMaterial({ map: ggTex });
    disposables.push(ggTex, ggMat);
    const ggSign = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 0.75), ggMat);
    ggSign.position.set(ggX, 2.55, ggZ - 0.65);
    group.add(ggSign);

    const golgappeWala = createIndianWeddingCharacterModel({ role: 'golgappe' });
    golgappeWala.group.position.set(ggX, 0, ggZ - 1.15);
    group.add(golgappeWala.group);

    // 3. Chowmein & Burger Stall (North-East: 1015, 116)
    const ffX = 1015 * INTERIOR_SCALE;
    const ffZ = 116 * INTERIOR_SCALE;
    const ffCounter = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.98, 1.6), stallWoodMat);
    ffCounter.position.set(ffX, 0.49, ffZ);
    const ffTop = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.1, 1.72), goldMat);
    ffTop.position.set(ffX, 1.0, ffZ);
    const fastFoodProp = createIndianWeddingFoodProp('chowmein_burger');
    fastFoodProp.position.set(ffX, 1.06, ffZ);
    group.add(ffCounter, ffTop, fastFoodProp);

    const ffTex = createViceSignTexture('CHOWMEIN & BURGER COUNTER', '#991b1b', '#FEF08A');
    const ffMat = new THREE.MeshBasicMaterial({ map: ffTex });
    disposables.push(ffTex, ffMat);
    const ffSign = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 0.75), ffMat);
    ffSign.position.set(ffX, 2.55, ffZ - 0.65);
    group.add(ffSign);

    // 4. Main Indian Feast Buffet (590, 274) with LOW apron sign so Stage behind it is 100% clear!
    const bfX = 590 * INTERIOR_SCALE;
    const bfZ = 274 * INTERIOR_SCALE;
    const bfTable = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.92, 1.5), creamClothMat);
    bfTable.position.set(bfX, 0.46, bfZ);
    const bfSkirt = new THREE.Mesh(new THREE.BoxGeometry(8.62, 0.18, 1.58), goldMat);
    bfSkirt.position.set(bfX, 0.85, bfZ);
    group.add(bfTable, bfSkirt);

    const dishFillHexes = [0xfacc15, 0xd97706, 0xfef08a, 0xdc2626, 0x16a34a];
    for (let i = 0; i < 5; i++) {
      const dxPos = bfX - 3.1 + i * 1.55;
      const handiProp = createIndianWeddingFoodProp('handi', dishFillHexes[i]);
      handiProp.position.set(dxPos, 0.93, bfZ);
      group.add(handiProp);
    }

    const buffetTex = createViceSignTexture(
      'CHICKEN BIRYANI · KORMA · PULAV · PAV BHAJI · MATAR PANEER',
      '#7f1d1d',
      '#FACC15'
    );
    const buffetMat = new THREE.MeshBasicMaterial({ map: buffetTex, side: THREE.DoubleSide });
    disposables.push(buffetTex, buffetMat);
    // Placed right on the front apron of the buffet table so Taslim & Alina stage is never obscured!
    const buffetSign = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 0.56), buffetMat);
    buffetSign.position.set(bfX, 0.5, bfZ + 0.78);
    group.add(buffetSign);

    // 5. Decorated Maidan Tent / Shamiana Lawn Courtyard in the Front Half (z ~ 18.8m)
    const maidanTent = createWeddingMaidanTentModel(26.5, 9.6, { skipTables: true });
    maidanTent.position.set(iw / 2, 0, 625 * INTERIOR_SCALE);
    group.add(maidanTent);

    const tentBannerTex = createViceSignTexture('SHAADI MAIDAN TENT · SHAMIANA DAWAT LAWN', '#991b1b', '#FEF08A');
    const tentBannerMat = new THREE.MeshBasicMaterial({ map: tentBannerTex, side: THREE.DoubleSide });
    disposables.push(tentBannerTex, tentBannerMat);
    const tentBanner = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 0.58), tentBannerMat);
    tentBanner.position.set(iw / 2, 4.12, 480 * INTERIOR_SCALE);
    group.add(tentBanner);

    // 6. Four Banquet Dining Tables (2 in Palace Hall + 2 under Maidan Tent) + Seated Indian-Attire Guests
    const guestRigs: HumanoidRig[] = [];
    const guestSpecs: {
      tableX: number;
      tableZ: number;
      renderTable: boolean;
      seats: { dx: number; dz: number; rotY: number; role: 'guest_m' | 'guest_f'; j: string; p: string }[];
    }[] = [
      {
        tableX: 255 * INTERIOR_SCALE,
        tableZ: 442 * INTERIOR_SCALE,
        renderTable: true,
        seats: [
          { dx: -1.35, dz: -1.15, rotY: 0, role: 'guest_m', j: '#0284c7', p: '#fef3c7' }, // Huraira
          { dx: 1.15, dz: -1.15, rotY: 0, role: 'guest_f', j: '#ec4899', p: '#be185d' }, // Sabbo
          { dx: -1.15, dz: 1.15, rotY: Math.PI, role: 'guest_f', j: '#a855f7', p: '#6b21a8' },
          { dx: 1.15, dz: 1.15, rotY: Math.PI, role: 'guest_m', j: '#10b981', p: '#f8fafc' },
        ],
      },
      {
        tableX: 925 * INTERIOR_SCALE,
        tableZ: 442 * INTERIOR_SCALE,
        renderTable: true,
        seats: [
          { dx: -1.15, dz: -1.15, rotY: 0, role: 'guest_m', j: '#f59e0b', p: '#fffbeb' },
          { dx: 1.15, dz: -1.15, rotY: 0, role: 'guest_f', j: '#e11d48', p: '#9f1239' },
          { dx: -1.15, dz: 1.15, rotY: Math.PI, role: 'guest_f', j: '#14b8a6', p: '#0f766e' },
          { dx: 1.15, dz: 1.15, rotY: Math.PI, role: 'guest_m', j: '#6366f1', p: '#fef3c7' },
        ],
      },
      {
        tableX: 285 * INTERIOR_SCALE,
        tableZ: 646 * INTERIOR_SCALE,
        renderTable: true,
        seats: [
          { dx: -1.15, dz: -1.15, rotY: 0, role: 'guest_m', j: '#ea580c', p: '#fffbeb' },
          { dx: 1.15, dz: -1.15, rotY: 0, role: 'guest_f', j: '#db2777', p: '#831843' },
          { dx: -1.15, dz: 1.15, rotY: Math.PI, role: 'guest_m', j: '#0ea5e9', p: '#f8fafc' },
        ],
      },
      {
        tableX: 895 * INTERIOR_SCALE,
        tableZ: 646 * INTERIOR_SCALE,
        renderTable: true,
        seats: [
          { dx: -1.15, dz: -1.15, rotY: 0, role: 'guest_f', j: '#9333ea', p: '#fef3c7' },
          { dx: 1.15, dz: -1.15, rotY: 0, role: 'guest_m', j: '#16a34a', p: '#fffbeb' },
          { dx: 1.15, dz: 1.15, rotY: Math.PI, role: 'guest_f', j: '#e11d48', p: '#881337' },
        ],
      },
    ];

    for (const grp of guestSpecs) {
      if (grp.renderTable) {
        const tbl = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.78, 2.0), creamClothMat);
        tbl.position.set(grp.tableX, 0.39, grp.tableZ);
        const tblTrim = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.1, 2.08), goldMat);
        tblTrim.position.set(grp.tableX, 0.76, grp.tableZ);
        const tblRunner = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.02, 0.44), crimsonCarpetMat);
        tblRunner.position.set(grp.tableX, 0.81, grp.tableZ);
        const floralCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.15, 0.28, 10), goldMat);
        floralCenter.position.set(grp.tableX, 0.94, grp.tableZ);
        group.add(tbl, tblTrim, tblRunner, floralCenter);

        for (const px of [-1.35, 0, 1.35]) {
          for (const pz of [-0.52, 0.52]) {
            const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.04, 16), goldMat);
            plate.position.set(grp.tableX + px, 0.83, grp.tableZ + pz);
            const meal = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), px === 0 ? curryMat : riceMat);
            meal.scale.y = 0.45;
            meal.position.set(grp.tableX + px - 0.04, 0.87, grp.tableZ + pz);
            const katori = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.05, 8), steelMat);
            katori.position.set(grp.tableX + px + 0.12, 0.86, grp.tableZ + pz);
            group.add(plate, meal, katori);
          }
        }
      }

      for (const s of grp.seats) {
        const bChair = createCushionedBanquetChairModel(0x9f1239);
        bChair.position.set(grp.tableX + s.dx, 0, grp.tableZ + s.dz);
        bChair.rotation.y = s.rotY;
        group.add(bChair);

        const gRig = createIndianWeddingCharacterModel({
          role: s.role,
          jacketColor: s.j,
          pantsColor: s.p,
          seated: true,
        });
        gRig.group.position.set(grp.tableX + s.dx, 0.22, grp.tableZ + s.dz);
        gRig.group.rotation.y = s.rotY;
        guestRigs.push(gRig);
        group.add(gRig.group);
      }
    }

    // 7. Waiter Israel & Shaadi Cleaner Dilkash
    const israelRig = createIndianWeddingCharacterModel({ role: 'waiter' });
    israelRig.group.position.set(430 * INTERIOR_SCALE, 0, 455 * INTERIOR_SCALE);
    group.add(israelRig.group);

    const dilkashRig = createIndianWeddingCharacterModel({ role: 'cleaner' });
    dilkashRig.group.position.set(755 * INTERIOR_SCALE, 0, 595 * INTERIOR_SCALE);
    group.add(dilkashRig.group);

    const dustbin = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.62, 12), accentMat);
    dustbin.position.set(iw - 1.8, 0.31, ih - 2.4);
    group.add(dustbin);

    // 8. DJ System, LED Dance Floor & Dancing Baraatis + Wedding Photographer
    const djSetup = createShaadiDjSetupModel();
    djSetup.group.position.set(590 * INTERIOR_SCALE, 0, 505 * INTERIOR_SCALE);
    group.add(djSetup.group);

    const photoSetup = createWeddingPhotographerRig();
    photoSetup.group.position.set(455 * INTERIOR_SCALE, 0, 215 * INTERIOR_SCALE);
    photoSetup.group.rotation.y = Math.PI - 0.35;
    group.add(photoSetup.group);

    shaadiActors = {
      israelRig,
      dilkashRig,
      golgappeWala,
      taslimRig,
      alinaRig,
      guestRigs,
      djTileMats: djSetup.tileMats,
      photographerRig: photoSetup.rig,
      photoFlashLight: photoSetup.flashLight,
    };

    return {
      group,
      shaadiActors,
      dispose: () => {
        for (const d of disposables) {
          d.dispose();
        }
      },
    };
  }

  // Interactive Service Pad & Counter at INTERIOR_SERVICE_POS (all other buildings)
  const sx = INTERIOR_SERVICE_POS.x * INTERIOR_SCALE;
  const sz = INTERIOR_SERVICE_POS.y * INTERIOR_SCALE;

  const serviceRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.15, 24), new THREE.MeshBasicMaterial({ color: 0xf5a623 }));
  serviceRing.rotation.x = -Math.PI / 2;
  serviceRing.position.set(sx, 0.03, sz);
  group.add(serviceRing);

  // Counter behind service pad
  const counter = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.05, 1.1), wallMat);
  counter.position.set(sx, 0.525, sz - 1.55);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.1, 1.25), goldMat);
  counterTop.position.set(sx, 1.08, sz - 1.55);
  group.add(counter, counterTop);

  // Theme-specific 3D Props aligned with getInteriorObstacles()
  if (
    theme === 'diner' ||
    theme === 'kfc' ||
    theme === 'mcdonalds' ||
    theme === 'restaurant'
  ) {
    for (const bx of [3.78, 16.62]) {
      for (const bz of [4.56, 9.06]) {
        const table = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.78, 1.3), goldMat);
        table.position.set(bx, 0.39, bz);
        const booth = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.95, 0.7), accentMat);
        booth.position.set(bx, 0.48, bz - 0.85);
        group.add(table, booth);
      }
    }
    if (theme === 'kfc' || theme === 'mcdonalds') {
      // Glowing menu board behind counter
      const boardTex = createViceSignTexture(
        theme === 'kfc' ? 'KFC BUCKET MENU · HOT & CRISPY' : "McDONALD'S BURGERS & FRIES",
        theme === 'kfc' ? '#991b1b' : '#b91c1c',
        theme === 'kfc' ? '#FFFFFF' : '#FACC15'
      );
      const boardMat = new THREE.MeshBasicMaterial({ map: boardTex });
      disposables.push(boardTex, boardMat);
      const menuBoard = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 1.0), boardMat);
      menuBoard.position.set(sx, 2.05, 0.25);
      group.add(menuBoard);
    }
  } else if (theme === 'club') {
    const danceFloor = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 4.4), neonMat);
    danceFloor.rotation.x = -Math.PI / 2;
    danceFloor.position.set(iw / 2, 0.02, ih * 0.58);
    group.add(danceFloor);
    for (const px of [3.6, iw - 3.6]) {
      const speaker = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.4, 1.0), wallMat);
      speaker.position.set(px, 1.2, 1.6);
      group.add(speaker);
    }
  } else if (theme === 'garage') {
    for (const lx of [3.8, iw - 3.8]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.0, 0.35), accentMat);
      post.position.set(lx, 1.5, 6.2);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 4.2), accentMat);
      hood.position.set(lx, 1.15, 6.2);
      group.add(post, hood);
    }
  } else if (theme === 'police') {
    for (const cx of [3.6, iw - 3.6]) {
      const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.85, 1.4), accentMat);
      desk.position.set(cx, 0.425, 6.2);
      const bars = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.0, 0.14), goldMat);
      bars.position.set(cx, 1.5, 9.8);
      group.add(desk, bars);
    }
  } else if (theme === 'hospital') {
    const bedMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
    disposables.push(bedMat);
    for (const bx of [3.5, iw - 3.5]) {
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.65, 2.8), bedMat);
      bed.position.set(bx, 0.325, 6.4);
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.15), accentMat);
      cross.position.set(bx, 2.2, 2.2);
      group.add(bed, cross);
    }
  } else if (theme === 'fire') {
    for (const lx of [3.8, iw - 3.8]) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 1.2), accentMat);
      rack.position.set(lx, 1.2, 6.2);
      group.add(rack);
    }
  } else if (theme === 'airport') {
    for (const bx of [4.2, iw - 4.2]) {
      const seats = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.72, 1.1), accentMat);
      seats.position.set(bx, 0.36, 7.6);
      const kiosk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.1, 0.8), goldMat);
      kiosk.position.set(bx, 1.05, 4.0);
      group.add(seats, kiosk);
    }
  } else if (theme === 'fuel' || theme === 'cafe') {
    for (const sx of [3.6, iw - 3.6]) {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 1.1), accentMat);
      shelf.position.set(sx, 0.9, 6.2);
      const table = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.78, 12), goldMat);
      table.position.set(sx, 0.39, 9.2);
      group.add(shelf, table);
    }
  } else {
    // Luxury Hotel / Mall / Tower Marble Columns & Lounge Couches
    for (const cx of [3.4, iw - 3.4]) {
      for (const cz of [3.4, 9.6]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, wallH, 12), goldMat);
        col.position.set(cx, wallH / 2, cz);
        group.add(col);
      }
      const couch = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 1.1), accentMat);
      couch.position.set(cx, 0.425, 6.5);
      group.add(couch);
    }
  }

  return {
    group,
    dispose: () => {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}

