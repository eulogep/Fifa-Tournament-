import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';

type StaffRole = 'orga' | 'vendeur' | 'admin';

export function ConsoleStaffScreen() {
  const {
    state,
    toggleMatchValidated,
    revealClue,
    toggleClubsLocked,
    addVendorProduct,
    bumpProductPrice,
    bumpProductStock,
    toggleProductActive,
    markRedemptionDelivered,
    resetAllDemoData,
    showToast,
  } = useTournament();

  const [role, setRole] = useState<StaffRole>('vendeur');
  const [name, setName] = useState('');
  const [eur, setEur] = useState('2.5');
  const [pts, setPts] = useState('120');
  const [stock, setStock] = useState('8');

  const activeProductsCount = state.products.filter((p) => p.active).length;
  const completedMatchesCount = state.matches.filter((m) => m.status === 'Terminé').length;

  const handleAddProduct = () => {
    addVendorProduct({
      title: name,
      eur: parseFloat(eur) || 1.5,
      pts: parseInt(pts, 10) || 60,
      stock: parseInt(stock, 10) || 5,
    });
    setName('');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section aria-label="Console de gestion" className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[11px] font-semibold bg-light-secondary text-light-on-secondary px-2 py-0.5 rounded-full">
            Accès Staff
          </span>
          <span className="font-mono text-[13px] font-semibold text-light-on-surface-variant tabular-nums">
            Salle B2 · Live
          </span>
        </div>
        <h1 className="font-display text-[28px] leading-[34px] font-bold text-light-on-surface text-balance">
          Console Orga, Admin &amp; Vendeur
        </h1>
      </section>

      {/* Role Switcher Tabs */}
      <div
        className="grid grid-cols-3 gap-1 bg-light-surface-container-low p-1 rounded-md border border-light-outline-variant"
        role="tablist"
        aria-label="Rôle staff"
      >
        {[
          { id: 'orga' as StaffRole, label: 'Organisateur' },
          { id: 'vendeur' as StaffRole, label: 'Vendeur BDE' },
          { id: 'admin' as StaffRole, label: 'Admin' },
        ].map((tab) => {
          const active = role === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setRole(tab.id)}
              className={`py-2 rounded transition-colors whitespace-nowrap ${
                active
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-transparent text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span className="font-label text-[12px] font-semibold">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ORGANISATEUR */}
      {role === 'orga' && (
        <section aria-label="Outils organisateur" className="flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-2 items-stretch">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex flex-col gap-0.5">
              <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">Inscrits</span>
              <span className="font-mono text-[18px] font-bold text-light-primary tabular-nums">8/8</span>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex flex-col gap-0.5">
              <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">Matchs</span>
              <span className="font-mono text-[18px] font-bold text-light-on-surface tabular-nums">
                {completedMatchesCount}/{state.matches.length}
              </span>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex flex-col gap-0.5">
              <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">Coffre</span>
              <span className="font-mono text-[18px] font-bold text-light-secondary">
                {state.vaultOpen ? 'Ouvert' : 'Scellé'}
              </span>
            </div>
          </div>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-3">
            <h2 className="font-title text-[16px] font-semibold text-light-on-surface">Scores à valider</h2>
            {state.matches.slice(0, 2).map((m) => {
              const hp = state.players.find((p) => p.id === m.homePlayerId);
              const ap = state.players.find((p) => p.id === m.awayPlayerId);
              return (
                <div
                  key={m.id}
                  className="bg-light-surface-container-low border border-light-outline-variant rounded p-3 flex items-center justify-between gap-2"
                >
                  <div className="flex flex-col">
                    <span className="font-label text-[14px] font-semibold text-light-on-surface">
                      {hp?.shortName} {m.scoreH} - {m.scoreA} {ap?.shortName}
                    </span>
                    <span className="font-body text-[13px] font-medium text-light-on-surface-variant">
                      {m.group} · {m.status}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleMatchValidated(m.id)}
                    className={`px-3 py-1 rounded-full ${
                      m.validated
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-primary text-light-on-primary border border-light-primary'
                    }`}
                  >
                    <span className="font-label text-[11px] font-semibold">
                      {m.validated ? 'Validé' : 'Valider'}
                    </span>
                  </button>
                </div>
              );
            })}
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-2">
            <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
              Pilotage de la soirée
            </h2>
            <button
              type="button"
              onClick={() => {
                revealClue(2);
                showToast('Indice #2 envoyé aux joueurs');
              }}
              className="w-full inline-flex items-center justify-between bg-light-surface-container-low border border-light-outline-variant rounded px-3 py-2.5 hover:border-light-primary"
            >
              <span className="font-label text-[14px] font-semibold text-light-on-surface">
                Débloquer Indice #2 du Coffre
              </span>
              <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                lock_open
              </span>
            </button>
            <button
              type="button"
              onClick={toggleClubsLocked}
              className="w-full inline-flex items-center justify-between bg-light-surface-container-low border border-light-outline-variant rounded px-3 py-2.5 hover:border-light-primary"
            >
              <span className="font-label text-[14px] font-semibold text-light-on-surface">
                {state.clubsLocked ? 'Déverrouiller le choix des clubs' : 'Verrouiller le choix des clubs'}
              </span>
              <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                {state.clubsLocked ? 'lock_open' : 'lock'}
              </span>
            </button>
          </article>
        </section>
      )}

      {/* TAB 2: VENDEUR BDE */}
      {role === 'vendeur' && (
        <section aria-label="Outils vendeur BDE" className="flex flex-col gap-3">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                Mettre un produit en vente
              </h2>
              <span className="font-label text-[11px] font-semibold text-light-secondary">Stand BDE</span>
            </div>

            <div className="flex flex-col gap-2">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                  Nom du produit
                </span>
                <input
                  type="text"
                  placeholder="Ex. Panini Poulet"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-light-surface text-light-on-surface border border-light-outline-variant rounded px-3 py-2 text-[14px] focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                    Prix (€)
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={eur}
                    onChange={(e) => setEur(e.target.value)}
                    className="bg-light-surface text-light-on-surface border border-light-outline-variant rounded px-2 py-2 text-[14px] font-mono tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                    Prix (pts)
                  </span>
                  <input
                    type="number"
                    step="10"
                    min="10"
                    value={pts}
                    onChange={(e) => setPts(e.target.value)}
                    className="bg-light-surface text-light-on-surface border border-light-outline-variant rounded px-2 py-2 text-[14px] font-mono tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                    Stock
                  </span>
                  <input
                    type="number"
                    min="1"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="bg-light-surface text-light-on-surface border border-light-outline-variant rounded px-2 py-2 text-[14px] font-mono tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={handleAddProduct}
                className="w-full inline-flex items-center justify-center gap-1.5 bg-light-primary text-light-on-primary px-3 py-2.5 rounded border border-light-primary hover:bg-light-primary-container"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  add_business
                </span>
                <span className="font-label text-[14px] font-semibold">Mettre en vente</span>
              </button>
            </div>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                Mes produits &amp; prix
              </h2>
              <span className="font-mono text-[13px] font-semibold text-success tabular-nums">
                {activeProductsCount} en vente
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {state.products.map((p) => (
                <div
                  key={p.id}
                  className="bg-light-surface-container-low border border-light-outline-variant rounded p-3 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="font-label text-[14px] font-semibold text-light-on-surface">
                        {p.title}
                      </span>
                      <span className="font-mono text-[13px] font-semibold text-light-primary tabular-nums">
                        {p.eur.toFixed(2).replace('.', ',')} € · {p.pts} pts
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleProductActive(p.id)}
                      className={`px-2.5 py-0.5 rounded-full ${
                        p.active
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                      }`}
                    >
                      <span className="font-label text-[11px] font-semibold">
                        {p.active ? 'En vente' : 'Masqué'}
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Baisser le prix"
                        onClick={() => bumpProductPrice(p.id, -0.5)}
                        className="w-7 h-7 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-[13px]"
                      >
                        -
                      </button>
                      <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                        Prix
                      </span>
                      <button
                        type="button"
                        aria-label="Augmenter le prix"
                        onClick={() => bumpProductPrice(p.id, 0.5)}
                        className="w-7 h-7 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-[13px]"
                      >
                        +
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Retirer du stock"
                        onClick={() => bumpProductStock(p.id, -1)}
                        className="w-7 h-7 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-[13px]"
                      >
                        -
                      </button>
                      <span className="font-mono text-[13px] font-semibold text-light-on-surface tabular-nums">
                        {p.stock} u.
                      </span>
                      <button
                        type="button"
                        aria-label="Ajouter au stock"
                        onClick={() => bumpProductStock(p.id, 1)}
                        className="w-7 h-7 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-[13px]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-3">
            <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
              Retraits &amp; Bons à servir
            </h2>
            <div className="flex flex-col gap-2">
              {state.redemptions.map((r) => (
                <div
                  key={r.id}
                  className="bg-light-surface-container-low border border-light-outline-variant rounded p-3 flex items-center justify-between gap-2"
                >
                  <div className="flex flex-col">
                    <span className="font-label text-[14px] font-semibold text-light-on-surface">
                      {r.code} · {r.title}
                    </span>
                    <span className="font-body text-[13px] font-medium text-light-on-surface-variant">
                      {r.buyerLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={r.delivered}
                    onClick={() => markRedemptionDelivered(r.id)}
                    className={
                      r.delivered
                        ? 'bg-success-container text-on-success-container px-2.5 py-0.5 rounded-full'
                        : 'bg-light-primary text-light-on-primary px-3 py-1 rounded border border-light-primary'
                    }
                  >
                    <span className="font-label text-[11px] font-semibold">
                      {r.delivered ? 'Validé' : 'Remettre'}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </article>
        </section>
      )}

      {/* TAB 3: ADMIN */}
      {role === 'admin' && (
        <section aria-label="Paramètres administrateur" className="flex flex-col gap-3">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-3">
            <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
              Règles &amp; Sécurité
            </h2>

            <div className="flex items-center justify-between gap-2 py-2 border-b border-light-outline-variant">
              <div className="flex flex-col">
                <span className="font-label text-[14px] font-semibold text-light-on-surface">
                  Mode 0 € strict
                </span>
                <span className="font-body text-[13px] font-medium text-light-on-surface-variant">
                  Aucune mise d’argent réel autorisée
                </span>
              </div>
              <span className="font-label text-[11px] font-semibold bg-success-container text-on-success-container px-2.5 py-0.5 rounded-full shrink-0">
                Actif
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 py-2 border-b border-light-outline-variant">
              <div className="flex flex-col">
                <span className="font-label text-[14px] font-semibold text-light-on-surface">
                  Plafond bons BDE
                </span>
                <span className="font-body text-[13px] font-medium text-light-on-surface-variant">
                  Maximum convertible par joueur
                </span>
              </div>
              <span className="font-mono text-[13px] font-semibold text-light-primary tabular-nums shrink-0">
                5,00 €
              </span>
            </div>

            <button
              type="button"
              onClick={() => showToast('Audit du tirage OK : aucune anomalie')}
              className="w-full inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary px-3 py-2.5 rounded border border-light-primary hover:bg-light-primary-container"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                verified_user
              </span>
              <span className="font-label text-[14px] font-semibold">Auditer l’intégrité du tirage</span>
            </button>

            <button
              type="button"
              onClick={resetAllDemoData}
              className="w-full inline-flex items-center justify-center gap-2 bg-light-surface-container-low text-light-on-surface px-3 py-2 rounded border border-light-outline-variant hover:border-light-error"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                restart_alt
              </span>
              <span className="font-label text-[13px] font-semibold">
                Réinitialiser toutes les données du tournoi
              </span>
            </button>
          </article>
        </section>
      )}
    </div>
  );
}
