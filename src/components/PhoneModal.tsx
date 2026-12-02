import React, { useState } from 'react';
import {
  Car,
  Heart,
  MapPin,
  MessageSquare,
  Shirt,
  ShoppingBag,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AMAZON_PRODUCTS,
  AmazonProduct,
  CAB_DESTINATIONS,
  CAR_CATALOG,
  CabDestination,
  OUTFITS,
  PersistedGameSave,
} from '../game/worldLogic';

interface PhoneModalProps {
  save: PersistedGameSave;
  onOrderCar: (catalogId: string) => { status: 'ordered' | 'insufficient_coins'; carName?: string };
  onBookCab: (destinationId: string) => {
    status: 'booked' | 'insufficient_coins';
    destination?: CabDestination;
  };
  onBuyAmazon: (productId: string) => {
    status: 'purchased' | 'already_owned' | 'insufficient_coins';
    product?: AmazonProduct;
  };
  onSelectOutfit: (outfitId: string) => { status: 'equipped' | 'unlocked' | 'insufficient_coins' };
  onToggleMute: () => void;
  onClose: () => void;
}

type PhoneAppTab = 'cab' | 'amazon' | 'cars' | 'messages' | 'style';

const TAB_TITLE: Record<PhoneAppTab, string> = {
  cab: 'ViceCab Booking',
  amazon: 'Amazon Prime Shop',
  cars: 'StarMotors Delivery',
  messages: 'Alina (Wife)',
  style: 'Wardrobe & Audio',
};

