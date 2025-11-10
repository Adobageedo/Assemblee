# Backend - Assemblée Nationale Votes API

API REST pour récupérer et stocker les votes des parlementaires de l'Assemblée nationale française.

## 🚀 Installation

1. **Installer les dépendances**
```bash
cd backend
npm install
```

2. **Configuration de la base de données**

Créer une base de données PostgreSQL:
```bash
createdb assemblee
```

3. **Configuration de l'environnement**

Copier le fichier `.env.example` vers `.env` et configurer les variables:
```bash
cp .env.example .env
```

Modifier les valeurs dans `.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=assemblee
DB_USER=postgres
DB_PASSWORD=your_password

PORT=3001
NODE_ENV=development
```

4. **Exécuter les migrations**

```bash
npm run migrate
```

## 🔧 Développement

### Démarrer le serveur en mode développement
```bash
npm run dev
```

Le serveur démarre sur `http://localhost:3001`

### Construire pour la production
```bash
npm run build
npm start
```

## 📡 API Endpoints

### Votes

- **GET** `/api/votes` - Liste tous les votes (paginé)
  - Query params: `limit`, `offset`
  
- **GET** `/api/votes/dates` - Liste des dates disponibles
  
- **GET** `/api/votes/by-date/:date` - Votes par date (format: YYYY-MM-DD)
  
- **GET** `/api/votes/:id` - Détails d'un vote

### Exemple de réponse

```json
{
  "success": true,
  "data": {
    "id": 1,
    "uid": "VTANR5L17V1897",
    "numero": 1897,
    "date_scrutin": "2025-05-20",
    "titre": "l'amendement n°35...",
    "nombre_pour": 122,
    "nombre_contre": 137,
    "nombre_abstentions": 4,
    "groupes": [...],
    "votes_parlementaires": [...]
  }
}
```

## ⏰ Scheduler automatique

Le backend récupère automatiquement les nouvelles données 3 fois par jour :
- 08:00
- 12:00
- 20:00

Configurable via `FETCH_SCHEDULE` dans `.env`

### Récupération manuelle

Pour forcer une récupération manuelle :
```bash
npm run fetch:votes
```

## 📁 Structure du projet

```
backend/
├── src/
│   ├── database/        # Configuration et schémas DB
│   ├── routes/          # Routes Express
│   ├── services/        # Logique métier
│   ├── scheduler/       # Tâches planifiées
│   ├── types/           # Types TypeScript
│   └── index.ts         # Point d'entrée
├── package.json
├── tsconfig.json
└── .env
```

## 🗄️ Base de données

### Tables principales

- **groupe_politique** : Groupes politiques de l'Assemblée
- **parlementaire** : Députés
- **vote** : Scrutins
- **vote_parlementaire** : Vote de chaque député (relation N:N)
- **vote_groupe** : Position et statistiques par groupe

### Schéma

Voir `src/database/schema.sql` pour le schéma complet.

## 🛠️ Technologies

- **Node.js** + **Express** : API REST
- **TypeScript** : Typage statique
- **PostgreSQL** : Base de données
- **node-cron** : Planification des tâches
- **axios** : Récupération des données
- **winston** : Logs

## 📝 Logs

Les logs sont sauvegardés dans:
- `error.log` : Erreurs uniquement
- `combined.log` : Tous les logs

En développement, les logs s'affichent aussi dans la console.
