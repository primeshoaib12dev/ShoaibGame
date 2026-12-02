export type AppFlowStage = 'splash' | 'loading' | 'lobby' | 'playing' | 'paused';
export type WorldZone = 'house' | 'city' | 'interior';
export type MansionFloor = 1 | 2 | 3;
export type CameraViewMode = 'third_person' | 'first_person' | 'second_person';
export type WeaponId = 'fists' | 'pistol' | 'rifle';
export type InteriorTheme =
  | 'diner'
  | 'club'
  | 'garage'
  | 'tower'
  | 'hotel'
  | 'mall'
  | 'police'
  | 'hospital'
  | 'fire'
  | 'airport'
  | 'fuel'
  | 'cafe'
  | 'kfc'
  | 'mcdonalds'
  | 'restaurant'
  | 'shaadi';

export type InteractiveObjectKind =
  | 'sofa'
  | 'bed'
  | 'tv'
  | 'bathroom'
  | 'kitchen'
  | 'garage'
  | 'gate'
  | 'pool'
  | 'stairs'
  | 'gaming'
  | 'balcony'
  | 'train'
  | 'shaadi_feast'
  | 'console'
  | 'village_shop'
  | 'ticket_counter'
  | 'shaadi_dj'
  | 'shaadi_photo'
  | 'chaupal_festival'
  | 'cricket'
  | 'farming'
  | 'worker'
  | 'shaadi_barat';

export type PlayerActionPose =
  | 'none'
  | 'sit'
  | 'relax'
  | 'lie'
  | 'sleep'
  | 'watch_tv'
  | 'shower'
  | 'toilet'
  | 'sink'
  | 'cook'
  | 'eat'
  | 'drink'
  | 'swim'
  | 'game_pc'
  | 'balcony_view'
  | 'train_ride'
  | 'flush'
  | 'towel'
  | 'game_console'
  | 'tv_remote'
  | 'farm_work'
  | 'cricket_play'
  | 'dance';

export type GraphicsQuality = 'low' | 'medium' | 'high';
export type WeatherMode = 'auto' | 'clear' | 'rain';
export type TimeOfDayPreset = 'auto' | 'dawn' | 'day' | 'sunset' | 'night';
export type FestivalKind = 'holi' | 'diwali' | 'chhath' | 'eid';
export type TimePeriod = 'morning' | 'afternoon' | 'evening' | 'night';

export interface TrainTicketRecord {
  id: string;
  classId: 'general' | 'sleeper' | '3ac' | '2ac' | '1ac';
  className: string;
  fare: number;
  fromStation: string;
  toStation: string;
  coachLabel: string;
  seatNumber: string;
  issuedAt: number;
}

export interface InteractionMenuOption {
  id: string;
  label: string;
  icon:
    | 'sit'
    | 'relax'
    | 'stand'
    | 'sleep'
    | 'lie'
    | 'wake'
    | 'power'
    | 'channel'
    | 'tv'
    | 'toilet'
    | 'shower'
    | 'sink'
    | 'hands'
    | 'exit'
    | 'cook'
    | 'eat'
    | 'drink'
    | 'car'
    | 'garage'
    | 'gate'
    | 'swim'
    | 'stairs'
    | 'gaming'
    | 'balcony'
    | 'train'
    | 'shopping'
    | 'ticket'
    | 'music'
    | 'camera'
    | 'sparkles'
    | 'cricket'
    | 'farm';
  active?: boolean;
}

export interface Outfit {
  id: string;
  name: string;
  price: number;
  jacketColor: string;
  accentColor: string;
  pantsColor: string;
  glasses: boolean;
  isHalfPant?: boolean;
}

export interface CarCatalogItem {
  id: string;
  name: string;
  category: string;
  price: number;
  color: string;
  accent: string;
  maxSpeed: number;
  imageUrl: string;
}

export interface SpawnedCar {
  instanceId: string;
  catalogId: string;
  name: string;
  color: string;
  accent: string;
  maxSpeed: number;
  x: number;
  y: number;
  angle: number;
  speed: number;
}

export interface CoinPickup {
  id: string;
  x: number;
  y: number;
  amount: number;
  collected: boolean;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  color?: string;
}

export type NpcExpression = 'neutral' | 'happy' | 'shocked' | 'talking' | 'angry';
export type NpcActivity = 'walking' | 'chatting' | 'eating' | 'sitting' | 'reacting';

export interface NpcMemoryState {
  shaadiAnswer: 'majak' | 'ayesha' | null;
  lastSpokenNpcId: string | null;
  recentTopics: string[];
  spokenCount: Record<string, number>;
}

export function createInitialNpcMemory(): NpcMemoryState {
  return {
    shaadiAnswer: null,
    lastSpokenNpcId: null,
    recentTopics: [],
    spokenCount: {},
  };
}

export function recordNpcConversationMemory(
  memory: NpcMemoryState,
  params: {
    npcId: string;
    topic: string;
    shaadiAnswer?: 'majak' | 'ayesha';
  }
): NpcMemoryState {
  const prevCount = memory.spokenCount[params.npcId] ?? 0;
  const nextTopics = [
    params.topic,
    ...memory.recentTopics.filter((t) => t !== params.topic),
  ].slice(0, 6);
  return {
    shaadiAnswer: params.shaadiAnswer ?? memory.shaadiAnswer,
    lastSpokenNpcId: params.npcId,
    recentTopics: nextTopics,
    spokenCount: {
      ...memory.spokenCount,
      [params.npcId]: prevCount + 1,
    },
  };
}

export function resolveNpcMemoryNote(
  npcId: string,
  memory: NpcMemoryState
): string | null {
  if (
    (npcId.startsWith('shaadi_') || npcId === 'npc-rohan' || npcId === 'npc-zara') &&
    memory.shaadiAnswer === 'ayesha'
  ) {
    return 'याद है: आपने शादी में "आयशा का!" कहा था — अलीना जी अभी भी चौंकी हुई हैं!';
  }
  if (
    (npcId.startsWith('shaadi_') || npcId === 'npc-rohan' || npcId === 'npc-zara') &&
    memory.shaadiAnswer === 'majak'
  ) {
    return 'याद है: आपने "मजाक था!" कहकर सबको हँसा दिया था!';
  }
  const visits = memory.spokenCount[npcId] ?? 0;
  if (visits > 0) {
    return `हमने अभी थोड़ी देर पहले बात की थी (${visits} बार मिल चुके हैं)।`;
  }
  return null;
}

export interface DialogueNode {
  id: string;
  speaker: string;
  text: string;
  action?: 'kiss_cutscene' | 'bring_home_marry';
  targetNpcId?: string;
  expression?: NpcExpression;
  storyMemoryKey?: 'majak' | 'ayesha';
  choices: {
    label: string;
    nextId: string | null;
    rewardCoins?: number;
  }[];
}

export interface PartnerState {
  spouseName: string;
  spouseJacketColor: string;
  spousePantsColor: string;
  hasBaby: boolean;
  marriedPartnerNames: string[];
}

export const DEFAULT_PARTNER_STATE: PartnerState = {
  spouseName: 'Alina',
  spouseJacketColor: '#E11D48',
  spousePantsColor: '#1E293B',
  hasBaby: false,
  marriedPartnerNames: ['Alina'],
};

export interface CityNpc {
  id: string;
  name: string;
  role: string;
  x: number;
  y: number;
  jacketColor: string;
  pantsColor: string;
  isFemale?: boolean;
  dialogueId: string;
}

export interface PersistedGameSave {
  coins: number;
  selectedOutfitId: string;
  unlockedOutfitIds: string[];
  ownedCarIds: string[];
  purchasedAmazonIds: string[];
  muted: boolean;
  inventoryItems?: Record<string, number>;
  activeTrainTicket?: TrainTicketRecord | null;
}

export interface NearbyInteraction {
  type:
    | 'gf'
    | 'tv'
    | 'door_exit'
    | 'door_enter'
    | 'building_enter'
    | 'interior_exit'
    | 'interior_service'
    | 'indoor_car'
    | 'car'
    | 'dressing'
    | 'bathroom'
    | 'kitchen'
    | 'garage'
    | 'pool'
    | 'sofa'
    | 'chair'
    | 'bed'
    | 'gate'
    | 'stairs'
    | 'gaming'
    | 'balcony'
    | 'train'
    | 'shaadi_feast'
    | 'shaadi_npc'
    | 'npc'
    | 'console'
    | 'village_shop'
    | 'ticket_counter'
    | 'shaadi_dj'
    | 'shaadi_photo'
    | 'chaupal_festival'
    | 'cricket'
    | 'farming'
    | 'worker'
    | 'shaadi_barat'
    | null;
  label: string;
  targetId?: string;
  menuKind?: InteractiveObjectKind;
}

export type CharacterClipName =
  | 'Idle'
  | 'Walk'
  | 'Run'
  | 'Jump'
  | 'SitDown'
  | 'SitIdle'
  | 'StandUp'
  | 'OpenWardrobe'
  | 'Wave';

export const GAME_STORAGE_KEY = 'shoaibstar_game_save_v2';

export const OUTFITS: Outfit[] = [
  {
    id: 'outfit-varsity',
    name: 'Street Gold Jacket',
    price: 0,
    jacketColor: '#181C24',
    accentColor: '#F5A623',
    pantsColor: '#1E293B',
    glasses: true,
  },
  {
    id: 'outfit-mafia',
    name: 'Midnight Mafia Suit',
    price: 400,
    jacketColor: '#0F172A',
    accentColor: '#E2E8F0',
    pantsColor: '#090D16',
    glasses: true,
  },
  {
    id: 'outfit-crimson',
    name: 'Vice Sunset Bomber',
    price: 650,
    jacketColor: '#991B1B',
    accentColor: '#FBBF24',
    pantsColor: '#18181B',
    glasses: false,
  },
  {
    id: 'outfit-boss',
    name: 'New Year White Blazer',
    price: 1000,
    jacketColor: '#F1F5F9',
    accentColor: '#F5A623',
    pantsColor: '#1E293B',
    glasses: true,
  },
  {
    id: 'outfit-halfpant',
    name: 'Lounge Half-Pant',
    price: 0,
    jacketColor: '#38BDF8',
    accentColor: '#F5A623',
    pantsColor: '#0F172A',
    glasses: false,
    isHalfPant: true,
  },
];

export const CAR_CATALOG: CarCatalogItem[] = [
  {
    id: 'car-lamborghini',
    name: 'Lamborghini Revuelto',
    category: 'Supercar',
    price: 0,
    color: '#F5A623',
    accent: '#0B0D10',
    maxSpeed: 420,
    imageUrl: '/src/assets/images/shoaib_3d_loading_1795502822668.jpg',
  },
  {
    id: 'car-bmw',
    name: 'BMW M4 Coupe',
    category: 'Sport Coupe',
    price: 450,
    color: '#2563EB',
    accent: '#E2E8F0',
    maxSpeed: 375,
    imageUrl: '/src/assets/images/garage_coupe_art_1795500905770.jpg',
  },
  {
    id: 'car-mercedes',
    name: 'Mercedes-AMG GT',
    category: 'Luxury GT',
    price: 650,
    color: '#CBD5E1',
    accent: '#0B0D10',
    maxSpeed: 390,
    imageUrl: '/src/assets/images/loading_skyline_art_1795500905518.jpg',
  },
  {
    id: 'car-tata',
    name: 'Tata Harrier EV',
    category: 'SUV',
    price: 300,
    color: '#10B981',
    accent: '#F8FAFC',
    maxSpeed: 330,
    imageUrl: '/src/assets/images/garage_coupe_art_1795500905770.jpg',
  },
  {
    id: 'car-obsidian-gtr',
    name: 'Obsidian GT-R',
    category: 'Sport Coupe',
    price: 0,
    color: '#1E2430',
    accent: '#F5A623',
    maxSpeed: 340,
    imageUrl: '/src/assets/images/garage_coupe_art_1795500905770.jpg',
  },
  {
    id: 'car-amber-bike',
    name: 'Nazim Apex Bike',
    category: 'Superbike',
    price: 350,
    color: '#F5A623',
    accent: '#0B0D10',
    maxSpeed: 370,
    imageUrl: '/src/assets/images/garage_bike_art_1795500906522.jpg',
  },
  {
    id: 'car-tractor',
    name: 'Swaraj Kisan Tractor',
    category: 'Village Farm',
    price: 0,
    color: '#DC2626',
    accent: '#FACC15',
    maxSpeed: 210,
    imageUrl: '/src/assets/images/garage_coupe_art_1795500905770.jpg',
  },
  {
    id: 'car-auto',
    name: 'Bajaj RE Auto-Rickshaw',
    category: 'Village Auto',
    price: 0,
    color: '#EAB308',
    accent: '#15803D',
    maxSpeed: 255,
    imageUrl: '/src/assets/images/garage_coupe_art_1795500905770.jpg',
  },
];

export const HOUSE_BOUNDS = { w: 1280, h: 920 };
export const CITY_BOUNDS = { w: 3600, h: 2600 };

// 3-Floor Ultra-Luxury Mansion Exact Solid Collision Rects (Zero Pass-Through)
export const HOUSE_FLOOR1_OBSTACLES: Rect[] = [
  // Center Living Salon straight inside Gate: Sofa, Table, LED TV Stand, Lounge Chair
  { x: 530, y: 505, w: 220, h: 64, label: 'Sofa' },
  { x: 585, y: 405, w: 110, h: 38, label: 'Table' },
  { x: 560, y: 295, w: 160, h: 36, label: 'TV Stand' },
  { x: 455, y: 505, w: 46, h: 46, label: 'Chair' },
  // Left Wing (Guest Room 1 + Wall Partitions with doorway y: 540..660)
  { x: 350, y: 260, w: 22, h: 280, label: 'Guest1 Wall N' },
  { x: 350, y: 660, w: 22, h: 230, label: 'Guest1 Wall S' },
  { x: 55, y: 315, w: 135, h: 155, label: 'Guest Bed 1' },
  { x: 205, y: 315, w: 42, h: 42, label: 'Nightstand 1' },
  // Right Wing (Guest Room 2 + Wall Partitions with doorway y: 540..660)
  { x: 908, y: 260, w: 22, h: 280, label: 'Guest2 Wall N' },
  { x: 908, y: 660, w: 22, h: 230, label: 'Guest2 Wall S' },
  { x: 1085, y: 315, w: 135, h: 155, label: 'Guest Bed 2' },
  { x: 1030, y: 315, w: 42, h: 42, label: 'Nightstand 2' },
  // Ground Floor Bathroom (South-East Wing)
  { x: 1125, y: 710, w: 105, h: 95, label: 'GF Shower' },
  { x: 970, y: 710, w: 54, h: 56, label: 'GF Toilet' },
  { x: 1005, y: 845, w: 120, h: 46, label: 'GF Sink' },
  // Modern Kitchen & Dining (North-West Wing)
  { x: 70, y: 52, w: 215, h: 58, label: 'Kitchen' },
  { x: 110, y: 182, w: 135, h: 68, label: 'Dining Table' },
  // Indoor Supercar Garage Display Bay (North-East Wing)
  { x: 940, y: 52, w: 22, h: 185, label: 'Garage Wall' },
  { x: 1005, y: 85, w: 105, h: 68, label: 'Garage Car' },
  { x: 1145, y: 85, w: 105, h: 68, label: 'Garage Car 2' },
  // North-Center Grand Staircase & Glass Lift Core
  { x: 565, y: 40, w: 150, h: 92, label: 'Stairs' },
];

export const HOUSE_FLOOR2_OBSTACLES: Rect[] = [
  // Shoaib & Wife Master Suite (West/Center Wing)
  { x: 65, y: 235, w: 185, h: 165, label: 'Master Bed' },
  { x: 65, y: 55, w: 195, h: 50, label: 'Wardrobe' },
  { x: 420, y: 245, w: 22, h: 245, label: 'Master Partition' },
  // 2nd Floor Luxury En-Suite Bathroom (East Wing)
  { x: 905, y: 120, w: 22, h: 360, label: 'Bath2 Partition' },
  { x: 1135, y: 165, w: 98, h: 125, label: 'F2 Bathtub' },
  { x: 1125, y: 345, w: 112, h: 98, label: 'F2 Shower' },
  { x: 970, y: 175, w: 54, h: 56, label: 'F2 Toilet' },
  { x: 975, y: 415, w: 120, h: 48, label: 'F2 Sink' },
  // South Balcony / Viewing Gallery Solid Glass Railings + West Sky RV Lounge Pod
  { x: 40, y: 882, w: 1200, h: 28, label: 'Balcony Railing S' },
  { x: 85, y: 680, w: 205, h: 96, label: 'Terrace RV Lounge' },
  { x: 540, y: 745, w: 140, h: 52, label: 'Balcony Sofa' },
  { x: 820, y: 750, w: 55, h: 55, label: 'Telescope' },
  // North-Center Grand Staircase & Glass Lift Core
  { x: 565, y: 40, w: 150, h: 92, label: 'Stairs' },
];

export const HOUSE_FLOOR3_OBSTACLES: Rect[] = [
  // Floor 3 Ultra-Luxury RGB Gaming Room: Most Expensive Triple-Monitor PC + Capybara Lounge
  { x: 500, y: 235, w: 280, h: 74, label: 'RGB Gaming Desk' },
  { x: 608, y: 330, w: 64, h: 54, label: 'RGB Gaming Chair' },
  { x: 865, y: 255, w: 125, h: 98, label: 'Capybara Lounge' },
  { x: 255, y: 265, w: 115, h: 72, label: 'Arcade Neon' },
  // Penthouse Mini-Bar & Rooftop Sky Gallery Glass Railings
  { x: 1020, y: 120, w: 185, h: 56, label: 'Penthouse Bar' },
  { x: 40, y: 882, w: 1200, h: 28, label: 'Rooftop Railing S' },
  { x: 560, y: 755, w: 160, h: 55, label: 'Sky Lounge' },
  // North-Center Grand Staircase & Glass Lift Core
  { x: 565, y: 40, w: 150, h: 92, label: 'Stairs' },
];

export const HOUSE_FLOOR_OBSTACLES: Record<MansionFloor, Rect[]> = {
  1: HOUSE_FLOOR1_OBSTACLES,
  2: HOUSE_FLOOR2_OBSTACLES,
  3: HOUSE_FLOOR3_OBSTACLES,
};

// Backwards-compatible alias
export const HOUSE_OBSTACLES: Rect[] = HOUSE_FLOOR1_OBSTACLES;

export const HOUSE_TV_POS = { x: 640, y: 345 };
export const HOUSE_SOFA_SIT_POS = { x: 640, y: 492 };
export const HOUSE_SOFA_STAND_POS = { x: 775, y: 545 };
export const HOUSE_CHAIR_POS = { x: 478, y: 528 };
export const HOUSE_CHAIR_STAND_POS = { x: 478, y: 590 };
export const HOUSE_GUEST_BED_POS = { x: 122, y: 392 };
export const HOUSE_GUEST_BED_APPROACH_POS = { x: 235, y: 410 };
export const HOUSE_GUEST2_BED_POS = { x: 1152, y: 392 };
export const HOUSE_GUEST2_BED_APPROACH_POS = { x: 1045, y: 410 };
export const HOUSE_BED_POS = { x: 156, y: 316 };
export const HOUSE_BED_APPROACH_POS = { x: 285, y: 325 };
export const HOUSE_KITCHEN_POS = { x: 175, y: 142 };
export const HOUSE_DINING_SIT_POS = { x: 178, y: 268 };
export const HOUSE_OFFICE_POS = { x: 280, y: 740 };
export const HOUSE_GAMING_POS = { x: 640, y: 405 };
export const HOUSE_CONSOLE_POS = { x: 315, y: 365 };
export const HOUSE_BALCONY_POS = { x: 640, y: 825 };
export const HOUSE_STAIRS_POS = { x: 640, y: 168 };
export const HOUSE_DOOR_POS = { x: 640, y: 882 };
export const HOUSE_GF_POS = { x: 760, y: 580 };
export const HOUSE_DRESSING_POS = { x: 162, y: 132 };
export const HOUSE_BATH_POS = { x: 1075, y: 775 };
export const HOUSE_F2_BATH_POS = { x: 1055, y: 295 };
export const HOUSE_TOILET_POS = { x: 998, y: 782 };
export const HOUSE_SHOWER_POS = { x: 1095, y: 760 };
export const HOUSE_SINK_POS = { x: 1065, y: 815 };
export const HOUSE_GARAGE_CAR_POS = { x: 1075, y: 195 };

export const CITY_GARDEN_GATE_POS = { x: 250, y: 368 };
export const CITY_POOL_POS = { x: 64, y: 205 };
export const CITY_EXT_GARAGE_POS = { x: 356, y: 322 };
export const ANAND_VIHAR_TICKET_COUNTER_POS = { x: 1922, y: 1296 };

export interface BuildingEntrance {
  id: string;
  name: string;
  theme: InteriorTheme;
  cityX: number;
  cityY: number;
  exitCityX: number;
  exitCityY: number;
  serviceLabel: string;
  serviceRewardCoins: number;
  serviceHealHp: number;
}

export const INTERIOR_BOUNDS = { w: 680, h: 480 };
export const SHAADI_INTERIOR_BOUNDS = { w: 1180, h: 840 };
export const INTERIOR_DOOR_POS = { x: 340, y: 448 };
export const SHAADI_DOOR_POS = { x: 590, y: 800 };
export const INTERIOR_SERVICE_POS = { x: 340, y: 185 };

export function getInteriorBounds(theme?: InteriorTheme): { w: number; h: number } {
  return theme === 'shaadi' ? SHAADI_INTERIOR_BOUNDS : INTERIOR_BOUNDS;
}

export function getInteriorDoorPos(theme?: InteriorTheme): { x: number; y: number } {
  return theme === 'shaadi' ? SHAADI_DOOR_POS : INTERIOR_DOOR_POS;
}

