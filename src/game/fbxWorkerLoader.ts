import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import type { HouseWorkerRole, HouseWorkerTask } from './worldLogic';

export interface FbxWorkerBoneMap {
  hips?: THREE.Bone;
  spine?: THREE.Bone;
  head?: THREE.Bone;
  leftArm?: THREE.Bone;
  leftForeArm?: THREE.Bone;
  rightArm?: THREE.Bone;
  rightForeArm?: THREE.Bone;
  leftUpLeg?: THREE.Bone;
  leftLeg?: THREE.Bone;
  rightUpLeg?: THREE.Bone;
  rightLeg?: THREE.Bone;
}

export interface FbxWorkerRestRotations {
  hips?: THREE.Euler;
  spine?: THREE.Euler;
  head?: THREE.Euler;
  leftArm?: THREE.Euler;
  leftForeArm?: THREE.Euler;
  rightArm?: THREE.Euler;
  rightForeArm?: THREE.Euler;
  leftUpLeg?: THREE.Euler;
  leftLeg?: THREE.Euler;
  rightUpLeg?: THREE.Euler;
  rightLeg?: THREE.Euler;
}

export interface FbxWorkerRig {
  role: HouseWorkerRole;
  group: THREE.Group;
  modelRoot: THREE.Object3D;
  bones: FbxWorkerBoneMap;
  rest: FbxWorkerRestRotations;
  trayProp: THREE.Group;
  broomProp: THREE.Group;
  wateringCanProp: THREE.Group;
  ladleProp: THREE.Group;
  loaded: boolean;
}

function createWorkerProps(): {
  trayProp: THREE.Group;
  broomProp: THREE.Group;
  wateringCanProp: THREE.Group;
  ladleProp: THREE.Group;
} {
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
  const curryMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45 });
  const riceMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.55 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82 });
  const strawMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 });
  const canMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4, metalness: 0.3 });

  // Serve Tray with 2 bowls
  const trayProp = new THREE.Group();
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.03, 16), steelMat);
  const bowl1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.07, 12), curryMat);
  bowl1.position.set(-0.07, 0.05, 0);
  const bowl2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.07, 12), riceMat);
  bowl2.position.set(0.08, 0.05, 0.03);
  trayProp.add(tray, bowl1, bowl2);
  trayProp.position.set(0, 1.05, 0.42);
  trayProp.visible = false;

  // Broom / Mop prop (proportioned cleanly at right-hand sweeping height)
  const broomProp = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.85, 8), woodMat);
  handle.position.y = 0.08;
  const bristles = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.26, 10), strawMat);
  bristles.position.y = -0.38;
  broomProp.add(handle, bristles);
  broomProp.position.set(0.24, 0.6, 0.28);
  broomProp.rotation.x = 0.65;
  broomProp.visible = false;

  // Garden Watering Can prop
  const wateringCanProp = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.24, 12), canMat);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.28, 8), canMat);
  spout.position.set(0, 0.08, 0.18);
  spout.rotation.x = 0.85;
  wateringCanProp.add(body, spout);
  wateringCanProp.position.set(0.28, 0.78, 0.3);
  wateringCanProp.visible = false;

  // Chef Ladle prop
  const ladleProp = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 8), steelMat);
  rod.rotation.x = Math.PI / 2;
  const cup = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 6), steelMat);
  cup.scale.y = 0.5;
  cup.position.set(0, 0, 0.22);
  ladleProp.add(rod, cup);
  ladleProp.position.set(0.24, 1.04, 0.32);
  ladleProp.visible = false;

  return { trayProp, broomProp, wateringCanProp, ladleProp };
}

