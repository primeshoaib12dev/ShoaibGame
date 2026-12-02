import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CityPackPlacement, resolveCarModelUrl } from './worldLogic';

const packLoader = new GLTFLoader();
const packModelCache = new Map<string, Promise<THREE.Group>>();

function loadCachedPackScene(url: string): Promise<THREE.Group> {
  const existing = packModelCache.get(url);
  if (existing) return existing;

  const promise = new Promise<THREE.Group>((resolve, reject) => {
    packLoader.load(
      url,
      (gltf) => resolve(gltf.scene),
      undefined,
      (err) => {
        packModelCache.delete(url);
        reject(err);
      }
    );
  });
  packModelCache.set(url, promise);
  return promise;
}

function clonePackMeshTree(
  source: THREE.Group,
  options: {
    castShadow?: boolean;
    receiveShadow?: boolean;
    envMapIntensity?: number;
    disposables: THREE.Material[];
  }
): THREE.Group {
  const clone = source.clone(true);
  clone.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      mesh.castShadow = options.castShadow ?? true;
      mesh.receiveShadow = options.receiveShadow ?? true;
      mesh.frustumCulled = false;

      const handleMat = (mat: THREE.Material) => {
        const clonedMat = mat.clone();
        options.disposables.push(clonedMat);
        const std = clonedMat as THREE.MeshStandardMaterial;
        if (typeof std.envMapIntensity === 'number') {
          std.envMapIntensity = options.envMapIntensity ?? 0.55;
        }
        if (std.map) {
          std.map.colorSpace = THREE.SRGBColorSpace;
        }
        return clonedMat;
      };

      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map(handleMat);
      } else if (mesh.material) {
        mesh.material = handleMat(mesh.material);
      }
    }
  });
  return clone;
}

export function attachGlbCarToRig(options: {
  rigGroup: THREE.Group;
  catalogId: string;
  disposables: THREE.Material[];
  isDisposed: () => boolean;
}): void {
  const { rigGroup, catalogId, disposables, isDisposed } = options;
  const url = resolveCarModelUrl(catalogId);
  if (!url) return;

  loadCachedPackScene(url)
    .then((source) => {
      if (isDisposed()) return;
      const carClone = clonePackMeshTree(source, {
        castShadow: true,
        receiveShadow: true,
        envMapIntensity: 0.78,
        disposables,
      });

      const procBody = rigGroup.getObjectByName('proceduralBody');
      if (procBody) {
        procBody.visible = false;
      }
      rigGroup.add(carClone);
    })
    .catch((err) => {
      console.warn(`Car Pack GLB fallback active for ${url}:`, err);
    });
}

export function placeCityPackModels(options: {
  cityGroup: THREE.Group;
  placements: CityPackPlacement[];
  disposables: THREE.Material[];
  isDisposed: () => boolean;
}): void {
  const { cityGroup, placements, disposables, isDisposed } = options;

  for (const item of placements) {
    loadCachedPackScene(item.modelUrl)
      .then((source) => {
        if (isDisposed()) return;
        const prop = clonePackMeshTree(source, {
          castShadow: true,
          receiveShadow: true,
          envMapIntensity: 0.62,
          disposables,
        });
        prop.name = item.id;
        prop.position.set(item.x, item.y, item.z);
        prop.rotation.y = item.rotationY;
        prop.scale.set(item.scale[0], item.scale[1], item.scale[2]);
        cityGroup.add(prop);
      })
      .catch((err) => {
        console.warn(`City Pack GLB load failed for ${item.modelUrl}:`, err);
      });
  }
}
