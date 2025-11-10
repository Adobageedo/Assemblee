# Frontend - Assemblée Nationale Votes

Interface utilisateur React pour visualiser les votes de l'Assemblée nationale française.

## 🚀 Installation

1. **Installer les dépendances**
```bash
cd frontend
npm install
```

2. **Configuration (optionnel)**

Créer un fichier `.env` si vous souhaitez utiliser une URL d'API différente:
```env
VITE_API_URL=http://localhost:3001/api
```

## 🔧 Développement

### Démarrer le serveur de développement
```bash
npm run dev
```

L'application sera disponible sur `http://localhost:5173`

### Build pour la production
```bash
npm run build
```

Les fichiers de production seront dans le dossier `dist/`

### Preview du build
```bash
npm run preview
```

## 📱 Fonctionnalités

### Page d'accueil
- Sélection de date pour voir les votes d'un jour donné
- Liste des votes avec statistiques sommaires
- Navigation vers les détails de chaque vote

### Page de détail d'un vote
- Informations complètes sur le vote
- Visualisation de l'hémicycle avec code couleur
  - **Bleu** : Pour
  - **Rouge** : Contre
  - **Gris** : Abstention
  - **Gris clair** : Non-votant
- Statistiques détaillées par groupe politique

## 🛠️ Technologies

- **React 18** : Framework UI
- **TypeScript** : Typage statique
- **React Router** : Navigation
- **Tailwind CSS** : Styling
- **Vite** : Build tool
- **Axios** : HTTP client
- **date-fns** : Manipulation de dates
- **lucide-react** : Icônes

## 📁 Structure du projet

```
frontend/
├── src/
│   ├── components/      # Composants réutilisables
│   │   ├── Hemicycle.tsx
│   │   ├── VoteCard.tsx
│   │   └── GroupStats.tsx
│   ├── pages/           # Pages principales
│   │   ├── Home.tsx
│   │   └── VoteDetail.tsx
│   ├── services/        # Services API
│   │   └── api.ts
│   ├── types/           # Types TypeScript
│   │   └── index.ts
│   ├── App.tsx          # Composant racine
│   ├── main.tsx         # Point d'entrée
│   └── index.css        # Styles globaux
├── public/              # Assets statiques
├── index.html           # Template HTML
└── package.json
```

## 🎨 Personnalisation

### Couleurs

Les couleurs des votes sont définies dans `tailwind.config.js` :
```js
colors: {
  vote: {
    pour: '#3b82f6',     // Bleu
    contre: '#ef4444',   // Rouge
    abstention: '#6b7280', // Gris
  }
}
```

## 📝 Développement futur

- Filtrage par parlementaire ou groupe
- Recherche de votes
- Export des données
- Statistiques globales
- Mode sombre
