import React from 'react';
import { LiveEffectId } from '../types/medic';

interface LiveThemeBackdropProps {
  effect: LiveEffectId;
  lowDataMode?: boolean;
  contained?: boolean;
}

export const LiveThemeBackdrop: React.FC<LiveThemeBackdropProps> = ({
  effect,
  lowDataMode = false,
  contained = false,
}) => {
  if (effect === 'none' || lowDataMode) {
    return null;
  }

  const posClass = contained ? 'absolute inset-0' : 'fixed inset-0';

  return (
    <div
      aria-hidden="true"
      className={`${posClass} pointer-events-none overflow-hidden z-0`}
    >
      {effect === 'pulse-wave' && (
        <>
          <div
            className="animate-ml-breath absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(0,168,150,0.28) 0%, transparent 70%)' }}
          />
          <div
            className="animate-ml-pulse absolute inset-y-0 w-1/2 blur-2xl"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(34,197,139,0.18) 50%, transparent 100%)',
            }}
          />
        </>
      )}

      {effect === 'blood-flow' && (
        <>
          <div
            className="animate-ml-corpuscle absolute top-[10%] left-[12%] w-72 h-72 rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(220,38,38,0.24) 0%, transparent 72%)' }}
          />
          <div
            className="animate-ml-drift absolute bottom-[8%] right-[10%] w-80 h-80 rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(190,18,60,0.20) 0%, transparent 72%)' }}
          />
          <div
            className="animate-ml-corpuscle absolute top-[45%] left-[45%] w-56 h-56 rounded-full blur-3xl"
            style={{
              background: 'radial-gradient(circle, rgba(245,158,11,0.16) 0%, transparent 72%)',
              animationDelay: '-4s',
            }}
          />
        </>
      )}

      {effect === 'breathing-aurora' && (
        <>
          <div
            className="animate-ml-breath absolute -top-16 right-[12%] w-[26rem] h-[26rem] rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(0,168,150,0.26) 0%, transparent 70%)' }}
          />
          <div
            className="animate-ml-drift absolute bottom-[-10%] left-[8%] w-[24rem] h-[24rem] rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(34,197,139,0.22) 0%, transparent 70%)' }}
          />
        </>
      )}

      {effect === 'circadian-shift' && (
        <>
          <div
            className="animate-ml-drift absolute -top-20 left-[18%] w-[28rem] h-[28rem] rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(14,165,233,0.22) 0%, transparent 72%)' }}
          />
          <div
            className="animate-ml-breath absolute bottom-0 right-[12%] w-[24rem] h-[24rem] rounded-full blur-3xl"
            style={{
              background: 'radial-gradient(circle, rgba(245,158,11,0.18) 0%, transparent 72%)',
              animationDelay: '-3s',
            }}
          />
        </>
      )}
    </div>
  );
};
