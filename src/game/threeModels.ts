import * as THREE from 'three';
import { NpcExpression, Outfit } from './worldLogic';

export interface HumanoidRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  mouthMesh: THREE.Mesh;
  leftEye?: THREE.Group;
  rightEye?: THREE.Group;
  leftBrow?: THREE.Mesh;
  rightBrow?: THREE.Mesh;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftKnee?: THREE.Group;
  rightKnee?: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftElbow?: THREE.Group;
  rightElbow?: THREE.Group;
  foodPlateProp?: THREE.Group;
  foodSpoonProp?: THREE.Group;
  drinkCupProp?: THREE.Group;
  updateOutfit: (outfit: Outfit) => void;
  setResortMode?: (enabled: boolean) => void;
  setPartnerColors?: (jacketColor: string, pantsColor: string) => void;
  setExpression?: (expr: NpcExpression) => void;
}

export interface VehicleRig {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  headlightBeams?: THREE.Group;
}

export function createHumanoidModel(options: {
  outfit?: Outfit;
  isFemale?: boolean;
  shadowTexture?: THREE.Texture;
}): HumanoidRig {
  const { isFemale = false, shadowTexture } = options;
  const outfit: Outfit = options.outfit ?? {
    id: 'default',
    name: 'Default',
    price: 0,
    jacketColor: isFemale ? '#E11D48' : '#181C24',
    accentColor: '#F5A623',
    pantsColor: '#1E293B',
    glasses: !isFemale,
  };

  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  // Soft ground contact shadow disc
  if (shadowTexture) {
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.54, 24), shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.015;
    group.add(shadow);
  }

  // Materials with realistic PBR variation
  const skinMat = new THREE.MeshStandardMaterial({
    color: isFemale ? 0xdfa280 : 0xd59672,
    roughness: 0.62,
    metalness: 0.02,
  });
  const jacketMat = new THREE.MeshStandardMaterial({
    color: outfit.jacketColor,
    roughness: 0.52,
    metalness: 0.12,
  });
  const innerShirtMat = new THREE.MeshStandardMaterial({
    color: isFemale ? 0xfff1f2 : 0xf8fafc,
    roughness: 0.72,
    metalness: 0.02,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: outfit.accentColor,
    roughness: 0.3,
    metalness: 0.55,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: outfit.pantsColor,
    roughness: 0.82,
    metalness: 0.04,
  });
  const calfMat = new THREE.MeshStandardMaterial({
    color: outfit.isHalfPant ? (isFemale ? 0xdfa280 : 0xd59672) : outfit.pantsColor,
    roughness: outfit.isHalfPant ? 0.62 : 0.82,
    metalness: outfit.isHalfPant ? 0.02 : 0.04,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: isFemale ? 0xf8fafc : 0xf1f5f9,
    roughness: 0.38,
    metalness: 0.08,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x121620,
    roughness: 0.72,
    metalness: 0.06,
  });
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0x090d16,
    roughness: 0.08,
    metalness: 0.9,
  });
  const frameGoldMat = new THREE.MeshStandardMaterial({
    color: 0xf5a623,
    roughness: 0.2,
    metalness: 0.92,
  });
  const lipMat = new THREE.MeshStandardMaterial({
    color: isFemale ? 0xc84b68 : 0xa36455,
    roughness: 0.45,
    metalness: 0.05,
  });

  // 1. Sculpted Anatomical Articulated Legs (hip y = 0.82, knee pivot y = -0.36)
  const makeLeg = (xPos: number) => {
    const leg = new THREE.Group();
    leg.position.set(xPos, 0.82, 0);

    const hip = new THREE.Mesh(
      new THREE.SphereGeometry(isFemale ? 0.095 : 0.105, 12, 10),
      pantsMat
    );
    leg.add(hip);

    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(isFemale ? 0.082 : 0.092, 0.25, 8, 14),
      pantsMat
    );
    thigh.position.y = -0.2;
    thigh.castShadow = true;
    leg.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.36, 0);
    leg.add(knee);

    const shin = new THREE.Mesh(
      new THREE.CapsuleGeometry(isFemale ? 0.065 : 0.074, 0.26, 8, 14),
      calfMat
    );
    shin.position.y = -0.16;
    shin.castShadow = true;
    knee.add(shin);

    const shoeUpper = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.068, 0.145, 8, 14),
      shoeMat
    );
    shoeUpper.rotation.x = Math.PI / 2;
    shoeUpper.scale.set(1.04, 1, 0.84);
    shoeUpper.position.set(0, -0.38, 0.055);
    shoeUpper.castShadow = true;
    knee.add(shoeUpper);

    const shoeTongue = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.042, 0.05, 6, 8),
      accentMat
    );
    shoeTongue.position.set(0, -0.32, 0.045);
    shoeTongue.rotation.x = 0.3;
    knee.add(shoeTongue);

    const sole = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.072, 0.15, 6, 12),
      accentMat
    );
    sole.rotation.x = Math.PI / 2;
    sole.scale.set(1.06, 1, 0.35);
    sole.position.set(0, -0.425, 0.055);
    knee.add(sole);

    return { leg, knee };
  };

  const hipOffset = isFemale ? 0.115 : 0.135;
  const { leg: leftLeg, knee: leftKnee } = makeLeg(-hipOffset);
  const { leg: rightLeg, knee: rightKnee } = makeLeg(hipOffset);
  bodyGroup.add(leftLeg, rightLeg);

  // 2. Sculpted Pelvis & Organic Torso (LatheGeometry athletic/natural profile)
  const pelvis = new THREE.Mesh(
    new THREE.SphereGeometry(isFemale ? 0.19 : 0.21, 16, 12),
    pantsMat
  );
  pelvis.scale.set(1.12, 0.68, 0.78);
  pelvis.position.set(0, 0.84, 0);
  bodyGroup.add(pelvis);

  // Athletic tapered torso via LatheGeometry
  const torsoProfile = isFemale
    ? [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.16, 0.02),
        new THREE.Vector2(0.14, 0.22), // slender waist
        new THREE.Vector2(0.205, 0.44), // ribcage
        new THREE.Vector2(0.195, 0.56), // upper chest
        new THREE.Vector2(0.09, 0.62), // collarbone
        new THREE.Vector2(0.0, 0.63),
      ]
    : [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.18, 0.02),
        new THREE.Vector2(0.19, 0.2), // waist
        new THREE.Vector2(0.248, 0.46), // athletic chest
        new THREE.Vector2(0.238, 0.57), // broad upper shoulders
        new THREE.Vector2(0.1, 0.63),
        new THREE.Vector2(0.0, 0.64),
      ];

  const torsoGeo = new THREE.LatheGeometry(torsoProfile, 24);
  const torso = new THREE.Mesh(torsoGeo, jacketMat);
  torso.scale.set(1.18, 1.0, 0.72);
  torso.position.set(0, 0.84, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Tailored Jacket Collar wrapping neck
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.115, 0.026, 8, 18, Math.PI * 1.4),
    jacketMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.rotation.z = Math.PI * 0.8;
  collar.position.set(0, 1.44, -0.01);
  bodyGroup.add(collar);

  // Inner shirt V-placket & metallic lapel trim on chest (+Z front)
  const innerChest = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.07, 0.34, 8, 12),
    innerShirtMat
  );
  innerChest.scale.set(1.05, 1, 0.45);
  innerChest.position.set(0, 1.18, 0.13);
  bodyGroup.add(innerChest);

  // Open jacket lapels framing the shirt
  for (const side of [-1, 1]) {
    const lapel = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.028, 0.38, 6, 10),
      accentMat
    );
    lapel.position.set(side * 0.075, 1.18, 0.145);
    lapel.rotation.z = side * -0.14;
    bodyGroup.add(lapel);
  }

  // Gold / Silver chain or necklace
  const chain = new THREE.Mesh(
    new THREE.TorusGeometry(0.088, 0.012, 8, 20, Math.PI * 1.15),
    frameGoldMat
  );
  chain.position.set(0, 1.38, 0.09);
  chain.rotation.x = Math.PI * 0.62;
  chain.rotation.z = -Math.PI * 0.08;
  bodyGroup.add(chain);

  // Sculpted Belt with metallic buckle
  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(
      isFemale ? 0.175 : 0.215,
      isFemale ? 0.185 : 0.21,
      0.06,
      20
    ),
    new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.35, metalness: 0.45 })
  );
  belt.scale.set(1.18, 1, 0.74);
  belt.position.set(0, 0.87, 0);
  bodyGroup.add(belt);

  const buckle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.03, 12),
    frameGoldMat
  );
  buckle.rotation.x = Math.PI / 2;
  buckle.position.set(0, 0.87, isFemale ? 0.14 : 0.16);
  bodyGroup.add(buckle);

  // 3. Articulated Rounded Arms with Elbow Pivots & Eating/Drink Props
  let foodPlateProp: THREE.Group | undefined;
  let foodSpoonProp: THREE.Group | undefined;
  let drinkCupProp: THREE.Group | undefined;

  const makeArm = (xPos: number, isLeft: boolean) => {
    const arm = new THREE.Group();
    arm.position.set(xPos, 1.35, 0);

    const shoulder = new THREE.Mesh(
      new THREE.SphereGeometry(isFemale ? 0.064 : 0.076, 12, 10),
      jacketMat
    );
    shoulder.position.y = -0.015;
    arm.add(shoulder);

    const upperArm = new THREE.Mesh(
      new THREE.CapsuleGeometry(isFemale ? 0.056 : 0.066, 0.19, 8, 12),
      jacketMat
    );
    upperArm.position.y = -0.14;
    upperArm.castShadow = true;
    arm.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.25, 0);
    arm.add(elbow);

    const forearm = new THREE.Mesh(
      new THREE.CapsuleGeometry(isFemale ? 0.048 : 0.056, 0.19, 8, 12),
      isFemale ? skinMat : jacketMat
    );
    forearm.position.set(0, -0.11, 0.02);
    forearm.rotation.x = -0.08;
    forearm.castShadow = true;
    elbow.add(forearm);

    if (isLeft) {
      const watch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.054, 0.054, 0.032, 14),
        frameGoldMat
      );
      watch.position.set(0, -0.19, 0.026);
      elbow.add(watch);
    }

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(isFemale ? 0.052 : 0.06, 12, 10),
      skinMat
    );
    hand.scale.set(0.85, 1.15, 0.75);
    hand.position.set(0, -0.26, 0.035);
    elbow.add(hand);

    if (isLeft) {
      const plate = new THREE.Group();
      plate.position.set(0.06, -0.26, 0.14);
      plate.visible = false;
      const thali = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.13, 0.025, 16),
        frameGoldMat
      );
      const rice = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 8, 6),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.55 })
      );
      rice.scale.y = 0.45;
      rice.position.set(-0.03, 0.025, 0);
      const curry = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.04, 0.035, 10),
        new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.4 })
      );
      curry.position.set(0.065, 0.025, 0.02);
      plate.add(thali, rice, curry);
      elbow.add(plate);
      foodPlateProp = plate;
    } else {
      const spoon = new THREE.Group();
      spoon.position.set(0, -0.27, 0.08);
      spoon.visible = false;
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
      );
      handle.rotation.x = Math.PI / 2;
      handle.position.z = 0.05;
      const bite = new THREE.Mesh(
        new THREE.SphereGeometry(0.026, 6, 6),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
      );
      bite.position.z = 0.13;
      spoon.add(handle, bite);
      elbow.add(spoon);
      foodSpoonProp = spoon;

      const cup = new THREE.Group();
      cup.position.set(0, -0.26, 0.06);
      cup.visible = false;
      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.038, 0.03, 0.11, 10),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.3 })
      );
      cup.add(glass);
      elbow.add(cup);
      drinkCupProp = cup;
    }

    return { arm, elbow };
  };

  const armOffset = isFemale ? 0.215 : 0.255;
  const { arm: leftArm, elbow: leftElbow } = makeArm(-armOffset, true);
  const { arm: rightArm, elbow: rightElbow } = makeArm(armOffset, false);
  bodyGroup.add(leftArm, rightArm);

  // 4. Sculpted Realistic Head, Facial Features & Hair
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.46, 0);
  bodyGroup.add(headGroup);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.082, 0.14, 14),
    skinMat
  );
  neck.position.y = 0.06;
  headGroup.add(neck);

  // Cranium + tapered jawline
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.185, 20, 16), skinMat);
  cranium.position.y = 0.26;
  cranium.scale.set(0.9, 1.06, 0.96);
  cranium.castShadow = true;
  headGroup.add(cranium);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12), skinMat);
  jaw.position.set(0, 0.19, 0.03);
  jaw.scale.set(0.84, 0.82, 0.92);
  headGroup.add(jaw);

  // Subtle sculpted nose & ears
  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.035, 6, 8), skinMat);
  nose.position.set(0, 0.24, 0.182);
  nose.rotation.x = -0.25;
  headGroup.add(nose);

  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), skinMat);
    ear.scale.set(0.45, 1.0, 0.75);
    ear.position.set(side * 0.168, 0.25, 0);
    headGroup.add(ear);

    if (isFemale) {
      const earring = new THREE.Mesh(
        new THREE.TorusGeometry(0.022, 0.005, 6, 12),
        frameGoldMat
      );
      earring.rotation.y = Math.PI / 2;
      earring.position.set(side * 0.175, 0.205, 0.005);
      headGroup.add(earring);
    }
  }

  // Expressive Eyes (sclera + dark iris + eyebrows stored for blinking & emotions)
  const scleraMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const irisMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  const eyeGroups: THREE.Group[] = [];
  const browMeshes: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(side * 0.062, 0.275, 0.162);
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), scleraMat);
    sclera.scale.set(1.15, 0.78, 0.55);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), irisMat);
    iris.position.set(0, 0, 0.011);
    eyeGrp.add(sclera, iris);
    headGroup.add(eyeGrp);
    eyeGroups.push(eyeGrp);

    const brow = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.008, 0.042, 4, 6),
      hairMat
    );
    brow.rotation.z = Math.PI / 2 + side * 0.1;
    brow.position.set(side * 0.062, 0.312, 0.164);
    headGroup.add(brow);
    browMeshes.push(brow);
  }
  const [leftEye, rightEye] = eyeGroups;
  const [leftBrow, rightBrow] = browMeshes;

  // Animated talking / expressive mouth
  const mouthMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.01, 0.038, 6, 8),
    lipMat
  );
  mouthMesh.rotation.z = Math.PI / 2;
  mouthMesh.position.set(0, 0.178, 0.158);
  headGroup.add(mouthMesh);

  // Layered Hair Sculpture
  const hairBase = new THREE.Mesh(
    new THREE.SphereGeometry(0.194, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairBase.position.set(0, 0.28, -0.02);
  hairBase.scale.set(0.92, 1.02, 0.98);
  hairBase.rotation.x = -0.22;
  headGroup.add(hairBase);

  if (isFemale) {
    // Sleek long back hair + side framing strands + high bun
    const backHair = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.135, 0.24, 8, 14),
      hairMat
    );
    backHair.scale.set(1.1, 1, 0.65);
    backHair.position.set(0, 0.18, -0.11);
    headGroup.add(backHair);

    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), hairMat);
    bun.position.set(0, 0.44, -0.14);
    headGroup.add(bun);
  } else {
    // Styled Vice City swept pompadour hair crown
    const pomp = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.095, 0.15, 8, 12),
      hairMat
    );
    pomp.rotation.x = Math.PI / 2 - 0.35;
    pomp.scale.set(1.15, 0.8, 0.72);
    pomp.position.set(0, 0.415, 0.03);
    headGroup.add(pomp);
  }

  // Realistic Curved Dual-Lens Aviator Sunglasses
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.275, 0.178);
  glassesGroup.visible = outfit.glasses;

  for (const side of [-1, 1]) {
    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.038, 0.018, 14),
      lensMat
    );
    lens.rotation.x = Math.PI / 2;
    lens.scale.set(1.15, 1, 0.85);
    lens.position.set(side * 0.064, 0, 0.005);
    glassesGroup.add(lens);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.044, 0.0045, 6, 16),
      frameGoldMat
    );
    rim.scale.set(1.15, 0.85, 1);
    rim.position.set(side * 0.064, 0, 0.012);
    glassesGroup.add(rim);

    // Temple arm back toward ear
    const temple = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.004, 0.16, 6),
      frameGoldMat
    );
    temple.rotation.x = Math.PI / 2;
    temple.position.set(side * 0.12, 0.01, -0.07);
    glassesGroup.add(temple);
  }

  const noseBridge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 0.04, 6),
    frameGoldMat
  );
  noseBridge.rotation.z = Math.PI / 2;
  noseBridge.position.set(0, 0.014, 0.014);
  glassesGroup.add(noseBridge);
  headGroup.add(glassesGroup);

  const updateOutfit = (next: Outfit) => {
    jacketMat.color.set(next.jacketColor);
    accentMat.color.set(next.accentColor);
    pantsMat.color.set(next.pantsColor);
    if (next.isHalfPant) {
      calfMat.color.copy(skinMat.color);
      calfMat.roughness = 0.62;
    } else {
      calfMat.color.set(next.pantsColor);
      calfMat.roughness = 0.82;
    }
    glassesGroup.visible = next.glasses;
  };

  const setResortMode = (enabled: boolean) => {
    if (enabled) {
      jacketMat.color.set(isFemale ? '#FF4D94' : '#38BDF8');
      accentMat.color.set('#F5A623');
      pantsMat.color.set(isFemale ? '#EC4899' : '#0F172A');
      calfMat.color.copy(skinMat.color);
      calfMat.roughness = 0.62;
      glassesGroup.visible = false;
    } else {
      updateOutfit(outfit);
    }
  };

  const setPartnerColors = (jacketColor: string, pantsColor: string) => {
    jacketMat.color.set(jacketColor);
    pantsMat.color.set(pantsColor);
    calfMat.color.set(pantsColor);
    calfMat.roughness = 0.82;
    outfit.jacketColor = jacketColor;
    outfit.pantsColor = pantsColor;
  };

  let currentExpr: NpcExpression = 'neutral';
  const setExpression = (expr: NpcExpression) => {
    currentExpr = expr;
    if (expr === 'happy') {
      leftBrow.position.y = 0.322;
      rightBrow.position.y = 0.322;
      leftBrow.rotation.z = Math.PI / 2 + 0.12;
      rightBrow.rotation.z = Math.PI / 2 - 0.12;
      leftEye.scale.set(1.06, 0.88, 1);
      rightEye.scale.set(1.06, 0.88, 1);
      mouthMesh.scale.set(1.25, 1.25, 1);
    } else if (expr === 'shocked') {
      leftBrow.position.y = 0.34;
      rightBrow.position.y = 0.34;
      leftBrow.rotation.z = Math.PI / 2 - 0.24;
      rightBrow.rotation.z = Math.PI / 2 + 0.24;
      leftEye.scale.set(1.22, 1.35, 1);
      rightEye.scale.set(1.22, 1.35, 1);
      mouthMesh.scale.set(0.75, 2.2, 1.35);
    } else if (expr === 'angry') {
      leftBrow.position.y = 0.298;
      rightBrow.position.y = 0.298;
      leftBrow.rotation.z = Math.PI / 2 + 0.34;
      rightBrow.rotation.z = Math.PI / 2 - 0.34;
      leftEye.scale.set(1.0, 0.72, 1);
      rightEye.scale.set(1.0, 0.72, 1);
      mouthMesh.scale.set(0.85, 0.75, 1);
    } else if (expr === 'talking') {
      leftBrow.position.y = 0.318;
      rightBrow.position.y = 0.318;
      leftBrow.rotation.z = Math.PI / 2 - 0.08;
      rightBrow.rotation.z = Math.PI / 2 + 0.08;
      leftEye.scale.set(1, 1, 1);
      rightEye.scale.set(1, 1, 1);
    } else {
      leftBrow.position.y = 0.312;
      rightBrow.position.y = 0.312;
      leftBrow.rotation.z = Math.PI / 2 - 0.1;
      rightBrow.rotation.z = Math.PI / 2 + 0.1;
      leftEye.scale.set(1, 1, 1);
      rightEye.scale.set(1, 1, 1);
      mouthMesh.scale.set(1, 1, 1);
    }
    rigObj.expression = currentExpr;
  };

  const rigObj: HumanoidRig & { expression?: NpcExpression } = {
    group,
    bodyGroup,
    headGroup,
    mouthMesh,
    leftEye,
    rightEye,
    leftBrow,
    rightBrow,
    leftLeg,
    rightLeg,
    leftKnee,
    rightKnee,
    leftArm,
    rightArm,
    leftElbow,
    rightElbow,
    foodPlateProp,
    foodSpoonProp,
    drinkCupProp,
    updateOutfit,
    setResortMode,
    setPartnerColors,
    setExpression,
  };
  return rigObj;
}

