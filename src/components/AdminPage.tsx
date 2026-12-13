import { useState } from 'react';
import { ArrowLeft, CalendarPlus, Crown, Lightbulb, ListOrdered, Medal, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { fetchStandings } from '../lib/espn';
import { ArchivedBanner, SeasonSwitcher } from './SeasonSwitcher';
import { Logo } from './Logo';
import { href, navigate } from '../lib/route';
import clsx from 'clsx';
import { useActiveProfile, useStore } from '../store/useStore';
import { AWARDS, type Award } from '../data/awards';
import { fetchSuggestionsFromUrl, parseNames } from '../lib/suggestions';
import { usePlayers } from '../hooks/usePlayers';
import { listFor, suggestionsFor, type Player } from '../lib/players';
import { POINTS, normalizeName } from '../lib/scoring';
import { Avatar } from './Avatar';
import { AdminBar } from './AdminBar';
import { NewProfileForm, ProfileBar } from './ProfileBar';
import { ConferencePicks } from './ConferencePicks';
import { AwardsPanel } from './AwardsPanel';
import { PlayerCombobox } from './PlayerCombobox';

type Tab = 'picks' | 'awards' | 'winners' | 'suggestions' | 'seasons';

const PLACE_LABEL = ['1º', '2º', '3º'];

function WinnersPanel() {
  const podium = useStore((s) => s.actualPodium);
  const setActualPodium = useStore((s) => s.setActualPodium);
  const { players, loading } = usePlayers();
  const saved = useStore((s) => s.season.suggestions) ?? {};

  function setPlace(award: Award, place: number, value: string) {
    const slots = [...(podium[award.id] ?? ['', '', ''])];
    if (value.trim() && slots.some((n, i) => i !== place && n.trim() && normalizeName(n) === normalizeName(value))) {
      toast.error(`${value} ya está en otro puesto de este premio.`);
      return;
    }
    slots[place] = value;
    setActualPodium(award.id, slots);
  }

  return (
    <section className="mx-auto max-w-2xl card p-5">
      <h2 className="section-title">Ganadores reales</h2>
      <p className="mb-4 mt-1 text-sm text-zinc-500">
        Apunta los tres primeros de cada premio cuando se anuncien. Es común a todas las personas y puntúa al instante:
        1º {POINTS.awardPlaces[0]} pts, 2º {POINTS.awardPlaces[1]} y 3º {POINTS.awardPlaces[2]}.
      </p>
      <ul className="space-y-5">
        {AWARDS.map((award) => (
          <li key={award.id}>
            <p className="mb-2 text-sm font-medium">{award.label}</p>
            <div className="space-y-2">
              {PLACE_LABEL.map((label, place) => {
                const value = podium[award.id]?.[place] ?? '';
                const selected = players.find((p) => normalizeName(p.name) === normalizeName(value));
                return (
                  <div key={label} className="flex items-center gap-3">
                    <span className="w-6 shrink-0 text-center font-display text-xl font-bold text-brand-400">{label}</span>
                    {value ? (
                      <Avatar
                        name={value}
                        id={selected?.id}
                        coach={award.kind === 'coach'}
                        size={40}
                        className="ring-2 ring-brand-500/70"
                      />
                    ) : (
                      <span className="size-10 shrink-0 rounded-full border border-dashed border-zinc-700" />
                    )}
                    <div className="min-w-0 flex-1">
                      <PlayerCombobox
                        id={`winner-${award.id}-${place}`}
                        value={value}
                        onChange={(v) => setPlace(award, place, v)}
                        players={listFor(players, award.kind)}
                        kind={award.kind}
                        suggestions={suggestionsFor(award, players, saved[award.id])}
                        loading={loading}
                        placeholder={award.kind === 'coach' ? 'Busca un entrenador' : undefined}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function LeaderPanel({ award, top, players }: { award: Award; top: string[]; players: Player[] }) {
  const real = useStore((s) => s.actualPodium[award.id] ?? ['', '', '']);
  const setActualPodium = useStore((s) => s.setActualPodium);

  const slots = [0, 1, 2].map((i) => top[i] ?? '');
  const confirmed = slots.every((n, i) => normalizeName(real[i] ?? '') === normalizeName(n));
  const hasReal = real.some((n) => n.trim());

  return (
    <div
      className={clsx(
        'mt-3 rounded-xl border p-3',
        confirmed ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-zinc-800 bg-zinc-900/60',
      )}
    >
      <ol className="space-y-2">
        {slots.map((name, i) =>
          name ? (
            <li key={i} className="flex items-center gap-3">
              <span className="w-6 text-center font-display text-xl font-bold text-brand-400">{PLACE_LABEL[i]}</span>
              <Avatar
                name={name}
                id={players.find((p) => normalizeName(p.name) === normalizeName(name))?.id}
                coach={award.kind === 'coach'}
                size={40}
              />
              <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
            </li>
          ) : null,
        )}
      </ol>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800 pt-3">
        <div className="min-w-0 text-xs">
          {confirmed ? (
            <span className="text-emerald-300">Podio confirmado como real</span>
          ) : (
            <span className="text-zinc-500">Provisional: puntúa mientras no se confirme</span>
          )}
          {!confirmed && hasReal && (
            <p className="text-amber-300">Real guardado ahora: {real.filter(Boolean).join(', ')}.</p>
          )}
        </div>
        {confirmed ? (
          <button
            onClick={() => setActualPodium(award.id, ['', '', ''])}
            className="rounded-lg border border-red-500/30 px-3 py-1.5 text-sm text-red-300 transition hover:bg-red-500/10"
          >
            Quitar
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-sm text-zinc-300">¿Es el podio real?</span>
            <button
              onClick={() => {
                setActualPodium(award.id, slots);
                toast.success('Podio real guardado');
              }}
              className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-brand-500"
            >
              Sí
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function SuggestionEditor({ award, saved, players }: { award: Award; saved: string[]; players: Player[] }) {
  const setSuggestions = useStore((s) => s.setSuggestions);
  const [url, setUrl] = useState('');
  const [text, setText] = useState(saved.join('\n'));
  const [busy, setBusy] = useState(false);

  const names = parseNames(text);
  const dirty = names.join('\n') !== saved.join('\n');
  const top = [0, 1, 2].map((i) => names[i] ?? '');

  function setTop(place: number, value: string) {
    const slots = [...top];
    slots[place] = value.trim();
    const filled = slots.filter(Boolean);
    if (new Set(filled.map(normalizeName)).size !== filled.length) {
      toast.error(`${value} ya está en otro puesto de este premio.`);
      return;
    }
    const rest = names.slice(3).filter((n) => !filled.some((f) => normalizeName(f) === normalizeName(n)));
    setText([...filled, ...rest].join('\n'));
  }

  async function read() {
    setBusy(true);
    try {
      setText((await fetchSuggestionsFromUrl(url.trim())).join('\n'));
      toast.success('Tabla leída: revisa la lista y guarda');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudo leer la página.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="rounded-xl border border-zinc-800 p-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-medium">{award.label}</p>
        <span className="text-xs text-zinc-500">
          {saved.length ? `${saved.length} guardados` : 'Automáticos o fijos'}
        </span>
      </div>

      {saved.length > 0 && <LeaderPanel award={award} top={saved.slice(0, 3)} players={players} />}

      <div className="mt-3 rounded-xl border border-zinc-800 p-3">
        <p className="mb-2 text-xs text-zinc-500">¿Tienes el top 3 en una imagen? Elígelo a mano y pulsa Guardar.</p>
        <div className="space-y-2">
          {PLACE_LABEL.map((label, place) => (
            <div key={label} className="flex items-center gap-3">
              <span className="w-6 shrink-0 text-center font-display text-xl font-bold text-brand-400">{label}</span>
              <div className="min-w-0 flex-1">
                <PlayerCombobox
                  id={`top-${award.id}-${place}`}
                  value={top[place]}
                  onChange={(v) => setTop(place, v)}
                  players={listFor(players, award.kind)}
                  kind={award.kind}
                  suggestions={suggestionsFor(award, players, saved)}
                  placeholder={award.kind === 'coach' ? 'Busca un entrenador' : undefined}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://www.basketball-reference.com/friv/mvp.html"
          className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm outline-none focus:border-brand-500"
        />
        <button
          onClick={read}
          disabled={busy || !url.trim()}
          className="rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-200 transition hover:border-zinc-500 disabled:opacity-40"
        >
          {busy ? 'Leyendo…' : 'Leer'}
        </button>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={5}
        placeholder="Un nombre por línea (o pulsa Leer con una URL)"
        className="mt-2 w-full resize-y rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm outline-none focus:border-brand-500"
      />

      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-xs text-zinc-500">{names.length}/15 nombres</span>
        <span className="flex gap-2">
          {saved.length > 0 && (
            <button
              onClick={() => {
                setSuggestions(award.id, []);
                setText('');
              }}
              className="rounded-lg px-3 py-1.5 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
            >
              Vaciar lista
            </button>
          )}
          <button
            onClick={() => {
              setSuggestions(award.id, names);
              toast.success('Sugerencias guardadas');
            }}
            disabled={!dirty}
            className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-brand-500 disabled:opacity-40"
          >
            Guardar
          </button>
        </span>
      </div>
    </li>
  );
}

function SuggestionsPanel() {
  const season = useStore((s) => s.season);
  const { players } = usePlayers();
  const saved = season.suggestions ?? {};

  return (
    <section className="mx-auto max-w-2xl card p-5">
      <h2 className="section-title">Posibles ganadores</h2>
      <p className="mt-1 text-sm text-zinc-500">
        La lista de favoritos de cada premio. Los tres primeros cuentan como podio provisional y suman puntos hasta
        que se confirme el real. La lista se actualiza a mano con estos pasos, y el ganador real también se puede apuntar en
        la pestaña Ganadores reales.
      </p>
      <ol className="mb-4 mt-3 list-decimal space-y-1 pl-5 text-sm text-zinc-400">
        <li>Pega la URL de la tabla (Basketball Reference o Hashtag Basketball) en el premio.</li>
        <li>Pulsa <b className="text-zinc-200">Leer</b>: se rellena la lista con los primeros nombres. Revísala o corrígela.</li>
        <li>Pulsa <b className="text-zinc-200">Guardar</b> para aplicarla. Hasta entonces no cambia nada.</li>
        <li>Cuando se anuncie el ganador, usa <b className="text-zinc-200">¿Es el premio real? → Sí</b>.</li>
      </ol>
      <p className="mb-4 text-xs text-zinc-500">
        Si Leer falla, escribe los nombres a mano, uno por línea.
      </p>
      <ul className="space-y-3">
        {AWARDS.map((award) => (
          <SuggestionEditor
            key={`${season.id}-${award.id}-${(saved[award.id] ?? []).join('|')}`}
            award={award}
            saved={saved[award.id] ?? []}
            players={players}
          />
        ))}
      </ul>
    </section>
  );
}

function nextLabel(label: string): string {
  const m = /^(\d{4})-(\d{2})$/.exec(label);
  if (!m) return '';
  const y = Number(m[1]) + 1;
  return `${y}-${String((y + 1) % 100).padStart(2, '0')}`;
}

function StartSeasonModal({
  label,
  names,
  busy,
  onCancel,
  onConfirm,
}: {
  label: string;
  names: string[];
  busy: boolean;
  onCancel: () => void;
  onConfirm: (names: string[]) => void;
}) {
  const [picked, setPicked] = useState<string[]>(names);
  const toggle = (n: string) => setPicked((c) => (c.includes(n) ? c.filter((x) => x !== n) : [...c, n]));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={onCancel}>
      <div role="dialog" aria-modal="true" className="card w-full max-w-md p-5" onClick={(e) => e.stopPropagation()}>
        <h3 className="section-title">Nueva temporada {label}</h3>
        <p className="mt-1 text-sm text-zinc-500">
          Se congelará la clasificación actual. ¿Quién repite? Se crearán con las predicciones vacías.
        </p>

        {names.length > 0 ? (
          <>
            <div className="mb-2 mt-4 flex items-center justify-between text-xs text-zinc-500">
              <span>
                {picked.length}/{names.length} participantes
              </span>
              <span className="flex gap-3">
                <button onClick={() => setPicked(names)} className="hover:text-zinc-200">Todos</button>
                <button onClick={() => setPicked([])} className="hover:text-zinc-200">Ninguno</button>
              </span>
            </div>
            <ul className="max-h-64 space-y-1.5 overflow-y-auto">
              {names.map((n) => (
                <li key={n}>
                  <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-zinc-800 px-3 py-2 text-sm transition hover:border-zinc-600">
                    <input type="checkbox" checked={picked.includes(n)} onChange={() => toggle(n)} className="accent-brand-500" />
                    {n}
                  </label>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-4 text-sm text-zinc-500">No hay participantes en la temporada vigente.</p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onCancel} className="rounded-lg px-3 py-2 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100">
            Cancelar
          </button>
          <button
            onClick={() => onConfirm(picked)}
            disabled={busy}
            className="rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-brand-500 disabled:opacity-50"
          >
            {busy ? 'Creando…' : 'Crear temporada'}
          </button>
        </div>
      </div>
    </div>
  );
}

function SeasonsPanel() {
  const seasons = useStore((s) => s.seasons);
  const season = useStore((s) => s.season);
  const allProfiles = useStore((s) => s.allProfiles);
  const startSeason = useStore((s) => s.startSeason);
  const unarchiveSeason = useStore((s) => s.unarchiveSeason);
  const deleteSeason = useStore((s) => s.deleteSeason);
  const list = seasons.length ? seasons : [season];
  const current = [...list].reverse().find((x) => !x.archived);
  const [label, setLabel] = useState(nextLabel(current?.label ?? ''));
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  const names = current
    ? allProfiles.filter((p) => (p.season ?? list[0].id) === current.id).sort((a, b) => a.createdAt - b.createdAt).map((p) => p.name)
    : [];

  function ask() {
    if (!/^\d{4}-\d{2}$/.test(label.trim())) return toast.error('Usa el formato 2027-28.');
    setOpen(true);
  }

  async function start(chosen: string[]) {
    const id = label.trim();
    setBusy(true);
    try {
      const { standings } = await fetchStandings();
      if (await startSeason(id, standings, chosen)) {
        toast.success(`Temporada ${id} creada`);
        setOpen(false);
      }
    } catch {
      toast.error('No se pudo leer la clasificación de ESPN; no se ha cambiado nada.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-2xl card p-5">
      <h2 className="section-title">Temporadas</h2>
      <p className="mb-4 mt-1 text-sm text-zinc-500">
        Al crear una temporada nueva, la vigente se archiva con su clasificación final (como una captura): se sigue
        viendo y comparando, pero ya no se actualiza. La nueva empieza con las predicciones vacías.
      </p>
      <ul className="mb-5 space-y-1.5 text-sm">
        {[...list].reverse().map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800 px-3 py-2">
            <span className="font-medium">{s.label}</span>
            <span className="flex items-center gap-3 text-xs text-zinc-500">
              {s.archived ? 'Archivada' : 'Vigente'}
              {s.archived && (
                <button
                  onClick={() => {
                    if (window.confirm(`Se reabrirá ${s.label} y volverá a usar la clasificación en directo de ESPN. ¿Seguir?`)) unarchiveSeason(s.id);
                  }}
                  className="rounded-md border border-zinc-700 px-2 py-1 text-zinc-300 transition hover:border-zinc-500 hover:text-white"
                >
                  Desarchivar
                </button>
              )}
              {seasons.length > 1 && (
                <button
                  onClick={() => {
                    if (window.confirm(`Se eliminará la temporada ${s.label} con todos sus participantes, predicciones y premios. No se puede deshacer. ¿Seguro?`)) void deleteSeason(s.id);
                  }}
                  aria-label={`Eliminar ${s.label}`}
                  className="rounded-md border border-red-500/30 p-1.5 text-red-400 transition hover:bg-red-500/10"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="2027-28"
          className="w-32 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm outline-none focus:border-brand-500"
        />
        <button
          onClick={ask}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-brand-500"
        >
          <CalendarPlus size={15} /> Archivar vigente y crear nueva
        </button>
      </div>
      {open && (
        <StartSeasonModal label={label.trim()} names={names} busy={busy} onCancel={() => !busy && setOpen(false)} onConfirm={start} />
      )}
    </section>
  );
}

export function AdminPage() {
  const userEmail = useStore((s) => s.userEmail);
  const isAdmin = useStore((s) => s.isAdmin);
  const status = useStore((s) => s.status);
  const hasProfiles = useStore((s) => s.profiles.length > 0);
  const profile = useActiveProfile();
  const season = useStore((s) => s.season);
  const [tab, setTab] = useState<Tab>('picks');

  const tabs: { id: Tab; label: string; icon: typeof Crown }[] = [
    { id: 'picks', label: 'Predicciones', icon: ListOrdered },
    { id: 'awards', label: 'Premios', icon: Crown },
    { id: 'winners', label: 'Ganadores reales', icon: Medal },
    { id: 'suggestions', label: 'Posibles ganadores', icon: Lightbulb },
    { id: 'seasons', label: 'Temporadas', icon: CalendarPlus },
  ];

  function body() {
    if (!userEmail) {
      return (
        <div className="mx-auto mt-12 max-w-sm card p-6">
          <h2 className="mb-1 font-display text-3xl font-bold uppercase">Zona admin</h2>
          <p className="text-sm text-zinc-500">Entra con la cuenta de Google autorizada para editar.</p>
        </div>
      );
    }

    if (!isAdmin) {
      return (
        <div className="mx-auto mt-12 max-w-sm rounded-2xl border border-red-500/30 bg-red-500/5 p-6">
          <h2 className="mb-1 font-display text-3xl font-bold uppercase">Sin permisos</h2>
          <p className="text-sm text-zinc-400">
            La cuenta <b>{userEmail}</b> no es admin. Usa la que pusiste en <code>firestore.rules</code>.
          </p>
        </div>
      );
    }

    if (status === 'loading') return <div className="mt-8 h-64 animate-pulse rounded-2xl bg-zinc-900/60" />;

    if (!hasProfiles) {
      return (
        <div className="mx-auto mt-12 max-w-sm card p-6">
          <h2 className="mb-1 font-display text-3xl font-bold uppercase">Primera persona</h2>
          <p className="mb-4 text-sm text-zinc-500">Añade a la primera persona para empezar.</p>
          <NewProfileForm autoFocus />
        </div>
      );
    }

    return (
      <>
        <nav className="flex gap-1 overflow-x-auto border-b border-zinc-800">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={clsx(
                'inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition sm:px-4',
                tab === id
                  ? 'border-brand-500 text-brand-300'
                  : 'border-transparent text-zinc-500 hover:text-zinc-200',
              )}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </nav>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <SeasonSwitcher />
          <span className="text-xs text-zinc-500">Editando la temporada {season.label}</span>
        </div>
        <div className="mt-4">
          <ArchivedBanner />
        </div>

        {tab !== 'winners' && tab !== 'suggestions' && tab !== 'seasons' && (
          <div className="mt-5">
            <ProfileBar manage />
          </div>
        )}

        <main className="mt-6">
          {tab === 'picks' && profile && (
            <div className="grid gap-5 lg:grid-cols-2">
              <ConferencePicks conf="east" picks={profile.picks.east} />
              <ConferencePicks conf="west" picks={profile.picks.west} />
            </div>
          )}
          {tab === 'awards' && profile && <AwardsPanel profile={profile} />}
          {tab === 'winners' && <WinnersPanel />}
          {tab === 'suggestions' && <SuggestionsPanel />}
          {tab === 'seasons' && <SeasonsPanel />}
        </main>
      </>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6">
      <header className="mb-6 flex flex-wrap items-center gap-3">
        <Logo size={52} />
        <div className="mr-auto">
          <h1 className="font-display text-4xl font-extrabold leading-none tracking-wide">
            Admin <span className="text-rdt-red-400">RDT</span>
          </h1>
          <a href={href('/')} onClick={(e) => { e.preventDefault(); navigate('/'); }} className="inline-flex items-center gap-1 text-sm text-zinc-500 transition hover:text-zinc-200">
            <ArrowLeft size={13} /> Volver a la app
          </a>
        </div>
        <AdminBar />
      </header>

      {body()}
    </div>
  );
}
