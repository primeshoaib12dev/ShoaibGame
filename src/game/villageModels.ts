import * as THREE from 'three';
import { createIndianWeddingCharacterModel, HumanoidRig, VehicleRig } from './threeModels';
import type { FestivalKind } from './worldLogic';

export function createGaoExtraLandmarkModel(
  kind: 'panchayat' | 'school' | 'hospital' | 'police' | 'bus_stand' | 'shop_stall',
  wallColor: string,
  roofColor: string,
  w: number,
  d: number,
  signTex: THREE.Texture
): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.78 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.65 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.8 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.28 });
  const signMat = new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide });

  if (kind === 'bus_stand') {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, d), steelMat);
    slab.position.y = 0.12;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.18, d + 0.4), roofMat);
    roof.position.y = 2.65;
    for (const px of [-w * 0.42, w * 0.42]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.5, 8), steelMat);
      pole.position.set(px, 1.35, -d * 0.35);
      g.add(pole);
    }
    const bench = new THREE.Mesh(new THREE.BoxGeometry(w * 0.65, 0.48, 0.65), woodMat);
    bench.position.set(0, 0.36, -0.2);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.82, 0.7), signMat);
    sign.position.set(0, 2.9, d * 0.45);
    g.add(slab, roof, bench, sign);
    return g;
  }

  if (kind === 'shop_stall') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, 1.05, d), woodMat);
    base.position.y = 0.525;
    for (const px of [-w * 0.44, w * 0.44]) {
      for (const pz of [-d * 0.42, d * 0.42]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.5, 8), woodMat);
        post.position.set(px, 1.45, pz);
        g.add(post);
      }
    }
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.16, d + 0.5), roofMat);
    canopy.position.y = 2.65;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.92, 0.65), signMat);
    sign.position.set(0, 2.95, d * 0.52);
    g.add(base, canopy, sign);
    return g;
  }

  // Full civic buildings: Panchayat Bhawan, School, Hospital, Police Chowki
  const bodyH = 3.5;
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, bodyH, d), wallMat);
  body.position.y = bodyH / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.38, d + 0.5), roofMat);
  roof.position.y = bodyH + 0.18;
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.25, 0.18), woodMat);
  door.position.set(0, 1.12, d * 0.5 + 0.06);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w * 0.86, 6.2), 1.05), signMat);
  sign.position.set(0, bodyH - 0.55, d * 0.5 + 0.16);
  g.add(body, roof, door, sign);

  for (const wx of [-w * 0.3, w * 0.3]) {
    const win = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 1.0, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.45 })
    );
    win.position.set(wx, 1.9, d * 0.5 + 0.05);
    g.add(win);
  }

  if (kind === 'hospital') {
    const crossMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.05, 0.14), crossMat);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.32, 0.14), crossMat);
    vBar.position.set(0, bodyH + 0.72, d * 0.48);
    hBar.position.set(0, bodyH + 0.72, d * 0.48);
    g.add(vBar, hBar);
  } else if (kind === 'police') {
    const barRed = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.25, 0.3), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    const barBlue = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.25, 0.3), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    barRed.position.set(-0.35, bodyH + 0.5, d * 0.45);
    barBlue.position.set(0.35, bodyH + 0.5, d * 0.45);
    g.add(barRed, barBlue);
  } else if (kind === 'panchayat') {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.2, 8), steelMat);
    mast.position.set(0, bodyH + 1.2, 0);
    const flagS = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.2, 0.04), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
    const flagW = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.2, 0.04), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    const flagG = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.2, 0.04), new THREE.MeshBasicMaterial({ color: 0x16a34a }));
    flagS.position.set(0.45, bodyH + 2.05, 0);
    flagW.position.set(0.45, bodyH + 1.85, 0);
    flagG.position.set(0.45, bodyH + 1.65, 0);
    g.add(mast, flagS, flagW, flagG);
  }
  return g;
}

export function createParkedBusModel(): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.38, metalness: 0.25 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.55 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.85 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.2, 6.4), bodyMat);
  body.position.y = 1.45;
  body.castShadow = true;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.25, 6.2), roofMat);
  roof.position.y = 2.65;
  const winStrip = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.72, 5.2), glassMat);
  winStrip.position.set(0, 1.9, 0.1);
  g.add(body, roof, winStrip);

  const wGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.28, 12);
  wGeo.rotateZ(Math.PI / 2);
  for (const wx of [-1.12, 1.12]) {
    for (const wz of [-2.0, 2.0]) {
      const w = new THREE.Mesh(wGeo, tireMat);
      w.position.set(wx, 0.42, wz);
      g.add(w);
    }
  }
  return g;
}