export const CITY_BUILDING_ENTRANCES: BuildingEntrance[] = [
  {
    id: 'star-diner',
    name: 'Star Diner',
    theme: 'diner',
    cityX: 680,
    cityY: 292,
    exitCityX: 680,
    exitCityY: 326,
    serviceLabel: 'Order Gourmet Meal (+40 HP)',
    serviceRewardCoins: 35,
    serviceHealHp: 40,
  },
  {
    id: 'shoaib-club',
    name: 'Nazim Star Club',
    theme: 'club',
    cityX: 1200,
    cityY: 312,
    exitCityX: 1200,
    exitCityY: 344,
    serviceLabel: 'VIP Dance Party (+60 Coins)',
    serviceRewardCoins: 60,
    serviceHealHp: 15,
  },
  {
    id: 'star-tower',
    name: 'Star Tower',
    theme: 'tower',
    cityX: 1190,
    cityY: 478,
    exitCityX: 1190,
    exitCityY: 446,
    serviceLabel: 'Penthouse Vault (+90 Coins)',
    serviceRewardCoins: 90,
    serviceHealHp: 25,
  },
  {
    id: 'garage-hub',
    name: 'Garage Hub',
    theme: 'garage',
    cityX: 260,
    cityY: 498,
    exitCityX: 260,
    exitCityY: 468,
    serviceLabel: 'Upgrade & Tune (+50 Coins)',
    serviceRewardCoins: 50,
    serviceHealHp: 20,
  },
  {
    id: 'sunshine-autos',
    name: 'Sunshine Autos Dealership',
    theme: 'garage',
    cityX: 250,
    cityY: 868,
    exitCityX: 250,
    exitCityY: 836,
    serviceLabel: 'Showroom Bonus (+65 Coins)',
    serviceRewardCoins: 65,
    serviceHealHp: 15,
  },
  {
    id: 'vice-mall',
    name: 'Vice Grand Mall',
    theme: 'mall',
    cityX: 680,
    cityY: 878,
    exitCityX: 680,
    exitCityY: 846,
    serviceLabel: 'Luxury Boutique (+55 Coins)',
    serviceRewardCoins: 55,
    serviceHealHp: 25,
  },
  {
    id: 'el-swanko',
    name: 'El Swanko Hotel',
    theme: 'hotel',
    cityX: 1165,
    cityY: 878,
    exitCityX: 1165,
    exitCityY: 846,
    serviceLabel: 'VIP Suite Rest (+50 HP)',
    serviceRewardCoins: 70,
    serviceHealHp: 50,
  },
  {
    id: 'vcpd-hq',
    name: 'VCPD Police Station',
    theme: 'police',
    cityX: 1840,
    cityY: 325,
    exitCityX: 1840,
    exitCityY: 362,
    serviceLabel: 'Police Bounty Dispatch (+75 Coins)',
    serviceRewardCoins: 75,
    serviceHealHp: 20,
  },
  {
    id: 'vice-hospital',
    name: 'Vice General Hospital',
    theme: 'hospital',
    cityX: 2440,
    cityY: 325,
    exitCityX: 2440,
    exitCityY: 362,
    serviceLabel: 'Emergency Medical Care (+100 HP)',
    serviceRewardCoins: 20,
    serviceHealHp: 100,
  },
  {
    id: 'vcfd-station',
    name: 'VCFD Fire Station',
    theme: 'fire',
    cityX: 1840,
    cityY: 795,
    exitCityX: 1840,
    exitCityY: 830,
    serviceLabel: 'Fire Rescue Readiness (+60 Coins)',
    serviceRewardCoins: 60,
    serviceHealHp: 30,
  },
  {
    id: 'petrol-pump',
    name: 'Vice Petrol & Service',
    theme: 'fuel',
    cityX: 2440,
    cityY: 795,
    exitCityX: 2440,
    exitCityY: 830,
    serviceLabel: 'Full Tank & Wash (+45 Coins)',
    serviceRewardCoins: 45,
    serviceHealHp: 15,
  },
  {
    id: 'sunset-cafe',
    name: 'Sunset Cafe & Bistro',
    theme: 'cafe',
    cityX: 1220,
    cityY: 1310,
    exitCityX: 1220,
    exitCityY: 1344,
    serviceLabel: 'Espresso & Pastry (+45 HP)',
    serviceRewardCoins: 35,
    serviceHealHp: 45,
  },
  {
    id: 'vice-airport',
    name: 'Vice International Airport',
    theme: 'airport',
    cityX: 2420,
    cityY: 1310,
    exitCityX: 2420,
    exitCityY: 1344,
    serviceLabel: 'VIP Flight Charter (+120 Coins)',
    serviceRewardCoins: 120,
    serviceHealHp: 25,
  },
  {
    id: 'ocean-view',
    name: 'Ocean View Hotel',
    theme: 'hotel',
    cityX: 2945,
    cityY: 220,
    exitCityX: 2910,
    exitCityY: 220,
    serviceLabel: 'Oceanfront Suite (+50 HP)',
    serviceRewardCoins: 55,
    serviceHealHp: 50,
  },
  {
    id: 'colony-hotel',
    name: 'Colony Beach Hotel',
    theme: 'hotel',
    cityX: 2945,
    cityY: 720,
    exitCityX: 2910,
    exitCityY: 720,
    serviceLabel: 'Poolside Refresh (+50 HP)',
    serviceRewardCoins: 55,
    serviceHealHp: 50,
  },
  {
    id: 'palm-inn',
    name: 'Palm Grand Hotel',
    theme: 'hotel',
    cityX: 2945,
    cityY: 1120,
    exitCityX: 2910,
    exitCityY: 1120,
    serviceLabel: 'Palm Spa Rest (+50 HP)',
    serviceRewardCoins: 55,
    serviceHealHp: 50,
  },
  {
    id: 'kfc-vice',
    name: 'KFC Vice City',
    theme: 'kfc',
    cityX: 700,
    cityY: 1315,
    exitCityX: 700,
    exitCityY: 1352,
    serviceLabel: 'Order KFC Crispy Bucket (+55 HP)',
    serviceRewardCoins: 45,
    serviceHealHp: 55,
  },
  {
    id: 'mcdonalds-vice',
    name: "McDonald's Drive",
    theme: 'mcdonalds',
    cityX: 1692,
    cityY: 1252,
    exitCityX: 1692,
    exitCityY: 1290,
    serviceLabel: 'Order McBurger Combo (+55 HP)',
    serviceRewardCoins: 45,
    serviceHealHp: 55,
  },
  {
    id: 'royal-restaurant',
    name: 'Royal Spice Restaurant',
    theme: 'restaurant',
    cityX: 1220,
    cityY: 1475,
    exitCityX: 1220,
    exitCityY: 1440,
    serviceLabel: 'Chef Royal Feast (+70 HP)',
    serviceRewardCoins: 60,
    serviceHealHp: 70,
  },
  {
    id: 'crown-palace-hotel',
    name: 'Crown Palace 5-Star Hotel',
    theme: 'hotel',
    cityX: 2945,
    cityY: 1620,
    exitCityX: 2910,
    exitCityY: 1620,
    serviceLabel: 'Presidential Suite (+80 HP)',
    serviceRewardCoins: 90,
    serviceHealHp: 80,
  },
  {
    id: 'samudhyi-bhawan',
    name: 'Samudhyi Bhawan (Shaadi Hall)',
    theme: 'shaadi',
    cityX: 1695,
    cityY: 1404,
    exitCityX: 1695,
    exitCityY: 1378,
    serviceLabel: 'Shaadi Dawat & Golgappe (+80 HP)',
    serviceRewardCoins: 75,
    serviceHealHp: 80,
  },
];

export const SAMUDHYI_BHAWAN_SCALE = 3;

export const SAMUDHYI_MAIDAN_TENT_RECT: Rect = {
  x: 1894,
  y: 1396,
  w: 218,
  h: 430,
  label: 'SAMUDHYI MAIDAN TENT',
};

export const SAMUDHYI_VENUE_GROUNDS = {
  plazaRect: { x: 1396, y: 1400, w: 444, h: 440, label: 'SAMUDHYI FORECOURT PLAZA' } as Rect,
  skyArchX: 1860,
  skyArchY: 1545,
  sideTents: [
    { x: 1475, y: 1475, label: 'SWAGAT SHAMIANA' },
    { x: 1475, y: 1690, label: 'MEHENDI GAZEBO' },
    { x: 1600, y: 1785, label: 'BARATI PAVILION' },
    { x: 1785, y: 1785, label: 'CHAAT & DAWAT GAZEBO' },
  ],
};

export const SHAADI_BARAT_POS = { x: 1510, y: 1412 };

// Skyscrapers, Hotels, Fast-Food (KFC, McDonald's), Samudhyi Bhawan Shaadi Hall & Civic Landmarks across 3600x2600 Open World
export const VICE_SKYLINE_BLOCKS: (Rect & {
  wall: string;
  win: string;
  neon: string;
  height: number;
  kind?:
    | 'police'
    | 'hospital'
    | 'fire'
    | 'airport'
    | 'fuel'
    | 'mall'
    | 'hotel'
    | 'skyscraper'
    | 'cafe'
    | 'kfc'
    | 'mcdonalds'
    | 'restaurant'
    | 'shaadi';
})[] = [
  // West & Midtown Core Landmarks
  { x: 120, y: 890, w: 260, h: 170, label: 'SUNSHINE AUTOS', wall: '#202638', win: '#38bdf8', neon: '#F5A623', height: 11, kind: 'mall' },
  { x: 540, y: 900, w: 280, h: 170, label: 'VICE GRAND MALL', wall: '#311d3a', win: '#ff4d94', neon: '#FF4D94', height: 15, kind: 'mall' },
  { x: 1020, y: 900, w: 290, h: 170, label: 'EL SWANKO HOTEL', wall: '#1d2d44', win: '#fde047', neon: '#38BDF8', height: 22, kind: 'hotel' },
  // Civic District (x: 1680..2650, y: 110..810)
  { x: 1690, y: 120, w: 300, h: 190, label: 'VCPD POLICE HQ', wall: '#172554', win: '#93c5fd', neon: '#38BDF8', height: 14, kind: 'police' },
  { x: 2290, y: 120, w: 320, h: 190, label: 'VICE HOSPITAL', wall: '#e2e8f0', win: '#38bdf8', neon: '#ef4444', height: 16, kind: 'hospital' },
  { x: 1690, y: 580, w: 280, h: 195, label: 'VCFD FIRE STATION', wall: '#450a0a', win: '#fde047', neon: '#f97316', height: 11, kind: 'fire' },
  { x: 2300, y: 600, w: 270, h: 175, label: 'VICE PETROL PUMP', wall: '#1e293b', win: '#34d399', neon: '#10b981', height: 7.5, kind: 'fuel' },
  // Downtown Dining (KFC, McDonald's, Restaurant), Samudhyi Bhawan Shaadi Hall, Skyscrapers & Airport (y: 1040..1690)
  { x: 120, y: 1080, w: 250, h: 210, label: 'APEX SKYSCRAPER', wall: '#111827', win: '#38bdf8', neon: '#38BDF8', height: 34, kind: 'skyscraper' },
  { x: 560, y: 1090, w: 280, h: 205, label: 'KFC VICE CITY', wall: '#b91c1c', win: '#ffffff', neon: '#ef4444', height: 11, kind: 'kfc' },
  { x: 1080, y: 1090, w: 270, h: 195, label: 'SUNSET CAFE', wall: '#4c1d3d', win: '#fde68a', neon: '#FF4D94', height: 10, kind: 'cafe' },
  { x: 1080, y: 1495, w: 280, h: 190, label: 'ROYAL RESTAURANT', wall: '#422006', win: '#fde68a', neon: '#F5A623', height: 13, kind: 'restaurant' },
  { x: 1570, y: 1442, w: 268, h: 248, label: 'SAMUDHYI BHAWAN', wall: '#7f1d1d', win: '#fef08a', neon: '#F59E0B', height: 32, kind: 'shaadi' },
  { x: 1575, y: 1090, w: 235, h: 145, label: "MCDONALD'S DRIVE", wall: '#991b1b', win: '#facc15', neon: '#facc15', height: 11, kind: 'mcdonalds' },
  // Vice International Airport Terminal
  { x: 2260, y: 1040, w: 360, h: 240, label: 'VICE AIRPORT TERMINAL', wall: '#1e293b', win: '#bae6fd', neon: '#38BDF8', height: 14, kind: 'airport' },
  // Ocean Drive Beachfront Hotels (East Coastline x: 2970)
  { x: 2970, y: 130, w: 175, h: 190, label: 'OCEAN VIEW HOTEL', wall: '#3b1e3f', win: '#fde047', neon: '#FF4D94', height: 18, kind: 'hotel' },
  { x: 2970, y: 610, w: 175, h: 210, label: 'COLONY HOTEL', wall: '#1f2b48', win: '#38bdf8', neon: '#38BDF8', height: 21, kind: 'hotel' },
  { x: 2970, y: 1010, w: 175, h: 200, label: 'PALM INN', wall: '#38223d', win: '#fbbf24', neon: '#F5A623', height: 16, kind: 'hotel' },
  { x: 2970, y: 1510, w: 185, h: 210, label: 'CROWN PALACE HOTEL', wall: '#1e293b', win: '#fde047', neon: '#F5A623', height: 28, kind: 'hotel' },
];

// Core Mansion + Midtown Buildings & Obstacles
export const CITY_BUILDINGS: Rect[] = [
  // Player's 3-Story Ultra-Luxury Mansion Exterior (top-left estate)
  { x: 120, y: 110, w: 260, h: 170, label: 'NAZIM MANSION', color: '#1F2633' },
  // Star Diner
  { x: 540, y: 110, w: 280, h: 160, label: 'STAR DINER', color: '#281F26' },
  // Neon Arcade & Club
  { x: 1040, y: 110, w: 320, h: 180, label: 'NAZIM CLUB', color: '#1D2234' },
  // Downtown Tower
  { x: 1040, y: 500, w: 300, h: 220, label: 'STAR TOWER', color: '#1B2029' },
  // Central Park Fountain
  { x: 640, y: 575, w: 90, h: 90, label: 'FOUNTAIN', color: '#1E3A5F' },
  // Harbour Garage Hub
  { x: 140, y: 520, w: 240, h: 180, label: 'GARAGE HUB', color: '#21252B' },
];

// Residential Villas District (South-West Quadrant y: 1520..2260)
export const RESIDENTIAL_VILLAS: (Rect & { wallColor: string; roofColor: string })[] = [
  { x: 140, y: 1520, w: 210, h: 160, label: 'PALM VILLA 1', wallColor: '#fef3c7', roofColor: '#b45309' },
  { x: 570, y: 1520, w: 210, h: 160, label: 'SUNSET VILLA 2', wallColor: '#f1f5f9', roofColor: '#0f766e' },
  { x: 140, y: 2040, w: 220, h: 170, label: 'EMERALD VILLA 3', wallColor: '#fce7f3', roofColor: '#9d174d' },
  { x: 570, y: 2040, w: 220, h: 170, label: 'AZURE VILLA 4', wallColor: '#e0f2fe', roofColor: '#1d4ed8' },
  { x: 1120, y: 2040, w: 230, h: 170, label: 'ROYAL MANOR 5', wallColor: '#fef9c3', roofColor: '#7c2d12' },
];

// Green Countryside Village ("Nazimpur Gao") in South-East District (x: 2100..3480, y: 1860..2480)
export const GAO_BUILDINGS: (Rect & { wallColor: string; roofColor: string; kind: 'cottage' | 'well' | 'station' })[] = [
  { x: 2320, y: 1960, w: 195, h: 145, label: 'SARPANCH HAVELI', wallColor: '#f5e6c8', roofColor: '#b45309', kind: 'cottage' },
  { x: 2660, y: 1960, w: 175, h: 135, label: 'KISAN COTTAGE', wallColor: '#fde68a', roofColor: '#9a3412', kind: 'cottage' },
  { x: 2340, y: 2210, w: 185, h: 140, label: 'GAO CHAUPAL', wallColor: '#fed7aa', roofColor: '#991b1b', kind: 'cottage' },
  { x: 2680, y: 2225, w: 80, h: 80, label: 'GAO WELL', wallColor: '#94a3b8', roofColor: '#475569', kind: 'well' },
  { x: 2940, y: 2210, w: 195, h: 145, label: 'GAO FARM HOUSE', wallColor: '#ecfccb', roofColor: '#3f6212', kind: 'cottage' },
  { x: 1620, y: 1705, w: 180, h: 65, label: 'ANAND VIHAR TERMINAL', wallColor: '#334155', roofColor: '#f59e0b', kind: 'station' },
  { x: 2920, y: 1705, w: 180, h: 65, label: 'SAHARSA JUNCTION', wallColor: '#78350f', roofColor: '#16a34a', kind: 'station' },
];

export const GAO_EXTRA_LANDMARKS: (Rect & {
  wallColor: string;
  roofColor: string;
  kind: 'panchayat' | 'school' | 'hospital' | 'police' | 'bus_stand' | 'shop_stall';
})[] = [
  { x: 2120, y: 1955, w: 145, h: 118, label: 'PANCHAYAT BHAWAN', wallColor: '#fef3c7', roofColor: '#b45309', kind: 'panchayat' },
  { x: 2120, y: 2210, w: 155, h: 120, label: 'GAO SCHOOL', wallColor: '#e0f2fe', roofColor: '#0284c7', kind: 'school' },
  { x: 2935, y: 1955, w: 155, h: 118, label: 'GAO HOSPITAL', wallColor: '#f8fafc', roofColor: '#dc2626', kind: 'hospital' },
  { x: 3140, y: 1955, w: 150, h: 118, label: 'POLICE CHOWKI', wallColor: '#dbeafe', roofColor: '#1e3a8a', kind: 'police' },
  { x: 2770, y: 1915, w: 92, h: 42, label: 'BUS STAND', wallColor: '#cbd5e1', roofColor: '#0f766e', kind: 'bus_stand' },
  { x: 2540, y: 1985, w: 72, h: 44, label: 'CHAI TAPRI', wallColor: '#92400e', roofColor: '#f59e0b', kind: 'shop_stall' },
  { x: 2540, y: 2215, w: 86, h: 52, label: 'KIRANA MANDI', wallColor: '#dcfce7', roofColor: '#15803d', kind: 'shop_stall' },
];

export const GAO_INTERACTION_SPOTS = {
  festivalChaupal: { x: 2432, y: 2375 },
  cricketGround: { x: 3220, y: 2215 },
  farmingField: { x: 2880, y: 2410 },
  busStand: { x: 2816, y: 1978 },
};

export const ALL_CITY_OBSTACLES: Rect[] = [
  ...CITY_BUILDINGS,
  ...VICE_SKYLINE_BLOCKS,
  ...RESIDENTIAL_VILLAS,
  ...GAO_BUILDINGS,
  ...GAO_EXTRA_LANDMARKS,
];

export const CITY_HOME_DOOR_POS = { x: 250, y: 302 };
export const CITY_CAR_SPAWN_POS = { x: 205, y: 342 };

export const INITIAL_CITY_COINS: CoinPickup[] = [
  { id: 'c1', x: 455, y: 220, amount: 50, collected: false },
  { id: 'c2', x: 920, y: 220, amount: 50, collected: false },
  { id: 'c3', x: 460, y: 425, amount: 75, collected: false },
  { id: 'c4', x: 915, y: 425, amount: 75, collected: false },
  { id: 'c5', x: 685, y: 480, amount: 100, collected: false },
  { id: 'c6', x: 1520, y: 400, amount: 100, collected: false },
  { id: 'c7', x: 1520, y: 1350, amount: 120, collected: false },
  { id: 'c8', x: 2450, y: 1620, amount: 150, collected: false },
  { id: 'c9', x: 465, y: 1900, amount: 100, collected: false },
  { id: 'c10', x: 2780, y: 850, amount: 120, collected: false },
  { id: 'c11', x: 2580, y: 2140, amount: 150, collected: false },
];

export const CITY_NPCS: CityNpc[] = [
  {
    id: 'npc-rohan',
    name: 'Rohan',
    role: 'Neighbor',
    x: 118,
    y: 315,
    jacketColor: '#3B82F6',
    pantsColor: '#1E293B',
    dialogueId: 'npc_rohan',
  },
  {
    id: 'npc-zara',
    name: 'Zara',
    role: 'Diner Host',
    x: 590,
    y: 318,
    jacketColor: '#EC4899',
    pantsColor: '#0F172A',
    isFemale: true,
    dialogueId: 'npc_zara',
  },
  {
    id: 'npc-maya',
    name: 'Maya',
    role: 'Club DJ',
    x: 985,
    y: 300,
    jacketColor: '#8B5CF6',
    pantsColor: '#111827',
    isFemale: true,
    dialogueId: 'npc_maya',
  },
  {
    id: 'npc-vikram',
    name: 'Vikram',
    role: 'Auto Specialist',
    x: 420,
    y: 550,
    jacketColor: '#10B981',
    pantsColor: '#1F2937',
    dialogueId: 'npc_vikram',
  },
  {
    id: 'npc-kabir',
    name: 'Kabir',
    role: 'Airport Captain',
    x: 2360,
    y: 1320,
    jacketColor: '#0EA5E9',
    pantsColor: '#0F172A',
    dialogueId: 'npc_rohan',
  },
  {
    id: 'npc-priya',
    name: 'Dr. Priya',
    role: 'Hospital Chief',
    x: 2400,
    y: 345,
    jacketColor: '#F8FAFC',
    pantsColor: '#0F172A',
    isFemale: true,
    dialogueId: 'npc_zara',
  },
  {
    id: 'npc-sarpanch',
    name: 'Sarpanch Ji',
    role: 'Gao Elder',
    x: 2560,
    y: 2145,
    jacketColor: '#F59E0B',
    pantsColor: '#F8FAFC',
    dialogueId: 'npc_sarpanch',
  },
  {
    id: 'npc-kaka',
    name: 'Kisan Kaka',
    role: 'Village Farmer',
    x: 2820,
    y: 2160,
    jacketColor: '#16A34A',
    pantsColor: '#E2E8F0',
    dialogueId: 'npc_sarpanch',
  },
];

