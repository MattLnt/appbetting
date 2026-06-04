"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  COL_OF, DATES, GROUP_TEAMS, LITE_GROUPS, MATCHES, Match,
  NAME_BY_CODE, PHASES, PHASE_COLOR, PHASE_LITE, REST_DAYS, VENUES, ZONES,
} from "@/lib/data";
import {
  PronoData, computeTable, koWinner, teamOf,
} from "@/lib/logic";

type Side = "h" | "a";
type View = "grid" | "list";

interface Props {
  slug: string;
  initial: PronoData;
}

const VENUE_BY_K = Object.fromEntries(VENUES.map((v) => [v.k, v]));

function phaseLabelOf(dateKey: string): string {
  const c = COL_OF[dateKey];
  const p = PHASES.find((p) => c >= COL_OF[p.from] && c <= COL_OF[p.to]);
  return p && !p.rest ? p.label : "";
}

export default function Board({ slug, initial }: Props) {
  const [state, setState] = useState<PronoData>(initial);
  const [view, setView] = useState<View>("grid");
  const [saveMsg, setSaveMsg] = useState("");
  const [saveOk, setSaveOk] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firstRender = useRef(true);

  /* défaut : liste sur petit écran (une seule fois, au montage) */
  useEffect(() => {
    if (window.matchMedia("(max-width: 640px)").matches) setView("list");
  }, []);

  /* ---------- sauvegarde debounced ---------- */
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    setSaveMsg("…"); setSaveOk(false);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/prono/${slug}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(state),
        });
        if (!res.ok) throw new Error();
        setSaveMsg("Sauvegardé ✓"); setSaveOk(true);
      } catch {
        setSaveMsg("Erreur de sauvegarde"); setSaveOk(false);
      }
    }, 600);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [state, slug]);

  /* ---------- mutations ---------- */
  const setScore = (key: string, val: string) =>
    setState((s) => ({ ...s, scores: { ...s.scores, [key]: val } }));

  const setTeam = (key: string, val: string) =>
    setState((s) => {
      const teams = { ...s.teams };
      const v = val.toUpperCase().trimStart();
      if (v.trim()) teams[key] = v; else delete teams[key];
      return { ...s, teams };
    });

  const setPen = (n: number, side: Side) =>
    setState((s) => ({ ...s, pens: { ...s.pens, [String(n)]: side } }));

  const resetAll = () => {
    if (!confirm("Effacer tous les scores et équipes saisis ?")) return;
    setState({ scores: {}, teams: {}, pens: {} });
  };

  /* ---------- index ville|date -> match ---------- */
  const byCell = useMemo(() => {
    const idx: Record<string, Match> = {};
    MATCHES.forEach((m) => { idx[m.venue + "|" + m.date] = m; });
    return idx;
  }, []);

  const handlers = { state, setScore, setTeam, setPen };

  return (
    <>
      <header className="board-header">
        <div className="brand">
          <h1>Coupe du Monde de la FIFA <span>2026</span></h1>
          <p>
            Tableau de <b>{slug}</b> · horaires en <b>heure locale du stade</b> · sauvegarde automatique
          </p>
        </div>
        <div className="toolbar">
          <span id="saveState" className={saveOk ? "ok" : ""}>{saveMsg}</span>
          <div className="viewtoggle">
            <button type="button" className={view === "list" ? "on" : ""} onClick={() => setView("list")}>Liste</button>
            <button type="button" className={view === "grid" ? "on" : ""} onClick={() => setView("grid")}>Grille</button>
          </div>
          <button type="button" onClick={resetAll}>Réinitialiser</button>
        </div>
      </header>

      {view === "grid" ? (
        <div className="wrap">
          <div className="board">
            <div className="corner">Calendrier<br />des matches</div>
            {PHASES.map((p) => (
              <div
                key={p.id}
                className={"phase" + (p.rest ? " rest" : "")}
                style={{
                  gridColumn: `${COL_OF[p.from]} / ${COL_OF[p.to] + 1}`,
                  background: p.rest ? undefined : p.c,
                }}
              >
                {p.rest ? "Repos" : p.label}
              </div>
            ))}
            {DATES.map((d) => (
              <div
                key={d.key}
                className={"dayhead" + (REST_DAYS.has(d.key) ? " rest" : "")}
                style={{ gridColumn: COL_OF[d.key] }}
              >
                <span className="dw">{d.dow}</span>
                <span className="dn">{d.day}</span>
                <span className="dm">{d.month}</span>
              </div>
            ))}
            {VENUES.map((v, vi) => {
              const row = vi + 3;
              return (
                <Row key={v.k}>
                  <div
                    className="venue"
                    style={{ gridRow: row, gridColumn: 1, ["--zone" as string]: ZONES[v.zone].cssVar }}
                  >
                    <b>{v.name}</b>
                    <i>{ZONES[v.zone].label} · {v.utc}</i>
                  </div>
                  {DATES.map((d) => {
                    const m = byCell[v.k + "|" + d.key];
                    if (!m) {
                      return (
                        <div
                          key={d.key}
                          className={"slot" + (REST_DAYS.has(d.key) ? " rest" : "")}
                          style={{ gridRow: row, gridColumn: COL_OF[d.key] }}
                        />
                      );
                    }
                    return (
                      <MatchCell key={d.key} m={m} row={row} col={COL_OF[d.key]} {...handlers} />
                    );
                  })}
                </Row>
              );
            })}
          </div>
        </div>
      ) : (
        <ListView {...handlers} />
      )}

      <div className="note">
        Classements en direct calculés à partir des scores saisis · <em>vert</em> = qualifié (top 2) ·{" "}
        <u>orange</u> = 3<sup>e</sup> (repêchable parmi les 8 meilleurs). Dès qu'un groupe est complet,
        les places 1X/2X du tableau final se remplissent automatiquement, puis les vainqueurs (V74, V97…)
        remontent de tour en tour. En cas d'égalité en phase finale, clique sur le rond ● de l'équipe
        qualifiée aux tirs au but. Les places de meilleurs 3<sup>e</sup> (3·ABCDF…) se choisissent
        manuellement — tape le code (liste proposée), et tu peux forcer n'importe quelle case à la main.
      </div>

      <div className="legend">
        {Object.keys(GROUP_TEAMS).map((g) => (
          <Standings key={g} g={g} state={state} />
        ))}
      </div>

      <datalist id="dl-teams">
        {Object.entries(NAME_BY_CODE).map(([code, name]) => (
          <option key={code} value={code}>{name}</option>
        ))}
      </datalist>
    </>
  );
}