export function createElectricityPoleModel(): { group: THREE.Group; bulbMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7, metalness: 0.35 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.2,
  });

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 5.2, 8), poleMat);
  post.position.y = 2.6;
  const crossArm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.1), poleMat);
  crossArm.position.set(0, 4.9, 0);
  const lampArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 1.15), poleMat);
  lampArm.position.set(0, 4.55, 0.55);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), bulbMat);
  bulb.position.set(0, 4.4, 1.05);
  g.add(post, crossArm, lampArm, bulb);
  return { group: g, bulbMat };
}

export function createCricketGroundModel(): THREE.Group {
  const g = new THREE.Group();
  const fieldMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.88 });
  const pitchMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.92 });
  const stumpMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.5 });

  const oval = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 6.8, 0.05, 28), fieldMat);
  oval.position.y = 0.025;
  const pitch = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.07, 7.6), pitchMat);
  pitch.position.y = 0.04;
  g.add(oval, pitch);

  for (const sz of [-3.4, 3.4]) {
    for (const sx of [-0.14, 0, 0.14]) {
      const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 6), stumpMat);
      stump.position.set(sx, 0.36, sz);
      g.add(stump);
    }
  }
  return g;
}

export function createCropFarmingFieldModel(): THREE.Group {
  const g = new THREE.Group();
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.96 });
  const cropMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.8 });

  const plot = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.08, 5.2), soilMat);
  plot.position.y = 0.04;
  g.add(plot);

  for (let rx = -3.6; rx <= 3.6; rx += 0.9) {
    for (let rz = -2.0; rz <= 2.0; rz += 0.8) {
      const stalk = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.78, 6), cropMat);
      stalk.position.set(rx, 0.42, rz);
      g.add(stalk);
    }
  }
  return g;
}

export function createChaupalFestivalPropsModel(festival: FestivalKind): THREE.Group {
  const g = new THREE.Group();
  const colors =
    festival === 'holi'
      ? [0xec4899, 0x22c55e, 0xfacc15, 0x3b82f6]
      : festival === 'diwali'
        ? [0xf59e0b, 0xfde047, 0xf97316, 0xfef08a]
        : festival === 'chhath'
          ? [0xf97316, 0xfacc15, 0x16a34a, 0xfffbeb]
          : [0x10b981, 0xfacc15, 0xfffbeb, 0x059669];

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const mat = new THREE.MeshStandardMaterial({
      color: colors[i % colors.length],
      emissive: festival === 'diwali' || festival === 'eid' ? colors[i % colors.length] : 0x000000,
      emissiveIntensity: 0.65,
      roughness: 0.35,
    });
    const prop = new THREE.Mesh(
      festival === 'holi' ? new THREE.CylinderGeometry(0.28, 0.25, 0.55, 10) : new THREE.SphereGeometry(0.22, 10, 8),
      mat
    );
    prop.position.set(Math.cos(angle) * 2.2, 0.35, Math.sin(angle) * 2.2);
    g.add(prop);
  }
  return g;
}

export function createTractorModel(color = '#dc2626', accent = '#facc15'): VehicleRig {
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];
  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.35 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.35, metalness: 0.4 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 3.2), bodyMat);
  chassis.position.set(0, 0.65, 0);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.85, 1.85), bodyMat);
  hood.position.set(0, 1.18, 0.72);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.72, 0.14), accentMat);
  grille.position.set(0, 1.15, 1.66);
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.1, 8), tireMat);
  exhaust.position.set(0.42, 1.85, 0.95);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.55), tireMat);
  seat.position.set(0, 1.25, -0.75);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.1, 1.4), accentMat);
  roof.position.set(0, 2.35, -0.65);
  group.add(chassis, hood, grille, exhaust, seat, roof);

  const rearGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.42, 16);
  rearGeo.rotateZ(Math.PI / 2);
  const frontGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 14);
  frontGeo.rotateZ(Math.PI / 2);
  for (const wx of [-0.95, 0.95]) {
    const rw = new THREE.Mesh(rearGeo, tireMat);
    rw.position.set(wx, 0.68, -0.82);
    wheels.push(rw);
    group.add(rw);
  }
  for (const wx of [-0.72, 0.72]) {
    const fw = new THREE.Mesh(frontGeo, tireMat);
    fw.position.set(wx, 0.38, 1.15);
    wheels.push(fw);
    group.add(fw);
  }
  return { group, wheels };
}

