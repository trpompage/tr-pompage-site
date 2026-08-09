import type {
  AccessRequest,
  Channel,
  Creator,
  Drop,
  PayMethod,
  Poll,
  RevenuePoint,
  Thread,
} from './types'

/**
 * Jeu de demonstration. Aucune donnee reelle, aucun media binaire.
 * Les ages sont exprimes en minutes AVANT le demarrage de la session : le store
 * les convertit en timestamps au montage pour que les comptes a rebours vivent.
 */

export const CREATOR: Creator = {
  id: 'c_1',
  handle: 'lune',
  displayName: 'LUNE',
  bio: "Un drop par jour. Il s'efface au bout de 24 h. Rien n'est archivé, rien ne se retrouve ailleurs.",
  seed: 'lune-portrait-04',
  subscribers: 1284,
  online: true,
  defaultLifespanHours: 24,
}

export const DROPS: Drop[] = [
  {
    id: 'd_09',
    kind: 'video',
    durationSec: 41,
    caption: 'Drop du jour — coulisses du shooting de ce matin',
    seed: 'drop-aurore-91',
    access: 'subscribers',
    ageMinutes: 24,
    lifespanHours: 24,
    views: 312,
    reactions: 148,
  },
  {
    id: 'd_08',
    kind: 'photo',
    caption: 'Série argentique — 12 clichés',
    seed: 'drop-argentique-77',
    access: 'subscribers',
    pieces: 12,
    ageMinutes: 96,
    lifespanHours: 24,
    views: 806,
    reactions: 391,
  },
  {
    id: 'd_07',
    kind: 'photo',
    caption: 'Aperçu libre — la suite est réservée aux abonnés',
    seed: 'drop-teaser-12',
    access: 'public',
    ageMinutes: 150,
    lifespanHours: 24,
    views: 2140,
    reactions: 512,
  },
  {
    id: 'd_06',
    kind: 'video',
    durationSec: 128,
    caption: 'Format long — déblocage à l’unité',
    seed: 'drop-longform-33',
    access: 'ppv',
    priceCents: 900,
    ageMinutes: 260,
    lifespanHours: 24,
    views: 449,
    reactions: 96,
  },
  {
    id: 'd_05',
    kind: 'photo',
    caption: 'Studio, lumière rasante',
    seed: 'drop-studio-58',
    access: 'subscribers',
    pieces: 6,
    ageMinutes: 430,
    lifespanHours: 24,
    views: 1032,
    reactions: 447,
  },
  {
    id: 'd_04',
    kind: 'photo',
    caption: 'Polaroid du soir',
    seed: 'drop-polaroid-21',
    access: 'subscribers',
    ageMinutes: 700,
    lifespanHours: 24,
    views: 1188,
    reactions: 502,
  },
  {
    id: 'd_03',
    kind: 'video',
    durationSec: 62,
    caption: 'Réponse à vos messages',
    seed: 'drop-reponses-64',
    access: 'subscribers',
    ageMinutes: 1010,
    lifespanHours: 24,
    views: 977,
    reactions: 318,
  },
  {
    id: 'd_02',
    kind: 'photo',
    caption: 'Bientôt effacé — dernières heures',
    seed: 'drop-derniere-heure-05',
    access: 'subscribers',
    pieces: 4,
    ageMinutes: 1300,
    lifespanHours: 24,
    views: 1401,
    reactions: 604,
  },
  {
    id: 'd_01',
    kind: 'photo',
    caption: 'Il ne reste que quelques minutes',
    seed: 'drop-fin-de-vie-88',
    access: 'ppv',
    priceCents: 500,
    ageMinutes: 1419,
    lifespanHours: 24,
    views: 1533,
    reactions: 688,
  },
]

