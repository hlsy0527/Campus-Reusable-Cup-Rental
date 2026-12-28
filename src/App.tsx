/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AppProvider } from './store';
import { ScreenId, StationId } from './types';
import { BottomNav, DesktopHeader } from './components/Navigation';
import { Toast } from './components/Toast';
import { HomeScreen } from './screens/HomeScreen';
import { StationMapScreen } from './screens/StationMapScreen';
import { ReserveCupScreen } from './screens/ReserveCupScreen';
import { MyCupsScreen } from './screens/MyCupsScreen';
import { SettingsScreen } from './screens/SettingsScreen';

function AppShell() {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('home');
  const [selectedStationId, setSelectedStationId] = useState<StationId>('building-a');
  const [reserveStationId, setReserveStationId] = useState<StationId>('building-a');
  const [autoOpenQr, setAutoOpenQr] = useState(false);

  const navigate = (screen: ScreenId) => {
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSelectStationOnMap = (stationId: StationId) => {
    setSelectedStationId(stationId);
    navigate('map');
  };

  const handleReserveForStation = (stationId: StationId) => {
    setReserveStationId(stationId);
    navigate('reserve');
  };

  const handleOpenQrInMyCups = () => {
    setAutoOpenQr(true);
    navigate('my-cups');
  };

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex flex-col">
      <DesktopHeader activeScreen={activeScreen} onNavigate={navigate} />

      <div className="flex-1">
        {activeScreen === 'home' && (
          <HomeScreen
            onNavigate={navigate}
            onSelectStationOnMap={handleSelectStationOnMap}
            onOpenReserveForStation={handleReserveForStation}
            onOpenQrFromHome={handleOpenQrInMyCups}
          />
        )}

        {activeScreen === 'map' && (
          <StationMapScreen
            selectedStationId={selectedStationId}
            onSelectStation={setSelectedStationId}
            onReserveAtStation={handleReserveForStation}
          />
        )}

        {activeScreen === 'reserve' && (
          <ReserveCupScreen
            initialStationId={reserveStationId}
            onNavigate={navigate}
            onReservedSuccess={handleOpenQrInMyCups}
          />
        )}

        {activeScreen === 'my-cups' && (
          <MyCupsScreen
            onNavigate={navigate}
            onSelectStationOnMap={handleSelectStationOnMap}
            autoOpenQr={autoOpenQr}
            onClearAutoOpenQr={() => setAutoOpenQr(false)}
          />
        )}

        {activeScreen === 'settings' && <SettingsScreen onNavigate={navigate} />}
      </div>

      <BottomNav activeScreen={activeScreen} onNavigate={navigate} />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
