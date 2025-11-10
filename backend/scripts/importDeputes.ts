#!/usr/bin/env tsx

/**
 * Script d'importation des députés depuis le CSV de l'Assemblée nationale
 * 
 * Usage:
 *   npm run import:deputes
 * 
 * Le script :
 * 1. Télécharge le CSV depuis data.assemblee-nationale.fr
 * 2. Importe d'abord les groupes politiques (avec leur sigle)
 * 3. Puis importe les parlementaires avec leurs informations complètes
 */

import axios from 'axios';
import { parse } from 'csv-parse/sync';
import { query } from '../src/database/db';
import fs from 'fs';
import path from 'path';
import logger from '../src/services/logger';

const CSV_URL = 'https://data.assemblee-nationale.fr/static/openData/repository/17/amo/deputes_actifs_csv_opendata/liste_deputes_excel.csv';

interface DeputeCSV {
  identifiant: string;
  prenom: string;
  nom: string;
  region: string;
  departement: string;
  circonscription: string;
  profession: string;
  groupe_complet: string;
  groupe_abrege: string;
}

/**
 * Télécharge ou lit le CSV selon le chemin fourni
 */
async function getCSVContent(localPath?: string): Promise<string> {
  if (localPath) {
    const fullPath = path.resolve(localPath);
    logger.info(`📂 Using local CSV file: ${fullPath}`);

    if (!fs.existsSync(fullPath)) {
      throw new Error(`❌ Local CSV file not found: ${fullPath}`);
    }

    const fileContent = fs.readFileSync(fullPath);
    const decoder = new TextDecoder('utf-8');
    return decoder.decode(fileContent);
  }

  // Sinon, télécharger depuis le web
  return await downloadCSV();
}


async function downloadCSV(): Promise<string> {
  logger.info(`📥 Downloading CSV from ${CSV_URL}`);
  
  try {
    const response = await axios.get(CSV_URL, {
      responseType: 'arraybuffer',
      timeout: 30000,
    });
    
    // Le CSV est encodé en ISO-8859-1 (Latin-1), il faut le convertir en UTF-8
    const decoder = new TextDecoder('iso-8859-1');
    const csvContent = decoder.decode(response.data);
    
    logger.info('✅ CSV downloaded successfully');
    return csvContent;
  } catch (error) {
    logger.error('❌ Error downloading CSV:', error);
    throw error;
  }
}

function parseCSV(csvContent: string): DeputeCSV[] {
  logger.info('📋 Parsing CSV...');
  
  try {
    const records: DeputeCSV[] = parse(csvContent, {
      columns: [
        'identifiant',
        'prenom',
        'nom',
        'region',
        'departement',
        'circonscription',
        'profession',
        'groupe_complet',
        'groupe_abrege'
      ],
      delimiter: ';',
      skip_empty_lines: true,
      from_line: 2, // Skip header
      relax_quotes: true,
      trim: true,
      cast: (value, context) => {
        // Enlever les guillemets doubles en début et fin
        if (typeof value === 'string') {
          return value.replace(/^"(.*)"$/, '$1');
        }
        return value;
      }
    });
    
    logger.info(`✅ Parsed ${records.length} députés`);
    return records;
  } catch (error) {
    logger.error('❌ Error parsing CSV:', error);
    throw error;
  }
}

async function importGroupesPolitiques(deputes: DeputeCSV[]): Promise<Map<string, number>> {
  logger.info('\n📊 Step 1: Importing political groups...');
  
  // Extraire les groupes uniques
  const groupesMap = new Map<string, { nom: string; sigle: string }>();
  
  for (const depute of deputes) {
    const sigle = depute.groupe_abrege;
    if (!groupesMap.has(sigle)) {
      groupesMap.set(sigle, {
        nom: depute.groupe_complet,
        sigle: sigle
      });
    }
  }
  
  logger.info(`Found ${groupesMap.size} unique political groups`);
  
  // Insérer les groupes dans la base de données
  const groupeIdMap = new Map<string, number>();
  let insertCount = 0;
  let updateCount = 0;
  
  for (const [sigle, groupe] of groupesMap) {
    try {
      // Utiliser le sigle comme organe_ref temporaire (sera mis à jour par les données JSON)
      const organeRef = `TEMP_${sigle}`;
      
      // Essayer d'insérer ou mettre à jour
      const result = await query(
        `INSERT INTO groupe_politique (organe_ref, nom, sigle, couleur)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (organe_ref) 
         DO UPDATE SET 
           nom = EXCLUDED.nom,
           sigle = EXCLUDED.sigle,
           updated_at = CURRENT_TIMESTAMP
         RETURNING id`,
        [organeRef, groupe.nom, sigle, null]
      );
      
      // Également créer/mettre à jour par sigle pour pouvoir retrouver facilement
      const result2 = await query(
        `SELECT id FROM groupe_politique WHERE sigle = $1`,
        [sigle]
      );
      
      if (result2.rows.length > 0) {
        groupeIdMap.set(sigle, result2.rows[0].id);
        updateCount++;
      } else if (result.rows.length > 0) {
        groupeIdMap.set(sigle, result.rows[0].id);
        insertCount++;
      }
      
      logger.info(`  ✓ ${sigle}: ${groupe.nom} (ID: ${groupeIdMap.get(sigle)})`);
    } catch (error) {
      logger.error(`  ✗ Error importing group ${sigle}:`, error);
    }
  }
  
  logger.info(`\n✅ Groups import completed:`);
  logger.info(`   - Inserted: ${insertCount}`);
  logger.info(`   - Updated: ${updateCount}`);
  
  return groupeIdMap;
}

