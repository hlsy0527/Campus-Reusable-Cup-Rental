import React from 'react';
import { MapPin, QrCode, Recycle, Settings } from 'lucide-react';
import { ScreenId, StationId } from '../types';
import {
  CUP_SPECS,
  MAX_BORROW_QUOTA,
  formatCountdown,
  formatTimeClock,
  getStationTotal,
  useApp,
} from '../store';

interface HomeScreenProps {
  onNavigate: (screen: ScreenId) => void;
  onSelectStationOnMap: (stationId: StationId) => void;
  onOpenReserveForStation: (stationId: StationId) => void;
  onOpenQrFromHome: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  onSelectStationOnMap,
  onOpenReserveForStation,
  onOpenQrFromHome,
}) => {
  const { state, remainingQuota, nowMs, getStationById, createReservation } = useApp();

  const prefStation = getStationById(state.preferences.defaultStationId);
  const prefCup = CUP_SPECS[state.preferences.defaultCupSizeId];
  const prefCupStock = prefStation.stocks[prefCup.id];
  const activeRes = state.activeReservation;
  const activeResStation = activeRes ? getStationById(activeRes.stationId) : null;
  const activeResCup = activeRes ? CUP_SPECS[activeRes.cupSizeId] : null;
  const activeRemainingMs = activeRes ? Math.max(0, activeRes.expiresAt - nowMs) : 0;

  const nearbyStations = [...state.stations]
    .sort((a, b) => a.walkMin - b.walkMin)
    .slice(0, 2);

  const handleQuickReserve = () => {
    if (activeRes) {
      onOpenQrFromHome();
      return;
    }
    const ok = createReservation(
      prefStation.id,
      prefCup.id,
      state.preferences.defaultHoldMinutes
    );
    if (ok) {
      onOpenQrFromHome();
    }
  };

  return (
    <div className="flex flex-col min-h-screen md:min-h-0">
      {/* Mobile Sticky App Header (faithful to Stitch) */}
      <header className="md:hidden sticky top-0 z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant px-5 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-[16px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
            <Recycle className="w-[22px] h-[22px]" strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <h1 className="font-headline text-[18px] leading-6 font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
              CupShare 循杯
            </h1>
            <p className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              早安，{state.profile.name} · 免費借用 7 天
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[12px] leading-4 font-medium text-light-on-secondary-container dark:text-dark-on-secondary-container bg-light-secondary-container dark:bg-dark-secondary-container px-3 py-1.5 rounded-full tabular-nums whitespace-nowrap">
            可借 {remainingQuota}/{MAX_BORROW_QUOTA}
          </span>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label="個人與系統設定"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant transition-colors duration-150 hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <Settings className="w-[18px] h-[18px]" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-5 md:px-8 pt-6 pb-24 md:pb-12 flex flex-col gap-6">
        {/* Desktop Greeting Row */}
        <div className="hidden md:flex items-end justify-between gap-6 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-5">
          <div>
            <h1 className="font-headline text-[28px] leading-9 font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
              早安，{state.profile.name}
            </h1>
            <p className="text-[15px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              免費借用 7 天 · 免押金 · 校內 4 站甲借乙還
            </p>
          </div>
          <div className="flex items-center gap-4 text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            <span>
              可借額度{' '}
              <strong className="text-light-secondary dark:text-dark-secondary font-semibold">
                {remainingQuota} / {MAX_BORROW_QUOTA}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              環保積分{' '}
              <strong className="text-light-on-surface dark:text-dark-on-surface font-semibold">
                {state.ecoPoints} pt
              </strong>
            </span>
          </div>
        </div>

        {/* Responsive 2-column grid on desktop, single column on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Hero Quick-Reserve Card (Left column on desktop) */}
          <section aria-labelledby="quick-reserve-heading" className="lg:col-span-7">
            <article className="w-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-[20px] p-4 md:p-6 flex flex-col gap-4 md:gap-5">
              <header className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-[12px] leading-4 font-medium text-light-primary dark:text-dark-primary tabular-nums">
                    {activeRes
                      ? `預約保留中 · 剩 ${formatCountdown(activeRemainingMs)}`
                      : '上次常借 · 15 秒快速保留'}
                  </span>
                  <h2
                    id="quick-reserve-heading"
                    className="font-headline text-[20px] md:text-[24px] leading-7 md:leading-8 font-semibold text-light-on-surface dark:text-dark-on-surface text-balance"
                  >
                    {activeRes && activeResCup ? activeResCup.name : prefCup.name}
                  </h2>
                </div>
                <span className="text-[12px] leading-4 font-medium text-light-on-secondary-container dark:text-dark-on-secondary-container bg-light-secondary-container dark:bg-dark-secondary-container px-2.5 py-1 rounded-full tabular-nums shrink-0 whitespace-nowrap">
                  {activeRes ? activeRes.shortCode : `剩 ${prefCupStock} 個`}
                </span>
              </header>

              <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-[12px] p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <MapPin className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                      {activeResStation ? activeResStation.name : prefStation.name}
                    </p>
                    <p className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums mt-0.5">
                      {activeRes
                        ? `請於 ${formatTimeClock(activeRes.expiresAt)} 前掃碼取杯`
                        : `步行約 ${prefStation.walkMin} 分鐘 · ${prefStation.locationNote}`}
                    </p>
                  </div>
                </div>
                <span className="text-[12px] leading-4 font-medium text-light-secondary dark:text-dark-secondary shrink-0 tabular-nums whitespace-nowrap">
                  NT$ 0
                </span>
              </div>

              <footer className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={handleQuickReserve}
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-6 py-3 rounded-[12px] text-[14px] leading-5 font-semibold transition-colors duration-150 hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary cursor-pointer"
                >
                  <QrCode className="w-5 h-5 shrink-0" />
                  <span>
                    {activeRes
                      ? '顯示取杯 QR Code'
                      : `一鍵預約保留 ${state.preferences.defaultHoldMinutes} 分鐘`}
                  </span>
                </button>

                <div className="flex items-center justify-between gap-3 pt-0.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onOpenReserveForStation(prefStation.id)}
                    className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors py-1"
                  >
                    更換其他杯型或時段
                  </button>
                  <span className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    免押金 · 甲借乙還
                  </span>
                </div>
              </footer>
            </article>
          </section>

          {/* Right column on desktop: Nearby Stations + Eco Impact */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Nearby Stations Snapshot */}
            <section aria-labelledby="nearby-heading" className="flex flex-col gap-2.5">
              <div className="flex items-baseline justify-between gap-3">
                <h2
                  id="nearby-heading"
                  className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface"
                >
                  鄰近取杯站點
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('map')}
                  className="text-[12px] leading-4 font-medium text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
                >
                  查看地圖與全部站點
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {nearbyStations.map((station) => (
                  <button
                    key={station.id}
                    type="button"
                    onClick={() => onSelectStationOnMap(station.id)}
                    className="w-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-[20px] p-4 flex items-center justify-between gap-3 transition-colors duration-150 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <h3 className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                        {station.name}
                      </h3>
                      <p className="text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        步行 {station.walkMin} 分鐘 · 開放至 {station.closeTime}
                      </p>
                    </div>
                    <span className="text-[12px] leading-4 font-medium text-light-on-secondary-container dark:text-dark-on-secondary-container bg-light-secondary-container dark:bg-dark-secondary-container px-2.5 py-1 rounded-full tabular-nums shrink-0 whitespace-nowrap">
                      剩 {getStationTotal(station)} 個
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Campus Eco-Impact & Active Status */}
            <section aria-labelledby="campus-impact-heading" className="flex flex-col gap-2.5">
              <div className="flex items-baseline justify-between gap-3">
                <h2
                  id="campus-impact-heading"
                  className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface"
                >
                  校園減塑成果
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('my-cups')}
                  className="text-[12px] leading-4 font-medium text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
                >
                  我的紀錄
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-[20px] p-4 flex flex-col gap-1">
                  <span className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    個人累計減塑
                  </span>
                  <p className="font-headline text-[24px] leading-8 font-bold text-light-secondary dark:text-dark-secondary tabular-nums">
                    {state.personalCups} 杯
                  </p>
                  <span className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    環保積分 {state.ecoPoints} pt
                  </span>
                </div>

                <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-[20px] p-4 flex flex-col gap-1">
                  <span className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    全校本週減碳
                  </span>
                  <p className="font-headline text-[24px] leading-8 font-bold text-light-primary dark:text-dark-primary tabular-nums">
                    {Math.floor(state.campusWeeklyCarbonKg)} kg
                  </p>
                  <span className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    共 {state.campusWeeklyBorrows.toLocaleString()} 次借還
                  </span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};
