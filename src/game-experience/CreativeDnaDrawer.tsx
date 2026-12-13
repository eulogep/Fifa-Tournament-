import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ART_TOOL_AUDIT,
  COHERENCE_TEST_HYPOTHESES,
  CREATIVE_DNA_SPEC,
  FOOTBALL_GAMING_REFERENCES,
} from '../data/footballGamingDna';
import { gameAudio } from '../utils/gameAudioEngine';
import { MOTION_CURVES } from '../utils/gameMotionSystem';

type DnaTab = 'dna' | 'research' | 'motion' | 'tools' | 'coherence';

export function CreativeDnaDrawer({
  open,
  onClose,
  reducedMotion,
  onToggleReducedMotion,
  soundEnabled,
  onToggleSound,
}: {
  open: boolean;
  onClose: () => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}) {
  const [tab, setTab] = useState<DnaTab>('dna');

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-[#070911]/80 backdrop-blur-sm flex justify-end"
          onClick={onClose}
        >
          <motion.aside
            aria-label="Dossier Creative DNA & Game Feel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: MOTION_CURVES.TRAJECTORY }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#0E1220] border-l border-[#F4F2EC]/15 h-full overflow-y-auto p-6 flex flex-col gap-6 text-[#F4F2EC]"
          >
            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#F4F2EC]/12 pb-4">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#FF4D2A]">
                  {CREATIVE_DNA_SPEC.codename}
                </span>
                <h2 className="font-athletic uppercase text-3xl font-extrabold leading-none">
                  Creative DNA, Recherche &amp; Game Feel
                </h2>
              </div>
              <button
                type="button"
                aria-label="Fermer le dossier Creative DNA"
                onClick={() => {
                  gameAudio.playBackSweep();
                  onClose();
                }}
                className="w-10 h-10 clip-kickoff-sm bg-[#161C30] border border-[#F4F2EC]/15 hover:border-[#FF4D2A] flex items-center justify-center shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {/* Segmented Tab Bar */}
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Sections du dossier">
              {[
                { id: 'dna' as DnaTab, label: 'Creative DNA' },
                { id: 'research' as DnaTab, label: 'Références (5)' },
                { id: 'motion' as DnaTab, label: 'Motion & Son' },
                { id: 'tools' as DnaTab, label: 'Audit Outils' },
                { id: 'coherence' as DnaTab, label: 'Test Cohérence' },
              ].map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      gameAudio.playHoverTick();
                      setTab(item.id);
                    }}
                    className={`px-3 py-1.5 font-mono text-xs font-bold transition-colors clip-kickoff-sm ${
                      active
                        ? 'bg-[#FF4D2A] text-[#F4F2EC]'
                        : 'bg-[#161C30] text-[#A9B4CC] hover:text-[#F4F2EC]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* TAB 1: CREATIVE DNA */}
            {tab === 'dna' && (
              <div className="flex flex-col gap-5">
                <p className="font-body text-sm text-[#C7D0E2] leading-relaxed">
                  {CREATIVE_DNA_SPEC.subtitle}. Pensé comme un jeu vidéo de football contemporain pour les étudiants d’Ivry-sur-Seine : on abandonne définitivement les codes web SaaS génériques et le cliché noir/vert.
                </p>

                <div className="flex flex-col gap-2">
                  <h3 className="font-athletic uppercase text-xl font-extrabold text-[#F4F2EC]">
                    Système Chromatique (60 · 30 · 10)
                  </h3>
                  <div className="grid grid-cols-1 gap-2">
                    {CREATIVE_DNA_SPEC.palette.map((c) => (
                      <div
                        key={c.hex}
                        className="bg-[#161C30] border border-[#F4F2EC]/10 p-3 flex items-center gap-3"
                      >
                        <span
                          className="w-9 h-9 clip-kickoff-sm border border-white/20 shrink-0"
                          style={{ backgroundColor: c.hex }}
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="font-label text-xs font-bold text-[#F4F2EC]">
                            {c.name} · <span className="font-mono text-[#FF4D2A]">{c.hex}</span>
                          </span>
                          <span className="font-body text-xs text-[#A9B4CC]">{c.role}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-[#161C30] border border-[#F4F2EC]/10 p-4 flex flex-col gap-1">
                    <span className="font-mono text-[10px] uppercase text-[#FF4D2A]">Géométrie</span>
                    <p className="font-body text-xs text-[#C7D0E2] leading-relaxed">
                      {CREATIVE_DNA_SPEC.geometry}
                    </p>
                  </div>
                  <div className="bg-[#161C30] border border-[#F4F2EC]/10 p-4 flex flex-col gap-1">
                    <span className="font-mono text-[10px] uppercase text-[#FF4D2A]">Typographie</span>
                    <p className="font-body text-xs text-[#C7D0E2] leading-relaxed">
                      {CREATIVE_DNA_SPEC.typography}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: RESEARCH */}
            {tab === 'research' && (
              <div className="flex flex-col gap-3">
                {FOOTBALL_GAMING_REFERENCES.map((ref) => (
                  <article
                    key={ref.id}
                    className="bg-[#161C30] border border-[#F4F2EC]/10 p-4 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-athletic uppercase text-xl font-extrabold text-[#F4F2EC]">
                        {ref.studio} — {ref.project}
                      </span>
                    </div>
                    <p className="font-body text-xs text-[#C7D0E2]">{ref.takeaway}</p>
                    <p className="font-mono text-[11px] text-[#FF4D2A]">
                      Traduit dans ce prototype : {ref.appliedInPrototype}
                    </p>
                  </article>
                ))}
              </div>
            )}

            {/* TAB 3: MOTION & SOUND LAB */}
            {tab === 'motion' && (
              <div className="flex flex-col gap-4">
                <div className="bg-[#161C30] border border-[#F4F2EC]/10 p-4 flex flex-col gap-3">
                  <h3 className="font-athletic uppercase text-xl font-extrabold">
                    Laboratoire Sonore (Web Audio Synth)
                  </h3>
                  <p className="font-body text-xs text-[#A9B4CC]">
                    Teste chaque retour sonore synthétisé en direct (0 Ko de fichiers externes).
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: 'Tick Focus', fn: () => gameAudio.playHoverTick() },
                      { label: 'Thud Validation', fn: () => gameAudio.playConfirmThud() },
                      { label: 'Retour Menu', fn: () => gameAudio.playBackSweep() },
                      { label: 'Erreur Champ', fn: () => gameAudio.playErrorBuzz() },
                      { label: 'Pack Reveal', fn: () => gameAudio.playPackReveal() },
                      { label: 'Match Cut Wipe', fn: () => gameAudio.playWhistleCut() },
                    ].map((sfx) => (
                      <button
                        key={sfx.label}
                        type="button"
                        onClick={sfx.fn}
                        className="px-3 py-2 clip-kickoff-sm bg-[#0E1220] border border-[#F4F2EC]/15 hover:border-[#FF4D2A] font-mono text-xs font-bold text-[#F4F2EC]"
                      >
                        ▶ {sfx.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#161C30] border border-[#F4F2EC]/10 p-4 flex flex-col gap-3">
                  <h3 className="font-athletic uppercase text-xl font-extrabold">
                    Accessibilité &amp; Préférences live
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onToggleSound}
                      className={`px-3.5 py-2 clip-kickoff-sm font-mono text-xs font-bold ${
                        soundEnabled ? 'bg-[#FF4D2A] text-[#F4F2EC]' : 'bg-[#0E1220] text-[#A9B4CC]'
                      }`}
                    >
                      Audio : {soundEnabled ? 'Activé' : 'Coupé'}
                    </button>
                    <button
                      type="button"
                      onClick={onToggleReducedMotion}
                      className={`px-3.5 py-2 clip-kickoff-sm font-mono text-xs font-bold ${
                        reducedMotion ? 'bg-[#F4F2EC] text-[#0E1220]' : 'bg-[#0E1220] text-[#A9B4CC]'
                      }`}
                    >
                      Mouvement réduit : {reducedMotion ? 'Activé' : 'Désactivé'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: TOOL AUDIT */}
            {tab === 'tools' && (
              <div className="flex flex-col gap-2.5">
                {ART_TOOL_AUDIT.map((item) => (
                  <div
                    key={item.tool}
                    className="bg-[#161C30] border border-[#F4F2EC]/10 p-4 flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-label text-sm font-bold text-[#F4F2EC]">{item.tool}</span>
                      <span
                        className={`font-mono text-[10px] font-bold px-2 py-0.5 ${
                          item.verdict === 'Adopté'
                            ? 'bg-[#FF4D2A] text-[#F4F2EC]'
                            : 'bg-[#0E1220] text-[#A9B4CC]'
                        }`}
                      >
                        {item.verdict} · {item.license} · {item.cost}
                      </span>
                    </div>
                    <p className="font-body text-xs text-[#C7D0E2]">{item.reason}</p>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 5: COHERENCE TEST */}
            {tab === 'coherence' && (
              <div className="flex flex-col gap-3">
                <p className="font-body text-xs text-[#A9B4CC]">
                  Hypothèses de cohérence artistique à valider auprès d’étudiants joueurs d’Ivry-sur-Seine (protocole test 5 secondes) :
                </p>
                {COHERENCE_TEST_HYPOTHESES.map((q, idx) => (
                  <div
                    key={q}
                    className="bg-[#161C30] border border-[#F4F2EC]/10 p-3.5 flex items-start gap-3"
                  >
                    <span className="font-mono text-xs font-bold text-[#FF4D2A] tabular-nums">
                      0{idx + 1}
                    </span>
                    <p className="font-body text-xs text-[#F4F2EC] leading-relaxed">{q}</p>
                  </div>
                ))}
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
