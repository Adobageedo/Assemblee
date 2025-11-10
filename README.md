# Assemblée Nationale - Visualisation des Votes

Application full-stack pour visualiser les votes des parlementaires de l'Assemblée nationale française.
Je souhaite développer un projet capable de :
	1.	Récupérer automatiquement les votes des parlementaires à partir de sources publiques.
	2.	Stocker ces votes dans une base de données structurée.
	3.	Générer, pour chaque vote, un graphique représentant l’hémicycle, avec :
	•	Le rouge pour les votes « non »
	•	Le gris pour les abstentions
	•	Le bleu pour les votes « oui »
	4.	Afficher sous le graphique la répartition des votes par parti, indiquant quels partis ont voté pour, contre ou se sont abstenus.

Le projet doit être automatisé, précis et permettre une visualisation claire et lisible des votes et de leur répartition par parti.

Pour cela, je peux télécharger un fichier mis à jour trois fois par jour ici :http://data.assemblee-nationale.fr/static/openData/repository/17/loi/scrutins/Scrutins.json.zip
Ce fichier contient plusieurs objets JSON de ce format :

{"scrutin": {"@xmlns": "http://schemas.assemblee-nationale.fr/referentiel", "@xmlns:xsi": "http://www.w3.org/2001/XMLSchema-instance", "uid": "VTANR5L17V1897", "numero": "1897", "organeRef": "PO838901", "legislature": "17", "sessionRef": "SCR5A2025O1", "seanceRef": "RUANR5L17S2025IDS29392", "dateScrutin": "2025-05-20", "quantiemeJourSeance": "2", "typeVote": {"codeTypeVote": "SPO", "libelleTypeVote": "scrutin public ordinaire", "typeMajorite": "Majorit\u00e9 absolue des suffrages exprim\u00e9s"}, "sort": {"code": "rejet\u00e9", "libelle": "L'Assembl\u00e9e nationale n'a pas adopt\u00e9"}, "titre": "l'amendement n\u00b0 35 de M. Hetzel et les amendements identiques suivants \u00e0 l'article 5 de la proposition de loi relative au droit \u00e0 l'aide \u00e0 mourir (premi\u00e8re lecture).", "demandeur": {"texte": "Pr\u00e9sidente de s\u00e9ance", "referenceLegislative": null}, "objet": {"libelle": "l'amendement n\u00b0 35 de M. Hetzel et les amendements identiques suivants \u00e0 l'article 5 de la proposition de loi relative au droit \u00e0 l'aide \u00e0 mourir (premi\u00e8re lecture).", "dossierLegislatif": null, "referenceLegislative": null}, "modePublicationDesVotes": "DecompteNominatif", "syntheseVote": {"nombreVotants": "263", "suffragesExprimes": "259", "nbrSuffragesRequis": "130", "annonce": "L'Assembl\u00e9e nationale n'a pas adopt\u00e9", "decompte": {"nonVotants": "1", "pour": "122", "contre": "137", "abstentions": "4", "nonVotantsVolontaires": "0"}}, "ventilationVotes": {"organe": {"organeRef": "PO838901", "groupes": {"groupe": [{"organeRef": "PO845401", "nombreMembresGroupe": "123", "vote": {"positionMajoritaire": "pour", "decompteVoix": {"nonVotants": "0", "pour": "69", "contre": "1", "abstentions": "1", "nonVotantsVolontaires": "1"}, "decompteNominatif": {"nonVotants": null, "pours": {"votant": [{"acteurRef": "PA796118", "mandatRef": "PM843629", "parDelegation": "false", "numPlace": "079"}, {"acteurRef": "PA793238", "mandatRef": "PM842426", "parDelegation": "false", "numPlace": "073"}, {"acteurRef": "PA793158", "mandatRef": "PM840258", "parDelegation": "false", "numPlace": "075"}, {"acteurRef": "PA794434", "mandatRef": "PM842990", "parDelegation": "false", "numPlace": "057"}, {"acteurRef": "PA841645", "mandatRef": "PM843200", "parDelegation": "false", "numPlace": "054"}, {"acteurRef": "PA720668", "mandatRef": "PM840342", "parDelegation": "false", "numPlace": "060"}, {"acteurRef": "PA794886", "mandatRef": "PM843230", "parDelegation": "false", "numPlace": "117"}, {"acteurRef": "PA796042", "mandatRef": "PM843428", "parDelegation": "false", "numPlace": "017"}, {"acteurRef": "PA793844", "mandatRef": "PM842681", "parDelegation": "false", "numPlace": "135"}, {"acteurRef": "PA841131", "mandatRef": "PM842735", "parDelegation": "false", "numPlace": "124"}, {"acteurRef": "PA793134", "mandatRef": "PM842375", "parDelegation": "false", "numPlace": "132"}, {"acteurRef": "PA794198", "mandatRef": "PM842876", "parDelegation": "false", "numPlace": "007"}, {"acteurRef": "PA793548", "mandatRef": "PM842606", "parDelegation": "false", "numPlace": "078"}, {"acteurRef": "PA795644", "mandatRef": "PM843560", "parDelegation": "true", "numPlace": "140"}, {"acteurRef": "PA841613", "mandatRef": "PM843170", "parDelegation": "false", "numPlace": "144"}, {"acteurRef": "PA642988", "mandatRef": "PM840414", "parDelegation": "false", "numPlace": "095"}, {"acteurRef": "PA840119", "mandatRef": "PM840321", "parDelegation": "true", "numPlace": "024"}, {"acteurRef": "PA794762", "mandatRef": "PM843233", "parDelegation": "false", "numPlace": "059"}, {"acteurRef": "PA793146", "mandatRef": "PM840252", "parDelegation": "true", "numPlace": "120"}, {"acteurRef": "PA794678", "mandatRef": "PM840312", "parDelegation": "false", "numPlace": "048"}, {"acteurRef": "PA841139", "mandatRef": "PM842741", "parDelegation": "false", "numPlace": "049"}, {"acteurRef": "PA841737", "mandatRef": "PM843290", "parDelegation": "false", "numPlace": "016"}, {"acteurRef": "PA796034", "mandatRef": "PM840393", "parDelegation": "false", "numPlace": "148"}, {"acteurRef": "PA793102", "mandatRef": "PM842330", "parDelegation": "false", "numPlace": "153"}, {"acteurRef": "PA841605", "mandatRef": "PM843167", "parDelegation": "false", "numPlace": "077"}, {"acteurRef": "PA794418", "mandatRef": "PM840309", "parDelegation": "false", "numPlace": "025"}, {"acteurRef": "PA793592", "mandatRef": "PM842537", "parDelegation": "false", "numPlace": "072"}, {"acteurRef": "PA794894", "mandatRef": "PM840351", "parDelegation": "false", "numPlace": "138"}, {"acteurRef": "PA794954", "mandatRef": "PM840357", "parDelegation": "false", "numPlace": "001"}, {"acteurRef": "PA796050", "mandatRef": "PM840411", "parDelegation": "true", "numPlace": "015"}, {"acteurRef": "PA842255", "mandatRef": "PM843770", "parDelegation": "false", "numPlace": "066"}, {"acteurRef": "PA841553", "mandatRef": "PA794702", "mandatRef": "PM843248", "parDelegation": "false", "numPlace": "340"}, {"acteurRef": "PA794810", "mandatRef": "PM843194", "parDelegation": "false", "numPlace": "335"}]}, "contres": {"votant": [{"acteurRef": "PA720256", "mandatRef": "PM843041", "parDelegation": "false", "numPlace": "371"}, {"acteurRef": "PA793716", "mandatRef": "PM842528", "parDelegation": "false", "numPlace": "329"}, {"acteurRef": "PA605694", "mandatRef": "PM842609", "parDelegation": "false", "numPlace": "336"}, {"acteurRef": "PA795374", "mandatRef": "PM843593", "parDelegation": "false", "numPlace": "341"}, {"acteurRef": "PA795100", "mandatRef": "PM843335", "parDelegation": "false", "numPlace": "351"}, {"acteurRef": "PA720728", "mandatRef": "PM843257", "parDelegation": "false", "numPlace": "339"}, {"acteurRef": "PA719640", "mandatRef": "PM842831", "parDelegation": "true", "numPlace": "331"}, {"acteurRef": "PA720720", "mandatRef": "PM843254", "parDelegation": "false", "numPlace": "330"}, {"acteurRef": "PA331582", "mandatRef": "PM842639", "parDelegation": "false", "numPlace": "337"}]}, "abstentions": {"votant": [{"acteurRef": "PA793520", "mandatRef": "PM842582", "parDelegation": "false", "numPlace": "372"}, {"acteurRef": "PA805166", "mandatRef": "PM849145", "parDelegation": "false", "numPlace": "358"}]}}}}, {"organeRef": "PO845470", "nombreMembresGroupe": "33", "vote": {"positionMajoritaire": "contre", "decompteVoix": {"nonVotants": "0", "pour": "13", "contre": "4", "abstentions": "0", "nonVotantsVolontaires": "0"}, "decompteNominatif": {"nonVotants": null, "pours": {"votant": [{"acteurRef": "PA332228", "mandatRef": "PM842816", "parDelegation": "false", "numPlace": "223"}, {"acteurRef": "PA687214", "mandatRef": "PM843686", "parDelegation": "false", "numPlace": "220"}, {"acteurRef": "PA841339", "mandatRef": "PM842927", "parDelegation": "false", "numPlace": "235"}, {"acteurRef": "PA841431", "mandatRef": "PM843017", "parDelegation": "false", "numPlace": "243"}, {"acteurRef": "PA842125", "mandatRef": "PM843641", "parDelegation": "false", "numPlace": "230"}, {"acteurRef": "PA794426", "mandatRef": "PM842993", "parDelegation": "false", "numPlace": "215"}, {"acteurRef": "PA794838", "mandatRef": "PM843212", "parDelegation": "false", "numPlace": "242"}, {"acteurRef": "PA793398", "mandatRef": "PM842489", "parDelegation": "true", "numPlace": "240"}, {"acteurRef": "PA793572", "mandatRef": "PM842498", "parDelegation": "false", "numPlace": "225"}, {"acteurRef": "PA795270", "mandatRef": "PM858399", "parDelegation": "true", "numPlace": "217"}, {"acteurRef": "PA720138", "mandatRef": "PM842846", "parDelegation": "false", "numPlace": "228"}, {"acteurRef": "PA795026", "mandatRef": "PM843368", "parDelegation": "false", "numPlace": "224"}, {"acteurRef": "PA794466", "mandatRef": "PM849654", "parDelegation": "false", "numPlace": "245"}]}, "contres": {"votant": [{"acteurRef": "PA267780", "mandatRef": "PM843395", "parDelegation": "false", "numPlace": "234"}, {"acteurRef": "PA794234", "mandatRef": "PM842969", "parDelegation": "false", "numPlace": "231"}, {"acteurRef": "PA720230", "mandatRef": "PM842984", "parDelegation": "false", "numPlace": "238"}, {"acteurRef": "PA721844", "mandatRef": "PM843461", "parDelegation": "false", "numPlace": "236"}]}, "abstentions": null}}}, {"organeRef": "PO845485", "nombreMembresGroupe": "23", "vote": {"positionMajoritaire": "contre", "decompteVoix": {"nonVotants": "0", "pour": "1", "contre": "4", "abstentions": "0", "nonVotantsVolontaires": "0"}, "decompteNominatif": {"nonVotants": null, "pours": {"votant": {"acteurRef": "PA840817", "mandatRef": "PM842483", "parDelegation": "false", "numPlace": "393"}}, "contres": {"votant": [{"acteurRef": "PA841359", "mandatRef": "PM842939", "parDelegation": "false", "numPlace": "478"}, {"acteurRef": "PA267042", "mandatRef": "PM843044", "parDelegation": "false", "numPlace": "464"}, {"acteurRef": "PA607619", "mandatRef": "PM843002", "parDelegation": "false", "numPlace": "466"}, {"acteurRef": "PA793210", "mandatRef": "PM842417", "parDelegation": "false", "numPlace": "454"}]}, "abstentions": null}}}, {"organeRef": "PO845514", "nombreMembresGroupe": "17", "vote": {"positionMajoritaire": "contre", "decompteVoix": {"nonVotants": "0", "pour": "0", "contre": "4", "abstentions": "0", "nonVotantsVolontaires": "0"}, "decompteNominatif": {"nonVotants": null, "pours": null, "contres": {"votant": [{"acteurRef": "PA721896", "mandatRef": "PM840405", "parDelegation": "false", "numPlace": "593"}, {"acteurRef": "PA795998", "mandatRef": "PM843737", "parDelegation": "false", "numPlace": "578"}, {"acteurRef": "PA335612", "mandatRef": "PM843398", "parDelegation": "false", "numPlace": "586"}, {"acteurRef": "PA605745", "mandatRef": "PM842504", "parDelegation": "false", "numPlace": "592"}]}, "abstentions": null}}}, {"organeRef": "PO847173", "nombreMembresGroupe": "16", "vote": {"positionMajoritaire": "pour", "decompteVoix": {"nonVotants": "0", "pour": "9", "contre": "0", "abstentions": "0", "nonVotantsVolontaires": "0"}, "decompteNominatif": {"nonVotants": null, "pours": {"votant": [{"acteurRef": "PA267561", "mandatRef": "PM843521", "parDelegation": "false", "numPlace": "098"}, {"acteurRef": "PA840889", "mandatRef": "PM842534", "parDelegation": "false", "numPlace": "091"}, {"acteurRef": "PA840701", "mandatRef": "PM842363", "parDelegation": "false", "numPlace": "087"}, {"acteurRef": "PA840721", "mandatRef": "PM842378", "parDelegation": "false", "numPlace": "104"}, {"acteurRef": "PA793322", "mandatRef": "PM840246", "parDelegation": "false", "numPlace": "093"}, {"acteurRef": "PA841769", "mandatRef": "PM843323", "parDelegation": "false", "numPlace": "096"}, {"acteurRef": "PA840685", "mandatRef": "PM842354", "parDelegation": "false", "numPlace": "105"}, {"acteurRef": "PA840657", "mandatRef": "PM842333", "parDelegation": "false", "numPlace": "092"}, {"acteurRef": "PA840809", "mandatRef": "PM842474", "parDelegation": "false", "numPlace": "088"}]}, "contres": null, "abstentions": null}}}, {"organeRef": "PO840056", "nombreMembresGroupe": "11", "vote": {"positionMajoritaire": "pour", "decompteVoix": {"nonVotants": "0", "pour": "2", "contre": "1", "abstentions": "0", "nonVotantsVolontaires": "0"}, "decompteNominatif": {"nonVotants": null, "pours": {"votant": [{"acteurRef": "PA309643", "mandatRef": "PM843545", "parDelegation": "false", "numPlace": "023"}, {"acteurRef": "PA569", "mandatRef": "PM843512", "parDelegation": "false", "numPlace": "392"}]}, "contres": {"votant": {"acteurRef": "PA793194", "mandatRef": "PM853806", "parDelegation": "false", "numPlace": "485"}}, "abstentions": null}}}]}}}, "miseAuPoint": {"nonVotants": [null, null], "pours": null, "abstentions": [null, null], "nonVotantsVolontaires": [null, null], "contres": null, "dysfonctionnement": {"nonVotants": null, "pour": null, "contre": null, "abstentions": null, "nonVotantsVolontaires": null}}, "lieuVote": "H\u00e9micycle"}}

