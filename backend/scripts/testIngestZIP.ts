import path from 'path';
import fs from 'fs';
import { downloadAndExtractVotes } from '../src/services/fetchVotes';
import VoteService from '../src/services/voteService';
import logger from '../src/services/logger';
import { ScrutinJSON } from '../src/types';

async function main() {
  try {
    const localZipPath = path.resolve('/Users/edoardo/Documents/Assemblee/files/Scrutins.json.zip');

    if (!fs.existsSync(localZipPath)) {
      logger.error(`File not found: ${localZipPath}`);
      return;
    }

    logger.info(`📂 Extracting votes from ZIP: ${localZipPath}`);
    const rawVotes = await downloadAndExtractVotes(localZipPath);

    logger.info(`✅ Total votes extracted: ${rawVotes.length}`);

    let successCount = 0;
    let skippedCount = 0;

    for (const rawVote of rawVotes) {
      // Wrap each vote in { scrutin: ... } to match VoteService type
      const scrutin: ScrutinJSON = { scrutin: rawVote as any };

      try {
        const voteId = await VoteService.insertVote(scrutin);
        if (voteId) {
          successCount++;
          logger.info(`Inserted vote ${scrutin.scrutin.uid} (ID ${voteId})`);
        } else {
          skippedCount++;
          logger.info(`Skipped vote ${scrutin.scrutin.uid} (already in DB)`);
        }
      } catch (err) {
        logger.error(`Error inserting vote ${scrutin.scrutin.uid}:`, err);
      }
    }

    logger.info(`✅ Finished! Inserted: ${successCount}, Skipped: ${skippedCount}`);
  } catch (error) {
    logger.error('❌ Error in ingesting votes from ZIP:', error);
  }
}

main();