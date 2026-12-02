import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { CharacterClipName, Outfit, PlayerActionPose, WeaponId } from './worldLogic';
import {
  HumanoidRig,
  animateHumanoid,
  createHumanoidModel,
  createWeaponMesh,
} from './threeModels';

interface CachedGltfData {
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
}

const gltfLoader = new GLTFLoader();
const modelCache = new Map<string, Promise<CachedGltfData>>();

function loadCachedGltf(url: string): Promise<CachedGltfData> {
  const existing = modelCache.get(url);
  if (existing) return existing;

  const promise = new Promise<CachedGltfData>((resolve, reject) => {
    gltfLoader.load(
      url,
      (gltf) => {
        resolve({
          scene: gltf.scene,
          animations: gltf.animations || [],
        });
      },
      undefined,
      (err) => {
        modelCache.delete(url);
        reject(err);
      }
    );
  });

  modelCache.set(url, promise);
  return promise;
}

export interface GlbActorController {
  group: THREE.Group;
  isLoaded: () => boolean;
  updateOutfit: (outfit: Outfit) => void;
  setResortMode: (enabled: boolean) => void;
  setPartnerColors: (jacketColor: string, pantsColor: string) => void;
  setWeapon: (weaponId: WeaponId) => void;
  setDowned: (downed: boolean) => void;
  triggerOneShot: (
    clip: 'Jump' | 'Wave' | 'OpenWardrobe' | 'SitDown' | 'StandUp',
    onDone?: () => void
  ) => void;
  update: (
    dt: number,
    state: {
      speed: number;
      talking: boolean;
      kissing?: boolean;
      isSitting?: boolean;
      isCrouching?: boolean;
      isLyingDown?: boolean;
      isJumping?: boolean;
      actionPose?: PlayerActionPose;
      time: number;
    }
  ) => void;
  dispose: () => void;
}

function createSunglassesAccessory(): THREE.Group {
  const glasses = new THREE.Group();
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0x050811,
    roughness: 0.06,
    metalness: 0.94,
  });
  const frameGoldMat = new THREE.MeshStandardMaterial({
    color: 0xf5a623,
    roughness: 0.18,
    metalness: 0.94,
  });

  for (const side of [-1, 1]) {
    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.029, 0.025, 0.012, 14),
      lensMat
    );
    lens.rotation.x = Math.PI / 2;
    lens.scale.set(1.22, 1, 0.88);
    lens.position.set(side * 0.036, 0, 0.003);
    glasses.add(lens);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.029, 0.0038, 8, 16),
      frameGoldMat
    );
    rim.scale.set(1.22, 0.88, 1);
    rim.position.set(side * 0.036, 0, 0.007);
    glasses.add(rim);

    const temple = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0028, 0.0028, 0.125, 6),
      frameGoldMat
    );
    temple.rotation.x = Math.PI / 2;
    temple.position.set(side * 0.07, 0.006, -0.058);
    glasses.add(temple);
  }

  const bridge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0028, 0.0028, 0.024, 6),
    frameGoldMat
  );
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.009, 0.009);
  glasses.add(bridge);

  return glasses;
}

const OUTFIT_TINT_MAP: Record<string, number> = {
  'outfit-varsity': 0xfef08a,
  'outfit-mafia': 0x475569,
  'outfit-crimson': 0xfb7185,
  'outfit-boss': 0xffffff,
  'outfit-halfpant': 0x38bdf8,
};

