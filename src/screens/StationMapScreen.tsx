import React, { useMemo, useState } from 'react';
import { Coffee } from 'lucide-react';
import { FilterTag, StationId } from '../types';
import { CUP_ORDER, CUP_SPECS, getStationTotal, useApp } from '../store';

interface StationMapScreenProps {
  selectedStationId: StationId;
  onSelectStation: (id: StationId) => void;
  onReserveAtStation: (id: StationId) => void;
}

const FILTERS: { id: FilterTag; label: string }[] = [
  { id: 'all', label: '全部站點' },
  { id: 'nearest', label: '步行 5 分內' },
  { id: 'large-cup', label: '660ml 充足' },
  { id: 'late-hours', label: '21:00 後開放' },
];

export const StationMapScreen: React.FC<StationMapScreenProps> = ({
  selectedStationId,
  onSelectStation,
  onReserveAtStation,
}) => {
  const { state, totalCampusCups } = useApp();
  const [filter, setFilter] = useState<FilterTag>('all');

  const filteredStations = useMemo(() => {
    if (filter === 'all') return state.stations;
    return state.stations.filter((st) => st.tags.includes(filter));
  }, [filter, state.stations]);

  const activeStation =
    state.stations.find((s) => s.id === selectedStationId) ?? state.stations[0];

  const handleFilterChange = (nextFilter: FilterTag) => {
    setFilter(nextFilter);
    if (nextFilter !== 'all') {
      const matches = state.stations.filter((st) => st.tags.includes(nextFilter));
      if (matches.length > 0 && !matches.some((m) => m.id === selectedStationId)) {
        onSelectStation(matches[0].id);
      }
    }
  };

  return (
    <div className="flex flex-col min-h-screen md:min-h-0">
      {/* Mobile Sticky Header (faithful to Stitch) */}
      <header className="md:hidden sticky top-0 z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant px-5 pt-3 pb-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-headline text-[18px] leading-6 font-semibold text-light-on-surface dark:text-dark-on-surface">
              站點地圖與庫存
            </h1>
            <p className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              CupShare 循杯 · 校內 4 站即時同步
            </p>
          </div>
          <span className="text-[12px] leading-4 font-medium text-light-on-secondary-container dark:text-dark-on-secondary-container bg-light-secondary-container dark:bg-dark-secondary-container px-3 py-1.5 rounded-full tabular-nums shrink-0 whitespace-nowrap">
            總餘杯 {totalCampusCups} 個
          </span>
        </div>

        {/* Filter Chips */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
          role="radiogroup"
          aria-label="站點篩選條件"
        >
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleFilterChange(f.id)}
                className={`shrink-0 inline-flex items-center px-4 py-1.5 min-h-[36px] rounded-full text-[12px] leading-4 font-medium border transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                    : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-5 md:px-8 pt-4 md:pt-6 pb-24 md:pb-12 flex flex-col gap-5 md:gap-6">
        {/* Desktop Title + Filters */}
        <div className="hidden md:flex items-end justify-between gap-6 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-5">
          <div>
            <h1 className="font-headline text-[28px] leading-9 font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
              站點地圖與即時庫存
            </h1>
            <p className="text-[15px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 tabular-nums">
              校內 4 站即時同步 · 總餘杯 {totalCampusCups} 個
            </p>
          </div>
          <div className="flex items-center gap-2" role="radiogroup" aria-label="站點篩選條件">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleFilterChange(f.id)}
                  className={`px-4 py-2 rounded-full text-[13px] font-medium border transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                      : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 items-start">
          {/* Left Column: Map + Selected Detail */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Interactive Campus Map Card */}
            <section
              aria-label="校園站點地圖"
              className="relative w-full h-56 md:h-80 rounded-[20px] overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container"
            >
              {/* Vector Campus Map Background (faithful to Stitch SVG) */}
              <svg viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
                <rect width="360" height="220" className="fill-light-surface-container-low dark:fill-dark-surface-container" />
                <path
                  d="M0 115 Q 110 105, 180 118 T 360 110"
                  fill="none"
                  className="stroke-light-surface-container-high dark:stroke-dark-surface-container-high"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                <path
                  d="M175 0 Q 182 95, 170 220"
                  fill="none"
                  className="stroke-light-surface-container-high dark:stroke-dark-surface-container-high"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d="M60 45 L 295 175"
                  fill="none"
                  className="stroke-light-surface-container-high dark:stroke-dark-surface-container-high"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                {/* Campus Buildings */}
                <rect
                  x="34"
                  y="28"
                  width="76"
                  height="44"
                  rx="8"
                  className="fill-light-surface-container-high dark:fill-dark-surface-container-highest stroke-light-outline-variant dark:stroke-dark-outline-variant"
                  strokeWidth="1"
                />
                <rect
                  x="225"
                  y="24"
                  width="88"
                  height="48"
                  rx="8"
                  className="fill-light-surface-container-high dark:fill-dark-surface-container-highest stroke-light-outline-variant dark:stroke-dark-outline-variant"
                  strokeWidth="1"
                />
                <rect
                  x="42"
                  y="142"
                  width="84"
                  height="48"
                  rx="8"
                  className="fill-light-surface-container-high dark:fill-dark-surface-container-highest stroke-light-outline-variant dark:stroke-dark-outline-variant"
                  strokeWidth="1"
                />
                <rect
                  x="232"
                  y="140"
                  width="86"
                  height="46"
                  rx="8"
                  className="fill-light-surface-container-high dark:fill-dark-surface-container-highest stroke-light-outline-variant dark:stroke-dark-outline-variant"
                  strokeWidth="1"
                />
                {/* Central Plaza Circle */}
                <circle
                  cx="176"
                  cy="114"
                  r="22"
                  className="fill-light-surface-container dark:fill-dark-surface-container-high stroke-light-outline-variant dark:stroke-dark-outline-variant"
                  strokeWidth="1"
                />
              </svg>

              {/* Current User Location Dot */}
              <div className="absolute left-[47%] top-[49%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none">
                <span className="w-3.5 h-3.5 rounded-full bg-light-secondary dark:bg-dark-secondary border-2 border-light-surface-container-lowest dark:border-dark-surface" />
                <span className="text-[11px] leading-4 font-medium text-light-on-surface dark:text-dark-on-surface bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-low/90 px-1.5 py-0.5 rounded mt-0.5 whitespace-nowrap">
                  目前位置
                </span>
              </div>

              {/* Station Pins */}
              {state.stations.map((station) => {
                const total = getStationTotal(station);
                const isSelected = station.id === activeStation.id;
                const isFilteredOut =
                  filter !== 'all' && !station.tags.includes(filter);

                return (
                  <button
                    key={station.id}
                    type="button"
                    onClick={() => onSelectStation(station.id)}
                    aria-label={`選擇${station.name}，剩 ${total} 個`}
                    aria-pressed={isSelected}
                    style={{ left: station.pinPos.left, top: station.pinPos.top }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded-full border text-[12px] leading-4 font-medium tabular-nums transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                      isSelected
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary scale-105 z-10 shadow-sm'
                        : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
                    } ${isFilteredOut && !isSelected ? 'opacity-40' : 'opacity-100'}`}
                  >
                    <Coffee
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected
                          ? ''
                          : 'text-light-secondary dark:text-dark-secondary'
                      }`}
                    />
                    <span>{total}</span>
                  </button>
                );
              })}
            </section>

            {/* Selected Station Detail & Cup Breakdown Card */}
            <article className="w-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-[20px] p-4 md:p-5 flex flex-col gap-4">
              <header className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <h2 className="text-[16px] md:text-[18px] leading-6 font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {activeStation.name}
                  </h2>
                  <p className="text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums text-balance">
                    {activeStation.locationNote} · 步行 {activeStation.walkMin} 分鐘 · 開放至{' '}
                    {activeStation.closeTime}
                  </p>
                </div>
                <span className="text-[12px] leading-4 font-medium text-light-on-secondary-container dark:text-dark-on-secondary-container bg-light-secondary-container dark:bg-dark-secondary-container px-2.5 py-1 rounded-full tabular-nums shrink-0 whitespace-nowrap">
                  剩 {getStationTotal(activeStation)} 個
                </span>
              </header>

              {/* 3-Column Cup Inventory Breakdown */}
              <div className="grid grid-cols-3 gap-2">
                {CUP_ORDER.map((cupId) => {
                  const spec = CUP_SPECS[cupId];
                  const count = activeStation.stocks[cupId];
                  return (
                    <div
                      key={cupId}
                      className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-[12px] p-2.5 md:p-3 flex flex-col items-center gap-0.5"
                    >
                      <span className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                        {spec.shortLabel}
                      </span>
                      <span
                        className={`text-[16px] leading-[22px] font-semibold tabular-nums ${
                          count === 0
                            ? 'text-light-error dark:text-dark-error'
                            : 'text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {count} 個
                      </span>
                    </div>
                  );
                })}
              </div>

              <footer className="flex items-center justify-between gap-3 pt-0.5">
                <span className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  可保留 {state.preferences.defaultHoldMinutes} 分鐘
                </span>
                <button
                  type="button"
                  onClick={() => onReserveAtStation(activeStation.id)}
                  className="min-h-[44px] inline-flex items-center justify-center bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-5 py-2.5 rounded-[12px] text-[14px] leading-5 font-semibold transition-colors duration-150 hover:bg-light-primary-container dark:hover:bg-dark-primary-container dark:hover:text-dark-on-primary-container cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                >
                  前往預約此站
                </button>
              </footer>
            </article>
          </div>

          {/* Right Column: All Campus Stations List */}
          <section aria-labelledby="all-stations-heading" className="lg:col-span-5 flex flex-col gap-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <h2
                id="all-stations-heading"
                className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                各站點即時餘杯
              </h2>
              <span className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                顯示 {filteredStations.length} 個站點
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {filteredStations.map((station) => {
                const isSelected = station.id === activeStation.id;
                const total = getStationTotal(station);
                return (
                  <button
                    key={station.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectStation(station.id)}
                    className={`w-full text-left rounded-[20px] p-4 flex items-center justify-between gap-3 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                      isSelected
                        ? 'bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-primary dark:border-dark-primary'
                        : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <h3 className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                        {station.name}
                      </h3>
                      <p className="text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        步行 {station.walkMin} 分鐘 · 開放至 {station.closeTime}
                      </p>
                    </div>
                    <span className="text-[12px] leading-4 font-medium text-light-secondary dark:text-dark-secondary tabular-nums shrink-0 whitespace-nowrap">
                      剩 {total} 個
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
