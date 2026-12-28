import React, { useState } from 'react';
import { ArrowLeft, Coffee, MapPin, Moon, Sun, Timer } from 'lucide-react';
import { HoldDuration, ScreenId } from '../types';
import { CUP_ORDER, CUP_SPECS, useApp } from '../store';

interface SettingsScreenProps {
  onNavigate: (screen: ScreenId) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ onNavigate }) => {
  const {
    state,
    getStationById,
    updatePreferences,
    toggleStudentCardBinding,
    resetDemoData,
  } = useApp();

  const [saveLabel, setSaveLabel] = useState<'已儲存' | '已更新'>('已儲存');
  const [confirmUnbindOpen, setConfirmUnbindOpen] = useState(false);

  const flashUpdated = () => {
    setSaveLabel('已更新');
  };

  const cycleStation = () => {
    const idx = state.stations.findIndex((s) => s.id === state.preferences.defaultStationId);
    const next = state.stations[(idx + 1) % state.stations.length];
    updatePreferences({ defaultStationId: next.id });
    flashUpdated();
  };

  const cycleCup = () => {
    const idx = CUP_ORDER.indexOf(state.preferences.defaultCupSizeId);
    const next = CUP_ORDER[(idx + 1) % CUP_ORDER.length];
    updatePreferences({ defaultCupSizeId: next });
    flashUpdated();
  };

  const cycleHold = () => {
    const next: HoldDuration = state.preferences.defaultHoldMinutes === 30 ? 15 : 30;
    updatePreferences({ defaultHoldMinutes: next });
    flashUpdated();
  };

  const toggleTheme = () => {
    updatePreferences({ theme: state.preferences.theme === 'dark' ? 'light' : 'dark' });
    flashUpdated();
  };

  const currentStation = getStationById(state.preferences.defaultStationId);
  const currentCup = CUP_SPECS[state.preferences.defaultCupSizeId];

  return (
    <div className="flex flex-col min-h-screen md:min-h-0">
      {/* Sticky Contextual Header */}
      <header className="sticky top-0 md:top-16 z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant px-5 md:px-8 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              aria-label="返回首頁"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant transition-colors duration-150 hover:bg-light-surface-container cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-[18px] leading-6 font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                個人與系統設定
              </h1>
              <p className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                CupShare 循杯 · 校園借還偏好
              </p>
            </div>
          </div>

          <span className="text-[12px] leading-4 font-medium text-light-secondary dark:text-dark-secondary shrink-0 whitespace-nowrap">
            {saveLabel}
          </span>
        </div>
      </header>

      {/* Main Settings Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-5 md:px-8 pt-6 pb-16 flex flex-col gap-6">
        {/* Identity Block */}
        <article className="w-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-[20px] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
              <span className="font-headline text-[18px] font-semibold">
                {state.profile.avatarChar}
              </span>
            </div>
            <div className="min-w-0">
              <h2 className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {state.profile.name}
              </h2>
              <p className="font-mono text-[13px] leading-[18px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">
                {state.profile.studentId} · {state.profile.department}
              </p>
            </div>
          </div>
          <span
            className={`text-[12px] leading-4 font-medium px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap ${
              state.profile.bound
                ? 'text-light-on-secondary-container dark:text-dark-on-secondary-container bg-light-secondary-container dark:bg-dark-secondary-container'
                : 'text-light-on-error-container dark:text-dark-on-error-container bg-light-error-container dark:bg-dark-error-container'
            }`}
          >
            {state.profile.bound ? '學生證已綁定' : '未綁定'}
          </span>
        </article>

        {/* Section 1: Default Rental Preferences */}
        <section aria-labelledby="pref-heading" className="flex flex-col gap-2.5">
          <h2
            id="pref-heading"
            className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface"
          >
            預設預約偏好
          </h2>

          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-[20px] divide-y divide-light-surface-container dark:divide-dark-surface-container-high overflow-hidden">
            <button
              type="button"
              onClick={cycleStation}
              className="w-full p-4 min-h-[68px] flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <MapPin className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0" />
                <div className="min-w-0">
                  <p className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    預設取杯站點
                  </p>
                  <p className="text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {currentStation.name}
                  </p>
                </div>
              </div>
              <span className="text-[12px] leading-4 font-medium text-light-primary dark:text-dark-primary shrink-0 whitespace-nowrap">
                切換
              </span>
            </button>

            <button
              type="button"
              onClick={cycleCup}
              className="w-full p-4 min-h-[68px] flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Coffee className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0" />
                <div className="min-w-0">
                  <p className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    常用環保杯型
                  </p>
                  <p className="text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {currentCup.name}
                  </p>
                </div>
              </div>
              <span className="text-[12px] leading-4 font-medium text-light-primary dark:text-dark-primary shrink-0 whitespace-nowrap">
                切換
              </span>
            </button>

            <button
              type="button"
              onClick={cycleHold}
              className="w-full p-4 min-h-[68px] flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Timer className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0" />
                <div className="min-w-0">
                  <p className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    預設保留時長
                  </p>
                  <p className="text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {state.preferences.defaultHoldMinutes === 30
                      ? '30 分鐘（逾時自動釋出）'
                      : '15 分鐘（快速取杯）'}
                  </p>
                </div>
              </div>
              <span className="text-[12px] leading-4 font-medium text-light-primary dark:text-dark-primary shrink-0 whitespace-nowrap">
                切換
              </span>
            </button>
          </div>
        </section>

        {/* Section 2: Notifications & Display */}
        <section aria-labelledby="notif-heading" className="flex flex-col gap-2.5">
          <h2
            id="notif-heading"
            className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface"
          >
            提醒與通知
          </h2>

          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-[20px] divide-y divide-light-surface-container dark:divide-dark-surface-container-high overflow-hidden">
            <ToggleRow
              title="預約保留倒數提醒"
              description="取杯截止前 10 分鐘推播通知"
              checked={state.preferences.notifCountdown}
              onToggle={() => {
                updatePreferences({ notifCountdown: !state.preferences.notifCountdown });
                flashUpdated();
              }}
            />
            <ToggleRow
              title="歸還期限到期提醒"
              description="借用第 6 天與到期當日提醒歸還"
              checked={state.preferences.notifDueDate}
              onToggle={() => {
                updatePreferences({ notifDueDate: !state.preferences.notifDueDate });
                flashUpdated();
              }}
            />
            <ToggleRow
              title="站點補杯即時通知"
              description="預設站點缺杯補滿時通知我"
              checked={state.preferences.notifRestock}
              onToggle={() => {
                updatePreferences({ notifRestock: !state.preferences.notifRestock });
                flashUpdated();
              }}
            />
            <div className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                {state.preferences.theme === 'dark' ? (
                  <Moon className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0" />
                ) : (
                  <Sun className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    深色模式
                  </p>
                  <p className="text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {state.preferences.theme === 'dark' ? '已啟用深色外觀' : '使用淺色外觀'}
                  </p>
                </div>
              </div>
              <SwitchButton
                label="切換深色模式"
                checked={state.preferences.theme === 'dark'}
                onToggle={toggleTheme}
              />
            </div>
          </div>
        </section>

        {/* Section 3: Quota Info & Account Action */}
        <section aria-labelledby="account-heading" className="flex flex-col gap-2.5">
          <h2
            id="account-heading"
            className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface"
          >
            借用規範與帳號
          </h2>
          <div className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-[20px] p-4 flex flex-col gap-1">
            <p className="text-[14px] leading-5 text-light-on-surface dark:text-dark-on-surface tabular-nums text-balance">
              目前借用額度：同時最多 2 個（免費 7 天，免押金）
            </p>
            <p className="text-[12px] leading-4 font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              校內任一智慧櫃皆可甲借乙還，歸還前請簡單沖洗。
            </p>
          </div>

          <div className="flex flex-col gap-2 mt-1">
            {state.profile.bound ? (
              <button
                type="button"
                onClick={() => setConfirmUnbindOpen(true)}
                className="w-full min-h-[48px] py-3 px-4 rounded-[12px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-error dark:text-dark-error text-[14px] font-semibold hover:bg-light-error-container hover:text-light-on-error-container dark:hover:bg-dark-error-container dark:hover:text-dark-on-error-container transition-colors cursor-pointer"
              >
                解除學生證綁定
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  toggleStudentCardBinding(true);
                  flashUpdated();
                }}
                className="w-full min-h-[48px] py-3 px-4 rounded-[12px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                重新綁定學生證
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setSaveLabel('已儲存');
              }}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-[12px] text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors cursor-pointer"
            >
              重設示範資料
            </button>
          </div>
        </section>
      </main>

      {/* Inline Unbind Confirmation Dialog */}
      {confirmUnbindOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-light-on-surface/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="unbind-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmUnbindOpen(false);
          }}
        >
          <div className="w-full max-w-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-[24px] p-6 border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
            <div>
              <h2
                id="unbind-dialog-title"
                className="font-headline text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                確定解除學生證綁定？
              </h2>
              <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                解除後將暫時無法預約新杯子，既有借還紀錄與環保積分仍會保留。
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmUnbindOpen(false)}
                className="min-h-[44px] rounded-[12px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[14px] font-semibold cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  toggleStudentCardBinding(false);
                  setConfirmUnbindOpen(false);
                  flashUpdated();
                }}
                className="min-h-[44px] rounded-[12px] bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error text-[14px] font-semibold cursor-pointer"
              >
                確定解除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface ToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ title, description, checked, onToggle }) => (
  <div className="p-4 flex items-center justify-between gap-4">
    <div className="min-w-0">
      <p className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
        {title}
      </p>
      <p className="text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {description}
      </p>
    </div>
    <SwitchButton label={title} checked={checked} onToggle={onToggle} />
  </div>
);

const SwitchButton: React.FC<{ label: string; checked: boolean; onToggle: () => void }> = ({
  label,
  checked,
  onToggle,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onToggle}
    className={`w-12 h-7 rounded-full p-1 transition-colors duration-150 flex items-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
      checked
        ? 'bg-light-primary dark:bg-dark-primary justify-end'
        : 'bg-light-surface-container-highest dark:bg-dark-surface-container-highest justify-start'
    }`}
  >
    <span
      className={`w-5 h-5 rounded-full transition-colors ${
        checked
          ? 'bg-light-on-primary dark:bg-dark-on-primary'
          : 'bg-light-on-surface-variant dark:bg-dark-on-surface-variant'
      }`}
    />
  </button>
);