export function createAutoRickshawModel(color = '#eab308', accent = '#15803d'): VehicleRig {
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];
  const yellowMat = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.2 });
  const greenMat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.42 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.5 });

  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.68, 2.45), greenMat);
  lower.position.set(0, 0.56, 0);
  const frontShield = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.95, 0.5), yellowMat);
  frontShield.position.set(0, 0.85, 0.98);
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.08), glassMat);
  windshield.position.set(0, 1.52, 0.92);
  windshield.rotation.x = -0.25;
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.75, 2.05), canopyMat);
  canopy.position.set(0, 1.75, -0.2);
  group.add(lower, frontShield, windshield, canopy);

  const wGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.18, 12);
  wGeo.rotateZ(Math.PI / 2);
  const wFront = new THREE.Mesh(wGeo, canopyMat);
  wFront.position.set(0, 0.28, 1.08);
  wheels.push(wFront);
  group.add(wFront);
  for (const wx of [-0.72, 0.72]) {
    const rw = new THREE.Mesh(wGeo, canopyMat);
    rw.position.set(wx, 0.28, -0.85);
    wheels.push(rw);
    group.add(rw);
  }
  return { group, wheels };
}

export function createAnandViharTicketCounterModel(signTex: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.22 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.42 });

  const hall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.8, 3.2), marbleMat);
  hall.position.set(0, 1.4, -1.2);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.35, 3.9), roofMat);
  roof.position.set(0, 2.95, -1.2);
  const glassPane = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.1, 0.08), glassMat);
  glassPane.position.set(0, 1.55, 0.42);
  const counterLedge = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 0.6), brassMat);
  counterLedge.position.set(0, 1.0, 0.55);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 0.85), new THREE.MeshBasicMaterial({ map: signTex }));
  sign.position.set(0, 2.45, 0.46);
  g.add(hall, roof, glassPane, counterLedge, sign);

  // Queue Stanchions + Brass Rails
  for (const qx of [-0.75, 0.75]) {
    for (const qz of [1.2, 2.4, 3.6]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.9, 8), brassMat);
      post.position.set(qx, 0.45, qz);
      g.add(post);
    }
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.45, 8), brassMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(qx, 0.85, 2.4);
    g.add(rail);
  }

  // Ticket Clerk inside window + 3 queued passengers + RPF Guard
  const clerk = createIndianWeddingCharacterModel({ role: 'waiter', jacketColor: '#1d4ed8', pantsColor: '#0f172a' });
  clerk.group.position.set(0, 0, -0.15);
  g.add(clerk.group);

  const passengerColors = ['#0284c7', '#16a34a', '#be185d'];
  for (let i = 0; i < 3; i++) {
    const p = createIndianWeddingCharacterModel({
      role: i === 2 ? 'guest_f' : 'guest_m',
      jacketColor: passengerColors[i],
      pantsColor: '#1e293b',
    });
    p.group.rotation.y = Math.PI;
    p.group.position.set(0, 0, 1.35 + i * 0.95);
    g.add(p.group);
  }

  const guard = createIndianWeddingCharacterModel({ role: 'waiter', jacketColor: '#b45309', pantsColor: '#78350f' });
  guard.group.position.set(2.35, 0, 1.4);
  g.add(guard.group);

  // Glowing Railway Signal Post beside platform
  const sigPole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 4.2, 8), new THREE.MeshStandardMaterial({ color: 0x334155 }));
  sigPole.position.set(-3.3, 2.1, 0);
  const sigBox = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.05, 0.35), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
  sigBox.position.set(-3.3, 3.85, 0);
  const sigGreen = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
  sigGreen.position.set(-3.3, 4.05, 0.18);
  const sigRed = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  sigRed.position.set(-3.3, 3.65, 0.18);
  g.add(sigPole, sigBox, sigGreen, sigRed);

  return g;
}

