-- Migration pour ajouter les champs des députés
-- À exécuter si la base de données existe déjà

-- Ajouter le champ sigle à groupe_politique
ALTER TABLE groupe_politique 
ADD COLUMN IF NOT EXISTS sigle VARCHAR(20);

-- Ajouter les champs région, département, circonscription et profession à parlementaire
ALTER TABLE parlementaire 
ADD COLUMN IF NOT EXISTS region VARCHAR(100),
ADD COLUMN IF NOT EXISTS departement VARCHAR(100),
ADD COLUMN IF NOT EXISTS circonscription VARCHAR(10),
ADD COLUMN IF NOT EXISTS profession TEXT;

-- Créer un index pour accélérer les recherches par sigle
CREATE INDEX IF NOT EXISTS idx_groupe_sigle ON groupe_politique(sigle);

-- Créer des index pour accélérer les recherches par département et circonscription
CREATE INDEX IF NOT EXISTS idx_parlementaire_departement ON parlementaire(departement);
CREATE INDEX IF NOT EXISTS idx_parlementaire_circonscription ON parlementaire(circonscription);
