# 🎓 Guide d'Utilisation - Système PDR

## Accès rapide

```
http://localhost:3000/home/pdr
```

---

## 📋 Exemple Complet

### Étape 1: Upload CSV
1. Aller à **Upload** tab
2. Drag & drop ou cliquer pour sélectionner `TEST_DATA_TYPES.csv`
3. Le système affiche:
   - 📊 Preview des 5 premières lignes
   - 🏷️ Types détectés pour chaque colonne
   - 📏 Dimensions (100 rows, 5 columns)

**Réponse attendue**:
```json
{
  "preview": [
    {"ID": 1, "Date": "15/01/2024", "Name": "John", "Amount": 1250.5, "IsActive": true},
    ...
  ],
  "column_types": {
    "ID": "numerical",
    "Date": "datetime",
    "Name": "categorical",
    "Amount": "numerical",
    "IsActive": "boolean"
  },
  "rows": 100,
  "columns": 5
}
```

✅ **SUCCÈS** → Passer à l'étape 2

---

### Étape 2: Prétraitement
1. Cliquer sur **Preprocess** tab
2. Vérifier les données affichées
3. Cliquer **"Clean & Preprocess Data"**
4. Attendre le traitement (~5-10 secondes)
5. Voir résultats:
   - 🧹 Doublons supprimés: X
   - 🔧 Valeurs manquantes remplies: Y
   - 📋 Preview des données nettoyées

**Réponse attendue**:
```json
{
  "preview": [
    {"ID": 1, "Date": "15/01/2024", "Name": "John", "Amount": 1250.5, "IsActive": 1},
    ...
  ],
  "stats": {
    "duplicates_removed": 5,
    "missing_values_filled": 12
  }
}
```

✅ **SUCCÈS** → Passer à l'étape 3

---

### Étape 3: Entraîner le Modèle
1. Cliquer sur **Train** tab
2. **Configuration**:
   - Sélectionner colonne cible: `Amount` (ou `IsActive` pour classification)
   - Choisir type: **Regression** (pour Amount) ou **Classification** (pour IsActive)
3. Vérifier prétraitement et statistiques affichées
4. Cliquer **"Train Model"**
5. Attendre (~15-30 secondes)
6. Voir métriques:
   - **Regression**: RMSE, MAE, R²
   - **Classification**: Accuracy, F1-score

**Réponse attendue (Classification)**:
```json
{
  "model_id": "550e8400-e29b-41d4-a716-446655440000",
  "metrics": {
    "accuracy": 0.95,
    "f1": 0.94
  },
  "features": ["ID", "Date", "Name", "Amount"],
  "target": "IsActive",
  "task_type": "classification"
}
```

**Réponse attendue (Regression)**:
```json
{
  "model_id": "550e8400-e29b-41d4-a716-446655440001",
  "metrics": {
    "rmse": 125.45,
    "mae": 98.32,
    "r2": 0.92
  },
  "features": ["ID", "Date", "Name", "IsActive"],
  "target": "Amount",
  "task_type": "regression"
}
```

✅ **SUCCÈS** → Passer à l'étape 4

---

### Étape 4: Faire une Prédiction
1. Cliquer sur **Predict** tab
2. Voir **Informations du Modèle**:
   - Model ID (8 premiers caractères)
   - Task Type: Classification ou Regression
   - Nombre de features
   - Colonne cible
3. Voir **Métriques**:
   - Accuracy/F1 (classification)
   - RMSE/MAE/R² (regression)
4. **Remplir le formulaire** auto-généré:
   - **Champs numériques**: `type="number"`
   - **Champs texte**: `type="text"`
   - Exemple:
     ```
     ID: 42
     Date: 2024-01-15
     Name: Alice
     Amount: 2500
     ```
5. Cliquer **"Get Prediction"**
6. Voir résultat:

**Classification**:
```json
{
  "prediction": "True",
  "probabilities": [0.85, 0.15],
  "classes": ["False", "True"]
}
```
Affichage: `True` avec barre de confiance 85%

**Regression**:
```json
{
  "prediction": 2400.50
}
```
Affichage: `2400.50`

✅ **SUCCÈS** → Prédiction complète!

---