function discoverBones(root: THREE.Object3D): {
  bones: FbxWorkerBoneMap;
  rest: FbxWorkerRestRotations;
} {
  const bones: FbxWorkerBoneMap = {};
  const rest: FbxWorkerRestRotations = {};

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Bone)) return;
    const n = obj.name.toLowerCase();
    if (!bones.hips && /hips/.test(n)) {
      bones.hips = obj;
      rest.hips = obj.rotation.clone();
    } else if (!bones.spine && /spine1|spine2|^.*spine$/.test(n)) {
      bones.spine = obj;
      rest.spine = obj.rotation.clone();
    } else if (!bones.head && /head/.test(n) && !/end|top/.test(n)) {
      bones.head = obj;
      rest.head = obj.rotation.clone();
    } else if (!bones.leftArm && /leftarm/.test(n)) {
      bones.leftArm = obj;
      rest.leftArm = obj.rotation.clone();
    } else if (!bones.leftForeArm && /leftforearm/.test(n)) {
      bones.leftForeArm = obj;
      rest.leftForeArm = obj.rotation.clone();
    } else if (!bones.rightArm && /rightarm/.test(n)) {
      bones.rightArm = obj;
      rest.rightArm = obj.rotation.clone();
    } else if (!bones.rightForeArm && /rightforearm/.test(n)) {
      bones.rightForeArm = obj;
      rest.rightForeArm = obj.rotation.clone();
    } else if (!bones.leftUpLeg && /leftupleg/.test(n)) {
      bones.leftUpLeg = obj;
      rest.leftUpLeg = obj.rotation.clone();
    } else if (!bones.leftLeg && /leftleg/.test(n) && !/upleg/.test(n)) {
      bones.leftLeg = obj;
      rest.leftLeg = obj.rotation.clone();
    } else if (!bones.rightUpLeg && /rightupleg/.test(n)) {
      bones.rightUpLeg = obj;
      rest.rightUpLeg = obj.rotation.clone();
    } else if (!bones.rightLeg && /rightleg/.test(n) && !/upleg/.test(n)) {
      bones.rightLeg = obj;
      rest.rightLeg = obj.rotation.clone();
    }
  });

  return { bones, rest };
}