export const GF_DIALOGUE_TREE: Record<string, DialogueNode> = {
  start: {
    id: 'start',
    speaker: 'Alina',
    text: 'Namaste Nazim! Hamara 3-floor shaadi-ready Mansion aur poora shahar dekho! Aaj Samudhyi Bhawan me Taslim aur Alina ki shaadi ki dawat bhi hai — kya karein?',
    choices: [
      { label: 'Chalo pyaara sa Kiss cutscene karein!', nextId: 'kiss_plan', rewardCoins: 45 },
      { label: 'Mansion aur Swimming Pool ghoomte hain!', nextId: 'mansion_plan', rewardCoins: 50 },
      { label: 'Living Room TV pe show dekhte hain!', nextId: 'tv_plan', rewardCoins: 50 },
      { label: 'Supercar lekar Samudhyi Bhawan aur City chalein!', nextId: 'car_plan', rewardCoins: 50 },
    ],
  },
  kiss_plan: {
    id: 'kiss_plan',
    speaker: 'Alina',
    text: 'Aao Nazim! Hamare shaandaar Mansion me ek pyaara sa romantic moment!',
    action: 'kiss_cutscene',
    choices: [
      { label: 'Hamesha khush raho, Wife Alina!', nextId: null },
    ],
  },
  mansion_plan: {
    id: 'mansion_plan',
    speaker: 'Alina',
    text: 'Hamara Chef Kitchen, Floor 3 RGB Gaming Room, Capybara, aur phoolon se saja Mansion gate sab Use button se chalta hai!',
    choices: [
      { label: 'Bilkul mast lag raha hai!', nextId: null },
    ],
  },
  tv_plan: {
    id: 'tv_plan',
    speaker: 'Alina',
    text: 'Sofa ke paas wale bade LED TV ke saamne jaake Use dabao aur channel badlo!',
    choices: [
      { label: 'Theek hai, TV lagate hain!', nextId: null },
    ],
  },
  car_plan: {
    id: 'car_plan',
    speaker: 'Alina',
    text: 'Gate se bahar niklo ya Mobile se Cab book karke seedha Samudhyi Bhawan ya KFC pahunch jao!',
    choices: [
      { label: 'Abhi drive pe nikalte hain!', nextId: null },
    ],
  },
  city_vibe: {
    id: 'city_vibe',
    speaker: 'Alina',
    text: 'Poore shahar me log ghoom rahe hain, Express Train chal rahi hai, aur shaadi ki dawat taiyar hai!',
    choices: [
      { label: 'Chalo city explore karte hain!', nextId: null },
    ],
  },
  npc_rohan: {
    id: 'npc_rohan',
    speaker: 'Rohan',
    text: 'Arre Nazim bhai! Tumhara phoolon se saja Mansion aur supercars kamaal lag rahi hain! Samudhyi Bhawan me Taslim ki shaadi me zaroor jana!',
    choices: [
      { label: 'Shukriya Rohan bhai, abhi ja raha hoon!', nextId: null, rewardCoins: 30 },
    ],
  },
  npc_zara: {
    id: 'npc_zara',
    speaker: 'Zara',
    text: 'Namaste Nazim! Shahar ki sadkon pe aaj bahut raunak hai — Star Diner aur Samudhyi Bhawan me badhiya khana mil raha hai!',
    choices: [
      { label: 'I Love You! Mere ghar chalo aur Saadi karlo!', nextId: 'marry_zara', rewardCoins: 120 },
      { label: 'Bahut badhiya Zara ji!', nextId: null, rewardCoins: 35 },
    ],
  },
  marry_zara: {
    id: 'marry_zara',
    speaker: 'Zara',
    text: 'Mujhe bhi tumse pyaar hai Nazim! Chalo tumhare sajaye hue Mansion me dhoom-dhaam se Saadi manate hain!',
    action: 'bring_home_marry',
    targetNpcId: 'npc-zara',
    choices: [
      { label: 'Ghar me swagat hai, Wife Zara!', nextId: null },
    ],
  },
  npc_maya: {
    id: 'npc_maya',
    speaker: 'Maya',
    text: 'Namaste Nazim! Aaj poore Vice City me shaadi aur music ka mahaul hai!',
    choices: [
      { label: 'I Love You! Mere ghar chalo aur Saadi karlo!', nextId: 'marry_maya', rewardCoins: 120 },
      { label: 'Party me milte hain Maya!', nextId: null, rewardCoins: 50 },
    ],
  },
  marry_maya: {
    id: 'marry_maya',
    speaker: 'Maya',
    text: 'Haan Nazim! Chalo tumhare Luxury Mansion me Saadi ka jashn manayein!',
    action: 'bring_home_marry',
    targetNpcId: 'npc-maya',
    choices: [
      { label: 'Swagat hai, meri Wife Maya!', nextId: null },
    ],
  },
  npc_vikram: {
    id: 'npc_vikram',
    speaker: 'Vikram',
    text: 'Namaste Nazim bhai! Petrol bharwana ho ya Express Train pakadni ho, sab chalu hai. Samudhyi Bhawan me Golgappe aur Biryani bhi chal rahi hai!',
    choices: [
      { label: 'Theek hai Vikram bhai, chalta hoon!', nextId: null, rewardCoins: 40 },
    ],
  },
  npc_sarpanch: {
    id: 'npc_sarpanch',
    speaker: 'Sarpanch Ji',
    text: 'Ram Ram Nazim Beta! Nazimpur Gao me aapka swagat hai! Khet-khaliyan, kuan aur Gao Halt Express Train sab yahan taiyar hai!',
    choices: [
      { label: 'Namaste Sarpanch Ji, Gao bahut sundar hai!', nextId: null, rewardCoins: 65 },
    ],
  },
  shaadi_couple: {
    id: 'shaadi_couple',
    speaker: 'Taslim (Dulha) & Alina (Dulhan)',
    text: 'नमस्ते नाज़िम भाई! सामुदायिक भवन में तसलीम और अलीना की शादी में आपका दिल से स्वागत है! पास ही हुरैरा भाई भी कुछ कह रहे हैं — सुनिए!',
    expression: 'happy',
    choices: [
      { label: 'दोस्त हुरैरा से बात सुनें (Wedding Story)', nextId: 'shaadi_friend_tease' },
      { label: 'शादी मुबारक तसलीम भाई और अलीना जी!', nextId: null, rewardCoins: 85 },
    ],
  },
  shaadi_friend_tease: {
    id: 'shaadi_friend_tease',
    speaker: 'Friend (Huraira)',
    text: 'अरे भाई, तू तो उसका आशिक था!',
    expression: 'happy',
    choices: [
      { label: 'दुल्हन अलीना का जवाब सुनें...', nextId: 'shaadi_bride_ask' },
    ],
  },
  shaadi_bride_ask: {
    id: 'shaadi_bride_ask',
    speaker: 'Bride (Alina)',
    text: 'किसका आशिक?',
    expression: 'shocked',
    choices: [
      { label: 'मजाक था!', nextId: 'shaadi_react_majak', rewardCoins: 90 },
      { label: 'आयशा का!', nextId: 'shaadi_react_ayesha', rewardCoins: 50 },
    ],
  },
  shaadi_react_majak: {
    id: 'shaadi_react_majak',
    speaker: 'Bride Alina & Groom Taslim',
    text: 'दुल्हन अलीना मुस्कुरा कर बोलीं: "अरे नाज़िम भाई, हुरैरा तो हमेशा ऐसी ही मस्ती करता है!" दूल्हा तसलीम हँस पड़े: "हाहा, जान बचा ली भाई! अब सब गोलगप्पे और चिकन बिरयानी का मज़ा लो!"',
    expression: 'happy',
    storyMemoryKey: 'majak',
    choices: [
      { label: 'हाहा! चलो अब शादी की दावत खाते हैं!', nextId: null },
    ],
  },
  shaadi_react_ayesha: {
    id: 'shaadi_react_ayesha',
    speaker: 'Bride Alina & Groom Taslim',
    text: 'दुल्हन अलीना चौंककर बोलीं: "क्या?! आयशा का?! हुरैरा, ये क्या कह रहा है?!" दूल्हा तसलीम घबरा कर बोले: "अरे नहीं-नहीं अलीना जी, नाज़िम भाई तो मज़ाक कर रहे हैं — भाई मरवाओगे क्या!"',
    expression: 'shocked',
    storyMemoryKey: 'ayesha',
    choices: [
      { label: 'अरे सॉरी भाभी जी, बस फिल्म का डायलॉग था!', nextId: null },
    ],
  },
  shaadi_israel: {
    id: 'shaadi_israel',
    speaker: 'Israel (Shaadi Waiter)',
    text: 'सलाम और नमस्ते नाज़िम भाई! मैं इज़राइल हूँ, इस शादी का वेटर। बताइए आपकी टेबल पर गरमा-गरम चिकन बिरयानी, शाही कोरमा, पुलाव, पाव भाजी या मटर पनीर लाऊँ?',
    expression: 'happy',
    choices: [
      { label: 'शुक्रिया इज़राइल भाई, एक बढ़िया प्लेट लगा दो!', nextId: null, rewardCoins: 45 },
    ],
  },
  shaadi_dilkash: {
    id: 'shaadi_dilkash',
    speaker: 'Dilkash (Shaadi Safai)',
    text: 'नमस्ते नाज़िम भाई! मैं दिलकश हूँ, यहाँ सामुदायिक भवन में सारा कचरा साफ़ रखता हूँ ताकि सभी मेहमान और हुरैरा-सब्बो साफ़ टेबल पर बैठकर आराम से खाना खाएँ!',
    expression: 'happy',
    choices: [
      { label: 'बहुत बढ़िया काम कर रहे हो दिलकश भाई!', nextId: null, rewardCoins: 45 },
    ],
  },
  shaadi_golgappe: {
    id: 'shaadi_golgappe',
    speaker: 'Golgappe Wala',
    text: 'आइए नाज़िम साहब! खट्टे-मीठे तीखे पानी के साथ करारे गोलगप्पे लीजिए — बिल्कुल ताज़ा बना के दे रहा हूँ, साथ में चाऊमीन और बर्गर भी गरम तैयार है!',
    expression: 'happy',
    choices: [
      { label: 'एक प्लेट तीखा गोलगप्पे और चाऊमीन दो भाई!', nextId: null, rewardCoins: 50 },
    ],
  },
  shaadi_guests: {
    id: 'shaadi_guests',
    speaker: 'Huraira & Sabbo (Guests)',
    text: 'अरे नाज़िम भाई! आओ हमारे साथ टेबल पर बैठो! चिकन बिरयानी, कोरमा, पुलाव, पाव भाजी और मटर पनीर चल रहा है — वैसे स्टेज पर वो मज़ाक याद है न?',
    expression: 'happy',
    choices: [
      { label: 'अरे भाई, तू तो उसका आशिक था वाली बात सुनें!', nextId: 'shaadi_friend_tease' },
      { label: 'बिल्कुल! सब लोग मिलकर दावत खाते हैं!', nextId: null, rewardCoins: 40 },
    ],
  },
  street_hindi: {
    id: 'street_hindi',
    speaker: 'शहरी दोस्त',
    text: 'नमस्ते नाज़िम भाई! शहर में आज बड़ा शानदार माहौल है — सामुदायिक भवन में तसलीम और अलीना की शादी की दावत चल रही है, और आनंद विहार से सहरसा जंक्शन की एक्सप्रेस ट्रेन भी तैयार है!',
    expression: 'happy',
    choices: [
      { label: 'शुक्रिया दोस्त, अभी घूम के आता हूँ!', nextId: null, rewardCoins: 20 },
      { label: 'बाज़ार और गाँव का हाल बताओ', nextId: 'street_errand_ask' },
    ],
  },
  street_errand_ask: {
    id: 'street_errand_ask',
    speaker: 'गाँव का दोस्त',
    text: 'अरे भाई, कहाँ जा रहे हो?',
    expression: 'happy',
    choices: [
      { label: 'बाज़ार जा रहा हूँ।', nextId: 'street_errand_reply', rewardCoins: 25 },
      { label: 'आनंद विहार स्टेशन से सहरसा जा रहा हूँ।', nextId: 'street_errand_train', rewardCoins: 30 },
    ],
  },
  street_errand_reply: {
    id: 'street_errand_reply',
    speaker: 'गाँव का दोस्त',
    text: 'अच्छा भाई, मेरे लिए भी कुछ लेते आना! ताज़ी सब्ज़ी, चाय और मिठाई किराना मंडी में मिल जाएगी।',
    expression: 'happy',
    choices: [
      { label: 'ज़रूर भाई, अभी लेकर आता हूँ!', nextId: null },
    ],
  },
  street_errand_train: {
    id: 'street_errand_train',
    speaker: 'गाँव का दोस्त',
    text: 'बहुत बढ़िया नाज़िम भाई! आनंद विहार टर्मिनल के टिकट काउंटर से लाइन में लगकर सहरसा जंक्शन का टिकट ले लेना!',
    expression: 'happy',
    choices: [
      { label: 'बिल्कुल, स्टेशन जा रहा हूँ!', nextId: null },
    ],
  },
  shaadi_dj: {
    id: 'shaadi_dj',
    speaker: 'DJ शाहरुख (Shaadi DJ)',
    text: 'अरे नाज़िम भाई! सामुदायिक भवन के LED डांस फ्लोर पर पूरा माहौल बना हुआ है — ढोल-नगाड़े और बॉलीवुड बीट्स चालू हैं!',
    expression: 'happy',
    choices: [
      { label: 'चलो डांस फ्लोर पर नाचते हैं!', nextId: null, rewardCoins: 55 },
    ],
  },
  shaadi_photographer: {
    id: 'shaadi_photographer',
    speaker: 'कैमरामैन राजू (Wedding Photographer)',
    text: 'नाज़िम भाई, एक शाही पोज़ दीजिए! तसलीम भाई, अलीना भाभी और आप सभी की यादगार शादी की फ़ोटो खींचनी है!',
    expression: 'happy',
    choices: [
      { label: 'हाँ भाई, बढ़िया फ़ोटो खींचो!', nextId: null, rewardCoins: 50 },
    ],
  },
  worker_cook: {
    id: 'worker_cook',
    speaker: 'रसोइया महाराज (House Cook)',
    text: 'नमस्ते नाज़िम मालिक! मैं किचन में ताज़ी सब्ज़ियाँ काटकर गरम खाना बना रहा हूँ — डाइनिंग टेबल पर खाना लगा दूँ क्या?',
    expression: 'happy',
    choices: [
      { label: 'हाँ महाराज, टेबल पर खाना लगा दो!', nextId: null, rewardCoins: 20 },
      { label: 'शाबाश, बहुत स्वादिष्ट खुशबू आ रही है!', nextId: null },
    ],
  },
  worker_housekeeper: {
    id: 'worker_housekeeper',
    speaker: 'सफाई सेवक (Housekeeper)',
    text: 'प्रणाम नाज़िम साहब! मैं पूरा हॉल, दोनों गेस्ट रूम, बाथरूम और बगीचे के पौधे रोज़ साफ-सुथरे रखता हूँ।',
    expression: 'happy',
    choices: [
      { label: 'बहुत बढ़िया काम कर रहे हो!', nextId: null, rewardCoins: 20 },
      { label: 'थोड़ी देर आराम भी कर लेना!', nextId: null },
    ],
  },
  gao_festival: {
    id: 'gao_festival',
    speaker: 'गाँव चौपाल (Festival Host)',
    text: 'आइए नाज़िम भाई! नाज़िमपुर गाँव की चौपाल पर होली, दिवाली, छठ पूजा और ईद का शानदार उत्सव चल रहा है!',
    expression: 'happy',
    choices: [
      { label: 'जय हो! सब मिलकर त्योहार मनाते हैं!', nextId: null, rewardCoins: 65 },
    ],
  },
  gao_cricket: {
    id: 'gao_cricket',
    speaker: 'गाँव क्रिकेट टीम',
    text: 'अरे नाज़िम भाई, पिच तैयार है! आज गाँव इलेवन का बड़ा मैच है — एक छक्का मारकर दिखाओ!',
    expression: 'happy',
    choices: [
      { label: 'लाओ बल्ला दो, अभी छक्का मारता हूँ!', nextId: null, rewardCoins: 60 },
    ],
  },
  gao_farming: {
    id: 'gao_farming',
    speaker: 'किसान काका',
    text: 'नाज़िम बेटा, गेहूँ और धान के खेत हरे-भरे हैं! ट्रैक्टर चलाओ या सिंचाई करके फसल उगाने में हाथ बंटाओ!',
    expression: 'happy',
    choices: [
      { label: 'जी काका, खेत में मदद करता हूँ!', nextId: null, rewardCoins: 55 },
    ],
  },
};

export const DEFAULT_GAME_SAVE: PersistedGameSave = {
  coins: 1200,
  selectedOutfitId: 'outfit-varsity',
  unlockedOutfitIds: ['outfit-varsity', 'outfit-halfpant'],
  ownedCarIds: ['car-lamborghini', 'car-bmw', 'car-mercedes', 'car-tata', 'car-obsidian-gtr', 'car-amber-bike', 'car-tractor', 'car-auto'],
  purchasedAmazonIds: [],
  muted: false,
  inventoryItems: {},
  activeTrainTicket: null,
};

export function clampDt(rawDt: number): number {
  if (!Number.isFinite(rawDt) || rawDt < 0) return 0;
  return Math.min(rawDt, 0.05);
}

export function resolveCircleRectCollision(
  cx: number,
  cy: number,
  radius: number,
  rect: Rect
): { x: number; y: number } {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - closestX;
  const dy = cy - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq >= radius * radius) {
    return { x: cx, y: cy };
  }

  const dist = Math.sqrt(distSq);
  if (dist === 0) {
    const leftPen = cx - rect.x;
    const rightPen = rect.x + rect.w - cx;
    const topPen = cy - rect.y;
    const bottomPen = rect.y + rect.h - cy;
    const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
    if (minPen === leftPen) return { x: rect.x - radius, y: cy };
    if (minPen === rightPen) return { x: rect.x + rect.w + radius, y: cy };
    if (minPen === topPen) return { x: cx, y: rect.y - radius };
    return { x: cx, y: rect.y + rect.h + radius };
  }
  const overlap = radius - dist;
  return {
    x: cx + (dx / dist) * overlap,
    y: cy + (dy / dist) * overlap,
  };
}

export function movePlayerWithObstacles(
  x: number,
  y: number,
  vx: number,
  vy: number,
  dt: number,
  radius: number,
  bounds: { w: number; h: number },
  obstacles: Rect[],
  circleBlockers: { x: number; y: number; radius: number }[] = []
): { x: number; y: number } {
  const safeDt = clampDt(dt);
  let nx = Math.max(radius + 16, Math.min(bounds.w - radius - 16, x + vx * safeDt));
  let ny = Math.max(radius + 16, Math.min(bounds.h - radius - 16, y + vy * safeDt));

  // Two-pass iterative resolution guarantees zero corner or wall pass-through
  for (let pass = 0; pass < 2; pass++) {
    for (const obs of obstacles) {
      const resolved = resolveCircleRectCollision(nx, ny, radius, obs);
      nx = resolved.x;
      ny = resolved.y;
    }
    for (const cb of circleBlockers) {
      const dx = nx - cb.x;
      const dy = ny - cb.y;
      const dist = Math.hypot(dx, dy);
      const minD = radius + cb.radius;
      if (dist < minD) {
        if (dist > 0.01) {
          nx = cb.x + (dx / dist) * (minD + 0.5);
          ny = cb.y + (dy / dist) * (minD + 0.5);
        } else {
          const vMag = Math.hypot(vx, vy);
          const bx = vMag > 0.01 ? -vx / vMag : -1;
          const by = vMag > 0.01 ? -vy / vMag : 0;
          nx = cb.x + bx * (minD + 0.5);
          ny = cb.y + by * (minD + 0.5);
        }
      }
    }
    nx = Math.max(radius + 16, Math.min(bounds.w - radius - 16, nx));
    ny = Math.max(radius + 16, Math.min(bounds.h - radius - 16, ny));
  }

  return { x: nx, y: ny };
}

export const SHAADI_INTERACTION_SPOTS = {
  stageCouple: { x: 590, y: 148 },
  golgappeStall: { x: 165, y: 175 },
  fastFoodStall: { x: 1015, y: 175 },
  feastBuffet: { x: 590, y: 315 },
  diningTableL: { x: 255, y: 455 },
  diningTableR: { x: 925, y: 455 },
  maidanTableL: { x: 285, y: 655 },
  maidanTableR: { x: 895, y: 655 },
  maidanTent: { x: 590, y: 625 },
  waiterIsrael: { x: 430, y: 455 },
  cleanerDilkash: { x: 755, y: 595 },
};

export const SHAADI_EXTRA_SPOTS = {
  djBooth: { x: 590, y: 472 },
  danceFloor: { x: 590, y: 525 },
  photographer: { x: 455, y: 215 },
};

export function getInteriorObstacles(theme: InteriorTheme): Rect[] {
  if (theme === 'shaadi') {
    return [
      // 1. Royal Dulha Taslim & Dulhan Alina Mandap Stage
      { x: 455, y: 48, w: 270, h: 86, label: 'Shaadi Stage' },
      // 2. Golgappe & Chowmein-Burger Counters (North-West & North-East)
      { x: 92, y: 84, w: 146, h: 64, label: 'Golgappe Stall' },
      { x: 942, y: 84, w: 146, h: 64, label: 'Chowmein Burger' },
      // 3. Biryani, Korma, Pulav, Pav Bhaji, Matar Paneer Grand Buffet
      { x: 445, y: 248, w: 290, h: 52, label: 'Indian Feast Buffet' },
      // 4. Main Hall Banquet Dining Tables
      { x: 170, y: 398, w: 170, h: 88, label: 'Feast Table Left' },
      { x: 840, y: 398, w: 170, h: 88, label: 'Feast Table Right' },
      // 5. Maidan Tent (Shamiana Pandal) Outdoor Lawn Dining Tables
      { x: 200, y: 602, w: 170, h: 88, label: 'Maidan Tent Table Left' },
      { x: 810, y: 602, w: 170, h: 88, label: 'Maidan Tent Table Right' },
    ];
  }

  const base: Rect[] = [
    // Main Service Counter across back-center
    { x: 250, y: 112, w: 180, h: 46, label: 'Counter' },
  ];
  if (
    theme === 'diner' ||
    theme === 'kfc' ||
    theme === 'mcdonalds' ||
    theme === 'restaurant' ||
    theme === 'cafe'
  ) {
    base.push(
      { x: 80, y: 120, w: 92, h: 64, label: 'Booth L1' },
      { x: 80, y: 270, w: 92, h: 64, label: 'Booth L2' },
      { x: 508, y: 120, w: 92, h: 64, label: 'Booth R1' },
      { x: 508, y: 270, w: 92, h: 64, label: 'Booth R2' }
    );
  } else {
    base.push(
      { x: 85, y: 170, w: 85, h: 85, label: 'Pillar L' },
      { x: 510, y: 170, w: 85, h: 85, label: 'Pillar R' }
    );
  }
  return base;
}

