// Types pour les données de l'Assemblée nationale

export interface ScrutinJSON {
  scrutin: {
    uid: string;
    numero: string;
    organeRef: string;
    legislature: string;
    sessionRef: string;
    seanceRef: string;
    dateScrutin: string;
    quantiemeJourSeance: string;
    typeVote: {
      codeTypeVote: string;
      libelleTypeVote: string;
      typeMajorite: string;
    };
    sort: {
      code: string;
      libelle: string;
    };
    titre: string;
    demandeur: {
      texte: string;
      referenceLegislative: string | null;
    };
    objet: {
      libelle: string;
      dossierLegislatif: string | null;
      referenceLegislative: string | null;
    };
    modePublicationDesVotes: string;
    syntheseVote: {
      nombreVotants: string;
      suffragesExprimes: string;
      nbrSuffragesRequis: string;
      annonce: string;
      decompte: {
        nonVotants: string;
        pour: string;
        contre: string;
        abstentions: string;
        nonVotantsVolontaires: string;
      };
    };
    ventilationVotes: {
      organe: {
        organeRef: string;
        groupes: {
          groupe: GroupeVote[];
        };
      };
    };
    miseAuPoint?: any;
    lieuVote: string;
  };
}

export interface GroupeVote {
  organeRef: string;
  nombreMembresGroupe: string;
  vote: {
    positionMajoritaire: string;
    decompteVoix: {
      nonVotants: string;
      pour: string;
      contre: string;
      abstentions: string;
      nonVotantsVolontaires: string;
    };
    decompteNominatif: {
      nonVotants: { votant: Votant | Votant[] } | null;
      pours: { votant: Votant | Votant[] } | null;
      contres: { votant: Votant | Votant[] } | null;
      abstentions: { votant: Votant | Votant[] } | null;
    };
  };
}

export interface Votant {
  acteurRef: string;
  mandatRef: string;
  parDelegation: string;
  numPlace: string;
}

// Types pour la base de données

export interface GroupePolitique {
  id?: number;
  organe_ref: string;
  nom: string;
  couleur?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface Parlementaire {
  id?: number;
  acteur_ref: string;
  nom?: string;
  prenom?: string;
  groupe_politique_id?: number;
  mandat_ref?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface Vote {
  id?: number;
  uid: string;
  numero: number;
  date_scrutin: string;
  titre: string;
  objet?: string;
  sort_code?: string;
  sort_libelle?: string;
  organe_ref?: string;
  legislature?: string;
  session_ref?: string;
  seance_ref?: string;
  type_vote_code?: string;
  type_vote_libelle?: string;
  type_majorite?: string;
  nombre_votants?: number;
  suffrages_exprimes?: number;
  nombre_pour?: number;
  nombre_contre?: number;
  nombre_abstentions?: number;
  non_votants?: number;
  lieu_vote?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface VoteParlementaire {
  id?: number;
  vote_id: number;
  parlementaire_id: number;
  choix: 'pour' | 'contre' | 'abstention' | 'non_votant';
  par_delegation: boolean;
  num_place?: string;
  created_at?: Date;
}

export interface VoteGroupe {
  id?: number;
  vote_id: number;
  groupe_politique_id: number;
  position_majoritaire?: string;
  nombre_pour: number;
  nombre_contre: number;
  nombre_abstentions: number;
  nombre_non_votants: number;
  created_at?: Date;
}

// Types pour les réponses API

export interface VoteDetail extends Vote {
  groupes: Array<{
    groupe: GroupePolitique;
    position_majoritaire: string;
    nombre_pour: number;
    nombre_contre: number;
    nombre_abstentions: number;
    nombre_non_votants: number;
  }>;
  votes_parlementaires: Array<{
    parlementaire: Parlementaire;
    choix: string;
    par_delegation: boolean;
    num_place: string;
  }>;
}

export interface VotesByDate {
  date: string;
  votes: Vote[];
  total: number;
}
