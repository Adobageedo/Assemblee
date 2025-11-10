export interface Vote {
  id: number;
  uid: string;
  numero: number;
  date_scrutin: string;
  titre: string;
  objet?: string;
  sort_code?: string;
  sort_libelle?: string;
  organe_ref?: string;
  legislature?: string;
  nombre_votants?: number;
  suffrages_exprimes?: number;
  nombre_pour?: number;
  nombre_contre?: number;
  nombre_abstentions?: number;
  non_votants?: number;
  lieu_vote?: string;
}

export interface GroupePolitique {
  id: number;
  organe_ref: string;
  nom: string;
  couleur?: string;
}

export interface Parlementaire {
  id: number;
  acteur_ref: string;
  nom?: string;
  prenom?: string;
  groupe_politique_id?: number;
  mandat_ref?: string;
}

export interface VoteParlementaire {
  parlementaire: Parlementaire;
  choix: 'pour' | 'contre' | 'abstention' | 'non_votant';
  par_delegation: boolean;
  num_place: string;
  groupe_organe_ref?: string;
}

export interface VoteGroupe {
  id?: number;
  vote_id?: number;
  groupe_politique_id?: number;
  groupe: GroupePolitique;
  position_majoritaire: string;
  nombre_pour: number;
  nombre_contre: number;
  nombre_abstentions: number;
  nombre_non_votants: number;
}

export interface VoteDetail extends Vote {
  groupes: VoteGroupe[];
  votes_parlementaires: VoteParlementaire[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  count?: number;
  error?: string;
}