Pour ce projet, ma base de données aura besoin:
	•	d’une table vote
	•	d’une table parlementaire
	•	d’une table groupe_politique
	•	et éventuellement d’une table supplémentaire si nécessaire pour optimiser la structure.

Dans mon backend, un processus récupérera les documents le matin, le midi et le soir pour détecter les nouveaux votes et générer de nouveaux graphiques.

Dans mon frontend, l’utilisateur pourra consulter les différents votes pour une date donnée, par défaut le jour le plus récent où il y a des votes.


Cahier des charges – Projet Votes Parlementaires

1. Objectif du projet

Créer une application capable de :
	1.	Récupérer automatiquement les votes des parlementaires depuis des sources publiques.
	2.	Stocker ces votes dans une base de données structurée.
	3.	Générer, pour chaque vote, un graphique représentant l’hémicycle avec un code couleur :
	•	Rouge : vote « non »
	•	Gris : abstention
	•	Bleu : vote « oui »
	4.	Afficher sous le graphique la répartition des votes par parti.
	5.	Permettre à l’utilisateur de consulter les votes par date, par défaut la date la plus récente.

⸻

2. Sources de données
	•	Fichier JSON mis à jour 3 fois par jour (matin, midi, soir)
	•	Contient les informations suivantes pour chaque vote :
	•	Identifiant du vote
	•	Date et heure
	•	Sujet du vote
	•	Résultat par parlementaire (oui/non/abstention)
	•	Groupe politique du parlementaire