export function detectNearbyInteraction(params: {
  zone: WorldZone;
  mansionFloor?: MansionFloor;
  playerX: number;
  playerY: number;
  drivingCarId: string | null;
  isRidingTrain?: boolean;
  cars: SpawnedCar[];
  gfPos?: { x: number; y: number };
  gfFloor?: MansionFloor;
  npcs?: CityNpc[];
  streetNpcs?: { id: string; name: string; x: number; y: number }[];
  spouseName?: string;
  isSitting?: boolean | 'sofa' | 'chair';
  isLyingDown?: boolean;
  isSwimming?: boolean;
  gateOpen?: boolean;
  garageDoorOpen?: boolean;
  trainPos?: { x: number; y: number };
  israelPos?: { x: number; y: number };
  dilkashPos?: { x: number; y: number };
  houseWorkers?: { id: string; role: HouseWorkerRole; name: string; x: number; y: number }[];
  activeInterior?: BuildingEntrance | null;
}): NearbyInteraction {
  const {
    zone,
    mansionFloor = 1,
    playerX,
    playerY,
    drivingCarId,
    isRidingTrain = false,
    cars,
    gfPos = HOUSE_GF_POS,
    gfFloor = 1,
    npcs = [],
    streetNpcs = [],
    spouseName = 'Alina',
    isSitting = false,
    isLyingDown = false,
    isSwimming = false,
    gateOpen = false,
    garageDoorOpen = false,
    trainPos,
    israelPos = SHAADI_INTERACTION_SPOTS.waiterIsrael,
    dilkashPos = SHAADI_INTERACTION_SPOTS.cleanerDilkash,
    houseWorkers = [],
    activeInterior = null,
  } = params;

  if (isRidingTrain) {
    return { type: 'train', label: 'Express Train', menuKind: 'train' };
  }

  if (drivingCarId) {
    return { type: 'car', label: 'Exit Car', targetId: drivingCarId };
  }

  if (zone === 'interior' && activeInterior) {
    const doorPos = getInteriorDoorPos(activeInterior.theme);
    const distExit = Math.hypot(playerX - doorPos.x, playerY - doorPos.y);
    if (distExit < 76) {
      return { type: 'interior_exit', label: 'Exit to City' };
    }
    if (activeInterior.theme === 'shaadi') {
      if (isSitting) {
        return {
          type: 'shaadi_feast',
          label: 'Shaadi Dawat Table',
          menuKind: 'shaadi_feast',
        };
      }
      if (Math.hypot(playerX - israelPos.x, playerY - israelPos.y) < 68) {
        return {
          type: 'shaadi_npc',
          label: 'Waiter Israel se Baat',
          targetId: 'shaadi_israel',
        };
      }
      if (Math.hypot(playerX - dilkashPos.x, playerY - dilkashPos.y) < 68) {
        return {
          type: 'shaadi_npc',
          label: 'Cleaner Dilkash se Baat',
          targetId: 'shaadi_dilkash',
        };
      }
      if (
        Math.hypot(
          playerX - SHAADI_INTERACTION_SPOTS.golgappeStall.x,
          playerY - SHAADI_INTERACTION_SPOTS.golgappeStall.y
        ) < 82
      ) {
        return {
          type: 'shaadi_npc',
          label: 'Golgappe Wala (Talk & Eat)',
          targetId: 'shaadi_golgappe',
        };
      }
      if (
        Math.hypot(
          playerX - SHAADI_INTERACTION_SPOTS.stageCouple.x,
          playerY - SHAADI_INTERACTION_SPOTS.stageCouple.y
        ) < 92
      ) {
        return {
          type: 'shaadi_npc',
          label: 'Taslim & Alina (Dulha-Dulhan)',
          targetId: 'shaadi_couple',
        };
      }
      if (
        Math.hypot(
          playerX - SHAADI_EXTRA_SPOTS.djBooth.x,
          playerY - SHAADI_EXTRA_SPOTS.djBooth.y
        ) < 68 ||
        Math.hypot(
          playerX - SHAADI_EXTRA_SPOTS.danceFloor.x,
          playerY - SHAADI_EXTRA_SPOTS.danceFloor.y
        ) < 62
      ) {
        return {
          type: 'shaadi_dj',
          label: 'शादी DJ और डांस फ्लोर',
          menuKind: 'shaadi_dj',
        };
      }
      if (
        Math.hypot(
          playerX - SHAADI_EXTRA_SPOTS.photographer.x,
          playerY - SHAADI_EXTRA_SPOTS.photographer.y
        ) < 62
      ) {
        return {
          type: 'shaadi_photo',
          label: 'शादी फ़ोटोग्राफ़र (Photo)',
          menuKind: 'shaadi_photo',
        };
      }
      if (
        Math.hypot(
          playerX - SHAADI_INTERACTION_SPOTS.feastBuffet.x,
          playerY - SHAADI_INTERACTION_SPOTS.feastBuffet.y
        ) < 105 ||
        Math.hypot(
          playerX - SHAADI_INTERACTION_SPOTS.fastFoodStall.x,
          playerY - SHAADI_INTERACTION_SPOTS.fastFoodStall.y
        ) < 88 ||
        Math.hypot(
          playerX - SHAADI_INTERACTION_SPOTS.diningTableL.x,
          playerY - SHAADI_INTERACTION_SPOTS.diningTableL.y
        ) < 96 ||
        Math.hypot(
          playerX - SHAADI_INTERACTION_SPOTS.diningTableR.x,
          playerY - SHAADI_INTERACTION_SPOTS.diningTableR.y
        ) < 96 ||
        Math.hypot(
          playerX - SHAADI_INTERACTION_SPOTS.maidanTableL.x,
          playerY - SHAADI_INTERACTION_SPOTS.maidanTableL.y
        ) < 96 ||
        Math.hypot(
          playerX - SHAADI_INTERACTION_SPOTS.maidanTableR.x,
          playerY - SHAADI_INTERACTION_SPOTS.maidanTableR.y
        ) < 96
      ) {
        return {
          type: 'shaadi_feast',
          label: 'Shaadi Dawat & Table',
          menuKind: 'shaadi_feast',
        };
      }
      return { type: null, label: '' };
    }

    const distService = Math.hypot(
      playerX - INTERIOR_SERVICE_POS.x,
      playerY - INTERIOR_SERVICE_POS.y
    );
    if (distService < 86) {
      return {
        type: 'interior_service',
        label: activeInterior.serviceLabel,
        targetId: activeInterior.id,
      };
    }
    return { type: null, label: '' };
  }

  if (zone === 'house') {
    if (isLyingDown) {
      return { type: 'bed', label: 'Bed Options', menuKind: 'bed' };
    }
    if (isSitting === 'sofa') {
      return { type: 'sofa', label: 'Sofa Options', menuKind: 'sofa' };
    }
    if (isSitting === 'chair') {
      return { type: 'chair', label: 'Stand Up' };
    }

    // Grand Staircase / Elevator core available on all 3 floors
    const distStairs = Math.hypot(
      playerX - HOUSE_STAIRS_POS.x,
      playerY - HOUSE_STAIRS_POS.y
    );
    if (
      distStairs < 86 ||
      (Math.abs(playerX - HOUSE_STAIRS_POS.x) < 110 && playerY >= 40 && playerY <= 220)
    ) {
      return { type: 'stairs', label: `Floor Lift (F${mansionFloor})`, menuKind: 'stairs' };
    }

    if (gfFloor === mansionFloor) {
      const distGf = Math.hypot(playerX - gfPos.x, playerY - gfPos.y);
      if (distGf < 82) {
        return { type: 'gf', label: `Talk to ${spouseName}` };
      }
    }

    if (mansionFloor === 1) {
      const distDoor = Math.hypot(playerX - HOUSE_DOOR_POS.x, playerY - HOUSE_DOOR_POS.y);
      if (distDoor < 82) {
        return { type: 'door_exit', label: 'Exit to City' };
      }
      const distIndoorCar = Math.hypot(
        playerX - HOUSE_GARAGE_CAR_POS.x,
        playerY - HOUSE_GARAGE_CAR_POS.y
      );
      if (distIndoorCar < 95) {
        return { type: 'garage', label: 'Garage', menuKind: 'garage' };
      }
      const distTv = Math.hypot(playerX - HOUSE_TV_POS.x, playerY - HOUSE_TV_POS.y);
      if (distTv < 82) {
        return { type: 'tv', label: 'Television', menuKind: 'tv' };
      }
      const distSofa = Math.hypot(
        playerX - HOUSE_SOFA_SIT_POS.x,
        playerY - HOUSE_SOFA_SIT_POS.y
      );
      const distSofaCenter = Math.hypot(playerX - 640, playerY - 537);
      if (distSofa < 78 || distSofaCenter < 110) {
        return { type: 'sofa', label: 'Sofa', menuKind: 'sofa' };
      }
      const distChair = Math.hypot(
        playerX - HOUSE_CHAIR_POS.x,
        playerY - HOUSE_CHAIR_POS.y
      );
      if (distChair < 64) {
        return { type: 'chair', label: 'Sit on Chair' };
      }
      const distKitchen = Math.hypot(
        playerX - HOUSE_KITCHEN_POS.x,
        playerY - HOUSE_KITCHEN_POS.y
      );
      if (distKitchen < 95) {
        return { type: 'kitchen', label: 'Kitchen', menuKind: 'kitchen' };
      }
      const distBath = Math.hypot(
        playerX - HOUSE_BATH_POS.x,
        playerY - HOUSE_BATH_POS.y
      );
      if (distBath < 125) {
        return { type: 'bathroom', label: 'Ground Bath', menuKind: 'bathroom' };
      }
      const distGuest1 = Math.hypot(
        playerX - HOUSE_GUEST_BED_POS.x,
        playerY - HOUSE_GUEST_BED_POS.y
      );
      if (distGuest1 < 125) {
        return { type: 'bed', label: 'Guest Room 1', targetId: 'guest', menuKind: 'bed' };
      }
      const distGuest2 = Math.hypot(
        playerX - HOUSE_GUEST2_BED_POS.x,
        playerY - HOUSE_GUEST2_BED_POS.y
      );
      if (distGuest2 < 125) {
        return { type: 'bed', label: 'Guest Room 2', targetId: 'guest2', menuKind: 'bed' };
      }
      for (const hw of houseWorkers) {
        if (Math.hypot(playerX - hw.x, playerY - hw.y) < 76) {
          return {
            type: 'worker',
            label: `${hw.name}`,
            targetId: hw.role === 'cook' ? 'worker_cook' : 'worker_housekeeper',
            menuKind: 'worker',
          };
        }
      }
    } else if (mansionFloor === 2) {
      const distBed = Math.hypot(
        playerX - HOUSE_BED_POS.x,
        playerY - HOUSE_BED_POS.y
      );
      if (distBed < 135) {
        return { type: 'bed', label: 'Master Bed', targetId: 'master', menuKind: 'bed' };
      }
      const distDress = Math.hypot(
        playerX - HOUSE_DRESSING_POS.x,
        playerY - HOUSE_DRESSING_POS.y
      );
      if (distDress < 82) {
        return { type: 'dressing', label: 'Wardrobe Outfit' };
      }
      const distF2Bath = Math.hypot(
        playerX - HOUSE_F2_BATH_POS.x,
        playerY - HOUSE_F2_BATH_POS.y
      );
      if (distF2Bath < 145) {
        return { type: 'bathroom', label: 'Suite Bath', menuKind: 'bathroom' };
      }
      const distBalcony = Math.hypot(
        playerX - HOUSE_BALCONY_POS.x,
        playerY - HOUSE_BALCONY_POS.y
      );
      if (distBalcony < 130) {
        return { type: 'balcony', label: 'Viewing Gallery', menuKind: 'balcony' };
      }
    } else if (mansionFloor === 3) {
      const distConsole = Math.hypot(
        playerX - HOUSE_CONSOLE_POS.x,
        playerY - HOUSE_CONSOLE_POS.y
      );
      if (distConsole < 78) {
        return { type: 'console', label: 'Gaming Console & TV', menuKind: 'console' };
      }
      const distGaming = Math.hypot(
        playerX - HOUSE_GAMING_POS.x,
        playerY - HOUSE_GAMING_POS.y
      );
      if (distGaming < 125) {
        return { type: 'gaming', label: 'RGB Gaming PC', menuKind: 'gaming' };
      }
      const distBalcony = Math.hypot(
        playerX - HOUSE_BALCONY_POS.x,
        playerY - HOUSE_BALCONY_POS.y
      );
      if (distBalcony < 130) {
        return { type: 'balcony', label: 'Sky Gallery', menuKind: 'balcony' };
      }
    }
    return { type: null, label: '' };
  }

  // City zone
  if (isSwimming) {
    return { type: 'pool', label: 'Pool Options', menuKind: 'pool' };
  }

  const distHome = Math.hypot(
    playerX - CITY_HOME_DOOR_POS.x,
    playerY - CITY_HOME_DOOR_POS.y
  );
  if (distHome < 54) {
    return { type: 'door_enter', label: 'Enter Mansion' };
  }

  const distPool = Math.hypot(playerX - CITY_POOL_POS.x, playerY - CITY_POOL_POS.y);
  if (distPool < 68) {
    return { type: 'pool', label: 'Swimming Pool', menuKind: 'pool' };
  }

  const distExtGarage = Math.hypot(
    playerX - CITY_EXT_GARAGE_POS.x,
    playerY - CITY_EXT_GARAGE_POS.y
  );
  if (distExtGarage < 56) {
    return {
      type: 'garage',
      label: garageDoorOpen ? 'Garage (Open)' : 'Mansion Garage',
      menuKind: 'garage',
    };
  }

  const distGate = Math.hypot(
    playerX - CITY_GARDEN_GATE_POS.x,
    playerY - CITY_GARDEN_GATE_POS.y
  );
  if (distGate < 54) {
    return {
      type: 'gate',
      label: gateOpen ? 'Gate (Open)' : 'Mansion Gate',
      menuKind: 'gate',
    };
  }

  // Anand Vihar Ticket Counter (must be checked before general station boarding!)
  if (
    Math.hypot(
      playerX - ANAND_VIHAR_TICKET_COUNTER_POS.x,
      playerY - ANAND_VIHAR_TICKET_COUNTER_POS.y
    ) < 52
  ) {
    return {
      type: 'ticket_counter',
      label: 'Anand Vihar टिकट काउंटर',
      menuKind: 'ticket_counter',
    };
  }

  // Train boarding near Express Train OR Anand Vihar Terminal / Saharsa Junction stations
  if (trainPos) {
    const distTrain = Math.hypot(playerX - trainPos.x, playerY - trainPos.y);
    if (distTrain < 110) {
      return { type: 'train', label: 'Express Train', menuKind: 'train' };
    }
  }
  for (const st of TRAIN_STATIONS) {
    if (Math.hypot(playerX - st.x, playerY - st.y) < 88) {
      return { type: 'train', label: st.name, menuKind: 'train' };
    }
  }

  // Village Interactive Physical Shops (Grocery, Vegetable, Cloth, Mobile, Tea Stall, Village Restaurant)
  for (const vShop of VILLAGE_SHOPS) {
    if (Math.hypot(playerX - vShop.x, playerY - vShop.y) < 56) {
      return {
        type: 'village_shop',
        label: vShop.name,
        targetId: vShop.id,
        menuKind: 'village_shop',
      };
    }
  }

  // Village Chaupal Festivals, Cricket Ground, Crop Farming
  if (
    Math.hypot(
      playerX - GAO_INTERACTION_SPOTS.festivalChaupal.x,
      playerY - GAO_INTERACTION_SPOTS.festivalChaupal.y
    ) < 64
  ) {
    return {
      type: 'chaupal_festival',
      label: 'गाँव चौपाल त्योहार',
      menuKind: 'chaupal_festival',
    };
  }
  if (
    Math.hypot(
      playerX - GAO_INTERACTION_SPOTS.cricketGround.x,
      playerY - GAO_INTERACTION_SPOTS.cricketGround.y
    ) < 74
  ) {
    return {
      type: 'cricket',
      label: 'गाँव क्रिकेट ग्राउंड',
      menuKind: 'cricket',
    };
  }
  if (
    Math.hypot(
      playerX - GAO_INTERACTION_SPOTS.farmingField.x,
      playerY - GAO_INTERACTION_SPOTS.farmingField.y
    ) < 68
  ) {
    return {
      type: 'farming',
      label: 'खेत-खलिहान (किसान कार्य)',
      menuKind: 'farming',
    };
  }
  if (
    Math.hypot(
      playerX - SHAADI_BARAT_POS.x,
      playerY - SHAADI_BARAT_POS.y
    ) < 76
  ) {
    return {
      type: 'shaadi_barat',
      label: 'शादी बारात, ढोल व पटाखे',
      menuKind: 'shaadi_barat',
    };
  }

  let nearestEnt: (typeof CITY_BUILDING_ENTRANCES)[number] | null = null;
  let nearestEntDist = 64;
  for (const ent of CITY_BUILDING_ENTRANCES) {
    const distEnt = Math.hypot(playerX - ent.cityX, playerY - ent.cityY);
    if (distEnt < nearestEntDist) {
      nearestEntDist = distEnt;
      nearestEnt = ent;
    }
  }
  if (nearestEnt) {
    return {
      type: 'building_enter',
      label: `Enter ${nearestEnt.name}`,
      targetId: nearestEnt.id,
    };
  }

  for (const npc of npcs) {
    const distNpc = Math.hypot(playerX - npc.x, playerY - npc.y);
    if (distNpc < 70) {
      return { type: 'npc', label: `Talk ${npc.name}`, targetId: npc.id };
    }
  }

  for (const car of cars) {
    const distCar = Math.hypot(playerX - car.x, playerY - car.y);
    if (distCar < 76) {
      return { type: 'car', label: `Drive ${car.name}`, targetId: car.instanceId };
    }
  }

  for (const sNpc of streetNpcs) {
    const distSn = Math.hypot(playerX - sNpc.x, playerY - sNpc.y);
    if (distSn < 56) {
      return { type: 'shaadi_npc', label: `Talk ${sNpc.name}`, targetId: 'street_hindi' };
    }
  }

  return { type: null, label: '' };
}

export function unlockOrEquipOutfit(
  save: PersistedGameSave,
  outfitId: string
): { save: PersistedGameSave; status: 'equipped' | 'unlocked' | 'insufficient_coins' } {
  const outfit = OUTFITS.find((o) => o.id === outfitId);
  if (!outfit) return { save, status: 'insufficient_coins' };

  if (save.unlockedOutfitIds.includes(outfitId)) {
    return {
      save: { ...save, selectedOutfitId: outfitId },
      status: 'equipped',
    };
  }

  if (save.coins < outfit.price) {
    return { save, status: 'insufficient_coins' };
  }

  return {
    save: {
      ...save,
      coins: save.coins - outfit.price,
      unlockedOutfitIds: [...save.unlockedOutfitIds, outfitId],
      selectedOutfitId: outfitId,
    },
    status: 'unlocked',
  };
}

export function orderCarFromCatalog(
  save: PersistedGameSave,
  catalogId: string
): {
  save: PersistedGameSave;
  car: CarCatalogItem | null;
  status: 'ordered' | 'insufficient_coins';
} {
  const car = CAR_CATALOG.find((c) => c.id === catalogId);
  if (!car) return { save, car: null, status: 'insufficient_coins' };

  const alreadyOwned = save.ownedCarIds.includes(catalogId);
  if (!alreadyOwned && save.coins < car.price) {
    return { save, car: null, status: 'insufficient_coins' };
  }

  const nextCoins = alreadyOwned ? save.coins : save.coins - car.price;
  const nextOwned = alreadyOwned
    ? save.ownedCarIds
    : [...save.ownedCarIds, catalogId];

  return {
    save: {
      ...save,
      coins: nextCoins,
      ownedCarIds: nextOwned,
    },
    car,
    status: 'ordered',
  };
}

export function stepCarPhysics(
  car: SpawnedCar,
  throttle: number, // -1..1
  steer: number, // -1..1
  dt: number,
  bounds: { w: number; h: number },
  obstacles: Rect[]
): SpawnedCar {
  const safeDt = clampDt(dt);
  const accel = 420;
  const friction = 2.6;

  let nextSpeed = car.speed + throttle * accel * safeDt;
  if (throttle === 0) {
    nextSpeed *= Math.max(0, 1 - friction * safeDt);
    if (Math.abs(nextSpeed) < 4) nextSpeed = 0;
  }
  nextSpeed = Math.max(-car.maxSpeed * 0.45, Math.min(car.maxSpeed, nextSpeed));

  const turnRate = 2.9 * (Math.abs(nextSpeed) > 12 ? 1 : 0.25);
  const directionSign = nextSpeed >= 0 ? 1 : -1;
  const nextAngle = car.angle + steer * turnRate * directionSign * safeDt;

  const vx = Math.cos(nextAngle) * nextSpeed;
  const vy = Math.sin(nextAngle) * nextSpeed;

  const moved = movePlayerWithObstacles(
    car.x,
    car.y,
    vx,
    vy,
    safeDt,
    26,
    bounds,
    obstacles
  );

  return {
    ...car,
    x: moved.x,
    y: moved.y,
    angle: nextAngle,
    speed: nextSpeed,
  };
}