/* passthrough : ne crée aucun nœud DOM */
function Row({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

interface CellHandlers {
  state: PronoData;
  setScore: (key: string, val: string) => void;
  setTeam: (key: string, val: string) => void;
  setPen: (n: number, side: Side) => void;
}

/* ============================================================
   VUE LISTE (mobile) — un jour = une section, un match = une carte
   ============================================================ */

function ListView(h: CellHandlers) {
  const days = useMemo(() => {
    const byDate: Record<string, Match[]> = {};
    MATCHES.forEach((m) => { (byDate[m.date] ??= []).push(m); });
    Object.values(byDate).forEach((arr) => arr.sort((a, b) => a.time.localeCompare(b.time) || a.n - b.n));
    return DATES.filter((d) => byDate[d.key]).map((d) => ({ d, matches: byDate[d.key] }));
  }, []);

  return (
    <div className="list">
      {days.map(({ d, matches }) => (
        <section key={d.key}>
          <h2 className="lday">
            {d.dow} {d.day} {d.month}
            <i>{phaseLabelOf(d.key)}</i>
          </h2>
          {matches.map((m) => <ListMatch key={m.n} m={m} {...h} />)}
        </section>
      ))}
    </div>
  );
}

function ListMatch({ m, state, setScore, setTeam, setPen }: { m: Match } & CellHandlers) {
  const isKO = m.phase !== "G";
  const color = isKO ? PHASE_COLOR[m.phase as Exclude<typeof m.phase, "G">] : `var(--g${m.group})`;
  const darkBadge = isKO ? !PHASE_LITE.has(m.phase) : !LITE_GROUPS.has(m.group!);

  const a = state.scores[m.n + "h"] ?? "";
  const b = state.scores[m.n + "a"] ?? "";
  const tied = a !== "" && b !== "" && +a === +b;
  const w = isKO
    ? koWinner(m.n, state)
    : a !== "" && b !== "" ? (+a > +b ? "h" : +b > +a ? "a" : null) : null;

  return (
    <div
      className={"lmatch" + (darkBadge ? " dkbadge" : "") + (isKO && tied ? " tied" : "")}
      style={{ ["--mc" as string]: color }}
    >
      <div className="lhead">
        <span className="lbadge">{isKO ? m.n : `Gr. ${m.group}`}</span>
        <span>{VENUE_BY_K[m.venue].name}</span>
        <span className="ltime" title={`Heure de l'Est : ${m.et}`}>{m.time}</span>
      </div>
      {(["h", "a"] as Side[]).map((side) => {
        const key = m.n + side;
        const label = side === "h" ? m.home : m.away;
        const manual = state.teams[key] ?? "";
        const auto = isKO && !manual ? teamOf(m.n, side, state) : "";
        const win = w === side;
        const shown = manual || auto;
        return (
          <div key={side} className={"lrow" + (win ? " win" : "")}>
            {isKO ? (
              <input
                className={"lteamin" + (!manual && auto ? " auto" : "")}
                type="text"
                maxLength={12}
                list="dl-teams"
                placeholder={label}
                value={shown}
                onChange={(e) => setTeam(key, e.target.value)}
              />
            ) : (
              <span className="lteam">
                {label}<small>{NAME_BY_CODE[label] || ""}</small>
              </span>
            )}
            {isKO && (
              <button
                type="button"
                className={"pwin" + (tied && state.pens[String(m.n)] === side ? " on" : "")}
                title="Vainqueur aux tirs au but"
                onClick={() => setPen(m.n, side)}
              />
            )}
            <input
              className="lscore"
              type="number"
              min={0}
              max={99}
              inputMode="numeric"
              value={state.scores[key] ?? ""}
              onChange={(e) => setScore(key, e.target.value)}
            />
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================
   VUE GRILLE (poster)
   ============================================================ */

function MatchCell({
  m, row, col, state, setScore, setTeam, setPen,
}: { m: Match; row: number; col: number } & CellHandlers) {
  const isKO = m.phase !== "G";
  const color = isKO ? PHASE_COLOR[m.phase as Exclude<typeof m.phase, "G">] : `var(--g${m.group})`;
  const lite = isKO ? PHASE_LITE.has(m.phase) : LITE_GROUPS.has(m.group!);

  const a = state.scores[m.n + "h"] ?? "";
  const b = state.scores[m.n + "a"] ?? "";
  const tied = a !== "" && b !== "" && +a === +b;
  const w = isKO
    ? koWinner(m.n, state)
    : a !== "" && b !== "" ? (+a > +b ? "h" : +b > +a ? "a" : null) : null;

  return (
    <div
      className={"match" + (lite ? " lite" : "") + (isKO && tied ? " tied" : "")}
      style={{ gridRow: row, gridColumn: col, ["--mc" as string]: color }}
    >
      <div className="meta">
        <span>{m.n}</span>
        <span title={`Heure de l'Est : ${m.et}`}>{m.time}</span>
        <span>{isKO ? "" : m.group}</span>
      </div>
      {(["h", "a"] as Side[]).map((side) => {
        const key = m.n + side;
        const label = side === "h" ? m.home : m.away;
        const manual = state.teams[key] ?? "";
        const auto = isKO && !manual ? teamOf(m.n, side, state) : "";
        const win = w === side;
        return (
          <div key={side} className={"trow" + (win ? " win" : "")}>
            {isKO ? (
              <input
                className={"tname" + (!manual && auto ? " auto" : "")}
                type="text"
                maxLength={12}
                list="dl-teams"
                placeholder={label}
                value={manual || auto}
                title="Rempli automatiquement selon les résultats — clique pour forcer une équipe"
                onChange={(e) => setTeam(key, e.target.value)}
              />
            ) : (
              <span className="tname">{label}</span>
            )}
            <input
              className="score"
              type="number"
              min={0}
              max={99}
              inputMode="numeric"
              value={state.scores[key] ?? ""}
              onChange={(e) => setScore(key, e.target.value)}
            />
            {isKO && (
              <button
                type="button"
                className={"pwin" + (tied && state.pens[String(m.n)] === side ? " on" : "")}
                title="Vainqueur aux tirs au but"
                onClick={() => setPen(m.n, side)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================ */

function Standings({ g, state }: { g: string; state: PronoData }) {
  const rows = computeTable(g, state);
  const dark = !LITE_GROUPS.has(g);
  return (
    <div className={"lg" + (dark ? " dark" : "")} style={{ ["--gc" as string]: `var(--g${g})` }}>
      <h3>Groupe {g}</h3>
      <table>
        <thead>
          <tr><th>Équipe</th><th>J</th><th>+/-</th><th>Pts</th></tr>
        </thead>
        <tbody>
          {rows.map((t, i) => {
            const diff = t.bp - t.bc;
            return (
              <tr key={t.c} className={i < 2 ? "q" : i === 2 ? "t" : ""}>
                <td><b>{i + 1}</b>{t.c}<span>{NAME_BY_CODE[t.c] || ""}</span></td>
                <td>{t.j}</td>
                <td>{diff > 0 ? "+" : ""}{diff}</td>
                <td><b>{t.pts}</b></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}