⸻

3. Architecture du projet

3.1 Base de données

Tables principales :
	1.	parlementaire
	•	id (PK)
	•	nom
	•	prenom
	•	groupe_politique_id (FK)
	2.	groupe_politique
	•	id (PK)
	•	nom
	•	couleur (optionnel, pour graphique)
	3.	vote
	•	id (PK)
	•	date_vote
	•	titre
	•	description (optionnel)
	4.	vote_parlementaire (relation n:n entre vote et parlementaire)
	•	vote_id (FK)
	•	parlementaire_id (FK)
	•	choix (oui/non/abstention)

Optionnel : une table historique_vote pour garder l’historique complet des changements si les données du JSON sont mises à jour.

⸻

3.2 Backend
	•	Langage : Node.js (Express)
	•	Fonctionnalités :
	1.	Récupération automatique des fichiers JSON (3 fois par jour via un scheduler type cron).
	2.	Mise à jour de la base de données en détectant les nouveaux votes.
	3.	Génération des graphiques de l’hémicycle pour chaque vote.
	4.	API REST pour fournir les données au frontend.

⸻

3.3 Frontend
	•	Technologies : React 
	•	Fonctionnalités :
	1.	Affichage des votes par date (par défaut, le jour le plus récent).
	2.	Graphique de l’hémicycle avec code couleur (oui/non/abstention).
	3.	Liste des partis sous le graphique avec répartition des votes.
	4.	Possibilité de filtrer par parlementaire ou groupe politique (optionnel).

