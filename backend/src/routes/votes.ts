import { Router, Request, Response } from 'express';
import voteService from '../services/voteService';
import logger from '../services/logger';

const router = Router();

// GET /api/votes - Récupérer tous les votes (paginé)
router.get('/', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const offset = parseInt(req.query.offset as string) || 0;
    
    const votes = await voteService.getAllVotes(limit, offset);
    
    res.json({
      success: true,
      data: votes,
      count: votes.length,
      limit,
      offset
    });
  } catch (error) {
    logger.error('Error in GET /api/votes:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération des votes'
    });
  }
});

// GET /api/votes/dates - Récupérer les dates disponibles
router.get('/dates', async (req: Request, res: Response) => {
  try {
    const dates = await voteService.getAvailableDates();
    
    res.json({
      success: true,
      data: dates,
      count: dates.length
    });
  } catch (error) {
    logger.error('Error in GET /api/votes/dates:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération des dates'
    });
  }
});

// GET /api/votes/by-date/:date - Récupérer les votes par date
router.get('/by-date/:date', async (req: Request, res: Response) => {
  try {
    const { date } = req.params;
    
    const votes = await voteService.getVotesByDate(date);
    
    res.json({
      success: true,
      data: votes,
      count: votes.length,
      date
    });
  } catch (error) {
    logger.error('Error in GET /api/votes/by-date:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération des votes par date'
    });
  }
});

// GET /api/votes/:id - Récupérer les détails d'un vote
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const voteId = parseInt(req.params.id);
    
    if (isNaN(voteId)) {
      return res.status(400).json({
        success: false,
        error: 'ID de vote invalide'
      });
    }
    
    const vote = await voteService.getVoteDetail(voteId);
    
    if (!vote) {
      return res.status(404).json({
        success: false,
        error: 'Vote non trouvé'
      });
    }
    
    res.json({
      success: true,
      data: vote
    });
  } catch (error) {
    logger.error('Error in GET /api/votes/:id:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération du vote'
    });
  }
});

export default router;
