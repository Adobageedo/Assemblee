-- Schema pour la base de données Assemblée nationale

-- Table des groupes politiques
CREATE TABLE IF NOT EXISTS groupe_politique (
    id SERIAL PRIMARY KEY,
    organe_ref VARCHAR(50) UNIQUE NOT NULL,
    nom VARCHAR(255) NOT NULL,
    sigle VARCHAR(20),
    couleur VARCHAR(7),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des parlementaires
CREATE TABLE IF NOT EXISTS parlementaire (
    id SERIAL PRIMARY KEY,
    acteur_ref VARCHAR(50) UNIQUE NOT NULL,
    nom VARCHAR(255),
    prenom VARCHAR(255),
    groupe_politique_id INTEGER REFERENCES groupe_politique(id),
    mandat_ref VARCHAR(50),
    region VARCHAR(100),
    departement VARCHAR(100),
    circonscription VARCHAR(10),
    profession TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des votes (scrutins)
CREATE TABLE IF NOT EXISTS vote (
    id SERIAL PRIMARY KEY,
    uid VARCHAR(50) UNIQUE NOT NULL,
    numero INTEGER NOT NULL,
    date_scrutin DATE NOT NULL,
    titre TEXT NOT NULL,
    objet TEXT,
    sort_code VARCHAR(50),
    sort_libelle VARCHAR(255),
    organe_ref VARCHAR(50),
    legislature VARCHAR(10),
    session_ref VARCHAR(50),
    seance_ref VARCHAR(50),
    type_vote_code VARCHAR(10),
    type_vote_libelle VARCHAR(255),
    type_majorite VARCHAR(255),
    nombre_votants INTEGER,
    suffrages_exprimes INTEGER,
    nombre_pour INTEGER,
    nombre_contre INTEGER,
    nombre_abstentions INTEGER,
    non_votants INTEGER,
    lieu_vote VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_vote_date_scrutin ON vote(date_scrutin DESC);
CREATE INDEX IF NOT EXISTS idx_vote_uid ON vote(uid);

-- Table de liaison vote_parlementaire
CREATE TABLE IF NOT EXISTS vote_parlementaire (
    id SERIAL PRIMARY KEY,
    vote_id INTEGER NOT NULL REFERENCES vote(id) ON DELETE CASCADE,
    parlementaire_id INTEGER NOT NULL REFERENCES parlementaire(id) ON DELETE CASCADE,
    choix VARCHAR(20) NOT NULL CHECK (choix IN ('pour', 'contre', 'abstention', 'non_votant')),
    par_delegation BOOLEAN DEFAULT false,
    num_place VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(vote_id, parlementaire_id)
);

-- Index pour les requêtes fréquentes
CREATE INDEX IF NOT EXISTS idx_vote_parlementaire_vote ON vote_parlementaire(vote_id);
CREATE INDEX IF NOT EXISTS idx_vote_parlementaire_parlementaire ON vote_parlementaire(parlementaire_id);

-- Table pour les positions des groupes politiques sur un vote
CREATE TABLE IF NOT EXISTS vote_groupe (
    id SERIAL PRIMARY KEY,
    vote_id INTEGER NOT NULL REFERENCES vote(id) ON DELETE CASCADE,
    groupe_politique_id INTEGER NOT NULL REFERENCES groupe_politique(id) ON DELETE CASCADE,
    position_majoritaire VARCHAR(20),
    nombre_pour INTEGER DEFAULT 0,
    nombre_contre INTEGER DEFAULT 0,
    nombre_abstentions INTEGER DEFAULT 0,
    nombre_non_votants INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(vote_id, groupe_politique_id)
);

CREATE INDEX IF NOT EXISTS idx_vote_groupe_vote ON vote_groupe(vote_id);

-- Table des amendements
CREATE TABLE IF NOT EXISTS amendement (
    id SERIAL PRIMARY KEY,
    uid VARCHAR(100) UNIQUE NOT NULL,
    numero_long VARCHAR(50) NOT NULL,
    numero_ordre_depot INTEGER,
    numero_rect INTEGER DEFAULT 0,
    legislature VARCHAR(10),
    texte_legislatif_ref VARCHAR(100),
    auteur_type VARCHAR(50),
    auteur_acteur_ref VARCHAR(50) REFERENCES parlementaire(acteur_ref),
    auteur_groupe_ref VARCHAR(50) REFERENCES groupe_politique(organe_ref),
    signataires_libelle TEXT,
    cosignataires TEXT[], -- Array of acteur refs
    article_titre TEXT,
    article_designation TEXT,
    article_designation_courte VARCHAR(255),
    article_type VARCHAR(50),
    article_additionnel BOOLEAN DEFAULT false,
    dispositif TEXT,
    expose_sommaire TEXT,
    cartouche_informatif TEXT,
    date_depot DATE,
    date_publication DATE,
    etat_code VARCHAR(20),
    etat_libelle VARCHAR(255),
    sous_etat_code VARCHAR(20),
    sous_etat_libelle VARCHAR(255),
    sort_code VARCHAR(20),
    sort_libelle VARCHAR(255),
    code_loi VARCHAR(50),
    division_code_loi VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table de liaison entre amendements et votes (si applicable)
CREATE TABLE IF NOT EXISTS amendement_vote (
    id SERIAL PRIMARY KEY,
    amendement_id INTEGER NOT NULL REFERENCES amendement(id) ON DELETE CASCADE,
    vote_id INTEGER NOT NULL REFERENCES vote(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(amendement_id, vote_id)
);

-- Indexes pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_vote_date ON vote(date_scrutin DESC);
CREATE INDEX IF NOT EXISTS idx_vote_parlementaire_vote ON vote_parlementaire(vote_id);
CREATE INDEX IF NOT EXISTS idx_vote_groupe_vote ON vote_groupe(vote_id);
CREATE INDEX IF NOT EXISTS idx_parlementaire_groupe ON parlementaire(groupe_politique_id);
CREATE INDEX IF NOT EXISTS idx_amendement_texte ON amendement(texte_legislatif_ref);
CREATE INDEX IF NOT EXISTS idx_amendement_auteur ON amendement(auteur_acteur_ref);
CREATE INDEX IF NOT EXISTS idx_amendement_date ON amendement(date_depot DESC);
CREATE INDEX IF NOT EXISTS idx_amendement_vote ON amendement_vote(vote_id);
