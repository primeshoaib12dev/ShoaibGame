import React, { useEffect, useState } from 'react';
import { Megaphone, TrainFront, Volume2, X } from 'lucide-react';
import { TrainTicketRecord } from '../game/worldLogic';
import { soundEngine } from '../utils/audioEngine';

interface TrainJourneyOverlayProps {
  ticket: TrainTicketRecord | null;
  onArriveSaharsa: () => void;
  onClose: () => void;
}

const SCENERY_STAGES = [
  { label: 'आनंद विहार टर्मिनल से रवानगी', bg: '#1e293b', hill: '#475569' },
  { label: 'गाँव के हरे-भरे खेत और खलिहान', bg: '#0284c7', hill: '#15803d' },
  { label: 'नदी पुल और शहर की इमारतें', bg: '#0369a1', hill: '#0f766e' },
  { label: 'सहरसा जंक्शन प्लेटफॉर्म आ रहा है!', bg: '#b45309', hill: '#166534' },
];

export const TrainJourneyOverlay: React.FC<TrainJourneyOverlayProps> = ({
  ticket,
  onArriveSaharsa,
  onClose,
}) => {
  const [progress, setProgress] = useState(0);
  const [scrollTick, setScrollTick] = useState(0);

  useEffect(() => {
    soundEngine.playTrainHorn();
    soundEngine.announceTrainHindi(
      'यात्री कृपया ध्यान दें, आनंद विहार सहरसा एक्सप्रेस अब रवाना हो रही है!'
    );
    const id = window.setInterval(() => {
      setScrollTick((t) => t + 1);
      setProgress((p) => Math.min(100, p + 4));
    }, 350);
    const chugId = window.setInterval(() => {
      soundEngine.playRailChug();
    }, 1100);
    return () => {
      window.clearInterval(id);
      window.clearInterval(chugId);
    };
  }, []);

  const stageIdx = Math.min(
    SCENERY_STAGES.length - 1,
    Math.floor((progress / 100) * SCENERY_STAGES.length)
  );
  const stage = SCENERY_STAGES[stageIdx];
  const arrived = progress >= 100;

  const coachClass = ticket?.classId ?? 'general';
  const coachBg =
    coachClass === '1ac'
      ? 'bg-[#3b1d14] border-amber-400'
      : coachClass === '2ac'
        ? 'bg-[#172554] border-sky-400'
        : coachClass === '3ac'
          ? 'bg-[#1e293b] border-cyan-400'
          : coachClass === 'sleeper'
            ? 'bg-[#14304b] border-blue-400'
            : 'bg-[#292524] border-amber-500';

  return (
    <div
      data-testid="train-journey-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
    >
      <div className={`w-full max-w-2xl rounded-2xl border-2 ${coachBg} text-white shadow-2xl overflow-hidden`}>
        <div className="flex items-center justify-between px-4 py-3 bg-black/45 border-b border-white/15">
          <div className="flex items-center gap-2.5">
            <TrainFront className="w-5 h-5 text-amber-400" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                {ticket ? `${ticket.className} · कोच ${ticket.coachLabel} · सीट ${ticket.seatNumber}` : 'जनरल कोच · GS-1'}
              </div>
              <div className="text-sm font-black">
                ANAND VIHAR TERMINAL → SAHARSA JUNCTION
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Train Journey"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Train Coach Window with Scrolling Countryside, Villages & Stations */}
        <div className="p-4 space-y-4">
          <div className="relative h-48 rounded-xl border-4 border-slate-700 overflow-hidden bg-sky-700">
            <svg
              viewBox="0 0 600 180"
              className="w-full h-full"
              style={{ backgroundColor: stage.bg }}
            >
              {/* Sun / Clouds */}
              <circle cx={480 - (scrollTick * 3) % 120} cy="34" r="18" fill="#fde047" />
              <ellipse cx={(620 - (scrollTick * 12) % 700)} cy="38" rx="45" ry="14" fill="#ffffff" opacity="0.7" />
              <ellipse cx={(400 - (scrollTick * 12) % 700)} cy="55" rx="35" ry="11" fill="#ffffff" opacity="0.6" />

              {/* Rolling Fields & Village Huts */}
              <rect x="0" y="112" width="600" height="68" fill={stage.hill} />
              <rect x="0" y="148" width="600" height="32" fill="#3f3f46" />

              {[0, 1, 2, 3, 4].map((i) => {
                const offsetX = ((i * 150 - scrollTick * 26) % 750 + 750) % 750 - 90;
                return (
                  <g key={i} transform={`translate(${offsetX}, 78)`}>
                    <rect x="14" y="22" width="38" height="24" fill="#fef3c7" />
                    <polygon points="10,22 33,4 56,22" fill="#b45309" />
                    <circle cx="88" cy="18" r="16" fill="#16a34a" />
                    <rect x="85" y="28" width="6" height="18" fill="#78350f" />
                  </g>
                );
              })}

              {/* Passing Electric Poles */}
              {[0, 1, 2, 3].map((p) => {
                const px = ((p * 180 - scrollTick * 42) % 720 + 720) % 720 - 40;
                return <rect key={p} x={px} y="30" width="4" height="120" fill="#1e293b" />;
              })}
            </svg>

            <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between bg-black/65 px-3 py-1.5 rounded-lg text-xs font-bold">
              <span>खिड़की का दृश्य: {stage.label}</span>
              <span className="text-amber-300">ड्राइवर व गार्ड ड्यूटी पर हैं</span>
            </div>
          </div>

          {/* Journey Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>यात्रा प्रगति: {progress}%</span>
              <span className="text-emerald-300">
                {arrived ? 'ट्रेन सहरसा जंक्शन पर पहुँच चुकी है!' : 'अगला स्टेशन: SAHARSA JUNCTION'}
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-black/45 overflow-hidden border border-white/15">
              <div
                className="h-full bg-amber-400 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Coach Action Controls */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => soundEngine.playTrainHorn()}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-amber-300" />
              ट्रेन हॉर्न बजाएँ
            </button>
            <button
              type="button"
              onClick={() =>
                soundEngine.announceTrainHindi(
                  'गाड़ी संख्या 15279 आनंद विहार सहरसा एक्सप्रेस थोड़ी देर में सहरसा जंक्शन पहुँचेगी!'
                )
              }
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
            >
              <Megaphone className="w-4 h-4 text-sky-300" />
              स्टेशन अनाउंसमेंट सुनें
            </button>
            <button
              type="button"
              data-testid="train-disembark-saharsa"
              onClick={onArriveSaharsa}
              className="ml-auto flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black cursor-pointer"
            >
              <TrainFront className="w-4 h-4" />
              {arrived ? 'सहरसा जंक्शन पर उतरें' : 'सीधे सहरसा जंक्शन पहुँचें'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
