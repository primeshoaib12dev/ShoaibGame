import React from 'react';
import {
  Armchair,
  ArrowLeft,
  ArrowUpDown,
  Bath,
  BedDouble,
  Binoculars,
  Camera,
  Car,
  Coffee,
  DoorClosed,
  DoorOpen,
  Droplets,
  Flame,
  Gamepad2,
  LogOut,
  Music,
  Power,
  ShoppingBag,
  Sparkles,
  Ticket,
  TrainFront,
  Tv,
  UserCheck,
  Utensils,
  Waves,
  X,
} from 'lucide-react';
import {
  InteractionMenuOption,
  InteractiveObjectKind,
} from '../game/worldLogic';

interface InteractionMenuProps {
  kind: InteractiveObjectKind;
  title: string;
  options: InteractionMenuOption[];
  onSelect: (optionId: string) => void;
  onBack: () => void;
  onClose: () => void;
}

function renderOptionIcon(icon: InteractionMenuOption['icon']) {
  const cls = 'w-4 h-4 text-white shrink-0';
  switch (icon) {
    case 'sit':
    case 'relax':
      return <Armchair className={cls} />;
    case 'stand':
    case 'wake':
      return <UserCheck className={cls} />;
    case 'sleep':
    case 'lie':
      return <BedDouble className={cls} />;
    case 'power':
      return <Power className={cls} />;
    case 'channel':
      return <Sparkles className={cls} />;
    case 'tv':
      return <Tv className={cls} />;
    case 'toilet':
      return <DoorClosed className={cls} />;
    case 'shower':
      return <Droplets className={cls} />;
    case 'sink':
    case 'hands':
      return <Bath className={cls} />;
    case 'cook':
      return <Flame className={cls} />;
    case 'eat':
      return <Utensils className={cls} />;
    case 'drink':
      return <Coffee className={cls} />;
    case 'car':
      return <Car className={cls} />;
    case 'garage':
    case 'gate':
      return <DoorOpen className={cls} />;
    case 'swim':
      return <Waves className={cls} />;
    case 'stairs':
      return <ArrowUpDown className={cls} />;
    case 'gaming':
      return <Gamepad2 className={cls} />;
    case 'balcony':
      return <Binoculars className={cls} />;
    case 'train':
      return <TrainFront className={cls} />;
    case 'shopping':
      return <ShoppingBag className={cls} />;
    case 'ticket':
      return <Ticket className={cls} />;
    case 'music':
      return <Music className={cls} />;
    case 'camera':
      return <Camera className={cls} />;
    case 'sparkles':
    case 'cricket':
    case 'farm':
      return <Sparkles className={cls} />;
    case 'exit':
    default:
      return <LogOut className={cls} />;
  }
}

const KIND_SUBTITLE: Record<InteractiveObjectKind, string> = {
  sofa: 'Living Lounge',
  bed: 'Luxury Suite',
  tv: '4K Smart LED TV',
  bathroom: 'Spa & Bath Suite',
  kitchen: 'Chef Kitchen',
  garage: 'Vehicle Bay',
  gate: 'Estate Security',
  pool: 'Infinity Pool',
  stairs: 'Mansion Lift & Stairs',
  gaming: '3F RGB Gaming Room',
  balcony: 'Gallery & RV Deck',
  train: 'Vice Express Railway',
  shaadi_feast: 'Samudhyi Bhawan Dawat',
  console: '3F Console & 4K TV',
  village_shop: 'नाज़िमपुर बाज़ार दुकान',
  ticket_counter: 'Anand Vihar Terminal',
  shaadi_dj: 'Shaadi DJ & Dance Floor',
  shaadi_photo: 'Wedding Photography',
  shaadi_barat: 'Samudhyi Bhawan Barat',
  chaupal_festival: 'गाँव चौपाल त्योहार',
  cricket: 'गाँव क्रिकेट ग्राउंड',
  farming: 'किसान खेत-खलिहान',
  worker: 'Mansion Staff',
};

export const InteractionMenu: React.FC<InteractionMenuProps> = ({
  kind,
  title,
  options,
  onSelect,
  onBack,
  onClose,
}) => {
  return (
    <div
      data-testid="interaction-menu"
      className="pointer-events-auto z-30 w-72 rounded-xl bg-[#0b1116]/95 border border-emerald-400/50 shadow-[0_12px_36px_rgba(0,0,0,0.75)] overflow-hidden text-white select-none transition-all duration-150"
    >
      <div className="flex items-center justify-between px-3 py-2 bg-[#111b22] border-b border-emerald-400/25">
        <div className="min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">
            {KIND_SUBTITLE[kind]}
          </div>
          <div className="text-sm font-black tracking-tight text-white truncate">
            {title}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          data-testid="interaction-menu-close-x"
          aria-label="Close Menu"
          className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center border border-white/20 transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5 text-white" />
        </button>
      </div>

      <div className="p-2 space-y-1.5 max-h-52 overflow-y-auto">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            data-testid={`interaction-opt-${opt.id}`}
            onClick={() => onSelect(opt.id)}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs font-bold tracking-wide border transition-colors cursor-pointer ${
              opt.active
                ? 'bg-emerald-700/80 border-emerald-400 text-white'
                : 'bg-white/5 hover:bg-emerald-900/55 border-white/10 hover:border-emerald-400/45 text-white/95'
            }`}
          >
            {renderOptionIcon(opt.icon)}
            <span className="flex-1 truncate">{opt.label}</span>
            {opt.active && (
              <span className="text-[9px] uppercase font-black px-1.5 py-0.5 rounded bg-emerald-400/25 text-emerald-200">
                Active
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 px-2.5 py-2 bg-[#080d11] border-t border-white/10">
        <button
          type="button"
          data-testid="interaction-menu-back"
          onClick={onBack}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-white border border-white/15 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-white" />
          Back
        </button>
        <button
          type="button"
          data-testid="interaction-menu-close"
          onClick={onClose}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-rose-600/75 hover:bg-rose-500 text-[11px] font-bold text-white border border-rose-400/40 cursor-pointer"
        >
          <X className="w-3.5 h-3.5 text-white" />
          Close
        </button>
      </div>
    </div>
  );
};
