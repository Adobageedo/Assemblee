# 🧪 Guide de test - Backend

Documentation pour tester l'ingestion des données de votes.

## 📋 Scripts disponibles

### 1. Test d'ingestion d'un fichier JSON local

Ingère un fichier JSON de votes dans la base de données.

```bash
npm run test:ingest <chemin-vers-fichier.json>
```

**Exemple :**
```bash
npm run test:ingest /Users/edoardo/Downloads/json/VTANR5L17V1897.json
```

**Ce script :**
- ✅ Lit le fichier JSON
- ✅ Détecte automatiquement la structure du JSON
- ✅ Affiche un aperçu des votes trouvés
- ✅ Attend 3 secondes avant l'ingestion (Ctrl+C pour annuler)
- ✅ Insère les votes dans la base de données
- ✅ Affiche un rapport de réussite/échec

### 2. Test de récupération depuis l'API officielle

Télécharge et ingère les données depuis l'API officielle.

```bash
npm run test:fetch
```

**Ce script :**
- ✅ Télécharge le fichier ZIP depuis l'API officielle
- ✅ Extrait et parse les données JSON
- ✅ Affiche un aperçu des votes téléchargés
- ✅ Attend 5 secondes avant l'ingestion (Ctrl+C pour annuler)
- ✅ Insère tous les votes dans la base de données
- ✅ Affiche des statistiques finales

## 📊 Structures JSON supportées

Les scripts supportent plusieurs formats de JSON :

### Format 1 : Structure complète
```json
{
  "scrutins": {
    "scrutin": [
      {
        "numero": "1897",
        "dateScrutin": "2024-11-08",
        "titre": "...",
        ...
      }
    ]
  }
}
```

### Format 2 : Scrutin unique
```json
{
  "scrutin": {
    "numero": "1897",
    "dateScrutin": "2024-11-08",
    ...
  }
}
```

### Format 3 : Array direct
```json
[
  {
    "numero": "1897",
    "dateScrutin": "2024-11-08",
    ...
  }
]
```

### Format 4 : Vote simple
```json
{
  "numero": "1897",
  "dateScrutin": "2024-11-08",
  ...
}
```

## 🔍 Vérification des données

Après l'ingestion, vous pouvez vérifier les données avec psql :

```bash
# Se connecter à la base de données
psql -U postgres -d assemblee

# Compter les votes
SELECT COUNT(*) FROM vote;

# Voir les derniers votes
SELECT numero, date_scrutin, titre 
FROM vote 
ORDER BY date_scrutin DESC 
LIMIT 10;

# Statistiques par groupe
SELECT gp.nom, COUNT(DISTINCT p.id) as nb_parlementaires
FROM groupe_politique gp
LEFT JOIN parlementaire p ON p.groupe_politique_id = gp.id
GROUP BY gp.nom
ORDER BY nb_parlementaires DESC;

# Votes d'un scrutin spécifique
SELECT 
  v.numero,
  COUNT(vp.id) as total_votes,
  SUM(CASE WHEN vp.choix = 'pour' THEN 1 ELSE 0 END) as pour,
  SUM(CASE WHEN vp.choix = 'contre' THEN 1 ELSE 0 END) as contre,
  SUM(CASE WHEN vp.choix = 'abstention' THEN 1 ELSE 0 END) as abstentions
FROM vote v
LEFT JOIN vote_parlementaire vp ON vp.vote_id = v.id
WHERE v.numero = 1897
GROUP BY v.numero;
```

## 🐳 Avec Docker

Si vous utilisez Docker, vous pouvez exécuter les scripts dans le conteneur :

```bash
# Test d'ingestion d'un fichier local
docker-compose exec backend npm run test:ingest /path/in/container/vote.json

# Test de récupération depuis l'API
docker-compose exec backend npm run test:fetch

# Accéder à la base de données
docker-compose exec db psql -U postgres -d assemblee
```

## 📁 Fichiers de test

Vous avez un fichier JSON de test ici :
```
/Users/edoardo/Downloads/json/VTANR5L17V1897.json
```

Pour le tester :
```bash
npm run test:ingest /Users/edoardo/Downloads/json/VTANR5L17V1897.json
```

## 🚨 Gestion des erreurs

Les scripts gèrent automatiquement :
- ✅ Fichiers JSON mal formatés
- ✅ Structures JSON inconnues
- ✅ Votes dupliqués (avec UPSERT)
- ✅ Erreurs de base de données
- ✅ Logs détaillés pour le débogage

## 📝 Logs

Les logs sont affichés dans la console avec le format :
- `📂` Lecture de fichier
- `✅` Succès
- `⚠️` Avertissement
- `❌` Erreur
- `📊` Statistiques
- `🚀` Démarrage d'une opération
- `💾` Opération de base de données

## 🔄 Réinitialisation

Pour recommencer à zéro :

```bash
# Supprimer tous les votes
psql -U postgres -d assemblee -c "TRUNCATE vote CASCADE;"

# Ou réinitialiser complètement la base
npm run migrate
```

Avec Docker :
```bash
docker-compose down -v
docker-compose up -d
```
