import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { championOf, countFilled, normalizePronoData } from "@/lib/logic";
import { NAME_BY_CODE } from "@/lib/data";
import HomeForm from "@/components/HomeForm";

export const dynamic = "force-dynamic";

export default async function Home() {
  const pronos = await prisma.prono.findMany({
    orderBy: { updatedAt: "desc" },
    take: 50,
  });

  return (
    <main className="page">
      <h1>Coupe du Monde de la FIFA <span>2026</span></h1>
      <p className="sub">Pronos entre potes · 104 matchs · heure locale des stades</p>

      <HomeForm />

      <div className="cards">
        {pronos.map((p: { slug: string; data: unknown }) => {
          const data = normalizePronoData(p.data);
          const champ = championOf(data);
          return (
            <Link key={p.slug} href={`/${p.slug}`} className="card">
              <b>{p.slug}</b>
              <span>
                {countFilled(data)}/104 matchs
                {champ && <> · champion : <span className="champ">{NAME_BY_CODE[champ] || champ}</span></>}
              </span>
            </Link>
          );
        })}
        {pronos.length === 0 && (
          <p className="hint">Aucun tableau pour l'instant — entre un pseudo ci-dessus pour créer le tien.</p>
        )}
      </div>

      <div className="links">
        <Link href="/compare" className="btn">Comparer les tableaux</Link>
        <Link href="/resultats" className="btn">Résultats officiels</Link>
      </div>

      <p className="hint">
        Le tableau <b>resultats</b> sert de référence : remplissez-y les vrais scores au fil de la
        compétition, la page « Comparer » calcule alors les points de chacun
        (3 pts score exact, 1 pt bonne issue).
      </p>
    </main>
  );
}