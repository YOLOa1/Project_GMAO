# 🎯 Système PDR Complet - Frontend + Backend

## 📋 Vue d'ensemble

Un système machine learning complet avec **4 étapes** :
1. **Upload** - Télécharger un fichier CSV
2. **Prétraitement** - Nettoyer les données automatiquement
3. **Entraînement** - Entrainer un modèle ML
4. **Prédiction** - Faire des prédictions

---

## 🏗️ Architecture

### Frontend - Next.js React
**Localisation**: `apps/web/app/home/pdr/`

```
home/pdr/
├── page.tsx                          # Page principale avec onglets
└── components/
    ├── upload-section.tsx            # Section 1: Upload CSV
    ├── preprocess-section.tsx        # Section 2: Prétraitement
    ├── training-section.tsx          # Section 3: Entraînement
    └── prediction-section.tsx        # Section 4: Prédiction
```

### Backend - API Routes Next.js
**Localisation**: `apps/web/app/api/home/pdr/`

```
api/home/pdr/
├── upload_dataset/route.ts           # POST: Analyser CSV
├── preprocess/route.ts               # POST: Prétraiter données
├── train_model/route.ts              # POST: Entraîner modèle
└── predict/route.ts                  # POST: Faire prédiction
```

### Python ML Pipeline
**Localisation**: `apps/web/public/ml/pipeline.py`

Gère:
- Détection des types de colonnes
- Prétraitement automatique
- Entraînement du modèle
- Stockage et récupération des modèles
- Prédictions

---

## 🔧 Fonctionnalités

### 1️⃣ UPLOAD - `POST /api/home/pdr/upload_dataset`

**Frontend**: `upload-section.tsx`
- Drag & drop ou sélection de fichier
- Affiche le preview des 5 premières lignes
- Affiche les types détectés
- Affiche dimensions (rows, columns)

**Backend**: `upload_dataset/route.ts`
- Accepte fichiers CSV
- Analyse les données
- Détecte automatiquement les types:
  - `numerical` - Nombres
  - `categorical` - Texte
  - `boolean` - Booléens
  - `datetime` - Dates

**Réponse**:
```json
{
  "preview": [...],
  "column_types": { "col1": "numerical", ... },
  "rows": 100,
  "columns": 5
}
```

---

### 2️⃣ PREPROCESS - `POST /api/home/pdr/preprocess`

**Frontend**: `preprocess-section.tsx`
- Affiche tableau des données
- Affiche types des colonnes
- Bouton "Clean & Preprocess Data"
- Statistiques: doublons supprimés, valeurs remplies

**Backend**: `preprocess/route.ts` → `pipeline.py`

**Traitement automatique**:
- ✅ Supprimer les doublons
- ✅ Remplir valeurs manquantes:
  - Numérique → Moyenne
  - Catégoriel → Mode
- ✅ Encoder variables catégorielles
- ✅ Normaliser variables numériques

**Réponse**:
```json
{
  "preview": [...],
  "stats": {
    "duplicates_removed": 5,
    "missing_values_filled": 12
  }
}
```

---

### 3️⃣ TRAIN - `POST /api/home/pdr/train_model`

**Frontend**: `training-section.tsx`
- Dropdown: Sélectionner colonne cible (target)
- Radio buttons: Classification vs Regression
- Affiche preview des données prétraitées
- Affiche statistiques du prétraitement
- Bouton "Train Model"

**Backend**: `train_model/route.ts` → `pipeline.py`

**Modèle baseline**:
- Classification: `RandomForestClassifier`
- Regression: `RandomForestRegressor`

**Métriques retournées**:

Classification:
- `accuracy` - Précision générale
- `f1` - F1-score pondéré
- `roc_auc` (si binaire)

Regression:
- `rmse` - Racine de l'erreur quadratique
- `mae` - Erreur absolue moyenne
- `r2` - Coefficient de détermination

**Réponse**:
```json
{
  "model_id": "uuid-xxxx",
  "metrics": { "accuracy": 0.95, "f1": 0.94 },
  "features": ["col1", "col2", ...],
  "target": "target_col",
  "task_type": "classification"
}
```

---

### 4️⃣ PREDICT - `POST /api/home/pdr/predict`

**Frontend**: `prediction-section.tsx`
- Affiche info du modèle
- Affiche métriques d'entraînement
- **Formulaire auto-généré** selon les features:
  - Numérique → Input `type="number"`
  - Texte → Input `type="text"`
- Affiche résultat avec probabilités (classification)

**Backend**: `predict/route.ts` → `pipeline.py`

**Réponse - Classification**:
```json
{
  "prediction": "Class A",
  "probabilities": [0.85, 0.15],
  "classes": ["Class A", "Class B"]
}
```

**Réponse - Regression**:
```json
{
  "prediction": 42.5
}
```

