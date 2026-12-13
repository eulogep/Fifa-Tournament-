import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';

export function VendeurBdeScreen() {
  const {
    state,
    addVendorProduct,
    bumpProductPrice,
    bumpProductStock,
    toggleProductActive,
    markRedemptionDelivered,
    setActiveScreen,
  } = useTournament();

  const [name, setName] = useState('');
  const [eur, setEur] = useState('2.5');
  const [pts, setPts] = useState('100');
  const [stock, setStock] = useState('8');

  const activeCount = state.products.filter((p) => p.active).length;
  const pendingRedemptions = state.redemptions.filter((r) => !r.delivered).length;
  const totalStock = state.products.reduce((sum, p) => sum + p.stock, 0);

  const handlePublish = () => {
    addVendorProduct({
      title: name,
      eur: parseFloat(eur) || 2.0,
      pts: parseInt(pts, 10) || 80,
      stock: parseInt(stock, 10) || 5,
    });
    setName('');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section aria-label="Espace Vendeur BDE" className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider bg-[#E8B931] text-[#0A0D12] px-2.5 py-0.5 clip-angle-60">
            RÔLE VENDEUR BDE · STAND SALLE B2
          </span>
          <button
            type="button"
            onClick={() => setActiveScreen('roles')}
            className="font-mono text-xs text-[#9AA6B8] hover:text-[#E8B931]"
          >
            Portail des rôles →
          </button>
        </div>
        <h1 className="font-athletic uppercase text-3xl md:text-4xl font-extrabold text-[#F4F6F9] leading-none">
          Stand BDE, Tarifs &amp; Retraits
        </h1>
      </section>

      {/* Vendor KPIs */}
      <section aria-label="Indicateurs stand BDE" className="grid grid-cols-3 gap-3">
        <div className="bg-[#121720] border border-[#252E3D] rounded-xl p-3.5 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-[#9AA6B8]">Articles actifs</span>
          <span className="font-mono text-2xl font-bold text-[#E8B931] tabular-nums">{activeCount}</span>
        </div>
        <div className="bg-[#121720] border border-[#252E3D] rounded-xl p-3.5 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-[#9AA6B8]">Bons à servir</span>
          <span className="font-mono text-2xl font-bold text-[#3EE089] tabular-nums">{pendingRedemptions}</span>
        </div>
        <div className="bg-[#121720] border border-[#252E3D] rounded-xl p-3.5 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-[#9AA6B8]">Stock total</span>
          <span className="font-mono text-2xl font-bold text-[#F4F6F9] tabular-nums">{totalStock} u.</span>
        </div>
      </section>

      {/* Redemptions Queue (Directly on Vendor Screen) */}
      <section
        aria-label="Retraits et bons à servir"
        className="bg-[#121720] border border-[#E8B931]/40 rounded-xl p-5 flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
            File des retraits &amp; bons joueurs
          </h2>
          <span className="font-mono text-xs text-[#E8B931] tabular-nums">
            {pendingRedemptions} en attente
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {state.redemptions.map((r) => (
            <div
              key={r.id}
              className="bg-[#0A0D12] border border-[#252E3D] rounded-lg p-3 flex items-center justify-between gap-3"
            >
              <div className="flex flex-col min-w-0">
                <span className="font-label text-sm font-semibold text-[#F4F6F9] truncate">
                  {r.code} · {r.title}
                </span>
                <span className="font-mono text-[11px] text-[#9AA6B8]">{r.buyerLabel}</span>
              </div>
              <button
                type="button"
                disabled={r.delivered}
                onClick={() => markRedemptionDelivered(r.id)}
                className={
                  r.delivered
                    ? 'bg-[#1E9E5A]/20 text-[#3EE089] px-3 py-1 rounded font-mono text-xs font-bold shrink-0'
                    : 'bg-[#E8B931] text-[#0A0D12] px-3.5 py-1.5 rounded font-label text-xs font-bold hover:bg-[#F5CA4C] shrink-0'
                }
              >
                {r.delivered ? 'Remis ✓' : 'Remettre'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Add Product Form */}
      <section
        aria-label="Mettre un produit en vente"
        className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-3"
      >
        <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
          Ajouter un produit au stand
        </h2>

        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] text-[#9AA6B8]">Nom du produit</span>
            <input
              type="text"
              placeholder="Ex. Panini Poulet, Crêpe Nutella..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-[#0A0D12] text-[#F4F6F9] border border-[#252E3D] rounded px-3 py-2 text-sm focus:border-[#E8B931] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-3 gap-2">
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] text-[#9AA6B8]">Prix (€)</span>
              <input
                type="number"
                step="0.5"
                min="0"
                value={eur}
                onChange={(e) => setEur(e.target.value)}
                className="bg-[#0A0D12] text-[#F4F6F9] border border-[#252E3D] rounded px-2.5 py-2 text-sm font-mono tabular-nums focus:border-[#E8B931] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] text-[#9AA6B8]">Prix (pts)</span>
              <input
                type="number"
                step="10"
                min="10"
                value={pts}
                onChange={(e) => setPts(e.target.value)}
                className="bg-[#0A0D12] text-[#F4F6F9] border border-[#252E3D] rounded px-2.5 py-2 text-sm font-mono tabular-nums focus:border-[#E8B931] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] text-[#9AA6B8]">Stock</span>
              <input
                type="number"
                min="1"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="bg-[#0A0D12] text-[#F4F6F9] border border-[#252E3D] rounded px-2.5 py-2 text-sm font-mono tabular-nums focus:border-[#E8B931] focus:outline-none"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={handlePublish}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#E8B931] text-[#0A0D12] px-4 py-2.5 clip-angle-60 font-bold hover:bg-[#F5CA4C] transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add_business
            </span>
            <span className="font-label text-sm font-bold">Publier au stand</span>
          </button>
        </div>
      </section>

      {/* Editable Catalog */}
      <section
        aria-label="Produits en vente"
        className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
            Catalogue &amp; stocks
          </h2>
          <span className="font-mono text-xs text-[#3EE089] tabular-nums">{activeCount} en vente</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {state.products.map((p) => (
            <div
              key={p.id}
              className="bg-[#0A0D12] border border-[#252E3D] rounded-lg p-3.5 flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-col">
                  <span className="font-label text-sm font-semibold text-[#F4F6F9]">{p.title}</span>
                  <span className="font-mono text-xs font-bold text-[#E8B931] tabular-nums">
                    {p.eur.toFixed(2).replace('.', ',')} € · {p.pts} pts
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleProductActive(p.id)}
                  className={`px-2.5 py-0.5 rounded font-mono text-[11px] font-bold ${
                    p.active
                      ? 'bg-[#1E9E5A]/20 text-[#3EE089]'
                      : 'bg-[#1A212E] text-[#9AA6B8]'
                  }`}
                >
                  {p.active ? 'En vente' : 'Masqué'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#252E3D]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Baisser le prix de ${p.title}`}
                    onClick={() => bumpProductPrice(p.id, -0.5)}
                    className="w-7 h-7 rounded bg-[#121720] border border-[#252E3D] font-mono text-xs"
                  >
                    -
                  </button>
                  <span className="font-mono text-[11px] text-[#9AA6B8]">Prix</span>
                  <button
                    type="button"
                    aria-label={`Augmenter le prix de ${p.title}`}
                    onClick={() => bumpProductPrice(p.id, 0.5)}
                    className="w-7 h-7 rounded bg-[#121720] border border-[#252E3D] font-mono text-xs"
                  >
                    +
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Retirer du stock de ${p.title}`}
                    onClick={() => bumpProductStock(p.id, -1)}
                    className="w-7 h-7 rounded bg-[#121720] border border-[#252E3D] font-mono text-xs"
                  >
                    -
                  </button>
                  <span className="font-mono text-xs font-bold text-[#F4F6F9] tabular-nums">
                    {p.stock} u.
                  </span>
                  <button
                    type="button"
                    aria-label={`Ajouter au stock de ${p.title}`}
                    onClick={() => bumpProductStock(p.id, 1)}
                    className="w-7 h-7 rounded bg-[#121720] border border-[#252E3D] font-mono text-xs"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