export function animateHumanoid(
  rig: HumanoidRig,
  options: {
    speed: number;
    talking: boolean;
    kissing?: boolean;
    seated?: boolean;
    pose?: string;
    time: number;
  }
) {
  const { speed, talking, kissing = false, seated = false, pose = 'none', time } = options;
  const expr = (rig as HumanoidRig & { expression?: NpcExpression }).expression ?? 'neutral';

  const isEating = pose === 'eat' || pose === 'eat_seated';
  const isDrinking = pose === 'drink';
  const isCooking = pose === 'cook' || pose === 'sink';
  const isSweeping = pose === 'sweep';
  const isServing = pose === 'serve';

  if (rig.foodPlateProp) rig.foodPlateProp.visible = isEating;
  if (rig.foodSpoonProp) rig.foodSpoonProp.visible = isEating;
  if (rig.drinkCupProp) rig.drinkCupProp.visible = isDrinking;

  // Natural periodic eye blink (~every 4.2s)
  if (rig.leftEye && rig.rightEye) {
    const blinkCycle = time % 4.2;
    const isBlinking = expr !== 'shocked' && blinkCycle > 4.06;
    const targetEyeY = isBlinking
      ? 0.14
      : expr === 'shocked'
        ? 1.35
        : expr === 'happy'
          ? 0.88
          : expr === 'angry'
            ? 0.72
            : 1.0;
    rig.leftEye.scale.y = targetEyeY;
    rig.rightEye.scale.y = targetEyeY;
  }

  if (kissing) {
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    if (rig.leftKnee) rig.leftKnee.rotation.x = 0.08;
    if (rig.rightKnee) rig.rightKnee.rotation.x = 0.08;
    rig.bodyGroup.position.y = Math.sin(time * 2) * 0.01;
    rig.bodyGroup.rotation.set(0.06, 0, 0);
    rig.leftArm.rotation.set(-0.85, 0, 0.25);
    rig.rightArm.rotation.set(-0.85, 0, -0.25);
    if (rig.leftElbow) rig.leftElbow.rotation.x = -0.55;
    if (rig.rightElbow) rig.rightElbow.rotation.x = -0.55;
    rig.headGroup.rotation.set(0.14, 0, 0.12);
    rig.mouthMesh.scale.y = 0.85;
  } else if (isEating) {
    // Realistic plate-to-mouth scooping + chewing cycle (works standing or seated)
    if (seated) {
      rig.leftLeg.rotation.x = -1.35;
      rig.rightLeg.rotation.x = -1.35;
      if (rig.leftKnee) rig.leftKnee.rotation.x = 1.32;
      if (rig.rightKnee) rig.rightKnee.rotation.x = 1.32;
    } else {
      rig.leftLeg.rotation.x = 0;
      rig.rightLeg.rotation.x = 0;
      if (rig.leftKnee) rig.leftKnee.rotation.x = 0.08;
      if (rig.rightKnee) rig.rightKnee.rotation.x = 0.08;
    }
    const cycle = (time * 1.45) % (Math.PI * 2);
    const lift = Math.max(0, Math.sin(cycle)); // 0 = scoop on plate, 1 = bite at mouth
    const chewPhase = Math.max(0, -Math.sin(cycle));

    // Left hand cradles thali steadily in front of torso
    rig.leftArm.rotation.set(-0.55, 0.18, 0.08);
    if (rig.leftElbow) rig.leftElbow.rotation.x = -0.82;

    // Right hand smoothly scoops from plate (-0.52) up to mouth (-1.45)
    rig.rightArm.rotation.set(-0.52 - lift * 0.92, -0.18 - lift * 0.15, -0.06);
    if (rig.rightElbow) rig.rightElbow.rotation.x = -0.68 - lift * 0.62;

    rig.bodyGroup.position.y = (seated ? -0.12 : 0) + Math.sin(time * 2.8) * 0.012;
    rig.bodyGroup.rotation.set(0.06 - lift * 0.03, Math.sin(time * 1.2) * 0.04, 0);
    rig.headGroup.rotation.set(0.12 - lift * 0.05 + chewPhase * 0.05, Math.sin(time * 1.4) * 0.06, 0);
    rig.mouthMesh.scale.y = 1.0 + chewPhase * (0.85 + Math.abs(Math.sin(time * 14)) * 0.75);
  } else if (isDrinking) {
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    if (rig.leftKnee) rig.leftKnee.rotation.x = 0.06;
    if (rig.rightKnee) rig.rightKnee.rotation.x = 0.06;
    const sip = 0.5 + 0.5 * Math.sin(time * 2.8);
    rig.leftArm.rotation.set(-0.1, 0, 0.08);
    if (rig.leftElbow) rig.leftElbow.rotation.x = -0.25;
    rig.rightArm.rotation.set(-0.85 - sip * 0.6, -0.15, -0.05);
    if (rig.rightElbow) rig.rightElbow.rotation.x = -0.95 - sip * 0.35;
    rig.bodyGroup.rotation.set(-0.04 * sip, 0, 0);
    rig.headGroup.rotation.set(-0.18 * sip, 0, 0);
    rig.mouthMesh.scale.y = 1.25;
  } else if (isCooking) {
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.bodyGroup.rotation.set(0.08, Math.sin(time * 3.5) * 0.05, 0);
    rig.leftArm.rotation.set(-0.62, 0.1, 0.08);
    if (rig.leftElbow) rig.leftElbow.rotation.x = -0.58;
    rig.rightArm.rotation.set(-0.72 + Math.sin(time * 6.5) * 0.14, -0.12 + Math.cos(time * 6.5) * 0.16, 0);
    if (rig.rightElbow) rig.rightElbow.rotation.x = -0.75;
    rig.headGroup.rotation.set(0.18, Math.sin(time * 2.2) * 0.12, 0);
  } else if (pose === 'dance') {
    const beat = time * 8.4;
    rig.leftLeg.rotation.x = Math.sin(beat) * 0.32;
    rig.rightLeg.rotation.x = -Math.sin(beat) * 0.32;
    if (rig.leftKnee) rig.leftKnee.rotation.x = 0.28 + Math.abs(Math.cos(beat)) * 0.35;
    if (rig.rightKnee) rig.rightKnee.rotation.x = 0.28 + Math.abs(Math.sin(beat)) * 0.35;
    rig.leftArm.rotation.set(-1.35 + Math.sin(beat) * 0.45, 0.15, 0.45);
    rig.rightArm.rotation.set(-1.35 - Math.sin(beat) * 0.45, -0.15, -0.45);
    if (rig.leftElbow) rig.leftElbow.rotation.x = -0.75;
    if (rig.rightElbow) rig.rightElbow.rotation.x = -0.75;
    rig.bodyGroup.position.y = Math.abs(Math.sin(beat)) * 0.08;
    rig.bodyGroup.rotation.set(0.04, Math.sin(beat * 0.5) * 0.24, Math.cos(beat) * 0.08);
    rig.headGroup.rotation.set(Math.sin(beat * 2) * 0.08, Math.sin(beat * 0.5) * 0.18, 0);
    rig.mouthMesh.scale.y = 1.35;
  } else if (pose === 'flush' || pose === 'towel') {
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.rightArm.rotation.set(pose === 'flush' ? -1.05 : -0.92 + Math.sin(time * 8) * 0.25, -0.12, -0.15);
    if (rig.rightElbow) rig.rightElbow.rotation.x = -0.78;
    rig.leftArm.rotation.set(pose === 'towel' ? -0.82 + Math.cos(time * 8) * 0.2 : -0.2, 0, 0.12);
    rig.bodyGroup.rotation.set(0.06, Math.sin(time * 3) * 0.08, 0);
    rig.headGroup.rotation.set(0.12, 0, 0);
  } else if (pose === 'game_console' || pose === 'tv_remote' || pose === 'game_pc') {
    if (seated) {
      rig.leftLeg.rotation.x = -1.38;
      rig.rightLeg.rotation.x = -1.38;
      if (rig.leftKnee) rig.leftKnee.rotation.x = 1.35;
      if (rig.rightKnee) rig.rightKnee.rotation.x = 1.35;
    }
    rig.leftArm.rotation.set(-0.62 + Math.sin(time * 12) * 0.04, 0.18, 0.06);
    rig.rightArm.rotation.set(-0.62 + Math.cos(time * 12) * 0.05, -0.18, -0.06);
    if (rig.leftElbow) rig.leftElbow.rotation.x = -0.85;
    if (rig.rightElbow) rig.rightElbow.rotation.x = -0.85;
    rig.bodyGroup.position.y = (seated ? -0.12 : 0) + Math.sin(time * 3) * 0.01;
    rig.headGroup.rotation.set(0.05, Math.sin(time * 1.8) * 0.08, 0);
  } else if (pose === 'farm_work' || pose === 'cricket_play') {
    const swing = Math.sin(time * 6.5);
    rig.leftArm.rotation.set(-0.75 + swing * 0.45, 0.12, 0.1);
    rig.rightArm.rotation.set(-0.85 + swing * 0.55, -0.12, -0.1);
    if (rig.rightElbow) rig.rightElbow.rotation.x = -0.65;
    rig.bodyGroup.rotation.set(0.12, swing * 0.22, 0);
  } else if (speed > 0.2) {
    const isRun = speed > 3.2;
    const freq = isRun ? 11.2 : 7.8;
    const amp = isRun ? 0.72 : 0.48;
    const phase = time * freq;
    const stride = Math.sin(phase) * amp;

    rig.leftLeg.rotation.x = stride;
    rig.rightLeg.rotation.x = -stride;
    // Knee naturally flexes when leg bends backward & pushes off
    if (rig.leftKnee) rig.leftKnee.rotation.x = Math.max(0.08, -Math.sin(phase - 0.5) * (isRun ? 0.92 : 0.58));
    if (rig.rightKnee) rig.rightKnee.rotation.x = Math.max(0.08, Math.sin(phase - 0.5) * (isRun ? 0.92 : 0.58));

    rig.leftArm.rotation.set(-stride * 0.8, 0, 0.06);
    rig.rightArm.rotation.set(stride * 0.8, 0, -0.06);
    if (rig.leftElbow) rig.leftElbow.rotation.x = (isRun ? -0.95 : -0.45) - Math.max(0, -stride) * 0.35;
    if (rig.rightElbow) rig.rightElbow.rotation.x = (isRun ? -0.95 : -0.45) - Math.max(0, stride) * 0.35;

    if (isServing) {
      rig.rightArm.rotation.set(-0.92, 0, -0.06);
      if (rig.rightElbow) rig.rightElbow.rotation.x = -0.68;
    } else if (isSweeping) {
      rig.rightArm.rotation.set(-0.58 + Math.sin(time * 6.0) * 0.28, Math.cos(time * 6.0) * 0.2, -0.1);
      if (rig.rightElbow) rig.rightElbow.rotation.x = -0.45;
    }

    rig.bodyGroup.position.y = Math.abs(Math.cos(phase)) * (isRun ? 0.055 : 0.028);
    rig.bodyGroup.rotation.set(isRun ? 0.14 : 0.05, Math.sin(phase) * 0.08, 0);
    rig.headGroup.rotation.set(isRun ? -0.06 : 0, -Math.sin(phase) * 0.04, 0);
    if (expr === 'neutral') rig.mouthMesh.scale.y = 1;
  } else if (seated) {
    rig.leftLeg.rotation.x = -1.38;
    rig.rightLeg.rotation.x = -1.38;
    if (rig.leftKnee) rig.leftKnee.rotation.x = 1.35;
    if (rig.rightKnee) rig.rightKnee.rotation.x = 1.35;
    rig.leftArm.rotation.set(-0.38, 0.08, 0.1);
    rig.rightArm.rotation.set(-0.38, -0.08, -0.1);
    if (rig.leftElbow) rig.leftElbow.rotation.x = -0.62;
    if (rig.rightElbow) rig.rightElbow.rotation.x = -0.62;
    rig.bodyGroup.position.y = -0.12 + Math.sin(time * 2.1) * 0.01;
    rig.bodyGroup.rotation.set(-0.04, 0, 0);
    rig.headGroup.rotation.set(0.03, Math.sin(time * 1.4) * 0.12, 0);
    if (talking) rig.mouthMesh.scale.y = 1.15 + Math.abs(Math.sin(time * 12)) * 1.25;
  } else if (talking) {
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    if (rig.leftKnee) rig.leftKnee.rotation.x = 0.05;
    if (rig.rightKnee) rig.rightKnee.rotation.x = 0.05;
    rig.bodyGroup.position.y = Math.sin(time * 2.5) * 0.012;
    rig.bodyGroup.rotation.set(0, Math.sin(time * 1.8) * 0.06, 0);
    rig.rightArm.rotation.set(-0.58 + Math.sin(time * 5.2) * 0.24, -0.1, -0.08);
    rig.leftArm.rotation.set(-0.28 + Math.cos(time * 4.1) * 0.16, 0.08, 0.08);
    if (rig.rightElbow) rig.rightElbow.rotation.x = -0.75 + Math.sin(time * 5.2) * 0.2;
    if (rig.leftElbow) rig.leftElbow.rotation.x = -0.45;
    rig.headGroup.rotation.set(Math.sin(time * 6.5) * 0.08, Math.sin(time * 2.4) * 0.15, 0);
    rig.mouthMesh.scale.y = 1.15 + Math.abs(Math.sin(time * 13)) * 1.45;
  } else {
    rig.leftLeg.rotation.x *= 0.82;
    rig.rightLeg.rotation.x *= 0.82;
    if (rig.leftKnee) rig.leftKnee.rotation.x *= 0.82;
    if (rig.rightKnee) rig.rightKnee.rotation.x *= 0.82;
    rig.leftArm.rotation.x *= 0.82;
    rig.rightArm.rotation.x *= 0.82;
    rig.leftArm.rotation.z = 0.05;
    rig.rightArm.rotation.z = -0.05;
    if (rig.leftElbow) rig.leftElbow.rotation.x = -0.18;
    if (rig.rightElbow) rig.rightElbow.rotation.x = -0.18;
    rig.bodyGroup.position.y = Math.sin(time * 2.2) * 0.016;
    rig.bodyGroup.rotation.set(0, Math.sin(time * 0.9) * 0.025, Math.sin(time * 1.1) * 0.015);
    rig.headGroup.rotation.set(Math.sin(time * 1.5) * 0.02, Math.sin(time * 1.1) * 0.07, 0);
    if (expr === 'neutral') rig.mouthMesh.scale.y = 1;
  }
}

