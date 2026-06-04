import { GROUP_CODES, MATCHES, Match } from "./data";

/* ---------- Types ---------- */
export interface PronoData {
  scores: Record<string, string>;        // "12h" -> "2"
  teams: Record<string, string>;         // surcharge manuelle "89h" -> "FRA"
  pens: Record<string, "h" | "a">;       // vainqueur t.a.b. si égalité en ko
}

export const EMPTY_PRONO: PronoData = { scores: {}, teams: {}, pens: {} };

export function normalizePronoData(raw: unknown): PronoData {
  const d = (raw && typeof raw === "object" ? raw : {}) as Partial<PronoData>;
  return {
    scores: d.scores && typeof d.scores === "object" ? d.scores : {},
    teams: d.teams && typeof d.teams === "object" ? d.teams : {},
    pens: d.pens && typeof d.pens === "object" ? d.pens : {},
  };
}

const BY_N: Record<number, Match> = {};
MATCHES.forEach((m) => { BY_N[m.n] = m; });

const filled = (v: string | undefined | null): v is string => v != null && v !== "";

/* ---------- Classements de groupe ---------- */
export interface Row { c: string; j: number; bp: number; bc: number; pts: number }

export function computeTable(g: string, state: PronoData): Row[] {
  const stats: Record<string, Row> = {};
  GROUP_CODES[g].forEach((c) => { stats[c] = { c, j: 0, bp: 0, bc: 0, pts: 0 }; });
  for (const m of MATCHES) {
    if (m.group !== g) continue;
    const a = state.scores[m.n + "h"], b = state.scores[m.n + "a"];
    if (!filled(a) || !filled(b)) continue;
    const sa = +a, sb = +b;
    const H = stats[m.home], A = stats[m.away];
    H.j++; A.j++; H.bp += sa; H.bc += sb; A.bp += sb; A.bc += sa;
    if (sa > sb) H.pts += 3;
    else if (sb > sa) A.pts += 3;
    else { H.pts++; A.pts++; }
  }
  return Object.values(stats).sort((x, y) =>
    y.pts - x.pts ||
    (y.bp - y.bc) - (x.bp - x.bc) ||
    y.bp - x.bp ||
    GROUP_CODES[g].indexOf(x.c) - GROUP_CODES[g].indexOf(y.c)
  );
}

export function isGroupComplete(g: string, state: PronoData): boolean {
  return MATCHES.every((m) =>
    m.group !== g || (filled(state.scores[m.n + "h"]) && filled(state.scores[m.n + "a"]))
  );
}

/* ---------- Propagation du tableau final ---------- */
export function koWinner(n: number, state: PronoData): "h" | "a" | null {
  const a = state.scores[n + "h"], b = state.scores[n + "a"];
  if (!filled(a) || !filled(b)) return null;
  if (+a > +b) return "h";
  if (+b > +a) return "a";
  return state.pens[String(n)] || null; // égalité → vainqueur aux tirs au but
}

function resolveLabel(label: string, state: PronoData, depth: number): string {
  if (depth > 8) return "";
  let mm = label.match(/^([12])([A-L])$/);
  if (mm) {
    if (!isGroupComplete(mm[2], state)) return "";
    return computeTable(mm[2], state)[+mm[1] - 1].c;
  }
  mm = label.match(/^([VP])(\d+)$/);
  if (mm) {
    const ref = +mm[2];
    const w = koWinner(ref, state);
    if (!w) return "";
    const side = mm[1] === "V" ? w : (w === "h" ? "a" : "h");
    return teamOf(ref, side, state, depth + 1);
  }
  return ""; // meilleurs 3e (3·ABCDF…) : saisie manuelle
}

/** Équipe affichée pour un slot ko : surcharge manuelle, sinon résolution auto. */
export function teamOf(n: number, side: "h" | "a", state: PronoData, depth = 0): string {
  const manual = state.teams[n + side];
  if (manual) return manual;
  const m = BY_N[n];
  if (!m) return "";
  return resolveLabel(side === "h" ? m.home : m.away, state, depth);
}

export function championOf(state: PronoData): string {
  const w = koWinner(104, state);
  return w ? teamOf(104, w, state) : "";
}

/* ---------- Score de pronostics vs résultats officiels ----------
   3 pts score exact · 1 pt bonne issue (vainqueur ou nul)          */
export interface ScoreDetail { pts: number; exact: number; outcome: number; graded: number }

export function scoreAgainst(player: PronoData, ref: PronoData): ScoreDetail {
  let pts = 0, exact = 0, outcome = 0, graded = 0;
  for (const m of MATCHES) {
    const ra = ref.scores[m.n + "h"], rb = ref.scores[m.n + "a"];
    if (!filled(ra) || !filled(rb)) continue;
    const pa = player.scores[m.n + "h"], pb = player.scores[m.n + "a"];
    if (!filled(pa) || !filled(pb)) continue;
    graded++;
    if (+pa === +ra && +pb === +rb) { pts += 3; exact++; }
    else if (Math.sign(+pa - +pb) === Math.sign(+ra - +rb)) { pts += 1; outcome++; }
  }
  return { pts, exact, outcome, graded };
}

export function countFilled(state: PronoData): number {
  let c = 0;
  for (const m of MATCHES) {
    if (filled(state.scores[m.n + "h"]) && filled(state.scores[m.n + "a"])) c++;
  }
  return c;
}