# Gestion des Amendements

## 📋 Vue d'ensemble

Le système d'amendements permet d'importer, stocker et afficher les amendements parlementaires liés aux textes législatifs et aux votes.

## 🗄️ Structure de la base de données

### Table `amendement`
Stocke les informations complètes sur chaque amendement :
- Identification (UID, numéro, rectifications)
- Auteur et cosignataires
- Article visé
- Dispositif et exposé sommaire
- État et sort de l'amendement
- Dates importantes

### Table `amendement_vote`
Table de liaison entre amendements et votes pour suivre quels amendements ont été soumis lors de quels votes.

## 📥 Import des amendements

### Format attendu

Le système accepte :
- **Fichiers ZIP** contenant une arborescence de dossiers avec des fichiers JSON
- **Répertoires** contenant des fichiers JSON d'amendements

Format JSON d'un amendement :
```json
{
  "amendement": {
    "uid": "AMANR5L17PO59051B1105P0D1N000001",
    "legislature": "17",
    "identification": {
      "numeroLong": "CL1",
      "numeroOrdreDepot": "1",
      "numeroRect": "0"
    },
    "texteLegislatifRef": "PIONANR5L17B1105",
    "signataires": {
      "auteur": {
        "typeAuteur": "Député",
        "acteurRef": "PA840979",
        "groupePolitiqueRef": "PO845425"
      },
      "cosignataires": {
        "acteurRef": ["PA793094", "PA794058"]
      },
      "libelle": "M. Le Fur, M. Ray, Mme Gruet"
    },
    "pointeurFragmentTexte": {
      "division": {
        "titre": "Article 3 bis",
        "articleDesignation": "APRÈS L'ARTICLE 3 BIS",
        "articleDesignationCourte": "APRÈS ART. 3 BIS",
        "type": "ARTICLE",
        "articleAdditionnel": "true"
      }
    },
    "corps": {
      "dispositif": "...",
      "exposeSommaire": "...",
      "cartoucheInformatif": "..."
    },
    "cycleDeVie": {
      "dateDepot": "2025-03-20",
      "datePublication": "2025-03-29",
      "etatDesTraitements": {
        "etat": {
          "code": "IRR45",
          "libelle": "Irrecevable"
        }
      }
    }
  }
}
```

### Commandes d'import

#### Importer depuis un ZIP
```bash
cd backend
npm run ingest:amendements /path/to/amendements.zip
```

#### Importer depuis un répertoire
```bash
cd backend
npm run ingest:amendements /path/to/amendements-directory
```

Le script va :
1. ✅ Extraire le ZIP (si applicable)
2. 🔍 Parcourir récursivement tous les dossiers
3. 📄 Trouver tous les fichiers JSON
4. 💾 Insérer chaque amendement dans la base de données
5. ⏭️ Ignorer les doublons (basé sur l'UID)
6. 📊 Afficher un rapport de progression

### Exemple de sortie
```
📦 Extracting ZIP: /path/to/amendements.zip
✅ ZIP extracted, searching for JSON files...
📄 Found 1523 JSON files
Progress: 100 amendements inserted...
Progress: 200 amendements inserted...
...
✅ Ingestion completed!
   - Inserted: 1450
   - Skipped (duplicates): 73
   - Errors: 0
🧹 Cleaned up temporary files
```

## 🔗 API Endpoints

### Récupérer les amendements par texte législatif
```
GET /api/amendements/texte/:texteRef
Query params: ?limit=100&offset=0
```

### Récupérer un amendement par UID
```
GET /api/amendements/:uid
```

### Récupérer les amendements d'un vote
```
GET /api/amendements/vote/:voteId
```

## 🎨 Affichage Frontend

### Composant AmendementList

Le composant `AmendementList` affiche :
- **Numéro** de l'amendement avec rectifications
- **Auteur** avec son groupe politique
- **Date de dépôt** et nombre de cosignataires
- **Article visé** par l'amendement
- **Dispositif** (texte proposé)
- **Exposé sommaire** (justification)
- **Cartouche informatif** (informations procédurales)
- **État** avec badge coloré :
  - 🟢 Vert : Adopté
  - 🔴 Rouge : Rejeté / Irrecevable
  - 🟡 Jaune : En cours

### Intégration dans VoteDetail

Les amendements s'affichent automatiquement au-dessus de l'hémicycle dans la page de détail d'un vote, si des amendements sont liés à ce vote.

## 🔄 Lier des amendements à des votes

Si vous avez besoin de lier manuellement des amendements à des votes (pour afficher les amendements dans la page de détail d'un vote) :

```typescript
import amendementService from './services/amendementService';

// Lier l'amendement ID 123 au vote ID 456
await amendementService.linkAmendementToVote(123, 456);
```

## 📝 Notes importantes

- ✅ Les amendements sont liés aux **parlementaires** via `auteur_acteur_ref`
- ✅ Les amendements sont liés aux **groupes politiques** via `auteur_groupe_ref`
- ✅ Le système gère automatiquement les doublons (vérification par UID)
- ✅ Les fichiers système macOS (`__MACOSX`) sont automatiquement ignorés
- ✅ Le HTML dans les champs `dispositif` et `exposeSommaire` est rendu correctement
- ⚠️ Assurez-vous que les parlementaires et groupes sont importés AVANT les amendements

## 🚀 Migration

Pour appliquer le nouveau schéma de base de données :

```bash
cd backend
npm run migrate
```

Cela créera automatiquement les tables `amendement` et `amendement_vote`.
