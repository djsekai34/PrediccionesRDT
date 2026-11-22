import clsx from 'clsx';
import { normalizeName } from '../lib/scoring';
import { ProvisionalTag } from './ProvisionalTag';

const PLACE_TONE = ['text-emerald-300', 'text-lime-300', 'text-amber-300'];

/** Los tres primeros de un premio, uno por línea. `pick` resalta dónde ha quedado la elección. */
export function PodiumCell({
  slots,
  provisional,
  pick,
  compact = false,
}: {
  slots: string[];
  provisional: boolean[];
  pick?: string;
  compact?: boolean;
}) {
  if (!slots.some((n) => n.trim())) return <span className="text-zinc-600">Pendiente</span>;

  return (
    <ol className={clsx('space-y-0.5', compact && 'text-xs')}>
      {[0, 1, 2].map((i) => {
        const name = slots[i] ?? '';
        const mine = Boolean(pick?.trim() && name.trim() && normalizeName(pick) === normalizeName(name));
        return (
          <li key={i} className="flex items-baseline gap-1.5">
            <span className={clsx('w-4 shrink-0 font-display font-bold', PLACE_TONE[i])}>{i + 1}º</span>
            {name.trim() ? (
              <span className={clsx('min-w-0', mine && 'font-semibold text-white')}>
                {name}
                {provisional[i] && <ProvisionalTag short={compact} />}
              </span>
            ) : (
              <span className="text-zinc-600">Pendiente</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