export async function loadFbxHouseWorker(
  role: HouseWorkerRole,
  maxAniso = 4
): Promise<FbxWorkerRig> {
  const baseDir = role === 'cook' ? '/models/workers/cook/' : '/models/workers/housekeeper/';
  const fbxUrl = role === 'cook' ? `${baseDir}Modi.fbx` : `${baseDir}Running.fbx`;

  const manager = new THREE.LoadingManager();
  manager.setURLModifier((url) => {
    if (!url || url.startsWith('data:') || url.startsWith('blob:')) return url;
    if (url.startsWith('/models/workers/')) return url.replace(/\.psd$/i, '.png');
    const clean = url.split('?')[0].replace(/\.psd$/i, '.png');
    const fileName = clean.split(/[\\/]/).pop() ?? clean;
    if (!fileName) return url;
    return `${baseDir}${fileName}`;
  });

  const texLoader = new THREE.TextureLoader(manager);
  const loadSafeTex = (url: string) =>
    texLoader
      .loadAsync(url)
      .then((tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        return tex;
      })
      .catch(() => null);

  const [fbx, cookMainTex, cookGlassTex, hkMainTex] = await Promise.all([
    new FBXLoader(manager).loadAsync(fbxUrl),
    role === 'cook' ? loadSafeTex(`${baseDir}Modi_Texture.png`) : Promise.resolve(null),
    role === 'cook'
      ? loadSafeTex(`${baseDir}Glasses_Baked_Textures_baseColor.png`)
      : Promise.resolve(null),
    role === 'housekeeper' ? loadSafeTex(`${baseDir}trump_dif_txt.png`) : Promise.resolve(null),
  ]);

  // Normalize exact height to 1.75m resting on y = 0 while preserving original FBX geometry & PNG textures
  fbx.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(fbx);
  const rawSize = new THREE.Vector3();
  rawBox.getSize(rawSize);
  const scaleFactor = rawSize.y > 0.001 ? 1.75 / rawSize.y : 0.01;
  fbx.scale.setScalar(scaleFactor);
  fbx.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(fbx);
  const center = new THREE.Vector3();
  scaledBox.getCenter(center);
  fbx.position.x -= center.x;
  fbx.position.z -= center.z;
  fbx.position.y -= scaledBox.min.y;

  fbx.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        if (!m) continue;
        if (
          m instanceof THREE.MeshStandardMaterial ||
          m instanceof THREE.MeshPhongMaterial ||
          m instanceof THREE.MeshLambertMaterial
        ) {
          const label = `${child.name} ${m.name}`.toLowerCase();
          const hasImage = Boolean(m.map && m.map.image);
          const isUnmappedAccent = role === 'cook' && /pen_in_pocket|lambert\d+sg/.test(label) && !m.map;

          if (!hasImage && !isUnmappedAccent) {
            const fallbackTex =
              role === 'housekeeper'
                ? hkMainTex
                : /glass/.test(label)
                  ? cookGlassTex ?? cookMainTex
                  : cookMainTex;
            if (fallbackTex) {
              m.map = fallbackTex;
            }
          } else if (m.map && m.map.image) {
            m.map.colorSpace = THREE.SRGBColorSpace;
            m.map.anisotropy = maxAniso;
          }

          if (m.map) {
            m.color.setHex(0xffffff);
          }
          if ('emissive' in m && m.emissive instanceof THREE.Color) {
            m.emissive.setHex(0x000000);
          }
          if (m instanceof THREE.MeshPhongMaterial) {
            m.shininess = 14;
            m.specular.setHex(0x222222);
          }
          m.vertexColors = false;
          m.needsUpdate = true;
        }
      }
    }
  });

  const rootGroup = new THREE.Group();
  rootGroup.add(fbx);
  const { trayProp, broomProp, wateringCanProp, ladleProp } = createWorkerProps();
  rootGroup.add(trayProp, broomProp, wateringCanProp, ladleProp);

  const { bones, rest } = discoverBones(fbx);

  return {
    role,
    group: rootGroup,
    modelRoot: fbx,
    bones,
    rest,
    trayProp,
    broomProp,
    wateringCanProp,
    ladleProp,
    loaded: true,
  };
}