⸻

4. Roadmap de développement

Phase 1 : Initialisation
	•	Configurer la base de données (PostgreSQL/MySQL)
	•	Créer les tables parlementaire, groupe_politique, vote et vote_parlementaire
	•	Écrire un script pour importer un fichier JSON de test dans la base

Phase 2 : Backend
	•	Mettre en place l’API pour récupérer les votes
	•	Écrire le script de récupération automatique des fichiers JSON (cron ou scheduler interne)
	•	Ajouter la logique pour détecter les nouveaux votes et mettre à jour la base
	•	Génération des graphiques d’hémicycle pour chaque vote

Phase 3 : Frontend
	•	Affichage des votes par date
	•	Affichage du graphique d’hémicycle avec les couleurs et légendes
	•	Liste des partis et leur répartition pour chaque vote

Phase 4 : Tests et déploiement
	•	Tests unitaires et d’intégration pour backend et frontend
	•	Déploiement backend (ex : Heroku, AWS, ou serveur personnel)
	•	Déploiement frontend (Netlify, Vercel ou serveur)
	•	Vérification du fonctionnement automatique des récupérations et des mises à jour

Phase 5 : Améliorations futures (optionnel)
	•	Filtrage par parlementaire, groupe ou type de vote
	•	Historique et statistiques sur les votes par parti ou parlementaire
	•	Notifications ou alertes en cas de nouveaux votes

