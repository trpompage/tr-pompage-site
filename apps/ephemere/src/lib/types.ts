/**
 * Modele de donnees du prototype.
 *
 * Chaque type correspond a une future table Supabase — les noms de champs sont
 * deja en snake_case-compatible pour limiter le travail de bascule :
 *   Creator -> profiles | Drop -> drops | Thread/Message -> threads/messages
 *   Subscription -> subscriptions | Unlock -> unlocks
 */

export type Persona = 'visitor' | 'subscriber' | 'creator'

export type MediaKind = 'photo' | 'video'

/** Visibilite d'un drop. `ppv` = pay-per-view, deblocable a l'unite. */
export type Access = 'public' | 'subscribers' | 'ppv'

export interface Creator {
  id: string
  handle: string
  displayName: string
  bio: string
  seed: string
  subscribers: number
  online: boolean
  /** Duree de vie par defaut appliquee aux nouveaux drops, en heures. */
  defaultLifespanHours: number
}

export interface Drop {
  id: string
  kind: MediaKind
  /** Duree du media video, en secondes. Ignore pour les photos. */
  durationSec?: number
  caption: string
  /** Graine du generateur visuel — deterministe, aucun fichier binaire. */
  seed: string
  /**
   * Image reelle capturee au studio (data-URL, jamais persistee).
   * En production ce champ devient l'URL signee du bucket Supabase.
   */
  previewSrc?: string
  access: Access
  /** Prix de deblocage a l'unite, en centimes. Uniquement si access === 'ppv'. */
  priceCents?: number
  /**
   * Age du drop au demarrage de la session, en minutes.
   * Negatif = drop programme : il sortira dans |ageMinutes| minutes.
   */
  ageMinutes: number
  /** Duree de vie, en heures. Passe ce delai le drop est purge. */
  lifespanHours: number
  views: number
  reactions: number
  /** Nombre de photos si le drop est une serie. */
  pieces?: number
}

export interface Message {
  id: string
  from: 'me' | 'them'
  /** Message texte, ou legende accompagnant un media. */
  body?: string
  /** Media ephemere joint : detruit apres la premiere lecture. */
  media?: { kind: MediaKind; seed: string; durationSec?: number; opened: boolean }
  ageMinutes: number
  read: boolean
}

export interface Thread {
  id: string
  handle: string
  displayName: string
  seed: string
  online: boolean
  messages: Message[]
  /** Pourboire cumule envoye par ce contact, en centimes. */
  tippedCents: number
}

/**
 * Etat d'acces d'un visiteur.
 * L'entree se fait sur demande : le createur valide avant qu'un compte puisse
 * s'abonner. C'est le reflexe "ajouter en ami" du public vise, et ca laisse la
 * main sur qui entre.
 */
export type AccessState = 'none' | 'pending' | 'declined' | 'approved'

export interface AccessRequest {
  id: string
  pseudo: string
  /** Message libre laisse par le demandeur. */
  note?: string
  /** Age de la demande au demarrage de la session, en minutes. */
  ageMinutes: number
  /** D'ou vient la personne — utile pour mesurer les canaux d'entree. */
  from: 'snapchat' | 'lien' | 'instagram' | 'bouche-à-oreille'
  status: 'pending' | 'approved' | 'declined'
  /** Demande emise par l'utilisateur courant pendant la demo. */
  mine?: boolean
}

/** Moyen de paiement propose a l'abonnement. */
export interface PayMethod {
  id: string
  label: string
  /** Argument decisif, affiche sous le libelle. */
  note: string
  icon: 'apple' | 'card' | 'ticket' | 'coin'
  /** Delai avant acces effectif. */
  instant: boolean
}

export interface Subscription {
  active: boolean
  /** Montant mensuel choisi librement par l'abonne, en centimes. */
  amountCents: number
  /** Age de l'abonnement au demarrage de la session, en jours. */
  sinceDays: number
}

/** Canal d'acquisition : d'ou viennent les gens, et combien vont au bout. */
export interface Channel {
  id: string
  label: string
  /** Suffixe ajoute au lien d'invitation pour tracer la provenance. */
  tag: string
  clicks: number
  requests: number
  subscribers: number
}

export interface PollOption {
  id: string
  label: string
  votes: number
}

/** Sondage pose aux abonnes — sert a decider quoi produire. */
export interface Poll {
  id: string
  question: string
  options: PollOption[]
  /** Duree restante au demarrage de la session, en minutes. */
  endsInMinutes: number
}

/** Notifications que l'abonne peut couper une par une. */
export interface NotificationPrefs {
  drops: boolean
  messages: boolean
  requests: boolean
  streak: boolean
}

/** Point de la courbe de revenus du studio. */
export interface RevenuePoint {
  /** Libelle court de l'axe (jour). */
  label: string
  subsCents: number
  tipsCents: number
  ppvCents: number
}
