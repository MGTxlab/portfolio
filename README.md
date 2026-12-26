# Portfolio · Mamadou dit Gaston TRAORÉ

Site personnel servi sur **https://gastontraore.dev** : Data Science, IoT, full-stack.

Vite + React + TypeScript (servi par Preact en production) · CSS Modules · GSAP + ScrollTrigger · Lenis · Three.js · canvas-confetti · bilingue FR/EN · 100 % statique.

## Commandes

```bash
npm install        # installer les dépendances (une seule fois)
npm run dev        # serveur de développement → http://localhost:5173
npm run build      # build de production dans dist/
npm run preview    # tester le build → http://localhost:4173
```

Outils facultatifs :

```bash
npm run images     # reconvertit assets/ (captures, photo) en WebP dans src/assets/img/
npm run og         # régénère public/og.png (1200×630) depuis le hero + l'icône Apple (preview lancé)
npm run shots      # captures desktop et mobile dans shots/ (serveur dev lancé)
```

Si Playwright réclame un navigateur : `npx playwright install chromium`.

## Modifier le contenu

**Tout le texte est dans [`src/content.ts`](src/content.ts)**, en deux objets de même forme : `fr` et `en`. Modifie toujours les deux langues.

| Je veux changer… | Où |
|---|---|
| Email, GitHub, LinkedIn, CV | `site`, en haut de `content.ts` |
| Titre du hero (les `*mots*` entre astérisques passent en or) | `hero.title` |
| Parcours | `journey.education` / `journey.experience` |
| Chiffres clés | `stats.items` |
| Projets, onglets, détails | `projects.items` (champ `tab` : `shipped`, `data`, `academic`) |
| Stack | `STACK_FAMILIES` |

**Captures et photo** : remplace les fichiers dans `assets/captures/` ou `assets/photo/`, lance `npm run images`. Pour une nouvelle capture, ajoute-la aussi dans [`scripts/images.mjs`](scripts/images.mjs) et [`src/assets/images.ts`](src/assets/images.ts).

**CV** : remplace `public/cv.pdf` en gardant le même nom.

**Couleurs, typos, espacements** : [`src/styles/tokens.css`](src/styles/tokens.css). Le thème clair est défini dans le bloc `:root[data-theme='light']` du même fichier ; le choix du visiteur est mémorisé (sombre par défaut).

**L'éclair** (signal doré qui se trace au défilement) : [`src/components/SignalRail.tsx`](src/components/SignalRail.tsx). L'état du signal de chaque section se règle avec l'attribut `data-signal-state` (`raw`, `filtered`, `stepped`, `calm`).

## Formulaire de contact

Le formulaire envoie vers l'URL de la variable d'environnement `VITE_FORM_ENDPOINT` (aucune clé dans le code).

1. Crée un formulaire gratuit sur https://formspree.io (adresse de réception : ton email).
2. En local : copie `.env.example` en `.env.local` et colle l'URL (`https://formspree.io/f/xxxx`).
3. Sur Vercel : *Project → Settings → Environment Variables* → `VITE_FORM_ENDPOINT` = la même URL, puis redéploie.

Sans cette variable, le formulaire affiche un message invitant à écrire par email.

## Déploiement (Vercel) et domaine

La configuration est dans [`vercel.json`](vercel.json) : preset Vite, `npm ci`, build `npm run build`, dossier `dist`. Node 24 (`engines`). Chaque `git push` sur `main` redéploie.

Après `npm install <paquet>`, commite **`package.json` et `package-lock.json` ensemble**, sinon le build Vercel échoue (« not in sync »).

Vercel utilise une version de npm plus récente que celle de Windows (npm 12), plus stricte sur le lock file. Après avoir ajouté ou retiré un paquet, régénère le lock avec cette version avant de commiter :

```bash
npx npm@latest install --package-lock-only --ignore-scripts
```

**Brancher gastontraore.dev (DNS chez Sav.com)** :

1. Vercel → projet → *Settings → Domains* → ajoute `gastontraore.dev` et `www.gastontraore.dev` (choisis la redirection `www` → domaine nu).
2. Chez Sav.com → *Domains → gastontraore.dev → DNS / Manage DNS records*, supprime les anciens enregistrements A/AAAA/CNAME de la racine et de `www` (parking), puis ajoute :
   - `A` · hôte `@` · valeur `76.76.21.21`
   - `CNAME` · hôte `www` · valeur `cname.vercel-dns.com`

   Si Vercel affiche d'autres valeurs dans *Domains*, utilise celles de Vercel.
3. Attends la propagation (quelques minutes à quelques heures) : Vercel passe le domaine en « Valid Configuration » et émet le certificat HTTPS tout seul. `.dev` impose HTTPS, c'est normal.

Vérifier l'aperçu LinkedIn : https://www.linkedin.com/post-inspector/

## Accessibilité, mouvement, performance

- `prefers-reduced-motion` : pas d'écran de chargement, pas de défilement doux, aucune apparition, hero en SVG statique.
- Appareil faible (≤ 2 cœurs, ≤ 2 Go, économiseur de données, pas de WebGL) : hero en SVG statique.
- La scène Three.js est chargée à part, à la première interaction ; le SVG identique s'affiche en attendant.
- L'écran de chargement dure au plus 1,5 s, une fois par onglet.
- Panneau « Détails » : `<dialog>` natif (focus piégé, Échap, retour du focus).
- Preact remplace react-dom au build (alias dans `vite.config.ts`) : retirer le bloc `resolve.alias` pour revenir à React pur.