async function importParlementaires(
  deputes: DeputeCSV[], 
  groupeIdMap: Map<string, number>
): Promise<void> {
  logger.info('\n👥 Step 2: Importing parliamentarians...');
  
  let insertCount = 0;
  let updateCount = 0;
  let errorCount = 0;
  
  for (const depute of deputes) {
    try {
      const groupeId = groupeIdMap.get(depute.groupe_abrege);
      
      if (!groupeId) {
        logger.warn(`  ⚠️ Group not found for ${depute.prenom} ${depute.nom}: ${depute.groupe_abrege}`);
      }
      
      // Utiliser l'identifiant comme acteur_ref (sera complété par les données JSON)
      const acteurRef = `PA${depute.identifiant}`;
      
      const result = await query(
        `INSERT INTO parlementaire 
         (acteur_ref, nom, prenom, groupe_politique_id, region, departement, circonscription, profession)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (acteur_ref) 
         DO UPDATE SET 
           nom = EXCLUDED.nom,
           prenom = EXCLUDED.prenom,
           groupe_politique_id = EXCLUDED.groupe_politique_id,
           region = EXCLUDED.region,
           departement = EXCLUDED.departement,
           circonscription = EXCLUDED.circonscription,
           profession = EXCLUDED.profession,
           updated_at = CURRENT_TIMESTAMP
         RETURNING id, (xmax = 0) as inserted`,
        [
          acteurRef,
          depute.nom,
          depute.prenom,
          groupeId || null,
          depute.region,
          depute.departement,
          depute.circonscription,
          depute.profession
        ]
      );
      
      if (result.rows[0].inserted) {
        insertCount++;
      } else {
        updateCount++;
      }
      
      // Afficher la progression tous les 50 députés
      const total = insertCount + updateCount;
      if (total % 50 === 0) {
        logger.info(`  Progress: ${total}/${deputes.length} députés processed`);
      }
      
    } catch (error) {
      logger.error(`  ✗ Error importing ${depute.prenom} ${depute.nom}:`, error);
      errorCount++;
    }
  }
  
  logger.info(`\n✅ Parliamentarians import completed:`);
  logger.info(`   - Inserted: ${insertCount}`);
  logger.info(`   - Updated: ${updateCount}`);
  logger.info(`   - Errors: ${errorCount}`);
}

async function main() {
  logger.info('🚀 Starting députés import from CSV\n');
  
  try {
    // 1. Télécharger le CSV
    const localPath = "/Users/edoardo/Documents/Assemblee/backend/liste_deputes_excel.csv"
    const csvContent = await getCSVContent(localPath);
    
    // 2. Parser le CSV
    const deputes = parseCSV(csvContent);
    
    if (deputes.length === 0) {
      logger.warn('⚠️ No députés found in CSV');
      process.exit(0);
    }
    
    // Afficher un aperçu
    logger.info('\n📋 Sample of first 3 députés:');
    deputes.slice(0, 3).forEach((d, i) => {
      logger.info(`${i + 1}. ${d.prenom} ${d.nom} (${d.groupe_abrege}) - ${d.departement} (${d.circonscription})`);
    });
    
    // Demander confirmation
    console.log('\n⚠️  Ready to import these députés into the database.');
    console.log('Press Ctrl+C to cancel, or wait 3 seconds to continue...\n');
    
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // 3. Importer les groupes politiques
    const groupeIdMap = await importGroupesPolitiques(deputes);
    
    // 4. Importer les parlementaires
    await importParlementaires(deputes, groupeIdMap);
    
    // 5. Afficher les statistiques finales
    logger.info('\n📊 Final statistics:');
    const statsGroupes = await query('SELECT COUNT(*) as count FROM groupe_politique');
    const statsParlementaires = await query('SELECT COUNT(*) as count FROM parlementaire');
    
    logger.info(`   - Political groups in DB: ${statsGroupes.rows[0].count}`);
    logger.info(`   - Parliamentarians in DB: ${statsParlementaires.rows[0].count}`);
    
    logger.info('\n✅ Import completed successfully!');
    process.exit(0);
    
  } catch (error) {
    logger.error('❌ Error during import:', error);
    process.exit(1);
  }
}

// Point d'entrée
if (require.main === module) {
  main();
}

export { downloadCSV, parseCSV, importGroupesPolitiques, importParlementaires };
