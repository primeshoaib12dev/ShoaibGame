export type MiniGameId = 'racer' | 'blaster';

export interface RacerObstacle {
  id: number;
  lane: 0 | 1 | 2;
  y: number; // 0 (top) to 1.15 (below player)
  kind: 'traffic' | 'coin';
  color: string;
}

export interface BlasterTarget {
  id: number;
  x: number; // 0..1 normalized
  y: number; // 0..1 normalized
  radius: number; // normalized radius
  vx: number;
  vy: number;
  points: number;
  color: string;
}

export function clampRacerLane(lane: number): 0 | 1 | 2 {
  if (lane <= 0) return 0;
  if (lane >= 2) return 2;
  return 1;
}

export function checkRacerCollision(playerLane: 0 | 1 | 2, obs: RacerObstacle): boolean {
  return obs.lane === playerLane && obs.y >= 0.72 && obs.y <= 0.9;
}

export function stepRacerEntities(
  obstacles: RacerObstacle[],
  playerLane: 0 | 1 | 2,
  scrollSpeed: number,
  dt: number
): {
  obstacles: RacerObstacle[];
  coinsCollected: number;
  crashed: boolean;
  passedScore: number;
} {
  const safeDt = Math.min(Math.max(dt, 0), 0.1);
  let coinsCollected = 0;
  let crashed = false;
  let passedScore = 0;
  const next: RacerObstacle[] = [];

  for (const obs of obstacles) {
    const ny = obs.y + scrollSpeed * safeDt;
    const moved: RacerObstacle = { ...obs, y: ny };
    if (checkRacerCollision(playerLane, moved)) {
      if (moved.kind === 'coin') {
        coinsCollected += 1;
        continue;
      }
      crashed = true;
      next.push(moved);
      continue;
    }
    if (ny > 1.08) {
      if (moved.kind === 'traffic') {
        passedScore += 10;
      }
      continue;
    }
    next.push(moved);
  }

  return { obstacles: next, coinsCollected, crashed, passedScore };
}

export function checkBlasterHit(
  hitX: number,
  hitY: number,
  target: BlasterTarget
): boolean {
  const dist = Math.hypot(hitX - target.x, hitY - target.y);
  return dist <= target.radius * 1.12;
}

export function stepBlasterTargets(
  targets: BlasterTarget[],
  dt: number
): BlasterTarget[] {
  const safeDt = Math.min(Math.max(dt, 0), 0.1);
  return targets.map((t) => {
    let nx = t.x + t.vx * safeDt;
    let ny = t.y + t.vy * safeDt;
    let vx = t.vx;
    let vy = t.vy;
    const pad = t.radius + 0.03;
    if (nx < pad) {
      nx = pad;
      vx = Math.abs(vx);
    } else if (nx > 1 - pad) {
      nx = 1 - pad;
      vx = -Math.abs(vx);
    }
    if (ny < pad + 0.08) {
      ny = pad + 0.08;
      vy = Math.abs(vy);
    } else if (ny > 1 - pad) {
      ny = 1 - pad;
      vy = -Math.abs(vy);
    }
    return { ...t, x: nx, y: ny, vx, vy };
  });
}

export function computeMiniGameCoinReward(score: number, gameId: MiniGameId): number {
  const safeScore = Math.max(0, Math.floor(score));
  if (safeScore < 10) return 0;
  const raw =
    gameId === 'racer'
      ? Math.round(safeScore * 0.35)
      : Math.round(safeScore * 0.45);
  return Math.max(15, Math.min(180, raw));
}
