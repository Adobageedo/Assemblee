import { query, getClient } from '../database/db';
import { 
  ScrutinJSON, 
  Vote, 
  Parlementaire, 
  GroupePolitique, 
  VoteParlementaire,
  VoteGroupe,
  Votant 
} from '../types';
import logger from './logger';

export class VoteService {
  
  // Normaliser un tableau de votants (peut être un objet unique ou un tableau)
  private normalizeVotants(votants: Votant | Votant[] | null | undefined): Votant[] {
    if (!votants) return [];
    return Array.isArray(votants) ? votants : [votants];
  }

  // Insérer ou récupérer un groupe politique
  async upsertGroupePolitique(organeRef: string, nom?: string): Promise<number> {
    try {
      const result = await query(
        `INSERT INTO groupe_politique (organe_ref, nom)
         VALUES ($1, $2)
         ON CONFLICT (organe_ref) 
         DO UPDATE SET nom = EXCLUDED.nom, updated_at = CURRENT_TIMESTAMP
         RETURNING id`,
        [organeRef, nom || organeRef]
      );
      return result.rows[0].id;
    } catch (error) {
      logger.error('Error upserting groupe politique:', error);
      throw error;
    }
  }

  // Insérer ou récupérer un parlementaire
  async upsertParlementaire(
    acteurRef: string, 
    mandatRef: string, 
    groupePolitiqueId?: number
  ): Promise<number> {
    try {
      const result = await query(
        `INSERT INTO parlementaire (acteur_ref, mandat_ref, groupe_politique_id)
         VALUES ($1, $2, $3)
         ON CONFLICT (acteur_ref) 
         DO UPDATE SET 
           mandat_ref = EXCLUDED.mandat_ref,
           groupe_politique_id = EXCLUDED.groupe_politique_id,
           updated_at = CURRENT_TIMESTAMP
         RETURNING id`,
        [acteurRef, mandatRef, groupePolitiqueId]
      );
      return result.rows[0].id;
    } catch (error) {
      logger.error('Error upserting parlementaire:', error);
      throw error;
    }
  }

