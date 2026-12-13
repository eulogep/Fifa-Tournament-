import React, { useMemo, useState } from 'react';
import { useTournament } from '../context/TournamentContext';

export function PassQrScreen() {
  const { state, activePlayer, getPlayerClub, updateActivePlayerProfile, showToast } = useTournament();
  const [qrSeed, setQrSeed] = useState(1);

  const playerClub = getPlayerClub(activePlayer.id);

  // Deterministic pseudo-QR matrix that responds to pseudo, room, club, and seed
  const qrModules = useMemo(() => {
    const key = `${activePlayer.pseudo}-${activePlayer.room}-${playerClub?.id ?? 'none'}-${qrSeed}`;
    let hash = 0;
    for (let i = 0; i < key.length; i += 1) {
      hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
    }
    const cells: { x: number; y: number }[] = [];
    for (let y = 1; y < 20; y += 1) {
      for (let x = 1; x < 20; x += 1) {
        const inTopLeft = x <= 8 && y <= 8;
        const inTopRight = x >= 12 && y <= 8;
        const inBottomLeft = x <= 8 && y >= 12;
        if (inTopLeft || inTopRight || inBottomLeft) continue;
        const bit = ((hash >>> ((x * 7 + y * 13) % 28)) ^ (x * y + qrSeed)) & 1;
        if (bit === 1) {
          cells.push({ x, y });
        }
      }
    }
    return cells;
  }, [activePlayer.pseudo, activePlayer.room, playerClub?.id, qrSeed]);

  const handleShare = () => {
    const summary = `Residence Cup #RC-${activePlayer.room} · ${activePlayer.pseudo} (${playerClub?.name ?? 'Club libre'} · Poule ${activePlayer.poule})`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(summary).catch(() => {});
    }
    showToast('Pass prêt à partager sur WhatsApp !');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section aria-label="Générateur de billets intelligents" className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[11px] font-semibold bg-success-container text-on-success-container px-2 py-0.5 rounded-full">
            Smart Player Pass
          </span>
          <span className="font-mono text-[13px] font-semibold text-light-on-surface-variant tabular-nums">
            0 € · Auto-généré
          </span>
        </div>
        <h1 className="font-display text-[28px] leading-[34px] font-bold text-light-on-surface text-balance">
          Ton billet &amp; QR code
        </h1>
      </section>

      {/* Smart Player Pass Card Preview */}
      <section
        aria-label="Aperçu du Pass Joueur"
        className="bg-light-inverse-surface text-light-inverse-on-surface rounded-lg border border-light-outline-variant shadow-md overflow-hidden"
      >
        <div className="bg-light-primary px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[18px] text-light-on-primary" aria-hidden="true">
              verified
            </span>
            <span className="font-label text-[14px] font-semibold text-light-on-primary">
              PASS JOUEUR OFFICIEL
            </span>
          </div>
          <span className="font-mono text-[13px] font-semibold text-light-on-primary tabular-nums">
            #RC-{activePlayer.room || '---'}
          </span>
        </div>

        <div className="p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-headline text-[22px] leading-[28px] font-bold text-light-inverse-on-surface truncate">
                {activePlayer.pseudo || 'Joueur'}
              </span>
              <span className="font-body text-[13px] font-medium text-light-inverse-on-surface">
                {activePlayer.building} · Chambre {activePlayer.room || '---'}
              </span>
              <div className="pt-1">
                <span className="font-label text-[11px] font-semibold bg-light-secondary text-light-on-secondary px-2 py-0.5 rounded-full inline-block">
                  {playerClub?.name ?? 'Club libre'} · Poule {activePlayer.poule}
                </span>
              </div>
            </div>

            {/* Crisp Dynamic SVG QR Code */}
            <div
              className="bg-white p-2 rounded shrink-0 shadow-sm"
              aria-label="QR Code d'entrée"
            >
              <svg
                width="84"
                height="84"
                viewBox="0 0 21 21"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                role="img"
                aria-label="Code QR du joueur"
              >
                <rect width="21" height="21" fill="#FFFFFF" />
                <rect x="1" y="1" width="7" height="7" fill="#171C1F" />
                <rect x="2" y="2" width="5" height="5" fill="#FFFFFF" />
                <rect x="3" y="3" width="3" height="3" fill="#171C1F" />

                <rect x="13" y="1" width="7" height="7" fill="#171C1F" />
                <rect x="14" y="2" width="5" height="5" fill="#FFFFFF" />
                <rect x="15" y="3" width="3" height="3" fill="#171C1F" />

                <rect x="1" y="13" width="7" height="7" fill="#171C1F" />
                <rect x="2" y="14" width="5" height="5" fill="#FFFFFF" />
                <rect x="3" y="15" width="3" height="3" fill="#171C1F" />

                <g fill="#171C1F">
                  {qrModules.map((cell, i) => (
                    <rect key={i} x={cell.x} y={cell.y} width="1" height="1" />
                  ))}
                </g>
              </svg>
            </div>
          </div>

          <div className="border-t border-dashed border-light-outline-variant/40 pt-3 flex items-center justify-between gap-2">
            <span className="font-body text-[13px] font-medium text-light-inverse-on-surface">
              Vendredi 20:30 · Salle B2
            </span>
            <span className="font-label text-[11px] font-semibold text-light-inverse-primary">
              {activePlayer.present ? 'Entrée validée' : 'Pointage en attente'}
            </span>
          </div>
        </div>
      </section>

      {/* Customize Pass Form */}
      <section
        aria-label="Personnaliser le billet"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3"
      >
        <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
          Personnaliser mon Pass
        </h2>

        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
              Pseudo joueur
            </span>
            <input
              type="text"
              value={activePlayer.pseudo}
              onChange={(e) => updateActivePlayerProfile({ pseudo: e.target.value })}
              className="bg-light-surface text-light-on-surface border border-light-outline-variant rounded px-3 py-2 text-[14px] focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
              Chambre
            </span>
            <input
              type="text"
              value={activePlayer.room}
              onChange={(e) => updateActivePlayerProfile({ room: e.target.value })}
              className="bg-light-surface text-light-on-surface border border-light-outline-variant rounded px-3 py-2 text-[14px] font-mono tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
            Club FIFA sélectionné
          </span>
          <select
            value={playerClub?.id ?? ''}
            onChange={(e) => updateActivePlayerProfile({ clubId: e.target.value })}
            className="bg-light-surface text-light-on-surface border border-light-outline-variant rounded px-3 py-2 text-[14px] focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          >
            {state.clubs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} · Poule {activePlayer.poule}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleShare}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary px-3 py-2.5 rounded border border-light-primary transition-colors hover:bg-light-primary-container whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              send
            </span>
            <span className="font-label text-[14px] font-semibold">Partager WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setQrSeed((s) => s + 1);
              showToast('QR Code régénéré');
            }}
            className="inline-flex items-center justify-center gap-1.5 bg-light-surface-container-lowest text-light-on-surface px-3 py-2.5 rounded border border-light-outline-variant transition-colors hover:bg-light-surface-container-low whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              refresh
            </span>
            <span className="font-label text-[14px] font-semibold">QR</span>
          </button>
        </div>
      </section>
    </div>
  );
}
