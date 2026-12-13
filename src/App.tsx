/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TournamentProvider, useTournament } from './context/TournamentContext';
import { AppShell } from './components/AppShell';
import { CreativeResetStudio } from './components/creative-reset/CreativeResetStudio';
import { AreneScreen } from './screens/AreneScreen';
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
import { ConsoleStaffScreen } from './screens/ConsoleStaffScreen';
import { TvBroadcastScreen } from './screens/TvBroadcastScreen';

function ScreenRouter() {
  const { activeScreen } = useTournament();

  switch (activeScreen) {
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
    case 'console':
      return <ConsoleStaffScreen />;
    case 'tv':
      return <TvBroadcastScreen />;
    default:
      return <AreneScreen />;
  }
}

function AppRoot() {
  const [workspaceMode, setWorkspaceMode] = useState<'engine' | 'dossier'>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('mode') === 'dossier' ? 'dossier' : 'engine';
  });

  if (workspaceMode === 'dossier') {
    return <CreativeResetStudio onOpenEngine={() => setWorkspaceMode('engine')} />;
  }

  return (
    <AppShell onOpenDossier={() => setWorkspaceMode('dossier')}>
      <ScreenRouter />
    </AppShell>
  );
}

export default function App() {
  return (
    <TournamentProvider>
      <AppRoot />
    </TournamentProvider>
  );
}