export function createVehicleModel(options: {
  color: string;
  accent: string;
  isBike?: boolean;
  catalogId?: string;
  shadowTexture?: THREE.Texture;
}): VehicleRig {
  const { color, accent, isBike = false, catalogId = '', shadowTexture } = options;
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];

  const isSuv = catalogId === 'car-tata';
  const isLambo = catalogId === 'car-lamborghini';
  const isBmw = catalogId === 'car-bmw';
  const isMerc = catalogId === 'car-mercedes';

  if (shadowTexture) {
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(isBike ? 1.8 : 3.0, isBike ? 3.2 : 5.4),
      new THREE.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        opacity: 0.56,
        depthWrite: false,
      })
    );
    shadow.name = 'contactShadow';
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.02;
    group.add(shadow);
  }

  const bodyContainer = new THREE.Group();
  bodyContainer.name = 'proceduralBody';
  group.add(bodyContainer);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.18,
    metalness: 0.78,
    clearcoat: 0.96,
    clearcoatRoughness: 0.08,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: accent,
    roughness: 0.25,
    metalness: 0.85,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x090f1d,
    roughness: 0.06,
    metalness: 0.92,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x111318,
    roughness: 0.88,
    metalness: 0.05,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.2,
    metalness: 0.92,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfde68a,
    emissiveIntensity: 1.8,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.5,
  });

  if (isBike) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 2.05), trimMat);
    frame.position.set(0, 0.56, 0);
    frame.castShadow = true;
    group.add(frame);

    const fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.78), paintMat);
    fuelTank.position.set(0, 0.88, 0.25);
    fuelTank.rotation.x = -0.14;
    group.add(fuelTank);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.72), tireMat);
    seat.position.set(0, 0.84, -0.35);
    group.add(seat);

    const fairing = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.42, 0.76), paintMat);
    fairing.position.set(0, 0.8, 0.65);
    group.add(fairing);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.34), glassMat);
    windshield.position.set(0, 1.07, 0.72);
    windshield.rotation.x = -0.5;
    group.add(windshield);

    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.86, 8), rimMat);
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, 1.02, 0.58);
    group.add(handlebar);

    for (const ex of [-0.26, 0.26]) {
      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.92, 8), rimMat);
      exhaust.rotation.x = Math.PI / 2 + 0.12;
      exhaust.position.set(ex, 0.42, -0.56);
      group.add(exhaust);
    }

    const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.24, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const bikeRimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.26, 12);
    bikeRimGeo.rotateZ(Math.PI / 2);
    for (const wz of [-0.78, 0.78]) {
      const w = new THREE.Mesh(wheelGeo, tireMat);
      w.position.set(0, 0.38, wz);
      w.castShadow = true;
      w.add(new THREE.Mesh(bikeRimGeo, rimMat));
      wheels.push(w);
      group.add(w);
    }

    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.08), headlightMat);
    hl.position.set(0, 0.8, 1.06);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.08), taillightMat);
    tl.position.set(0, 0.8, -1.04);
    group.add(hl, tl);
  } else {
    const hullW = isLambo ? 2.22 : 2.1;
    const hullH = isSuv ? 0.68 : isLambo ? 0.44 : 0.52;
    const bodyCenterY = isSuv ? 0.68 : 0.52;

    // Main sculpted lower chassis
    const lowerHull = new THREE.Mesh(
      new THREE.BoxGeometry(hullW, hullH, 4.42),
      paintMat
    );
    lowerHull.position.set(0, bodyCenterY, 0);
    lowerHull.castShadow = true;
    group.add(lowerHull);

    // Aerodynamic sloped front hood wedge
    const frontHood = new THREE.Mesh(
      new THREE.BoxGeometry(hullW - 0.16, hullH * 0.45, 1.38),
      paintMat
    );
    frontHood.position.set(0, bodyCenterY + hullH * 0.14, 1.48);
    frontHood.rotation.x = isLambo ? 0.18 : 0.11;
    frontHood.castShadow = true;
    group.add(frontHood);

    // Front carbon/chrome splitter
    const splitter = new THREE.Mesh(
      new THREE.BoxGeometry(hullW + 0.08, 0.08, 0.36),
      trimMat
    );
    splitter.position.set(0, 0.24, 2.22);
    group.add(splitter);

    // Side skirts
    for (const sx of [-hullW / 2 - 0.02, hullW / 2 + 0.02]) {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 2.6), trimMat);
      skirt.position.set(sx, 0.27, 0);
      group.add(skirt);
    }

    // Center racing stripe
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(isLambo ? 0.36 : 0.26, hullH + 0.03, 4.44),
      trimMat
    );
    stripe.position.set(0, bodyCenterY + 0.01, 0);
    group.add(stripe);

    // Angled Windshield & Sleek Cabin Greenhouse
    const cabinW = isSuv ? 1.86 : 1.64;
    const cabinH = isSuv ? 0.54 : 0.34;
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(cabinW, cabinH, isSuv ? 2.4 : 1.75),
      glassMat
    );
    cabin.position.set(0, isSuv ? 1.24 : 0.9, isSuv ? -0.22 : -0.18);
    cabin.castShadow = true;
    group.add(cabin);

    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(cabinW - 0.06, 0.07, isSuv ? 0.85 : 1.1),
      glassMat
    );
    windshield.position.set(0, isSuv ? 1.2 : 0.87, isSuv ? 0.9 : 0.72);
    windshield.rotation.x = isLambo ? 0.62 : 0.52;
    group.add(windshield);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(cabinW - 0.1, 0.07, isSuv ? 2.2 : 1.28),
      paintMat
    );
    roof.position.set(0, isSuv ? 1.52 : 1.09, isSuv ? -0.25 : -0.22);
    group.add(roof);

    // Side Mirrors
    for (const mx of [-cabinW / 2 - 0.14, cabinW / 2 + 0.14]) {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.14), paintMat);
      mirror.position.set(mx, isSuv ? 1.12 : 0.88, 0.55);
      group.add(mirror);
    }

    if (isLambo) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.4), trimMat);
      wing.position.set(0, 1.04, -2.06);
      group.add(wing);
      for (const sx of [-0.65, 0.65]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.22), trimMat);
        strut.position.set(sx, 0.88, -2.02);
        group.add(strut);
      }
    } else if (isBmw) {
      for (const gx of [-0.22, 0.22]) {
        const kidney = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.08), trimMat);
        kidney.position.set(gx, 0.54, 2.24);
        group.add(kidney);
      }
    } else if (isMerc) {
      const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 12), rimMat);
      crest.rotation.x = Math.PI / 2;
      crest.position.set(0, 0.54, 2.24);
      group.add(crest);
    } else if (isSuv) {
      for (const rx of [-0.72, 0.72]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.1), rimMat);
        rail.position.set(rx, 1.65, -0.25);
        group.add(rail);
      }
    } else {
      const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.08, 0.32), trimMat);
      spoiler.position.set(0, 0.98, -2.02);
      group.add(spoiler);
    }

    // Crisp front intake grille + rear LED lightbar
    const frontGrille = new THREE.Mesh(
      new THREE.BoxGeometry(hullW * 0.56, 0.16, 0.08),
      glassMat
    );
    frontGrille.position.set(0, 0.42, 2.23);
    group.add(frontGrille);

    const rearLedBar = new THREE.Mesh(
      new THREE.BoxGeometry(hullW * 0.72, 0.055, 0.06),
      taillightMat
    );
    rearLedBar.position.set(0, isSuv ? 0.72 : 0.59, -2.235);
    group.add(rearLedBar);

    for (const side of [-0.72, 0.72]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.13, 0.09), headlightMat);
      hl.position.set(side, isSuv ? 0.68 : 0.55, 2.23);
      group.add(hl);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.13, 0.08), taillightMat);
      tl.position.set(side, isSuv ? 0.72 : 0.59, -2.23);
      group.add(tl);

      const exhaust = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 0.16, 10),
        rimMat
      );
      exhaust.rotation.x = Math.PI / 2;
      exhaust.position.set(side * 0.72, 0.28, -2.24);
      group.add(exhaust);
    }

    const wheelRadius = isSuv ? 0.44 : 0.38;
    const tireGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.28, 16);
    tireGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(wheelRadius * 0.6, wheelRadius * 0.6, 0.3, 12);
    rimGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(wheelRadius * 0.22, wheelRadius * 0.22, 0.32, 8);
    hubGeo.rotateZ(Math.PI / 2);
    const caliperMat = new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.5, roughness: 0.3 });

    const wheelCoords: [number, number][] = [
      [-1.05, 1.4],
      [1.05, 1.4],
      [-1.05, -1.4],
      [1.05, -1.4],
    ];
    for (const [wx, wz] of wheelCoords) {
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.position.set(wx, wheelRadius, wz);
      tire.castShadow = true;
      const rim = new THREE.Mesh(rimGeo, rimMat);
      const hub = new THREE.Mesh(hubGeo, trimMat);
      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.16), caliperMat);
      caliper.position.set(0, 0.08, 0.1);
      tire.add(rim, hub, caliper);
      wheels.push(tire);
      group.add(tire);
    }
  }

  // Move procedural body parts (everything except contactShadow) into bodyContainer for clean GLB replacement
  const toMove = group.children.filter(
    (c) => c !== bodyContainer && c.name !== 'contactShadow'
  );
  for (const child of toMove) {
    bodyContainer.add(child);
  }

  // Toggleable Headlight Beam Cones (works for both procedural & GLB cars/bikes)
  const headlightBeams = new THREE.Group();
  headlightBeams.name = 'headlightBeams';
  headlightBeams.visible = false;
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfef3c7,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beamOffsets = isBike ? [0] : [-0.7, 0.7];
  const beamOriginZ = isBike ? 1.08 : 2.25;
  const beamOriginY = isBike ? 0.76 : 0.55;
  for (const bx of beamOffsets) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(isBike ? 1.15 : 1.35, 9.2, 12, 1, true), beamMat);
    cone.rotation.x = -Math.PI / 2 - 0.05;
    cone.position.set(bx, beamOriginY - 0.12, beamOriginZ + 4.6);
    headlightBeams.add(cone);
  }
  group.add(headlightBeams);

  return { group, wheels, headlightBeams };
}

export function createPalmTreeModel(): THREE.Group {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x7c5338,
    roughness: 0.9,
    metalness: 0.02,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x16a34a,
    roughness: 0.62,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });

  for (let i = 0; i < 4; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24 - i * 0.03, 0.28 - i * 0.03, 1.4, 8),
      trunkMat
    );
    seg.position.set(i * 0.12, 0.7 + i * 1.32, 0);
    seg.rotation.z = -0.08 * i;
    seg.castShadow = true;
    tree.add(seg);
  }

  const crown = new THREE.Group();
  crown.position.set(0.36, 5.4, 0);
  for (let f = 0; f < 6; f++) {
    const frond = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 2.2), leafMat);
    frond.position.set(0, -0.1, 1.05);
    frond.rotation.x = 0.25;
    const pivot = new THREE.Group();
    pivot.rotation.y = (Math.PI * 2 * f) / 6;
    pivot.add(frond);
    crown.add(pivot);
  }
  tree.add(crown);

  return tree;
}

export function createFlowerBushModel(bloomHex = 0xff4d94): THREE.Group {
  const bush = new THREE.Group();
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x15803d,
    roughness: 0.85,
  });
  const bloomMat = new THREE.MeshStandardMaterial({
    color: bloomHex,
    emissive: bloomHex,
    emissiveIntensity: 0.18,
    roughness: 0.55,
  });

  const mainMound = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), leafMat);
  mainMound.scale.set(1.2, 0.78, 1.1);
  mainMound.position.y = 0.42;
  bush.add(mainMound);

  const offsets: [number, number, number][] = [
    [-0.3, 0.65, 0.22],
    [0.25, 0.7, 0.15],
    [0.0, 0.75, -0.22],
    [-0.18, 0.52, -0.32],
    [0.32, 0.55, -0.1],
  ];
  for (const [bx, by, bz] of offsets) {
    const flower = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), bloomMat);
    flower.position.set(bx, by, bz);
    bush.add(flower);
  }

  return bush;
}

export function createGardenLanternModel(): THREE.Group {
  const lantern = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.4,
    metalness: 0.75,
  });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf5a623,
    emissiveIntensity: 1.6,
  });

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.6, 8), postMat);
  post.position.y = 0.8;
  lantern.add(post);

  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), bulbMat);
  globe.position.y = 1.68;
  lantern.add(globe);

  return lantern;
}

export function createCoinMesh(): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(0.45, 0.45, 0.14, 18);
  geo.rotateX(Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xf5a623,
    emissive: 0xb45309,
    emissiveIntensity: 0.45,
    roughness: 0.2,
    metalness: 0.92,
  });
  const coin = new THREE.Mesh(geo, mat);
  coin.position.y = 0.9;
  return coin;
}

export function createHeartMesh(): THREE.Group {
  const heart = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xff4d94,
    emissive: 0xe11d48,
    emissiveIntensity: 0.65,
    roughness: 0.25,
    metalness: 0.2,
  });
  const left = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), mat);
  left.position.set(-0.1, 0.08, 0);
  const right = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), mat);
  right.position.set(0.1, 0.08, 0);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.28, 12), mat);
  tip.rotation.x = Math.PI;
  tip.position.set(0, -0.08, 0);
  heart.add(left, right, tip);
  return heart;
}


export function createViceCityBuilding(options: {
  width: number;
  depth: number;
  height: number;
  label: string;
  facadeTexture: THREE.Texture;
  signTexture: THREE.Texture;
  neonColor: string;
  isMansion?: boolean;
  hasHelipad?: boolean;
}): THREE.Group {
  const {
    width,
    depth,
    height,
    label,
    facadeTexture,
    signTexture,
    neonColor,
    isMansion = false,
    hasHelipad = false,
  } = options;

  const bldg = new THREE.Group();
  const trimStoneMat = new THREE.MeshStandardMaterial({
    color: isMansion ? 0xfef3c7 : 0xe2e8f0,
    roughness: 0.58,
    metalness: 0.12,
  });
  const glassStoreMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.12,
    metalness: 0.85,
  });
  const neonMat = new THREE.MeshBasicMaterial({ color: neonColor });

  // 1. Ground-floor Art Deco Marble Plinth / Storefront Collar
  const plinthH = 1.65;
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.35, plinthH, depth + 0.35),
    trimStoneMat
  );
  plinth.position.y = plinthH / 2;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  bldg.add(plinth);

  // Recessed illuminated storefront glass bay on front (+Z)
  const storefront = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.56, 1.35, 0.25),
    glassStoreMat
  );
  storefront.position.set(0, 0.72, depth / 2 + 0.12);
  bldg.add(storefront);

  // 2. Main Textured Art Deco Tower Body
  const tower = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({
      map: facadeTexture,
      color: 0xffffff,
      roughness: 0.55,
      metalness: 0.15,
    })
  );
  tower.position.y = height / 2;
  tower.castShadow = true;
  tower.receiveShadow = true;
  bldg.add(tower);

  // 3. Corner Art Deco Vertical Pilasters
  for (const cx of [-width / 2, width / 2]) {
    for (const cz of [-depth / 2, depth / 2]) {
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, height + 0.4, 0.45),
        trimStoneMat
      );
      fin.position.set(cx, height / 2, cz);
      bldg.add(fin);
    }
  }

  // 4. Mid-Tower Cornice Ledge & Stepped Ziggurat Penthouse Crown + Neon Cornice
  const midLedge = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.32, 0.24, depth + 0.32),
    trimStoneMat
  );
  midLedge.position.y = height * 0.52;
  bldg.add(midLedge);

  const neonBand = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.4, 0.26, depth + 0.4),
    neonMat
  );
  neonBand.position.y = height + 0.12;
  bldg.add(neonBand);

  const crown1 = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.76, 1.05, depth * 0.76),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.35 })
  );
  crown1.position.y = height + 0.72;
  bldg.add(crown1);

  const crown2 = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.45, 0.85, depth * 0.45),
    trimStoneMat
  );
  crown2.position.y = height + 1.55;
  bldg.add(crown2);

  if (hasHelipad) {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.2, 0.18, 20),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 })
    );
    pad.position.set(0, height + 2.02, 0);
    bldg.add(pad);
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.55, 24), neonMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, height + 2.13, 0);
    bldg.add(ring);
  }

  // 5. Entrance Portico Pillars & Neon Canopy (kept shallow on mansion so garden stays clear)
  if (isMansion) {
    for (const px of [-2.4, 2.4]) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.28, 3.2, 12),
        trimStoneMat
      );
      col.position.set(px, 1.6, depth / 2 + 0.45);
      bldg.add(col);
    }
    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.28, 1.15),
      trimStoneMat
    );
    cornice.position.set(0, 3.3, depth / 2 + 0.45);
    bldg.add(cornice);
  } else {
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.42, 0.2, 1.45),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.6 })
    );
    canopy.position.set(0, 2.85, depth / 2 + 0.72);
    bldg.add(canopy);

    const canopyNeon = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.44, 0.08, 1.5),
      neonMat
    );
    canopyNeon.position.set(0, 2.96, depth / 2 + 0.72);
    bldg.add(canopyNeon);
  }

  // 6. Glowing Vice City Marquee Sign
  const signW = Math.min(width * 0.76, 9.5);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(signW, 2.2),
    new THREE.MeshBasicMaterial({ map: signTexture })
  );
  sign.position.set(0, Math.min(height - 1.4, 5.6), depth / 2 + 0.24);
  bldg.add(sign);

  void label;
  return bldg;
}

export function createPlazaFountainModel(): THREE.Group {
  const f = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.35,
    metalness: 0.12,
  });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x0891b2,
    emissiveIntensity: 0.65,
    roughness: 0.12,
    metalness: 0.45,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf5a623,
    emissive: 0xb45309,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.85,
  });

  const baseRim = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.8, 0.65, 24), marbleMat);
  baseRim.position.y = 0.32;
  f.add(baseRim);

  const lowerWater = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.12, 24), waterMat);
  lowerWater.position.y = 0.64;
  f.add(lowerWater);

  const midPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.0, 1.6, 16), marbleMat);
  midPillar.position.y = 1.15;
  f.add(midPillar);

  const upperBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 0.9, 0.45, 20), marbleMat);
  upperBowl.position.y = 1.95;
  f.add(upperBowl);

  const upperWater = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.08, 20), waterMat);
  upperWater.position.y = 2.18;
  f.add(upperWater);

  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.1, 12), goldMat);
  spire.position.y = 2.75;
  f.add(spire);

  return f;
}

export function createStreetLampModel(): THREE.Group {
  const lamp = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.35,
    metalness: 0.8,
  });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfbbf24,
    emissiveIntensity: 1.9,
  });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 5.2, 8), ironMat);
  pole.position.y = 2.6;
  lamp.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 0.1), ironMat);
  arm.position.y = 5.05;
  lamp.add(arm);

  for (const bx of [-0.72, 0.72]) {
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), bulbMat);
    globe.position.set(bx, 5.25, 0);
    lamp.add(globe);
  }
  return lamp;
}