  // Insérer un vote
  async insertVote(scrutin: ScrutinJSON): Promise<number | null> {
    const client = await getClient();
    
    try {
      await client.query('BEGIN');
      
      const s = scrutin.scrutin;
      
      // Vérifier si le vote existe déjà
      const existing = await client.query(
        'SELECT id FROM vote WHERE uid = $1',
        [s.uid]
      );
      
      if (existing.rows.length > 0) {
        logger.info(`Vote ${s.uid} already exists, skipping...`);
        await client.query('COMMIT');
        return null;
      }
      
      // Insérer le vote
      const voteResult = await client.query(
        `INSERT INTO vote (
          uid, numero, date_scrutin, titre, objet, 
          sort_code, sort_libelle, organe_ref, legislature,
          session_ref, seance_ref, type_vote_code, type_vote_libelle,
          type_majorite, nombre_votants, suffrages_exprimes,
          nombre_pour, nombre_contre, nombre_abstentions, 
          non_votants, lieu_vote
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
        RETURNING id`,
        [
          s.uid,
          parseInt(s.numero),
          s.dateScrutin,
          s.titre,
          s.objet?.libelle,
          s.sort?.code,
          s.sort?.libelle,
          s.organeRef,
          s.legislature,
          s.sessionRef,
          s.seanceRef,
          s.typeVote?.codeTypeVote,
          s.typeVote?.libelleTypeVote,
          s.typeVote?.typeMajorite,
          parseInt(s.syntheseVote?.nombreVotants || '0'),
          parseInt(s.syntheseVote?.suffragesExprimes || '0'),
          parseInt(s.syntheseVote?.decompte?.pour || '0'),
          parseInt(s.syntheseVote?.decompte?.contre || '0'),
          parseInt(s.syntheseVote?.decompte?.abstentions || '0'),
          parseInt(s.syntheseVote?.decompte?.nonVotants || '0'),
          s.lieuVote
        ]
      );
      
      const voteId = voteResult.rows[0].id;
      logger.info(`Inserted vote ${s.uid} with ID ${voteId}`);
      
      // Traiter les votes par groupe
      if (s.ventilationVotes?.organe?.groupes?.groupe) {
        const groupes = Array.isArray(s.ventilationVotes.organe.groupes.groupe)
          ? s.ventilationVotes.organe.groupes.groupe
          : [s.ventilationVotes.organe.groupes.groupe];
        
        for (const groupe of groupes) {
          // Insérer ou récupérer le groupe politique
          const groupeId = await this.upsertGroupePolitique(groupe.organeRef);
          
          // Insérer les statistiques du groupe pour ce vote
          await client.query(
            `INSERT INTO vote_groupe (
              vote_id, groupe_politique_id, position_majoritaire,
              nombre_pour, nombre_contre, nombre_abstentions, nombre_non_votants
            ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [
              voteId,
              groupeId,
              groupe.vote?.positionMajoritaire,
              parseInt(groupe.vote?.decompteVoix?.pour || '0'),
              parseInt(groupe.vote?.decompteVoix?.contre || '0'),
              parseInt(groupe.vote?.decompteVoix?.abstentions || '0'),
              parseInt(groupe.vote?.decompteVoix?.nonVotants || '0')
            ]
          );
          
          // Traiter les votes nominatifs
          const decompte = groupe.vote?.decompteNominatif;
          
          if (decompte) {
            // Votes "pour"
            const pours = this.normalizeVotants(decompte.pours?.votant);
            for (const votant of pours) {
              const parlementaireId = await this.upsertParlementaire(
                votant.acteurRef, 
                votant.mandatRef, 
                groupeId
              );
              
              await client.query(
                `INSERT INTO vote_parlementaire (vote_id, parlementaire_id, choix, par_delegation, num_place)
                 VALUES ($1, $2, $3, $4, $5)
                 ON CONFLICT (vote_id, parlementaire_id) DO NOTHING`,
                [voteId, parlementaireId, 'pour', votant.parDelegation === 'true', votant.numPlace]
              );
            }
            
            // Votes "contre"
            const contres = this.normalizeVotants(decompte.contres?.votant);
            for (const votant of contres) {
              const parlementaireId = await this.upsertParlementaire(
                votant.acteurRef, 
                votant.mandatRef, 
                groupeId
              );
              
              await client.query(
                `INSERT INTO vote_parlementaire (vote_id, parlementaire_id, choix, par_delegation, num_place)
                 VALUES ($1, $2, $3, $4, $5)
                 ON CONFLICT (vote_id, parlementaire_id) DO NOTHING`,
                [voteId, parlementaireId, 'contre', votant.parDelegation === 'true', votant.numPlace]
              );
            }
            
            // Abstentions
            const abstentions = this.normalizeVotants(decompte.abstentions?.votant);
            for (const votant of abstentions) {
              const parlementaireId = await this.upsertParlementaire(
                votant.acteurRef, 
                votant.mandatRef, 
                groupeId
              );
              
              await client.query(
                `INSERT INTO vote_parlementaire (vote_id, parlementaire_id, choix, par_delegation, num_place)
                 VALUES ($1, $2, $3, $4, $5)
                 ON CONFLICT (vote_id, parlementaire_id) DO NOTHING`,
                [voteId, parlementaireId, 'abstention', votant.parDelegation === 'true', votant.numPlace]
              );
            }
            
            // Non-votants
            const nonVotants = this.normalizeVotants(decompte.nonVotants?.votant);
            for (const votant of nonVotants) {
              const parlementaireId = await this.upsertParlementaire(
                votant.acteurRef, 
                votant.mandatRef, 
                groupeId
              );
              
              await client.query(
                `INSERT INTO vote_parlementaire (vote_id, parlementaire_id, choix, par_delegation, num_place)
                 VALUES ($1, $2, $3, $4, $5)
                 ON CONFLICT (vote_id, parlementaire_id) DO NOTHING`,
                [voteId, parlementaireId, 'non_votant', votant.parDelegation === 'true', votant.numPlace]
              );
            }
          }
        }
      }
      
      await client.query('COMMIT');
      logger.info(`Successfully processed vote ${s.uid}`);
      return voteId;
      
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error('Error inserting vote:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // Récupérer tous les votes
  async getAllVotes(limit: number = 100, offset: number = 0): Promise<Vote[]> {
    try {
      const result = await query(
        `SELECT * FROM vote 
         ORDER BY date_scrutin DESC, numero DESC 
         LIMIT $1 OFFSET $2`,
        [limit, offset]
      );
      return result.rows;
    } catch (error) {
      logger.error('Error fetching votes:', error);
      throw error;
    }
  }

  // Récupérer les votes par date
  async getVotesByDate(date: string): Promise<Vote[]> {
    try {
      const result = await query(
        `SELECT * FROM vote 
         WHERE date_scrutin = $1 
         ORDER BY numero DESC`,
        [date]
      );
      return result.rows;
    } catch (error) {
      logger.error('Error fetching votes by date:', error);
      throw error;
    }
  }

  // Récupérer les dates de vote disponibles
  async getAvailableDates(): Promise<string[]> {
    try {
      const result = await query(
        `SELECT DISTINCT date_scrutin 
         FROM vote 
         ORDER BY date_scrutin DESC 
         LIMIT 30`
      );
      return result.rows.map((row: any) => row.date_scrutin);
    } catch (error) {
      logger.error('Error fetching available dates:', error);
      throw error;
    }
  }

  // Récupérer un vote avec tous ses détails
  async getVoteDetail(voteId: number) {
    try {
      const voteResult = await query('SELECT * FROM vote WHERE id = $1', [voteId]);
      
      if (voteResult.rows.length === 0) {
        return null;
      }
      
      const vote = voteResult.rows[0];
      
      // Récupérer les groupes et leurs positions
      const groupesResult = await query(
        `SELECT vg.id, vg.vote_id, vg.groupe_politique_id, 
                vg.position_majoritaire, vg.nombre_pour, vg.nombre_contre, 
                vg.nombre_abstentions, vg.nombre_non_votants,
                gp.id as gp_id, gp.organe_ref as gp_organe_ref, 
                gp.nom as gp_nom, gp.couleur as gp_couleur
         FROM vote_groupe vg
         JOIN groupe_politique gp ON vg.groupe_politique_id = gp.id
         WHERE vg.vote_id = $1
         ORDER BY gp.nom`,
        [voteId]
      );
      
      // Restructurer les groupes avec l'objet groupe imbriqué
      const groupes = groupesResult.rows.map((row: any) => ({
        id: row.id,
        vote_id: row.vote_id,
        groupe_politique_id: row.groupe_politique_id,
        groupe: {
          id: row.gp_id,
          organe_ref: row.gp_organe_ref,
          nom: row.gp_nom,
          couleur: row.gp_couleur
        },
        position_majoritaire: row.position_majoritaire,
        nombre_pour: row.nombre_pour,
        nombre_contre: row.nombre_contre,
        nombre_abstentions: row.nombre_abstentions,
        nombre_non_votants: row.nombre_non_votants
      }));
      
      // Récupérer les votes des parlementaires
      const votesResult = await query(
        `SELECT vp.id, vp.vote_id, vp.parlementaire_id, vp.choix, 
                vp.par_delegation, vp.num_place,
                p.id as p_id, p.acteur_ref as p_acteur_ref, 
                p.nom as p_nom, p.prenom as p_prenom,
                gp.organe_ref as groupe_organe_ref
         FROM vote_parlementaire vp
         JOIN parlementaire p ON vp.parlementaire_id = p.id
         LEFT JOIN groupe_politique gp ON p.groupe_politique_id = gp.id
         WHERE vp.vote_id = $1
         ORDER BY vp.num_place`,
        [voteId]
      );
      
      // Restructurer les votes parlementaires avec l'objet parlementaire imbriqué
      const votes_parlementaires = votesResult.rows.map((row: any) => ({
        parlementaire: {
          id: row.p_id,
          acteur_ref: row.p_acteur_ref,
          nom: row.p_nom,
          prenom: row.p_prenom
        },
        choix: row.choix,
        par_delegation: row.par_delegation,
        num_place: row.num_place,
        groupe_organe_ref: row.groupe_organe_ref
      }));
      
      return {
        ...vote,
        groupes,
        votes_parlementaires
      };
    } catch (error) {
      logger.error('Error fetching vote detail:', error);
      throw error;
    }
  }

  /**
   * Obtenir des statistiques sur la base de données
   */
  async getVoteStats() {
    const statsQuery = `
      SELECT 
        (SELECT COUNT(*) FROM vote) as total_votes,
        (SELECT COUNT(*) FROM parlementaire) as total_parlementaires,
        (SELECT COUNT(*) FROM groupe_politique) as total_groupes,
        (SELECT COUNT(*) FROM vote_parlementaire) as total_vote_records
    `;
    
    const result = await query(statsQuery);
    
    return {
      totalVotes: parseInt(result.rows[0].total_votes),
      totalParlementaires: parseInt(result.rows[0].total_parlementaires),
      totalGroupes: parseInt(result.rows[0].total_groupes),
      totalVoteRecords: parseInt(result.rows[0].total_vote_records),
    };
  }
}

export default new VoteService();
