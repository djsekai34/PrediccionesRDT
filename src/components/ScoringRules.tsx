import { AWARDS } from '../data/awards';
import { MAX_PER_CONFERENCE, POINTS } from '../lib/scoring';

const MAX_AWARDS = AWARDS.length * POINTS.award;
const MAX_TOTAL = MAX_PER_CONFERENCE * 2 + MAX_AWARDS;

const TIEBREAKERS: { label: string; detail: string }[] = [
  { label: 'Más equipos exactos', detail: 'Posiciones clavadas, sumando Este y Oeste' },
  { label: 'Más puntos en premios', detail: 'Cuando ya se hayan decidido' },
  { label: 'Más equipos a 1 puesto', detail: 'Los que dan 2 puntos' },
  { label: 'Más equipos a 2 puestos', detail: 'Los que dan 1 punto' },
  { label: 'Orden alfabético', detail: 'Por nombre, si todo lo anterior es igual' },
];

const rows: { label: string; detail: string; points: string }[] = [
  { label: 'Posición exacta', detail: 'Pones al equipo 3º y es 3º', points: `${POINTS.exact}` },
  { label: 'A 1 puesto', detail: 'Lo pones 3º y es 2º o 4º', points: `${POINTS.exact - 1}` },
  { label: 'A 2 puestos', detail: 'Lo pones 3º y es 1º o 5º', points: `${POINTS.exact - 2}` },
  { label: 'A 3 o más puestos', detail: 'Lo pones 3º y es 6º o peor', points: '0' },
];

export function ScoringRules() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <section className="card p-5">
        <h2 className="section-title">Equipos de cada conferencia</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Cada equipo de tu top 10 se compara con su puesto real en la clasificación de su conferencia. Cuanto más
          cerca, más puntos.
        </p>

        <ul className="mt-4 divide-y divide-zinc-800/70">
          {rows.map((r) => (
            <li key={r.label} className="flex items-center gap-4 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{r.label}</p>
                <p className="text-xs text-zinc-500">{r.detail}</p>
              </div>
              <span className="font-display text-3xl font-bold text-brand-400">{r.points}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-5">
        <h3 className="font-display text-2xl font-bold uppercase tracking-wide">Ejemplos de equipos</h3>
        <ul className="mt-3 space-y-2 text-sm text-zinc-300">
          <li>
            Pones a los Celtics 2º y acaban 2º: <b className="text-emerald-400">{POINTS.exact} pts</b>.
          </li>
          <li>
            Pones a los Knicks 4º y van 5º: <b className="text-lime-400">{POINTS.exact - 1} pts</b>.
          </li>
          <li>
            Pones a los Heat 3º y van 5º: <b className="text-amber-400">{POINTS.exact - 2} pt</b>.
          </li>
          <li>
            Pones a los Bulls 3º y van 8º: <b className="text-zinc-300">0 pts</b>.
          </li>
          <li>
            Pones a los Lakers 5º y van 13º: <b className="text-red-400">0 pts</b>.
          </li>
        </ul>
      </section>

      <section className="card p-5">
        <h2 className="section-title">Premios</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Eliges un jugador (o un entrenador) para cada uno de los {AWARDS.length} premios: {AWARDS.map((a) => a.label).join(', ')}.
          Puntúas según el puesto en el que quede tu elección entre los <b className="text-zinc-200">tres primeros</b> del
          premio. Si queda fuera del top 3, 0 puntos.
        </p>

        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          {POINTS.awardPlaces.map((pts, i) => (
            <div key={i} className="rounded-xl bg-zinc-900 p-3">
              <p className="font-display text-4xl font-bold text-brand-400">{pts}</p>
              <p className="text-xs text-zinc-500">
                puntos si queda {['1º', '2º', '3º'][i]}
              </p>
            </div>
          ))}
        </div>

        <h4 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wider text-zinc-500">Ejemplo con el MVP</h4>
        <p className="text-sm text-zinc-400">
          Supón que el podio real es <b className="text-zinc-200">1º Jokić, 2º Dončić, 3º Wembanyama</b>:
        </p>
        <ul className="mt-2 space-y-1.5 text-sm text-zinc-300">
          <li>
            Si tú elegiste a Jokić: <b className="text-emerald-400">{POINTS.awardPlaces[0]} pts</b>.
          </li>
          <li>
            Si elegiste a Dončić: <b className="text-lime-400">{POINTS.awardPlaces[1]} pts</b>.
          </li>
          <li>
            Si elegiste a Wembanyama: <b className="text-amber-400">{POINTS.awardPlaces[2]} pt</b>.
          </li>
          <li>
            Si elegiste a cualquier otro: <b className="text-zinc-400">0 pts</b>.
          </li>
        </ul>

        <h4 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Antes de que se anuncien
        </h4>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-zinc-400">
          <li>
            El premio se decide al final de la temporada. Mientras tanto van saliento los favoritos y esos
            nombres cuentan como podio <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-amber-300">provisional</span>.
          </li>
          <li>Los puntos de premios ya se suman con ese podio provisional, así que pueden subir o bajar hasta que se anuncie el real.</li>
          <li>Cuando se anuncian los tres primeros, el podio real sustituye al provisional.</li>
          <li>En la comparativa, un <b className="text-zinc-200">—</b> significa que el premio aún no está decidido.</li>
        </ul>
      </section>

      <section className="card p-5">
        <h3 className="font-display text-2xl font-bold uppercase tracking-wide">Desempate</h3>
        <p className="mt-1 text-sm text-zinc-400">
          Si dos personas tienen los mismos puntos, va por delante quien cumpla antes este orden:
        </p>
        <ol className="mt-3 divide-y divide-zinc-800/70">
          {TIEBREAKERS.map((t, i) => (
            <li key={t.label} className="flex items-center gap-3 py-2.5">
              <span className="w-6 text-center font-display text-2xl font-bold text-brand-400">{i + 1}</span>
              <div className="min-w-0">
                <p className="text-sm font-medium">{t.label}</p>
                <p className="text-xs text-zinc-500">{t.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="card p-5">
        <h3 className="font-display text-2xl font-bold uppercase tracking-wide">Máximos</h3>
        <div className="mt-3 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-zinc-900 p-3">
            <p className="font-display text-3xl font-bold">{MAX_PER_CONFERENCE}</p>
            <p className="text-xs text-zinc-500">por conferencia</p>
          </div>
          <div className="rounded-xl bg-zinc-900 p-3">
            <p className="font-display text-3xl font-bold">{MAX_AWARDS}</p>
            <p className="text-xs text-zinc-500">premios ({AWARDS.length} × {POINTS.award})</p>
          </div>
          <div className="rounded-xl bg-brand-500/10 p-3">
            <p className="font-display text-3xl font-bold text-brand-300">{MAX_TOTAL}</p>
            <p className="text-xs text-zinc-500">total</p>
          </div>
        </div>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-xs text-zinc-500">
          <li>La clasificación se actualiza sola: los puntos cambian según avanza la temporada.</li>
          <li>Hasta que no haya partidos jugados, las conferencias no puntúan.</li>
          <li>Hasta que no se anuncien los premios o se pongan a los posibles ganadores, no puntúan.</li>
        </ul>
      </section>
    </div>
  );
}