export function createGlbCharacterActor(options: {
  modelUrl: string;
  isFemale?: boolean;
  isPolice?: boolean;
  outfit?: Outfit;
  shadowTexture?: THREE.Texture;
  onLoaded?: () => void;
}): GlbActorController {
  const { modelUrl, isFemale = false, isPolice = false, shadowTexture, onLoaded } = options;

  let currentOutfit: Outfit = options.outfit
    ? { ...options.outfit }
    : {
        id: 'outfit-varsity',
        name: 'Default',
        price: 0,
        jacketColor: isPolice ? '#1D4ED8' : isFemale ? '#E11D48' : '#181C24',
        accentColor: isPolice ? '#F8FAFC' : '#F5A623',
        pantsColor: '#1E293B',
        glasses: !isFemale,
      };
  let resortEnabled = false;
  let partnerColors: { jacket: string; pants: string } | null = null;
  let currentWeapon: WeaponId = isPolice ? 'pistol' : 'fists';
  let isDowned = false;
  let downLerp = 0;
  let crouchLerp = 0;
  let lieLerp = 0;
  let disposed = false;

  const group = new THREE.Group();
  const actorBodyPivot = new THREE.Group();
  group.add(actorBodyPivot);

  const fallbackRig: HumanoidRig = createHumanoidModel({
    outfit: currentOutfit,
    isFemale,
    shadowTexture,
  });
  actorBodyPivot.add(fallbackRig.group);

  // Pre-build 3D weapon holder on fallback hand + GLB weapon holder
  const pistolMeshFallback = createWeaponMesh('pistol');
  const rifleMeshFallback = createWeaponMesh('rifle');
  pistolMeshFallback.position.set(0, -0.5, 0.08);
  rifleMeshFallback.position.set(0, -0.46, 0.08);
  fallbackRig.rightArm.add(pistolMeshFallback, rifleMeshFallback);

  let glbWeaponAnchor: THREE.Group | null = null;
  let pistolMeshGlb: THREE.Group | null = null;
  let rifleMeshGlb: THREE.Group | null = null;
  let foodPlateGlb: THREE.Group | null = null;
  let foodSpoonGlb: THREE.Group | null = null;
  let drinkCupGlb: THREE.Group | null = null;

  interface BoneRef {
    node: THREE.Object3D;
    baseRot: THREE.Euler;
  }
  const rigBones: {
    spine?: BoneRef;
    head?: BoneRef;
    upperArmR?: BoneRef;
    lowerArmR?: BoneRef;
    upperArmL?: BoneRef;
    lowerArmL?: BoneRef;
  } = {};

  const syncWeaponVisibility = () => {
    pistolMeshFallback.visible = currentWeapon === 'pistol';
    rifleMeshFallback.visible = currentWeapon === 'rifle';
    if (pistolMeshGlb && rifleMeshGlb) {
      pistolMeshGlb.visible = currentWeapon === 'pistol';
      rifleMeshGlb.visible = currentWeapon === 'rifle';
    }
  };
  syncWeaponVisibility();

  const findBoneByNames = (root: THREE.Object3D, candidates: string[]): BoneRef | undefined => {
    for (const c of candidates) {
      const obj = root.getObjectByName(c);
      if (obj) return { node: obj, baseRot: obj.rotation.clone() };
    }
    let found: THREE.Object3D | null = null;
    root.traverse((o) => {
      if (found) return;
      const n = (o.name || '').toLowerCase();
      if (candidates.some((c) => n === c.toLowerCase() || n.endsWith(c.toLowerCase()))) {
        found = o;
      }
    });
    return found ? { node: found, baseRot: (found as THREE.Object3D).rotation.clone() } : undefined;
  };

  let glbRoot: THREE.Object3D | null = null;
  let mixer: THREE.AnimationMixer | null = null;
  const actions = new Map<CharacterClipName, THREE.AnimationAction>();
  let activeClip: CharacterClipName = 'Idle';
  let activeOneShot: CharacterClipName | null = null;
  let oneShotCallback: (() => void) | undefined;
  let sunglassesGroup: THREE.Group | null = null;
  const clonedMaterials: THREE.Material[] = [];

  const suitMaterials: THREE.MeshStandardMaterial[] = [];
  const topMaterials: THREE.MeshStandardMaterial[] = [];
  const bottomMaterials: THREE.MeshStandardMaterial[] = [];
  const shoeMaterials: THREE.MeshStandardMaterial[] = [];

  const applyVisualStyle = () => {
    if (!glbRoot) {
      fallbackRig.updateOutfit(currentOutfit);
      fallbackRig.setResortMode?.(resortEnabled);
      if (partnerColors && !resortEnabled) {
        fallbackRig.setPartnerColors?.(partnerColors.jacket, partnerColors.pants);
      }
      return;
    }

    if (sunglassesGroup) {
      sunglassesGroup.visible = !isFemale && !resortEnabled && currentOutfit.glasses;
    }

    if (isPolice) {
      for (const m of suitMaterials) m.color.setHex(0x1e3a8a);
      for (const m of shoeMaterials) m.color.setHex(0x0f172a);
      return;
    }

    if (isFemale) {
      if (resortEnabled) {
        for (const m of topMaterials) m.color.set('#ff4d94');
        for (const m of bottomMaterials) m.color.set('#ec4899');
      } else if (partnerColors) {
        for (const m of topMaterials) m.color.set(partnerColors.jacket);
        for (const m of bottomMaterials) m.color.set(partnerColors.pants);
      } else {
        for (const m of topMaterials) m.color.setHex(0xffffff);
        for (const m of bottomMaterials) m.color.setHex(0xffffff);
      }
      return;
    }

    // Male (Shoaib) suit tinting preserving original detailed fabric texture
    if (resortEnabled || currentOutfit.isHalfPant) {
      for (const m of suitMaterials) m.color.setHex(0x67e8f9);
      for (const m of shoeMaterials) m.color.setHex(0xfef3c7);
    } else {
      const tint = OUTFIT_TINT_MAP[currentOutfit.id] ?? 0xffffff;
      for (const m of suitMaterials) m.color.setHex(tint);
      for (const m of shoeMaterials) m.color.setHex(0xffffff);
    }
  };

  const crossFadeTo = (
    targetClip: CharacterClipName,
    fadeSec = 0.2,
    loopMode: THREE.AnimationActionLoopStyles = THREE.LoopRepeat
  ) => {
    const nextAction = actions.get(targetClip);
    if (!nextAction) return;
    if (activeClip === targetClip && loopMode === THREE.LoopRepeat) return;

    const prevAction = actions.get(activeClip);
    nextAction.reset();
    nextAction.setLoop(
      loopMode,
      loopMode === THREE.LoopOnce ? 1 : Infinity
    );
    nextAction.clampWhenFinished = loopMode === THREE.LoopOnce;
    nextAction.setEffectiveTimeScale(1);
    nextAction.setEffectiveWeight(1);
    nextAction.play();

    if (prevAction && prevAction !== nextAction) {
      prevAction.crossFadeTo(nextAction, fadeSec, false);
    }
    activeClip = targetClip;
  };

  loadCachedGltf(modelUrl)
    .then((data) => {
      if (disposed) return;

      const cloned = SkeletonUtils.clone(data.scene);
      cloned.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(cloned);
      const size = new THREE.Vector3();
      box.getSize(size);
      if (size.y > 0.2) {
        const scaleFix = 1.76 / size.y;
        cloned.scale.multiplyScalar(scaleFix);
        cloned.updateMatrixWorld(true);
        const scaledBox = new THREE.Box3().setFromObject(cloned);
        cloned.position.y -= scaledBox.min.y;
      }

      cloned.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          mesh.frustumCulled = false;

          const cloneMat = (mat: THREE.Material) => {
            const c = mat.clone();
            clonedMaterials.push(c);
            const std = c as THREE.MeshStandardMaterial;
            if (typeof std.envMapIntensity === 'number') {
              std.envMapIntensity = 0.68;
            }
            const name = (c.name || '').toLowerCase();
            if (name.includes('male_casualsuit')) {
              suitMaterials.push(std);
            } else if (name.includes('shoes')) {
              shoeMaterials.push(std);
            } else if (name.includes('outfit_top')) {
              topMaterials.push(std);
            } else if (name.includes('outfit_bottom')) {
              bottomMaterials.push(std);
            }
            return c;
          };

          if (Array.isArray(mesh.material)) {
            mesh.material = mesh.material.map(cloneMat);
          } else if (mesh.material) {
            mesh.material = cloneMat(mesh.material);
          }
        }
      });

      const animMixer = new THREE.AnimationMixer(cloned);
      const clipNames: CharacterClipName[] = [
        'Idle',
        'Walk',
        'Run',
        'Jump',
        'SitDown',
        'SitIdle',
        'StandUp',
        'OpenWardrobe',
        'Wave',
      ];
      for (const name of clipNames) {
        const clip = THREE.AnimationClip.findByName(data.animations, name);
        if (clip) {
          actions.set(name, animMixer.clipAction(clip));
        }
      }

      animMixer.addEventListener('finished', (evt) => {
        const finishedName = evt.action.getClip().name as CharacterClipName;
        if (finishedName === activeOneShot) {
          activeOneShot = null;
          const cb = oneShotCallback;
          oneShotCallback = undefined;
          if (finishedName === 'SitDown') {
            crossFadeTo('SitIdle', 0.15, THREE.LoopRepeat);
          } else {
            crossFadeTo('Idle', 0.22, THREE.LoopRepeat);
          }
          cb?.();
        }
      });

      const idleAction = actions.get('Idle');
      if (idleAction) {
        idleAction.play();
        activeClip = 'Idle';
        animMixer.update(0.016);
      }

      if (!isFemale) {
        cloned.updateMatrixWorld(true);
        const headBone = cloned.getObjectByName('head');
        if (headBone) {
          const glasses = createSunglassesAccessory();
          const eyeWorldTarget = new THREE.Vector3(0, 1.64, 0.164);
          const localPos = headBone.worldToLocal(eyeWorldTarget.clone());
          glasses.position.copy(localPos);

          const headWorldQuat = new THREE.Quaternion();
          headBone.getWorldQuaternion(headWorldQuat);
          glasses.quaternion.copy(headWorldQuat).invert();

          sunglassesGroup = glasses;
          headBone.add(glasses);
        }

        // Attach 3D Gun Anchor to right hand aligned forward in Idle pose
        const handBone =
          cloned.getObjectByName('hand_r') ||
          cloned.getObjectByName('RightHand') ||
          cloned.getObjectByName('lowerarm_r') ||
          cloned;
        glbWeaponAnchor = new THREE.Group();
        const weaponAligner = new THREE.Group();
        pistolMeshGlb = createWeaponMesh('pistol');
        rifleMeshGlb = createWeaponMesh('rifle');
        weaponAligner.add(pistolMeshGlb, rifleMeshGlb);
        if (handBone === cloned) {
          glbWeaponAnchor.position.set(0.28, 0.96, 0.24);
        } else {
          const handWorldQuat = new THREE.Quaternion();
          handBone.getWorldQuaternion(handWorldQuat);
          glbWeaponAnchor.quaternion.copy(handWorldQuat).invert();
          glbWeaponAnchor.position.set(0, 0.04, 0.02);
          weaponAligner.rotation.set(0.32, 0, 0);
        }
        glbWeaponAnchor.add(weaponAligner);
        handBone.add(glbWeaponAnchor);
        syncWeaponVisibility();
      }

      // Cache skeletal bones for expressive eating/drinking/cooking/upper-body animations
      rigBones.spine = findBoneByNames(cloned, ['spine_02', 'spine_01', 'spine', 'Spine', 'mixamorigSpine']);
      rigBones.head = findBoneByNames(cloned, ['head', 'Head', 'mixamorigHead']);
      rigBones.upperArmR = findBoneByNames(cloned, ['upperarm_r', 'RightArm', 'arm_r', 'mixamorigRightArm']);
      rigBones.lowerArmR = findBoneByNames(cloned, ['lowerarm_r', 'RightForeArm', 'forearm_r', 'mixamorigRightForeArm']);
      rigBones.upperArmL = findBoneByNames(cloned, ['upperarm_l', 'LeftArm', 'arm_l', 'mixamorigLeftArm']);
      rigBones.lowerArmL = findBoneByNames(cloned, ['lowerarm_l', 'LeftForeArm', 'forearm_l', 'mixamorigLeftForeArm']);

      // Attach 3D Food Plate to left hand & Spoon/Cup to right hand for eating/drinking animations
      const leftHandBone =
        cloned.getObjectByName('hand_l') ||
        cloned.getObjectByName('LeftHand') ||
        rigBones.lowerArmL?.node ||
        cloned;
      const rightHandBone =
        cloned.getObjectByName('hand_r') ||
        cloned.getObjectByName('RightHand') ||
        rigBones.lowerArmR?.node ||
        cloned;

      const plateGrp = new THREE.Group();
      const thaliMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.22 });
      const plateMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.025, 16), thaliMat);
      const riceMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 8, 6),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.55 })
      );
      riceMesh.scale.y = 0.45;
      riceMesh.position.set(-0.025, 0.024, 0);
      const curryMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.036, 0.035, 10),
        new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.4 })
      );
      curryMesh.position.set(0.055, 0.024, 0.015);
      plateGrp.add(plateMesh, riceMesh, curryMesh);
      if (leftHandBone === cloned) {
        plateGrp.position.set(-0.22, 1.02, 0.36);
      } else {
        const lhQuat = new THREE.Quaternion();
        leftHandBone.getWorldQuaternion(lhQuat);
        plateGrp.quaternion.copy(lhQuat).invert();
        plateGrp.position.set(0, 0.06, 0.12);
      }
      plateGrp.visible = false;
      leftHandBone.add(plateGrp);
      foodPlateGlb = plateGrp;

      const spoonGrp = new THREE.Group();
      const spoonStick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.007, 0.007, 0.16, 6),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
      );
      spoonStick.rotation.x = Math.PI / 2;
      spoonStick.position.z = 0.06;
      const biteBall = new THREE.Mesh(
        new THREE.SphereGeometry(0.024, 6, 6),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
      );
      biteBall.position.z = 0.14;
      spoonGrp.add(spoonStick, biteBall);
      if (rightHandBone === cloned) {
        spoonGrp.position.set(0.24, 1.06, 0.32);
      } else {
        const rhQuat = new THREE.Quaternion();
        rightHandBone.getWorldQuaternion(rhQuat);
        spoonGrp.quaternion.copy(rhQuat).invert();
        spoonGrp.position.set(0, 0.04, 0.05);
      }
      spoonGrp.visible = false;
      rightHandBone.add(spoonGrp);
      foodSpoonGlb = spoonGrp;

      const cupGrp = new THREE.Group();
      const glassMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.028, 0.11, 10),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.3 })
      );
      cupGrp.add(glassMesh);
      if (rightHandBone === cloned) {
        cupGrp.position.set(0.22, 1.15, 0.28);
      } else {
        const rhQuat = new THREE.Quaternion();
        rightHandBone.getWorldQuaternion(rhQuat);
        cupGrp.quaternion.copy(rhQuat).invert();
        cupGrp.position.set(0, 0.05, 0.04);
      }
      cupGrp.visible = false;
      rightHandBone.add(cupGrp);
      drinkCupGlb = cupGrp;

      mixer = animMixer;
      glbRoot = cloned;

      actorBodyPivot.remove(fallbackRig.group);
      if (shadowTexture) {
        const shadowMat = new THREE.MeshBasicMaterial({
          map: shadowTexture,
          transparent: true,
          opacity: 0.52,
          depthWrite: false,
        });
        const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.54, 24), shadowMat);
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.y = 0.015;
        group.add(shadow);
      }
      actorBodyPivot.add(cloned);

      applyVisualStyle();
      onLoaded?.();
    })
    .catch((err) => {
      console.warn(`GLB load fallback active for ${modelUrl}:`, err);
    });

  return {
    group,
    isLoaded: () => Boolean(glbRoot),
    updateOutfit: (outfit: Outfit) => {
      currentOutfit = { ...outfit };
      applyVisualStyle();
    },
    setResortMode: (enabled: boolean) => {
      resortEnabled = enabled;
      applyVisualStyle();
    },
    setPartnerColors: (jacketColor: string, pantsColor: string) => {
      partnerColors = { jacket: jacketColor, pants: pantsColor };
      applyVisualStyle();
    },
    setWeapon: (weaponId: WeaponId) => {
      currentWeapon = weaponId;
      syncWeaponVisibility();
    },
    setDowned: (downed: boolean) => {
      isDowned = downed;
    },
    triggerOneShot: (clip, onDone) => {
      if (!glbRoot || !actions.has(clip)) {
        onDone?.();
        return;
      }
      activeOneShot = clip;
      oneShotCallback = onDone;
      crossFadeTo(clip, 0.16, THREE.LoopOnce);
    },
    update: (dt, state) => {
      const pose = state.actionPose ?? 'none';
      const targetDown = isDowned ? 1 : 0;
      const targetLie =
        !isDowned && (state.isLyingDown || pose === 'lie' || pose === 'sleep') ? 1 : 0;
      const targetSwim = !isDowned && pose === 'swim' ? 1 : 0;
      const targetCrouch =
        !isDowned && !targetLie && !targetSwim && state.isCrouching ? 1 : 0;
      const targetSitHeight =
        !isDowned && (pose === 'toilet' || pose === 'relax') ? 1 : 0;

      const blendRate = Math.min(1, dt * 10);
      downLerp += (targetDown - downLerp) * blendRate;
      lieLerp += (targetLie - lieLerp) * blendRate;
      crouchLerp += (targetCrouch - crouchLerp) * blendRate;

      const swimRoll = targetSwim * Math.sin(state.time * 5.2) * 0.14;
      const swimPitch = targetSwim * (Math.PI * 0.42);
      const horizBlend = Math.max(downLerp, lieLerp);

      actorBodyPivot.rotation.x = -horizBlend * (Math.PI / 2) + swimPitch;
      actorBodyPivot.rotation.z = swimRoll;

      let poseBobY = 0;
      if (pose === 'cook' || pose === 'sink' || pose === 'eat' || pose === 'drink') {
        poseBobY = Math.sin(state.time * 5.5) * 0.03;
      } else if (pose === 'shower') {
        poseBobY = Math.abs(Math.sin(state.time * 4.2)) * 0.04;
      } else if (pose === 'game_pc') {
        poseBobY = Math.sin(state.time * 7.5) * 0.015;
      } else if (pose === 'balcony_view' || pose === 'train_ride') {
        poseBobY = Math.sin(state.time * 2.2) * 0.015;
      } else if (targetSwim > 0) {
        poseBobY = -0.34 + Math.sin(state.time * 4.4) * 0.05;
      }

      actorBodyPivot.position.y =
        downLerp * 0.16 +
        lieLerp * 0.72 -
        crouchLerp * 0.32 -
        targetSitHeight * 0.12 +
        poseBobY;
      actorBodyPivot.position.z = lieLerp * 0.65 - targetSwim * 0.35;
      actorBodyPivot.scale.set(
        1 + crouchLerp * 0.08,
        1 - crouchLerp * 0.22,
        1 + crouchLerp * 0.08
      );

      if (foodPlateGlb) foodPlateGlb.visible = pose === 'eat';
      if (foodSpoonGlb) foodSpoonGlb.visible = pose === 'eat';
      if (drinkCupGlb) drinkCupGlb.visible = pose === 'drink';

      if (mixer && glbRoot) {
        if (!activeOneShot) {
          let desired: CharacterClipName = 'Idle';
          if (state.isJumping) {
            desired = 'Jump';
          } else if (
            state.isSitting ||
            pose === 'sit' ||
            pose === 'relax' ||
            pose === 'watch_tv' ||
            pose === 'toilet' ||
            pose === 'game_pc' ||
            pose === 'train_ride'
          ) {
            desired = 'SitIdle';
          } else if (pose === 'swim') {
            desired = 'Walk';
          } else if (state.speed > 245 && !state.isCrouching) {
            desired = 'Run';
          } else if (state.speed > 12) {
            desired = 'Walk';
          } else if (state.kissing) {
            desired = 'Idle';
          }
          if (desired !== activeClip && actions.has(desired)) {
            crossFadeTo(
              desired,
              desired === 'Jump' ? 0.12 : 0.18,
              desired === 'Jump' ? THREE.LoopOnce : THREE.LoopRepeat
            );
          }
          // Sync stride speed to character velocity so feet never slide
          const curAct = actions.get(activeClip);
          if (curAct) {
            if (activeClip === 'Walk') {
              curAct.setEffectiveTimeScale(Math.max(0.85, Math.min(1.45, state.speed / 155)));
            } else if (activeClip === 'Run') {
              curAct.setEffectiveTimeScale(Math.max(0.95, Math.min(1.4, state.speed / 280)));
            } else {
              curAct.setEffectiveTimeScale(1);
            }
          }
        }
        mixer.update(dt);

        // Layer realistic procedural bone motion for Eating, Drinking, Cooking, Swimming & Breathing
        if (pose === 'eat') {
          const cycle = (state.time * 1.55) % (Math.PI * 2);
          const lift = Math.max(0, Math.sin(cycle));
          const chew = Math.max(0, -Math.sin(cycle));
          if (rigBones.upperArmL) {
            rigBones.upperArmL.node.rotation.x += -0.62;
            rigBones.upperArmL.node.rotation.z += 0.16;
          }
          if (rigBones.lowerArmL) {
            rigBones.lowerArmL.node.rotation.x += -0.78;
          }
          if (rigBones.upperArmR) {
            rigBones.upperArmR.node.rotation.x += -0.58 - lift * 0.85;
            rigBones.upperArmR.node.rotation.z += -0.14;
          }
          if (rigBones.lowerArmR) {
            rigBones.lowerArmR.node.rotation.x += -0.65 - lift * 0.65;
          }
          if (rigBones.head) {
            rigBones.head.node.rotation.x += 0.14 - lift * 0.06 + chew * Math.sin(state.time * 13) * 0.04;
          }
          if (rigBones.spine) {
            rigBones.spine.node.rotation.x += 0.06 - lift * 0.03;
          }
        } else if (pose === 'drink') {
          const sip = 0.5 + 0.5 * Math.sin(state.time * 2.8);
          if (rigBones.upperArmR) {
            rigBones.upperArmR.node.rotation.x += -0.82 - sip * 0.55;
            rigBones.upperArmR.node.rotation.z += -0.15;
          }
          if (rigBones.lowerArmR) {
            rigBones.lowerArmR.node.rotation.x += -0.85 - sip * 0.38;
          }
          if (rigBones.head) {
            rigBones.head.node.rotation.x += -0.18 * sip;
          }
        } else if (pose === 'cook' || pose === 'sink') {
          const stir = Math.sin(state.time * 6.5);
          if (rigBones.upperArmL) rigBones.upperArmL.node.rotation.x += -0.55;
          if (rigBones.lowerArmL) rigBones.lowerArmL.node.rotation.x += -0.55;
          if (rigBones.upperArmR) {
            rigBones.upperArmR.node.rotation.x += -0.68 + stir * 0.15;
            rigBones.upperArmR.node.rotation.y += Math.cos(state.time * 6.5) * 0.18;
          }
          if (rigBones.lowerArmR) rigBones.lowerArmR.node.rotation.x += -0.68;
          if (rigBones.head) rigBones.head.node.rotation.x += 0.16;
        } else if (pose === 'shower') {
          if (rigBones.upperArmR) rigBones.upperArmR.node.rotation.x += -0.95 + Math.sin(state.time * 5.2) * 0.22;
          if (rigBones.lowerArmR) rigBones.lowerArmR.node.rotation.x += -0.75;
        }
      } else {
        const effSpeed =
          pose === 'swim'
            ? 2.2
            : pose === 'shower' || pose === 'game_pc'
              ? 0.9
              : state.speed > 12
                ? state.speed / 55
                : 0;
        animateHumanoid(fallbackRig, {
          speed: effSpeed,
          talking: state.talking,
          kissing: state.kissing,
          seated: Boolean(state.isSitting),
          pose,
          time: state.time,
        });
      }
    },
    dispose: () => {
      disposed = true;
      if (mixer) {
        mixer.stopAllAction();
      }
      for (const m of clonedMaterials) {
        m.dispose();
      }
    },
  };
}
