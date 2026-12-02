import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Gamepad2, Trophy, X, Car, Crosshair, RotateCcw } from 'lucide-react';
import {
  BlasterTarget,
  checkBlasterHit,
  clampRacerLane,
  computeMiniGameCoinReward,
  MiniGameId,
  RacerObstacle,
  stepBlasterTargets,
  stepRacerEntities,
} from '../game/miniGameLogic';
import { soundEngine } from '../utils/audioEngine';

interface GamingMiniGameModalProps {
  initialGame?: MiniGameId;
  onEarnCoins: (amount: number, sourceLabel: string) => void;
  onClose: () => void;
}

const LANE_COLORS = ['#ef4444', '#38bdf8', '#a855f7', '#f97316'];

export const GamingMiniGameModal: React.FC<GamingMiniGameModalProps> = ({
  initialGame = 'racer',
  onEarnCoins,
  onClose,
}) => {
  const [gameId, setGameId] = useState<MiniGameId>(initialGame);
  const [phase, setPhase] = useState<'title' | 'playing' | 'gameover'>('title');
  const [score, setScore] = useState(0);
  const [bestScores, setBestScores] = useState<Record<MiniGameId, number>>({
    racer: 0,
    blaster: 0,
  });
  const [timeLeft, setTimeLeft] = useState(30);
  const [lastEarnedCoins, setLastEarnedCoins] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const gameIdRef = useRef(gameId);
  gameIdRef.current = gameId;

  const racerLaneRef = useRef<0 | 1 | 2>(1);
  const racerObstaclesRef = useRef<RacerObstacle[]>([]);
  const racerSpawnTimerRef = useRef(0);
  const racerElapsedRef = useRef(0);
  const nextIdRef = useRef(1);
  const scoreRef = useRef(0);

  const blasterTargetsRef = useRef<BlasterTarget[]>([]);
  const blasterTimerRef = useRef(30);
  const gpPrevPadRef = useRef<boolean[]>([]);

  const finishRound = useCallback(
    (finalScore: number, activeGame: MiniGameId) => {
      if (phaseRef.current !== 'playing') return;
      phaseRef.current = 'gameover';
      setPhase('gameover');
      setScore(finalScore);
      setBestScores((prev) => ({
        ...prev,
        [activeGame]: Math.max(prev[activeGame], finalScore),
      }));
      const earned = computeMiniGameCoinReward(finalScore, activeGame);
      setLastEarnedCoins(earned);
      if (earned > 0) {
        soundEngine.playCoin();
        onEarnCoins(
          earned,
          activeGame === 'racer' ? 'Desi Highway Racer' : 'Neon Target Blaster'
        );
      } else {
        soundEngine.playCrash();
      }
    },
    [onEarnCoins]
  );

  const startRound = useCallback((selectedGame: MiniGameId) => {
    soundEngine.playClick();
    scoreRef.current = 0;
    setScore(0);
    setLastEarnedCoins(0);
    racerLaneRef.current = 1;
    racerObstaclesRef.current = [];
    racerSpawnTimerRef.current = 0.35;
    racerElapsedRef.current = 0;
    blasterTimerRef.current = 30;
    setTimeLeft(30);

    const initialTargets: BlasterTarget[] = [];
    const colors = ['#f59e0b', '#ec4899', '#38bdf8', '#22c55e'];
    for (let i = 0; i < 4; i++) {
      initialTargets.push({
        id: nextIdRef.current++,
        x: 0.2 + i * 0.2,
        y: 0.25 + (i % 2) * 0.35,
        radius: 0.068,
        vx: (i % 2 === 0 ? 1 : -1) * (0.24 + i * 0.04),
        vy: (i % 2 === 0 ? -1 : 1) * (0.18 + i * 0.03),
        points: 15,
        color: colors[i % colors.length],
      });
    }
    blasterTargetsRef.current = initialTargets;
    phaseRef.current = 'playing';
    setPhase('playing');
    setGameId(selectedGame);
  }, []);

  const moveRacerLane = useCallback((delta: -1 | 1) => {
    if (phaseRef.current !== 'playing' || gameIdRef.current !== 'racer') return;
    const next = clampRacerLane(racerLaneRef.current + delta);
    if (next !== racerLaneRef.current) {
      racerLaneRef.current = next;
      soundEngine.playDialogueBlip(40);
    }
  }, []);

  const handleCanvasShoot = useCallback((clientX: number, clientY: number) => {
    if (phaseRef.current !== 'playing' || gameIdRef.current !== 'blaster') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = (clientX - rect.left) / Math.max(1, rect.width);
    const ny = (clientY - rect.top) / Math.max(1, rect.height);
    let hitAny = false;
    const remaining: BlasterTarget[] = [];
    const colors = ['#f59e0b', '#ec4899', '#38bdf8', '#22c55e'];

    for (const t of blasterTargetsRef.current) {
      if (!hitAny && checkBlasterHit(nx, ny, t)) {
        hitAny = true;
        scoreRef.current += t.points;
        setScore(scoreRef.current);
        soundEngine.playCoin();
        remaining.push({
          id: nextIdRef.current++,
          x: 0.15 + Math.random() * 0.7,
          y: 0.2 + Math.random() * 0.6,
          radius: Math.max(0.045, 0.068 - Math.min(0.02, scoreRef.current * 0.0001)),
          vx: (Math.random() > 0.5 ? 1 : -1) * (0.26 + Math.random() * 0.22),
          vy: (Math.random() > 0.5 ? 1 : -1) * (0.2 + Math.random() * 0.18),
          points: 15,
          color: colors[nextIdRef.current % colors.length],
        });
      } else {
        remaining.push(t);
      }
    }
    if (!hitAny) {
      soundEngine.playGunshot('pistol');
    }
    blasterTargetsRef.current = remaining;
  }, []);

  // Keyboard Controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (phaseRef.current !== 'playing') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          startRound(gameIdRef.current);
        }
        return;
      }
      if (gameIdRef.current === 'racer') {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          moveRacerLane(-1);
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          moveRacerLane(1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [moveRacerLane, onClose, startRound]);

  // 2D Canvas Simulation & Rendering Loop + Gamepad Support
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      // Gamepad support inside Mini-Game
      const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        const curButtons = pad.buttons.map((b) => b.pressed);
        const prev = gpPrevPadRef.current;
        const leftPressed = (curButtons[14] && !prev[14]) || ((pad.axes[0] ?? 0) < -0.55 && !(prev[99] ?? false));
        const rightPressed = (curButtons[15] && !prev[15]) || ((pad.axes[0] ?? 0) > 0.55 && !(prev[98] ?? false));
        const actionPressed = curButtons[0] && !prev[0];
        if (phaseRef.current === 'playing' && gameIdRef.current === 'racer') {
          if (leftPressed) moveRacerLane(-1);
          if (rightPressed) moveRacerLane(1);
        } else if (phaseRef.current !== 'playing' && actionPressed) {
          startRound(gameIdRef.current);
        }
        gpPrevPadRef.current = [
          ...curButtons,
        ];
        gpPrevPadRef.current[98] = (pad.axes[0] ?? 0) > 0.55;
        gpPrevPadRef.current[99] = (pad.axes[0] ?? 0) < -0.55;
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        if (gameIdRef.current === 'racer') {
          if (phaseRef.current === 'playing') {
            racerElapsedRef.current += dt;
            const speed = 0.62 + Math.min(0.65, racerElapsedRef.current * 0.022);
            racerSpawnTimerRef.current -= dt;
            if (racerSpawnTimerRef.current <= 0) {
              racerSpawnTimerRef.current = Math.max(0.38, 0.85 - racerElapsedRef.current * 0.012);
              const lane = Math.floor(Math.random() * 3) as 0 | 1 | 2;
              const isCoin = Math.random() < 0.34;
              racerObstaclesRef.current.push({
                id: nextIdRef.current++,
                lane,
                y: -0.08,
                kind: isCoin ? 'coin' : 'traffic',
                color: isCoin
                  ? '#facc15'
                  : LANE_COLORS[Math.floor(Math.random() * LANE_COLORS.length)],
              });
            }

            const stepRes = stepRacerEntities(
              racerObstaclesRef.current,
              racerLaneRef.current,
              speed,
              dt
            );
            racerObstaclesRef.current = stepRes.obstacles;
            if (stepRes.coinsCollected > 0) {
              soundEngine.playCoin();
              scoreRef.current += stepRes.coinsCollected * 20;
              setScore(scoreRef.current);
            }
            if (stepRes.passedScore > 0) {
              scoreRef.current += stepRes.passedScore;
              setScore(scoreRef.current);
            }
            if (stepRes.crashed) {
              finishRound(scoreRef.current, 'racer');
            }
          }

          // Render 3-lane Desi Highway
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, w, h);
          const roadX = w * 0.14;
          const roadW = w * 0.72;
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(roadX, 0, roadW, h);
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(roadX - 5, 0, 5, h);
          ctx.fillRect(roadX + roadW, 0, 5, h);

          // Dashed lane markers
          const laneW = roadW / 3;
          const dashOffset = (now * 0.28) % 44;
          ctx.fillStyle = '#e2e8f0';
          for (let l = 1; l <= 2; l++) {
            const lx = roadX + laneW * l;
            for (let y = -44 + dashOffset; y < h; y += 44) {
              ctx.fillRect(lx - 2, y, 4, 22);
            }
          }

          // Obstacles & Coins
          for (const obs of racerObstaclesRef.current) {
            const cx = roadX + laneW * (obs.lane + 0.5);
            const cy = obs.y * h;
            if (obs.kind === 'coin') {
              ctx.fillStyle = '#facc15';
              ctx.beginPath();
              ctx.arc(cx, cy, 13, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#78350f';
              ctx.font = 'bold 11px sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('₹', cx, cy + 0.5);
            } else {
              ctx.fillStyle = obs.color;
              ctx.fillRect(cx - 18, cy - 26, 36, 52);
              ctx.fillStyle = '#0f172a';
              ctx.fillRect(cx - 13, cy - 12, 26, 16);
              ctx.fillStyle = '#fde047';
              ctx.fillRect(cx - 14, cy + 21, 8, 5);
              ctx.fillRect(cx + 6, cy + 21, 8, 5);
            }
          }

          // Player Car (Gold Supercar)
          const px = roadX + laneW * (racerLaneRef.current + 0.5);
          const py = h * 0.82;
          ctx.fillStyle = '#f5a623';
          ctx.fillRect(px - 19, py - 28, 38, 56);
          ctx.fillStyle = '#090f1d';
          ctx.fillRect(px - 13, py - 14, 26, 18);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(px - 14, py - 28, 9, 6);
          ctx.fillRect(px + 5, py - 28, 9, 6);
        } else {
          // Neon Target Blaster
          if (phaseRef.current === 'playing') {
            blasterTargetsRef.current = stepBlasterTargets(blasterTargetsRef.current, dt);
            const nextSec = Math.max(0, blasterTimerRef.current - dt);
            if (Math.ceil(nextSec) !== Math.ceil(blasterTimerRef.current)) {
              setTimeLeft(Math.ceil(nextSec));
            }
            blasterTimerRef.current = nextSec;
            if (nextSec <= 0) {
              finishRound(scoreRef.current, 'blaster');
            }
          }

          ctx.fillStyle = '#090d16';
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = 'rgba(16,185,129,0.16)';
          ctx.lineWidth = 1;
          for (let gx = 0; gx < w; gx += 36) {
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx, h);
            ctx.stroke();
          }
          for (let gy = 0; gy < h; gy += 36) {
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.lineTo(w, gy);
            ctx.stroke();
          }

          for (const t of blasterTargetsRef.current) {
            const tx = t.x * w;
            const ty = t.y * h;
            const tr = t.radius * w;
            ctx.fillStyle = t.color;
            ctx.beginPath();
            ctx.arc(tx, ty, tr, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(tx, ty, tr * 0.55, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#090d16';
            ctx.beginPath();
            ctx.arc(tx, ty, tr * 0.22, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [finishRound, moveRacerLane, startRound]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mansion Gaming Room Arcade"
      data-testid="minigame-modal"
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 pointer-events-auto"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#091510] border-2 border-emerald-400/55 shadow-2xl overflow-hidden text-white">
        {/* Top Monitor Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#060d0a] border-b border-emerald-400/25">
          <div className="flex items-center gap-2">
            <Gamepad2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span className="text-xs font-extrabold tracking-wide uppercase text-emerald-300">
              Nazim Ultra RGB Arcade
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => startRound('racer')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 border ${
                gameId === 'racer'
                  ? 'bg-emerald-500 text-[#04120b] border-emerald-300'
                  : 'bg-white/5 text-slate-300 border-white/15'
              }`}
            >
              <Car className="w-3 h-3" aria-hidden="true" />
              <span>Racer</span>
            </button>
            <button
              type="button"
              onClick={() => startRound('blaster')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 border ${
                gameId === 'blaster'
                  ? 'bg-amber-400 text-[#04120b] border-amber-200'
                  : 'bg-white/5 text-slate-300 border-white/15'
              }`}
            >
              <Crosshair className="w-3 h-3" aria-hidden="true" />
              <span>Blaster</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Mini-Game"
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-red-500/80 flex items-center justify-center"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Live HUD Bar */}
        <div className="flex items-center justify-between px-4 py-2 bg-[#0b1912] text-xs font-bold border-b border-white/10">
          <div className="flex items-center gap-3 tabular-nums">
            <span data-testid="minigame-score" className="text-amber-300">
              Score: {score}
            </span>
            <span className="text-emerald-300 flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              Best: {bestScores[gameId]}
            </span>
          </div>
          {gameId === 'blaster' && (
            <span className="text-sky-300 tabular-nums">Time: {timeLeft}s</span>
          )}
          {gameId === 'racer' && (
            <span className="text-slate-300 text-[11px]">A / D या Arrow से लेन बदलें</span>
          )}
        </div>

        {/* Playable Arcade Canvas */}
        <div className="relative bg-black flex justify-center">
          <canvas
            ref={canvasRef}
            width={480}
            height={300}
            onPointerDown={(e) => handleCanvasShoot(e.clientX, e.clientY)}
            className="w-full max-w-[480px] h-[250px] sm:h-[290px] block cursor-crosshair touch-none"
          />

          {phase !== 'playing' && (
            <div className="absolute inset-0 bg-[#050a08]/88 flex flex-col items-center justify-center p-5 text-center space-y-3">
              <div className="text-lg font-extrabold text-amber-300">
                {phase === 'gameover'
                  ? gameId === 'racer'
                    ? 'गाड़ी टकरा गई! (Game Over)'
                    : 'समय पूरा हुआ! (Round Complete)'
                  : gameId === 'racer'
                    ? 'Desi Highway Racer'
                    : 'Neon Target Blaster'}
              </div>
              {phase === 'gameover' ? (
                <div className="space-y-1 text-xs">
                  <div className="text-white font-bold tabular-nums">
                    Final Score: {score} · Best: {bestScores[gameId]}
                  </div>
                  <div className="text-emerald-300 font-bold">
                    {lastEarnedCoins > 0
                      ? `+${lastEarnedCoins} Coins मिले!`
                      : 'Coins जीतने के लिए कम से कम 10 Score बनाएं!'}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-300 max-w-xs">
                  {gameId === 'racer'
                    ? 'ट्रैफिक कारों से बचें और ₹ Coins इकट्ठा करें! Keyboard, Touch या Gamepad से खेलें।'
                    : '30 सेकंड में चमकते टारगेट्स पर क्लिक/टैप करके Coins जीतें!'}
                </p>
              )}

              <button
                type="button"
                data-testid="minigame-start-btn"
                onClick={() => startRound(gameId)}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#04120b] font-extrabold text-xs flex items-center gap-2 shadow-lg"
              >
                {phase === 'gameover' && <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{phase === 'gameover' ? 'फिर से खेलें (Play Again)' : 'खेल शुरू करें (Start)'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile/Android Touch Controls Footer for Racer */}
        {gameId === 'racer' && (
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#060d0a] border-t border-emerald-400/20">
            <button
              type="button"
              onClick={() => moveRacerLane(-1)}
              className="flex-1 py-2 rounded-xl bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-400/40 text-xs font-extrabold"
            >
              ◀ बाएँ (Left)
            </button>
            <button
              type="button"
              onClick={() => moveRacerLane(1)}
              className="flex-1 py-2 rounded-xl bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-400/40 text-xs font-extrabold"
            >
              दाएँ (Right) ▶
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
