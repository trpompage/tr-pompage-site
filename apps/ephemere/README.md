# ÉPHÉMÈRE — prototype

Mini-app de diffusion privée, mono-créateur : **un drop par jour, effacé au bout de 24 h**,
accès par abonnement **à prix libre**. Interface façon Snapchat (stories plein écran,
médias à lecture unique, capture).

> **Prototype UI, données fictives.** Aucun backend, aucun paiement, aucun média réel.
> Ce dossier est indépendant du site vitrine TR Pompage qui vit à la racine du dépôt :
> il a son propre `package.json`, son propre `node_modules` et n'est pas touché par
> `npm run build` à la racine.

## Lancer

```bash
cd apps/ephemere
npm install
npm run dev          # http://localhost:3000
npm run build        # build de production
npm run typecheck    # tsc --noEmit

# captures d'écran (démarrer d'abord `npx next start -p 3210`)
PORT=3210 node scripts/captures.mjs
```

## Version autonome (une seule page HTML)

```bash
npm run standalone           # -> standalone/dist/ephemere.html
npm run standalone:verify    # parcours automatisé + relevé des erreurs console
```

Produit **un fichier unique d'environ 1,1 Mo**, sans aucune requête sortante : CSS
Tailwind, polices en data-URI et bundle React sont incorporés. Il s'ouvre par double-clic,
se met en pièce jointe, s'héberge n'importe où — et fonctionne hors ligne.

Ce sont **exactement les mêmes écrans** que l'app Next : seul le routage change.
`standalone/router.tsx` réimplémente `next/link` et `next/navigation` (adressage par
fragment, `#/messages/t_1`) et esbuild les substitue par alias — aucune page n'est
dupliquée ni modifiée pour cette cible.

Utile pour faire valider la maquette sans rien déployer. Ce n'est pas le format de
production : le vrai service a besoin d'un serveur (vérification d'âge, paiement,
purge réelle des médias).

## Régie de démonstration

Pastille en bas à droite. Elle permet de :

- basculer entre **Visiteur** (tout est flouté), **Abonné** (accès aux drops) et **Créateur** (studio + statistiques) ;
- **avancer l'horloge** de 1, 6 ou 12 h pour voir les drops se désaturer puis disparaître ;
- réinitialiser la session.

L'horloge est recalée à chaque chargement de page : les drops repartent avec leur âge
nominal. Sans ça, un onglet laissé ouvert une nuit afficherait un feed vide — ce qui est
le comportement voulu en production, mais inutilisable pour une démo.

## Écrans