---

## 🚀 Installation et Démarrage

### Prérequis

- **Node.js** (v18 ou supérieur)
- **PostgreSQL** (v13 ou supérieur)
- **npm** ou **yarn**

### Installation complète

#### 1. Cloner le projet

```bash
cd ~/Documents/Assemblee
```

#### 2. Configuration de la base de données

```bash
# Créer la base de données PostgreSQL
creatdb assemblee

# Ou avec psql
psql -U postgres
CREATE DATABASE assemblee;
\q
```

#### 3. Backend

```bash
cd backend

# Installer les dépendances
npm install

# Configurer l'environnement
cp .env.example .env
# Éditer .env avec vos paramètres de base de données

# Exécuter les migrations
npm run migrate

# Récupérer les données (première fois)
npm run fetch:votes

# Démarrer le serveur
npm run dev
```

Le backend sera accessible sur `http://localhost:3001`

#### 4. Frontend

Dans un nouveau terminal :

```bash
cd frontend

# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

### Scripts disponibles

#### Backend

- `npm run dev` - Démarre le serveur en mode développement
- `npm run build` - Compile le projet TypeScript
- `npm start` - Démarre le serveur compilé
- `npm run migrate` - Exécute les migrations de base de données
- `npm run fetch:votes` - Récupère manuellement les votes

#### Frontend

- `npm run dev` - Démarre le serveur de développement
- `npm run build` - Build pour la production
- `npm run preview` - Preview du build de production

## 📚 Structure du Projet

```
Assemblee/
├── backend/                 # API Node.js/Express
│   ├── src/
│   │   ├── database/       # Configuration DB et schémas
│   │   ├── routes/         # Routes API
│   │   ├── services/       # Logique métier
│   │   ├── scheduler/      # Tâches planifiées
│   │   ├── types/          # Types TypeScript
│   │   └── index.ts        # Point d'entrée
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                # Application React
│   ├── src/
│   │   ├── components/     # Composants réutilisables
│   │   ├── pages/          # Pages
│   │   ├── services/       # Services API
│   │   ├── types/          # Types TypeScript
│   │   └── App.tsx         # Composant racine
│   ├── package.json
│   └── vite.config.ts
│
└── README.md               # Ce fichier
```

## 🎯 Utilisation

### Consulter les votes

1. Ouvrez `http://localhost:5173` dans votre navigateur
2. Sélectionnez une date dans le menu déroulant
3. Parcourez la liste des votes pour cette date
4. Cliquez sur un vote pour voir les détails

