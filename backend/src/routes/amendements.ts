import { Router, Request, Response } from 'express';
import amendementService from '../services/amendementService';
import logger from '../services/logger';

const router = Router();

// GET /api/amendements/texte/:texteRef - Récupérer les amendements par texte législatif
router.get('/texte/:texteRef', async (req: Request, res: Response) => {
  try {
    const { texteRef } = req.params;
    const limit = parseInt(req.query.limit as string) || 100;
    const offset = parseInt(req.query.offset as string) || 0;
    
    const amendements = await amendementService.getAmendementsByTexte(texteRef, limit, offset);
    
    res.json({
      success: true,
      data: amendements,
      count: amendements.length,
      limit,
      offset
    });
  } catch (error) {
    logger.error('Error in GET /api/amendements/texte/:texteRef:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération des amendements'
    });
  }
});

// GET /api/amendements/:uid - Récupérer un amendement par UID
router.get('/:uid', async (req: Request, res: Response) => {
  try {
    const { uid } = req.params;
    
    const amendement = await amendementService.getAmendementByUid(uid);
    
    if (!amendement) {
      return res.status(404).json({
        success: false,
        error: 'Amendement non trouvé'
      });
    }
    
    res.json({
      success: true,
      data: amendement
    });
  } catch (error) {
    logger.error('Error in GET /api/amendements/:uid:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération de l\'amendement'
    });
  }
});

// GET /api/amendements/vote/:voteId - Récupérer les amendements d'un vote
router.get('/vote/:voteId', async (req: Request, res: Response) => {
  try {
    const voteId = parseInt(req.params.voteId);
    
    if (isNaN(voteId)) {
      return res.status(400).json({
        success: false,
        error: 'ID de vote invalide'
      });
    }
    
    const amendements = await amendementService.getAmendementsByVote(voteId);
    
    res.json({
      success: true,
      data: amendements,
      count: amendements.length
    });
  } catch (error) {
    logger.error('Error in GET /api/amendements/vote/:voteId:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération des amendements'
    });
  }
});

export default router;