export function createMultiClassExpressTrainModel(): { group: THREE.Group; wheels: THREE.Mesh[] } {
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];
  const locoMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.25, metalness: 0.55 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3, metalness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.8 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.55 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.85 });

  // WAP-7 Electric Locomotive at +Z front
  const loco = new THREE.Mesh(new THREE.BoxGeometry(2.85, 2.55, 5.4), locoMat);
  loco.position.set(0, 1.68, 7.6);
  const locoStripe = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.34, 5.45), redMat);
  locoStripe.position.set(0, 1.2, 7.6);
  const headlight = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 12), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
  headlight.rotation.x = Math.PI / 2;
  headlight.position.set(0, 1.5, 10.35);
  const driver = createIndianWeddingCharacterModel({ role: 'waiter', jacketColor: '#0284c7', pantsColor: '#0f172a' });
  driver.group.position.set(0, 0.9, 9.2);
  driver.group.scale.setScalar(0.8);
  group.add(loco, locoStripe, headlight, driver.group);

  // 5 Distinct Passenger Coaches (1AC, 2AC, 3AC, Sleeper, General)
  const coachColors = [0x991b1b, 0x0f766e, 0x1d4ed8, 0x334155, 0x78350f];
  const wGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.22, 12);
  wGeo.rotateZ(Math.PI / 2);

  for (let i = 0; i < 5; i++) {
    const cz = 2.6 - i * 4.4;
    const cMat = new THREE.MeshStandardMaterial({ color: coachColors[i], roughness: 0.38, metalness: 0.45 });
    const coach = new THREE.Mesh(new THREE.BoxGeometry(2.75, 2.4, 4.1), cMat);
    coach.position.set(0, 1.62, cz);
    const band = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 4.12), goldMat);
    band.position.set(0, 1.15, cz);
    const win = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.65, 3.2), glassMat);
    win.position.set(0, 2.0, cz);
    group.add(coach, band, win);

    for (const wx of [-1.22, 1.22]) {
      const w = new THREE.Mesh(wGeo, wheelMat);
      w.position.set(wx, 0.42, cz);
      wheels.push(w);
      group.add(w);
    }
  }

  return { group, wheels };
}

export function createGamingConsoleSetupModel(): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
  const tvFrameMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.25, metalness: 0.85 });
  const screenMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x38bdf8, emissiveIntensity: 0.95 });
  const consoleWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
  const ledMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  const stand = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 0.72), woodMat);
  stand.position.set(0, 0.275, 0);
  const tv = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.3, 0.08), tvFrameMat);
  tv.position.set(0, 1.45, -0.18);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.18, 1.14), screenMat);
  screen.position.set(0, 1.45, -0.13);

  // Sleek PS5-inspired Console Tower + glowing blue LED seam
  const psTower = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.48, 0.34), consoleWhite);
  psTower.position.set(-0.75, 0.79, 0.05);
  const psLed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.46, 0.04), ledMat);
  psLed.position.set(-0.75, 0.79, 0.21);

  // Two DualSense Controllers on charging dock
  for (const cx of [0.35, 0.68]) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.16), consoleWhite);
    pad.position.set(cx, 0.59, 0.12);
    g.add(pad);
  }

  // Lounge Pouf / Beanbag seat in front
  const beanbag = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 14, 10),
    new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.85 })
  );
  beanbag.scale.y = 0.65;
  beanbag.position.set(0, 0.28, 1.45);
  g.add(stand, tv, screen, psTower, psLed, beanbag);
  return g;
}

export function createBathroomPrivacyCurtainModel(): THREE.Group {
  const g = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.2 });
  const curtainMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    roughness: 0.75,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.92,
  });
  const towelMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.9 });

  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 8), brassMat);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, 2.35, 0);
  const curtain = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.15), curtainMat);
  curtain.position.set(-0.15, 1.25, 0);

  // Wall Towel Rack & Folded Towels
  const towelBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 8), brassMat);
  towelBar.rotation.z = Math.PI / 2;
  towelBar.position.set(1.25, 1.25, 0);
  const towel = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.08), towelMat);
  towel.position.set(1.25, 0.98, 0.03);
  g.add(rod, curtain, towelBar, towel);
  return g;
}

