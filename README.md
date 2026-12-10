# Harold Pronos

Site de codes promo (Next.js + Supabase). Le projet Supabase est déjà créé et branché dans `.env.local`.

## Lancer en local
1. `npm install`
2. `npm run dev` : site sur http://localhost:3000, admin sur http://localhost:3000/admin

## Reste à faire côté Supabase (tableau de bord)
- Authentication : désactiver les inscriptions publiques, puis créer le compte du client (email + mot de passe).

## Mise en ligne (Vercel)
Ajoute les deux variables de `.env.local` dans Vercel. `vercel.json` programme un ping quotidien (`/api/ping`) qui évite la pause du plan gratuit Supabase.