export const THREADS: Thread[] = [
  {
    id: 't_1',
    handle: 'marc_l',
    displayName: 'Marc L.',
    seed: 'thread-marc',
    online: true,
    tippedCents: 4500,
    messages: [
      { id: 'm_1', from: 'them', body: 'Le drop de ce matin était superbe.', ageMinutes: 46, read: true },
      { id: 'm_2', from: 'me', body: 'Merci — j’en poste un autre ce soir.', ageMinutes: 41, read: true },
      {
        id: 'm_3',
        from: 'me',
        media: { kind: 'photo', seed: 'dm-me-01', opened: false },
        body: 'Avant-première, visible une seule fois.',
        ageMinutes: 40,
        read: true,
      },
      { id: 'm_4', from: 'them', body: 'Reçu 👀 Je peux avoir la version longue ?', ageMinutes: 12, read: false },
    ],
  },
  {
    id: 't_2',
    handle: 'sofia',
    displayName: 'Sofia',
    seed: 'thread-sofia',
    online: false,
    tippedCents: 12000,
    messages: [
      { id: 'm_5', from: 'them', body: 'Pourboire envoyé 🖤', ageMinutes: 190, read: true },
      { id: 'm_6', from: 'me', body: 'Vous êtes adorable, merci.', ageMinutes: 180, read: true },
      {
        id: 'm_7',
        from: 'them',
        media: { kind: 'video', seed: 'dm-sofia-02', durationSec: 8, opened: true },
        ageMinutes: 175,
        read: true,
      },
    ],
  },
  {
    id: 't_3',
    handle: 'anon_4471',
    displayName: 'Anonyme 4471',
    seed: 'thread-anon',
    online: false,
    tippedCents: 0,
    messages: [
      { id: 'm_8', from: 'them', body: 'Est-ce que l’abonnement donne accès aux anciens drops ?', ageMinutes: 610, read: true },
      {
        id: 'm_9',
        from: 'me',
        body: 'Non — rien n’est archivé. Chaque drop vit 24 h puis disparaît définitivement.',
        ageMinutes: 600,
        read: true,
      },
    ],
  },
]

/** 14 derniers jours de revenus, en centimes. */
export const REVENUE: RevenuePoint[] = [
  { label: 'L', subsCents: 21400, tipsCents: 3200, ppvCents: 5400 },
  { label: 'M', subsCents: 19800, tipsCents: 1500, ppvCents: 2700 },
  { label: 'M', subsCents: 22600, tipsCents: 4800, ppvCents: 9000 },
  { label: 'J', subsCents: 20900, tipsCents: 2200, ppvCents: 3600 },
  { label: 'V', subsCents: 26100, tipsCents: 7400, ppvCents: 12600 },
  { label: 'S', subsCents: 31200, tipsCents: 9100, ppvCents: 18000 },
  { label: 'D', subsCents: 28800, tipsCents: 6600, ppvCents: 14400 },
  { label: 'L', subsCents: 23100, tipsCents: 2900, ppvCents: 4500 },
  { label: 'M', subsCents: 22400, tipsCents: 3800, ppvCents: 6300 },
  { label: 'M', subsCents: 24900, tipsCents: 5200, ppvCents: 8100 },
  { label: 'J', subsCents: 23700, tipsCents: 3100, ppvCents: 5400 },
  { label: 'V', subsCents: 29400, tipsCents: 8800, ppvCents: 15300 },
  { label: 'S', subsCents: 34100, tipsCents: 11200, ppvCents: 21600 },
  { label: 'D', subsCents: 30600, tipsCents: 7900, ppvCents: 16200 },
]

/**
 * Montants proposes, en centimes.
 * Quatre pastilles au lieu d'un curseur : un seul geste, aucun reglage fin.
 * Le prix reste libre — « Autre montant » ouvre la saisie.
 */
export const AMOUNTS = [500, 1000, 2000, 5000]

export const MIN_CENTS = 300
export const MAX_CENTS = 20000

/**
 * Moyens de paiement.
 * Ni Stripe ni PayPal n'acceptent ce secteur : la carte passe par un processeur
 * specialise, et les options prepayees / crypto comptent beaucoup ici parce
 * qu'elles n'apparaissent pas sur un releve bancaire.
 */
