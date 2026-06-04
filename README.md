# CDM 2026 — Pronos entre potes

Calendrier interactif de la Coupe du Monde de la FIFA 2026 (réplique du poster officiel) :
chacun remplit son tableau de pronostics sur son URL, les classements de groupes se calculent
en direct, et le tableau final se propage automatiquement (1A/2B dès qu'un groupe est complet,
V74/V97… dès qu'un vainqueur est connu, tirs au but en cas d'égalité).

**Les horaires affichés sont en heure locale du stade** (précalculés depuis le calendrier
officiel publié en heure de l'Est : ET, ET-1 Houston/Dallas/Kansas City, ET-2
Guadalajara/Mexico/Monterrey, ET-3 côte Ouest). Le survol de l'heure affiche la référence ET.

## Stack

- Next.js 15 (App Router) · React 19 · TypeScript
- Prisma + PostgreSQL (Railway)
- Déploiement Vercel

## Mise en route

```bash
npm install
cp .env.example .env        # renseigner DATABASE_URL (Railway)
npm run db:push             # crée la table Prono
npm run dev
```

Si tu utilises ton instance Railway partagée, ajoute `?schema=cdm2026` à l'URL
pour isoler le projet dans son propre schéma.

## Déploiement Vercel

1. Pousser le repo sur GitHub puis l'importer dans Vercel.
2. Variable d'environnement : `DATABASE_URL` (la même qu'en local).
3. Le build exécute `prisma generate` automatiquement (`postinstall` + script `build`).

## Utilisation

- `/` — liste des tableaux + création par pseudo
- `/{pseudo}` — le tableau d'un joueur (créé à la première sauvegarde, pas de compte)
- `/resultats` — tableau spécial servant de référence : on y saisit les vrais scores
- `/compare` — leaderboard : 3 pts score exact, 1 pt bonne issue, calculé contre `/resultats`

## Modèle de données

Un seul modèle, un blob JSON par joueur :

```prisma
model Prono {
  id        String   @id @default(cuid())
  slug      String   @unique
  data      Json     @default("{}")   // { scores, teams, pens }
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

- `scores` : `"12h" -> "2"` (match 12, domicile)
- `teams`  : surcharges manuelles des slots du tableau final (ex. meilleurs 3e)
- `pens`   : vainqueur aux tirs au but quand un match à élimination directe est saisi nul

La sauvegarde est automatique (PUT debounced 600 ms sur `/api/prono/{slug}`).

Calendrier sous réserve de modification — source FIFA v17 (10/04/2026).
