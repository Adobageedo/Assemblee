import axios from 'axios';
import AdmZip from 'adm-zip';
import fs from 'fs';
import path from 'path';
import { ScrutinJSON } from '../types';
import logger from './logger';

const VOTES_URL = process.env.VOTES_DATA_URL || 
  'http://data.assemblee-nationale.fr/static/openData/repository/17/loi/scrutins/Scrutins.json.zip';

const TEMP_DIR = path.join(__dirname, '../../temp');
const DOWNLOADS_DIR = path.join(__dirname, '../../downloads');

// Créer les dossiers temporaires si nécessaire
if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}
if (!fs.existsSync(DOWNLOADS_DIR)) {
  fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
}

export async function downloadAndExtractVotes(localZipPath?: string): Promise<ScrutinJSON[]> {
  const zipPath = localZipPath || path.join(DOWNLOADS_DIR, 'Scrutins.json.zip');

  if (!localZipPath) {
    // download ZIP only if not provided
    try{
      logger.info('Downloading ZIP file...');
      const response = await axios({ url: VOTES_URL, responseType: 'arraybuffer', timeout: 60000 });
      fs.writeFileSync(zipPath, response.data);
      logger.info(`Downloaded ${response.data.length} bytes`);
    }catch(error){
      logger.error('Error downloading ZIP:', error);
      throw error;
    }
  }
  // extract as above...
  try {        
    // Extraire le fichier ZIP
    logger.info('Extracting ZIP file...');
    const zip = new AdmZip(zipPath);
    const zipEntries = zip.getEntries();
    
    let scrutins: ScrutinJSON[] = [];
    
    for (const entry of zipEntries) {
      if (entry.entryName.startsWith('__MACOSX/')) continue; // skip macOS metadata

      if (entry.entryName.endsWith('.json')) {
        logger.info(`Processing ${entry.entryName}...`);
        const content = entry.getData().toString('utf8');
        
        try {
          const data = JSON.parse(content);
          
          // Le fichier peut contenir un tableau ou un objet unique
          if (Array.isArray(data)) {
            scrutins.push(...data);
          } else if (data.scrutins && Array.isArray(data.scrutins)) {
            scrutins.push(...data.scrutins);
          } else if (data.scrutin) {
            scrutins.push(data.scrutin);
          }
          
          
          logger.info(`Found ${scrutins.length} votes`);
        } catch (parseError) {
          logger.error('Error parsing JSON:', parseError);
        }
      }
    }
    
    return scrutins;
  } catch (error) {
    logger.error('Error downloading or extracting votes:', error);
    throw error;
  }
}

export async function fetchNewVotes(): Promise<ScrutinJSON[]> {
  try {
    logger.info('Fetching new votes from Assemblée nationale...');
    const votes = await downloadAndExtractVotes();
    logger.info(`Successfully fetched ${votes.length} votes`);
    return votes;
  } catch (error) {
    logger.error('Failed to fetch votes:', error);
    throw error;
  }
}