---

## 🎨 Design & UX

### Composants UI
- **Tabs** - Navigation entre 4 étapes
- **Forms** - Saisie structurée
- **Tables** - Affichage données
- **Progress Indicators** - États de chargement
- **Alerts** - Messages erreur/succès
- **Metrics Cards** - Affichage résultats

### Styling
- **Tailwind CSS** - Utility-first
- **Makerkit UI** - Composants pré-stylisés
- **Responsive Design** - Mobile-friendly

### Validation
- Validation côté client (JavaScript)
- Validation côté serveur (TypeScript)
- Messages d'erreur clairs
- Gestion des timeouts

---

## 📊 Pipeline ML (Python)

### Classe `MLPipeline`

```python
class MLPipeline:
    def detect_types(df) → Dict[str, str]
        # Détecte: numerical, categorical, datetime, boolean
    
    def preprocess(df, types) → (DataFrame, stats)
        # Nettoie et prépare les données
    
    def train(df, target, task_type) → Dict
        # Entraîne RandomForest
        # Retourne model_id + metrics
    
    def predict(model_id, inputs) → Dict
        # Prédiction + probabilities
```

### Stockage Modèles
- **In-memory** dans `pipeline.models` dict
- **Key**: model_id (UUID)
- **Value**: Model, scaler, encoders, metadata

---

## 🔌 API Routes Summary

| Route | Method | Input | Output |
|-------|--------|-------|--------|
| `/upload_dataset` | POST | CSV file | Dataset preview + types |
| `/preprocess` | POST | Dataset + types | Cleaned data + stats |
| `/train_model` | POST | Data + target + task | Model ID + metrics |
| `/predict` | POST | Model ID + inputs | Prediction + proba |

---

## 🚀 Utilisation

### 1. Accéder à l'interface
```
http://localhost:3000/home/pdr
```

### 2. Workflow complet

**Étape 1: Upload**
- Télécharger `TEST_DATA_TYPES.csv`
- Vérifier types détectés

**Étape 2: Preprocess**
- Cliquer "Clean & Preprocess Data"
- Vérifier doublons/valeurs manquantes

**Étape 3: Train**
- Sélectionner colonne cible
- Choisir classification/regression
- Cliquer "Train Model"
- Voir métriques

**Étape 4: Predict**
- Remplir formulaire auto-généré
- Cliquer "Get Prediction"
- Voir résultat + probabilités

---

## ⚙️ Configuration

### Variables d'environnement
```bash
# Dans .env.local
PYTHON_PATH=C:\Users\pc\Desktop\Expertise\Project_GMAO\env\Scripts\python.exe
```

### Packages Python requis
```
pandas>=2.1.0
numpy>=1.26.0
scikit-learn>=1.3.2
```

---

## 🐛 Debugging

### Voir les logs
- **Frontend**: Console du navigateur (F12)
- **Backend**: Terminal Next.js
- **Python**: Sortie stderr capturée

### Messages d'erreur
- Frontend affiche alerts en rouge
- Chaque étape validation des données
- Timeouts configurés (60s preprocess, 120s train, 30s predict)

---

## 📈 Extensibilité

Pour ajouter de nouveaux modèles, modifier `pipeline.py`:

```python
# Dans la classe MLPipeline.train()
if task_type == 'xgboost':
    model = XGBClassifier(...)  # Nouveau modèle
```

---

## 📁 Fichiers créés

### Frontend (React)
- ✅ `apps/web/app/home/pdr/page.tsx`
- ✅ `apps/web/app/home/pdr/components/upload-section.tsx`
- ✅ `apps/web/app/home/pdr/components/preprocess-section.tsx`
- ✅ `apps/web/app/home/pdr/components/training-section.tsx`
- ✅ `apps/web/app/home/pdr/components/prediction-section.tsx`

### Backend (API Routes)
- ✅ `apps/web/app/api/home/pdr/upload_dataset/route.ts`
- ✅ `apps/web/app/api/home/pdr/preprocess/route.ts`
- ✅ `apps/web/app/api/home/pdr/train_model/route.ts`
- ✅ `apps/web/app/api/home/pdr/predict/route.ts`

### Python ML
- ✅ `apps/web/public/ml/pipeline.py`

---

## ✅ Checklist

- ✅ Frontend complet (4 sections)
- ✅ Backend complet (4 endpoints)
- ✅ Pipeline ML Python
- ✅ Détection automatique des types
- ✅ Prétraitement automatique
- ✅ Entraînement du modèle
- ✅ Prédictions
- ✅ Gestion des erreurs
- ✅ Styling Tailwind + Makerkit
- ✅ Responsive design

---

**Status**: 🟢 **PRODUCTION READY**

Accédez via: `http://localhost:3000/home/pdr`
