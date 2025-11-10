import path from 'path';
import fs from 'fs';
import AdmZip from 'adm-zip';
import logger from '../src/services/logger';
import amendementService from '../src/services/amendementService';
import { AmendementJSON } from '../src/types/amendement';

/**
 * Parcourir récursivement un répertoire pour trouver tous les fichiers JSON
 */
function findJsonFiles(dir: string): string[] {
  const jsonFiles: string[] = [];
  
  function traverse(currentPath: string) {
    const items = fs.readdirSync(currentPath);
    
    for (const item of items) {
      // Ignorer les fichiers système macOS
      if (item.startsWith('.') || item.startsWith('__MACOSX')) {
        continue;
      }
      
      const fullPath = path.join(currentPath, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        traverse(fullPath);
      } else if (item.endsWith('.json')) {
        jsonFiles.push(fullPath);
      }
    }
  }
  
  traverse(dir);
  return jsonFiles;
}

/**
 * Extraire et traiter un fichier ZIP d'amendements
 */
async function processZipFile(zipPath: string): Promise<void> {
  try {
    logger.info(`📦 Extracting ZIP: ${zipPath}`);
    
    // Créer un répertoire temporaire pour l'extraction
    const extractDir = path.join(path.dirname(zipPath), 'temp_amendements');
    if (fs.existsSync(extractDir)) {
      fs.rmSync(extractDir, { recursive: true });
    }
    fs.mkdirSync(extractDir, { recursive: true });
    
    // Extraire le ZIP
    const zip = new AdmZip(zipPath);
    zip.extractAllTo(extractDir, true);
    
    logger.info('✅ ZIP extracted, searching for JSON files...');
    
    // Trouver tous les fichiers JSON
    const jsonFiles = findJsonFiles(extractDir);
    logger.info(`📄 Found ${jsonFiles.length} JSON files`);
    
    if (jsonFiles.length === 0) {
      logger.warn('⚠️ No JSON files found in ZIP');
      return;
    }
    
    // Traiter chaque fichier JSON
    let successCount = 0;
    let skipCount = 0;
    let errorCount = 0;
    
    for (const jsonFile of jsonFiles) {
      try {
        const content = fs.readFileSync(jsonFile, 'utf8');
        const data: AmendementJSON = JSON.parse(content);
        
        if (!data.amendement || !data.amendement.uid) {
          logger.warn(`⚠️ Invalid amendement format in ${jsonFile}`);
          errorCount++;
          continue;
        }
        
        const result = await amendementService.insertAmendement(data);
        
        if (result) {
          successCount++;
          if (successCount % 100 === 0) {
            logger.info(`Progress: ${successCount} amendements inserted...`);
          }
        } else {
          skipCount++;
        }
      } catch (error) {
        logger.error(`Error processing ${jsonFile}:`, error);
        errorCount++;
      }
    }
    
    logger.info('\n✅ Ingestion completed!');
    logger.info(`   - Inserted: ${successCount}`);
    logger.info(`   - Skipped (duplicates): ${skipCount}`);
    logger.info(`   - Errors: ${errorCount}`);
    
    // Nettoyer le répertoire temporaire
    fs.rmSync(extractDir, { recursive: true });
    logger.info('🧹 Cleaned up temporary files');
    
  } catch (error) {
    logger.error('❌ Error processing ZIP file:', error);
    throw error;
  }
}

/**
 * Traiter un répertoire contenant des fichiers JSON
 */
async function processDirectory(dirPath: string): Promise<void> {
  try {
    logger.info(`📂 Processing directory: ${dirPath}`);
    
    const jsonFiles = findJsonFiles(dirPath);
    logger.info(`📄 Found ${jsonFiles.length} JSON files`);
    
    if (jsonFiles.length === 0) {
      logger.warn('⚠️ No JSON files found');
      return;
    }
    
    let successCount = 0;
    let skipCount = 0;
    let errorCount = 0;
    
    for (const jsonFile of jsonFiles) {
      try {
        const content = fs.readFileSync(jsonFile, 'utf8');
        const data: AmendementJSON = JSON.parse(content);
        
        if (!data.amendement || !data.amendement.uid) {
          logger.warn(`⚠️ Invalid amendement format in ${jsonFile}`);
          errorCount++;
          continue;
        }
        
        const result = await amendementService.insertAmendement(data);
        
        if (result) {
          successCount++;
          if (successCount % 100 === 0) {
            logger.info(`Progress: ${successCount} amendements inserted...`);
          }
        } else {
          skipCount++;
        }
      } catch (error) {
        logger.error(`Error processing ${jsonFile}:`, error);
        errorCount++;
      }
    }
    
    logger.info('\n✅ Ingestion completed!');
    logger.info(`   - Inserted: ${successCount}`);
    logger.info(`   - Skipped (duplicates): ${skipCount}`);
    logger.info(`   - Errors: ${errorCount}`);
    
  } catch (error) {
    logger.error('❌ Error processing directory:', error);
    throw error;
  }
}

// Point d'entrée
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    logger.error('Usage: npm run ingest:amendements <path-to-zip-or-directory>');
    logger.error('Example: npm run ingest:amendements /path/to/amendements.zip');
    logger.error('Example: npm run ingest:amendements /path/to/amendements-dir');
    process.exit(1);
  }
  
  const inputPath = args[0];
  
  if (!fs.existsSync(inputPath)) {
    logger.error(`File or directory not found: ${inputPath}`);
    process.exit(1);
  }
  
  const stat = fs.statSync(inputPath);
  
  if (stat.isDirectory()) {
    await processDirectory(inputPath);
  } else if (inputPath.endsWith('.zip')) {
    await processZipFile(inputPath);
  } else {
    logger.error('Input must be a ZIP file or directory');
    process.exit(1);
  }
  
  process.exit(0);
}

main();