export function createShaadiDjSetupModel(): {
  group: THREE.Group;
  tileMats: THREE.MeshStandardMaterial[];
} {
  const group = new THREE.Group();
  const tileMats: THREE.MeshStandardMaterial[] = [];
  const consoleMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.75 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.2 });

  // DJ Booth + Dual Turntables + DJ NPC
  const desk = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.15, 0.95), consoleMat);
  desk.position.set(0, 0.575, -1.45);
  const deckTrim = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.1, 1.02), goldMat);
  deckTrim.position.set(0, 1.16, -1.45);
  group.add(desk, deckTrim);

  for (const sx of [-2.3, 2.3]) {
    const spk = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.25, 0.85), consoleMat);
    spk.position.set(sx, 1.125, -1.45);
    const woofer = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 14), goldMat);
    woofer.rotation.x = Math.PI / 2;
    woofer.position.set(sx, 0.85, -1.0);
    group.add(spk, woofer);
  }

  const djRig = createIndianWeddingCharacterModel({ role: 'guest_m', jacketColor: '#7c3aed', pantsColor: '#0f172a' });
  djRig.group.position.set(0, 0, -2.25);
  group.add(djRig.group);

  // 3x3 Glowing LED Dance Floor
  const palette = [0xec4899, 0x38bdf8, 0xfacc15, 0x22c55e, 0xa855f7];
  let idx = 0;
  for (let gx = -1; gx <= 1; gx++) {
    for (let gz = -1; gz <= 1; gz++) {
      const col = palette[idx % palette.length];
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      });
      tileMats.push(mat);
      const tile = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 1.18), mat);
      tile.position.set(gx * 1.24, 0.03, 0.85 + gz * 1.24);
      group.add(tile);
      idx++;
    }
  }

  // 3 Wedding Dancers on LED Dance Floor
  const dancerOffsets = [
    { x: -1.1, z: 0.6, j: '#f43f5e', p: '#fef08a', role: 'guest_f' as const },
    { x: 1.1, z: 0.65, j: '#0284c7', p: '#fffbeb', role: 'guest_m' as const },
    { x: 0, z: 1.55, j: '#f59e0b', p: '#7c2d12', role: 'guest_m' as const },
  ];
  for (const d of dancerOffsets) {
    const dancer = createIndianWeddingCharacterModel({ role: d.role, jacketColor: d.j, pantsColor: d.p });
    dancer.group.position.set(d.x, 0, d.z);
    dancer.group.name = 'shaadiDancer';
    group.add(dancer.group);
  }

  return { group, tileMats };
}

export function createWeddingPhotographerRig(): {
  group: THREE.Group;
  rig: HumanoidRig;
  flashLight: THREE.PointLight;
  flashBulbMat: THREE.MeshBasicMaterial;
} {
  const group = new THREE.Group();
  const rig = createIndianWeddingCharacterModel({ role: 'guest_m', jacketColor: '#334155', pantsColor: '#0f172a' });
  group.add(rig.group);

  const tripodMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.3 });
  const tripod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.24, 1.22, 8), tripodMat);
  tripod.position.set(0.32, 0.61, 0.38);
  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.22), tripodMat);
  camBody.position.set(0.32, 1.3, 0.38);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.18, 10), tripodMat);
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0.32, 1.3, 0.22);

  const flashBulbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const flashBulb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.06), flashBulbMat);
  flashBulb.position.set(0.32, 1.44, 0.3);
  const flashLight = new THREE.PointLight(0xffffff, 0, 12);
  flashLight.position.set(0.32, 1.5, 0.1);
  group.add(tripod, camBody, lens, flashBulb, flashLight);

  return { group, rig, flashLight, flashBulbMat };
}

export interface BaratProcessionRig {
  group: THREE.Group;
  dancers: THREE.Group[];
  dholPlayers: THREE.Group[];
  fireworkSparks: { mesh: THREE.Mesh; angle: number; baseX: number; baseZ: number }[];
}

