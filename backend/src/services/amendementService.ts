import { query } from '../database/db';
import logger from './logger';
import { AmendementJSON, Amendement } from '../types/amendement';

class AmendementService {
  /**
   * Insérer un amendement dans la base de données
   */
  async insertAmendement(amendementData: AmendementJSON): Promise<number | null> {
    try {
      const amdt = amendementData.amendement;
      
      // Vérifier si l'amendement existe déjà
      const existingResult = await query(
        'SELECT id FROM amendement WHERE uid = $1',
        [amdt.uid]
      );

      if (existingResult.rows.length > 0) {
        logger.info(`Amendement ${amdt.uid} already exists, skipping`);
        return null;
      }

      // Extraire les cosignataires
      let cosignataires: string[] = [];
      if (amdt.signataires.cosignataires?.acteurRef) {
        const refs = amdt.signataires.cosignataires.acteurRef;
        cosignataires = Array.isArray(refs) ? refs : [refs];
      }

      // Extraire le dispositif et exposé sommaire si présents
      const dispositif = amdt.corps?.dispositif || null;
      const exposeSommaire = amdt.corps?.exposeSommaire || null;
      const cartoucheInformatif = amdt.corps?.cartoucheInformatif || null;

      // Insérer l'amendement
      const insertQuery = `
        INSERT INTO amendement (
          uid, numero_long, numero_ordre_depot, numero_rect, legislature,
          texte_legislatif_ref, auteur_type, auteur_acteur_ref, auteur_groupe_ref,
          signataires_libelle, cosignataires, article_titre, article_designation,
          article_designation_courte, article_type, article_additionnel,
          dispositif, expose_sommaire, cartouche_informatif,
          date_depot, date_publication, etat_code, etat_libelle,
          sous_etat_code, sous_etat_libelle, sort_code, sort_libelle,
          code_loi, division_code_loi
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16,
          $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29
        ) RETURNING id
      `;

      const values = [
        amdt.uid,
        amdt.identification.numeroLong,
        parseInt(amdt.identification.numeroOrdreDepot) || null,
        parseInt(amdt.identification.numeroRect) || 0,
        amdt.legislature,
        amdt.texteLegislatifRef,
        amdt.signataires.auteur.typeAuteur,
        amdt.signataires.auteur.acteurRef,
        amdt.signataires.auteur.groupePolitiqueRef || null,
        amdt.signataires.libelle,
        cosignataires.length > 0 ? cosignataires : null,
        amdt.pointeurFragmentTexte.division.titre,
        amdt.pointeurFragmentTexte.division.articleDesignation,
        amdt.pointeurFragmentTexte.division.articleDesignationCourte,
        amdt.pointeurFragmentTexte.division.type,
        amdt.pointeurFragmentTexte.division.articleAdditionnel === 'true',
        dispositif,
        exposeSommaire,
        cartoucheInformatif,
        amdt.cycleDeVie.dateDepot,
        amdt.cycleDeVie.datePublication || null,
        amdt.cycleDeVie.etatDesTraitements.etat.code,
        amdt.cycleDeVie.etatDesTraitements.etat.libelle,
        amdt.cycleDeVie.etatDesTraitements.sousEtat?.code || null,
        amdt.cycleDeVie.etatDesTraitements.sousEtat?.libelle || null,
        amdt.cycleDeVie.sort?.code || null,
        amdt.cycleDeVie.sort?.libelle || null,
        amdt.loiReference?.codeLoi || null,
        amdt.loiReference?.divisionCodeLoi || null
      ];

      const result = await query(insertQuery, values);
      const amendementId = result.rows[0].id;

      logger.info(`Inserted amendement ${amdt.uid} (ID: ${amendementId})`);
      return amendementId;
    } catch (error) {
      logger.error('Error inserting amendement:', error);
      throw error;
    }
  }

  /**
   * Récupérer les amendements par texte législatif
   */
  async getAmendementsByTexte(texteRef: string, limit = 100, offset = 0) {
    try {
      const result = await query(
        `SELECT a.*, p.nom, p.prenom, gp.nom as groupe_nom, gp.sigle as groupe_sigle
         FROM amendement a
         LEFT JOIN parlementaire p ON a.auteur_acteur_ref = p.acteur_ref
         LEFT JOIN groupe_politique gp ON a.auteur_groupe_ref = gp.organe_ref
         WHERE a.texte_legislatif_ref = $1
         ORDER BY a.numero_ordre_depot ASC
         LIMIT $2 OFFSET $3`,
        [texteRef, limit, offset]
      );
      return result.rows;
    } catch (error) {
      logger.error('Error fetching amendements:', error);
      throw error;
    }
  }

  /**
   * Récupérer un amendement par UID
   */
  async getAmendementByUid(uid: string) {
    try {
      const result = await query(
        `SELECT a.*, p.nom, p.prenom, gp.nom as groupe_nom, gp.sigle as groupe_sigle
         FROM amendement a
         LEFT JOIN parlementaire p ON a.auteur_acteur_ref = p.acteur_ref
         LEFT JOIN groupe_politique gp ON a.auteur_groupe_ref = gp.organe_ref
         WHERE a.uid = $1`,
        [uid]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error('Error fetching amendement:', error);
      throw error;
    }
  }

  /**
   * Lier un amendement à un vote
   */
  async linkAmendementToVote(amendementId: number, voteId: number) {
    try {
      await query(
        `INSERT INTO amendement_vote (amendement_id, vote_id)
         VALUES ($1, $2)
         ON CONFLICT (amendement_id, vote_id) DO NOTHING`,
        [amendementId, voteId]
      );
    } catch (error) {
      logger.error('Error linking amendement to vote:', error);
      throw error;
    }
  }

  /**
   * Récupérer les amendements liés à un vote
   */
  async getAmendementsByVote(voteId: number) {
    try {
      const result = await query(
        `SELECT a.*, p.nom, p.prenom, gp.nom as groupe_nom, gp.sigle as groupe_sigle
         FROM amendement a
         JOIN amendement_vote av ON a.id = av.amendement_id
         LEFT JOIN parlementaire p ON a.auteur_acteur_ref = p.acteur_ref
         LEFT JOIN groupe_politique gp ON a.auteur_groupe_ref = gp.organe_ref
         WHERE av.vote_id = $1
         ORDER BY a.numero_ordre_depot ASC`,
        [voteId]
      );
      return result.rows;
    } catch (error) {
      logger.error('Error fetching amendements by vote:', error);
      throw error;
    }
  }
}

export default new AmendementService();
