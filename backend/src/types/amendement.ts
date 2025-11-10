// Types pour les amendements

export interface AmendementJSON {
  amendement: {
    uid: string;
    legislature: string;
    identification: {
      numeroLong: string;
      numeroOrdreDepot: string;
      numeroRect: string;
    };
    texteLegislatifRef: string;
    signataires: {
      auteur: {
        typeAuteur: string;
        acteurRef: string;
        groupePolitiqueRef: string;
      };
      cosignataires?: {
        acteurRef: string | string[];
      };
      libelle: string;
    };
    pointeurFragmentTexte: {
      division: {
        titre: string;
        articleDesignation: string;
        articleDesignationCourte: string;
        type: string;
        articleAdditionnel?: string;
      };
    };
    corps: {
      cartoucheInformatif?: string;
      contenuAuteur?: any;
      dispositif?: string;
      exposeSommaire?: string;
    };
    cycleDeVie: {
      dateDepot: string;
      datePublication?: string;
      etatDesTraitements: {
        etat: {
          code: string;
          libelle: string;
        };
        sousEtat?: {
          code: string;
          libelle: string;
        };
      };
      sort?: {
        code?: string;
        libelle?: string;
      } | null;
    };
    loiReference?: {
      codeLoi: string;
      divisionCodeLoi: string;
    };
  };
}

export interface Amendement {
  id?: number;
  uid: string;
  numero_long: string;
  numero_ordre_depot: number;
  numero_rect: number;
  legislature: string;
  texte_legislatif_ref: string;
  auteur_type: string;
  auteur_acteur_ref: string;
  auteur_groupe_ref?: string;
  signataires_libelle: string;
  cosignataires?: string[]; // Array of acteur refs
  article_titre: string;
  article_designation: string;
  article_designation_courte: string;
  article_type: string;
  article_additionnel: boolean;
  dispositif?: string;
  expose_sommaire?: string;
  cartouche_informatif?: string;
  date_depot: string;
  date_publication?: string;
  etat_code: string;
  etat_libelle: string;
  sous_etat_code?: string;
  sous_etat_libelle?: string;
  sort_code?: string;
  sort_libelle?: string;
  code_loi?: string;
  division_code_loi?: string;
  created_at?: Date;
  updated_at?: Date;
}
