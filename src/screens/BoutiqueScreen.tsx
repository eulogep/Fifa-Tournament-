import React from 'react';
import { useTournament } from '../context/TournamentContext';

export function BoutiqueScreen() {
  const { state, convertToVoucher, claimProduct } = useTournament();
  const activeProducts = state.products.filter((p) => p.active);

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section aria-label="Boutique des points et conversion" className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[11px] font-semibold bg-success-container text-on-success-container px-2 py-0.5 rounded-full">
            Récompenses &amp; BDE
          </span>
          <span className="font-mono text-[13px] font-semibold text-light-on-surface-variant tabular-nums">
            100 pts = 1,00 €
          </span>
        </div>
        <h1 className="font-display text-[28px] leading-[34px] font-bold text-light-on-surface text-balance">
          Boutique &amp; Conversion
        </h1>
      </section>

      {/* Wallet & Conversion Balance Card */}
      <section
        aria-label="Solde de points et valeur"
        className="bg-light-inverse-surface text-light-inverse-on-surface rounded-md p-4 border border-light-outline-variant shadow-sm flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[11px] font-semibold text-light-inverse-primary">
            Ton solde disponible
          </span>
          <span className="font-label text-[11px] font-semibold bg-light-secondary text-light-on-secondary px-2 py-0.5 rounded-full">
            Plafond 5 € / soir
          </span>
        </div>

        <div className="flex items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-1">
            <span className="font-display text-[28px] leading-[34px] font-bold text-light-inverse-on-surface tabular-nums">
              {state.pointsWallet}
            </span>
            <span className="font-label text-[14px] font-semibold text-light-inverse-primary">pts</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="font-label text-[11px] font-semibold text-light-inverse-primary">
              Équivalent bon BDE
            </span>
            <span className="font-mono text-[18px] font-bold text-light-inverse-on-surface tabular-nums">
              {(state.pointsWallet / 100).toFixed(2).replace('.', ',')} €
            </span>
          </div>
        </div>

        <p className="font-body text-[13px] font-medium text-light-inverse-on-surface">
          Aucun argent réel misé : tes points gagnés en pronostics et défis se convertissent en cadeaux ou en bon cafétéria de la résidence.
        </p>
      </section>

      {/* Money / Voucher Conversion Simulator */}
      <section
        aria-label="Simulateur de conversion"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-[18px] font-bold text-light-on-surface">
            Convertir en bon soirée
          </h2>
          <span className="font-mono text-[13px] font-semibold text-success tabular-nums">
            {state.voucherEur.toFixed(2).replace('.', ',')} € généré
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => convertToVoucher(50, 0.5)}
            className="bg-light-surface-container-low border border-light-outline-variant rounded p-3 flex flex-col items-start gap-1 transition-colors hover:border-light-primary text-left"
          >
            <span className="font-mono text-[13px] font-semibold text-light-primary tabular-nums">
              50 pts → 0,50 €
            </span>
            <span className="font-body text-[13px] font-medium text-light-on-surface-variant">
              Bon boisson
            </span>
          </button>

          <button
            type="button"
            onClick={() => convertToVoucher(100, 1.0)}
            className="bg-light-surface-container-low border border-light-outline-variant rounded p-3 flex flex-col items-start gap-1 transition-colors hover:border-light-primary text-left"
          >
            <span className="font-mono text-[13px] font-semibold text-light-primary tabular-nums">
              100 pts → 1,00 €
            </span>
            <span className="font-body text-[13px] font-medium text-light-on-surface-variant">
              Bon cafétéria
            </span>
          </button>
        </div>
      </section>

      {/* Gift Catalog */}
      <section aria-label="Catalogue des cadeaux" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-[18px] font-bold text-light-on-surface">
            Échanger contre un cadeau
          </h2>
          <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
            Retrait Salle B2
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {activeProducts.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 text-center text-[13px] text-light-on-surface-variant">
              Aucun article en vente pour le moment.
            </div>
          ) : (
            activeProducts.map((g) => {
              const canAfford = state.pointsWallet >= g.pts && g.stock > 0;
              return (
                <article
                  key={g.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 shadow-sm flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        {g.icon}
                      </span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-[14px] font-semibold text-light-on-surface truncate">
                        {g.title}
                      </span>
                      <span className="font-body text-[13px] font-medium text-light-on-surface-variant truncate">
                        {g.sub} · Stock : {g.stock}
                      </span>
                    </div>
                  </div>

                  {g.claimedCount > 0 && g.stock === 0 ? (
                    <span className="font-label text-[11px] font-semibold bg-success-container text-on-success-container px-2.5 py-1 rounded-full shrink-0">
                      Réclamé
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => claimProduct(g.id)}
                      className={`inline-flex items-center justify-center px-3 py-1.5 rounded border shrink-0 whitespace-nowrap ${
                        canAfford
                          ? 'bg-light-primary text-light-on-primary border-light-primary hover:bg-light-primary-container'
                          : 'bg-light-surface-container text-light-on-surface-variant border-light-outline-variant opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <span className="font-label text-[11px] font-semibold">{g.pts} pts</span>
                    </button>
                  )}
                </article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