export function createOceanPierModel(): THREE.Group {
  const pier = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4c35, roughness: 0.88 });
  const neonMat = new THREE.MeshBasicMaterial({ color: 0xff4d94 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(24, 0.35, 5.2), woodMat);
  deck.position.set(12, 0.75, 0);
  pier.add(deck);

  for (let px = 2; px <= 22; px += 5) {
    for (const pz of [-2.2, 2.2]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 1.8, 8), woodMat);
      post.position.set(px, 0.4, pz);
      pier.add(post);
    }
  }

  const arch = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 5.4), neonMat);
  arch.position.set(1.5, 2.2, 0);
  pier.add(arch);

  return pier;
}

export function createLifeguardTowerModel(): THREE.Group {
  const tower = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xff4d94, roughness: 0.45 });
  const cyanMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45 });

  for (const [lx, lz] of [
    [-0.9, -0.9],
    [0.9, -0.9],
    [-0.9, 0.9],
    [0.9, 0.9],
  ]) {
    const stilt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.8, 0.16), woodMat);
    stilt.position.set(lx, 0.9, lz);
    tower.add(stilt);
  }

  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18, 2.4), woodMat);
  deck.position.y = 1.8;
  tower.add(deck);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.6, 1.75), pinkMat);
  cabin.position.y = 2.68;
  tower.add(cabin);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.7, 4), cyanMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 3.82;
  tower.add(roof);

  return tower;
}

export function createNeonBillboardModel(texture: THREE.Texture): THREE.Group {
  const bb = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.45,
    metalness: 0.8,
  });

  for (const px of [-2.4, 2.4]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 5.2, 8), steelMat);
    leg.position.set(px, 2.6, 0);
    bb.add(leg);
  }

  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(8.2, 4.1, 0.28), steelMat);
  boardFrame.position.set(0, 6.2, 0);
  bb.add(boardFrame);

  const faceMat = new THREE.MeshBasicMaterial({ map: texture });
  const faceFront = new THREE.Mesh(new THREE.PlaneGeometry(7.9, 3.85), faceMat);
  faceFront.position.set(0, 6.2, 0.16);
  bb.add(faceFront);

  const faceBack = new THREE.Mesh(new THREE.PlaneGeometry(7.9, 3.85), faceMat);
  faceBack.rotation.y = Math.PI;
  faceBack.position.set(0, 6.2, -0.16);
  bb.add(faceBack);

  return bb;
}

export function createLuxuryBedModel(): THREE.Group {
  const bed = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x3b2316, roughness: 0.45, metalness: 0.15 });
  const velvetMat = new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.72 });
  const sheetMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5a623, roughness: 0.22, metalness: 0.88 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.42, 3.8), frameMat);
  base.position.y = 0.21;
  bed.add(base);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.34, 3.5), sheetMat);
  mattress.position.set(0, 0.54, 0.05);
  bed.add(mattress);

  const duvet = new THREE.Mesh(new THREE.BoxGeometry(4.16, 0.16, 2.35), velvetMat);
  duvet.position.set(0, 0.68, 0.56);
  bed.add(duvet);

  const goldRunner = new THREE.Mesh(new THREE.BoxGeometry(4.18, 0.04, 0.65), goldMat);
  goldRunner.position.set(0, 0.77, 1.18);
  bed.add(goldRunner);

  const headboard = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.85, 0.28), velvetMat);
  headboard.position.set(0, 1.0, -1.78);
  bed.add(headboard);

  const headTrim = new THREE.Mesh(new THREE.BoxGeometry(4.65, 0.12, 0.32), goldMat);
  headTrim.position.set(0, 1.94, -1.78);
  bed.add(headTrim);

  // Tufted luxury headboard panel grooves
  for (const tx of [-1.5, -0.5, 0.5, 1.5]) {
    const tuft = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.45, 0.08), velvetMat);
    tuft.position.set(tx, 1.1, -1.62);
    bed.add(tuft);
  }

  for (const px of [-1.05, 1.05]) {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 0.7), sheetMat);
    pillow.position.set(px, 0.82, -1.25);
    pillow.rotation.x = 0.18;
    const throwPillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.24, 0.42),
      goldMat
    );
    throwPillow.position.set(px, 0.88, -0.82);
    throwPillow.rotation.x = 0.35;
    bed.add(pillow, throwPillow);
  }

  for (const nx of [-2.65, 2.65]) {
    const table = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.62, 0.75), frameMat);
    table.position.set(nx, 0.31, -1.45);
    bed.add(table);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.26, 8), goldMat);
    stem.position.set(nx, 0.74, -1.45);
    const lamp = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.34, 10),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf5a623, emissiveIntensity: 1.05 })
    );
    lamp.position.set(nx, 0.98, -1.45);
    bed.add(stem, lamp);
  }

  return bed;
}

export function createLuxuryJacuzziModel(): THREE.Group {
  const spa = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.22, metalness: 0.12 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf5a623, roughness: 0.2, metalness: 0.88 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.55,
    roughness: 0.12,
    metalness: 0.35,
  });

  const rim = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.68, 2.2), marbleMat);
  rim.position.y = 0.34;
  spa.add(rim);

  const water = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.12, 1.72), waterMat);
  water.position.y = 0.66;
  spa.add(water);

  const goldBand = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.08, 2.26), trimMat);
  goldBand.position.y = 0.62;
  spa.add(goldBand);

  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.4, 12), trimMat);
  column.position.set(1.25, 1.2, -0.75);
  spa.add(column);

  const rainHead = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 16), trimMat);
  rainHead.position.set(0.95, 2.38, -0.55);
  spa.add(rainHead);

  return spa;
}

export function createChandelierModel(): THREE.Group {
  const chand = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5a623, roughness: 0.18, metalness: 0.92 });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfde68a,
    emissiveIntensity: 1.5,
    roughness: 0.1,
  });

  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8), goldMat);
  rod.position.y = 0.55;
  chand.add(rod);

  const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 8, 24), goldMat);
  ringOuter.rotation.x = Math.PI / 2;
  chand.add(ringOuter);

  const ringInner = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 8, 20), goldMat);
  ringInner.rotation.x = Math.PI / 2;
  ringInner.position.y = -0.25;
  chand.add(ringInner);

  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), crystalMat);
    bulb.position.set(Math.cos(a) * 0.95, 0.12, Math.sin(a) * 0.95);
    chand.add(bulb);
  }

  return chand;
}

export interface EmergencyVehicleRig extends VehicleRig {
  redLight: THREE.Mesh;
  blueLight: THREE.Mesh;
}

export function createPoliceCarModel(shadowTexture?: THREE.Texture): EmergencyVehicleRig {
  const baseRig = createVehicleModel({
    color: '#0f172a',
    accent: '#f8fafc',
    catalogId: 'car-bmw',
    shadowTexture,
  });
  const body = baseRig.group.getObjectByName('proceduralBody') || baseRig.group;

  // White police doors panel & lightbar
  const doorStripe = new THREE.Mesh(
    new THREE.BoxGeometry(2.14, 0.42, 1.7),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
  );
  doorStripe.position.set(0, 0.54, 0);
  body.add(doorStripe);

  const barBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.38, 0.12, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 })
  );
  barBase.position.set(0, 1.18, -0.15);
  body.add(barBase);

  const redLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.16, 0.34),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  redLight.position.set(-0.34, 1.24, -0.15);
  body.add(redLight);

  const blueLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.16, 0.34),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  blueLight.position.set(0.34, 1.24, -0.15);
  body.add(blueLight);

  return { ...baseRig, redLight, blueLight };
}

export function createAmbulanceModel(shadowTexture?: THREE.Texture): EmergencyVehicleRig {
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];

  if (shadowTexture) {
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 6.2),
      new THREE.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        opacity: 0.56,
        depthWrite: false,
      })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.02;
    group.add(shadow);
  }

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.12 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, emissive: 0x7f1d1d, emissiveIntensity: 0.25 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.88 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.88 });

  const box = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.65, 3.65), whiteMat);
  box.position.set(0, 1.28, -0.65);
  box.castShadow = true;
  group.add(box);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.15, 1.45), whiteMat);
  cab.position.set(0, 1.0, 1.75);
  cab.castShadow = true;
  group.add(cab);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.55, 0.14), glassMat);
  windshield.position.set(0, 1.26, 2.46);
  windshield.rotation.x = 0.2;
  group.add(windshield);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.39, 0.22, 3.68), redMat);
  stripe.position.set(0, 0.95, -0.65);
  group.add(stripe);

  // Medical cross on roof & sides
  for (const sx of [-1.19, 1.19]) {
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.58, 0.18), redMat);
    vBar.position.set(sx, 1.52, -0.65);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.58), redMat);
    hBar.position.set(sx, 1.52, -0.65);
    group.add(vBar, hBar);
  }

  const redLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.18, 0.36),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  redLight.position.set(-0.42, 2.18, 0.9);
  group.add(redLight);

  const blueLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.18, 0.36),
    new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
  );
  blueLight.position.set(0.42, 2.18, 0.9);
  group.add(blueLight);

  const wheelGeo = new THREE.CylinderGeometry(0.44, 0.44, 0.3, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [
    [-1.12, 1.65],
    [1.12, 1.65],
    [-1.12, -1.55],
    [1.12, -1.55],
  ]) {
    const w = new THREE.Mesh(wheelGeo, tireMat);
    w.position.set(wx, 0.44, wz);
    wheels.push(w);
    group.add(w);
  }

  return { group, wheels, redLight, blueLight };
}

export function createWeaponMesh(kind: 'pistol' | 'rifle'): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.32, metalness: 0.85 });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.7 });

  if (kind === 'pistol') {
    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.28), steelMat);
    slide.position.set(0, 0.04, 0.12);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.14, 0.08), gripMat);
    grip.position.set(0, -0.04, 0.03);
    grip.rotation.x = 0.24;
    g.add(slide, grip);
  } else {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.1, 0.56), steelMat);
    body.position.set(0, 0.04, 0.22);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 8), steelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.05, 0.6);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.16, 0.08), gripMat);
    mag.position.set(0, -0.06, 0.24);
    mag.rotation.x = -0.18;
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.22), gripMat);
    stock.position.set(0, 0.02, -0.12);
    g.add(body, barrel, mag, stock);
  }
  return g;
}

export function createLuxuryChairModel(): THREE.Group {
  const chair = new THREE.Group();
  const velvetMat = new THREE.MeshStandardMaterial({
    color: 0x0f766e,
    roughness: 0.62,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf5a623,
    roughness: 0.2,
    metalness: 0.9,
  });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.18, 0.9), velvetMat);
  seat.position.y = 0.44;
  seat.castShadow = true;
  chair.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 0.18), velvetMat);
  back.position.set(0, 0.82, -0.36);
  back.castShadow = true;
  chair.add(back);

  for (const sx of [-0.42, 0.42]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.82), velvetMat);
    arm.position.set(sx, 0.62, -0.02);
    chair.add(arm);
  }

  for (const [lx, lz] of [
    [-0.38, -0.36],
    [0.38, -0.36],
    [-0.38, 0.36],
    [0.38, 0.36],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.022, 0.36, 8), goldMat);
    leg.position.set(lx, 0.18, lz);
    chair.add(leg);
  }

  return chair;
}

export interface GardenGateRig {
  group: THREE.Group;
  leftPivot: THREE.Group;
  rightPivot: THREE.Group;
}

export function createGardenGateModel(): GardenGateRig {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.35,
    metalness: 0.78,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf5a623,
    roughness: 0.2,
    metalness: 0.92,
  });

  for (const px of [-1.75, 1.75]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 2.35, 0.46), stoneMat);
    pillar.position.set(px, 1.175, 0);
    pillar.castShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.56), goldMat);
    cap.position.set(px, 2.4, 0);
    const lantern = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfde68a })
    );
    lantern.position.set(px, 2.62, 0);
    group.add(pillar, cap, lantern);
  }

  const buildLeaf = (dir: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(dir * -1.5, 0, 0);
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.09, 0.08), ironMat);
    railTop.position.set(dir * 0.73, 1.78, 0);
    const railBot = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.1, 0.08), ironMat);
    railBot.position.set(dir * 0.73, 0.25, 0);
    pivot.add(railTop, railBot);

    for (let i = 0; i < 6; i++) {
      const bx = dir * (0.14 + i * 0.24);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.68, 6), ironMat);
      bar.position.set(bx, 1.05, 0);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 6), goldMat);
      tip.position.set(bx, 1.94, 0);
      pivot.add(bar, tip);
    }
    return pivot;
  };

  const leftPivot = buildLeaf(1);
  const rightPivot = buildLeaf(-1);
  group.add(leftPivot, rightPivot);

  return { group, leftPivot, rightPivot };
}

export function createSwimmingPoolModel(causticTex?: THREE.Texture): {
  group: THREE.Group;
  waterMesh: THREE.Mesh;
} {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42 });
  const tileMat = new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.28 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    map: causticTex ?? null,
    transparent: true,
    opacity: 0.86,
    roughness: 0.08,
    metalness: 0.2,
    emissive: 0x0284c7,
    emissiveIntensity: 0.22,
  });

  // Stone coping deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.14, 11.4), stoneMat);
  deck.position.y = 0.07;
  deck.receiveShadow = true;
  group.add(deck);

  // Inner pool liner rim
  const rim = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.16, 9.6), tileMat);
  rim.position.y = 0.08;
  group.add(rim);

  // Animated water surface
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 9.2), waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.y = 0.18;
  group.add(waterMesh);

  // Chrome ladder
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.15 });
  for (const lz of [-3.6, -4.1]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 8), chromeMat);
    rail.position.set(2.85, 0.55, lz);
    group.add(rail);
  }

  // Diving board at north end
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 1.8), stoneMat);
  board.position.set(0, 0.36, -5.0);
  group.add(board);

  // Pair of luxury sun loungers + parasol umbrella
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 });
  const umbrellaMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6, side: THREE.DoubleSide });
  for (const lz of [-2.0, 2.0]) {
    const lounger = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.24, 2.0), woodMat);
    lounger.position.set(-4.6, 0.2, lz);
    lounger.castShadow = true;
    group.add(lounger);
  }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 8), chromeMat);
  pole.position.set(-4.6, 1.35, 0);
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.65, 0.65, 8), umbrellaMat);
  canopy.position.set(-4.6, 2.55, 0);
  group.add(pole, canopy);

  return { group, waterMesh };
}

export function createKitchenSuiteModel(): THREE.Group {
  const g = new THREE.Group();
  const cabinetMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.15 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.18, metalness: 0.08 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.88 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.9 });

  // Main marble countertop
  const counter = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.95, 2.1), cabinetMat);
  counter.position.set(0, 0.48, -3.5);
  counter.castShadow = true;
  counter.receiveShadow = true;
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.1, 2.25), marbleMat);
  counterTop.position.set(0, 0.98, -3.5);
  g.add(counter, counterTop);

  // Stovetop & extraction hood + Stainless Cooking Pots
  const stove = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 1.5), glassMat);
  stove.position.set(-1.4, 1.05, -3.5);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 1.6), steelMat);
  hood.position.set(-1.4, 2.85, -3.5);
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.4, 0.8), steelMat);
  chimney.position.set(-1.4, 3.6, -3.5);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.34, 12), steelMat);
  pot.position.set(-1.85, 1.24, -3.45);
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.14, 12), cabinetMat);
  pan.position.set(-0.95, 1.15, -3.55);
  g.add(stove, hood, chimney, pot, pan);

  // Double-door luxury stainless refrigerator
  const fridge = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.4, 1.9), steelMat);
  fridge.position.set(4.8, 1.7, -3.5);
  fridge.castShadow = true;
  g.add(fridge);

  // Dining table, fruit bowl centerpiece & 4 designer chairs in front
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.14, 3.6), marbleMat);
  tableTop.position.set(0, 0.96, 4.4);
  tableTop.castShadow = true;
  const tableBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.88, 1.4), cabinetMat);
  tableBase.position.set(0, 0.45, 4.4);
  const fruitBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.32, 0.22, 12), steelMat);
  fruitBowl.position.set(0, 1.12, 4.4);
  const apple1 = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
  );
  apple1.position.set(-0.15, 1.24, 4.4);
  const orange1 = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 })
  );
  orange1.position.set(0.16, 1.24, 4.45);
  g.add(tableTop, tableBase, fruitBowl, apple1, orange1);

  const chairMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55 });
  for (const [cx, cz] of [
    [-2.0, 2.1],
    [2.0, 2.1],
    [-2.0, 6.7],
    [2.0, 6.7],
  ]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.95), chairMat);
    seat.position.set(cx, 0.52, cz);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.12), chairMat);
    back.position.set(cx, 0.92, cz + (cz > 4.4 ? 0.42 : -0.42));
    g.add(seat, back);
  }

  return g;
}

