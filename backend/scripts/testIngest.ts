#!/usr/bin/env tsx
/**
 * Script de test pour ingérer des fichiers JSON de votes
 * Usage: npm run test:ingest <chemin-vers-fichier.json>
 */

import fs from 'fs';
import path from 'path';
import { ScrutinJSON } from '../src/types';
import voteService from '../src/services/voteService';
import logger from '../src/services/logger';

async function ingestJsonFile(filePath: string): Promise<void> {
  try {
    logger.info(`📂 Reading file: ${filePath}`);
    
    // Vérifier que le fichier existe
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }

    // Lire le contenu du fichier
    const content = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(content);

    logger.info(`📊 Data structure: ${JSON.stringify(Object.keys(data), null, 2)}`);

    // Détecter et extraire les scrutins selon la structure du JSON
    let scrutins: ScrutinJSON[] = [];

    if (data.scrutins) {
      // Structure: { scrutins: { scrutin: [...] } }
      if (Array.isArray(data.scrutins.scrutin)) {
        scrutins = data.scrutins.scrutin.map((s: any) => ({ scrutin: s }));
      } else if (data.scrutins.scrutin) {
        scrutins = [{ scrutin: data.scrutins.scrutin }];
      }
    } else if (data.scrutin) {
      // Structure: { scrutin: {...} }
      if (Array.isArray(data.scrutin)) {
        scrutins = data.scrutin.map((s: any) => ({ scrutin: s }));
      } else {
        scrutins = [{ scrutin: data.scrutin }];
      }
    } else if (Array.isArray(data)) {
      // Structure: [{ numero, dateScrutin, ... }]
      scrutins = data.map((s: any) => ({ scrutin: s }));
    } else if (data.numero) {
      // Structure: { numero, dateScrutin, ... } (single vote data)
      scrutins = [{ scrutin: data }];
    } else {
      // Dernière tentative: peut-être est-ce déjà au bon format
      scrutins = [data];
    }

    logger.info(`✅ Found ${scrutins.length} vote(s) to process`);

    if (scrutins.length === 0) {
      logger.warn('⚠️ No votes found in file');
      return;
    }

    // Afficher un aperçu du premier vote
    logger.info(`📋 Sample vote: ${JSON.stringify({
      numero: scrutins[0].scrutin.numero,
      dateScrutin: scrutins[0].scrutin.dateScrutin,
      titre: scrutins[0].scrutin.titre?.slice(0, 50) + '...',
    }, null, 2)}`);

    // Demander confirmation
    console.log('\n⚠️  Ready to ingest these votes into the database.');
    console.log('Press Ctrl+C to cancel, or wait 3 seconds to continue...\n');
    
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Insérer les votes dans la base de données
    logger.info('🚀 Starting database ingestion...');
    
    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < scrutins.length; i++) {
      const scrutin = scrutins[i];
      try {
        logger.info(`Processing vote ${i + 1}/${scrutins.length}: ${scrutin.scrutin.numero}`);
        await voteService.insertVote(scrutin);
        successCount++;
      } catch (error) {
        logger.error(`Error processing vote ${scrutin.scrutin.numero}:`, error);
        errorCount++;
      }
    }

    logger.info('✅ Ingestion completed!');
    logger.info(`   - Success: ${successCount} vote(s)`);
    logger.info(`   - Errors: ${errorCount} vote(s)`);

    process.exit(0);

  } catch (error) {
    logger.error('❌ Error during ingestion:', error);
    process.exit(1);
  }
}

// Point d'entrée
const filePath = process.argv[2];

if (!filePath) {
  console.error('❌ Usage: npm run test:ingest <path-to-json-file>');
  console.error('Example: npm run test:ingest /Users/edoardo/Downloads/json/VTANR5L17V1897.json');
  process.exit(1);
}

// Résoudre le chemin absolu
const absolutePath = path.resolve(filePath);

ingestJsonFile(absolutePath);
