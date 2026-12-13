import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';

export function VendeurBdeScreen() {
  const { state, addVendorProduct, bumpProductPrice, bumpProductStock, toggleProductActive } =
    useTournament();

  const [name, setName] = useState('');
  const [eur, setEur] = useState('2.5');
  const [pts, setPts] = useState('100');
  const [stock, setStock] = useState('8');

  const activeCount = state.products.filter((p) => p.active).length;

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
      <section aria-label="Espace Vendeur BDE" className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[11px] font-semibold bg-light-secondary text-light-on-secondary px-2 py-0.5 rounded-full">
            Rôle Vendeur BDE
          </span>
          <span className="font-mono text-[13px] font-semibold text-light-on-surface-variant tabular-nums">
            Stand Salle B2
          </span>
        </div>
        <h1 className="font-display text-[28px] leading-[34px] font-bold text-light-on-surface text-balance">
          Boutique &amp; Prix vendeur
        </h1>
      </section>

      {/* Add Product Form */}
      <section
        aria-label="Mettre un produit en vente"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-3"
      >
        <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
          Mettre un produit en vente
        </h2>

        <div className="flex flex-col gap-2.5">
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
            onClick={handlePublish}
            className="w-full inline-flex items-center justify-center gap-1.5 bg-light-primary text-light-on-primary px-3 py-2.5 rounded border border-light-primary hover:bg-light-primary-container transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add_business
            </span>
            <span className="font-label text-[14px] font-semibold">Publier au stand</span>
          </button>
        </div>
      </section>

      {/* Editable Catalog */}
      <section
        aria-label="Produits en vente"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
            Catalogue &amp; tarifs
          </h2>
          <span className="font-mono text-[13px] font-semibold text-success tabular-nums">
            {activeCount} en vente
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
      </section>
    </div>
  );
}