export function createLuxuryBathroomSuiteModel(): {
  group: THREE.Group;
  showerWater: THREE.Mesh;
} {
  const g = new THREE.Group();
  const porcelainMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18, metalness: 0.08 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.15, metalness: 0.92 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.34,
    roughness: 0.06,
    metalness: 0.1,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48 });

  // Toilet (top-left of bath suite)
  const toiletGroup = new THREE.Group();
  toiletGroup.position.set(-7.8, 0, -6.2);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.34, 0.62, 14), porcelainMat);
  bowl.position.y = 0.31;
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.08, 14), porcelainMat);
  seat.position.y = 0.64;
  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.78, 0.36), porcelainMat);
  tank.position.set(0, 0.78, -0.34);
  toiletGroup.add(bowl, seat, tank);
  g.add(toiletGroup);

  // Double vanity sink + backlit mirror (bottom-left of bath suite)
  const vanityGroup = new THREE.Group();
  vanityGroup.position.set(-3.2, 0, 7.6);
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.96, 1.9), woodMat);
  cabinet.position.y = 0.48;
  const basin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.18, 1.3), porcelainMat);
  basin.position.set(-1.6, 0.98, 0);
  const basin2 = basin.clone();
  basin2.position.x = 1.6;
  const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.34, 8), chromeMat);
  faucet.position.set(-1.6, 1.15, -0.5);
  const faucet2 = faucet.clone();
  faucet2.position.x = 1.6;
  const mirror = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 1.8, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, metalness: 0.92, roughness: 0.08, emissive: 0x38bdf8, emissiveIntensity: 0.25 })
  );
  mirror.position.set(0, 2.2, 0.7);
  const mirrorHalo = new THREE.Mesh(
    new THREE.BoxGeometry(6.42, 1.98, 0.05),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd })
  );
  mirrorHalo.position.set(0, 2.2, 0.74);
  const towelMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 });
  for (let t = 0; t < 2; t++) {
    const towel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.65, 10), towelMat);
    towel.rotation.z = Math.PI / 2;
    towel.position.set(-2.9 + t * 0.45, 1.12, -0.35);
    vanityGroup.add(towel);
  }
  vanityGroup.add(cabinet, basin, basin2, faucet, faucet2, mirror, mirrorHalo);
  g.add(vanityGroup);

  // Freestanding oval soaking bathtub (top-right of bath suite)
  const tubGroup = new THREE.Group();
  tubGroup.position.set(7.6, 0, -4.6);
  const tubOuter = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.95, 7.2), porcelainMat);
  tubOuter.position.y = 0.48;
  tubOuter.castShadow = true;
  const tubWater = new THREE.Mesh(
    new THREE.PlaneGeometry(3.9, 6.4),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75, roughness: 0.1 })
  );
  tubWater.rotation.x = -Math.PI / 2;
  tubWater.position.y = 0.97;
  tubGroup.add(tubOuter, tubWater);
  g.add(tubGroup);

  // Walk-in glass rain shower booth (bottom-right of bath suite)
  const showerGroup = new THREE.Group();
  showerGroup.position.set(6.8, 0, 5.8);
  const tray = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.14, 5.4), porcelainMat);
  tray.position.y = 0.07;
  const glassWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.9, 5.4), glassMat);
  glassWall.position.set(-3.05, 1.5, 0);
  const showerHead = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 12), chromeMat);
  showerHead.position.set(0.6, 2.85, 0);
  const showerWater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.55, 2.5, 10, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
  );
  showerWater.position.set(0.6, 1.5, 0);
  showerWater.visible = false;
  showerGroup.add(tray, glassWall, showerHead, showerWater);
  g.add(showerGroup);

  return { group: g, showerWater };
}

export function createWalkInWardrobeModel(): THREE.Group {
  const g = new THREE.Group();
  const oakMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.52 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.88, roughness: 0.22 });
  const suitColors = [0x111827, 0x1d4ed8, 0x991b1b, 0xf8fafc, 0x0f766e, 0xf59e0b];

  const backUnit = new THREE.Mesh(new THREE.BoxGeometry(10.8, 3.2, 1.8), oakMat);
  backUnit.position.set(0, 1.6, -0.6);
  backUnit.castShadow = true;
  g.add(backUnit);

  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 9.6, 8), chromeMat);
  rail.rotation.z = Math.PI / 2;
  rail.position.set(0, 2.35, 0.45);
  g.add(rail);

  for (let i = 0; i < 6; i++) {
    const suit = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 1.35, 0.45),
      new THREE.MeshStandardMaterial({ color: suitColors[i], roughness: 0.65 })
    );
    suit.position.set(-4.0 + i * 1.6, 1.65, 0.45);
    g.add(suit);
  }

  return g;
}

export function createGamingRoomModel(): THREE.Group {
  const g = new THREE.Group();
  const deskMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.32, metalness: 0.5 });
  const neonMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 });
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.75,
  });

  const desk = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.9, 2.8), deskMat);
  desk.position.set(0, 0.45, 0);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(8.85, 0.08, 2.85), neonMat);
  strip.position.set(0, 0.92, 0);
  const monitor1 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.5, 0.12), screenMat);
  monitor1.position.set(-1.6, 1.85, 0.4);
  const monitor2 = monitor1.clone();
  monitor2.position.x = 1.6;
  const chair = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, 1.0), new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.5 }));
  chair.position.set(0, 0.72, -1.9);

  // Arcade cabinet beside desk
  const arcade = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.0, 2.0), deskMat);
  arcade.position.set(-6.4, 1.5, -4.4);
  const arcadeScreen = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.1, 0.1), screenMat);
  arcadeScreen.position.set(-6.4, 2.0, -3.38);
  g.add(desk, strip, monitor1, monitor2, chair, arcade, arcadeScreen);
  return g;
}

export function createHomeOfficeModel(): THREE.Group {
  const g = new THREE.Group();
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.42 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 });
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.55,
  });

  const desk = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.96, 3.2), walnutMat);
  desk.position.set(0, 0.48, 0);
  desk.castShadow = true;
  const monitor = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 0.1), screenMat);
  monitor.position.set(0, 1.75, 0.3);
  const execChair = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.6, 1.1), leatherMat);
  execChair.position.set(0, 0.8, 2.2);
  g.add(desk, monitor, execChair);
  return g;
}

export function createGarageDoorModel(): {
  group: THREE.Group;
  doorPanel: THREE.Mesh;
} {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.75 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.6 });

  for (const fx of [-2.4, 2.4]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 0.45), frameMat);
    post.position.set(fx, 1.6, 0);
    group.add(post);
  }
  const header = new THREE.Mesh(new THREE.BoxGeometry(5.15, 0.38, 0.45), frameMat);
  header.position.set(0, 3.25, 0);
  group.add(header);

  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(4.45, 2.95, 0.16), doorMat);
  doorPanel.position.set(0, 1.5, 0);
  doorPanel.castShadow = true;
  group.add(doorPanel);

  return { group, doorPanel };
}

export function createAirportSetModel(runwayTex?: THREE.Texture): THREE.Group {
  const g = new THREE.Group();

  // Runway surface (660x200 world -> 52.8 x 16.0 three units)
  const runway = new THREE.Mesh(
    new THREE.PlaneGeometry(52.8, 16.0),
    new THREE.MeshStandardMaterial({
      map: runwayTex ?? null,
      color: runwayTex ? 0xffffff : 0x1f2937,
      roughness: 0.75,
    })
  );
  runway.rotation.x = -Math.PI / 2;
  runway.position.y = 0.045;
  runway.receiveShadow = true;
  g.add(runway);

  // Edge runway approach lights
  const lightMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  for (let rx = -24; rx <= 24; rx += 6) {
    for (const rz of [-7.8, 7.8]) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), lightMat);
      bulb.position.set(rx, 0.22, rz);
      g.add(bulb);
    }
  }

  // Control Tower beside runway north edge
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.35,
    roughness: 0.1,
    metalness: 0.8,
  });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.3, 18, 10), concreteMat);
  shaft.position.set(-22, 9, -12.5);
  shaft.castShadow = true;
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 2.6, 3.2, 10), glassMat);
  cab.position.set(-22, 19.2, -12.5);
  const radar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, 0.5), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  radar.position.set(-22, 21.4, -12.5);
  g.add(shaft, cab, radar);

  // Commercial Jetliner parked on west apron of runway
  const jet = new THREE.Group();
  jet.position.set(14, 0, 0);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.35 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 });

  const fuselage = new THREE.Mesh(new THREE.CapsuleGeometry(1.55, 13.5, 8, 14), bodyMat);
  fuselage.rotation.z = Math.PI / 2;
  fuselage.position.y = 2.6;
  fuselage.castShadow = true;
  const wing = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, 15.6), bodyMat);
  wing.position.set(0.4, 2.25, 0);
  wing.castShadow = true;
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.6, 0.26), stripeMat);
  tailFin.position.set(6.8, 4.4, 0);
  const hStab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 5.2), bodyMat);
  hStab.position.set(6.8, 2.9, 0);
  for (const ez of [-3.6, 3.6]) {
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 2.1, 10), stripeMat);
    eng.rotation.z = Math.PI / 2;
    eng.position.set(-0.2, 1.7, ez);
    jet.add(eng);
  }
  jet.add(fuselage, wing, tailFin, hStab);
  g.add(jet);

  return g;
}

export function createPetrolStationModel(): THREE.Group {
  const g = new THREE.Group();
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35, metalness: 0.2 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const pumpMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 });

  const roof = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.65, 8.0), canopyMat);
  roof.position.set(0, 4.6, 0);
  roof.castShadow = true;
  g.add(roof);

  for (const [px, pz] of [
    [-5.4, -2.8],
    [5.4, -2.8],
    [-5.4, 2.8],
    [5.4, 2.8],
  ]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 4.4, 8), whiteMat);
    col.position.set(px, 2.2, pz);
    g.add(col);
  }

  for (const fx of [-2.4, 2.4]) {
    const island = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 1.4), whiteMat);
    island.position.set(fx, 0.11, 0);
    const dispenser = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.65, 0.75), pumpMat);
    dispenser.position.set(fx, 0.95, 0);
    g.add(island, dispenser);
  }

  return g;
}

export function createPlaygroundParkModel(): THREE.Group {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
  const slideMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
  const benchMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });

  // Swing set frame
  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.2, 8), frameMat);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.set(-2.5, 2.6, 0);
  g.add(topBar);
  for (const lx of [-4.4, -0.6]) {
    const legA = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.8, 8), frameMat);
    legA.position.set(lx, 1.3, 0.55);
    legA.rotation.x = -0.22;
    const legB = legA.clone();
    legB.position.z = -0.55;
    legB.rotation.x = 0.22;
    g.add(legA, legB);
  }

  // Slide
  const tower = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 1.2), frameMat);
  tower.position.set(2.8, 1.1, -0.4);
  const chute = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 3.2), slideMat);
  chute.position.set(2.8, 1.1, 1.4);
  chute.rotation.x = 0.58;
  g.add(tower, chute);

  // Park bench
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 0.8), benchMat);
  bench.position.set(0, 0.25, 3.2);
  g.add(bench);

  return g;
}

export function createResidentialVillaModel(
  wallColor: string,
  roofColor: string
): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.52 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.42 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, metalness: 0.78 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(14.5, 5.2, 11.2), wallMat);
  base.position.y = 2.6;
  base.castShadow = true;
  base.receiveShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(9.6, 2.6, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 6.5;
  roof.castShadow = true;
  const porch = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.8, 1.8), glassMat);
  porch.position.set(0, 1.4, -5.8);
  g.add(base, roof, porch);
  return g;
}

export function createTrafficSpecialModel(
  kind: 'bus' | 'truck' | 'firetruck',
  shadowTexture?: THREE.Texture
): VehicleRig {
  const group = new THREE.Group();
  const body = new THREE.Group();
  const wheels: THREE.Mesh[] = [];
  group.add(body);

  if (shadowTexture) {
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, kind === 'bus' ? 7.8 : 7.0),
      new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, opacity: 0.55, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.02;
    group.add(shadow);
  }

  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.88 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.88 });

  if (kind === 'bus') {
    const busMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.15 });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.45, 2.35, 6.8), busMat);
    hull.position.y = 1.55;
    hull.castShadow = true;
    const windows = new THREE.Mesh(new THREE.BoxGeometry(2.49, 0.85, 5.8), glassMat);
    windows.position.set(0, 2.0, 0.1);
    body.add(hull, windows);
  } else if (kind === 'truck') {
    const cabMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.25 });
    const cargoMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 });
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.0, 2.0), cabMat);
    cab.position.set(0, 1.35, 2.1);
    cab.castShadow = true;
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(2.45, 2.4, 4.4), cargoMat);
    cargo.position.set(0, 1.6, -1.2);
    cargo.castShadow = true;
    const wind = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.72, 0.12), glassMat);
    wind.position.set(0, 1.85, 3.1);
    body.add(cab, cargo, wind);
  } else {
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.2 });
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.85 });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.95, 6.2), redMat);
    hull.position.y = 1.38;
    hull.castShadow = true;
    const ladder = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.22, 4.8), silverMat);
    ladder.position.set(0, 2.48, -0.4);
    const beacon = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.2, 0.35), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    beacon.position.set(0, 2.46, 2.3);
    body.add(hull, ladder, beacon);
  }

  const wheelGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.32, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [
    [-1.18, 2.1],
    [1.18, 2.1],
    [-1.18, -2.0],
    [1.18, -2.0],
  ]) {
    const w = new THREE.Mesh(wheelGeo, tireMat);
    w.position.set(wx, 0.46, wz);
    wheels.push(w);
    group.add(w);
  }

  return { group, wheels };
}

export function createCloudClusterModel(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0,
    transparent: true,
    opacity: 0.88,
  });
  const puffs: [number, number, number, number][] = [
    [0, 0, 0, 3.2],
    [-2.4, -0.4, 0.4, 2.4],
    [2.5, -0.3, -0.3, 2.5],
    [0.8, 0.5, 1.4, 2.1],
  ];
  for (const [px, py, pz, r] of puffs) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), mat);
    mesh.position.set(px, py, pz);
    mesh.scale.y = 0.58;
    g.add(mesh);
  }
  return g;
}

export function createGrandStaircaseModel(): THREE.Group {
  const g = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5a623, roughness: 0.22, metalness: 0.88 });
  const carpetMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.78 });
  const padMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });

  // Central Lift / Elevator Pad
  const liftBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 2.8), goldMat);
  liftBase.position.set(0, 0.07, 0.8);
  const liftGlow = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.25, 24), padMat);
  liftGlow.rotation.x = -Math.PI / 2;
  liftGlow.position.set(0, 0.16, 0.8);
  g.add(liftBase, liftGlow);

  // Ascending marble steps on left and right wings
  for (const side of [-1, 1]) {
    for (let s = 0; s < 10; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 0.55), marbleMat);
      step.position.set(side * 2.9, 0.14 + s * 0.36, 1.5 - s * 0.48);
      step.castShadow = true;
      const runner = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.56), carpetMat);
      runner.position.set(side * 2.9, 0.3 + s * 0.36, 1.5 - s * 0.48);
      g.add(step, runner);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 5.4), goldMat);
    rail.position.set(side * 1.9, 2.55, -0.6);
    rail.rotation.x = 0.64;
    g.add(rail);
  }
  return g;
}

export interface RgbGamingRoomRig {
  group: THREE.Group;
  rgbMats: THREE.MeshBasicMaterial[];
  capyGroup: THREE.Group;
  goldCapyBadge: THREE.Mesh;
}

export function createRgbGamingRoomModel(screenTex?: THREE.Texture): RgbGamingRoomRig {
  const g = new THREE.Group();
  const rgbMats: THREE.MeshBasicMaterial[] = [];
  const makeRgbMat = (hex: number) => {
    const m = new THREE.MeshBasicMaterial({ color: hex });
    rgbMats.push(m);
    return m;
  };

  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.28, metalness: 0.55 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.32,
    roughness: 0.08,
    metalness: 0.2,
  });
  const screenMat = new THREE.MeshBasicMaterial({
    map: screenTex ?? null,
    color: screenTex ? 0xffffff : 0x38bdf8,
  });

  // RGB Gaming Desk + Underglow Strip + Full-desk RGB Mousepad
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.18, 2.9), darkMat);
  deskTop.position.set(0, 1.05, 0);
  deskTop.castShadow = true;
  const deskRgb = new THREE.Mesh(new THREE.BoxGeometry(9.32, 0.08, 3.0), makeRgbMat(0xec4899));
  deskRgb.position.set(0, 0.94, 0);
  g.add(deskTop, deskRgb);

  for (const lx of [-4.1, 4.1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.0, 2.2), darkMat);
    leg.position.set(lx, 0.5, 0);
    const legGlow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.96, 0.14), makeRgbMat(0x38bdf8));
    legGlow.position.set(lx, 0.5, 1.12);
    g.add(leg, legGlow);
  }

  // Glowing RGB Desk Mat
  const deskMatPad = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.03, 1.35), darkMat);
  deskMatPad.position.set(-0.3, 1.15, 0.45);
  const padEdge = new THREE.Mesh(new THREE.BoxGeometry(5.68, 0.025, 1.42), makeRgbMat(0x22d3ee));
  padEdge.position.set(-0.3, 1.14, 0.45);
  g.add(deskMatPad, padEdge);

  // Triple-Monitor Ultrawide Rig
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.72, 0.28), darkMat);
  stand.position.set(-0.4, 1.48, -0.82);
  g.add(stand);

  const centerMonFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.65, 0.12), darkMat);
  centerMonFrame.position.set(-0.4, 2.15, -0.78);
  const centerMonScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.48), screenMat);
  centerMonScreen.position.set(-0.4, 2.15, -0.71);
  g.add(centerMonFrame, centerMonScreen);

  for (const side of [-1, 1]) {
    const wing = new THREE.Group();
    wing.position.set(-0.4 + side * 2.85, 2.15, -0.52);
    wing.rotation.y = side * -0.42;
    const wf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.55, 0.1), darkMat);
    const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 1.4), screenMat);
    ws.position.z = 0.06;
    const wGlow = new THREE.Mesh(new THREE.BoxGeometry(2.16, 1.6, 0.05), makeRgbMat(side < 0 ? 0xa855f7 : 0x10b981));
    wGlow.position.z = -0.04;
    wing.add(wf, ws, wGlow);
    g.add(wing);
  }

  // Glass Liquid-Cooled Most Expensive RGB PC Tower on Right
  const pcTower = new THREE.Group();
  pcTower.position.set(3.45, 1.9, -0.35);
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.55, 1.75), darkMat);
  const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.35, 1.5), glassMat);
  sideGlass.position.set(-0.58, 0, 0);
  const gpuCore = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 1.05), makeRgbMat(0xf59e0b));
  gpuCore.position.set(-0.15, -0.1, 0);
  pcTower.add(chassis, sideGlass, gpuCore);
  for (let i = 0; i < 3; i++) {
    const fanRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 8, 16), makeRgbMat(0xec4899));
    fanRing.position.set(0, -0.45 + i * 0.45, 0.89);
    pcTower.add(fanRing);
  }
  g.add(pcTower);

  // RGB Mechanical Keyboard + Glowing RGB Keys
  const kbBase = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.07, 0.58), darkMat);
  kbBase.position.set(-0.6, 1.18, 0.45);
  const kbUnder = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.04, 0.64), makeRgbMat(0xa855f7));
  kbUnder.position.set(-0.6, 1.16, 0.45);
  g.add(kbBase, kbUnder);
  const keyHueColors = [0xef4444, 0xf59e0b, 0x10b981, 0x38bdf8, 0xa855f7, 0xec4899];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 6; c++) {
      const key = new THREE.Mesh(
        new THREE.BoxGeometry(0.19, 0.04, 0.13),
        makeRgbMat(keyHueColors[(r + c) % keyHueColors.length])
      );
      key.position.set(-1.18 + c * 0.23, 1.22, 0.28 + r * 0.16);
      g.add(key);
    }
  }

  // RGB Gaming Mouse
  const mouseBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.18, 6, 10), darkMat);
  mouseBody.rotation.x = Math.PI / 2;
  mouseBody.scale.set(1, 1, 0.58);
  mouseBody.position.set(0.65, 1.2, 0.48);
  const mouseRgb = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 6, 14), makeRgbMat(0x38bdf8));
  mouseRgb.rotation.x = Math.PI / 2;
  mouseRgb.scale.set(0.9, 1.35, 1);
  mouseRgb.position.set(0.65, 1.17, 0.48);
  g.add(mouseBody, mouseRgb);

  // RGB Racing Gaming Chair (facing monitors at +Z looking toward -Z)
  const chair = new THREE.Group();
  chair.position.set(-0.35, 0, 2.25);
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.48 });
  const chairAccent = makeRgbMat(0xec4899);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.2, 1.05), chairMat);
  seat.position.y = 0.62;
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.48, 0.2), chairMat);
  back.position.set(0, 1.42, 0.46);
  const headPillow = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.34, 0.22), chairAccent);
  headPillow.position.set(0, 2.02, 0.38);
  const backEdge = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.54, 0.1), chairAccent);
  backEdge.position.set(0, 1.42, 0.54);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.52, 8), darkMat);
  stem.position.y = 0.3;
  const wheelStar = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 5), chairAccent);
  wheelStar.position.y = 0.08;
  chair.add(seat, back, headPillow, backEdge, stem, wheelStar);
  g.add(chair);

  // Hexagonal RGB Wall Light Tiles behind Desk
  for (let i = 0; i < 6; i++) {
    const hex = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 0.08, 6),
      makeRgbMat(keyHueColors[i % keyHueColors.length])
    );
    hex.rotation.x = Math.PI / 2;
    hex.position.set(-2.8 + i * 1.15, 3.3 + (i % 2) * 0.55, -1.65);
    g.add(hex);
  }

  // 3D Capybara ("Capy") Buddy with Tangerine Orange on Head!
  const capyGroup = new THREE.Group();
  capyGroup.position.set(-3.35, 1.16, 0.25);
  const capyFurMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.78 });
  const capySnoutMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.72 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x090d16 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.38 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 });

  const capyBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.42, 8, 12), capyFurMat);
  capyBody.rotation.x = Math.PI / 2;
  capyBody.position.set(0, 0.32, 0);
  const capyHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.52), capyFurMat);
  capyHead.position.set(0, 0.62, 0.32);
  const capySnout = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.24), capySnoutMat);
  capySnout.position.set(0, 0.56, 0.6);
  for (const sx of [-0.14, 0.14]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeMat);
    eye.position.set(sx, 0.69, 0.56);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), capySnoutMat);
    ear.position.set(sx * 1.3, 0.83, 0.14);
    capyGroup.add(eye, ear);
  }
  const orange = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), orangeMat);
  orange.position.set(0, 0.94, 0.32);
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.12), leafMat);
  leaf.position.set(0.04, 1.09, 0.32);
  const goldCapyBadge = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.045, 8, 20),
    new THREE.MeshBasicMaterial({ color: 0xfacc15 })
  );
  goldCapyBadge.rotation.x = Math.PI / 2;
  goldCapyBadge.position.y = 0.04;
  goldCapyBadge.visible = false;
  capyGroup.add(capyBody, capyHead, capySnout, orange, leaf, goldCapyBadge);
  g.add(capyGroup);

  return { group: g, rgbMats, capyGroup, goldCapyBadge };
}

