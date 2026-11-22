import type { Profile, StandingRow, Standings } from './types';
import { AWARDS } from '../data/awards';

export const POINTS = {
  exact: 3, // posición exacta
  oneOff: 2, // a 1 puesto
  twoOff: 1, // a 2 puestos
  award: 5, // premio: primer puesto
  awardPlaces: [5, 3, 1], // premio: 1º, 2º y 3º
} as const;

export const MAX_PER_CONFERENCE = 10 * POINTS.exact;

export interface TeamScore {
  teamId: string;
  predicted: number;
  actual: number | null;
  diff: number | null;
  points: number;
}

export interface ConferenceScore {
  rows: TeamScore[];
  total: number;
  exact: number;
  /** Equipos a 1 puesto (2 pts) y a 2 puestos (1 pt), para desempatar. */
  oneOff: number;
  twoOff: number;
}

export function hasStarted(standings: Standings): boolean {
  return [...standings.east, ...standings.west].some((r) => r.wins + r.losses > 0);
}

export function scoreConference(picks: string[], actual: StandingRow[]): ConferenceScore {
  const rankOf = new Map(actual.map((r) => [r.teamId, r.rank]));

  const rows = picks.map<TeamScore>((teamId, i) => {
    const predicted = i + 1;
    const rank = rankOf.get(teamId) ?? null;
    const diff = rank === null ? null : Math.abs(rank - predicted);
    const points = diff === null ? 0 : Math.max(0, POINTS.exact - diff);
    return { teamId, predicted, actual: rank, diff, points };
  });

  return {
    rows,
    total: rows.reduce((sum, r) => sum + r.points, 0),
    exact: rows.filter((r) => r.diff === 0).length,
    oneOff: rows.filter((r) => r.diff === 1).length,
    twoOff: rows.filter((r) => r.diff === 2).length,
  };
}

export const normalizeName = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Podio real de cada premio: [1º, 2º, 3º], con '' en los puestos sin decidir. */
export type Podium = Record<string, string[]>;

export interface AwardScore {
  awardId: string;
  pick: string;
  podium: string[];
  /** Puesto en el que ha quedado la elección (1, 2 o 3), o null. */
  place: 1 | 2 | 3 | null;
  points: number;
  decided: boolean;
}

export function scoreAwards(profile: Profile, podium: Podium): AwardScore[] {
  return AWARDS.map((award) => {
    const pick = profile.awards[award.id] ?? '';
    const slots = podium[award.id] ?? [];
    const idx = pick.trim()
      ? slots.slice(0, 3).findIndex((n) => n.trim() !== '' && normalizeName(n) === normalizeName(pick))
      : -1;
    const place = idx >= 0 ? ((idx + 1) as 1 | 2 | 3) : null;
    const full = slots.length >= 3 && slots.slice(0, 3).every((n) => n.trim() !== '');
    return {
      awardId: award.id,
      pick,
      podium: slots,
      place,
      points: idx >= 0 ? POINTS.awardPlaces[idx] : 0,
      decided: place !== null || full,
    };
  });
}

export const awardsTotal = (scores: AwardScore[]): number => scores.reduce((sum, s) => sum + s.points, 0);

export interface ProfileTotals {
  east: ConferenceScore;
  west: ConferenceScore;
  awards: number;
  total: number;
}

export function scoreProfile(
  profile: Profile,
  standings: Standings,
  podium: Podium,
): ProfileTotals {
  const started = hasStarted(standings);
  const empty: ConferenceScore = { rows: [], total: 0, exact: 0, oneOff: 0, twoOff: 0 };
  const east = started ? scoreConference(profile.picks.east, standings.east) : empty;
  const west = started ? scoreConference(profile.picks.west, standings.west) : empty;
  const awards = awardsTotal(scoreAwards(profile, podium));
  return { east, west, awards, total: east.total + west.total + awards };
}

// Orden del ranking: puntos, luego equipos exactos, premios acertados, equipos a 1 puesto,
// equipos a 2 puestos y, por último, orden alfabético.
export function compareRanking(
  a: { name: string; t: ProfileTotals },
  b: { name: string; t: ProfileTotals },
): number {
  const key = (x: ProfileTotals): number[] => [
    x.total,
    x.east.exact + x.west.exact,
    x.awards,
    x.east.oneOff + x.west.oneOff,
    x.east.twoOff + x.west.twoOff,
  ];
  const ka = key(a.t);
  const kb = key(b.t);
  for (let i = 0; i < ka.length; i++) if (ka[i] !== kb[i]) return kb[i] - ka[i];
  return a.name.localeCompare(b.name, 'es', { sensitivity: 'base' });
}
