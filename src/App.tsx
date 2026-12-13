/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TournamentProvider, useTournament } from './context/TournamentContext';
import { CloudSyncProvider } from './context/CloudSyncContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CloudSheetsDrawer } from './components/CloudSheetsDrawer';
import { AppShell } from './components/AppShell';
import { CreativeResetStudio } from './components/creative-reset/CreativeResetStudio';
import { FootballGamingPrototype } from './game-experience/FootballGamingPrototype';
import { AreneScreen } from './screens/AreneScreen';
import { RolesHubScreen } from './screens/RolesHubScreen';
import { EspaceJoueurScreen } from './screens/EspaceJoueurScreen';
import { EquipesFifaScreen } from './screens/EquipesFifaScreen';
import { TirageScreen } from './screens/TirageScreen';
import { ScoresScreen } from './screens/ScoresScreen';
import { PassQrScreen } from './screens/PassQrScreen';
import { CoffreScreen } from './screens/CoffreScreen';
import { ParisScreen } from './screens/ParisScreen';
import { BoutiqueScreen } from './screens/BoutiqueScreen';
import { CarteFcScreen } from './screens/CarteFcScreen';
import { BattleGeneratorScreen } from './screens/BattleGeneratorScreen';
import { AfficheChampionScreen } from './screens/AfficheChampionScreen';
import { ArbitreScreen } from './screens/ArbitreScreen';
import { OrganisateurScreen } from './screens/OrganisateurScreen';
import { VendeurBdeScreen } from './screens/VendeurBdeScreen';
import { AdminScreen } from './screens/AdminScreen';
import { ConsoleStaffScreen } from './screens/ConsoleStaffScreen';
import { TvBroadcastScreen } from './screens/TvBroadcastScreen';
import { SondageScreen } from './screens/SondageScreen';

function ScreenRouter() {
  const { activeScreen } = useTournament();

  switch (activeScreen) {
    case 'roles':
      return <RolesHubScreen />;
    case 'espace-joueur':
      return <EspaceJoueurScreen />;
    case 'arene':
      return <AreneScreen />;
    case 'equipes':
      return <EquipesFifaScreen />;
    case 'tirage':
      return <TirageScreen />;
    case 'scores':
      return <ScoresScreen />;
    case 'pass':
      return <PassQrScreen />;
    case 'coffre':
      return <CoffreScreen />;
    case 'paris':
      return <ParisScreen />;
    case 'boutique':
      return <BoutiqueScreen />;
    case 'carte-fc':
      return <CarteFcScreen />;
    case 'battle':
      return <BattleGeneratorScreen />;
    case 'champion':
      return <AfficheChampionScreen />;
    case 'arbitre':
      return <ArbitreScreen />;
    case 'organisateur':
      return <OrganisateurScreen />;
    case 'vendeur':
      return <VendeurBdeScreen />;
    case 'admin':
      return <AdminScreen />;
    case 'console':
      return <ConsoleStaffScreen />;
    case 'tv':
      return <TvBroadcastScreen />;
    case 'sondage':
      return <SondageScreen />;
    default:
      return <AreneScreen />;
  }
}

function AppRoot() {
  const [workspaceMode, setWorkspaceMode] = useState<'prototype' | 'engine' | 'dossier'>(() => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    if (mode === 'engine') return 'engine';
    if (mode === 'dossier') return 'dossier';
    return 'prototype';
  });

  if (workspaceMode === 'prototype') {
    return (
      <FootballGamingPrototype
        onOpenEngine={() => setWorkspaceMode('engine')}
        onOpenLegacyDossier={() => setWorkspaceMode('dossier')}
      />
    );
  }

  if (workspaceMode === 'dossier') {
    return <CreativeResetStudio onOpenEngine={() => setWorkspaceMode('engine')} />;
  }

  return (
    <AppShell
      onOpenPrototype={() => setWorkspaceMode('prototype')}
      onOpenDossier={() => setWorkspaceMode('dossier')}
    >
      <ScreenRouter />
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <TournamentProvider>
        <CloudSyncProvider>
          <AppRoot />
          <CloudSheetsDrawer />
        </CloudSyncProvider>
      </TournamentProvider>
    </ErrorBoundary>
  );
}