export function createBalconyGalleryModel(width = 34, depth = 7.2): THREE.Group {
  const g = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.32 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    metalness: 0.2,
  });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.18 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5a623, metalness: 0.85, roughness: 0.22 });

  // Outer terrace slab
  const deck = new THREE.Mesh(new THREE.BoxGeometry(width, 0.25, depth), marbleMat);
  deck.position.y = -0.1;
  deck.receiveShadow = true;
  g.add(deck);

  // Glass safety railing along front & sides
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(width - 0.6, 1.25, 0.08), glassMat);
  frontGlass.position.set(0, 0.65, depth / 2 - 0.18);
  const frontRail = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 0.09, 0.14), chromeMat);
  frontRail.position.set(0, 1.32, depth / 2 - 0.18);
  g.add(frontGlass, frontRail);

  for (const sx of [-width / 2 + 0.18, width / 2 - 0.18]) {
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.25, depth - 0.4), glassMat);
    sideGlass.position.set(sx, 0.65, 0);
    const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, depth - 0.2), chromeMat);
    sideRail.position.set(sx, 1.32, 0);
    g.add(sideGlass, sideRail);
  }

  for (let px = -width / 2 + 0.3; px <= width / 2 - 0.2; px += 4.2) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.32, 8), chromeMat);
    post.position.set(px, 0.66, depth / 2 - 0.18);
    g.add(post);
  }

  // City View Telescope in center-front of balcony
  const tripod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.32, 1.25, 8), chromeMat);
  tripod.position.set(-1.5, 0.62, depth / 2 - 1.2);
  const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 1.15, 12), goldMat);
  scope.rotation.x = Math.PI / 2 - 0.25;
  scope.position.set(-1.5, 1.35, depth / 2 - 1.0);
  g.add(tripod, scope);

  return g;
}

export function createTerraceRvModel(): THREE.Group {
  const rv = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.18 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.32, metalness: 0.45 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.85 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.88 });
  const awningMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.6, side: THREE.DoubleSide });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.55, 2.8), bodyMat);
  hull.position.set(0, 1.65, 0);
  hull.castShadow = true;
  const roofPod = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.32, 1.8), bodyMat);
  roofPod.position.set(-0.6, 3.08, 0);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(7.26, 0.34, 2.86), stripeMat);
  stripe.position.set(0, 1.28, 0);
  const winFront = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 2.2), darkMat);
  winFront.position.set(3.58, 2.0, 0);
  const winSide = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.78, 2.88), darkMat);
  winSide.position.set(-0.4, 2.0, 0);
  const awning = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.9), awningMat);
  awning.rotation.x = Math.PI / 2 + 0.22;
  awning.position.set(-0.3, 2.55, 2.25);
  rv.add(hull, roofPod, stripe, winFront, winSide, awning);

  const wGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.3, 14);
  wGeo.rotateX(Math.PI / 2);
  for (const [wx, wz] of [
    [-2.2, 1.35],
    [2.2, 1.35],
    [-2.2, -1.35],
    [2.2, -1.35],
  ]) {
    const w = new THREE.Mesh(wGeo, tireMat);
    w.position.set(wx, 0.45, wz);
    rv.add(w);
  }
  return rv;
}

export interface ExpressTrainRig {
  group: THREE.Group;
  wheels: THREE.Mesh[];
}

export function createExpressTrainModel(): ExpressTrainRig {
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.28, metalness: 0.35 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.72 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5a623, roughness: 0.22, metalness: 0.88 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.65,
    roughness: 0.15,
  });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.85 });

  // Forward Locomotive (+Z front)
  const loco = new THREE.Mesh(new THREE.BoxGeometry(2.85, 2.55, 6.2), redMat);
  loco.position.set(0, 1.68, 3.8);
  loco.castShadow = true;
  const nose = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.65, 1.4), goldMat);
  nose.position.set(0, 1.35, 7.2);
  nose.rotation.x = 0.22;
  const wind = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 0.14), glassMat);
  wind.position.set(0, 2.25, 6.95);
  const headlight = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.18, 12),
    new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
  );
  headlight.rotation.x = Math.PI / 2;
  headlight.position.set(0, 1.35, 7.95);
  group.add(loco, nose, wind, headlight);

  // Coupled Passenger Coach (-Z rear)
  const coach = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.48, 7.2), steelMat);
  coach.position.set(0, 1.64, -3.5);
  coach.castShadow = true;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.28, 14.0), goldMat);
  stripe.position.set(0, 1.15, 0.1);
  const coachWin = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.78, 5.8), glassMat);
  coachWin.position.set(0, 2.05, -3.5);
  const coupler = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.5, 0.9), steelMat);
  coupler.position.set(0, 0.9, 0.35);
  group.add(coach, stripe, coachWin, coupler);

  const wGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.22, 12);
  wGeo.rotateZ(Math.PI / 2);
  for (const wz of [-6.0, -3.5, -1.0, 2.0, 4.5, 6.4]) {
    for (const wx of [-1.25, 1.25]) {
      const w = new THREE.Mesh(wGeo, wheelMat);
      w.position.set(wx, 0.45, wz);
      wheels.push(w);
      group.add(w);
    }
  }
  return { group, wheels };
}

export function createRailTrackLoopModel(
  waypoints: { x: number; y: number }[],
  scale: number
): THREE.Group {
  const g = new THREE.Group();
  const ballastMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.92 });
  const tieMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.88, roughness: 0.25 });

  for (let i = 0; i < waypoints.length; i++) {
    const a = waypoints[i];
    const b = waypoints[(i + 1) % waypoints.length];
    const ax = a.x * scale;
    const az = a.y * scale;
    const bx = b.x * scale;
    const bz = b.y * scale;
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);

    const segGroup = new THREE.Group();
    segGroup.position.set((ax + bx) * 0.5, 0, (az + bz) * 0.5);
    segGroup.rotation.y = angle;

    const ballast = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, len + 2.4), ballastMat);
    ballast.position.y = 0.04;
    segGroup.add(ballast);

    for (const rx of [-0.95, 0.95]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, len + 2.0), railMat);
      rail.position.set(rx, 0.14, 0);
      segGroup.add(rail);
    }

    const tieCount = Math.max(4, Math.floor(len / 2.6));
    for (let t = 0; t <= tieCount; t++) {
      const z = -len * 0.5 + (t / tieCount) * len;
      const tie = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.08, 0.34), tieMat);
      tie.position.set(0, 0.09, z);
      segGroup.add(tie);
    }

    g.add(segGroup);
  }
  return g;
}

export function createTrainStationPlatformModel(signTex: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.6 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.4, metalness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5a623, roughness: 0.3, metalness: 0.8 });

  const platform = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.55, 14.5), stoneMat);
  platform.position.y = 0.275;
  platform.receiveShadow = true;
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.24, 12.0), roofMat);
  canopy.position.set(0, 3.6, 0);
  canopy.castShadow = true;
  g.add(platform, canopy);

  for (const pz of [-4.4, 0, 4.4]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 8), goldMat);
    col.position.set(0, 2.0, pz);
    g.add(col);
  }

  const signMat = new THREE.MeshBasicMaterial({ map: signTex, side: THREE.FrontSide });
  const signW = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.4), signMat);
  signW.rotation.y = -Math.PI / 2;
  signW.position.set(-2.26, 3.2, 0);
  const signE = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.4), signMat);
  signE.rotation.y = Math.PI / 2;
  signE.position.set(2.26, 3.2, 0);
  const signN = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), signMat);
  signN.rotation.y = Math.PI;
  signN.position.set(0, 3.2, -6.02);
  const signS = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), signMat);
  signS.position.set(0, 3.2, 6.02);
  g.add(signW, signE, signN, signS);

  return g;
}

export function createVillageCottageModel(
  wallColor: string,
  roofColor: string,
  width: number,
  depth: number
): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.82 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.8 });
  const warmWinMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.45,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, 3.4, depth), wallMat);
  body.position.y = 1.7;
  body.castShadow = true;
  body.receiveShadow = true;
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(width, depth) * 0.78, 2.4, 4),
    roofMat
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 4.55;
  roof.castShadow = true;
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.1, 0.16), woodMat);
  door.position.set(0, 1.05, depth * 0.5 + 0.06);
  g.add(body, roof, door);

  for (const wx of [-width * 0.28, width * 0.28]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.14), warmWinMat);
    win.position.set(wx, 1.85, depth * 0.5 + 0.05);
    g.add(win);
  }
  return g;
}

export function createVillageWellModel(): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.88 });
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.15 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });

  const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.65, 1.15, 14), stoneMat);
  ring.position.y = 0.575;
  ring.castShadow = true;
  const water = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.1, 14), waterMat);
  water.position.y = 0.9;
  for (const px of [-1.25, 1.25]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 2.2, 8), woodMat);
    post.position.set(px, 1.7, 0);
    g.add(post);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.85, 1.05, 4), woodMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 3.15;
  g.add(ring, water, roof);
  return g;
}

export function createVillageCropFieldModel(): THREE.Group {
  const g = new THREE.Group();
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x5c3d2e, roughness: 0.95 });
  const cropMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.72 });
  const goldCropMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.68 });

  const bed = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.12, 6.2), soilMat);
  bed.position.y = 0.06;
  bed.receiveShadow = true;
  g.add(bed);

  for (let row = 0; row < 4; row++) {
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 0.62, 0.72),
      row % 2 === 0 ? cropMat : goldCropMat
    );
    strip.position.set(0, 0.42, -2.1 + row * 1.4);
    g.add(strip);
  }
  return g;
}

export function createTaxiCabModel(shadowTexture?: THREE.Texture): VehicleRig {
  const base = createVehicleModel({
    color: '#FACC15',
    accent: '#0B0D10',
    catalogId: 'car-mercedes',
    shadowTexture,
  });
  const body = base.group.getObjectByName('proceduralBody') || base.group;
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.24, 0.34),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  sign.position.set(0, 1.24, 0.05);
  body.add(sign);
  return base;
}

export function createBrandedRestaurantBuildingModel(options: {
  brand: 'kfc' | 'mcdonalds' | 'restaurant';
  width: number;
  depth: number;
  height: number;
  facadeTexture: THREE.Texture;
  signTexture: THREE.Texture;
}): THREE.Group {
  const { brand, width, depth, height, facadeTexture, signTexture } = options;
  const bldg = createViceCityBuilding({
    width,
    depth,
    height,
    label: brand,
    facadeTexture,
    signTexture,
    neonColor: brand === 'kfc' ? '#FFFFFF' : brand === 'mcdonalds' ? '#FACC15' : '#F5A623',
  });

  if (brand === 'kfc') {
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.05, 2.2, 16), redMat);
    bucket.position.set(0, height + 3.1, 0);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.48, 0.28, 16), whiteMat);
    rim.position.set(0, height + 4.2, 0);
    bldg.add(bucket, rim);
  } else if (brand === 'mcdonalds') {
    const yellowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    for (const ax of [-0.95, 0.95]) {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(0.95, 0.2, 8, 18, Math.PI),
        yellowMat
      );
      arch.position.set(ax, height + 2.4, 0);
      bldg.add(arch);
    }
  } else {
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5a623, metalness: 0.85, roughness: 0.2 });
    const crown = new THREE.Mesh(new THREE.ConeGeometry(1.65, 1.9, 8), goldMat);
    crown.position.set(0, height + 3.0, 0);
    bldg.add(crown);
  }

  return bldg;
}

export function createFestiveWeddingDecorModel(
  width: number,
  depth: number,
  archHeight = 3.6
): THREE.Group {
  const decor = new THREE.Group();
  const marigoldOrange = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.28,
    roughness: 0.55,
  });
  const marigoldYellow = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xeab308,
    emissiveIntensity: 0.25,
    roughness: 0.5,
  });
  const roseRed = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0xbe123c,
    emissiveIntensity: 0.3,
    roughness: 0.5,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf5a623,
    metalness: 0.85,
    roughness: 0.22,
  });
  const bulbWarmMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const bulbPinkMat = new THREE.MeshBasicMaterial({ color: 0xff4d94 });

  const frontZ = depth * 0.5 + 0.55;
  const span = Math.min(width * 0.78, 12.5);

  // Two floral entrance pillars
  for (const side of [-1, 1]) {
    const px = side * (span * 0.38);
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.32, archHeight, 10),
      roseRed
    );
    pillar.position.set(px, archHeight * 0.5, frontZ);
    decor.add(pillar);

    for (let y = 0.6; y < archHeight; y += 0.65) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.08, 6, 12),
        y % 1.3 < 0.7 ? marigoldOrange : marigoldYellow
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(px, y, frontZ);
      decor.add(ring);
    }

    const kalash = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), goldMat);
    kalash.position.set(px, archHeight + 0.28, frontZ);
    decor.add(kalash);
  }

  // Draped Marigold Toran Garlands across front facade
  const swagCount = 9;
  for (let i = 0; i <= swagCount; i++) {
    const t = i / swagCount;
    const x = -span * 0.5 + t * span;
    const sag = Math.sin(t * Math.PI * 2) * 0.45;
    const y = archHeight + 0.25 - Math.abs(sag);
    const flower = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 8, 8),
      i % 3 === 0 ? roseRed : i % 2 === 0 ? marigoldOrange : marigoldYellow
    );
    flower.position.set(x, y, frontZ + 0.08);
    decor.add(flower);

    // Fairy string bulb every step
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 6, 6),
      i % 2 === 0 ? bulbWarmMat : bulbPinkMat
    );
    bulb.position.set(x, y + 0.45, frontZ + 0.14);
    decor.add(bulb);
  }

  // Vertical hanging flower strings (ladi) at corners
  for (const side of [-1, 1]) {
    const lx = side * (span * 0.48);
    for (let b = 0; b < 5; b++) {
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 7, 7),
        b % 2 === 0 ? marigoldOrange : marigoldYellow
      );
      bloom.position.set(lx, archHeight - b * 0.55, frontZ + 0.05);
      decor.add(bloom);
    }
  }

  return decor;
}

export function createTraditionalDiyaPillarModel(): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.22 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.45 });
  const glowGlassMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.42, 0.75), crimsonMat);
  plinth.position.y = 0.21;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 2.45, 10), stoneMat);
  shaft.position.y = 1.64;
  shaft.castShadow = true;
  const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 6, 12), brassMat);
  neckRing.rotation.x = Math.PI / 2;
  neckRing.position.y = 2.86;
  const lanternBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.62, 8), glowGlassMat);
  lanternBody.position.y = 3.22;
  const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.45, 8), brassMat);
  lanternCap.position.y = 3.74;
  const kalash = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), brassMat);
  kalash.position.y = 4.02;

  for (const [dx, dz] of [[-0.26, -0.26], [0.26, -0.26], [-0.26, 0.26], [0.26, 0.26]]) {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.06, 8), brassMat);
    bowl.position.set(dx, 0.45, dz);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 6), flameMat);
    flame.position.set(dx, 0.52, dz);
    g.add(bowl, flame);
  }

  g.add(plinth, shaft, neckRing, lanternBody, lanternCap, kalash);
  return g;
}

