import type { CSSProperties } from 'react';
import { useMemo } from 'react';

interface PokeballConfettiProps {
  burstKey: number;
}

// Cores oficiais da Pokébola: Vermelho, Branco e Preto/Ardósia escuro (com detalhe prata)
const POKEBALL_COLORS = ['#ef4444', '#ffffff', '#0f172a', '#ef4444', '#ffffff', '#94a3b8'];

interface ConfettiSpec {
  id: number;
  color: string;
  tx: number;
  ty: number;
  rot: number;
  dur: number;
  width: number;
  height: number;
  isRound: boolean;
}

export function PokeballConfetti({ burstKey }: PokeballConfettiProps) {
  const pieces = useMemo<ConfettiSpec[]>(() => {
    if (burstKey <= 0) return [];
    const count = 34;
    const list: ConfettiSpec[] = [];
    for (let i = 0; i < count; i++) {
      const angle = ((i / count) * Math.PI * 2) + ((i % 3) - 1) * 0.14;
      const distance = 75 + ((i * 29) % 135);
      const tx = Math.round(Math.cos(angle) * distance);
      const ty = Math.round(Math.sin(angle) * distance * 0.85 + 28);
      const rot = (i % 2 === 0 ? 1 : -1) * (240 + ((i * 47) % 360));
      const dur = 760 + ((i * 37) % 380);
      list.push({
        id: i,
        color: POKEBALL_COLORS[i % POKEBALL_COLORS.length],
        tx,
        ty,
        rot,
        dur,
        width: i % 3 === 0 ? 8 : 10,
        height: i % 3 === 0 ? 8 : 5,
        isRound: i % 4 === 0,
      });
    }
    return list;
  }, [burstKey]);

  if (burstKey <= 0) return null;

  return (
    <div
      key={burstKey}
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      {pieces.map((p) => {
        const style = {
          width: `${p.width}px`,
          height: `${p.height}px`,
          backgroundColor: p.color,
          border: p.color === '#0f172a' ? '1px solid #475569' : '1px solid rgba(15, 23, 42, 0.25)',
          borderRadius: p.isRound ? '9999px' : '2px',
          '--tx': `${p.tx}px`,
          '--ty': `${p.ty}px`,
          '--rot': `${p.rot}deg`,
          '--dur': `${p.dur}ms`,
        } as CSSProperties;

        return <span key={p.id} className="pokeball-confetti-piece absolute" style={style} />;
      })}
    </div>
  );
}