| Route | Contenu |
| --- | --- |
| `/` | Porte d'âge, puis feed : rail de stories avec anneau de vie, drop du jour, grille |
| `/rejoindre` | Prix libre : molette de montant, paliers, réalités du paiement adulte |
| `/messages`, `/messages/[id]` | Fil de discussion, médias à lecture unique (8 s puis destruction) |
| `/profil` | Statut d'abonnement, versements créateur, signalement, mentions légales |
| `/studio` | Composer : caméra réelle si autorisée, légende, visibilité, durée de vie |
| `/studio/stats` | Revenus 14 j (abonnements / pourboires / à l'unité), indicateurs, drops en ligne |

Le **viewer plein écran** s'ouvre depuis n'importe quelle vignette : barres de progression
segmentées, appui long pour mettre en pause, appui gauche/droite pour naviguer, glisser
vers le bas pour fermer, `←`/`→`/`Échap` au clavier.

## Ce qui est faux, et pourquoi

| Élément | État | À brancher |
| --- | --- | --- |
| Médias | Dégradés générés depuis une graine texte | Bucket Supabase + URLs signées à durée courte |
| Vérification d'âge | Case déclarative | **Obligatoire** : prestataire certifié en double anonymat (voir plus bas) |
| Paiement | Aucun | CCBill / Segpay / Verotel — voir plus bas |
| Purge à 24 h | Filtre côté client | Tâche planifiée côté serveur + suppression réelle des objets |
| « Lecture unique » | État local | Ne peut être qu'un *dissuasif* — voir Limites |
| Statistiques | Chiffres fixes | Agrégats SQL |

Le seul média réel possible est celui capturé par la caméra dans `/studio` : il reste en
mémoire (data-URL), n'est jamais persisté et disparaît au rechargement.

## Contraintes de production (elles dictent l'architecture)

1. **Vérification d'âge — France, loi SREN.** Un service diffusant du contenu
   pornographique doit vérifier l'âge par un tiers certifié, en *double anonymat* :
   le vérificateur ne sait pas quel service est consulté, le service ne reçoit jamais
   l'identité. Une case « j'ai 18 ans » n'est pas conforme et expose à un blocage.
   L'écran `AgeGate` marque l'endroit où brancher le parcours du prestataire ; l'entrée
   ne doit être accordée que sur son jeton signé.
2. **Paiement.** Stripe et PayPal interdisent contractuellement le contenu adulte.
   Il faut un processeur spécialisé (CCBill, Segpay, Verotel, Epoch). Commission
   sensiblement plus élevée qu'un e-commerce classique — c'est ce que reflète le
   « net estimé » du studio.
3. **Hébergement.** Les CGU de Vercel excluent le contenu adulte : prévoir un VPS ou un
   hébergeur qui l'accepte explicitement, et un CDN vidéo compatible (Bunny, Mux).
   Le site TR Pompage à la racine, lui, reste sur Vercel — les deux ne doivent pas
   partager de projet de déploiement.
4. **Distribution.** L'App Store et le Play Store refusent tous deux ce type de contenu.
   La seule voie est la **PWA** — d'où le `manifest.ts` et le format « application » de
   l'interface.
5. **Contenu et consentement.** Modèle mono-créateur : vous êtes la seule personne à
   publier. Si une autre personne apparaît sur un média, il faut une autorisation écrite
   et une pièce d'identité conservées hors ligne, plus un canal de retrait effectif
   (les entrées « Signaler » et « Demander un retrait » du profil).

## Limites assumées

- **Les captures d'écran ne sont pas détectables sur le web.** La mention « les médias ne
  s'ouvrent qu'une fois » décrit une règle de service, pas une garantie technique. Aucune
  application, y compris Snapchat, ne peut empêcher qu'un écran soit photographié. À ne
  jamais présenter comme une protection.
- Le stockage local (`localStorage`, clé `ephemere.v1`) ne retient que le rôle, le montant
  et les déblocages. Rien de sensible.
- Pas encore de tests. La logique à couvrir en priorité :
  calcul de fraîcheur/expiration dans `lib/store.tsx` et formatage dans `lib/format.ts`.

## Structure

```
src/
  app/            routes App Router (une page par écran)
  components/
    shell/        cadre, porte d'âge, en-têtes, navigation
    feed/         rail de stories, vignette de drop
    story/        viewer plein écran
    messages/     conversation et lecture unique
    media/        générateur de vignettes + avatars
    join/         molette de prix libre
    demo/         régie de démonstration (à supprimer avant mise en ligne)
  lib/
    types.ts      modèle de données (calqué sur les futures tables Supabase)
    mock.ts       jeu de démonstration
    store.tsx     état client, horloge, cycle de vie des drops
    media.ts      générateur déterministe de visuels
    format.ts     euros, durées, compteurs
```

## Design

Nuit chaude et braise, volontairement distinct du site TR Pompage.
Jetons dans `app/globals.css` (`@theme`).

- Fond `#08070a` · texte `#f4efeb` · braise `#ff3d6e → #ff8a3d` · or `#e9c98d` · vert présence `#3ce08c`
- Display **Instrument Serif** · interface **Inter Tight** · données **JetBrains Mono**
- `prefers-reduced-motion` coupe toutes les animations décoratives.
