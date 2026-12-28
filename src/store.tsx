import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppState,
  BorrowedCup,
  CupSizeId,
  CupSpec,
  HistoryRecord,
  HoldDuration,
  Reservation,
  Station,
  StationId,
  UserPreferences,
} from './types';

export const MAX_BORROW_QUOTA = 2;
const STORAGE_KEY = 'cupshare_app_state_v1';

export const CUP_SPECS: Record<CupSizeId, CupSpec> = {
  s350: {
    id: 's350',
    shortLabel: '350ml 輕巧',
    capacityLabel: '350ml',
    name: '350ml 輕巧隨行杯',
    subtitle: '適合美式咖啡與小容量飲品，輕量好攜帶',
    material: '食品級 304 不鏽鋼 · 防漏旋蓋',
  },
  s500: {
    id: 's500',
    shortLabel: '500ml 隔熱',
    capacityLabel: '500ml',
    name: '500ml 隔熱不鏽鋼杯',
    subtitle: '校內最常借用款，保溫保冰約 4 小時',
    material: '雙層真空不鏽鋼 · 矽膠防滑杯套',
  },
  s660: {
    id: 's660',
    shortLabel: '660ml 大杯',
    capacityLabel: '660ml',
    name: '660ml 手搖大杯',
    subtitle: '相容校內外手搖大杯容量與粗吸管口',
    material: 'Tritan 透明杯身 · 耐熱防摔',
  },
};

export const CUP_ORDER: CupSizeId[] = ['s350', 's500', 's660'];

export const INITIAL_STATIONS: Station[] = [
  {
    id: 'building-a',
    name: '綜合教學大樓 A 區',
    locationNote: '一樓大廳電梯旁',
    walkMin: 3,
    closeTime: '21:30',
    stocks: { s350: 6, s500: 12, s660: 4 },
    tags: ['nearest', 'late-hours'],
    pinPos: { left: '20%', top: '24%' },
  },
  {
    id: 'cafeteria',
    name: '學生餐廳入口',
    locationNote: '自助餐檯左側',
    walkMin: 5,
    closeTime: '20:00',
    stocks: { s350: 9, s500: 15, s660: 8 },
    tags: ['nearest', 'large-cup'],
    pinPos: { left: '75%', top: '22%' },
  },
  {
    id: 'library',
    name: '總圖書館 B1',
    locationNote: '自習室飲水機旁',
    walkMin: 6,
    closeTime: '22:00',
    stocks: { s350: 11, s500: 7, s660: 3 },
    tags: ['late-hours'],
    pinPos: { left: '23%', top: '74%' },
  },
  {
    id: 'management',
    name: '管理學院中庭',
    locationNote: '咖啡吧台旁循環櫃',
    walkMin: 8,
    closeTime: '19:30',
    stocks: { s350: 4, s500: 10, s660: 5 },
    tags: ['large-cup'],
    pinPos: { left: '76%', top: '73%' },
  },
];

