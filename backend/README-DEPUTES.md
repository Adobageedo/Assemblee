# Import des Députés

Ce document explique comment importer les données des députés actifs depuis le CSV de l'Assemblée nationale.

## 📋 Source des données

Le CSV est téléchargé automatiquement depuis :
```
https://data.assemblee-nationale.fr/static/openData/repository/17/amo/deputes_actifs_csv_opendata/liste_deputes_excel.csv
```

## 🏗️ Structure du CSV

Le CSV contient les colonnes suivantes :
- **identifiant** : Identifiant unique du député
- **Prénom** : Prénom du député
- **Nom** : Nom du député
- **Région** : Région de la circonscription
- **Département** : Département de la circonscription
- **Numéro de circonscription** : Numéro de la circonscription
- **Profession** : Profession du député
- **Groupe politique (complet)** : Nom complet du groupe politique
- **Groupe politique (abrégé)** : Sigle du groupe politique

## 🚀 Import des données

### Prérequis

1. **Base de données** : Assurez-vous que PostgreSQL est démarré et que la base est créée
2. **Schéma** : Exécutez d'abord les migrations si nécessaire

Si la base existe déjà, exécutez la migration :
```bash
psql -U postgres -d assemblee -f src/database/migrations/add_depute_fields.sql
```

### Exécution de l'import

```bash
npm run import:deputes
```

### Processus d'import

Le script effectue les opérations suivantes :

1. **Téléchargement** : Récupère le CSV depuis data.assemblee-nationale.fr
2. **Parsing** : Parse le CSV (encodé en ISO-8859-1)
3. **Import des groupes** : 
   - Extrait les groupes politiques uniques
   - Insère/met à jour la table `groupe_politique` avec nom et sigle
   - Crée un mapping sigle → ID de groupe
4. **Import des parlementaires** :
   - Insère/met à jour la table `parlementaire` avec toutes les informations
   - Associe chaque député à son groupe politique via la clé étrangère

### Ordre d'import

⚠️ **Important** : Les groupes politiques sont importés **avant** les parlementaires pour éviter les conflits de clés étrangères.

## 📊 Nouvelles colonnes

### Table `groupe_politique`
- ✅ `sigle` (VARCHAR(20)) : Sigle du groupe (ex: "RN", "EPR", "LFI-NFP")

### Table `parlementaire`
- ✅ `region` (VARCHAR(100)) : Région de la circonscription
- ✅ `departement` (VARCHAR(100)) : Département
- ✅ `circonscription` (VARCHAR(10)) : Numéro de circonscription
- ✅ `profession` (TEXT) : Profession du député

## 🔍 Exemples de requêtes

### Compter les députés par groupe
```sql
SELECT 
  gp.sigle,
  gp.nom,
  COUNT(p.id) as nombre_deputes
FROM groupe_politique gp
LEFT JOIN parlementaire p ON p.groupe_politique_id = gp.id
GROUP BY gp.id, gp.sigle, gp.nom
ORDER BY nombre_deputes DESC;
```

### Lister les députés d'un département
```sql
SELECT 
  p.prenom,
  p.nom,
  p.circonscription,
  gp.sigle as groupe,
  p.profession
FROM parlementaire p
LEFT JOIN groupe_politique gp ON p.groupe_politique_id = gp.id
WHERE p.departement = 'Paris'
ORDER BY p.circonscription;
```

### Statistiques par région
```sql
SELECT 
  p.region,
  COUNT(p.id) as nombre_deputes,
  COUNT(DISTINCT p.departement) as nombre_departements
FROM parlementaire p
GROUP BY p.region
ORDER BY nombre_deputes DESC;
```

## 🔄 Mise à jour des données

Pour mettre à jour les données avec les dernières informations :

```bash
npm run import:deputes
```

Le script utilise `ON CONFLICT ... DO UPDATE`, donc :
- Les députés existants seront **mis à jour**
- Les nouveaux députés seront **insérés**
- Aucune donnée ne sera perdue

## 🛠️ Dépannage

### Erreur de connexion à la base
Vérifiez que :
- PostgreSQL est démarré
- Les variables d'environnement sont correctes dans `.env`
- La base `assemblee` existe

### Erreur d'encodage
Le CSV utilise l'encodage ISO-8859-1 (Latin-1). Le script gère automatiquement la conversion vers UTF-8.

### Conflits de clés étrangères
Si vous rencontrez des erreurs de clés étrangères, assurez-vous que :
1. Les groupes politiques sont importés en premier
2. La table `groupe_politique` contient bien les données

## 📈 Statistiques après import

Le script affiche automatiquement :
- Nombre de groupes politiques insérés/mis à jour
- Nombre de parlementaires insérés/mis à jour
- Total de groupes dans la DB
- Total de parlementaires dans la DB

## 🔗 Intégration avec les votes

Les données des parlementaires du CSV peuvent être **complétées** par les données JSON des votes qui contiennent :
- `acteur_ref` : Référence unique du parlementaire
- `mandat_ref` : Référence du mandat

Le script utilise `PA{identifiant}` comme `acteur_ref` temporaire. Ces références seront mises à jour lors de l'import des votes JSON.
