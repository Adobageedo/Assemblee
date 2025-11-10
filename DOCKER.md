# 🐳 Docker Setup Guide

Guide pour déployer l'application Assemblée avec Docker Compose.

## 📋 Prérequis

- Docker Desktop installé et en cours d'exécution
- Docker Compose v2+

## 🚀 Démarrage rapide

### 1. Construire et démarrer tous les services

```bash
docker-compose up --build -d
```

Les services suivants seront démarrés :
- **PostgreSQL** sur le port `5432`
- **Backend API** sur le port `3001`
- **Frontend** sur le port `5173`

### 2. Vérifier l'état des conteneurs

```bash
docker-compose ps
```

### 3. Voir les logs

```bash
# Tous les services
docker-compose logs -f

# Un service spécifique
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f db
```

### 4. Accéder à l'application

- **Frontend** : http://localhost:5173
- **Backend API** : http://localhost:3001/api
- **PostgreSQL** : localhost:5432 (utilisateur: postgres, mot de passe: postgres)

## 🛠️ Commandes utiles

### Arrêter les services

```bash
docker-compose down
```

### Arrêter et supprimer les volumes (⚠️ supprime la DB)

```bash
docker-compose down -v
```

### Reconstruire un service spécifique

```bash
docker-compose up --build -d backend
```

### Redémarrer un service

```bash
docker-compose restart backend
```

### Exécuter une commande dans un conteneur

```bash
# Accéder au shell du backend
docker-compose exec backend sh

# Accéder à PostgreSQL
docker-compose exec db psql -U postgres -d assemblee

# Lancer manuellement la récupération des votes
docker-compose exec backend npm run fetch:votes
```

## 📁 Volumes et données

Les données PostgreSQL sont persistées dans :
```
./data/postgres/
```

Pour réinitialiser complètement la base de données :
```bash
docker-compose down -v
rm -rf data/postgres
docker-compose up -d
```

## 🔧 Configuration

### Variables d'environnement

Le backend utilise les variables suivantes (configurables dans `docker-compose.yml`) :

```yaml
DB_HOST: db
DB_PORT: 5432
DB_NAME: assemblee
DB_USER: postgres
DB_PASSWORD: postgres
```

### Modifier le planning de récupération

Éditez `backend/.env` et changez `FETCH_SCHEDULE` :
```env
FETCH_SCHEDULE=0 8,12,20 * * *
```

Puis redémarrez le backend :
```bash
docker-compose restart backend
```

## 🐛 Dépannage

### Le backend ne démarre pas

1. Vérifiez les logs :
```bash
docker-compose logs backend
```

2. Vérifiez que la DB est healthy :
```bash
docker-compose ps db
```

### Le frontend n'est pas accessible

1. Vérifiez que le conteneur tourne :
```bash
docker-compose ps frontend
```

2. Vérifiez les logs :
```bash
docker-compose logs frontend
```

### Problème de connexion à la DB

Si le backend ne peut pas se connecter à PostgreSQL :

1. Attendez que la DB soit "healthy" :
```bash
docker-compose ps
```

2. Redémarrez le backend :
```bash
docker-compose restart backend
```

### Réinitialisation complète

Pour repartir de zéro :
```bash
docker-compose down -v
rm -rf data/postgres
docker-compose up --build -d
```

## 🔐 Production

Pour un déploiement en production, modifiez :

1. **Mots de passe** : Changez les mots de passe PostgreSQL dans `docker-compose.yml`
2. **CORS** : Configurez les origines autorisées dans `backend/src/index.ts`
3. **Volumes** : Utilisez des volumes Docker nommés plutôt que bind mounts
4. **Secrets** : Utilisez Docker secrets ou un gestionnaire de secrets

Exemple pour la production :
```yaml
services:
  db:
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD}  # Depuis variable d'environnement
    volumes:
      - postgres_data:/var/lib/postgresql/data  # Volume nommé

volumes:
  postgres_data:
```

## 📊 Monitoring

### Voir l'utilisation des ressources

```bash
docker stats
```

### Inspecter les logs en temps réel

```bash
docker-compose logs -f --tail=100
```

### Vérifier la santé de PostgreSQL

```bash
docker-compose exec db pg_isready -U postgres
```

## 🆘 Commandes de maintenance

### Backup de la base de données

```bash
docker-compose exec db pg_dump -U postgres assemblee > backup.sql
```

### Restaurer depuis un backup

```bash
docker-compose exec -T db psql -U postgres assemblee < backup.sql
```

### Nettoyer les images Docker non utilisées

```bash
docker system prune -a
```