## 🎯 Types Détectés

Le système reconnaît automatiquement:

### Numerical (Nombres)
- Entiers: `1`, `100`, `-50`
- Décimaux: `1.5`, `99.99`
- Formatés: `1,250.50` (US) ou `1.250,50` (EU)
- Scientifique: `1.5e-10`

### Categorical (Texte)
- Toute valeur non reconnue comme autre type
- Exemple: `John`, `Alice`, `Electronics`

### Datetime (Dates)
- ISO: `2024-01-15` ou `2024/01/15`
- DD/MM/YYYY: `15/01/2024` ou `15-01-2024`
- MM/DD/YYYY: `01/15/2024`
- Longues: `January 15, 2024`

### Boolean (Booléens)
- `true`/`false` (lowercase)
- `True`/`False` (capitalized)
- `1`/`0` (numérique)
- `Yes`/`No`

---

## 🔧 Traitement Automatique

### Dépôt des Doublons
Toutes les lignes identiques sont supprimées:
```python
duplicates_removed = rows_before - rows_after
```

### Remplissage des Valeurs Manquantes
- **Numérique** → Médiane
- **Catégoriel** → Mode (valeur la plus fréquente)

### Encodage
- Variables catégorielles → Nombres (LabelEncoder)
- Booléens → 0/1

### Normalisation
- Variables numériques → Moyenne=0, StdDev=1 (StandardScaler)

---

## 📊 Modèles ML

### Classification
- **Algorithm**: RandomForestClassifier
- **Metrics**: Accuracy, F1-score, ROC-AUC (binaire)
- **Output**: Classe prédite + probabilités

### Regression
- **Algorithm**: RandomForestRegressor
- **Metrics**: RMSE, MAE, R²
- **Output**: Valeur numérique prédite

---

## 💡 Conseils d'Utilisation

1. **Qualité des données**
   - Minimum 10 lignes recommandées
   - Types cohérents par colonne
   - Pas de colonnes vides

2. **Sélection de la target**
   - Classification: Colonne avec catégories (ex: Pass/Fail)
   - Regression: Colonne numérique à prédire (ex: Price, Hours)

3. **Performance**
   - Upload: <5 secondes
   - Preprocess: 5-10 secondes
   - Train: 15-60 secondes (selon taille données)
   - Predict: <2 secondes

4. **Erreurs courantes**
   - ❌ Colonnes avec tous NaN → Skipped
   - ❌ Colonne target trop peu variée → Peut affecter f1-score
   - ❌ Données déséquilibrées → Bias dans classification

---

## 🐛 Debugging

**Frontend (F12)**:
- Console → Logs d'erreur détaillés
- Network → Voir requêtes API
- Application → Local storage

**Backend**:
- Terminal Next.js → Logs des routes API
- Messages d'erreur → Affichés dans l'UI

**Python**:
- Erreurs stderr → Capturées et affichées
- Timeouts → Message "Python process timeout"

---

## 📈 Exemples de Datasets

### Classification: Iris Dataset
```csv
sepal_length,sepal_width,petal_length,petal_width,species
5.1,3.5,1.4,0.2,setosa
7.0,3.2,4.7,1.4,versicolor
6.3,3.3,6.0,2.5,virginica
```

### Regression: House Prices
```csv
square_feet,bedrooms,bathrooms,price
2000,3,2,450000
1500,2,1,350000
2500,4,3,550000
```

---

## ✨ Fonctionnalités Avancées

### Stockage des Modèles
- Modèles stockés **en mémoire** (Python process)
- `model_id` utilisé pour récupérer le modèle
- Exemple: `550e8400-e29b-41d4-a716-446655440000`

### Sérialisation
- Modèles + scalers + encoders
- Prêts pour export (pickle + base64) si nécessaire

### Extensibilité
Pour ajouter d'autres modèles, modifier `pipeline.py`:
```python
if model_type == 'xgboost':
    model = XGBClassifier(...)
elif model_type == 'svm':
    model = SVC(...)
```

---

## 🎉 Prêt à l'emploi!

Le système est complet et prêt à utiliser. Accédez via:

```
http://localhost:3000/home/pdr
```

Bon ML! 🚀
