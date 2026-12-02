import React, { useState } from 'react';
import { Printer, ShoppingBag, Ticket, TrainFront, Users, X } from 'lucide-react';
import {
  TRAIN_TICKET_CLASSES,
  TrainTicketClassOption,
  TrainTicketRecord,
  VillageShopDef,
  VillageShopItem,
} from '../game/worldLogic';
import { soundEngine } from '../utils/audioEngine';

interface TicketCounterModalProps {
  coins: number;
  activeTicket: TrainTicketRecord | null | undefined;
  onBuyTicket: (
    classId: TrainTicketRecord['classId']
  ) => { status: 'purchased' | 'insufficient_coins'; ticket?: TrainTicketRecord };
  onBoardTrain: () => void;
  onClose: () => void;
}

export const TicketCounterModal: React.FC<TicketCounterModalProps> = ({
  coins,
  activeTicket,
  onBuyTicket,
  onBoardTrain,
  onClose,
}) => {
  const [step, setStep] = useState<'queue' | 'ask' | 'printing' | 'issued'>(
    activeTicket ? 'issued' : 'queue'
  );
  const [selectedClass, setSelectedClass] = useState<TrainTicketClassOption | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [issuedTicket, setIssuedTicket] = useState<TrainTicketRecord | null>(
    activeTicket ?? null
  );

  const handleAdvanceQueue = () => {
    soundEngine.playClick();
    soundEngine.speakLine('भैया, सहरसा जंक्शन का टिकट देना।', 'Nazim');
    setTimeout(() => {
      soundEngine.speakLine('कौनसी क्लास का टिकट चाहिए?', 'Clerk');
    }, 350);
    setStep('ask');
  };

  const handleConfirmPurchase = (cls: TrainTicketClassOption) => {
    setErrorMsg('');
    const res = onBuyTicket(cls.id);
    if (res.status === 'insufficient_coins' || !res.ticket) {
      soundEngine.playReactionSound('shocked');
      setErrorMsg(`पर्याप्त पैसे नहीं हैं! ${cls.hindiName} का किराया ₹${cls.fare} है।`);
      return;
    }
    setSelectedClass(cls);
    setIssuedTicket(res.ticket);
    soundEngine.playTicketPrint();
    soundEngine.playCoin();
    setStep('printing');
    setTimeout(() => {
      soundEngine.speakLine(
        `लीजिए आपका ${cls.hindiName} सहरसा जंक्शन का टिकट!`,
        'Clerk'
      );
      setStep('issued');
    }, 1100);
  };

  return (
    <div
      data-testid="ticket-counter-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-lg rounded-2xl border border-amber-400/50 bg-[#0d1520] text-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-[#152232] border-b border-amber-400/25">
          <div className="flex items-center gap-2.5">
            <Ticket className="w-5 h-5 text-amber-400" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                ANAND VIHAR TERMINAL · TICKET COUNTER
              </div>
              <div className="text-sm font-black">आनंद विहार → सहरसा जंक्शन टिकट बुकिंग</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-black px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-400/35">
              ₹{coins}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Ticket Counter"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {step === 'queue' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                  <Users className="w-4 h-4" />
                  टिकट काउंटर की लाइन (Queue: 3 यात्री आगे)
                </div>
                <p className="text-sm text-white/90">
                  आप आनंद विहार टर्मिनल के टिकट काउंटर की लाइन में खड़े हैं। आगे के यात्री टिकट ले चुके हैं — अब आपकी बारी है।
                </p>
              </div>
              <button
                type="button"
                data-testid="ticket-step-counter"
                onClick={handleAdvanceQueue}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm tracking-wide cursor-pointer"
              >
                काउंटर पर जाएँ: &quot;भैया, सहरसा जंक्शन का टिकट देना।&quot;
              </button>
            </div>
          )}

          {step === 'ask' && (
            <div className="space-y-3">
              <div className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-1.5 text-sm">
                <div className="text-amber-300 font-bold">नाज़िम: &quot;भैया, सहरसा जंक्शन का टिकट देना।&quot;</div>
                <div className="text-emerald-300 font-bold">क्लर्क: &quot;कौनसी क्लास का टिकट चाहिए?&quot;</div>
              </div>

              {errorMsg && (
                <div
                  data-testid="ticket-error-banner"
                  className="rounded-lg bg-rose-900/75 border border-rose-400/60 px-3 py-2 text-xs font-bold text-rose-100"
                >
                  {errorMsg}
                </div>
              )}

              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {TRAIN_TICKET_CLASSES.map((cls) => {
                  const canAfford = coins >= cls.fare;
                  return (
                    <button
                      key={cls.id}
                      type="button"
                      data-testid={`ticket-class-${cls.id}`}
                      onClick={() => handleConfirmPurchase(cls)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        canAfford
                          ? 'bg-white/5 hover:bg-emerald-900/45 border-white/15 hover:border-emerald-400'
                          : 'bg-rose-950/35 border-rose-500/35 text-white/60'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-black">
                          {cls.name} – ₹{cls.fare}
                        </div>
                        <div className="text-[11px] text-white/75">
                          {cls.coachPrefix} · {cls.interiorTheme}
                        </div>
                      </div>
                      <span className="text-xs font-black px-2.5 py-1 rounded bg-amber-500/20 text-amber-300">
                        खरीदें
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 'printing' && (
            <div className="py-8 flex flex-col items-center gap-3 text-center">
              <Printer className="w-12 h-12 text-amber-400" />
              <div className="text-base font-black text-amber-200">
                टिकट प्रिंट हो रहा है... ({selectedClass?.name})
              </div>
              <div className="text-xs text-white/70">
                क्लर्क कागज़ का टिकट प्रिंट कर रहे हैं — कृपया प्रतीक्षा करें
              </div>
            </div>
          )}

          {step === 'issued' && issuedTicket && (
            <div className="space-y-4">
              <div
                data-testid="printed-paper-ticket"
                className="rounded-xl bg-[#fef3c7] text-slate-900 p-4 border-2 border-dashed border-amber-700 shadow-inner space-y-2"
              >
                <div className="flex items-center justify-between border-b border-amber-800/30 pb-1.5">
                  <span className="text-xs font-black tracking-wider uppercase text-amber-900">
                    INDIAN RAILWAYS · PAPER TICKET
                  </span>
                  <span className="text-xs font-mono font-bold text-rose-800">
                    {issuedTicket.id}
                  </span>
                </div>
                <div className="text-sm font-black">
                  {issuedTicket.fromStation} → {issuedTicket.toStation}
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs font-bold pt-1">
                  <div>
                    क्लास: <span className="font-black">{issuedTicket.className}</span>
                  </div>
                  <div>
                    कोच/सीट: <span className="font-black">{issuedTicket.coachLabel} / {issuedTicket.seatNumber}</span>
                  </div>
                  <div>
                    किराया: <span className="font-black">₹{issuedTicket.fare}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  data-testid="ticket-board-train-btn"
                  onClick={onBoardTrain}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm cursor-pointer"
                >
                  <TrainFront className="w-4 h-4" />
                  ट्रेन में बैठें (सहरसा जंक्शन)
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-bold cursor-pointer"
                >
                  बंद करें
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface VillageShopModalProps {
  shop: VillageShopDef;
  coins: number;
  inventory: Record<string, number>;
  onBuyItem: (
    shopId: string,
    itemId: string
  ) => { status: 'purchased' | 'insufficient_coins'; item?: VillageShopItem };
  onClose: () => void;
}

export const VillageShopModal: React.FC<VillageShopModalProps> = ({
  shop,
  coins,
  inventory,
  onBuyItem,
  onClose,
}) => {
  const [feedback, setFeedback] = useState<string>('');

  const handleBuy = (item: VillageShopItem) => {
    const res = onBuyItem(shop.id, item.id);
    if (res.status === 'insufficient_coins') {
      soundEngine.playReactionSound('shocked');
      setFeedback(`पैसे कम हैं! ${item.hindiName} की कीमत ₹${item.price} है।`);
      return;
    }
    soundEngine.playCoin();
    soundEngine.speakLine(
      `यह लीजिए ${item.hindiName}! बहुत-बहुत धन्यवाद नाज़िम भाई!`,
      shop.shopkeeperName
    );
    setFeedback(`खरीदा गया: ${item.hindiName} (बैग में जोड़ दिया गया +${item.hpGain} HP)`);
  };

  return (
    <div
      data-testid="village-shop-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-emerald-400/50 bg-[#0d151c] text-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-[#12212b] border-b border-emerald-400/25">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">
                दुकानदार: {shop.shopkeeperName}
              </div>
              <div className="text-sm font-black">{shop.name}</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-black px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-400/35">
              ₹{coins}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Shop"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 space-y-3">
          <div className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-1 text-xs">
            <div className="text-amber-300 font-bold">नाज़िम: &quot;{shop.customerAsk}&quot;</div>
            <div className="text-emerald-300 font-bold">
              {shop.shopkeeperName}: &quot;{shop.shopkeeperAsk}&quot;
            </div>
          </div>

          {feedback && (
            <div className="rounded-lg bg-emerald-900/65 border border-emerald-400/50 px-3 py-2 text-xs font-bold text-emerald-100">
              {feedback}
            </div>
          )}

          <div className="space-y-2">
            {shop.items.map((item) => {
              const qty = inventory[item.id] ?? 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`shop-item-${item.id}`}
                  onClick={() => handleBuy(item)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-emerald-900/40 border border-white/15 hover:border-emerald-400 text-left cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-black">{item.hindiName}</div>
                    <div className="text-[11px] text-white/70">
                      ₹{item.price} · +{item.hpGain} HP · पास में: {qty}
                    </div>
                  </div>
                  <span className="text-xs font-black px-3 py-1 rounded bg-emerald-600 text-white">
                    लें ₹{item.price}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
