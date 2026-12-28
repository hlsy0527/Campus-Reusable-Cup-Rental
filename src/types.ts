export type ScreenId = 'home' | 'map' | 'reserve' | 'my-cups' | 'settings';

export type StationId = 'building-a' | 'cafeteria' | 'library' | 'management';

export type CupSizeId = 's350' | 's500' | 's660';

export type FilterTag = 'all' | 'nearest' | 'large-cup' | 'late-hours';

export type HistoryFilter = 'all' | 'returned' | 'borrowed';

export type HoldDuration = 15 | 30;

export interface CupSpec {
  id: CupSizeId;
  shortLabel: string;
  capacityLabel: string;
  name: string;
  subtitle: string;
  material: string;
}

export interface Station {
  id: StationId;
  name: string;
  locationNote: string;
  walkMin: number;
  closeTime: string;
  stocks: Record<CupSizeId, number>;
  tags: Exclude<FilterTag, 'all'>[];
  pinPos: { left: string; top: string };
}

export interface Reservation {
  id: string;
  shortCode: string;
  fullCode: string;
  stationId: StationId;
  cupSizeId: CupSizeId;
  holdMinutes: HoldDuration;
  expiresAt: number; // Unix timestamp ms
  createdAt: number;
}

export interface BorrowedCup {
  id: string;
  cupSizeId: CupSizeId;
  borrowedAtLabel: string;
  borrowedStationId: StationId;
  dueLabel: string;
  daysRemaining: number;
}

export interface HistoryRecord {
  id: string;
  cupSizeId: CupSizeId;
  dateLabel: string;
  stationId: StationId;
  actionLabel: string;
  status: 'returned' | 'borrowed';
  points: number;
}

export interface UserPreferences {
  defaultStationId: StationId;
  defaultCupSizeId: CupSizeId;
  defaultHoldMinutes: HoldDuration;
  notifCountdown: boolean;
  notifDueDate: boolean;
  notifRestock: boolean;
  theme: 'light' | 'dark';
}

export interface UserProfile {
  name: string;
  avatarChar: string;
  studentId: string;
  department: string;
  bound: boolean;
}

export interface AppState {
  stations: Station[];
  activeReservation: Reservation | null;
  borrowedCups: BorrowedCup[];
  history: HistoryRecord[];
  personalCups: number;
  ecoPoints: number;
  campusWeeklyCarbonKg: number;
  campusWeeklyBorrows: number;
  preferences: UserPreferences;
  profile: UserProfile;
}