export function animateFbxWorker(
  rig: FbxWorkerRig,
  task: HouseWorkerTask,
  speed: number,
  talking: boolean,
  time: number
) {
  if (!rig.loaded) return;
  const { bones, rest } = rig;

  const isServing = task === 'carry_tray' || task === 'serve_table';
  const isCookingTask =
    task === 'wash_veg' ||
    task === 'chop_veg' ||
    task === 'cook_stove' ||
    task === 'stir_pot' ||
    task === 'plate_food' ||
    task === 'wash_utensils';
  const isSweepingTask =
    task === 'sweep_hall' ||
    task === 'sweep_rooms' ||
    task === 'mop_floor' ||
    task === 'dust_furniture' ||
    task === 'clean_table' ||
    task === 'clean_windows' ||
    task === 'collect_garbage' ||
    task === 'clean_bathroom' ||
    task === 'clean_toilet' ||
    task === 'clean_sink' ||
    task === 'clean_kitchen' ||
    task === 'trim_plants' ||
    task === 'collect_leaves';
  const isWateringTask = task === 'water_plants';
  const isSleeping = task === 'sleep_night';

  rig.trayProp.visible = isServing;
  rig.ladleProp.visible = isCookingTask;
  rig.broomProp.visible = isSweepingTask && !isSleeping;
  rig.wateringCanProp.visible = isWateringTask;

  // Reset bones to FBX rest rotations cleanly before applying additive procedural motion
  const restore = (bone?: THREE.Bone, base?: THREE.Euler) => {
    if (bone && base) bone.rotation.copy(base);
  };
  restore(bones.hips, rest.hips);
  restore(bones.spine, rest.spine);
  restore(bones.head, rest.head);
  restore(bones.leftArm, rest.leftArm);
  restore(bones.leftForeArm, rest.leftForeArm);
  restore(bones.rightArm, rest.rightArm);
  restore(bones.rightForeArm, rest.rightForeArm);
  restore(bones.leftUpLeg, rest.leftUpLeg);
  restore(bones.leftLeg, rest.leftLeg);
  restore(bones.rightUpLeg, rest.rightUpLeg);
  restore(bones.rightLeg, rest.rightLeg);

  if (isSleeping) {
    rig.modelRoot.rotation.x = -Math.PI / 2;
    rig.modelRoot.position.y = 0.25;
    return;
  }
  rig.modelRoot.rotation.x = 0;

  if (speed > 0.15) {
    const phase = time * 6.8;
    const stride = Math.sin(phase) * 0.42;
    if (bones.leftUpLeg) bones.leftUpLeg.rotation.x += stride;
    if (bones.rightUpLeg) bones.rightUpLeg.rotation.x -= stride;
    if (bones.leftLeg) bones.leftLeg.rotation.x += Math.max(0, -stride * 0.65);
    if (bones.rightLeg) bones.rightLeg.rotation.x += Math.max(0, stride * 0.65);
    if (isServing) {
      if (bones.leftArm) bones.leftArm.rotation.x -= 0.72;
      if (bones.rightArm) bones.rightArm.rotation.x -= 0.72;
    } else {
      if (bones.leftArm) bones.leftArm.rotation.x -= stride * 0.55;
      if (bones.rightArm) bones.rightArm.rotation.x += stride * 0.55;
    }
    if (bones.spine) bones.spine.rotation.y += Math.sin(phase) * 0.06;
  } else if (isCookingTask) {
    const chop = Math.sin(time * (task === 'chop_veg' ? 9.5 : 4.2));
    if (bones.rightArm) bones.rightArm.rotation.x -= 0.55 + chop * 0.2;
    if (bones.rightForeArm) bones.rightForeArm.rotation.x -= 0.45 + chop * 0.15;
    if (bones.leftArm) bones.leftArm.rotation.x -= 0.42;
    if (bones.spine) bones.spine.rotation.x += 0.08;
    if (bones.head) bones.head.rotation.x += 0.15;
    rig.ladleProp.position.set(0.22 + Math.cos(time * 5) * 0.05, 1.02 + Math.sin(time * 8) * 0.03, 0.34);
  } else if (isSweepingTask) {
    const sweep = Math.sin(time * 4.8);
    if (bones.rightArm) {
      bones.rightArm.rotation.x -= 0.48 + sweep * 0.24;
      bones.rightArm.rotation.z -= sweep * 0.14;
    }
    if (bones.leftArm) bones.leftArm.rotation.x -= 0.35 - sweep * 0.12;
    if (bones.spine) bones.spine.rotation.y += sweep * 0.12;
    rig.broomProp.rotation.z = sweep * 0.22;
  } else if (isWateringTask) {
    const pour = 0.5 + 0.5 * Math.sin(time * 2.5);
    if (bones.rightArm) bones.rightArm.rotation.x -= 0.62 + pour * 0.2;
    if (bones.spine) bones.spine.rotation.x += 0.12;
    rig.wateringCanProp.rotation.x = 0.28 * pour;
  } else if (isServing) {
    if (bones.leftArm) bones.leftArm.rotation.x -= 0.72;
    if (bones.rightArm) bones.rightArm.rotation.x -= 0.72;
  } else {
    // Gentle idle breathing
    if (bones.spine) bones.spine.rotation.x += Math.sin(time * 2.0) * 0.025;
  }

  if (talking) {
    if (bones.head) bones.head.rotation.y += Math.sin(time * 3.8) * 0.14;
    if (bones.head) bones.head.rotation.x += Math.sin(time * 7.2) * 0.06;
    if (!isServing && bones.leftArm) bones.leftArm.rotation.x -= 0.28 + Math.sin(time * 5.2) * 0.14;
  }
}