export const PAY_METHODS: PayMethod[] = [
  { id: 'apple', label: 'Apple Pay', note: 'Le plus rapide — Face ID', icon: 'apple', instant: true },
  { id: 'card', label: 'Carte bancaire', note: 'Libellé discret sur le relevé', icon: 'card', instant: true },
  { id: 'prepaid', label: 'Carte prépayée', note: 'Aucune trace bancaire', icon: 'ticket', instant: true },
  { id: 'crypto', label: 'Crypto', note: 'Anonyme — accès sous ~10 min', icon: 'coin', instant: false },
]

/** Demandes d'acces en attente cote createur. */
export const REQUESTS: AccessRequest[] = [
  {
    id: 'r_1',
    pseudo: 'sam_r',
    note: 'Je viens de ton Snap, tu avais mis le lien en story.',
    ageMinutes: 18,
    from: 'snapchat',
    status: 'pending',
  },
  {
    id: 'r_2',
    pseudo: 'k.mendes',
    note: 'Salut, c’est bien 5 € minimum ?',
    ageMinutes: 95,
    from: 'snapchat',
    status: 'pending',
  },
  { id: 'r_3', pseudo: 'nuit_blanche', ageMinutes: 240, from: 'lien', status: 'pending' },
  {
    id: 'r_4',
    pseudo: 'ju_martin',
    note: 'Une amie m’a parlé de toi.',
    ageMinutes: 610,
    from: 'bouche-à-oreille',
    status: 'pending',
  },
]

/** Serie en cours de l'abonne : jours consecutifs avec au moins un drop ouvert. */
export const STREAK_DAYS = 12

/** Base du lien d'invitation. En production : le domaine reel du service. */
export const APP_ORIGIN = 'https://ephemere.app'
export const INVITE_HANDLE = 'lune'

/**
 * Canaux d'acquisition.
 * Chacun ajoute son propre suffixe au lien, c'est ce qui permet de savoir
 * lequel amene des abonnes et lequel amene juste des curieux.
 */
export const CHANNELS: Channel[] = [
  { id: 'snapchat', label: 'Snapchat', tag: 'snap', clicks: 1840, requests: 412, subscribers: 268 },
  { id: 'story', label: 'Story épinglée', tag: 'story', clicks: 960, requests: 173, subscribers: 96 },
  { id: 'insta', label: 'Instagram', tag: 'ig', clicks: 604, requests: 88, subscribers: 31 },
  { id: 'direct', label: 'Lien direct', tag: 'dm', clicks: 212, requests: 141, subscribers: 118 },
]

/** Sondage en cours. Deux options, une question fermee : on repond au pouce. */
export const POLL: Poll = {
  id: 'p_1',
  question: 'Le drop de demain, plutôt…',
  options: [
    { id: 'o1', label: 'Série photo au studio', votes: 412 },
    { id: 'o2', label: 'Vidéo format long', votes: 337 },
    { id: 'o3', label: 'Réponses à vos messages', votes: 154 },
  ],
  endsInMinutes: 380,
}

/** Drops deja programmes, en attente de sortie (ages negatifs). */
export const SCHEDULED: Drop[] = [
  {
    id: 's_1',
    kind: 'photo',
    caption: 'Série du matin — 8 clichés',
    seed: 'sched-matin-31',
    access: 'subscribers',
    pieces: 8,
    ageMinutes: -540,
    lifespanHours: 24,
    views: 0,
    reactions: 0,
  },
  {
    id: 's_2',
    kind: 'video',
    durationSec: 95,
    caption: 'Format long — déblocage à l’unité',
    seed: 'sched-longform-72',
    access: 'ppv',
    priceCents: 900,
    ageMinutes: -1500,
    lifespanHours: 24,
    views: 0,
    reactions: 0,
  },
]