export function createWeddingFlowerUrnModel(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.26 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
  const marigoldOrange = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.24,
    roughness: 0.5,
  });
  const marigoldYellow = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xeab308,
    emissiveIntensity: 0.22,
    roughness: 0.48,
  });
  const roseRed = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0x9f1239,
    emissiveIntensity: 0.24,
    roughness: 0.46,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.28, 12), brassMat);
  base.position.y = 0.14;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.28, 0.46, 12), brassMat);
  bowl.position.y = 0.5;
  const foliage = new THREE.Mesh(new THREE.SphereGeometry(0.52, 10, 8), leafMat);
  foliage.scale.set(1.08, 0.62, 1.08);
  foliage.position.y = 0.76;
  g.add(base, bowl, foliage);

  for (let i = 0; i < 9; i++) {
    const ang = (i / 9) * Math.PI * 2;
    const r = i === 8 ? 0 : 0.34;
    const py = i === 8 ? 1.06 : 0.92;
    const bloom = new THREE.Mesh(
      new THREE.SphereGeometry(i === 8 ? 0.18 : 0.14, 7, 7),
      i % 3 === 0 ? roseRed : i % 2 === 0 ? marigoldOrange : marigoldYellow
    );
    bloom.position.set(Math.cos(ang) * r, py, Math.sin(ang) * r);
    g.add(bloom);
  }
  g.scale.setScalar(scale);
  return g;
}

export function createWeddingSideTentModel(widthMeters = 7.4, depthMeters = 7.4): THREE.Group {
  const tent = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.6, side: THREE.DoubleSide });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.55, side: THREE.DoubleSide });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.22 });
  const carpetMat = new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.8 });
  const warmBulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const pinkBulbMat = new THREE.MeshBasicMaterial({ color: 0xff4d94 });

  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(widthMeters, depthMeters), carpetMat);
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.y = 0.03;
  tent.add(carpet);

  const tentH = 3.9;
  for (const px of [-widthMeters * 0.44, widthMeters * 0.44]) {
    for (const pz of [-depthMeters * 0.44, depthMeters * 0.44]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, tentH, 10), goldMat);
      pole.position.set(px, tentH / 2, pz);
      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.15, 10), redMat);
      wrap.position.set(px, 0.72, pz);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), goldMat);
      finial.position.set(px, tentH + 0.18, pz);
      tent.add(pole, wrap, finial);
    }
  }

  const stripes = 5;
  const sw = widthMeters / stripes;
  for (let s = 0; s < stripes; s++) {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(sw + 0.03, 0.08, depthMeters * 0.94),
      s % 2 === 0 ? redMat : creamMat
    );
    panel.position.set(-widthMeters * 0.5 + (s + 0.5) * sw, tentH + 0.02, 0);
    tent.add(panel);
  }
  const peak = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(widthMeters, depthMeters) * 0.62, 1.65, 4),
    redMat
  );
  peak.rotation.y = Math.PI / 4;
  peak.position.set(0, tentH + 0.85, 0);
  const peakTip = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), goldMat);
  peakTip.position.set(0, tentH + 1.76, 0);
  tent.add(peak, peakTip);

  for (let i = 0; i <= 6; i++) {
    const t = -0.45 + (i / 6) * 0.9;
    for (const zSide of [-depthMeters * 0.47, depthMeters * 0.47]) {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 6, 6),
        i % 2 === 0 ? warmBulbMat : pinkBulbMat
      );
      bulb.position.set(widthMeters * t, tentH - 0.2, zSide);
      tent.add(bulb);
    }
  }

  const tbl = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.76, 16), creamMat);
  tbl.position.set(0, 0.38, 0);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.09, 16), goldMat);
  rim.position.set(0, 0.74, 0);
  tent.add(tbl, rim);

  const centerpiece = createWeddingFlowerUrnModel(0.55);
  centerpiece.position.set(0, 0.78, 0);
  tent.add(centerpiece);

  for (let c = 0; c < 4; c++) {
    const ang = (c * Math.PI) / 2 + Math.PI / 4;
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.5, 0.65), redMat);
    ch.position.set(Math.cos(ang) * 1.75, 0.25, Math.sin(ang) * 1.75);
    tent.add(ch);
  }

  return tent;
}

export function createWeddingSkyArchModel(spanMeters = 5.6, clearHeightMeters = 5.3): THREE.Group {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.22 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.45 });
  const marigoldMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.3,
    roughness: 0.5,
  });
  const warmBulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const pinkBulbMat = new THREE.MeshBasicMaterial({ color: 0xff4d94 });

  for (const sx of [-spanMeters * 0.5, spanMeters * 0.5]) {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.3, clearHeightMeters + 0.6, 10),
      crimsonMat
    );
    col.position.set(sx, (clearHeightMeters + 0.6) * 0.5, 0);
    const kalash = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), goldMat);
    kalash.position.set(sx, clearHeightMeters + 0.9, 0);
    g.add(col, kalash);
  }

  const beam = new THREE.Mesh(new THREE.BoxGeometry(spanMeters + 0.6, 0.55, 0.65), goldMat);
  beam.position.set(0, clearHeightMeters + 0.28, 0);
  const crest = new THREE.Mesh(new THREE.BoxGeometry(spanMeters * 0.65, 0.48, 0.72), crimsonMat);
  crest.position.set(0, clearHeightMeters + 0.78, 0);
  g.add(beam, crest);

  for (let i = 0; i <= 8; i++) {
    const x = -spanMeters * 0.45 + (i / 8) * (spanMeters * 0.9);
    const flower = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), marigoldMat);
    flower.position.set(x, clearHeightMeters - 0.08, 0.34);
    const flowerBack = flower.clone();
    flowerBack.position.z = -0.34;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 6, 6),
      i % 2 === 0 ? warmBulbMat : pinkBulbMat
    );
    bulb.position.set(x, clearHeightMeters + 0.58, 0.38);
    g.add(flower, flowerBack, bulb);
  }

  return g;
}

export function createSamudhyiGroundCelebrationModel(
  plazaW: number,
  plazaD: number,
  entranceOffsetX = 0
): THREE.Group {
  const ground = new THREE.Group();
  const marbleFloorMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.42 });
  const borderGoldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.72, roughness: 0.28 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.78 });
  const marigoldOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.26,
    roughness: 0.5,
  });
  const marigoldYellowMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xeab308,
    emissiveIntensity: 0.24,
    roughness: 0.48,
  });
  const roseRedMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0xbe123c,
    emissiveIntensity: 0.28,
    roughness: 0.48,
  });
  const warmBulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const pinkBulbMat = new THREE.MeshBasicMaterial({ color: 0xff4d94 });

  // 1. Expansive Sandstone & Marble Wedding Plaza Pavement
  const slab = new THREE.Mesh(new THREE.PlaneGeometry(plazaW, plazaD), marbleFloorMat);
  slab.rotation.x = -Math.PI / 2;
  slab.position.y = 0.022;
  slab.receiveShadow = true;
  ground.add(slab);

  // Gold & Crimson Perimeter Plaza Trim + Red Carpet Runner from North Boulevard to Doors
  const trimN = new THREE.Mesh(new THREE.BoxGeometry(plazaW, 0.05, 0.45), borderGoldMat);
  trimN.position.set(0, 0.035, -plazaD * 0.5 + 0.22);
  const trimS = trimN.clone();
  trimS.position.set(0, 0.035, plazaD * 0.5 - 0.22);
  const redRunner = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 5.2), crimsonMat);
  redRunner.rotation.x = -Math.PI / 2;
  redRunner.position.set(entranceOffsetX, 0.034, -plazaD * 0.5 + 2.3);
  const lawnRunner = new THREE.Mesh(new THREE.PlaneGeometry(3.0, plazaD * 0.76), crimsonMat);
  lawnRunner.rotation.x = -Math.PI / 2;
  lawnRunner.position.set(-plazaW * 0.28, 0.033, 0);
  ground.add(trimN, trimS, redRunner, lawnRunner);

  // 2. Grand Floral Welcome Gateway (Shubh Vivah Dwar) at North Entrance Forecourt
  const gateZ = -plazaD * 0.5 + 0.95;
  const gateSpan = 5.4;
  const gateH = 4.65;
  for (const side of [-1, 1]) {
    const colX = entranceOffsetX + side * (gateSpan * 0.5);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, gateH, 10), crimsonMat);
    col.position.set(colX, gateH * 0.5, gateZ);
    const colGold = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.07, 6, 12), borderGoldMat);
    colGold.rotation.x = Math.PI / 2;
    colGold.position.set(colX, gateH - 0.4, gateZ);
    const kalash = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), borderGoldMat);
    kalash.position.set(colX, gateH + 0.55, gateZ);
    ground.add(col, colGold, kalash);

    for (let y = 0.8; y < gateH; y += 0.75) {
      const garlandRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.33, 0.09, 6, 12),
        y % 1.5 < 0.8 ? marigoldOrangeMat : marigoldYellowMat
      );
      garlandRing.rotation.x = Math.PI / 2;
      garlandRing.position.set(colX, y, gateZ);
      ground.add(garlandRing);
    }
  }
  const gateArch = new THREE.Mesh(new THREE.BoxGeometry(gateSpan + 0.7, 0.58, 0.65), crimsonMat);
  gateArch.position.set(entranceOffsetX, gateH + 0.15, gateZ);
  const gateBeam = new THREE.Mesh(new THREE.BoxGeometry(gateSpan + 0.9, 0.18, 0.75), borderGoldMat);
  gateBeam.position.set(entranceOffsetX, gateH - 0.15, gateZ);
  ground.add(gateArch, gateBeam);
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const fx = entranceOffsetX - gateSpan * 0.45 + t * (gateSpan * 0.9);
    const bloom = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 7, 7),
      i % 3 === 0 ? roseRedMat : i % 2 === 0 ? marigoldOrangeMat : marigoldYellowMat
    );
    bloom.position.set(fx, gateH - 0.35 - Math.sin(t * Math.PI) * 0.32, gateZ);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 6, 6),
      i % 2 === 0 ? warmBulbMat : pinkBulbMat
    );
    bulb.position.set(fx, gateH + 0.52, gateZ);
    ground.add(bloom, bulb);
  }

  // 3. Traditional Brass Diya & Mughal Lantern Pillars + Brass Flower Urns flanking Plaza & Lawn
  const lanternCoords: [number, number][] = [
    [entranceOffsetX - 4.5, -plazaD * 0.5 + 1.0],
    [entranceOffsetX + 4.5, -plazaD * 0.5 + 1.0],
    [entranceOffsetX - 9.2, -plazaD * 0.5 + 1.15],
    [entranceOffsetX + 9.2, -plazaD * 0.5 + 1.15],
    [-plazaW * 0.46, -plazaD * 0.45],
    [plazaW * 0.46, -plazaD * 0.45],
    [-plazaW * 0.46, -plazaD * 0.12],
    [-plazaW * 0.46, plazaD * 0.2],
    [-plazaW * 0.46, plazaD * 0.45],
    [plazaW * 0.46, plazaD * 0.45],
    [0, plazaD * 0.45],
  ];
  for (let i = 0; i < lanternCoords.length; i++) {
    const [lx, lz] = lanternCoords[i];
    const pillar = createTraditionalDiyaPillarModel();
    pillar.position.set(lx, 0, lz);
    ground.add(pillar);

    const urn = createWeddingFlowerUrnModel(1.08);
    const urnOffsetX = lx < entranceOffsetX ? 1.15 : -1.15;
    urn.position.set(lx + urnOffsetX, 0, lz + (lz < 0 ? 0.45 : -0.45));
    ground.add(urn);
  }

  // 4. Overhead Fairy String Lights along North Forecourt & West Wedding Lawn
  const strandY = 4.05;
  const strandZ = -plazaD * 0.5 + 1.15;
  for (let b = 0; b <= 24; b++) {
    const t = b / 24;
    const bx = -plazaW * 0.45 + t * (plazaW * 0.9);
    if (Math.abs(bx - entranceOffsetX) < 2.8) continue;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 6, 6),
      b % 2 === 0 ? warmBulbMat : pinkBulbMat
    );
    bulb.position.set(bx, strandY - Math.abs(Math.sin(t * Math.PI * 4)) * 0.45, strandZ);
    ground.add(bulb);
  }
  for (let s = 0; s <= 18; s++) {
    const t = s / 18;
    const sz = -plazaD * 0.42 + t * (plazaD * 0.84);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 6, 6),
      s % 2 === 0 ? warmBulbMat : pinkBulbMat
    );
    bulb.position.set(-plazaW * 0.28, 4.15 - Math.abs(Math.sin(t * Math.PI * 3)) * 0.35, sz);
    ground.add(bulb);
  }

  // 5. Lush Raised Marigold & Rose Flower Beds framing Forecourt & West Lawn
  const bedCoords: [number, number][] = [
    [entranceOffsetX - 6.8, -plazaD * 0.5 + 2.15],
    [entranceOffsetX + 6.8, -plazaD * 0.5 + 2.15],
    [-plazaW * 0.42, -plazaD * 0.26],
    [-plazaW * 0.42, plazaD * 0.16],
  ];
  for (const [bedX, bedZ] of bedCoords) {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.28, 1.35), borderGoldMat);
    bed.position.set(bedX, 0.14, bedZ);
    ground.add(bed);
    for (let f = -1.2; f <= 1.25; f += 0.6) {
      const cluster = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 7, 7),
        Math.round(f * 10) % 2 === 0 ? marigoldOrangeMat : roseRedMat
      );
      cluster.position.set(bedX + f, 0.36, bedZ);
      ground.add(cluster);
    }
  }

  return ground;
}

export function createSamudhyiBhawanFacadeModel(options: {
  width: number;
  depth: number;
  height: number;
  facadeTexture: THREE.Texture;
  signTexture: THREE.Texture;
}): THREE.Group {
  const { width, depth, height, facadeTexture, signTexture } = options;

  // Monumental 3x Grand Wedding Palace Complex (Lower Shahi Hall + Upper Darbar Tier + Chhatri Domes)
  const bldg = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({
    map: facadeTexture,
    color: 0xffffff,
    roughness: 0.48,
    metalness: 0.14,
  });
  const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.58, metalness: 0.08 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.42 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5a623, metalness: 0.88, roughness: 0.2 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.35 });
  const warmGlassMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const pinkBulbMat = new THREE.MeshBasicMaterial({ color: 0xff4d94 });

  // 1. Stepped Marble Plinth Terrace
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 2.2, 0.72, depth + 2.0), marbleMat);
  plinth.position.y = 0.36;
  plinth.receiveShadow = true;
  const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(width + 2.35, 0.14, depth + 2.15), goldMat);
  plinthTrim.position.y = 0.74;
  bldg.add(plinth, plinthTrim);

  // 2. Lower Grand Banquet Wing
  const lowerH = Math.max(8.5, height * 0.45);
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(width, lowerH, depth), wallMat);
  lowerBody.position.y = 0.72 + lowerH * 0.5;
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  const lowerCornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.9, 0.55, depth + 0.9), goldMat);
  lowerCornice.position.y = 0.72 + lowerH + 0.15;
  bldg.add(lowerBody, lowerCornice);

  // Arched Golden Colonnade Bays along North & South Facades
  for (const sideZ of [-depth * 0.5 - 0.16, depth * 0.5 + 0.16]) {
    for (const ax of [-width * 0.34, -width * 0.17, 0, width * 0.17, width * 0.34]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, lowerH * 0.78, 10), sandstoneMat);
      col.position.set(ax, 0.72 + lowerH * 0.39, sideZ);
      const archWin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.4, 0.18), warmGlassMat);
      archWin.position.set(ax, 0.72 + lowerH * 0.64, sideZ * 0.985);
      bldg.add(col, archWin);
    }
  }

  // 3. Upper Royal Shahi Darbar Tier (soaring 3x vertical palace silhouette)
  const upperW = width * 0.72;
  const upperD = depth * 0.72;
  const upperH = Math.max(7.2, height * 0.34);
  const upperBaseY = 0.72 + lowerH + 0.4;
  const upperBody = new THREE.Mesh(new THREE.BoxGeometry(upperW, upperH, upperD), wallMat);
  upperBody.position.y = upperBaseY + upperH * 0.5;
  upperBody.castShadow = true;
  const upperRim = new THREE.Mesh(new THREE.BoxGeometry(upperW + 0.85, 0.6, upperD + 0.85), goldMat);
  upperRim.position.y = upperBaseY + upperH;
  const terraceBalustrade = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.9, depth + 0.2), crimsonMat);
  terraceBalustrade.position.y = upperBaseY + 0.35;
  bldg.add(upperBody, upperRim, terraceBalustrade);

  for (let b = 0; b <= 10; b++) {
    const bx = -upperW * 0.45 + (b / 10) * (upperW * 0.9);
    for (const bz of [-upperD * 0.5 - 0.28, upperD * 0.5 + 0.28]) {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 6, 6),
        b % 2 === 0 ? warmGlassMat : pinkBulbMat
      );
      bulb.position.set(bx, upperBaseY + upperH + 0.35, bz);
      bldg.add(bulb);
    }
  }

  // 4. Protruding North & South Marble Welcome Portico Pavilions
  for (const sideSign of [-1, 1]) {
    const pz = sideSign * (depth * 0.5 + 0.95);
    const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.45, 2.2), crimsonMat);
    porticoRoof.position.set(0, 5.2, pz);
    const porticoTrim = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.16, 2.35), goldMat);
    porticoTrim.position.set(0, 5.02, pz);
    const stepCarpet = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 2.4), crimsonMat);
    stepCarpet.position.set(0, 0.08, pz + sideSign * 0.25);
    bldg.add(porticoRoof, porticoTrim, stepCarpet);

    for (const px of [-2.95, 2.95]) {
      const pCol = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 4.9, 10), goldMat);
      pCol.position.set(px, 2.55, pz + sideSign * 0.65);
      bldg.add(pCol);
    }
  }

  // 5. Towering Central Taj Mandap Onion Dome + 4 Corner Chhatri Pavilions
  const roofY = upperBaseY + upperH + 0.3;
  const domeDrum = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 2.2, 16), sandstoneMat);
  domeDrum.position.set(0, roofY + 1.1, 0);
  const mainDome = new THREE.Mesh(
    new THREE.SphereGeometry(4.35, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    crimsonMat
  );
  mainDome.position.set(0, roofY + 2.15, 0);
  const mainSpire = new THREE.Mesh(new THREE.ConeGeometry(0.7, 2.8, 10), goldMat);
  mainSpire.position.set(0, roofY + 7.5, 0);
  const mainKalash = new THREE.Mesh(new THREE.SphereGeometry(0.48, 10, 8), warmGlassMat);
  mainKalash.position.set(0, roofY + 9.1, 0);
  bldg.add(domeDrum, mainDome, mainSpire, mainKalash);

  for (const sx of [-upperW * 0.36, upperW * 0.36]) {
    for (const sz of [-upperD * 0.36, upperD * 0.36]) {
      const chhatriBase = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 2.4, 8), sandstoneMat);
      chhatriBase.position.set(sx, roofY + 1.2, sz);
      const chhatriDome = new THREE.Mesh(new THREE.SphereGeometry(1.38, 12, 10), crimsonMat);
      chhatriDome.position.set(sx, roofY + 2.7, sz);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.7, 8), goldMat);
      finial.position.set(sx, roofY + 4.6, sz);
      bldg.add(chhatriBase, chhatriDome, finial);
    }
  }

  for (const lx of [-width * 0.42, width * 0.42]) {
    for (const lz of [-depth * 0.42, depth * 0.42]) {
      const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 3.0, 8), crimsonMat);
      turret.position.set(lx, upperBaseY + 1.5, lz);
      const tDome = new THREE.Mesh(new THREE.ConeGeometry(1.25, 1.85, 8), goldMat);
      tDome.position.set(lx, upperBaseY + 3.9, lz);
      bldg.add(turret, tDome);
    }
  }

  // 6. Festive Wedding Torans, Floral Pillars & Fairy Lights on North & South Facades
  const decorSouth = createFestiveWeddingDecorModel(width, depth, 4.6);
  const decorNorth = createFestiveWeddingDecorModel(width, depth, 4.6);
  decorNorth.rotation.y = Math.PI;
  bldg.add(decorSouth, decorNorth);

  // 7. Prominent Illuminated Samudhyi Bhawan Marquees
  const marqueeMat = new THREE.MeshBasicMaterial({ map: signTexture, side: THREE.FrontSide });
  const marqueeN = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(width * 0.84, 12.2), 1.8), marqueeMat);
  marqueeN.rotation.y = Math.PI;
  marqueeN.position.set(0, 6.2, -depth * 0.5 - 0.35);
  const marqueeS = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(width * 0.84, 12.2), 1.8), marqueeMat);
  marqueeS.position.set(0, 6.2, depth * 0.5 + 0.35);
  const upperMarqueeN = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(upperW * 0.86, 11.4), 2.0), marqueeMat);
  upperMarqueeN.rotation.y = Math.PI;
  upperMarqueeN.position.set(0, upperBaseY + upperH * 0.55, -upperD * 0.5 - 0.16);
  const upperMarqueeW = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(upperD * 0.84, 10.6), 2.0), marqueeMat);
  upperMarqueeW.rotation.y = -Math.PI / 2;
  upperMarqueeW.position.set(-upperW * 0.5 - 0.16, upperBaseY + upperH * 0.55, 0);
  bldg.add(marqueeN, marqueeS, upperMarqueeN, upperMarqueeW);

  return bldg;
}

