import React from 'react';
import { Coffee, Home, Map, Recycle, ScanLine, Settings } from 'lucide-react';
import { ScreenId } from '../types';
import { useApp } from '../store';

interface NavProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

const NAV_ITEMS: { id: ScreenId; label: string; icon: React.FC<{ className?: string; strokeWidth?: number }> }[] = [
  { id: 'home', label: '首頁', icon: Home },
  { id: 'map', label: '站點地圖', icon: Map },
  { id: 'reserve', label: '預約取杯', icon: Coffee },
  { id: 'my-cups', label: '我的杯子', icon: ScanLine },
];

export const BottomNav: React.FC<NavProps> = ({ activeScreen, onNavigate }) => {
  const { state } = useApp();
  const hasReservation = Boolean(state.activeReservation);

  if (activeScreen === 'settings') return null;

  return (
    <nav
      aria-label="主要導覽"
      className="md:hidden fixed bottom-0 left-0 right-0 z-20 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-t border-light-outline-variant dark:border-dark-outline-variant px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeScreen === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[44px] py-1 rounded-lg transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ${
                isActive
                  ? 'text-light-primary dark:text-dark-primary font-semibold'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <div className="relative">
                <Icon className="w-[22px] h-[22px]" strokeWidth={isActive ? 2.25 : 1.75} />
                {id === 'my-cups' && hasReservation && (
                  <span
                    className="sr-only"
                  >
                    有進行中的預約
                  </span>
                )}
              </div>
              <span className="text-[12px] leading-4 mt-0.5 whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export const DesktopHeader: React.FC<NavProps> = ({ activeScreen, onNavigate }) => {
  return (
    <header className="hidden md:block sticky top-0 z-20 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant">
      <div className="max-w-6xl mx-auto px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary rounded-lg"
        >
          <span className="w-8 h-8 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
            <Recycle className="w-[18px] h-[18px]" strokeWidth={2} />
          </span>
          <span className="font-headline text-[18px] font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            CupShare 循杯
          </span>
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav aria-label="桌面版導覽" className="flex items-center gap-6">
          {NAV_ITEMS.map(({ id, label }) => {
            const isActive = activeScreen === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1.5 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary rounded ${
                  isActive
                    ? 'text-light-primary dark:text-dark-primary font-semibold'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-light-primary dark:bg-dark-primary rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (Settings) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label="個人與系統設定"
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ${
              activeScreen === 'settings'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>個人設定</span>
          </button>
        </div>
      </div>
    </header>
  );
};
