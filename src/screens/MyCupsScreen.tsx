import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, QrCode, RotateCcw, X } from 'lucide-react';
import { BorrowedCup, HistoryFilter, ScreenId, StationId } from '../types';
import {
  CUP_SPECS,
  MAX_BORROW_QUOTA,
  formatCountdown,
  formatTimeClock,
  useApp,
} from '../store';
import { QrCodeSvg } from '../components/QrCodeSvg';

interface MyCupsScreenProps {
  onNavigate: (screen: ScreenId) => void;
  onSelectStationOnMap: (stationId: StationId) => void;
  autoOpenQr: boolean;
  onClearAutoOpenQr: () => void;
}

export const MyCupsScreen: React.FC<MyCupsScreenProps> = ({
  onNavigate,
  onSelectStationOnMap,
  autoOpenQr,
  onClearAutoOpenQr,
}) => {
  const {
    state,
    nowMs,
    getStationById,
    cancelReservation,
    pickupReservation,
    returnBorrowedCup,
  } = useApp();

  const [qrOpen, setQrOpen] = useState(false);
  const [returnTarget, setReturnTarget] = useState<BorrowedCup | null>(null);
  const [returnStationId, setReturnStationId] = useState<StationId>(
    state.preferences.defaultStationId
  );
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('all');

  useEffect(() => {
    if (autoOpenQr && state.activeReservation) {
      setQrOpen(true);
      onClearAutoOpenQr();
    }
  }, [autoOpenQr, state.activeReservation, onClearAutoOpenQr]);

  // Escape key closes modals
  useEffect(() => {
    if (!qrOpen && !returnTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQrOpen(false);
        setReturnTarget(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [qrOpen, returnTarget]);

  const activeRes = state.activeReservation;
  const activeResStation = activeRes ? getStationById(activeRes.stationId) : null;
  const activeResCup = activeRes ? CUP_SPECS[activeRes.cupSizeId] : null;
  const remainingMs = activeRes ? Math.max(0, activeRes.expiresAt - nowMs) : 0;

  const carbonSavedKg = (state.personalCups * 0.12).toFixed(2);
  const kmEquivalent = Math.round(state.personalCups * 0.5);

  const filteredHistory = useMemo(() => {
    if (historyFilter === 'all') return state.history;
    return state.history.filter((item) => item.status === historyFilter);
  }, [historyFilter, state.history]);

  const handleConfirmReturn = () => {
    if (!returnTarget) return;
    returnBorrowedCup(returnTarget.id, returnStationId);
    setReturnTarget(null);
  };

  return (
    <div className="flex flex-col min-h-screen md:min-h-0">
      {/* Mobile Sticky App Header (faithful to Stitch) */}
      <header className="md:hidden sticky top-0 z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant px-5 py-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="font-headline text-[18px] leading-6 font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
            我的杯子與紀錄
          </h1>
          <p className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
            CupShare 循杯 · {state.profile.bound ? '已綁定學生證' : '未綁定學生證'}
          </p>
        </div>
        <span className="text-[12px] leading-4 font-medium text-light-on-secondary-container dark:text-dark-on-secondary-container bg-light-secondary-container dark:bg-dark-secondary-container px-3 py-1.5 rounded-full tabular-nums shrink-0 whitespace-nowrap">
          環保積分 {state.ecoPoints} pt
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-5 md:px-8 pt-4 md:pt-6 pb-24 md:pb-12 flex flex-col gap-6">
        {/* Desktop Title Row */}
        <div className="hidden md:flex items-end justify-between gap-6 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-5">
          <div>
            <h1 className="font-headline text-[28px] leading-9 font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
              我的杯子與借還紀錄
            </h1>
            <p className="text-[15px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              {state.profile.bound ? '已綁定學生證' : '尚未綁定學生證'} · {state.profile.studentId}{' '}
              · {state.profile.department}
            </p>
          </div>
          <span className="text-[13px] font-medium text-light-on-secondary-container dark:text-dark-on-secondary-container bg-light-secondary-container dark:bg-dark-secondary-container px-3.5 py-1.5 rounded-full tabular-nums whitespace-nowrap">
            環保積分 {state.ecoPoints} pt
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Active Status + Eco Impact */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            {/* Section 1: Active Reservation & Borrowed Cups */}
            <section aria-labelledby="active-cups-heading" className="flex flex-col gap-2.5">
              <div className="flex items-baseline justify-between gap-3">
                <h2
                  id="active-cups-heading"
                  className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface"
                >
                  目前狀態
                </h2>
                <span className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  已借用 {state.borrowedCups.length} / {MAX_BORROW_QUOTA} 個
                </span>
              </div>

              {/* Pending Reservation Card (Hold) */}
              {activeRes && activeResStation && activeResCup && (
                <article className="w-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-2 border-light-primary dark:border-dark-primary rounded-[20px] p-4 flex flex-col gap-3">
                  <header className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="text-[12px] leading-4 font-medium text-light-primary dark:text-dark-primary tabular-nums">
                        預約保留中 · 剩 {formatCountdown(remainingMs)}
                      </span>
                      <h3 className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                        {activeResCup.name}
                      </h3>
                    </div>
                    <span className="font-mono text-[13px] leading-[18px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                      {activeRes.shortCode}
                    </span>
                  </header>

                  <p className="text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {activeResStation.name} · 請於 {formatTimeClock(activeRes.expiresAt)} 前掃碼取杯
                  </p>

                  <footer className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => setQrOpen(true)}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-4 py-2.5 rounded-[12px] text-[14px] leading-5 font-semibold transition-colors duration-150 hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                    >
                      <QrCode className="w-[18px] h-[18px] shrink-0" />
                      <span>顯示取杯 QR Code</span>
                    </button>
                  </footer>
                </article>
              )}

              {/* Currently Borrowed Cup Cards */}
              {state.borrowedCups.map((cup) => {
                const spec = CUP_SPECS[cup.cupSizeId];
                const st = getStationById(cup.borrowedStationId);
                return (
                  <article
                    key={cup.id}
                    className="w-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-[20px] p-4 flex flex-col gap-3"
                  >
                    <header className="flex items-start justify-between gap-3">
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <h3 className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                          {spec.name}
                        </h3>
                        <p className="text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {cup.borrowedAtLabel} 於{st.name}借出
                        </p>
                      </div>
                      <span className="text-[12px] leading-4 font-medium text-light-on-secondary-container dark:text-dark-on-secondary-container bg-light-secondary-container dark:bg-dark-secondary-container px-2.5 py-1 rounded-full tabular-nums shrink-0 whitespace-nowrap">
                        剩 {cup.daysRemaining} 天歸還
                      </span>
                    </header>

                    <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-light-surface-container dark:border-dark-surface-container-high flex-wrap">
                      <span className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        歸還期限：{cup.dueLabel}
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onSelectStationOnMap(cup.borrowedStationId)}
                          className="text-[12px] leading-4 font-medium text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap cursor-pointer"
                        >
                          查看歸還站點
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReturnStationId(state.preferences.defaultStationId);
                            setReturnTarget(cup);
                          }}
                          className="inline-flex items-center gap-1 text-[12px] leading-4 font-semibold text-light-secondary dark:text-dark-secondary hover:underline whitespace-nowrap cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>模擬歸還</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}

              {/* Empty state */}
              {!activeRes && state.borrowedCups.length === 0 && (
                <div className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-[20px] p-6 text-center flex flex-col items-center gap-3">
                  <p className="text-[15px] font-medium text-light-on-surface dark:text-dark-on-surface">
                    目前沒有借用中或預約保留的杯子
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('reserve')}
                    className="min-h-[44px] px-5 py-2.5 rounded-[12px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
                  >
                    前往預約環保杯
                  </button>
                </div>
              )}
            </section>

            {/* Section 2: Eco-Impact Summary */}
            <section aria-labelledby="impact-heading" className="flex flex-col gap-2.5">
              <h2
                id="impact-heading"
                className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                本學期永續成果
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-[20px] p-4 flex flex-col gap-1">
                  <span className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    累計減塑
                  </span>
                  <p className="font-headline text-[24px] leading-8 font-bold text-light-secondary dark:text-dark-secondary tabular-nums">
                    {state.personalCups} 個
                  </p>
                  <span className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    省下一次性飲料杯
                  </span>
                </div>
                <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-[20px] p-4 flex flex-col gap-1">
                  <span className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    減碳里程
                  </span>
                  <p className="font-headline text-[24px] leading-8 font-bold text-light-primary dark:text-dark-primary tabular-nums">
                    {carbonSavedKg} kg
                  </p>
                  <span className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    約等於少開 {kmEquivalent} 公里車
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: History List */}
          <section aria-labelledby="history-heading" className="lg:col-span-6 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2
                id="history-heading"
                className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                借還紀錄
              </h2>
              <div className="flex items-center gap-1.5" role="radiogroup" aria-label="篩選借還紀錄">
                {(
                  [
                    { id: 'all', label: '全部' },
                    { id: 'returned', label: '已歸還' },
                    { id: 'borrowed', label: '借出' },
                  ] as { id: HistoryFilter; label: string }[]
                ).map((chip) => {
                  const active = historyFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setHistoryFilter(chip.id)}
                      className={`px-3 py-1.5 min-h-[34px] rounded-full text-[12px] leading-4 font-medium border transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                          : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {filteredHistory.map((item) => {
                const spec = CUP_SPECS[item.cupSizeId];
                return (
                  <div
                    key={item.id}
                    className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-[20px] p-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <h3 className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                        {spec.name}
                      </h3>
                      <p className="text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">
                        {item.dateLabel} · {item.actionLabel}
                      </p>
                    </div>
                    <span
                      className={`text-[12px] leading-4 font-medium tabular-nums shrink-0 whitespace-nowrap ${
                        item.status === 'returned'
                          ? 'text-light-secondary dark:text-dark-secondary'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {item.status === 'returned' ? `+${item.points} pt` : '借用中'}
                    </span>
                  </div>
                );
              })}

              {filteredHistory.length === 0 && (
                <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-[20px] p-6 text-center text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  目前沒有符合篩選條件的紀錄
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* QR Pickup Modal */}
      {qrOpen && activeRes && activeResStation && (
        <div
          className="fixed inset-0 z-40 flex items-end md:items-center justify-center bg-light-on-surface/50 backdrop-blur-[2px] p-0 md:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setQrOpen(false);
          }}
        >
          <div className="w-full max-w-[400px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-t-[28px] md:rounded-[28px] p-6 flex flex-col gap-4 border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="qr-modal-title"
                  className="font-headline text-[20px] leading-7 font-semibold text-light-on-surface dark:text-dark-on-surface"
                >
                  取杯憑證 QR Code
                </h2>
                <p className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums mt-0.5">
                  請於 {formatTimeClock(activeRes.expiresAt)} 前至{activeResStation.name}掃碼
                </p>
              </div>
              <button
                type="button"
                aria-label="關閉取杯憑證"
                onClick={() => setQrOpen(false)}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-[20px] p-5 flex flex-col items-center gap-3 border border-light-outline-variant dark:border-dark-outline-variant">
              <div className="w-44 h-44 bg-white p-3 rounded-[16px] border border-light-outline-variant flex items-center justify-center">
                <QrCodeSvg code={activeRes.fullCode} className="w-full h-full text-[#1C1C1A]" />
              </div>
              <div className="text-center">
                <p className="font-mono text-[13px] leading-[18px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  取杯碼：{activeRes.fullCode}
                </p>
                <p className="text-[12px] text-light-primary dark:text-dark-primary tabular-nums mt-0.5">
                  倒數 {formatCountdown(remainingMs)}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  pickupReservation();
                  setQrOpen(false);
                }}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-5 py-2.5 rounded-[12px] text-[14px] font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-[18px] h-[18px]" />
                <span>模擬掃碼取杯</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    cancelReservation();
                    setQrOpen(false);
                  }}
                  className="min-h-[44px] inline-flex items-center justify-center bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-error dark:text-dark-error border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2.5 rounded-[12px] text-[14px] font-semibold hover:bg-light-error-container hover:text-light-on-error-container transition-colors cursor-pointer"
                >
                  取消預約
                </button>
                <button
                  type="button"
                  onClick={() => setQrOpen(false)}
                  className="min-h-[44px] inline-flex items-center justify-center bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2.5 rounded-[12px] text-[14px] font-semibold hover:bg-light-surface-container-high transition-colors cursor-pointer"
                >
                  關閉憑證
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Return Cup Station Picker Modal */}
      {returnTarget && (
        <div
          className="fixed inset-0 z-40 flex items-end md:items-center justify-center bg-light-on-surface/50 backdrop-blur-[2px] p-0 md:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="return-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReturnTarget(null);
          }}
        >
          <div className="w-full max-w-[400px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-t-[28px] md:rounded-[28px] p-6 flex flex-col gap-4 border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="return-modal-title"
                  className="font-headline text-[20px] leading-7 font-semibold text-light-on-surface dark:text-dark-on-surface"
                >
                  選擇歸還站點
                </h2>
                <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {CUP_SPECS[returnTarget.cupSizeId].name} · 甲借乙還，歸還即獲 +10 pt
                </p>
              </div>
              <button
                type="button"
                aria-label="關閉視窗"
                onClick={() => setReturnTarget(null)}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {state.stations.map((st) => {
                const selected = st.id === returnStationId;
                return (
                  <button
                    key={st.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setReturnStationId(st.id)}
                    className={`w-full text-left rounded-[16px] p-3.5 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-secondary dark:border-dark-secondary'
                        : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    <div>
                      <p className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                        {st.name}
                      </p>
                      <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {st.locationNote} · 開放至 {st.closeTime}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleConfirmReturn}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary px-5 py-2.5 rounded-[12px] text-[14px] font-semibold hover:opacity-95 transition-opacity cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>確認歸還並領取 +10 pt</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