export function cycleCameraMode(current: CameraViewMode): CameraViewMode {
  if (current === 'third_person') return 'first_person';
  if (current === 'first_person') return 'second_person';
  return 'third_person';
}

export function getCameraModeLabel(mode: CameraViewMode): string {
  if (mode === 'first_person') return '1st Person';
  if (mode === 'second_person') return '2nd Person';
  return '3rd Person';
}

export function clampTouchSensitivity(value: number): number {
  if (!Number.isFinite(value)) return 1.2;
  return Math.max(0.4, Math.min(2.5, Math.round(value * 10) / 10));
}

export function normalizeJoystickVector(
  dx: number,
  dy: number,
  maxRadius: number,
  deadzone = 0.12
): { x: number; y: number; magnitude: number } {
  if (maxRadius <= 0 || !Number.isFinite(dx) || !Number.isFinite(dy)) {
    return { x: 0, y: 0, magnitude: 0 };
  }
  const dist = Math.hypot(dx, dy);
  if (dist === 0) return { x: 0, y: 0, magnitude: 0 };
  const clampedDist = Math.min(dist, maxRadius);
  const normMag = clampedDist / maxRadius;
  if (normMag < deadzone) {
    return { x: 0, y: 0, magnitude: 0 };
  }
  const rescaledMag = (normMag - deadzone) / (1 - deadzone);
  const ux = dx / dist;
  const uy = dy / dist;
  return {
    x: ux * rescaledMag,
    y: uy * rescaledMag,
    magnitude: rescaledMag,
  };
}

export type ControlSchemeMode = 'auto' | 'android' | 'keyboard_mouse' | 'gamepad';

export interface GamepadSnapshot {
  connected: boolean;
  id: string;
  moveX: number;
  moveY: number;
  lookX: number;
  lookY: number;
  sprintHeld: boolean;
  jumpJustPressed: boolean;
  crouchJustPressed: boolean;
  useJustPressed: boolean;
  attackJustPressed: boolean;
  waveJustPressed: boolean;
  cameraJustPressed: boolean;
  phoneJustPressed: boolean;
  pauseJustPressed: boolean;
}

export function clampCameraZoomFactor(value: number): number {
  if (!Number.isFinite(value)) return 1.0;
  return Math.max(0.65, Math.min(1.55, Math.round(value * 100) / 100));
}

export function applyStickDeadzone(value: number, deadzone = 0.16): number {
  if (!Number.isFinite(value)) return 0;
  const clamped = Math.max(-1, Math.min(1, value));
  const absVal = Math.abs(clamped);
  if (absVal < deadzone) return 0;
  const scaled = (absVal - deadzone) / (1 - deadzone);
  return clamped < 0 ? -scaled : scaled;
}

export function parseGamepadInput(
  pad: {
    id?: string;
    axes: readonly number[];
    buttons: readonly { pressed: boolean; value?: number }[];
  } | null,
  prevButtons: readonly boolean[],
  deadzone = 0.16
): { snapshot: GamepadSnapshot; pressedFlags: boolean[] } {
  if (!pad) {
    return {
      snapshot: {
        connected: false,
        id: '',
        moveX: 0,
        moveY: 0,
        lookX: 0,
        lookY: 0,
        sprintHeld: false,
        jumpJustPressed: false,
        crouchJustPressed: false,
        useJustPressed: false,
        attackJustPressed: false,
        waveJustPressed: false,
        cameraJustPressed: false,
        phoneJustPressed: false,
        pauseJustPressed: false,
      },
      pressedFlags: [],
    };
  }

  const pressedFlags = pad.buttons.map((b) => Boolean(b?.pressed || (b?.value ?? 0) > 0.5));
  const justPressed = (idx: number) =>
    Boolean(pressedFlags[idx] && !prevButtons[idx]);

  const dpadX = (pressedFlags[15] ? 1 : 0) - (pressedFlags[14] ? 1 : 0);
  const dpadY = (pressedFlags[13] ? 1 : 0) - (pressedFlags[12] ? 1 : 0);
  const stickX = applyStickDeadzone(pad.axes[0] ?? 0, deadzone);
  const stickY = applyStickDeadzone(pad.axes[1] ?? 0, deadzone);

  return {
    snapshot: {
      connected: true,
      id: pad.id || 'Controller',
      moveX: Math.abs(stickX) > 0.05 ? stickX : dpadX,
      moveY: Math.abs(stickY) > 0.05 ? stickY : dpadY,
      lookX: applyStickDeadzone(pad.axes[2] ?? 0, deadzone),
      lookY: applyStickDeadzone(pad.axes[3] ?? 0, deadzone),
      sprintHeld: Boolean(pressedFlags[4] || pressedFlags[10] || pressedFlags[6]),
      jumpJustPressed: justPressed(0),
      crouchJustPressed: justPressed(1),
      useJustPressed: justPressed(2),
      attackJustPressed: justPressed(3) || justPressed(7),
      waveJustPressed: justPressed(11),
      cameraJustPressed: justPressed(5),
      phoneJustPressed: justPressed(8),
      pauseJustPressed: justPressed(9),
    },
    pressedFlags,
  };
}


export function stepCarPhysicsWithAccident(
  car: SpawnedCar,
  throttle: number,
  steer: number,
  dt: number,
  bounds: { w: number; h: number },
  obstacles: Rect[],
  otherObjects: { x: number; y: number; radius: number }[] = []
): { car: SpawnedCar; crashed: boolean; impactSpeed: number } {
  const safeDt = clampDt(dt);
  const preSpeed = Math.abs(car.speed);
  const stepped = stepCarPhysics(car, throttle, steer, safeDt, bounds, obstacles);

  // Check if building/wall collision drastically halted the moving car
  const expectedDist = Math.abs(stepped.speed) * safeDt;
  const actualDist = Math.hypot(stepped.x - car.x, stepped.y - car.y);
  let crashed = false;
  let impactSpeed = 0;

  if (preSpeed > 135 && expectedDist > 1 && actualDist < expectedDist * 0.35) {
    crashed = true;
    impactSpeed = preSpeed;
    stepped.speed = -car.speed * 0.4;
  }

  // Check collisions against other parked/traffic vehicles or props
  for (const obj of otherObjects) {
    const dx = stepped.x - obj.x;
    const dy = stepped.y - obj.y;
    const dist = Math.hypot(dx, dy);
    const minDist = 26 + obj.radius;
    if (dist < minDist) {
      const nx = dist > 0.01 ? dx / dist : 1;
      const ny = dist > 0.01 ? dy / dist : 0;
      stepped.x = obj.x + nx * (minDist + 2);
      stepped.y = obj.y + ny * (minDist + 2);
      if (preSpeed > 110) {
        crashed = true;
        impactSpeed = Math.max(impactSpeed, preSpeed);
        stepped.speed = -car.speed * 0.42;
      } else {
        stepped.speed *= 0.4;
      }
    }
  }

  return { car: stepped, crashed, impactSpeed };
}

export function proposeAndMarryNpc(
  partner: PartnerState,
  npc: CityNpc
): PartnerState {
  const alreadyMarried = partner.marriedPartnerNames.includes(npc.name);
  return {
    ...partner,
    spouseName: npc.name,
    spouseJacketColor: '#F43F5E',
    spousePantsColor: npc.pantsColor,
    marriedPartnerNames: alreadyMarried
      ? partner.marriedPartnerNames
      : [...partner.marriedPartnerNames, npc.name],
  };
}

export function resolveCharacterClipState(params: {
  speed: number;
  isJumping?: boolean;
  isSitting?: boolean;
  oneShotClip?: CharacterClipName | null;
}): CharacterClipName {
  const { speed, isJumping = false, isSitting = false, oneShotClip = null } = params;
  if (isJumping) return 'Jump';
  if (oneShotClip) return oneShotClip;
  if (isSitting) return 'SitIdle';
  if (speed > 245) return 'Run';
  if (speed > 12) return 'Walk';
  return 'Idle';
}

export function computeJumpHeight(
  elapsed: number,
  duration = 0.68,
  peakHeight = 1.05
): number {
  if (!Number.isFinite(elapsed) || elapsed <= 0 || elapsed >= duration) {
    return 0;
  }
  const t = elapsed / duration;
  return Math.max(0, 4 * peakHeight * t * (1 - t));
}

export const CAR_PACK_MODELS: Record<string, string> = {
  'car-lamborghini': '/models/cars/car_lambo.glb',
  'car-bmw': '/models/cars/car_bmw.glb',
  'car-mercedes': '/models/cars/car_merc.glb',
  'car-tata': '/models/cars/car_tata.glb',
  'car-obsidian-gtr': '/models/cars/car_gtr.glb',
  'car-traffic-1': '/models/cars/car_traffic_1.glb',
  'car-traffic-2': '/models/cars/car_traffic_2.glb',
  'car-traffic-3': '/models/cars/car_traffic_3.glb',
};

export function resolveCarModelUrl(catalogId: string): string | null {
  return CAR_PACK_MODELS[catalogId] ?? null;
}

export interface CityPackPlacement {
  id: string;
  modelUrl: string;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  scale: [number, number, number];
}

export const CITY_HORIZONTAL_ROADS = [400, 850, 1350, 1900];
export const CITY_VERTICAL_ROADS = [465, 950, 1520, 2150, 2780];
export const CITY_AIRPORT_RUNWAY = { x: 2240, y: 1520, w: 660, h: 200 };
export const CITY_PLAYGROUND_POS = { x: 760, y: 615 };

export const CITY_PACK_PLACEMENTS: CityPackPlacement[] = [
  // Real 3D Garage Hub replacing generic garage box (260*0.08=20.8, 610*0.08=48.8)
  {
    id: 'pack-garage-hub',
    modelUrl: '/models/city/city_garage.glb',
    x: 20.8,
    y: 0,
    z: 48.8,
    rotationY: 0,
    scale: [1.08, 1.38, 0.92],
  },
  // Real 3D Skyscraper rising at Star Tower block (1190*0.08=95.2, 610*0.08=48.8)
  {
    id: 'pack-star-tower',
    modelUrl: '/models/city/city_tower.glb',
    x: 95.2,
    y: 0,
    z: 48.8,
    rotationY: Math.PI / 2,
    scale: [1.35, 1.05, 1.25],
  },
  // North Horizon City Pack Blocks behind Mansion & Club (north of z=0)
  {
    id: 'pack-north-block-2',
    modelUrl: '/models/city/city_block_2.glb',
    x: 42.0,
    y: 0,
    z: -14.0,
    rotationY: 0,
    scale: [0.95, 1.25, 0.95],
  },
  {
    id: 'pack-north-block-3',
    modelUrl: '/models/city/city_block_3.glb',
    x: 112.0,
    y: 0,
    z: -14.5,
    rotationY: 0,
    scale: [1.05, 1.3, 0.95],
  },
  {
    id: 'pack-north-tower',
    modelUrl: '/models/city/city_tower.glb',
    x: 175.0,
    y: 0,
    z: -14.0,
    rotationY: 0,
    scale: [1.25, 1.15, 1.0],
  },
  // West Perimeter City Pack Block lining West Avenue (outside x=0)
  {
    id: 'pack-west-block-1',
    modelUrl: '/models/city/city_block_1.glb',
    x: -26.0,
    y: 0,
    z: 68.0,
    rotationY: 0,
    scale: [0.72, 1.35, 0.85],
  },
  // South Horizon City Pack Blocks (south of z=192)
  {
    id: 'pack-south-block-2',
    modelUrl: '/models/city/city_block_2.glb',
    x: 96.0,
    y: 0,
    z: 205.0,
    rotationY: Math.PI,
    scale: [1.15, 1.25, 0.95],
  },
  {
    id: 'pack-south-tower',
    modelUrl: '/models/city/city_tower.glb',
    x: 34.0,
    y: 0,
    z: 206.0,
    rotationY: Math.PI / 4,
    scale: [1.2, 1.1, 1.0],
  },
  // Sweeping Elevated Highway Interchange along Coastal East Corridor (past x=256)
  {
    id: 'pack-highway-interchange',
    modelUrl: '/models/city/city_interchange.glb',
    x: 278.0,
    y: 0.3,
    z: 96.0,
    rotationY: -Math.PI / 2,
    scale: [0.72, 1.48, 0.85],
  },
];

// ================= INTERACTION MENU OPTIONS & ENVIRONMENT HELPERS =================
export function getInteractionMenuOptions(
  kind: InteractiveObjectKind,
  state: {
    isSitting?: boolean;
    isLyingDown?: boolean;
    isSwimming?: boolean;
    tvOn?: boolean;
    tvChannel?: number;
    gateOpen?: boolean;
    garageDoorOpen?: boolean;
    drivingCarId?: string | null;
    mansionFloor?: MansionFloor;
    isGaming?: boolean;
    isRidingTrain?: boolean;
  } = {}
): InteractionMenuOption[] {
  const {
    isSitting = false,
    isLyingDown = false,
    isSwimming = false,
    tvOn = true,
    gateOpen = false,
    garageDoorOpen = false,
    drivingCarId = null,
    mansionFloor = 1,
    isGaming = false,
    isRidingTrain = false,
  } = state;

  switch (kind) {
    case 'sofa':
      return [
        { id: 'sit', label: 'सोफे पर बैठें', icon: 'sit', active: isSitting },
        { id: 'relax', label: 'आराम करें', icon: 'relax' },
        { id: 'stand_up', label: 'खड़े हों', icon: 'stand' },
      ];
    case 'bed':
      return [
        { id: 'sleep', label: 'सो जाएं', icon: 'sleep' },
        { id: 'lie_down', label: 'लेट जाएं', icon: 'lie', active: isLyingDown },
        { id: 'wake_up', label: 'उठें', icon: 'wake' },
      ];
    case 'tv':
      return [
        { id: 'tv_on', label: 'टीवी चालू करें', icon: 'power', active: tvOn },
        { id: 'tv_off', label: 'टीवी बंद करें', icon: 'power', active: !tvOn },
        { id: 'tv_channel', label: 'चैनल बदलें', icon: 'channel' },
        { id: 'tv_watch', label: 'टीवी देखें', icon: 'tv' },
      ];
    case 'bathroom':
      return [
        { id: 'use_toilet', label: 'टॉयलेट उपयोग करें', icon: 'toilet' },
        { id: 'take_shower', label: 'शॉवर से नहाएं', icon: 'shower' },
        { id: 'use_sink', label: 'सिंक उपयोग करें', icon: 'sink' },
        { id: 'wash_hands', label: 'हाथ धोएं', icon: 'hands' },
        { id: 'exit_bath', label: 'बाहर निकलें', icon: 'exit' },
      ];
    case 'kitchen':
      return [
        { id: 'cook_food', label: 'खाना बनाएं', icon: 'cook' },
        { id: 'eat_food', label: 'खाना खाएं', icon: 'eat' },
        { id: 'drink_water', label: 'पानी पिएं', icon: 'drink' },
      ];
    case 'garage':
      return [
        { id: 'enter_vehicle', label: 'गाड़ी में बैठें', icon: 'car', active: Boolean(drivingCarId) },
        { id: 'exit_vehicle', label: 'गाड़ी से उतरें', icon: 'exit' },
        { id: 'open_garage', label: 'गैराज खोलें', icon: 'garage', active: garageDoorOpen },
        { id: 'close_garage', label: 'गैराज बंद करें', icon: 'garage', active: !garageDoorOpen },
      ];
    case 'gate':
      return [
        { id: 'open_gate', label: 'गेट खोलें', icon: 'gate', active: gateOpen },
        { id: 'close_gate', label: 'गेट बंद करें', icon: 'gate', active: !gateOpen },
      ];
    case 'pool':
      return [
        { id: 'swim', label: 'तैरें (स्विमिंग)', icon: 'swim', active: isSwimming },
        { id: 'get_out', label: 'बाहर निकलें', icon: 'exit', active: !isSwimming },
      ];
    case 'stairs':
      return [
        { id: 'floor_1', label: 'पहली मंज़िल · हॉल और गेस्ट', icon: 'stairs', active: mansionFloor === 1 },
        { id: 'floor_2', label: 'दूसरी मंज़िल · बेडरूम और बालकनी', icon: 'stairs', active: mansionFloor === 2 },
        { id: 'floor_3', label: 'तीसरी मंज़िल · RGB गेमिंग रूम', icon: 'gaming', active: mansionFloor === 3 },
      ];
    case 'gaming':
      return [
        { id: 'launch_pc_minigame', label: 'असली मिनी-गेम खेलें (Racer / Shooter)', icon: 'gaming' },
        { id: 'play_pc', label: 'अल्ट्रा RGB PC पर बैठें', icon: 'gaming', active: isGaming },
        { id: 'pet_capy', label: 'कैपीबारा को प्यार करें', icon: 'relax' },
        { id: 'stand_gaming', label: 'खड़े हों', icon: 'stand', active: !isGaming },
      ];
    case 'balcony':
      return [
        { id: 'look_gallery', label: 'बालकनी से शहर देखें', icon: 'balcony' },
        { id: 'relax_rv', label: 'टेरेस RV के पास आराम करें', icon: 'relax' },
      ];
    case 'train':
      return [
        { id: 'board_train', label: 'एक्सप्रेस ट्रेन में बैठें', icon: 'train', active: isRidingTrain },
        { id: 'exit_train', label: 'अगले स्टेशन पर उतरें', icon: 'exit', active: !isRidingTrain },
      ];
    case 'shaadi_feast':
      return [
        { id: 'sit_feast_table', label: 'टेबल पर बैठकर दावत खाएं', icon: 'sit', active: isSitting },
        { id: 'eat_golgappe', label: 'गोलगप्पे + चाऊमीन + बर्गर (Golgappe)', icon: 'eat' },
        { id: 'eat_biryani_korma', label: 'चिकन बिरयानी + कोरमा (Chicken Biryani)', icon: 'eat' },
        { id: 'eat_pulav_paneer', label: 'पुलाव + पाव भाजी + मटर पनीर (Matar Paneer)', icon: 'eat' },
        { id: 'stand_feast_table', label: 'खड़े हों', icon: 'stand', active: !isSitting },
      ];
    case 'console':
      return [
        { id: 'launch_console_minigame', label: 'कंसोल पर मिनी-गेम खेलें (Racer / Shooter)', icon: 'gaming' },
        { id: 'play_console', label: 'कंसोल और कंट्रोलर से बैठें', icon: 'gaming', active: isGaming },
        { id: 'stand_gaming', label: 'कंट्रोलर रखकर खड़े हों', icon: 'stand', active: !isGaming },
      ];
    case 'ticket_counter':
      return [
        { id: 'open_ticket_counter', label: 'सहरसा जंक्शन का टिकट लें (लाइन)', icon: 'ticket' },
        { id: 'board_train', label: 'आनंद विहार ट्रेन में बैठें', icon: 'train', active: isRidingTrain },
      ];
    case 'village_shop':
      return [
        { id: 'open_shop_counter', label: 'दुकानदार से सामान खरीदें', icon: 'shopping' },
      ];
    case 'shaadi_dj':
      return [
        { id: 'dance_shaadi', label: 'DJ डांस फ्लोर पर नाचें', icon: 'music' },
        { id: 'dance_stage_solo', label: 'शादी स्टेज पर डांस परफ़ॉर्मेंस दें', icon: 'sparkles' },
        { id: 'play_dj_track', label: 'DJ बारात बीट और ढोल बजाएं', icon: 'music' },
        { id: 'talk_dj', label: 'DJ शाहरुख से बात करें', icon: 'sparkles' },
      ];
    case 'shaadi_photo':
      return [
        { id: 'stage_photoshoot', label: 'दुल्हा-दुल्हन के साथ स्टेज फ़ोटोशूट करें', icon: 'camera' },
        { id: 'click_shaadi_photo', label: 'शादी की फ़ोटो खिंचवाएं', icon: 'camera' },
      ];
    case 'shaadi_barat':
      return [
        { id: 'start_barat', label: 'बारात स्वागत और ढोल जश्न मनाएं', icon: 'sparkles' },
        { id: 'fire_crackers', label: 'शादी के पटाखे और आतिशबाज़ी चलाएं', icon: 'sparkles' },
        { id: 'dance_barat', label: 'बारात में भांगड़ा / डीजे डांस करें', icon: 'music' },
      ];
    case 'chaupal_festival':
      return [
        { id: 'fest_holi', label: 'होली खेलें (रंग और गुलाल)', icon: 'sparkles' },
        { id: 'fest_diwali', label: 'दिवाली मनाएं (दीये और पटाखे)', icon: 'sparkles' },
        { id: 'fest_chhath', label: 'छठ पूजा अर्घ्य दें', icon: 'sparkles' },
        { id: 'fest_eid', label: 'ईद मिलन व सेवइयाँ', icon: 'sparkles' },
      ];
    case 'cricket':
      return [
        { id: 'play_cricket', label: 'गाँव पिच पर क्रिकेट खेलें', icon: 'cricket' },
      ];
    case 'farming':
      return [
        { id: 'farm_irrigate', label: 'खेत में सिंचाई और बुवाई करें', icon: 'farm' },
      ];
    case 'worker':
      return [
        { id: 'talk_worker', label: 'स्टाफ़ से हिंदी में बात करें', icon: 'sit' },
      ];
  }
}

export interface DayNightAtmosphere {
  phase: 'dawn' | 'day' | 'sunset' | 'night';
  isNightLightsOn: boolean;
  skyTopHex: string;
  skyHorizonHex: string;
  fogHex: string;
  sunIntensity: number;
  ambientIntensity: number;
  sunColorHex: string;
  sunAngleRad: number;
}

