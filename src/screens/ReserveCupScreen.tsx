import React, { useEffect, useState } from 'react';
import { Coffee, MapPin, QrCode, Timer } from 'lucide-react';
import { CupSizeId, HoldDuration, ScreenId, StationId } from '../types';
import {
  CUP_ORDER,
  CUP_SPECS,
  MAX_BORROW_QUOTA,
  formatTimeClock,
  getStationTotal,
  useApp,
} from '../store';

interface ReserveCupScreenProps {
  initialStationId: StationId;
  onNavigate: (screen: ScreenId) => void;
  onReservedSuccess: () => void;
}

export const ReserveCupScreen: React.FC<ReserveCupScreenProps> = ({
  initialStationId,
  onNavigate,
  onReservedSuccess,
}) => {
  const { state, remainingQuota, getStationById, createReservation } = useApp();

  const [stationId, setStationId] = useState<StationId>(initialStationId);
  const [cupSizeId, setCupSizeId] = useState<CupSizeId>(state.preferences.defaultCupSizeId);
  const [holdMinutes, setHoldMinutes] = useState<HoldDuration>(
    state.preferences.defaultHoldMinutes
  );

  useEffect(() => {
    setStationId(initialStationId);
  }, [initialStationId]);

  const station = getStationById(stationId);
  const cup = CUP_SPECS[cupSizeId];
  const isReplacing = Boolean(state.activeReservation);
  const canReserveMore = state.profile.bound && remainingQuota > 0;
  const availableStock =
    station.stocks[cupSizeId] +
    (state.activeReservation &&
    state.activeReservation.stationId === stationId &&
    state.activeReservation.cupSizeId === cupSizeId
      ? 1
      : 0);

  const estimatedDeadline = formatTimeClock(Date.now() + holdMinutes * 60 * 1000);

  const handleConfirm = () => {
    const ok = createReservation(stationId, cupSizeId, holdMinutes);
    if (ok) {
      onReservedSuccess();
    }
  };

  return (
    <div className="flex flex-col min-h-screen md:min-h-0">
      {/* Mobile Sticky Header */}
      <header className="md:hidden sticky top-0 z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant px-5 py-3 flex items-center justify-between gap-2">
        <div>
          <h1 className="font-headline text-[18px] leading-6 font-semibold text-light-on-surface dark:text-dark-on-surface">
            預約取杯
          </h1>
          <p className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            CupShare 循杯 · 免費借用 7 天
          </p>
        </div>
        <span className="text-[12px] leading-4 font-medium text-light-on-secondary-container dark:text-dark-on-secondary-container bg-light-secondary-container dark:bg-dark-secondary-container px-3 py-1.5 rounded-full tabular-nums shrink-0 whitespace-nowrap">
          可借 {remainingQuota}/{MAX_BORROW_QUOTA}
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-5 md:px-8 pt-5 md:pt-6 pb-28 md:pb-12 flex flex-col gap-6">
        {/* Desktop Title */}
        <div className="hidden md:flex items-end justify-between gap-6 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-5">
          <div>
            <h1 className="font-headline text-[28px] leading-9 font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
              預約取杯
            </h1>
            <p className="text-[15px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              選擇取杯站點、環保杯型與保留時長，逾時自動釋出不扣點
            </p>
          </div>
          <span className="text-[13px] font-medium text-light-on-secondary-container dark:text-dark-on-secondary-container bg-light-secondary-container dark:bg-dark-secondary-container px-3.5 py-1.5 rounded-full tabular-nums whitespace-nowrap">
            可借 {remainingQuota}/{MAX_BORROW_QUOTA}
          </span>
        </div>

        {/* Notices */}
        {!state.profile.bound && (
          <div className="bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container rounded-[16px] p-4 flex items-center justify-between gap-3">
            <p className="text-[14px] font-medium">學生證尚未綁定，請先前往設定完成綁定。</p>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="text-[13px] font-semibold underline whitespace-nowrap shrink-0"
            >
              前往設定
            </button>
          </div>
        )}

        {state.profile.bound && remainingQuota === 0 && (
          <div className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-[16px] p-4 flex items-center justify-between gap-3">
            <p className="text-[14px] text-light-on-surface dark:text-dark-on-surface">
              目前已借滿 2 個環保杯，歸還任一杯即可繼續預約。
            </p>
            <button
              type="button"
              onClick={() => onNavigate('my-cups')}
              className="text-[13px] font-semibold text-light-primary dark:text-dark-primary underline whitespace-nowrap shrink-0"
            >
              前往歸還
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form Column */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Step 1: Station */}
            <section aria-labelledby="step-station-heading" className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="step-station-heading"
                  className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface flex items-center gap-2"
                >
                  <MapPin className="w-4 h-4 text-light-primary dark:text-dark-primary" />
                  <span>1. 選擇取杯站點</span>
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {state.stations.map((st) => {
                  const selected = st.id === stationId;
                  const total = getStationTotal(st);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setStationId(st.id)}
                      className={`text-left rounded-[16px] p-3.5 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                        selected
                          ? 'bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-primary dark:border-dark-primary'
                          : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                          {st.name}
                        </span>
                        <span className="text-[12px] font-medium text-light-secondary dark:text-dark-secondary tabular-nums shrink-0 whitespace-nowrap">
                          剩 {total}
                        </span>
                      </div>
                      <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums mt-1">
                        步行 {st.walkMin} 分鐘 · 開放至 {st.closeTime}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Cup Size */}
            <section aria-labelledby="step-cup-heading" className="flex flex-col gap-2.5">
              <h2
                id="step-cup-heading"
                className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface flex items-center gap-2"
              >
                <Coffee className="w-4 h-4 text-light-primary dark:text-dark-primary" />
                <span>2. 選擇環保杯型</span>
              </h2>

              <div className="flex flex-col gap-2.5">
                {CUP_ORDER.map((id) => {
                  const spec = CUP_SPECS[id];
                  const stock =
                    station.stocks[id] +
                    (state.activeReservation &&
                    state.activeReservation.stationId === stationId &&
                    state.activeReservation.cupSizeId === id
                      ? 1
                      : 0);
                  const selected = id === cupSizeId;
                  const outOfStock = stock <= 0;
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={outOfStock}
                      aria-pressed={selected}
                      onClick={() => setCupSizeId(id)}
                      className={`w-full text-left rounded-[16px] p-4 flex items-center justify-between gap-3 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                        outOfStock
                          ? 'opacity-50 cursor-not-allowed bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant'
                          : selected
                          ? 'bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-primary dark:border-dark-primary cursor-pointer'
                          : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer'
                      }`}
                    >
                      <div className="min-w-0">
                        <h3 className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                          {spec.name}
                        </h3>
                        <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                          {spec.subtitle}
                        </p>
                        <p className="text-[12px] text-light-on-surface-variant/80 dark:text-dark-on-surface-variant/80 mt-0.5">
                          {spec.material}
                        </p>
                      </div>
                      <span
                        className={`text-[12px] font-medium px-2.5 py-1 rounded-full tabular-nums shrink-0 whitespace-nowrap ${
                          outOfStock
                            ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
                            : 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                        }`}
                      >
                        {outOfStock ? '缺杯' : `剩 ${stock} 個`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 3: Hold Duration */}
            <section aria-labelledby="step-hold-heading" className="flex flex-col gap-2.5">
              <h2
                id="step-hold-heading"
                className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface flex items-center gap-2"
              >
                <Timer className="w-4 h-4 text-light-primary dark:text-dark-primary" />
                <span>3. 保留時長</span>
              </h2>

              <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="選擇保留時長">
                {([15, 30] as HoldDuration[]).map((mins) => {
                  const active = holdMinutes === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setHoldMinutes(mins)}
                      className={`rounded-[16px] p-3.5 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                        active
                          ? 'bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-primary dark:border-dark-primary'
                          : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                      }`}
                    >
                      <p className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {mins} 分鐘
                      </p>
                      <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                        {mins === 15 ? '快速取杯' : '逾時自動釋出'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Summary Confirmation Card */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-[20px] p-5 flex flex-col gap-4">
              <div>
                <span className="text-[12px] font-medium text-light-primary dark:text-dark-primary">
                  {isReplacing ? '將取代目前進行中的預約' : '預約內容確認'}
                </span>
                <h2 className="font-headline text-[20px] leading-7 font-semibold text-light-on-surface dark:text-dark-on-surface mt-0.5">
                  {cup.name}
                </h2>
              </div>

              <dl className="flex flex-col gap-2.5 text-[14px] border-t border-b border-light-surface-container dark:border-dark-surface-container-high py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">取杯站點</dt>
                  <dd className="font-medium text-light-on-surface dark:text-dark-on-surface text-right">
                    {station.name}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">櫃位位置</dt>
                  <dd className="font-medium text-light-on-surface dark:text-dark-on-surface text-right">
                    {station.locationNote}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">取杯截止</dt>
                  <dd className="font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    約 {estimatedDeadline} 前（保留 {holdMinutes} 分鐘）
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">借用費用</dt>
                  <dd className="font-semibold text-light-secondary dark:text-dark-secondary tabular-nums">
                    NT$ 0 · 免費 7 天
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                disabled={!canReserveMore || availableStock <= 0}
                onClick={handleConfirm}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-6 py-3 rounded-[12px] text-[14px] leading-5 font-semibold transition-colors duration-150 hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <QrCode className="w-5 h-5 shrink-0" />
                <span>{isReplacing ? '確認更換並取得 QR Code' : `確認預約保留 ${holdMinutes} 分鐘`}</span>
              </button>

              <p className="text-[12px] leading-4 text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
                免押金 · 校內任一智慧櫃皆可甲借乙還
              </p>
            </article>
          </aside>
        </div>
      </main>
    </div>
  );
};
