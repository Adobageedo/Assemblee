import cron from 'node-cron';
import { fetchNewVotes } from '../services/fetchVotes';
import voteService from '../services/voteService';
import logger from '../services/logger';

export function startScheduler() {
  // Par défaut: 3 fois par jour à 8h, 12h et 20h
  const schedule = process.env.FETCH_SCHEDULE || '0 8,12,20 * * *';
  
  logger.info(`Starting scheduler with cron: ${schedule}`);
  
  cron.schedule(schedule, async () => {
    logger.info('Starting scheduled vote fetch...');
    
    try {
      const votes = await fetchNewVotes();
      
      let inserted = 0;
      let skipped = 0;
      
      for (const vote of votes) {
        try {
          const voteId = await voteService.insertVote(vote);
          if (voteId) {
            inserted++;
          } else {
            skipped++;
          }
        } catch (error) {
          logger.error(`Error inserting vote ${vote.scrutin.uid}:`, error);
        }
      }
      
      logger.info(`Scheduled fetch completed: ${inserted} inserted, ${skipped} skipped`);
    } catch (error) {
      logger.error('Error in scheduled vote fetch:', error);
    }
  });
  
  logger.info('Scheduler started successfully');
}

// Fonction pour exécuter manuellement la récupération
export async function manualFetch() {
  logger.info('Starting manual vote fetch...');
  
  try {
    const votes = await fetchNewVotes();
    
    let inserted = 0;
    let skipped = 0;
    let errors = 0;
    
    for (const vote of votes) {
      try {
        const voteId = await voteService.insertVote(vote);
        if (voteId) {
          inserted++;
          logger.info(`✓ Inserted vote ${vote.scrutin.numero}: ${vote.scrutin.titre.substring(0, 60)}...`);
        } else {
          skipped++;
        }
      } catch (error) {
        errors++;
        logger.error(`✗ Error inserting vote ${vote.scrutin.uid}:`, error);
      }
    }
    
    logger.info(`\nManual fetch completed:`);
    logger.info(`  ✓ Inserted: ${inserted}`);
    logger.info(`  - Skipped: ${skipped}`);
    logger.info(`  ✗ Errors: ${errors}`);
    logger.info(`  Total: ${votes.length}`);
    
    return { inserted, skipped, errors, total: votes.length };
  } catch (error) {
    logger.error('Error in manual vote fetch:', error);
    throw error;
  }
}