export function computeDayNightAtmosphere(
  hour24: number,
  isRaining = false
): DayNightAtmosphere {
  const h = ((hour24 % 24) + 24) % 24;
  let phase: DayNightAtmosphere['phase'] = 'day';
  let skyTopHex = '#1d4ed8';
  let skyHorizonHex = '#7dd3fc';
  let fogHex = '#93c5fd';
  let sunIntensity = 1.65;
  let ambientIntensity = 1.05;
  let sunColorHex = '#fffbeb';

  if (h >= 5 && h < 8) {
    phase = 'dawn';
    skyTopHex = '#312e81';
    skyHorizonHex = '#fb923c';
    fogHex = '#fdba74';
    sunIntensity = 1.25;
    ambientIntensity = 0.85;
    sunColorHex = '#fed7aa';
  } else if (h >= 8 && h < 17) {
    phase = 'day';
    skyTopHex = '#0284c7';
    skyHorizonHex = '#bae6fd';
    fogHex = '#bae6fd';
    sunIntensity = 1.85;
    ambientIntensity = 1.15;
    sunColorHex = '#fffbeb';
  } else if (h >= 17 && h < 20) {
    phase = 'sunset';
    skyTopHex = '#4c1d95';
    skyHorizonHex = '#f97316';
    fogHex = '#fb7185';
    sunIntensity = 1.35;
    ambientIntensity = 0.85;
    sunColorHex = '#fb923c';
  } else {
    phase = 'night';
    skyTopHex = '#050814';
    skyHorizonHex = '#171f36';
    fogHex = '#0c1222';
    sunIntensity = 0.55;
    ambientIntensity = 0.72;
    sunColorHex = '#93c5fd';
  }

  if (isRaining) {
    skyTopHex = phase === 'night' ? '#070b14' : '#334155';
    skyHorizonHex = phase === 'night' ? '#1e293b' : '#64748b';
    fogHex = phase === 'night' ? '#0f172a' : '#475569';
    sunIntensity *= 0.65;
    ambientIntensity *= 0.85;
  }

  const sunAngleRad = ((h - 6) / 12) * Math.PI;
  const isNightLightsOn = phase === 'night' || phase === 'sunset' || isRaining;

  return {
    phase,
    isNightLightsOn,
    skyTopHex,
    skyHorizonHex,
    fogHex,
    sunIntensity,
    ambientIntensity,
    sunColorHex,
    sunAngleRad,
  };
}

export interface GraphicsProfileSettings {
  pixelRatioMax: number;
  shadowsEnabled: boolean;
  shadowMapSize: number;
  rainParticleCount: number;
  fogFar: number;
  cloudCount: number;
}

export function getGraphicsSettings(
  quality: GraphicsQuality,
  isSoftwareGl = false
): GraphicsProfileSettings {
  if (quality === 'low' || isSoftwareGl) {
    return {
      pixelRatioMax: 1.0,
      shadowsEnabled: false,
      shadowMapSize: 512,
      rainParticleCount: isSoftwareGl ? 180 : 320,
      fogFar: 240,
      cloudCount: 8,
    };
  }
  if (quality === 'medium') {
    return {
      pixelRatioMax: 1.5,
      shadowsEnabled: true,
      shadowMapSize: 1024,
      rainParticleCount: 650,
      fogFar: 320,
      cloudCount: 14,
    };
  }
  return {
    pixelRatioMax: 2.0,
    shadowsEnabled: true,
    shadowMapSize: 2048,
    rainParticleCount: 1100,
    fogFar: 420,
    cloudCount: 20,
  };
}

// ================= AUTONOMOUS WIFE ROAMING AI =================
export interface WifeAiState {
  x: number;
  y: number;
  angle: number;
  speed: number;
  waypointIndex: number;
  pauseTimer: number;
}

export const WIFE_PATROL_WAYPOINTS: { x: number; y: number }[] = [
  { x: 760, y: 580 }, // Grand Living Salon
  { x: 430, y: 210 }, // Dining & Kitchen Archway
  { x: 640, y: 205 }, // Grand Staircase Landing
  { x: 840, y: 610 }, // East Guest Wing Corridor
  { x: 440, y: 680 }, // South Foyer Walkway
  { x: 820, y: 240 }, // Garage Corridor
];

export function createInitialWifeAiState(): WifeAiState {
  return {
    x: HOUSE_GF_POS.x,
    y: HOUSE_GF_POS.y,
    angle: Math.PI,
    speed: 0,
    waypointIndex: 1,
    pauseTimer: 0.4,
  };
}

export function stepWifeMovement(
  state: WifeAiState,
  dt: number,
  options: {
    isBusy?: boolean;
    playerX?: number;
    playerY?: number;
    circleBlockers?: { x: number; y: number; radius: number }[];
  } = {}
): WifeAiState {
  const safeDt = clampDt(dt);
  if (options.isBusy) {
    const faceAngle =
      options.playerX !== undefined && options.playerY !== undefined
        ? Math.atan2(options.playerY - state.y, options.playerX - state.x)
        : state.angle;
    return { ...state, speed: 0, angle: faceAngle };
  }

  if (state.pauseTimer > 0) {
    return {
      ...state,
      speed: 0,
      pauseTimer: Math.max(0, state.pauseTimer - safeDt),
    };
  }

  const target = WIFE_PATROL_WAYPOINTS[state.waypointIndex % WIFE_PATROL_WAYPOINTS.length];
  const dx = target.x - state.x;
  const dy = target.y - state.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 10) {
    return {
      ...state,
      x: target.x,
      y: target.y,
      speed: 0,
      waypointIndex: (state.waypointIndex + 1) % WIFE_PATROL_WAYPOINTS.length,
      pauseTimer: 2.0,
    };
  }

  const moveSpeed = 76;
  const stepDist = Math.min(dist, moveSpeed * safeDt);
  const nx = state.x + (dx / dist) * stepDist;
  const ny = state.y + (dy / dist) * stepDist;
  const resolved = movePlayerWithObstacles(
    state.x,
    state.y,
    (nx - state.x) / Math.max(0.001, safeDt),
    (ny - state.y) / Math.max(0.001, safeDt),
    safeDt,
    14,
    HOUSE_BOUNDS,
    HOUSE_OBSTACLES,
    options.circleBlockers ?? []
  );

  return {
    ...state,
    x: resolved.x,
    y: resolved.y,
    angle: Math.atan2(dy, dx),
    speed: moveSpeed,
  };
}

// ================= SOLID 2-CIRCLE VEHICLE-TO-VEHICLE COLLISION PHYSICS =================
export interface VehicleBody {
  id: string;
  x: number;
  y: number;
  angle: number;
  speed: number;
  mass?: number;
}

export interface VehicleCollisionEvent {
  idA: string;
  idB: string;
  impactSpeed: number;
  contactX: number;
  contactY: number;
}

const VEHICLE_HULL_OFFSET = 17;
const VEHICLE_HULL_RADIUS = 16;

export function resolveVehiclePairCollision<T extends VehicleBody>(
  a: T,
  b: T
): { a: T; b: T; event: VehicleCollisionEvent | null } {
  const ca = Math.cos(a.angle);
  const sa = Math.sin(a.angle);
  const cb = Math.cos(b.angle);
  const sb = Math.sin(b.angle);

  if (Math.hypot(a.x - b.x, a.y - b.y) > 74) {
    return { a, b, event: null };
  }

  const hullsA: [number, number][] = [
    [a.x + ca * VEHICLE_HULL_OFFSET, a.y + sa * VEHICLE_HULL_OFFSET],
    [a.x - ca * VEHICLE_HULL_OFFSET, a.y - sa * VEHICLE_HULL_OFFSET],
  ];
  const hullsB: [number, number][] = [
    [b.x + cb * VEHICLE_HULL_OFFSET, b.y + sb * VEHICLE_HULL_OFFSET],
    [b.x - cb * VEHICLE_HULL_OFFSET, b.y - sb * VEHICLE_HULL_OFFSET],
  ];

  let maxPen = 0;
  let contactX = (a.x + b.x) * 0.5;
  let contactY = (a.y + b.y) * 0.5;
  const minSum = VEHICLE_HULL_RADIUS * 2;

  for (const [ax, ay] of hullsA) {
    for (const [bx, by] of hullsB) {
      const dx = ax - bx;
      const dy = ay - by;
      const d = Math.hypot(dx, dy);
      if (d < minSum) {
        const pen = minSum - d;
        if (pen > maxPen) {
          maxPen = pen;
          contactX = (ax + bx) * 0.5;
          contactY = (ay + by) * 0.5;
        }
      }
    }
  }

  if (maxPen <= 0) {
    return { a, b, event: null };
  }

  const cdx = a.x - b.x;
  const cdy = a.y - b.y;
  const cDist = Math.hypot(cdx, cdy);
  const sepNx = cDist > 0.01 ? cdx / cDist : -ca;
  const sepNy = cDist > 0.01 ? cdy / cDist : -sa;
  const sepDist = (maxPen + 1.0) * 0.54;

  const vAx = ca * a.speed;
  const vAy = sa * a.speed;
  const vBx = cb * b.speed;
  const vBy = sb * b.speed;
  const relSpeed = Math.hypot(vAx - vBx, vAy - vBy);

  const nextA: T = {
    ...a,
    x: a.x + sepNx * sepDist,
    y: a.y + sepNy * sepDist,
    speed: Math.abs(a.speed) > 95 ? -a.speed * 0.28 : 0,
  };
  const nextB: T = {
    ...b,
    x: b.x - sepNx * sepDist,
    y: b.y - sepNy * sepDist,
    speed: Math.abs(b.speed) > 95 ? -b.speed * 0.28 : 0,
  };

  return {
    a: nextA,
    b: nextB,
    event: {
      idA: a.id,
      idB: b.id,
      impactSpeed: relSpeed,
      contactX,
      contactY,
    },
  };
}

export function isTrafficLaneBlocked(
  car: VehicleBody,
  otherCars: VehicleBody[],
  pedestrians: { x: number; y: number }[] = [],
  lookaheadDist = 72
): boolean {
  const fx = Math.cos(car.angle);
  const fy = Math.sin(car.angle);

  for (const other of otherCars) {
    if (other.id === car.id) continue;
    const dx = other.x - car.x;
    const dy = other.y - car.y;
    const forwardProj = dx * fx + dy * fy;
    const lateralDist = Math.abs(-dx * fy + dy * fx);
    if (forwardProj > 18 && forwardProj < lookaheadDist && lateralDist < 34) {
      return true;
    }
  }

  for (const ped of pedestrians) {
    const dx = ped.x - car.x;
    const dy = ped.y - car.y;
    const forwardProj = dx * fx + dy * fy;
    const lateralDist = Math.abs(-dx * fy + dy * fx);
    if (forwardProj > 14 && forwardProj < 56 && lateralDist < 26) {
      return true;
    }
  }

  return false;
}

// ================= WEAPONS, POLICE, WANTED LEVEL & AMBULANCE RESCUE =================
export interface WeaponSpec {
  id: WeaponId;
  label: string;
  damage: number;
  cooldownSec: number;
  range: number;
}

export const WEAPONS_CATALOG: Record<WeaponId, WeaponSpec> = {
  fists: { id: 'fists', label: 'Fists', damage: 25, cooldownSec: 0.42, range: 52 },
  pistol: { id: 'pistol', label: '9mm Pistol', damage: 45, cooldownSec: 0.34, range: 360 },
  rifle: { id: 'rifle', label: 'Carbine Rifle', damage: 60, cooldownSec: 0.16, range: 460 },
};

export function cycleWeapon(current: WeaponId): WeaponId {
  if (current === 'fists') return 'pistol';
  if (current === 'pistol') return 'rifle';
  return 'fists';
}

export interface CityActorState {
  id: string;
  name: string;
  role: string;
  kind: 'resident' | 'police';
  isFemale?: boolean;
  jacketColor: string;
  pantsColor: string;
  dialogueId?: string;
  x: number;
  y: number;
  angle: number;
  hp: number;
  maxHp: number;
  status: 'active' | 'downed' | 'rescued';
  aimTimer: number;
  respawnTimer: number;
}

export function findNearestBulletHit<T extends { id: string; x: number; y: number; status: string }>(
  originX: number,
  originY: number,
  dirX: number,
  dirY: number,
  maxRange: number,
  targets: T[],
  hitRadius = 22
): { target: T; dist: number; hitX: number; hitY: number } | null {
  const len = Math.hypot(dirX, dirY) || 1;
  const ux = dirX / len;
  const uy = dirY / len;

  let best: { target: T; dist: number; hitX: number; hitY: number } | null = null;
  for (const t of targets) {
    if (t.status !== 'active') continue;
    const dx = t.x - originX;
    const dy = t.y - originY;
    const proj = dx * ux + dy * uy;
    if (proj < 0 || proj > maxRange) continue;
    const perp = Math.abs(-dx * uy + dy * ux);
    if (perp <= hitRadius) {
      if (!best || proj < best.dist) {
        best = {
          target: t,
          dist: proj,
          hitX: originX + ux * proj,
          hitY: originY + uy * proj,
        };
      }
    }
  }
  return best;
}

export interface AmbulanceState {
  phase: 'idle' | 'dispatched' | 'loading' | 'departing';
  x: number;
  y: number;
  angle: number;
  speed: number;
  targetActorId: string | null;
  targetX: number;
  targetY: number;
  loadTimer: number;
}

export function createInitialAmbulanceState(): AmbulanceState {
  return {
    phase: 'idle',
    x: -140,
    y: 415,
    angle: 0,
    speed: 0,
    targetActorId: null,
    targetX: 0,
    targetY: 0,
    loadTimer: 0,
  };
}

export function stepAmbulanceRescue(
  amb: AmbulanceState,
  downedActors: CityActorState[],
  dt: number
): { ambulance: AmbulanceState; pickedUpActorId: string | null } {
  const safeDt = clampDt(dt);
  let pickedUpActorId: string | null = null;

  if (amb.phase === 'idle') {
    const nextPatient = downedActors.find((a) => a.status === 'downed');
    if (!nextPatient) return { ambulance: amb, pickedUpActorId: null };
    const spawnRight = nextPatient.x > CITY_BOUNDS.w / 2;
    const sx = spawnRight ? CITY_BOUNDS.w + 120 : -110;
    const sy = Math.max(120, Math.min(CITY_BOUNDS.h - 120, nextPatient.y));
    return {
      ambulance: {
        phase: 'dispatched',
        x: sx,
        y: sy,
        angle: Math.atan2(nextPatient.y - sy, nextPatient.x - sx),
        speed: 230,
        targetActorId: nextPatient.id,
        targetX: nextPatient.x,
        targetY: nextPatient.y,
        loadTimer: 0,
      },
      pickedUpActorId: null,
    };
  }

  if (amb.phase === 'dispatched') {
    const target = downedActors.find(
      (a) => a.id === amb.targetActorId && a.status === 'downed'
    );
    const tx = target ? target.x : amb.targetX;
    const ty = target ? target.y : amb.targetY;
    const dx = tx - amb.x;
    const dy = ty - amb.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 42) {
      return {
        ambulance: {
          ...amb,
          speed: 0,
          phase: 'loading',
          loadTimer: 1.4,
          targetX: tx,
          targetY: ty,
        },
        pickedUpActorId: null,
      };
    }

    const ang = Math.atan2(dy, dx);
    const step = Math.min(dist, 240 * safeDt);
    return {
      ambulance: {
        ...amb,
        x: amb.x + (dx / dist) * step,
        y: amb.y + (dy / dist) * step,
        angle: ang,
        speed: 240,
        targetX: tx,
        targetY: ty,
      },
      pickedUpActorId: null,
    };
  }

  if (amb.phase === 'loading') {
    const nextTimer = amb.loadTimer - safeDt;
    if (nextTimer <= 0) {
      pickedUpActorId = amb.targetActorId;
      return {
        ambulance: {
          ...amb,
          phase: 'departing',
          loadTimer: 0,
          speed: 250,
          angle: 0,
        },
        pickedUpActorId,
      };
    }
    return {
      ambulance: { ...amb, loadTimer: nextTimer, speed: 0 },
      pickedUpActorId: null,
    };
  }

  const exitX = amb.x + 260 * safeDt;
  if (exitX > CITY_BOUNDS.w + 180) {
    return {
      ambulance: createInitialAmbulanceState(),
      pickedUpActorId: null,
    };
  }
  return {
    ambulance: { ...amb, x: exitX, angle: 0, speed: 260 },
    pickedUpActorId: null,
  };
}

// ================= EXPRESS RAILWAY LOOP, CAB BOOKING & AMAZON SHOPPING =================
export interface TrainStation {
  id: string;
  name: string;
  x: number;
  y: number;
  waypointIndex: number;
}

export const TRAIN_WAYPOINTS: { x: number; y: number }[] = [
  { x: 1860, y: 120 },
  { x: 3320, y: 120 },
  { x: 3440, y: 240 },
  { x: 3440, y: 2240 },
  { x: 3320, y: 2360 },
  { x: 1860, y: 2360 },
  { x: 1860, y: 1280 },
];

export const TRAIN_STATIONS: TrainStation[] = [
  { id: 'vice-central', name: 'ANAND VIHAR TERMINAL', x: 1860, y: 1280, waypointIndex: 6 },
  { id: 'gao-halt', name: 'SAHARSA JUNCTION', x: 3440, y: 2150, waypointIndex: 3 },
];

export interface CabDestination {
  id: string;
  name: string;
  zone: string;
  fare: number;
  x: number;
  y: number;
}

export const CAB_DESTINATIONS: CabDestination[] = [
  { id: 'mansion', name: '3-Floor Nazim Mansion', zone: 'Starlight Estate', fare: 30, x: 250, y: 392 },
  { id: 'samudhyi-bhawan', name: 'Samudhyi Bhawan (Shaadi Hall)', zone: 'Midtown Wedding Plaza', fare: 40, x: 1695, y: 1346 },
  { id: 'kfc', name: 'KFC Vice City', zone: 'Downtown', fare: 45, x: 740, y: 405 },
  { id: 'mcdonalds', name: "McDonald's Drive", zone: 'Ocean Blvd', fare: 45, x: 1692, y: 1285 },
  { id: 'restaurant', name: 'Royal Spice Restaurant', zone: 'Midtown', fare: 55, x: 1620, y: 405 },
  { id: 'hotel', name: 'Crown Palace 5-Star Hotel', zone: 'Marina Row', fare: 75, x: 2040, y: 405 },
  { id: 'station', name: 'Anand Vihar Terminal', zone: 'Railway Loop', fare: 50, x: 1922, y: 1345 },
  { id: 'saharsa', name: 'Saharsa Junction (Gao)', zone: 'Nazimpur Gao', fare: 70, x: 3395, y: 2150 },
  { id: 'gao', name: 'Nazimpur Gao (Village)', zone: 'Countryside', fare: 85, x: 2855, y: 2150 },
  { id: 'airport', name: 'Vice International Airport', zone: 'Airfield', fare: 95, x: 2450, y: 1460 },
];

export interface TrainState {
  x: number;
  y: number;
  angle: number;
  speed: number;
  waypointIndex: number;
  dwellTimer: number;
  currentStationId: string | null;
}

export function createInitialTrainState(): TrainState {
  return {
    x: TRAIN_STATIONS[0].x,
    y: TRAIN_STATIONS[0].y,
    angle: -Math.PI / 2,
    speed: 0,
    waypointIndex: 0,
    dwellTimer: 3.5,
    currentStationId: TRAIN_STATIONS[0].id,
  };
}

export function stepTrainMovement(state: TrainState, dt: number): TrainState {
  const safeDt = clampDt(dt);
  if (state.dwellTimer > 0) {
    const nextDwell = Math.max(0, state.dwellTimer - safeDt);
    return {
      ...state,
      speed: 0,
      dwellTimer: nextDwell,
      currentStationId: nextDwell > 0 ? state.currentStationId : null,
    };
  }

  const target = TRAIN_WAYPOINTS[state.waypointIndex % TRAIN_WAYPOINTS.length];
  const dx = target.x - state.x;
  const dy = target.y - state.y;
  const dist = Math.hypot(dx, dy);
  const cruiseSpeed = 195;

  // Check if arriving at Gao Halt along eastern leg
  const gaoStation = TRAIN_STATIONS[1];
  const distToGao = Math.hypot(gaoStation.x - state.x, gaoStation.y - state.y);
  if (
    state.waypointIndex === 3 &&
    distToGao < 18 &&
    state.currentStationId !== gaoStation.id &&
    state.y < gaoStation.y + 12
  ) {
    return {
      ...state,
      x: gaoStation.x,
      y: gaoStation.y,
      speed: 0,
      dwellTimer: 4.0,
      currentStationId: gaoStation.id,
      waypointIndex: 3,
    };
  }

  if (dist < 16) {
    const nextIdx = (state.waypointIndex + 1) % TRAIN_WAYPOINTS.length;
    const isViceStation = state.waypointIndex === 6;
    return {
      ...state,
      x: target.x,
      y: target.y,
      speed: isViceStation ? 0 : cruiseSpeed,
      waypointIndex: nextIdx,
      dwellTimer: isViceStation ? 4.0 : 0,
      currentStationId: isViceStation ? TRAIN_STATIONS[0].id : null,
    };
  }

  const step = Math.min(dist, cruiseSpeed * safeDt);
  const ang = Math.atan2(dy, dx);
  return {
    ...state,
    x: state.x + (dx / dist) * step,
    y: state.y + (dy / dist) * step,
    angle: ang,
    speed: cruiseSpeed,
    currentStationId: null,
  };
}

export function bookCabRide(
  save: PersistedGameSave,
  destinationId: string
): {
  status: 'booked' | 'insufficient_coins';
  save: PersistedGameSave;
  destination?: CabDestination;
} {
  const dest = CAB_DESTINATIONS.find((d) => d.id === destinationId);
  if (!dest) return { status: 'insufficient_coins', save };
  if (save.coins < dest.fare) {
    return { status: 'insufficient_coins', save };
  }
  return {
    status: 'booked',
    save: { ...save, coins: save.coins - dest.fare },
    destination: dest,
  };
}

export interface AmazonProduct {
  id: string;
  name: string;
  category: 'Gaming' | 'Home' | 'Food' | 'Gift' | 'Gear';
  price: number;
  description: string;
  consumable?: boolean;
  healAmount?: number;
}

