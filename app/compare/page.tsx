import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  championOf, countFilled, normalizePronoData, scoreAgainst,
} from "@/lib/logic";
import { NAME_BY_CODE } from "@/lib/data";
import type { ScoreDetail } from "@/lib/logic";

export const dynamic = "force-dynamic";

export const metadata = { title: "Comparer — CDM 2026 Pronos" };

type Rec = { slug: string; data: unknown };
type RowT = { slug: string; filled: number; champ: string; score: ScoreDetail | null };

export default async function ComparePage() {
  const all = await prisma.prono.findMany({ orderBy: { updatedAt: "desc" } });
  const ref = all.find((p: Rec) => p.slug === "resultats");
  const refData = ref ? normalizePronoData(ref.data) : null;
  const players = all.filter((p: Rec) => p.slug !== "resultats");

  const rows: RowT[] = players
    .map((p: Rec) => {
      const data = normalizePronoData(p.data);
      const champ = championOf(data);
      const score = refData ? scoreAgainst(data, refData) : null;
      return { slug: p.slug, filled: countFilled(data), champ, score };
    })
    .sort((a: RowT, b: RowT) => (b.score?.pts ?? 0) - (a.score?.pts ?? 0) || b.filled - a.filled);

  return (
    <main className="page">
      <h1>Comparer les <span>tableaux</span></h1>
      <p className="sub">
        {refData
          ? `Barème : 3 pts score exact · 1 pt bonne issue · ${countFilled(refData)} résultat(s) officiel(s) saisi(s)`
          : "Remplis le tableau « resultats » avec les vrais scores pour activer le classement"}
      </p>

      <table className="cmp-table">
        <thead>
          <tr>
            <th>Joueur</th>
            <th>Matchs remplis</th>
            <th>Champion prédit</th>
            {refData && <th>Exacts</th>}
            {refData && <th>Bonnes issues</th>}
            {refData && <th>Points</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r: RowT) => (
            <tr key={r.slug}>
              <td><Link href={`/${r.slug}`}>{r.slug}</Link></td>
              <td>{r.filled}/104</td>
              <td>{r.champ ? (NAME_BY_CODE[r.champ] || r.champ) : "—"}</td>
              {refData && <td>{r.score!.exact}</td>}
              {refData && <td>{r.score!.outcome}</td>}
              {refData && <td className="pts">{r.score!.pts}</td>}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={6}>Aucun tableau créé pour l'instant.</td></tr>
          )}
        </tbody>
      </table>

      <div className="links">
        <Link href="/" className="btn">← Accueil</Link>
        <Link href="/resultats" className="btn">Saisir les résultats officiels</Link>
      </div>
    </main>
  );
}