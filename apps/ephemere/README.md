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

Pastille en bas à droite. Elle rejoue les cinq étapes du parcours dans l'ordre —
Arrivée, En attente, Accepté, Abonné, Créateur — et permet d'**avancer l'horloge**
de 1, 6 ou 12 h pour voir les drops se désaturer puis disparaître.

Boucle intéressante à montrer : demander l'accès sous un pseudo, passer en
**Créateur**, retrouver sa propre demande en tête de file, l'accepter, revenir
en **Abonné**.

L'horloge est recalée à chaque chargement de page : les drops repartent avec leur âge
nominal. Sans ça, un onglet laissé ouvert une nuit afficherait un feed vide — ce qui est
le comportement voulu en production, mais inutilisable pour une démo.

## Parcours d'entrée

L'accès se fait **sur demande**, puis au montant que la personne choisit :

```
Porte d'âge  →  Demander l'accès  →  (le créateur accepte)  →  Montant + moyen de paiement  →  Accès
   /              /demander            /demandes                  /rejoindre
```

Valider à la main est le réflexe « ajouter en ami » du public visé, et c'est le
moyen le plus simple d'écarter un compte douteux avant qu'il n'entre.

## Écrans

| Route | Contenu |
| --- | --- |
| `/` | Porte d'âge, puis feed : rail de stories, drop du jour, grille, série en cours |
| `/demander` | Demande d'accès — un pseudo suffit, aucun e-mail |
| `/demandes` | Côté créateur : la file des demandes, Accepter / Refuser |
| `/rejoindre` | Montant libre (4 pastilles + saisie) et moyen de paiement, sur un seul écran |
| `/messages`, `/messages/[id]` | Liste avec carré d'état, médias à lecture unique (8 s puis destruction) |
| `/profil` | Statut d'abonnement, versements créateur, signalement, mentions légales |
| `/inviter` | Lien par canal + QR, et ce que chaque canal rapporte réellement |
| `/studio` | Viseur : caméra réelle si autorisée, légende, visibilité, durée de vie, heure de sortie |
| `/studio/file` | Drops programmés, pas encore sortis |
| `/studio/stats` | Revenus 14 j (abonnements / pourboires / à l'unité), indicateurs, drops en ligne |

## Acquisition et fidélisation

- **Lien d'invitation + QR** (`/inviter`) — un suffixe par canal (`?de=snap`), et un
  entonnoir clics → demandes → abonnés pour chacun. Le taux affiché est celui qui
  compte : clics convertis en **abonnements**, pas en demandes.
  Le QR est encodé à la main dans `lib/qr.ts` : mode octet, correction M, versions 1 à 6.
  Pas de bibliothèque — la page autonome ne peut rien charger d'externe.
  **Toute modification de ce fichier doit repasser `node scripts/qr-check.mjs`**, qui
  décode réellement les codes produits avec jsQR.
- **Notifications** (`/profil`) — la permission navigateur est réellement demandée, et
  un aperçu montre la notification telle qu'elle s'affichera sur l'écran verrouillé.
- **Drops programmés** — heure de sortie au moment de publier, file consultable et
  annulable. Un drop programmé n'existe pour personne avant son heure, et son compte
  à rebours ne démarre qu'à la sortie.
- **Sondage** — posé dans le feed, résultat visible dès le vote. Sert à décider quoi
  produire plutôt qu'à meubler.
- **Mode discret** (`/profil`) — nom et icône neutres (l'onglet et la favicon changent
  pour de vrai), et notifications sans expéditeur ni contenu.
- **Relance de série** — n'apparaît que si rien n'a été ouvert aujourd'hui. La série se
  compte par jour calendaire, l'échéance est minuit.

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

Parti pris : **une app, pas une plaquette.** Le public arrive de Snapchat, il doit
retrouver ses réflexes en trois secondes. Jetons dans `app/globals.css` (`@theme`).

- Noir neutre `#0a0a0c`, surfaces `#141418` / `#1e1e24`, texte blanc pur
- **Une seule** couleur d'accent, `#ff2f5e`, toujours à plat — aucun dégradé nulle part
- Sémantique à part : `#00e28a` présence · `#3d9bff` message · `#ffc53d` argent
- **Une seule** famille, **Figtree** 400→800. Le contraste vient du gras, pas d'un
  empilement de polices
- Boutons en pastille, rayons larges, cibles tactiles ≥ 48 px
- Trois animations en tout, chacune signale quelque chose ; `prefers-reduced-motion`
  les coupe

Repères empruntés à ce que le public connaît déjà, parce qu'ils n'ont pas besoin
d'être appris : anneau de story, carré d'état dans la liste de messages
(plein = à ouvrir, vide = déjà vu), bouton de capture central, série 🔥.

Ce qui a été retiré au passage, parce que ça se lisait « site vitrine » et pas
« application » : la police à empattements, les micro-libellés en capitales
espacées, les dégradés, les halos, le verre dépoli, et les chronomètres à la
seconde — remplacés par « 23 h », « 45 min ».