export const AMAZON_PRODUCTS: AmazonProduct[] = [
  {
    id: 'amz-capy-pc',
    name: 'RTX 5090 Capybara RGB PC',
    category: 'Gaming',
    price: 420,
    description: 'Golden Capy figure & overclocked 3rd-Floor RGB rig',
  },
  {
    id: 'amz-oled-tv',
    name: '85" 8K Ultra Mansion TV',
    category: 'Home',
    price: 280,
    description: 'Upgrades Floor 1 Living TV contrast & golden surround',
  },
  {
    id: 'amz-feast',
    name: 'Prime Gourmet Feast Box',
    category: 'Food',
    price: 60,
    description: 'Instant +50 HP & full energy boost anywhere',
    consumable: true,
    healAmount: 50,
  },
  {
    id: 'amz-perfume',
    name: 'Royal Rose & Diamond Gift',
    category: 'Gift',
    price: 150,
    description: 'Special surprise for Wife (+25 Love & Hearts)',
    consumable: true,
  },
  {
    id: 'amz-rifle',
    name: 'Prime Tactical Carbine',
    category: 'Gear',
    price: 320,
    description: 'Equips Carbine Rifle immediately in your weapon slot',
    consumable: true,
  },
  {
    id: 'amz-watch',
    name: 'Sovereign Gold Chronometer',
    category: 'Gear',
    price: 210,
    description: 'Luxury Prime drip & +10% Mansion status aura',
  },
];

export function buyAmazonProduct(
  save: PersistedGameSave,
  productId: string
): {
  status: 'purchased' | 'already_owned' | 'insufficient_coins';
  save: PersistedGameSave;
  product?: AmazonProduct;
} {
  const product = AMAZON_PRODUCTS.find((p) => p.id === productId);
  if (!product) return { status: 'insufficient_coins', save };

  if (!product.consumable && save.purchasedAmazonIds.includes(product.id)) {
    return { status: 'already_owned', save, product };
  }
  if (save.coins < product.price) {
    return { status: 'insufficient_coins', save, product };
  }

  const nextPurchased = product.consumable
    ? save.purchasedAmazonIds
    : [...save.purchasedAmazonIds, product.id];

  return {
    status: 'purchased',
    save: {
      ...save,
      coins: save.coins - product.price,
      purchasedAmazonIds: nextPurchased,
    },
    product,
  };
}

// ================= WANDERING STREET PEDESTRIAN NPCs =================
export const AMBIENT_HINDI_CHATS: readonly string[] = [
  'अरे भाई, आज मौसम कितना शानदार है!',
  'सामुदायिक भवन में तसलीम भाई की शादी की रौनक देखी क्या?',
  'नाज़िम भाई की लैंबॉर्गिनी कमाल लग रही है!',
  'चलो गोलगप्पे वाले के पास चलें, पानी बहुत तीखा है!',
  'एक्सप्रेस ट्रेन अभी गाँव से आ रही है!',
  'अरे यार, आज शहर में ट्रैफिक थोड़ा तेज़ है, संभल के!',
  'शाम को पार्क के पास बैठकर चाय पिएंगे!',
];

export const SHAADI_AMBIENT_HINDI_CHATS: readonly string[] = [
  'गोलगप्पे बहुत चटपटे बने हैं भाई!',
  'चिकन बिरयानी और शाही कोरमा लाजवाब है!',
  'इज़राइल भाई, जरा मटर पनीर और पाव भाजी भी लाना!',
  'तसलीम भाई और अलीना भाभी की जोड़ी माशाअल्लाह!',
  'हुरैरा भाई फिर से मज़ाक के मूड में हैं आज!',
];

export interface StreetNpcState {
  id: string;
  name: string;
  x: number;
  y: number;
  angle: number;
  speed: number;
  cruiseSpeed: number;
  isFemale: boolean;
  jacketColor: string;
  accentColor: string;
  pantsColor: string;
  waypoints: { x: number; y: number }[];
  waypointIndex: number;
  pauseTimer: number;
  activity?: NpcActivity;
  expression?: NpcExpression;
  chatTimer?: number;
  chatCooldown?: number;
  chatLine?: string;
}

export function createInitialStreetNpcs(): StreetNpcState[] {
  const routes: Omit<StreetNpcState, 'x' | 'y' | 'angle' | 'speed' | 'waypointIndex' | 'pauseTimer'>[] = [
    {
      id: 'st-1',
      name: 'Aarti',
      cruiseSpeed: 48,
      isFemale: true,
      jacketColor: '#e11d48',
      accentColor: '#facc15',
      pantsColor: '#f59e0b',
      waypoints: [{ x: 480, y: 342 }, { x: 960, y: 342 }, { x: 960, y: 465 }, { x: 480, y: 465 }],
    },
    {
      id: 'st-2',
      name: 'Farhan',
      cruiseSpeed: 52,
      isFemale: false,
      jacketColor: '#0284c7',
      accentColor: '#f8fafc',
      pantsColor: '#0f172a',
      waypoints: [{ x: 1440, y: 342 }, { x: 2150, y: 342 }, { x: 2150, y: 465 }, { x: 1440, y: 465 }],
    },
    {
      id: 'st-3',
      name: 'Pooja',
      cruiseSpeed: 45,
      isFemale: true,
      jacketColor: '#10b981',
      accentColor: '#fde047',
      pantsColor: '#065f46',
      waypoints: [{ x: 432, y: 465 }, { x: 432, y: 1260 }, { x: 515, y: 1260 }, { x: 515, y: 465 }],
    },
    {
      id: 'st-4',
      name: 'Imran',
      cruiseSpeed: 50,
      isFemale: false,
      jacketColor: '#f59e0b',
      accentColor: '#1e293b',
      pantsColor: '#1e293b',
      waypoints: [{ x: 1465, y: 470 }, { x: 1465, y: 1300 }, { x: 1575, y: 1300 }, { x: 1575, y: 470 }],
    },
    {
      id: 'st-5',
      name: 'Sana',
      cruiseSpeed: 47,
      isFemale: true,
      jacketColor: '#a855f7',
      accentColor: '#facc15',
      pantsColor: '#111827',
      waypoints: [{ x: 1580, y: 1380 }, { x: 1840, y: 1380 }, { x: 1840, y: 1440 }, { x: 1580, y: 1440 }],
    },
    {
      id: 'st-6',
      name: 'Sameer',
      cruiseSpeed: 51,
      isFemale: false,
      jacketColor: '#dc2626',
      accentColor: '#fde047',
      pantsColor: '#f8fafc',
      waypoints: [{ x: 1540, y: 1395 }, { x: 1830, y: 1395 }, { x: 1830, y: 1680 }, { x: 1540, y: 1680 }],
    },
    {
      id: 'st-7',
      name: 'Neha',
      cruiseSpeed: 46,
      isFemale: true,
      jacketColor: '#ec4899',
      accentColor: '#ffffff',
      pantsColor: '#0f172a',
      waypoints: [{ x: 520, y: 1385 }, { x: 1360, y: 1385 }, { x: 1360, y: 1435 }, { x: 520, y: 1435 }],
    },
    {
      id: 'st-8',
      name: 'Salman',
      cruiseSpeed: 53,
      isFemale: false,
      jacketColor: '#14b8a6',
      accentColor: '#f59e0b',
      pantsColor: '#18181b',
      waypoints: [{ x: 2150, y: 1385 }, { x: 2740, y: 1385 }, { x: 2740, y: 1435 }, { x: 2150, y: 1435 }],
    },
    {
      id: 'st-9',
      name: 'Ritu',
      cruiseSpeed: 44,
      isFemale: true,
      jacketColor: '#f97316',
      accentColor: '#fef08a',
      pantsColor: '#7c2d12',
      waypoints: [{ x: 2820, y: 340 }, { x: 2820, y: 1620 }, { x: 2885, y: 1620 }, { x: 2885, y: 340 }],
    },
    {
      id: 'st-10',
      name: 'Arjun',
      cruiseSpeed: 49,
      isFemale: false,
      jacketColor: '#6366f1',
      accentColor: '#e2e8f0',
      pantsColor: '#1e293b',
      waypoints: [{ x: 140, y: 1820 }, { x: 1360, y: 1820 }, { x: 1360, y: 1930 }, { x: 140, y: 1930 }],
    },
    {
      id: 'st-11',
      name: 'Anjali',
      cruiseSpeed: 46,
      isFemale: true,
      jacketColor: '#e11d48',
      accentColor: '#fde047',
      pantsColor: '#881337',
      waypoints: [{ x: 520, y: 810 }, { x: 980, y: 810 }, { x: 980, y: 865 }, { x: 520, y: 865 }],
    },
    {
      id: 'st-12',
      name: 'Bilal',
      cruiseSpeed: 50,
      isFemale: false,
      jacketColor: '#0ea5e9',
      accentColor: '#facc15',
      pantsColor: '#0f172a',
      waypoints: [{ x: 2520, y: 1960 }, { x: 2900, y: 1960 }, { x: 2900, y: 2160 }, { x: 2520, y: 2160 }],
    },
    {
      id: 'st-13',
      name: 'Meena',
      cruiseSpeed: 43,
      isFemale: true,
      jacketColor: '#eab308',
      accentColor: '#dc2626',
      pantsColor: '#b91c1c',
      waypoints: [{ x: 2560, y: 2130 }, { x: 2890, y: 2130 }, { x: 2890, y: 2350 }, { x: 2560, y: 2350 }],
    },
    {
      id: 'st-14',
      name: 'Zaid',
      cruiseSpeed: 54,
      isFemale: false,
      jacketColor: '#22c55e',
      accentColor: '#ffffff',
      pantsColor: '#1e293b',
      waypoints: [{ x: 100, y: 455 }, { x: 420, y: 455 }, { x: 420, y: 830 }, { x: 100, y: 830 }],
    },
    {
      id: 'st-15',
      name: 'Kiran',
      cruiseSpeed: 47,
      isFemale: true,
      jacketColor: '#38bdf8',
      accentColor: '#f59e0b',
      pantsColor: '#1e293b',
      waypoints: [{ x: 1620, y: 830 }, { x: 2680, y: 830 }, { x: 2680, y: 920 }, { x: 1620, y: 920 }],
    },
    {
      id: 'st-16',
      name: 'Faizan',
      cruiseSpeed: 48,
      isFemale: false,
      jacketColor: '#f43f5e',
      accentColor: '#fef08a',
      pantsColor: '#0f172a',
      waypoints: [{ x: 1470, y: 1365 }, { x: 1840, y: 1365 }, { x: 1840, y: 1665 }, { x: 1470, y: 1665 }],
    },
    {
      id: 'st-17',
      name: 'Heena',
      cruiseSpeed: 45,
      isFemale: true,
      jacketColor: '#8b5cf6',
      accentColor: '#facc15',
      pantsColor: '#4c1d95',
      waypoints: [{ x: 430, y: 342 }, { x: 430, y: 850 }, { x: 500, y: 850 }, { x: 500, y: 342 }],
    },
    {
      id: 'st-18',
      name: 'Tariq',
      cruiseSpeed: 50,
      isFemale: false,
      jacketColor: '#d97706',
      accentColor: '#fef3c7',
      pantsColor: '#1e293b',
      waypoints: [{ x: 1960, y: 345 }, { x: 2740, y: 345 }, { x: 2740, y: 470 }, { x: 1960, y: 470 }],
    },
  ];

  return routes.map((r, idx) => ({
    ...r,
    x: r.waypoints[0].x,
    y: r.waypoints[0].y,
    angle: 0,
    speed: r.cruiseSpeed,
    waypointIndex: 1,
    pauseTimer: 0,
    activity: 'walking',
    expression: 'neutral',
    chatTimer: 0,
    chatCooldown: idx * 0.7,
    chatLine: '',
  }));
}

export function stepStreetNpcs(
  npcs: StreetNpcState[],
  dt: number,
  obstacles: Rect[] = ALL_CITY_OBSTACLES,
  playerPos?: { x: number; y: number }
): StreetNpcState[] {
  const safeDt = clampDt(dt);
  if (safeDt <= 0) return npcs;

  return npcs.map((npc, idx) => {
    const nextCooldown = Math.max(0, (npc.chatCooldown ?? 0) - safeDt);

    if ((npc.chatTimer ?? 0) > 0) {
      const rem = Math.max(0, (npc.chatTimer ?? 0) - safeDt);
      return {
        ...npc,
        speed: 0,
        activity: rem > 0 ? npc.activity ?? 'chatting' : 'walking',
        expression: rem > 0 ? 'talking' : 'neutral',
        chatTimer: rem,
        chatCooldown: nextCooldown,
        chatLine: rem > 0 ? npc.chatLine : '',
      };
    }

    // Check if player walked right beside NPC & greets
    if (playerPos && nextCooldown <= 0) {
      const dp = Math.hypot(playerPos.x - npc.x, playerPos.y - npc.y);
      if (dp < 52) {
        return {
          ...npc,
          speed: 0,
          angle: Math.atan2(playerPos.y - npc.y, playerPos.x - npc.x),
          activity: 'reacting',
          expression: 'happy',
          chatTimer: 2.2,
          chatCooldown: 10,
          chatLine: 'नमस्ते नाज़िम भाई! कैसे हैं?',
        };
      }
    }

    // Check if another street NPC is nearby for natural Hindi street conversation
    if (nextCooldown <= 0) {
      for (let j = 0; j < npcs.length; j++) {
        if (j === idx) continue;
        const other = npcs[j];
        const d = Math.hypot(other.x - npc.x, other.y - npc.y);
        if (d < 58 && (other.chatTimer ?? 0) <= 0) {
          const line = AMBIENT_HINDI_CHATS[(idx + j) % AMBIENT_HINDI_CHATS.length];
          return {
            ...npc,
            speed: 0,
            angle: Math.atan2(other.y - npc.y, other.x - npc.x),
            activity: 'chatting',
            expression: 'talking',
            chatTimer: 2.8,
            chatCooldown: 7.5,
            chatLine: line,
          };
        }
      }
    }

    if (npc.pauseTimer > 0) {
      return {
        ...npc,
        speed: 0,
        activity: 'sitting',
        expression: 'neutral',
        pauseTimer: Math.max(0, npc.pauseTimer - safeDt),
        chatCooldown: nextCooldown,
      };
    }

    const target = npc.waypoints[npc.waypointIndex % npc.waypoints.length];
    const dx = target.x - npc.x;
    const dy = target.y - npc.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 10) {
      return {
        ...npc,
        x: target.x,
        y: target.y,
        speed: 0,
        activity: 'walking',
        expression: 'neutral',
        waypointIndex: (npc.waypointIndex + 1) % npc.waypoints.length,
        pauseTimer: 0.4,
        chatCooldown: nextCooldown,
      };
    }

    const stepDist = Math.min(dist, npc.cruiseSpeed * safeDt);
    const nxRaw = npc.x + (dx / dist) * stepDist;
    const nyRaw = npc.y + (dy / dist) * stepDist;
    let nx = Math.max(24, Math.min(CITY_BOUNDS.w - 24, nxRaw));
    let ny = Math.max(24, Math.min(CITY_BOUNDS.h - 24, nyRaw));

    for (const obs of obstacles) {
      const res = resolveCircleRectCollision(nx, ny, 14, obs);
      nx = res.x;
      ny = res.y;
    }

    return {
      ...npc,
      x: nx,
      y: ny,
      angle: Math.atan2(dy, dx),
      speed: npc.cruiseSpeed,
      activity: 'walking',
      expression: 'neutral',
      chatCooldown: nextCooldown,
    };
  });
}

export function reactStreetNpcsToPlayerWave(
  npcs: StreetNpcState[],
  playerX: number,
  playerY: number
): StreetNpcState[] {
  return npcs.map((npc) => {
    const d = Math.hypot(playerX - npc.x, playerY - npc.y);
    if (d < 165) {
      return {
        ...npc,
        speed: 0,
        angle: Math.atan2(playerY - npc.y, playerX - npc.x),
        activity: 'reacting',
        expression: 'happy',
        chatTimer: 2.6,
        chatCooldown: 8,
        chatLine: 'अरे नमस्ते नाज़िम भाई!',
      };
    }
    return npc;
  });
}

// ================= EATING & HUNGER SYSTEM =================
export interface HungerEatResult {
  hunger: number;
  hp: number;
  label: string;
}

export function applyEatMeal(
  currentHunger: number,
  currentHp: number,
  meal: { name: string; hungerGain: number; hpGain: number }
): HungerEatResult {
  const nextHunger = Math.min(100, Math.max(0, Math.round(currentHunger + meal.hungerGain)));
  const nextHp = Math.min(100, Math.max(0, Math.round(currentHp + meal.hpGain)));
  return {
    hunger: nextHunger,
    hp: nextHp,
    label: `${meal.name} खाया! (+${meal.hungerGain} भूख, +${meal.hpGain} HP)`,
  };
}

export function tickHunger(
  currentHunger: number,
  dt: number,
  isRunning: boolean
): number {
  const safeDt = clampDt(dt);
  if (safeDt <= 0) return currentHunger;
  const drainRate = isRunning ? 0.35 : 0.14; // gradual realistic drain
  return Math.max(0, Number((currentHunger - drainRate * safeDt).toFixed(3)));
}

// ================= 24-HOUR CLOCK, DAILY LIFE & NON-REPEATING HINDI CHAT =================
export function getTimePeriod(hour24: number): TimePeriod {
  const h = ((hour24 % 24) + 24) % 24;
  if (h >= 5 && h < 12) return 'morning';
  if (h >= 12 && h < 17) return 'afternoon';
  if (h >= 17 && h < 21) return 'evening';
  return 'night';
}

export function formatGameClock(hour24: number): string {
  const h = ((hour24 % 24) + 24) % 24;
  const wholeH = Math.floor(h);
  const mins = Math.floor((h - wholeH) * 60);
  const suffix = wholeH >= 12 ? 'PM' : 'AM';
  const h12 = wholeH % 12 === 0 ? 12 : wholeH % 12;
  const periodLabel =
    h >= 5 && h < 12
      ? 'सुबह'
      : h >= 12 && h < 17
        ? 'दोपहर'
        : h >= 17 && h < 21
          ? 'शाम'
          : 'रात';
  return `${String(h12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${suffix} (${periodLabel})`;
}

export function computeDailyRoutineActivity(
  hour24: number,
  role: 'resident' | 'shopkeeper' | 'farmer' | 'worker' = 'resident'
): {
  period: TimePeriod;
  activity: string;
  shopsOpen: boolean;
  isSleepingTime: boolean;
} {
  const period = getTimePeriod(hour24);
  if (period === 'morning') {
    return {
      period,
      activity:
        role === 'shopkeeper'
          ? 'दुकान खोलना'
          : role === 'farmer'
            ? 'खेत पर जाना'
            : 'सुबह की सैर व काम',
      shopsOpen: true,
      isSleepingTime: false,
    };
  }
  if (period === 'afternoon') {
    return {
      period,
      activity:
        role === 'shopkeeper'
          ? 'ग्राहकों से बात व दोपहर भोजन'
          : 'दोपहर भोजन व बाज़ार घूमना',
      shopsOpen: true,
      isSleepingTime: false,
    };
  }
  if (period === 'evening') {
    return {
      period,
      activity: 'चाय की टपरी पर दोस्तों से मिलना',
      shopsOpen: true,
      isSleepingTime: false,
    };
  }
  return {
    period,
    activity: 'घर लौटकर आराम व सोना',
    shopsOpen: false,
    isSleepingTime: true,
  };
}

export const AMBIENT_HINDI_BY_ZONE: Record<'city' | 'gao' | 'station' | 'shaadi', readonly string[]> = {
  city: [
    'अरे भाई, कहाँ जा रहे हो? बाज़ार में आज बड़ी रौनक है!',
    'नाज़िम भाई की कार निकलती है तो पूरा चौक देखता रह जाता है!',
    'आज ट्रैफिक संभाल के चलाना, पुलिस चौकी वाले गश्त पर हैं।',
    'शाम को मॉल और कैफ़े के पास चाय पीने चलेंगे!',
    'क्या हाल हैं भाई? घर में सब बढ़िया चल रहा है न?',
    'सामुदायिक भवन में आज शादी की ज़बरदस्त दावत है!',
  ],
  gao: [
    'राम-राम भाई! खेतों में इस बार गेहूँ की फसल बहुत बढ़िया हुई है।',
    'रामू चाय टपरी पर गरम अदरक वाली चाय और समोसे बन रहे हैं!',
    'सरपंच जी आज पंचायत भवन में गाँव की सड़क और बिजली की मीटिंग कर रहे हैं।',
    'किराना मंडी में ताज़ी सब्ज़ी और बिस्कुट आ गए हैं!',
    'शाम को चौपाल पर सब लोग त्योहार और क्रिकेट की चर्चा करेंगे।',
    'स्कूल और अस्पताल के पास नई स्ट्रीट लाइटें लग गई हैं!',
  ],
  station: [
    'यात्री कृपया ध्यान दें, आनंद विहार से सहरसा जंक्शन एक्सप्रेस तैयार है!',
    'भैया, टिकट काउंटर की लाइन में लगकर जनरल या 3AC टिकट ले लो।',
    'रेलवे सुरक्षा बल वाले प्लेटफॉर्म पर सुरक्षा देख रहे हैं।',
    'ट्रेन का हॉर्न बज गया, जल्दी अपनी बोगी में बैठ जाओ!',
  ],
  shaadi: SHAADI_AMBIENT_HINDI_CHATS,
};

export function pickNonRepeatingHindiLine(
  npcId: string,
  zoneKey: keyof typeof AMBIENT_HINDI_BY_ZONE,
  lastLineIndices: Record<string, number>,
  seed = 0
): { line: string; nextIndex: number } {
  const pool = AMBIENT_HINDI_BY_ZONE[zoneKey] ?? AMBIENT_HINDI_CHATS;
  const prevIdx = lastLineIndices[npcId];
  let idx = Math.abs(seed) % pool.length;
  if (pool.length > 1 && idx === prevIdx) {
    idx = (idx + 1) % pool.length;
  }
  return { line: pool[idx], nextIndex: idx };
}

// ================= ANAND VIHAR -> SAHARSA JUNCTION RAILWAY TICKET SYSTEM =================
export interface TrainTicketClassOption {
  id: TrainTicketRecord['classId'];
  name: string;
  hindiName: string;
  fare: number;
  coachPrefix: string;
  interiorTheme: string;
}