export function createIndianWeddingCharacterModel(options: {
  role: 'dulha' | 'dulhan' | 'guest_m' | 'guest_f' | 'waiter' | 'cleaner' | 'golgappe';
  jacketColor?: string;
  pantsColor?: string;
  seated?: boolean;
  shadowTexture?: THREE.Texture;
}): HumanoidRig {
  const { role, seated = false, shadowTexture } = options;
  const isFemale = role === 'dulhan' || role === 'guest_f';

  const defaultColors: Record<typeof role, { j: string; a: string; p: string }> = {
    dulha: { j: '#fef3c7', a: '#f59e0b', p: '#fffbeb' }, // Taslim Sherwani
    dulhan: { j: '#dc2626', a: '#facc15', p: '#991b1b' }, // Alina Bridal Lehenga
    guest_m: { j: options.jacketColor ?? '#0284c7', a: '#f59e0b', p: options.pantsColor ?? '#f8fafc' },
    guest_f: { j: options.jacketColor ?? '#ec4899', a: '#facc15', p: options.pantsColor ?? '#be185d' },
    waiter: { j: '#f8fafc', a: '#dc2626', p: '#0f172a' }, // Israel
    cleaner: { j: '#0d9488', a: '#facc15', p: '#1e293b' }, // Dilkash
    golgappe: { j: '#f59e0b', a: '#dc2626', p: '#fef3c7' }, // Golgappe Wala
  };
  const cols = defaultColors[role];

  const rig = createHumanoidModel({
    isFemale,
    shadowTexture,
    outfit: {
      id: `shaadi-${role}`,
      name: role,
      price: 0,
      jacketColor: cols.j,
      accentColor: cols.a,
      pantsColor: cols.p,
      glasses: role === 'dulha',
    },
  });

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.22 });
  const sashMat = new THREE.MeshStandardMaterial({ color: role === 'dulha' ? 0xdc2626 : cols.a, roughness: 0.55 });

  // Indian Kurta / Sherwani long hem or Lehenga / Saree flare
  if (isFemale) {
    const lehenga = new THREE.Mesh(
      new THREE.ConeGeometry(0.36, 0.74, 16, 1, true),
      new THREE.MeshStandardMaterial({ color: cols.p, roughness: 0.58, side: THREE.DoubleSide })
    );
    lehenga.position.set(0, 0.48, 0);
    rig.bodyGroup.add(lehenga);

    const dupatta = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.52, 0.08),
      sashMat
    );
    dupatta.position.set(0.06, 1.15, 0.14);
    dupatta.rotation.z = -0.32;
    rig.bodyGroup.add(dupatta);

    if (role === 'dulhan') {
      // Bridal red & gold Odhani veil + Maang Tikka
      const veil = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.52, 0.16),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 })
      );
      veil.position.set(0, 0.25, -0.14);
      const tikka = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), goldMat);
      tikka.position.set(0, 0.35, 0.175);
      rig.headGroup.add(veil, tikka);
    }
  } else {
    // Festive Kurta / Sherwani skirt & stole
    if (role === 'dulha' || role === 'guest_m' || role === 'golgappe') {
      const kurtaHem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.27, 0.36, 14),
        new THREE.MeshStandardMaterial({ color: cols.j, roughness: 0.6 })
      );
      kurtaHem.position.set(0, 0.72, 0);
      rig.bodyGroup.add(kurtaHem);
    }
    if (role === 'dulha') {
      // Royal Red & Gold Safa Turban + Kalgi
      const safa = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.21, 0.16, 16),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 })
      );
      safa.position.set(0, 0.44, -0.01);
      const kalgi = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 8), goldMat);
      kalgi.position.set(0, 0.55, 0.12);
      kalgi.rotation.x = 0.2;
      rig.headGroup.add(safa, kalgi);

      const garland = new THREE.Mesh(
        new THREE.TorusGeometry(0.14, 0.03, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 })
      );
      garland.rotation.x = Math.PI / 2.4;
      garland.position.set(0, 1.28, 0.11);
      rig.bodyGroup.add(garland);
    }
  }

  // Waiter Israel serving tray with bowls
  if (role === 'waiter') {
    const tray = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.22, 0.03, 16),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.15 })
    );
    tray.position.set(0, -0.5, 0.22);
    const bowl1 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), goldMat);
    bowl1.position.set(-0.07, -0.45, 0.22);
    const bowl2 = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
    );
    bowl2.position.set(0.08, -0.45, 0.22);
    rig.rightArm.add(tray, bowl1, bowl2);
    rig.rightArm.rotation.x = -0.95;
  }

  // Cleaner Dilkash holding Jhadu (broom) & Dustbin
  if (role === 'cleaner') {
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 1.35, 8),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 })
    );
    handle.position.set(0, -0.45, 0.25);
    handle.rotation.x = 0.65;
    const bristles = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.35, 10),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 })
    );
    bristles.position.set(0, -0.96, 0.65);
    bristles.rotation.x = 0.65;
    rig.rightArm.add(handle, bristles);
    rig.rightArm.rotation.x = -0.45;
  }

  if (seated) {
    rig.leftLeg.rotation.x = -Math.PI / 2;
    rig.rightLeg.rotation.x = -Math.PI / 2;
    rig.bodyGroup.position.y = -0.36;
  }

  return rig;
}

export function createCushionedBanquetChairModel(
  velvetHex = 0x9f1239
): THREE.Group {
  const chair = new THREE.Group();
  const velvetMat = new THREE.MeshStandardMaterial({ color: velvetHex, roughness: 0.65 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5a623, roughness: 0.22, metalness: 0.88 });

  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.12, 0.56), velvetMat);
  cushion.position.y = 0.46;
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.1), velvetMat);
  backrest.position.set(0, 0.8, -0.24);
  const topArch = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 12), goldMat);
  topArch.rotation.x = Math.PI / 2;
  topArch.position.set(0, 1.08, -0.24);
  chair.add(cushion, backrest, topArch);

  for (const [lx, lz] of [
    [-0.24, -0.22],
    [0.24, -0.22],
    [-0.24, 0.22],
    [0.24, 0.22],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.44, 6), goldMat);
    leg.position.set(lx, 0.22, lz);
    chair.add(leg);
  }
  return chair;
}

export function createIndianWeddingFoodProp(
  kind: 'golgappe' | 'chowmein_burger' | 'handi',
  fillHex = 0xea580c
): THREE.Group {
  const g = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.82, roughness: 0.24 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.78 });
  const puriMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.65 });
  const mintWaterMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.15 });
  const bunMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 });
  const pattyMat = new THREE.MeshStandardMaterial({ color: 0x5c2c16, roughness: 0.72 });

  if (kind === 'golgappe') {
    // Terracotta Teekha Paani Matka + Brass Bowl + Pyramid of crispy Golgappe puris
    const matka = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), terracottaMat);
    matka.position.set(-0.62, 0.28, 0.05);
    const paani = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 12), mintWaterMat);
    paani.position.set(-0.62, 0.54, 0.05);
    g.add(matka, paani);

    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.38, 0.06, 16), brassMat);
    tray.position.set(0.45, 0.04, 0.05);
    g.add(tray);
    for (let layer = 0; layer < 2; layer++) {
      const cnt = layer === 0 ? 6 : 3;
      const rad = layer === 0 ? 0.22 : 0.09;
      for (let i = 0; i < cnt; i++) {
        const a = (Math.PI * 2 * i) / cnt;
        const puri = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), puriMat);
        puri.scale.set(1.05, 0.82, 1.05);
        puri.position.set(0.45 + Math.cos(a) * rad, 0.13 + layer * 0.11, 0.05 + Math.sin(a) * rad);
        g.add(puri);
      }
    }
  } else if (kind === 'chowmein_burger') {
    // Tawa Wok with golden Chowmein noodles + stacked Desi Burgers
    const wok = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.26, 0.18, 16), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.28 }));
    wok.position.set(-0.55, 0.1, 0.05);
    g.add(wok);
    for (let n = 0; n < 5; n++) {
      const noodleRing = new THREE.Mesh(new THREE.TorusGeometry(0.18 - n * 0.025, 0.03, 6, 12), puriMat);
      noodleRing.rotation.x = Math.PI / 2 + (n % 2) * 0.25;
      noodleRing.position.set(-0.55 + (n - 2) * 0.03, 0.18 + (n % 2) * 0.03, 0.05);
      g.add(noodleRing);
    }

    for (const bx of [0.35, 0.78]) {
      const bBot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.07, 12), bunMat);
      bBot.position.set(bx, 0.04, 0.08);
      const patty = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 12), pattyMat);
      patty.position.set(bx, 0.1, 0.08);
      const lettuce = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 12), mintWaterMat);
      lettuce.position.set(bx, 0.135, 0.08);
      const bTop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), bunMat);
      bTop.position.set(bx, 0.15, 0.08);
      g.add(bBot, patty, lettuce, bTop);
    }
  } else {
    // Copper Shahi Handi with aromatic Biryani/Korma/Pulav/Pav Bhaji/Matar Paneer
    const handi = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.28, 16), brassMat);
    handi.position.y = 0.14;
    const food = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 12, 8),
      new THREE.MeshStandardMaterial({ color: fillHex, roughness: 0.45 })
    );
    food.scale.y = 0.48;
    food.position.y = 0.26;
    const garnish = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), mintWaterMat);
    garnish.position.set(0.04, 0.36, 0.02);
    g.add(handi, food, garnish);
  }
  return g;
}

export function createWeddingMaidanTentModel(
  widthMeters: number,
  depthMeters: number,
  options?: { skipTables?: boolean }
): THREE.Group {
  const tent = new THREE.Group();
  const skipTables = options?.skipTables ?? false;

  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.88 });
  const redClothMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });
  const creamClothMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    roughness: 0.6,
    side: THREE.DoubleSide,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.84,
    roughness: 0.24,
  });
  const carpetMat = new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.78 });
  const bulbWarmMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const bulbPinkMat = new THREE.MeshBasicMaterial({ color: 0xff4d94 });

  // Lush Green Maidan Grass Carpet
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(widthMeters, depthMeters), lawnMat);
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = 0.015;
  lawn.receiveShadow = true;
  tent.add(lawn);

  // Red Carpet Wedding Walkway through the Maidan Tent
  const carpet = new THREE.Mesh(
    new THREE.PlaneGeometry(Math.min(3.4, widthMeters * 0.26), depthMeters - 0.6),
    carpetMat
  );
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.y = 0.036;
  tent.add(carpet);

  // Golden Tent Support Poles flanking the Red Carpet Aisle (center aisle stays 100% open!)
  const tentH = 4.25;
  const xFracPoles = [-0.46, -0.17, 0.17, 0.46];
  const rows = 4;
  for (const xf of xFracPoles) {
    const px = widthMeters * xf;
    for (let iz = 0; iz < rows; iz++) {
      const pz = -depthMeters * 0.44 + (iz / (rows - 1)) * (depthMeters * 0.88);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, tentH, 10), goldMat);
      pole.position.set(px, tentH / 2, pz);
      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 1.1, 10), redClothMat);
      wrap.position.set(px, 0.7, pz);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), goldMat);
      finial.position.set(px, tentH + 0.15, pz);
      tent.add(pole, wrap, finial);
    }
  }

  // Alternating Red & Cream Striped Shamiana Canopy Panels
  const stripeCount = 6;
  const stripeW = (widthMeters * 0.94) / stripeCount;
  for (let s = 0; s < stripeCount; s++) {
    const sx = -widthMeters * 0.47 + (s + 0.5) * stripeW;
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(stripeW + 0.04, 0.08, depthMeters * 0.92),
      s % 2 === 0 ? redClothMat : creamClothMat
    );
    panel.position.set(sx, tentH + 0.04, 0);
    tent.add(panel);
  }

  // Pitched Royal Center Canopy Crest + Decorative Jhalar Perimeter Valance
  const peak = new THREE.Mesh(
    new THREE.ConeGeometry(Math.min(widthMeters, depthMeters) * 0.34, 1.35, 4),
    redClothMat
  );
  peak.rotation.y = Math.PI / 4;
  peak.position.set(0, tentH + 0.68, 0);
  const peakKalash = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), goldMat);
  peakKalash.position.set(0, tentH + 1.42, 0);
  tent.add(peak, peakKalash);

  // Scalloped Hanging Jhalar Fringes & Fairy String Bulbs along Front & Sides
  const jhalarGeo = new THREE.ConeGeometry(0.24, 0.44, 6);
  const bulbPerSide = 8;
  for (let b = 0; b <= bulbPerSide; b++) {
    const t = b / bulbPerSide;
    const bx = -widthMeters * 0.46 + t * (widthMeters * 0.92);
    for (const fz of [-depthMeters * 0.46, depthMeters * 0.46]) {
      const jhalar = new THREE.Mesh(jhalarGeo, b % 2 === 0 ? goldMat : redClothMat);
      jhalar.rotation.x = Math.PI;
      jhalar.position.set(bx, tentH - 0.2, fz);
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 6, 6),
        b % 2 === 0 ? bulbWarmMat : bulbPinkMat
      );
      bulb.position.set(bx, tentH - 0.42, fz);
      tent.add(jhalar, bulb);
    }
  }
  for (let b = 0; b <= bulbPerSide; b++) {
    const t = b / bulbPerSide;
    const bz = -depthMeters * 0.45 + t * (depthMeters * 0.9);
    for (const fx of [-widthMeters * 0.46, widthMeters * 0.46]) {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 6, 6),
        b % 2 === 0 ? bulbPinkMat : bulbWarmMat
      );
      bulb.position.set(fx, tentH - 0.32, bz);
      tent.add(bulb);
    }
  }

  // Outdoor Banquet Tables & Cushioned Chairs inside Exterior Maidan Tent
  if (!skipTables) {
    for (const tx of [-widthMeters * 0.29, widthMeters * 0.29]) {
      for (const tz of [-depthMeters * 0.22, depthMeters * 0.22]) {
        const tbl = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.75, 1.3), creamClothMat);
        tbl.position.set(tx, 0.375, tz);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(2.66, 0.08, 1.35), goldMat);
        trim.position.set(tx, 0.72, tz);
        tent.add(tbl, trim);
        for (const cz of [-0.95, 0.95]) {
          const ch = createCushionedBanquetChairModel(0x9f1239);
          ch.position.set(tx, 0, tz + cz);
          ch.rotation.y = cz < 0 ? 0 : Math.PI;
          tent.add(ch);
        }
      }
    }
  }

  return tent;
}



