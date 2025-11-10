#!/usr/bin/env tsx
/**
 * Script de test pour télécharger et ingérer les données depuis l'API officielle
 * Usage: npm run test:fetch
 */

import { downloadAndExtractVotes } from '../src/services/fetchVotes';
import voteService from '../src/services/voteService';
import logger from '../src/services/logger';

async function testFetch(): Promise<void> {
  try {
    logger.info('🚀 Starting vote data fetch test...');

    // Télécharger et extraire les votes
    logger.info('📥 Downloading votes from official API...');
    const scrutins = await downloadAndExtractVotes();

    logger.info(`✅ Downloaded ${scrutins.length} vote(s)`);

    if (scrutins.length === 0) {
      logger.warn('⚠️ No votes found');
      process.exit(0);
    }

    // Afficher un aperçu des premiers votes
    logger.info('\n📋 Sample of downloaded votes:');
    scrutins.slice(0, 5).forEach((scrutin, i) => {
      logger.info(`${i + 1}. Vote ${scrutin.scrutin.numero} - ${scrutin.scrutin.dateScrutin}`);
      logger.info(`   ${scrutin.scrutin.titre?.slice(0, 80)}...`);
    });

    // Demander confirmation
    console.log('\n⚠️  Ready to ingest these votes into the database.');
    console.log('Press Ctrl+C to cancel, or wait 5 seconds to continue...\n');
    
    await new Promise(resolve => setTimeout(resolve, 5000));

    // Insérer les votes dans la base de données
    logger.info('💾 Starting database ingestion...');
    
    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < scrutins.length; i++) {
      const scrutin = scrutins[i];
      try {
        logger.info(`Processing vote ${i + 1}/${scrutins.length}: ${scrutin.scrutin.numero}`);
        await voteService.insertVote(scrutin);
        successCount++;
        
        // Afficher la progression tous les 10 votes
        if ((i + 1) % 10 === 0) {
          logger.info(`Progress: ${i + 1}/${scrutins.length} votes processed`);
        }
      } catch (error) {
        logger.error(`Error processing vote ${scrutin.scrutin.numero}:`, error);
        errorCount++;
      }
    }

    logger.info('\n✅ Fetch and ingestion completed!');
    logger.info(`   - Success: ${successCount} vote(s)`);
    logger.info(`   - Errors: ${errorCount} vote(s)`);

    // Afficher quelques statistiques
    try {
      const stats = await voteService.getVoteStats();
      logger.info('\n📊 Database statistics:');
      logger.info(`   - Total votes: ${stats.totalVotes}`);
      logger.info(`   - Parliamentarians: ${stats.totalParlementaires}`);
      logger.info(`   - Political groups: ${stats.totalGroupes}`);
    } catch (error) {
      logger.warn('Could not fetch database statistics:', error);
    }

    process.exit(0);

  } catch (error) {
    logger.error('❌ Error during fetch test:', error);
    process.exit(1);
  }
}

// Point d'entrée
testFetch();