export const TRAIN_TICKET_CLASSES: TrainTicketClassOption[] = [
  { id: 'general', name: 'General', hindiName: 'जनरल (General)', fare: 199, coachPrefix: 'GS-1', interiorTheme: 'अनारक्षित बेंच व खुली खिड़की' },
  { id: 'sleeper', name: 'Sleeper', hindiName: 'स्लीपर (Sleeper)', fare: 350, coachPrefix: 'S-4', interiorTheme: 'नीली बर्थ व छत के पंखे' },
  { id: '3ac', name: 'AC 3 Tier', hindiName: 'AC 3 टियर', fare: 850, coachPrefix: 'B-2', interiorTheme: 'ठंडी एसी व पर्देदार बर्थ' },
  { id: '2ac', name: 'AC 2 Tier', hindiName: 'AC 2 टियर', fare: 1200, coachPrefix: 'A-1', interiorTheme: 'प्राइवेट पर्दे व रीडिंग लैंप' },
  { id: '1ac', name: 'AC First Class', hindiName: 'AC फर्स्ट क्लास', fare: 2000, coachPrefix: 'H-1', interiorTheme: 'शाही केबिन व वुडन इंटीरियर' },
];

export function purchaseTrainTicket(
  save: PersistedGameSave,
  classId: TrainTicketRecord['classId']
): {
  status: 'purchased' | 'insufficient_coins';
  save: PersistedGameSave;
  ticket?: TrainTicketRecord;
} {
  const cls = TRAIN_TICKET_CLASSES.find((c) => c.id === classId);
  if (!cls || save.coins < cls.fare) {
    return { status: 'insufficient_coins', save };
  }
  const ticket: TrainTicketRecord = {
    id: `PNR-${Math.floor(100000 + ((save.coins * 7919) % 899999))}`,
    classId: cls.id,
    className: cls.name,
    fare: cls.fare,
    fromStation: 'ANAND VIHAR TERMINAL',
    toStation: 'SAHARSA JUNCTION',
    coachLabel: cls.coachPrefix,
    seatNumber: `${((save.coins + cls.fare) % 64) + 1}`,
    issuedAt: Date.now(),
  };
  return {
    status: 'purchased',
    save: {
      ...save,
      coins: save.coins - cls.fare,
      activeTrainTicket: ticket,
    },
    ticket,
  };
}

// ================= PHYSICAL VILLAGE & CITY SHOPS =================
export interface VillageShopItem {
  id: string;
  name: string;
  hindiName: string;
  price: number;
  hpGain: number;
  hungerGain: number;
}

export interface VillageShopDef {
  id: string;
  name: string;
  kind: 'grocery' | 'vegetable' | 'clothing' | 'mobile' | 'tea' | 'restaurant';
  x: number;
  y: number;
  shopkeeperName: string;
  customerAsk: string;
  shopkeeperAsk: string;
  items: VillageShopItem[];
}

export const VILLAGE_SHOPS: VillageShopDef[] = [
  {
    id: 'shop-kirana',
    name: 'किराना व जनरल स्टोर',
    kind: 'grocery',
    x: 2565,
    y: 2240,
    shopkeeperName: 'रामेश्वर लाला',
    customerAsk: 'भैया, बिस्कुट देना।',
    shopkeeperAsk: 'कौनसा बिस्कुट चाहिए नाज़िम भाई?',
    items: [
      { id: 'parle-g', name: 'Parle-G Gold Biscuit', hindiName: 'पारले-जी गोल्ड बिस्कुट', price: 20, hpGain: 10, hungerGain: 20 },
      { id: 'goodday-butter', name: 'Butter Cashew Biscuit', hindiName: 'बटर काजू बिस्कुट', price: 35, hpGain: 15, hungerGain: 25 },
      { id: 'namkeen-mix', name: 'Desi Besan Bhujia', hindiName: 'देसी बेसन भुजिया', price: 45, hpGain: 18, hungerGain: 30 },
    ],
  },
  {
    id: 'shop-sabzi',
    name: 'सब्ज़ी व फल मंडी',
    kind: 'vegetable',
    x: 2608,
    y: 2240,
    shopkeeperName: 'काकी सब्ज़ीवाली',
    customerAsk: 'काकी, घर के लिए ताज़ी सब्ज़ी देना।',
    shopkeeperAsk: 'कौनसी ताज़ी सब्ज़ी तोल दूँ बेटा?',
    items: [
      { id: 'fresh-tomato', name: 'Fresh Farm Tomatoes', hindiName: 'ताज़ा देसी टमाटर (1 किलो)', price: 40, hpGain: 15, hungerGain: 20 },
      { id: 'paneer-pack', name: 'Desi Malai Paneer', hindiName: 'ताज़ा मलाई पनीर', price: 95, hpGain: 28, hungerGain: 40 },
      { id: 'mango-basket', name: 'Malihabadi Mango Box', hindiName: 'दशहरी आम की टोकरी', price: 120, hpGain: 35, hungerGain: 42 },
    ],
  },
  {
    id: 'shop-chai',
    name: 'रामू चाय टपरी',
    kind: 'tea',
    x: 2576,
    y: 2010,
    shopkeeperName: 'रामू चाचा',
    customerAsk: 'रामू चाचा, एक कड़क चाय और समोसा देना।',
    shopkeeperAsk: 'अदरक वाली कुल्हड़ चाय दूँ या मसाला चाय?',
    items: [
      { id: 'kulhad-chai', name: 'Kulhad Adrak Chai', hindiName: 'कुल्हड़ अदरक चाय', price: 15, hpGain: 15, hungerGain: 12 },
      { id: 'samosa-plate', name: 'Garam Samosa Chutney', hindiName: 'गरमा-गरम समोसा प्लेट', price: 30, hpGain: 22, hungerGain: 35 },
      { id: 'jalebi-milk', name: 'Kesariya Jalebi Rabri', hindiName: 'केसरिया जलेबी-रबड़ी', price: 55, hpGain: 30, hungerGain: 40 },
    ],
  },
  {
    id: 'shop-cloth',
    name: 'शाही वस्त्रालय (कपड़े की दुकान)',
    kind: 'clothing',
    x: 2285,
    y: 2110,
    shopkeeperName: 'सलीम मास्टर',
    customerAsk: 'भाई, शादी और गाँव के लिए बढ़िया कुर्ता दिखाना।',
    shopkeeperAsk: 'कौनसा कपड़ा पसंद आया नाज़िम भाई?',
    items: [
      { id: 'lucknowi-kurta', name: 'Lucknowi Chikankari Kurta', hindiName: 'लखनवी चिकनकारी कुर्ता', price: 240, hpGain: 10, hungerGain: 0 },
      { id: 'wedding-shawl', name: 'Banarasi Silk Shawl', hindiName: 'बनारसी शॉल', price: 320, hpGain: 12, hungerGain: 0 },
    ],
  },
  {
    id: 'shop-mobile',
    name: 'सहरसा मोबाइल व रिचार्ज',
    kind: 'mobile',
    x: 2880,
    y: 2075,
    shopkeeperName: 'विक्की मोबाइल वाला',
    customerAsk: 'भैया, नया फ़ोन एक्सेसरी और पावरबैंक दिखाना।',
    shopkeeperAsk: 'कौनसा मॉडल पैक कर दूँ भाई?',
    items: [
      { id: 'earbuds-pro', name: '5G Audio Earbuds', hindiName: 'वायरलेस ईयरबड्स', price: 180, hpGain: 5, hungerGain: 0 },
      { id: 'powerbank-20k', name: '20000mAh Fast Powerbank', hindiName: 'फास्ट चार्जिंग पावरबैंक', price: 220, hpGain: 5, hungerGain: 0 },
    ],
  },
  {
    id: 'shop-dhaba',
    name: 'नाज़िमपुर किसान ढाबा',
    kind: 'restaurant',
    x: 3015,
    y: 2095,
    shopkeeperName: 'दिलदार ढाबा वाला',
    customerAsk: 'भैया, देसी थाली और लस्सी लगा दो।',
    shopkeeperAsk: 'सादी थाली या मक्खन तड़का थाली लाऊँ?',
    items: [
      { id: 'desi-thali', name: 'Kisan Shahi Thali', hindiName: 'देसी दाल-मखनी रोटी थाली', price: 90, hpGain: 50, hungerGain: 65 },
      { id: 'sweet-lassi', name: 'Punjabi Malai Lassi', hindiName: 'मलाईदार मीठी लस्सी', price: 40, hpGain: 25, hungerGain: 28 },
    ],
  },
];

export function purchaseShopItem(
  save: PersistedGameSave,
  shopId: string,
  itemId: string
): {
  status: 'purchased' | 'insufficient_coins';
  save: PersistedGameSave;
  item?: VillageShopItem;
  shop?: VillageShopDef;
} {
  const shop = VILLAGE_SHOPS.find((s) => s.id === shopId);
  const item = shop?.items.find((i) => i.id === itemId);
  if (!shop || !item) return { status: 'insufficient_coins', save };
  if (save.coins < item.price) {
    return { status: 'insufficient_coins', save, item, shop };
  }
  const prevQty = save.inventoryItems?.[item.id] ?? 0;
  return {
    status: 'purchased',
    save: {
      ...save,
      coins: save.coins - item.price,
      inventoryItems: {
        ...(save.inventoryItems ?? {}),
        [item.id]: prevQty + 1,
      },
    },
    item,
    shop,
  };
}

// ================= TWO PERMANENT HOUSE WORKERS (MODI COOK & TRUMP HOUSEKEEPER) =================
export type HouseWorkerRole = 'cook' | 'housekeeper';

export type HouseWorkerTask =
  | 'kitchen_enter'
  | 'wash_veg'
  | 'chop_veg'
  | 'cook_stove'
  | 'stir_pot'
  | 'plate_food'
  | 'carry_tray'
  | 'serve_table'
  | 'wash_utensils'
  | 'clean_kitchen'
  | 'sweep_hall'
  | 'sweep_rooms'
  | 'mop_floor'
  | 'dust_furniture'
  | 'clean_table'
  | 'clean_windows'
  | 'collect_garbage'
  | 'clean_bathroom'
  | 'clean_toilet'
  | 'clean_sink'
  | 'water_plants'
  | 'trim_plants'
  | 'collect_leaves'
  | 'rest_break'
  | 'sleep_night';

export interface HouseWorkerWaypoint {
  x: number;
  y: number;
  task: HouseWorkerTask;
  durationSec: number;
  label: string;
}

export interface HouseWorkerState {
  id: 'worker-cook' | 'worker-housekeeper';
  role: HouseWorkerRole;
  name: string;
  modelUrl: string;
  x: number;
  y: number;
  angle: number;
  speed: number;
  task: HouseWorkerTask;
  taskLabel: string;
  waypointIndex: number;
  taskTimer: number;
  chatLine: string;
  chatTimer: number;
  chatCooldown: number;
  carryingTray: boolean;
  servedDishTick: number;
}

export const COOK_ROUTINE_WAYPOINTS: HouseWorkerWaypoint[] = [
  { x: 175, y: 142, task: 'kitchen_enter', durationSec: 2.0, label: 'किचन में प्रवेश' },
  { x: 118, y: 132, task: 'wash_veg', durationSec: 2.8, label: 'सब्ज़ियाँ धो रहे हैं' },
  { x: 165, y: 132, task: 'chop_veg', durationSec: 3.0, label: 'सब्ज़ियाँ काट रहे हैं' },
  { x: 222, y: 132, task: 'cook_stove', durationSec: 3.4, label: 'चूल्हे पर खाना पका रहे हैं' },
  { x: 245, y: 134, task: 'stir_pot', durationSec: 2.6, label: 'कड़ाही चला रहे हैं' },
  { x: 195, y: 148, task: 'plate_food', durationSec: 2.4, label: 'थाली सजा रहे हैं' },
  { x: 185, y: 215, task: 'carry_tray', durationSec: 1.5, label: 'ट्रे लेकर आ रहे हैं' },
  { x: 178, y: 268, task: 'serve_table', durationSec: 3.2, label: 'डाइनिंग टेबल पर परोस रहे हैं' },
  { x: 120, y: 134, task: 'wash_utensils', durationSec: 2.8, label: 'बर्तन धो रहे हैं' },
  { x: 205, y: 142, task: 'clean_kitchen', durationSec: 2.4, label: 'किचन साफ कर रहे हैं' },
];

export const HOUSEKEEPER_ROUTINE_WAYPOINTS: HouseWorkerWaypoint[] = [
  { x: 640, y: 615, task: 'sweep_hall', durationSec: 3.0, label: 'लिविंग हॉल में झाड़ू लगा रहे हैं' },
  { x: 270, y: 540, task: 'sweep_rooms', durationSec: 2.8, label: 'गेस्ट रूम 1 साफ कर रहे हैं' },
  { x: 845, y: 540, task: 'mop_floor', durationSec: 3.0, label: 'गेस्ट रूम 2 में पोंछा लगा रहे हैं' },
  { x: 525, y: 585, task: 'dust_furniture', durationSec: 2.5, label: 'सोफ़ा और फर्नीचर की धूल झाड़ रहे हैं' },
  { x: 640, y: 465, task: 'clean_table', durationSec: 2.4, label: 'कॉफ़ी टेबल चमका रहे हैं' },
  { x: 420, y: 845, task: 'clean_windows', durationSec: 2.6, label: 'खिड़कियाँ साफ कर रहे हैं' },
  { x: 760, y: 760, task: 'collect_garbage', durationSec: 2.5, label: 'कचरा इकट्ठा कर रहे हैं' },
  { x: 1055, y: 745, task: 'clean_bathroom', durationSec: 2.4, label: 'बाथरूम की सफाई' },
  { x: 1002, y: 785, task: 'clean_toilet', durationSec: 2.4, label: 'टॉयलेट साफ कर रहे हैं' },
  { x: 1065, y: 815, task: 'clean_sink', durationSec: 2.4, label: 'वॉशबेसिन साफ कर रहे हैं' },
  { x: 225, y: 158, task: 'clean_kitchen', durationSec: 2.4, label: 'किचन के बाहर सफाई' },
  { x: 515, y: 855, task: 'water_plants', durationSec: 2.6, label: 'बगीचे के पौधों को पानी दे रहे हैं' },
  { x: 775, y: 855, task: 'trim_plants', durationSec: 2.5, label: 'पौधों की छँटाई कर रहे हैं' },
  { x: 640, y: 830, task: 'collect_leaves', durationSec: 2.5, label: 'सूखे पत्ते उठा रहे हैं' },
];

const WORKER_HINDI_CHATTER = {
  cook: [
    'आज नाज़िम मालिक के लिए शाही पनीर और जीरा राइस बना रहा हूँ!',
    'ताज़ी सब्ज़ियाँ धुल गईं, अब तड़का लगाने जा रहा हूँ।',
    'हाउसकीपर भाई, जरा डाइनिंग टेबल साफ कर दो, ट्रे ला रहा हूँ!',
    'नाज़िम साहब, खाना गरम तैयार है, टेबल पर बैठकर खा लीजिए!',
  ],
  housekeeper: [
    'हॉल और गेस्ट रूम एकदम शीशे जैसे चमक गए हैं!',
    'किचन से बहुत स्वादिष्ट खुशबू आ रही है रसोइया जी!',
    'बाथरूम, वॉशबेसिन और बगीचे के पौधों की देखभाल पूरी हो गई।',
    'नाज़िम मालिक, घर और गार्डेन पूरा साफ-सुथरा है!',
  ],
};

export function createInitialHouseWorkers(): HouseWorkerState[] {
  return [
    {
      id: 'worker-cook',
      role: 'cook',
      name: 'महाराज (Cook)',
      modelUrl: '/models/workers/cook/Modi.fbx',
      x: COOK_ROUTINE_WAYPOINTS[0].x,
      y: COOK_ROUTINE_WAYPOINTS[0].y,
      angle: -Math.PI / 2,
      speed: 0,
      task: 'kitchen_enter',
      taskLabel: COOK_ROUTINE_WAYPOINTS[0].label,
      waypointIndex: 0,
      taskTimer: 2.0,
      chatLine: '',
      chatTimer: 0,
      chatCooldown: 2.5,
      carryingTray: false,
      servedDishTick: 0,
    },
    {
      id: 'worker-housekeeper',
      role: 'housekeeper',
      name: 'सफाई सेवक (Housekeeper)',
      modelUrl: '/models/workers/housekeeper/Running.fbx',
      x: HOUSEKEEPER_ROUTINE_WAYPOINTS[0].x,
      y: HOUSEKEEPER_ROUTINE_WAYPOINTS[0].y,
      angle: 0,
      speed: 0,
      task: 'sweep_hall',
      taskLabel: HOUSEKEEPER_ROUTINE_WAYPOINTS[0].label,
      waypointIndex: 0,
      taskTimer: 2.5,
      chatLine: '',
      chatTimer: 0,
      chatCooldown: 4.5,
      carryingTray: false,
      servedDishTick: 0,
    },
  ];
}

export function stepHouseWorkers(
  workers: HouseWorkerState[],
  dt: number,
  hour24 = 12,
  playerPos?: { x: number; y: number }
): HouseWorkerState[] {
  const safeDt = clampDt(dt);
  if (safeDt <= 0) return workers;
  const h = ((hour24 % 24) + 24) % 24;
  const isNightRest = h >= 23 || h < 5;

  return workers.map((w, idx) => {
    const waypoints = w.role === 'cook' ? COOK_ROUTINE_WAYPOINTS : HOUSEKEEPER_ROUTINE_WAYPOINTS;
    const nextChatTimer = Math.max(0, w.chatTimer - safeDt);
    const nextCooldown = Math.max(0, w.chatCooldown - safeDt);
    let chatLine = nextChatTimer > 0 ? w.chatLine : '';
    let chatTimer = nextChatTimer;
    let chatCooldown = nextCooldown;

    if (playerPos && chatCooldown <= 0 && Math.hypot(playerPos.x - w.x, playerPos.y - w.y) < 92) {
      const bank = WORKER_HINDI_CHATTER[w.role];
      chatLine = bank[(w.waypointIndex + idx) % bank.length];
      chatTimer = 3.2;
      chatCooldown = 9.5;
    } else if (chatCooldown <= 0) {
      const bank = WORKER_HINDI_CHATTER[w.role];
      chatLine = bank[(w.waypointIndex + 1) % bank.length];
      chatTimer = 2.8;
      chatCooldown = 11.0;
    }

    if (isNightRest) {
      const restPos = w.role === 'cook' ? { x: 155, y: 425 } : { x: 1020, y: 425 };
      const dx = restPos.x - w.x;
      const dy = restPos.y - w.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 12) {
        const step = Math.min(dist, 68 * safeDt);
        return {
          ...w,
          x: w.x + (dx / dist) * step,
          y: w.y + (dy / dist) * step,
          angle: Math.atan2(dy, dx),
          speed: 68,
          task: 'sleep_night',
          taskLabel: 'रात को आराम कर रहे हैं',
          carryingTray: false,
          chatLine,
          chatTimer,
          chatCooldown,
        };
      }
      return {
        ...w,
        speed: 0,
        task: 'sleep_night',
        taskLabel: 'सो रहे हैं (रात)',
        carryingTray: false,
        chatLine: '',
        chatTimer: 0,
        chatCooldown,
      };
    }

    const wp = waypoints[w.waypointIndex % waypoints.length];
    const dx = wp.x - w.x;
    const dy = wp.y - w.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 8) {
      const moveSpeed = 72;
      const step = Math.min(dist, moveSpeed * safeDt);
      const nx = w.x + (dx / dist) * step;
      const ny = w.y + (dy / dist) * step;
      return {
        ...w,
        x: nx,
        y: ny,
        angle: Math.atan2(dy, dx),
        speed: moveSpeed,
        task: wp.task,
        taskLabel: wp.label,
        carryingTray: wp.task === 'carry_tray' || wp.task === 'serve_table',
        chatLine,
        chatTimer,
        chatCooldown,
      };
    }

    // At waypoint performing the physical task
    const rem = w.taskTimer - safeDt;
    if (rem > 0) {
      return {
        ...w,
        x: wp.x,
        y: wp.y,
        speed: 0,
        task: wp.task,
        taskLabel: wp.label,
        taskTimer: rem,
        carryingTray: wp.task === 'serve_table' || wp.task === 'carry_tray',
        chatLine,
        chatTimer,
        chatCooldown,
      };
    }

    const nextIdx = (w.waypointIndex + 1) % waypoints.length;
    const nextWp = waypoints[nextIdx];
    const servedDishTick =
      w.role === 'cook' && wp.task === 'serve_table'
        ? w.servedDishTick + 1
        : w.servedDishTick;
    return {
      ...w,
      waypointIndex: nextIdx,
      task: nextWp.task,
      taskLabel: nextWp.label,
      taskTimer: nextWp.durationSec,
      speed: 0,
      carryingTray: nextWp.task === 'carry_tray' || nextWp.task === 'serve_table',
      servedDishTick,
      chatLine,
      chatTimer,
      chatCooldown,
    };
  });
}

export type DesiRadioStationId = 'off' | 'desi_beats' | 'shaadi_dj_fm' | 'retro_bollywood';

export interface DesiRadioStation {
  id: DesiRadioStationId;
  name: string;
  hindiLabel: string;
}

export const DESI_RADIO_STATIONS: DesiRadioStation[] = [
  { id: 'off', name: 'Radio Off', hindiLabel: 'रेडियो बंद' },
  { id: 'desi_beats', name: 'Desi Beats 98.3', hindiLabel: 'देसी बीट्स FM' },
  { id: 'shaadi_dj_fm', name: 'Shaadi DJ FM', hindiLabel: 'शादी ढोल-DJ FM' },
  { id: 'retro_bollywood', name: 'Retro Mumbai FM', hindiLabel: 'रेट्रो बॉलीवुड FM' },
];

export function cycleDesiRadioStation(current: DesiRadioStationId): DesiRadioStation {
  const idx = DESI_RADIO_STATIONS.findIndex((s) => s.id === current);
  const nextIdx = idx < 0 ? 1 : (idx + 1) % DESI_RADIO_STATIONS.length;
  return DESI_RADIO_STATIONS[nextIdx];
}

