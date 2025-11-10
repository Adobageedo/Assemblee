export interface Amendement {
  id: number;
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
  cosignataires?: string[];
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
  // Champs joints
  nom?: string;
  prenom?: string;
  groupe_nom?: string;
  groupe_sigle?: string;
}