function createInitialState(): AppState {
  const now = Date.now();
  return {
    stations: INITIAL_STATIONS.map((s) => ({ ...s, stocks: { ...s.stocks } })),
    activeReservation: {
      id: 'res-initial',
      shortCode: 'CS-0842',
      fullCode: 'CS-2026-0842',
      stationId: 'building-a',
      cupSizeId: 's500',
      holdMinutes: 30,
      createdAt: now - (5 * 60 + 42) * 1000,
      expiresAt: now + (24 * 60 + 18) * 1000,
    },
    borrowedCups: [
      {
        id: 'borrow-initial',
        cupSizeId: 's660',
        borrowedAtLabel: '12/08',
        borrowedStationId: 'cafeteria',
        dueLabel: '12/15 21:30',
        daysRemaining: 5,
      },
    ],
    history: [
      {
        id: 'hist-1',
        cupSizeId: 's500',
        dateLabel: '12/06',
        stationId: 'library',
        actionLabel: '總圖書館 B1 歸還',
        status: 'returned',
        points: 10,
      },
      {
        id: 'hist-2',
        cupSizeId: 's350',
        dateLabel: '12/02',
        stationId: 'management',
        actionLabel: '管理學院中庭歸還',
        status: 'returned',
        points: 10,
      },
      {
        id: 'hist-3',
        cupSizeId: 's500',
        dateLabel: '11/28',
        stationId: 'building-a',
        actionLabel: '綜合教學大樓 A 區歸還',
        status: 'returned',
        points: 10,
      },
    ],
    personalCups: 18,
    ecoPoints: 180,
    campusWeeklyCarbonKg: 412,
    campusWeeklyBorrows: 3430,
    preferences: {
      defaultStationId: 'building-a',
      defaultCupSizeId: 's500',
      defaultHoldMinutes: 30,
      notifCountdown: true,
      notifDueDate: true,
      notifRestock: false,
      theme: 'light',
    },
    profile: {
      name: '林同學',
      avatarChar: '林',
      studentId: 'B11209042',
      department: '資管系',
      bound: true,
    },
  };
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.stations) || !parsed.preferences || !parsed.profile) {
      return createInitialState();
    }
    // Ensure expired reservation is cleaned cleanly on load
    if (parsed.activeReservation && parsed.activeReservation.expiresAt <= Date.now()) {
      const res = parsed.activeReservation;
      parsed.stations = parsed.stations.map((st) =>
        st.id === res.stationId
          ? { ...st, stocks: { ...st.stocks, [res.cupSizeId]: st.stocks[res.cupSizeId] + 1 } }
          : st
      );
      parsed.activeReservation = null;
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

export function getStationTotal(station: Station): number {
  return station.stocks.s350 + station.stocks.s500 + station.stocks.s660;
}

export function formatTimeClock(ts: number): string {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatMonthDay(ts: number): string {
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${mm}/${dd}`;
}

export function formatCountdown(msRemaining: number): string {
  const totalSec = Math.max(0, Math.floor(msRemaining / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

interface ToastState {
  message: string;
  tone: 'success' | 'info' | 'error';
  id: number;
}

interface AppContextValue {
  state: AppState;
  remainingQuota: number;
  totalCampusCups: number;
  nowMs: number;
  toast: ToastState | null;
  clearToast: () => void;
  getStationById: (id: StationId) => Station;
  createReservation: (stationId: StationId, cupSizeId: CupSizeId, holdMinutes: HoldDuration) => boolean;
  cancelReservation: () => void;
  pickupReservation: () => void;
  returnBorrowedCup: (borrowId: string, returnStationId: StationId) => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  toggleStudentCardBinding: (bound: boolean) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadState());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, tone: ToastState['tone'] = 'success') => {
    setToast({ message, tone, id: Date.now() });
  }, []);

  const clearToast = useCallback(() => {
    setToast(null);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Apply dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.preferences.theme]);

  // Tick every second when there is an active reservation
  useEffect(() => {
    if (!state.activeReservation) return;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (state.activeReservation && state.activeReservation.expiresAt <= current) {
        setState((prev) => {
          if (!prev.activeReservation) return prev;
          const res = prev.activeReservation;
          return {
            ...prev,
            stations: prev.stations.map((st) =>
              st.id === res.stationId
                ? { ...st, stocks: { ...st.stocks, [res.cupSizeId]: st.stocks[res.cupSizeId] + 1 } }
                : st
            ),
            activeReservation: null,
          };
        });
        showToast('預約保留時間已屆滿，杯子已自動釋出', 'info');
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.activeReservation, showToast]);

  // Auto dismiss toast
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const remainingQuota = Math.max(0, MAX_BORROW_QUOTA - state.borrowedCups.length);
  const totalCampusCups = useMemo(
    () => state.stations.reduce((sum, s) => sum + getStationTotal(s), 0),
    [state.stations]
  );

  const getStationById = useCallback(
    (id: StationId) => state.stations.find((s) => s.id === id) ?? state.stations[0],
    [state.stations]
  );

  const createReservation = useCallback(
    (stationId: StationId, cupSizeId: CupSizeId, holdMinutes: HoldDuration): boolean => {
      if (!state.profile.bound) {
        showToast('請先於設定頁面綁定學生證後再預約', 'error');
        return false;
      }
      if (state.borrowedCups.length >= MAX_BORROW_QUOTA) {
        showToast('目前已達借用上限 2 個，請先歸還後再預約', 'error');
        return false;
      }
      const targetStation = state.stations.find((s) => s.id === stationId);
      if (!targetStation) return false;
      const effectiveStock =
        targetStation.stocks[cupSizeId] +
        (state.activeReservation &&
        state.activeReservation.stationId === stationId &&
        state.activeReservation.cupSizeId === cupSizeId
          ? 1
          : 0);

      if (effectiveStock <= 0) {
        showToast('此站該杯型目前缺貨，請選擇其他杯型或站點', 'error');
        return false;
      }

      const now = Date.now();
      const randNum = String(Math.floor(1000 + Math.random() * 8999));
      const newReservation: Reservation = {
        id: `res-${now}`,
        shortCode: `CS-${randNum}`,
        fullCode: `CS-2026-${randNum}`,
        stationId,
        cupSizeId,
        holdMinutes,
        createdAt: now,
        expiresAt: now + holdMinutes * 60 * 1000,
      };

      setState((prev) => {
        const prevRes = prev.activeReservation;
        const nextStations = prev.stations.map((st) => {
          const nextStocks = { ...st.stocks };
          if (prevRes && prevRes.stationId === st.id) {
            nextStocks[prevRes.cupSizeId] += 1;
          }
          if (st.id === stationId) {
            nextStocks[cupSizeId] = Math.max(0, nextStocks[cupSizeId] - 1);
          }
          return { ...st, stocks: nextStocks };
        });

        return {
          ...prev,
          stations: nextStations,
          activeReservation: newReservation,
        };
      });
      setNowMs(now);
      showToast(`已為您保留 ${CUP_SPECS[cupSizeId].capacityLabel}（${holdMinutes} 分鐘）`, 'success');
      return true;
    },
    [state.activeReservation, state.borrowedCups.length, state.profile.bound, state.stations, showToast]
  );

  const cancelReservation = useCallback(() => {
    setState((prev) => {
      if (!prev.activeReservation) return prev;
      const res = prev.activeReservation;
      return {
        ...prev,
        stations: prev.stations.map((st) =>
          st.id === res.stationId
            ? { ...st, stocks: { ...st.stocks, [res.cupSizeId]: st.stocks[res.cupSizeId] + 1 } }
            : st
        ),
        activeReservation: null,
      };
    });
    showToast('已取消預約，杯子已釋出回站點', 'info');
  }, [showToast]);

  const pickupReservation = useCallback(() => {
    setState((prev) => {
      if (!prev.activeReservation) return prev;
      const res = prev.activeReservation;
      const now = Date.now();
      const dueDate = now + 7 * 24 * 60 * 60 * 1000;
      const station = prev.stations.find((s) => s.id === res.stationId);
      const newBorrow: BorrowedCup = {
        id: `borrow-${now}`,
        cupSizeId: res.cupSizeId,
        borrowedAtLabel: formatMonthDay(now),
        borrowedStationId: res.stationId,
        dueLabel: `${formatMonthDay(dueDate)} ${station?.closeTime ?? '21:30'}`,
        daysRemaining: 7,
      };
      const newHistory: HistoryRecord = {
        id: `hist-borrow-${now}`,
        cupSizeId: res.cupSizeId,
        dateLabel: formatMonthDay(now),
        stationId: res.stationId,
        actionLabel: `${station?.name ?? ''} 借出`,
        status: 'borrowed',
        points: 0,
      };
      return {
        ...prev,
        activeReservation: null,
        borrowedCups: [newBorrow, ...prev.borrowedCups],
        history: [newHistory, ...prev.history],
        campusWeeklyBorrows: prev.campusWeeklyBorrows + 1,
      };
    });
    showToast('掃碼取杯成功！免費借用 7 天已開始計算', 'success');
  }, [showToast]);

  const returnBorrowedCup = useCallback(
    (borrowId: string, returnStationId: StationId) => {
      setState((prev) => {
        const cup = prev.borrowedCups.find((b) => b.id === borrowId);
        if (!cup) return prev;
        const station = prev.stations.find((s) => s.id === returnStationId);
        const now = Date.now();
        const newHistory: HistoryRecord = {
          id: `hist-return-${now}`,
          cupSizeId: cup.cupSizeId,
          dateLabel: formatMonthDay(now),
          stationId: returnStationId,
          actionLabel: `${station?.name ?? ''} 歸還`,
          status: 'returned',
          points: 10,
        };
        return {
          ...prev,
          borrowedCups: prev.borrowedCups.filter((b) => b.id !== borrowId),
          stations: prev.stations.map((st) =>
            st.id === returnStationId
              ? { ...st, stocks: { ...st.stocks, [cup.cupSizeId]: st.stocks[cup.cupSizeId] + 1 } }
              : st
          ),
          history: [newHistory, ...prev.history],
          personalCups: prev.personalCups + 1,
          ecoPoints: prev.ecoPoints + 10,
          campusWeeklyCarbonKg: Math.round((prev.campusWeeklyCarbonKg + 0.12) * 100) / 100,
          campusWeeklyBorrows: prev.campusWeeklyBorrows + 1,
        };
      });
      showToast('歸還完成！已獲得 +10 環保積分', 'success');
    },
    [showToast]
  );

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const toggleStudentCardBinding = useCallback(
    (bound: boolean) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, bound },
      }));
      showToast(bound ? '已重新綁定學生證，可開始借用' : '已解除學生證綁定', bound ? 'success' : 'info');
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    setNowMs(Date.now());
    showToast('已重設為預設示範狀態', 'info');
  }, [showToast]);

  const value: AppContextValue = {
    state,
    remainingQuota,
    totalCampusCups,
    nowMs,
    toast,
    clearToast,
    getStationById,
    createReservation,
    cancelReservation,
    pickupReservation,
    returnBorrowedCup,
    updatePreferences,
    toggleStudentCardBinding,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