export function createWeddingBaratProcessionModel(): BaratProcessionRig {
  const group = new THREE.Group();
  const whiteHorseMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.6 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.22 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 });

  // 1. Royal Decorated Dulha Ghodi (White Horse with Golden Saddle & Crimson Jhool)
  const ghodi = new THREE.Group();
  const hBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.1, 6, 10), whiteHorseMat);
  hBody.rotation.x = Math.PI / 2;
  hBody.position.set(0, 1.1, 0);
  const hCloth = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.45, 0.85), crimsonMat);
  hCloth.position.set(0, 1.15, -0.05);
  const hSaddleTrim = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.9), goldMat);
  hSaddleTrim.position.set(0, 1.38, -0.05);
  const hNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.85, 8), whiteHorseMat);
  hNeck.rotation.x = 0.45;
  hNeck.position.set(0, 1.55, 0.65);
  const hHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.52), whiteHorseMat);
  hHead.rotation.x = 0.35;
  hHead.position.set(0, 1.88, 0.92);
  const hPlume = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.32, 8), goldMat);
  hPlume.position.set(0, 2.12, 0.82);
  ghodi.add(hBody, hCloth, hSaddleTrim, hNeck, hHead, hPlume);
  for (const lx of [-0.2, 0.2]) {
    for (const lz of [-0.45, 0.45]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.95, 6), whiteHorseMat);
      leg.position.set(lx, 0.475, lz);
      ghodi.add(leg);
    }
  }
  ghodi.position.set(0, 0, -0.4);
  group.add(ghodi);

  // 2. Royal Brass & Crimson Wedding Chhatri Canopy beside Ghodi
  const chhatriPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 3.1, 8), goldMat);
  chhatriPole.position.set(1.15, 1.55, -0.35);
  const chhatriDome = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.55, 14), crimsonMat);
  chhatriDome.position.set(1.15, 3.05, -0.35);
  const chhatriRim = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.055, 6, 16), goldMat);
  chhatriRim.rotation.x = Math.PI / 2;
  chhatriRim.position.set(1.15, 2.78, -0.35);
  group.add(chhatriPole, chhatriDome, chhatriRim);

  // 3. Two Festive Dhol Players with Hanging Brass Drums
  const dholPlayers: THREE.Group[] = [];
  for (const [dx, dz] of [
    [-1.65, 0.85],
    [1.65, 0.85],
  ]) {
    const dp = createIndianWeddingCharacterModel({
      role: 'guest_m',
      jacketColor: '#eab308',
      pantsColor: '#fffbeb',
    });
    const dholDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.58, 12), woodMat);
    dholDrum.rotation.z = Math.PI / 2;
    dholDrum.position.set(0, 1.05, 0.34);
    const dholRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 6, 12), goldMat);
    dholRim.rotation.y = Math.PI / 2;
    dholRim.position.set(0.29, 1.05, 0.34);
    dp.group.add(dholDrum, dholRim);
    dp.group.position.set(dx, 0, dz);
    group.add(dp.group);
    dholPlayers.push(dp.group);
  }

  // 4. Two Baraati Dancers
  const dancers: THREE.Group[] = [];
  for (const [bx, bz, jc] of [
    [-1.1, 2.05, '#ec4899'],
    [1.1, 2.05, '#2563eb'],
  ] as [number, number, string][]) {
    const bd = createIndianWeddingCharacterModel({
      role: 'guest_m',
      jacketColor: jc,
      pantsColor: '#fef3c7',
    });
    bd.group.position.set(bx, 0, bz);
    group.add(bd.group);
    dancers.push(bd.group);
  }

  // 5. Fireworks Launcher Pots & Pooled Spark Spheres
  const fireworkSparks: { mesh: THREE.Mesh; angle: number; baseX: number; baseZ: number }[] = [];
  const sparkColors = [0xfacc15, 0xff4d94, 0x38bdf8, 0xf97316, 0x22c55e, 0xe879f9];
  for (const lx of [-2.4, 2.4]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.45, 10), crimsonMat);
    pot.position.set(lx, 0.225, -1.35);
    group.add(pot);
  }
  for (let i = 0; i < 12; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: sparkColors[i % sparkColors.length] });
    const spark = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), mat);
    spark.visible = false;
    const baseX = i < 6 ? -2.4 : 2.4;
    const baseZ = -1.35;
    spark.position.set(baseX, 0.6, baseZ);
    group.add(spark);
    fireworkSparks.push({
      mesh: spark,
      angle: ((i % 6) / 6) * Math.PI * 2,
      baseX,
      baseZ,
    });
  }

  return { group, dancers, dholPlayers, fireworkSparks };
}
