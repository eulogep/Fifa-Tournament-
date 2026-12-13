import React from 'react';
import { motion } from 'motion/react';
import { gameAudio } from '../utils/gameAudioEngine';
import { MOTION_CURVES, MOTION_TIMINGS } from '../utils/gameMotionSystem';

interface KickoffButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: 'vermilion' | 'chalk' | 'ghost';
  size?: 'md' | 'lg';
  className?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

/**
 * Signature 18° beveled football gaming action button with kinetic strike feedback,
 * subtle diagonal sheen sweep, and console Web Audio cues.
 */
export function KickoffButton({
  children,
  onClick,
  type = 'button',
  variant = 'vermilion',
  size = 'md',
  className = '',
  disabled = false,
  ariaLabel,
}: KickoffButtonProps) {
  const variantStyles =
    variant === 'vermilion'
      ? 'bg-[#FF4D2A] text-[#F4F2EC] hover:bg-[#FF6142]'
      : variant === 'chalk'
        ? 'bg-[#F4F2EC] text-[#0E1220] hover:bg-white'
        : 'bg-[#161C30]/85 text-[#F4F2EC] border border-[#F4F2EC]/20 hover:border-[#FF4D2A] hover:bg-[#1E2640]';

  const sizeStyles =
    size === 'lg'
      ? 'px-7 py-3.5 text-sm md:text-base tracking-wide'
      : 'px-5 py-2.5 text-xs md:text-sm tracking-wide';

  return (
    <motion.button
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      whileHover={disabled ? undefined : { y: -1, transition: { duration: MOTION_TIMINGS.micro, ease: MOTION_CURVES.STRIKE } }}
      whileTap={disabled ? undefined : { scale: 0.97, transition: { duration: 0.08 } }}
      onMouseEnter={() => {
        if (!disabled) gameAudio.playHoverTick();
      }}
      onClick={() => {
        if (disabled) return;
        gameAudio.playConfirmThud();
        onClick?.();
      }}
      className={`group relative overflow-hidden clip-kickoff-sm font-athletic uppercase font-extrabold inline-flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D2A] disabled:opacity-40 cursor-pointer ${variantStyles} ${sizeStyles} ${className}`}
    >
      {/* Kinetic diagonal light sweep on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-500 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-[-20deg]"
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </motion.button>
  );
}

/**
 * Authentic architectural Ivry-94 Event Pass (Chalk White + Cobalt + Vermilion)
 * shared across Registration live preview and Identity Reveal so ticket and UI belong 100% to the same world.
 */
export function IvryOfficialPass({
  pseudo,
  room,
  building,
  poule,
  passCode,
  position,
  styleBadge,
  clubName,
}: {
  pseudo: string;
  room: string;
  building: string;
  poule: 'A' | 'B';
  passCode: string;
  position: string;
  styleBadge: string;
  clubName?: string;
}) {
  // Deterministic compact QR grid
  const modules: { x: number; y: number }[] = [];
  let hash = 17;
  const seed = `${passCode}-${pseudo}`;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  for (let y = 1; y < 16; y += 1) {
    for (let x = 1; x < 16; x += 1) {
      const inFinder = (x <= 5 && y <= 5) || (x >= 11 && y <= 5) || (x <= 5 && y >= 11);
      if (inFinder) continue;
      if ((((hash >>> ((x * 5 + y * 11) % 24)) ^ (x + y * 3)) & 1) === 1) {
        modules.push({ x, y });
      }
    }
  }

  return (
    <div className="clip-kickoff bg-[#F4F2EC] text-[#0E1220] shadow-2xl overflow-hidden flex flex-col">
      {/* Top Vermilion Broadcast Strip */}
      <div className="bg-[#0E1220] text-[#F4F2EC] px-4 py-2.5 flex items-center justify-between gap-2 border-b-2 border-[#FF4D2A]">
        <span className="font-athletic uppercase text-sm font-extrabold tracking-wider">
          COUP D’ENVOI · IVRY 94
        </span>
        <span className="font-mono text-[11px] font-bold text-[#FF4D2A] tabular-nums">
          {passCode}
        </span>
      </div>

      {/* Main Pass Body */}
      <div className="p-4 flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#526075]">
            Billet Joueur · Entrée 0 € · Poule {poule}
          </span>
          <h3 className="font-athletic uppercase text-3xl font-extrabold leading-none text-[#0E1220] truncate">
            {pseudo || 'NOUVEAU JOUEUR'}
          </h3>
          <p className="font-body text-xs font-semibold text-[#334155]">
            {building} · Chambre {room || '---'} · {position} · {styleBadge}
          </p>
          <p className="font-mono text-[11px] font-bold text-[#FF4D2A] mt-1">
            {clubName ? `Club verrouillé : ${clubName}` : 'Club à choisir au vestiaire'}
          </p>
        </div>

        {/* Crisp Vector QR */}
        <div className="bg-white p-1.5 border border-[#0E1220]/15 shrink-0">
          <svg
            width="68"
            height="68"
            viewBox="0 0 17 17"
            role="img"
            aria-label={`QR code officiel ${passCode}`}
          >
            <rect width="17" height="17" fill="#FFFFFF" />
            <rect x="1" y="1" width="5" height="5" fill="#0E1220" />
            <rect x="2" y="2" width="3" height="3" fill="#FFFFFF" />
            <rect x="3" y="3" width="1" height="1" fill="#0E1220" />
            <rect x="11" y="1" width="5" height="5" fill="#0E1220" />
            <rect x="12" y="2" width="3" height="3" fill="#FFFFFF" />
            <rect x="13" y="3" width="1" height="1" fill="#0E1220" />
            <rect x="1" y="11" width="5" height="5" fill="#0E1220" />
            <rect x="2" y="12" width="3" height="3" fill="#FFFFFF" />
            <rect x="3" y="13" width="1" height="1" fill="#0E1220" />
            <g fill="#0E1220">
              {modules.map((m, idx) => (
                <rect key={idx} x={m.x} y={m.y} width="1" height="1" />
              ))}
            </g>
          </svg>
        </div>
      </div>

      {/* Bottom Tear-line Metadata */}
      <div className="px-4 py-2 border-t border-dashed border-[#0E1220]/20 flex items-center justify-between gap-2 font-mono text-[10px] text-[#334155]">
        <span>Vendredi 20h30 · Salle Commune B2</span>
        <span className="font-bold text-[#0E1220]">ACCÈS CONFIRMÉ</span>
      </div>
    </div>
  );
}