export const PhoneModal: React.FC<PhoneModalProps> = ({
  save,
  onOrderCar,
  onBookCab,
  onBuyAmazon,
  onSelectOutfit,
  onToggleMute,
  onClose,
}) => {
  const [tab, setTab] = useState<PhoneAppTab>('cab');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleOrder = (catalogId: string) => {
    const res = onOrderCar(catalogId);
    if (res.status === 'insufficient_coins') {
      setStatusMsg('Not enough Coins! Collect coins in the city or Gao village.');
    } else {
      setStatusMsg(`${res.carName ?? 'Car'} delivered to your Mansion driveway!`);
    }
  };

  const handleCab = (destinationId: string) => {
    const res = onBookCab(destinationId);
    if (res.status === 'insufficient_coins') {
      setStatusMsg('Not enough Coins for this Cab fare!');
    } else {
      setStatusMsg(`Yellow Cab dispatched to ${res.destination?.name ?? 'destination'}!`);
      onClose();
    }
  };

  const handleAmazon = (productId: string) => {
    const res = onBuyAmazon(productId);
    if (res.status === 'insufficient_coins') {
      setStatusMsg('Not enough Coins for this Amazon order!');
    } else if (res.status === 'already_owned') {
      setStatusMsg(`${res.product?.name ?? 'Item'} is already installed in your Mansion!`);
    } else {
      setStatusMsg(`Prime Ordered: ${res.product?.name ?? 'Item'} delivered!`);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="phone-title"
      data-testid="phone-modal"
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-2 sm:p-4 pointer-events-auto"
    >
      {/* Compact 16:9-Landscape-Safe Smartphone Frame */}
      <div className="w-full max-w-[440px] max-h-[92vh] rounded-[26px] bg-[#0B0D10] border-2 border-emerald-400/35 shadow-2xl overflow-hidden flex flex-col">
        {/* Top Bar */}
        <div className="px-4 py-2.5 bg-[#14181F] border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#F5A623] tabular-nums">
              NazimPhone · {save.coins.toLocaleString()} Coins
            </p>
            <h2
              id="phone-title"
              className="font-display text-lg font-extrabold text-white leading-tight truncate"
            >
              {TAB_TITLE[tab]}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            data-testid="phone-close-btn"
            aria-label="Close phone"
            className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10 border border-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Status Toast */}
        {statusMsg && (
          <div
            role="status"
            data-testid="phone-status-msg"
            className="mx-3 mt-2 rounded-lg bg-[#F5A623]/15 border border-[#F5A623]/40 px-3 py-1.5 text-xs font-semibold text-[#FDE68A] shrink-0"
          >
            {statusMsg}
          </div>
        )}

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {tab === 'cab' && (
            <>
              <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 px-3 py-2 text-[11px] text-amber-200 font-semibold">
                Pick any City, Mansion, or Gao Village stop for instant Yellow Cab pickup:
              </div>
              {CAB_DESTINATIONS.map((dest) => (
                <div
                  key={dest.id}
                  className="rounded-xl bg-[#14181F] border border-white/10 px-3 py-2 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4 text-amber-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{dest.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {dest.zone} · {dest.fare} Coins
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid={`phone-book-cab-${dest.id}`}
                    onClick={() => handleCab(dest.id)}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#0B0D10] text-xs font-extrabold shrink-0 cursor-pointer"
                  >
                    Book Cab
                  </button>
                </div>
              ))}
            </>
          )}

          {tab === 'amazon' && (
            <>
              {AMAZON_PRODUCTS.map((item) => {
                const owned = !item.consumable && save.purchasedAmazonIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl bg-[#14181F] border border-white/10 px-3 py-2.5 flex items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300">
                          {item.category}
                        </span>
                        <p className="text-xs font-bold text-white truncate">{item.name}</p>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                        {item.description}
                      </p>
                      <p className="text-[11px] font-bold text-[#F5A623] mt-0.5 tabular-nums">
                        {owned ? 'Installed in Mansion' : `${item.price} Coins`}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={owned}
                      data-testid={`phone-amazon-buy-${item.id}`}
                      onClick={() => handleAmazon(item.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold shrink-0 cursor-pointer ${
                        owned
                          ? 'bg-emerald-700/40 text-emerald-200 border border-emerald-400/30 cursor-default'
                          : 'bg-[#F5A623] hover:bg-[#e29518] text-[#0B0D10]'
                      }`}
                    >
                      {owned ? 'Owned' : 'Buy'}
                    </button>
                  </div>
                );
              })}
            </>
          )}

          {tab === 'cars' && (
            <>
              {CAR_CATALOG.map((car) => {
                const isOwned = save.ownedCarIds.includes(car.id);
                return (
                  <div
                    key={car.id}
                    className="rounded-xl bg-[#14181F] border border-white/10 p-2.5 flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={car.imageUrl}
                        alt={car.name}
                        referrerPolicy="no-referrer"
                        className="w-14 h-10 rounded-lg object-cover shrink-0 bg-[#1B2029]"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{car.name}</p>
                        <p className="text-[11px] text-slate-400 tabular-nums">
                          {car.category} · {isOwned ? 'Owned' : `${car.price} Coins`}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOrder(car.id)}
                      aria-label={`Order ${car.name}`}
                      className="px-3 py-1.5 rounded-lg bg-[#F5A623] hover:bg-[#e29518] text-[#0B0D10] text-xs font-extrabold shrink-0 cursor-pointer"
                    >
                      Order
                    </button>
                  </div>
                );
              })}
            </>
          )}

          {tab === 'messages' && (
            <div className="space-y-2.5">
              <div className="rounded-xl bg-[#14181F] border border-white/10 p-3">
                <p className="text-xs font-semibold text-[#F5A623] flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-pink-400" />
                  Alina (Wife) · Mansion Floor 1
                </p>
                <p className="mt-1 text-xs text-slate-200 leading-relaxed">
                  “Our 3-floor festive luxury mansion looks incredible! Take the Express Train to Nazimpur Gao, or book a Cab to Samudhyi Bhawan for Taslim &amp; Alina&apos;s shaadi dawat!”
                </p>
              </div>
              <div className="rounded-xl bg-[#1B2029] border border-white/10 p-3 ml-5">
                <p className="text-[11px] font-semibold text-slate-400">Nazim</p>
                <p className="mt-0.5 text-xs text-white">
                  “Grabbing KFC & checking out the new RTX 5090 Capy rig!”
                </p>
              </div>
            </div>
          )}

          {tab === 'style' && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={onToggleMute}
                className="w-full px-3.5 py-2 rounded-xl bg-[#14181F] border border-white/10 text-xs font-semibold text-white flex items-center justify-between cursor-pointer"
              >
                <span>Game Audio</span>
                {save.muted ? (
                  <span className="flex items-center gap-1.5 text-slate-400">
                    <VolumeX className="w-4 h-4" /> Muted
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-[#F5A623]">
                    <Volume2 className="w-4 h-4" /> On
                  </span>
                )}
              </button>

              {OUTFITS.map((outfit) => {
                const isOwned = save.unlockedOutfitIds.includes(outfit.id);
                const isSelected = save.selectedOutfitId === outfit.id;
                return (
                  <button
                    key={outfit.id}
                    type="button"
                    onClick={() => {
                      const res = onSelectOutfit(outfit.id);
                      if (res.status === 'insufficient_coins') {
                        setStatusMsg('Not enough coins for this dress.');
                      } else {
                        setStatusMsg(`Wearing ${outfit.name}!`);
                      }
                    }}
                    className={`w-full px-3.5 py-2 rounded-xl border text-left flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-[#F5A623]/15 border-[#F5A623] text-white'
                        : 'bg-[#14181F] border-white/10 text-slate-200'
                    }`}
                  >
                    <span className="text-xs font-semibold">{outfit.name}</span>
                    <span className="text-[11px] text-[#F5A623] tabular-nums font-bold">
                      {isSelected ? 'Equipped' : isOwned ? 'Wear' : `${outfit.price} C`}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 5-Tab Bottom App Switcher */}
        <div className="grid grid-cols-5 border-t border-white/10 bg-[#14181F] shrink-0">
          <button
            type="button"
            data-testid="phone-tab-cab"
            onClick={() => setTab('cab')}
            className={`py-2 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer ${
              tab === 'cab' ? 'text-[#F5A623]' : 'text-slate-400'
            }`}
          >
            <MapPin className="w-4 h-4" aria-hidden="true" />
            <span>Cab</span>
          </button>
          <button
            type="button"
            data-testid="phone-tab-amazon"
            onClick={() => setTab('amazon')}
            className={`py-2 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer ${
              tab === 'amazon' ? 'text-[#F5A623]' : 'text-slate-400'
            }`}
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Amazon</span>
          </button>
          <button
            type="button"
            data-testid="phone-tab-cars"
            onClick={() => setTab('cars')}
            className={`py-2 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer ${
              tab === 'cars' ? 'text-[#F5A623]' : 'text-slate-400'
            }`}
          >
            <Car className="w-4 h-4" aria-hidden="true" />
            <span>Cars</span>
          </button>
          <button
            type="button"
            data-testid="phone-tab-messages"
            onClick={() => setTab('messages')}
            className={`py-2 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer ${
              tab === 'messages' ? 'text-[#F5A623]' : 'text-slate-400'
            }`}
          >
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            <span>Wife</span>
          </button>
          <button
            type="button"
            data-testid="phone-tab-style"
            onClick={() => setTab('style')}
            className={`py-2 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer ${
              tab === 'style' ? 'text-[#F5A623]' : 'text-slate-400'
            }`}
          >
            <Shirt className="w-4 h-4" aria-hidden="true" />
            <span>Style</span>
          </button>
        </div>
      </div>
    </div>
  );
};