### Visualisation de l'hémicycle

Dans la page de détail d'un vote :
- Chaque point représente un siège de l'hémicycle
- **Bleu** = Vote "Pour"
- **Rouge** = Vote "Contre"  
- **Gris** = Abstention
- **Gris clair** = Non-votant
- Survolez un point pour voir le nom du parlementaire

### Statistiques par groupe

En bas de la page de détail, vous trouverez :
- La position majoritaire de chaque groupe politique
- Le détail des votes (pour/contre/abstention/non-votant) par groupe

## 🔄 Récupération automatique des données

Le backend récupère automatiquement les nouvelles données **3 fois par jour** :
- 08:00
- 12:00
- 20:00

Pour modifier ce planning, éditez la variable `FETCH_SCHEDULE` dans `backend/.env`

## 📡 API Endpoints

### Votes

- `GET /api/votes` - Liste tous les votes (paginé)
- `GET /api/votes/dates` - Liste des dates disponibles
- `GET /api/votes/by-date/:date` - Votes par date
- `GET /api/votes/:id` - Détails d'un vote

## 🛠️ Technologies Utilisées

### Backend
- Node.js + Express
- TypeScript
- PostgreSQL
- node-cron (scheduler)
- axios (HTTP client)
- winston (logging)

### Frontend
- React 18
- TypeScript
- React Router
- Tailwind CSS
- Vite
- date-fns
- lucide-react (icônes)

## 🐛 Dépannage

### Le backend ne démarre pas

- Vérifiez que PostgreSQL est démarré
- Vérifiez les paramètres de connexion dans `backend/.env`
- Assurez-vous que les migrations ont été exécutées

### Aucune donnée n'apparaît

- Lancez manuellement la récupération des données : `npm run fetch:votes` (dans backend/)
- Vérifiez les logs du backend

### Erreurs CORS

- Vérifiez que le backend tourne sur le port 3001
- Le proxy Vite devrait gérer les requêtes API automatiquement

## 📝 License

MIT

MVP :
- recuperer automatiquement les votes,
- avoir une table avec groupe, parlementaire, vote et amendement
- pour chaque jour avoir tous les votes de ce jour et en detail les amendements
- avoir un graphique de l'hémicycle pour chaque vote
- Avoir une page choisir son depute et voir ce qu il a voté
- Avoir une page choisir son parti et voir ce qu il a voté
dans la main page, avoir un filtre qui permet de trier par grand ou chapitre des amendements ex securite social projet de finance etc...
mettre en lien les articles de journaux recents avec les amendements
