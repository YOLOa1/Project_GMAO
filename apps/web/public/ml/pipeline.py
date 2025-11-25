#!/usr/bin/env python3
"""
ML Pipeline - Simple, Direct, No Bullshit
"""

import json
import sys
import io
import uuid
import os
import pickle
from typing import Dict, Any, Tuple, List

import warnings
warnings.filterwarnings('ignore')

# Force UTF-8
sys.stdin = io.TextIOWrapper(sys.stdin.buffer, encoding='utf-8')
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, f1_score, roc_auc_score, mean_squared_error, mean_absolute_error, r2_score


# Model storage directory
MODELS_DIR = os.path.join(os.path.dirname(__file__), '.models')
os.makedirs(MODELS_DIR, exist_ok=True)


class Pipeline:
    def __init__(self):
        self.models = {}
        self.encoders = {}
        self.scalers = {}
    
    def save_model(self, model_id: str, model_data: Dict[str, Any]):
        """Save model to disk"""
        filepath = os.path.join(MODELS_DIR, f'{model_id}.pkl')
        with open(filepath, 'wb') as f:
            pickle.dump(model_data, f)
        print(f"[SAVE] Model {model_id} saved to {filepath}", file=sys.stderr)
    
    def load_model(self, model_id: str) -> Dict[str, Any]:
        """Load model from disk"""
        filepath = os.path.join(MODELS_DIR, f'{model_id}.pkl')
        if not os.path.exists(filepath):
            return None
        
        try:
            with open(filepath, 'rb') as f:
                model_data = pickle.load(f)
            print(f"[LOAD] Model {model_id} loaded from {filepath}", file=sys.stderr)
            return model_data
        except Exception as e:
            print(f"[LOAD] Error loading {model_id}: {e}", file=sys.stderr)
            return None

    def preprocess(self, df: pd.DataFrame, column_types: Dict[str, str]) -> pd.DataFrame:
        """Preprocess: convert types, handle NaN, encode categories"""
        df = df.copy()
        
        # Step 1: Convert numerical (string to float)
        for col in df.columns:
            if column_types.get(col) == 'numerical':
                if df[col].dtype == 'object':
                    df[col] = pd.to_numeric(df[col], errors='coerce')
                # Fill NaN with median
                if df[col].isnull().any():
                    df[col].fillna(df[col].median(), inplace=True)
        
        # Step 2: Parse datetime
        for col in df.columns:
            if column_types.get(col) == 'datetime':
                df[col] = pd.to_datetime(df[col], dayfirst=True, errors='coerce')
                # Fill NaN with forward fill
                if df[col].isnull().any():
                    df[col].fillna(method='ffill', inplace=True)
                    df[col].fillna(method='bfill', inplace=True)
        
        # Step 3: Encode categorical (LabelEncoder)
        for col in df.columns:
            if column_types.get(col) == 'categorical':
                encoder = LabelEncoder()
                df[col] = encoder.fit_transform(df[col].astype(str))
                self.encoders[col] = encoder
        
        return df

    def extract_datetime_features(self, df: pd.DataFrame, column_types: Dict[str, str]) -> pd.DataFrame:
        """Extract datetime to year, month, day, dayofweek + cyclic encoding"""
        df = df.copy()
        
        for col in df.columns:
            if column_types.get(col) == 'datetime':
                # Extract basic features
                df[f'{col}_year'] = df[col].dt.year
                df[f'{col}_month'] = df[col].dt.month
                df[f'{col}_day'] = df[col].dt.day
                df[f'{col}_dayofweek'] = df[col].dt.dayofweek
                
                # Cyclic encoding (ONLY month and dayofweek)
                month = df[col].dt.month
                dayofweek = df[col].dt.dayofweek
                df[f'{col}_month_sin'] = np.sin(2 * np.pi * month / 12)
                df[f'{col}_month_cos'] = np.cos(2 * np.pi * month / 12)
                df[f'{col}_dayofweek_sin'] = np.sin(2 * np.pi * dayofweek / 7)
                df[f'{col}_dayofweek_cos'] = np.cos(2 * np.pi * dayofweek / 7)
                
                # Drop original datetime
                df = df.drop(columns=[col])
        
        return df

    def train(self, df: pd.DataFrame, column_types: Dict[str, str], target_col: str, task_type: str, selected_features: List[str] = None) -> Dict[str, Any]:
        """Train model on selected features"""
        
        print(f"[TRAIN] Input df shape: {df.shape}", file=sys.stderr)
        print(f"[TRAIN] Selected features from frontend: {selected_features}", file=sys.stderr)
        print(f"[TRAIN] Target: {target_col}, Task: {task_type}", file=sys.stderr)
        
        # Preprocess
        df = self.preprocess(df, column_types)
        print(f"[TRAIN] After preprocess: {df.shape}, columns: {df.columns.tolist()}", file=sys.stderr)
        
        # Map datetime columns to their extracted features BEFORE extraction
        datetime_to_extracted = {}
        for col in df.columns:
            if column_types.get(col) == 'datetime':
                datetime_to_extracted[col] = [
                    f'{col}_year', f'{col}_month', f'{col}_day', f'{col}_dayofweek',
                    f'{col}_month_sin', f'{col}_month_cos',
                    f'{col}_dayofweek_sin', f'{col}_dayofweek_cos'
                ]
        
        print(f"[TRAIN] Datetime mapping: {datetime_to_extracted}", file=sys.stderr)
        
        # Extract datetime features
        df = self.extract_datetime_features(df, column_types)
        print(f"[TRAIN] After datetime extraction: {df.shape}", file=sys.stderr)
        print(f"[TRAIN] Available columns after extraction: {df.columns.tolist()}", file=sys.stderr)
        
        # Validate target
        if target_col not in df.columns:
            raise ValueError(f'Target "{target_col}" not found in {df.columns.tolist()}')
        
        # ✅ BUILD ACTUAL FEATURES - EXPAND DATETIME NAMES
        actual_features = []
        
        if selected_features:
            print(f"[TRAIN] Expanding {len(selected_features)} selected features...", file=sys.stderr)
            
            for feature in selected_features:
                print(f"[TRAIN]   Processing: {feature}", file=sys.stderr)
                
                # If this is a datetime column name, expand it
                if feature in datetime_to_extracted:
                    extracted = datetime_to_extracted[feature]
                    print(f"[TRAIN]     → Datetime! Expanding to: {extracted}", file=sys.stderr)
                    actual_features.extend(extracted)
                
                # If already in df.columns and not target
                elif feature in df.columns and feature != target_col:
                    print(f"[TRAIN]     → Regular feature, adding", file=sys.stderr)
                    actual_features.append(feature)
                
                else:
                    print(f"[TRAIN]     → NOT FOUND or is target", file=sys.stderr)
            
            # Remove duplicates but preserve order
            actual_features = list(dict.fromkeys(actual_features))
            print(f"[TRAIN] Final features (deduplicated): {actual_features}", file=sys.stderr)
        
        else:
            # Use all columns except target
            actual_features = [col for col in df.columns if col != target_col]
            print(f"[TRAIN] No selection, using all: {actual_features}", file=sys.stderr)
        
        # Verify features exist
        missing = [f for f in actual_features if f not in df.columns]
        if missing:
            raise ValueError(f'Missing features: {missing}. Available: {df.columns.tolist()}')
        
        if not actual_features:
            raise ValueError('No valid features selected')
        
        print(f"[TRAIN] Using {len(actual_features)} features for training", file=sys.stderr)
        
        # Get X and y
        X = df[actual_features].copy()
        y = df[target_col].copy()
        
        print(f"[TRAIN] X shape: {X.shape}, y shape: {y.shape}", file=sys.stderr)
        print(f"[TRAIN] X dtypes: {X.dtypes.to_dict()}", file=sys.stderr)
        print(f"[TRAIN] y dtype: {y.dtype}, unique values: {len(y.unique())}", file=sys.stderr)
        
        # Handle NaN
        print(f"[TRAIN] NaN in X: {X.isnull().sum().sum()}, in y: {y.isnull().sum()}", file=sys.stderr)
        X = X.fillna(X.mean(numeric_only=True))
        
        valid_idx = y.notna()
        X = X[valid_idx]
        y = y[valid_idx]
        print(f"[TRAIN] After NaN removal: X shape {X.shape}, y shape {y.shape}", file=sys.stderr)
        
        if len(X) == 0:
            raise ValueError('No valid data after NaN removal')
        
        # Ensure y is numeric for regression
        if task_type == 'regression':
            y = pd.to_numeric(y, errors='coerce')
            valid_idx = y.notna()
            X = X[valid_idx]
            y = y[valid_idx]
            print(f"[TRAIN] After numeric conversion: {len(y)} samples", file=sys.stderr)
        
        # Scale
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)
        
        # Split (handle small datasets)
        if len(X) < 20:
            test_size = 0.3  # For very small datasets, use 30% test
        else:
            test_size = 0.2  # For larger datasets, use 20% test
        
        print(f"[TRAIN] Split with test_size={test_size:.2%} ({int(len(X) * test_size)} samples)", file=sys.stderr)
        
        X_train, X_test, y_train, y_test = train_test_split(
            X_scaled, y, test_size=test_size, random_state=42, stratify=None
        )
        
        print(f"[TRAIN] Train: {X_train.shape}, Test: {X_test.shape}", file=sys.stderr)
        
        # Train
        if task_type == 'classification':
            model = RandomForestClassifier(
                n_estimators=100, 
                random_state=42, 
                n_jobs=-1,
                min_samples_split=2,
                min_samples_leaf=1
            )
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            y_proba = model.predict_proba(X_test)
            
            metrics = {
                'accuracy': float(accuracy_score(y_test, y_pred)),
                'f1': float(f1_score(y_test, y_pred, average='weighted', zero_division=0))
            }
            if len(np.unique(y)) == 2:
                try:
                    metrics['roc_auc'] = float(roc_auc_score(y_test, y_proba[:, 1]))
                except:
                    pass
            
            print(f"[TRAIN] Classification metrics: {metrics}", file=sys.stderr)
        
        else:  # regression
            model = RandomForestRegressor(
                n_estimators=100,
                random_state=42,
                n_jobs=-1,
                min_samples_split=2,
                min_samples_leaf=1
            )
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            
            rmse = float(np.sqrt(mean_squared_error(y_test, y_pred)))
            mae = float(mean_absolute_error(y_test, y_pred))
            r2 = float(r2_score(y_test, y_pred))
            
            # Debug logging for R2
            print(f"[TRAIN] y_test shape: {y_test.shape}, y_pred shape: {y_pred.shape}", file=sys.stderr)
            print(f"[TRAIN] y_test mean: {y_test.mean():.4f}, std: {y_test.std():.4f}", file=sys.stderr)
            print(f"[TRAIN] y_pred mean: {y_pred.mean():.4f}, std: {y_pred.std():.4f}", file=sys.stderr)
            print(f"[TRAIN] y_test samples (first 5): {y_test.values[:5]}", file=sys.stderr)
            print(f"[TRAIN] y_pred samples (first 5): {y_pred[:5]}", file=sys.stderr)
            
            # Handle NaN in metrics
            if np.isnan(rmse):
                rmse = 0.0
            if np.isnan(mae):
                mae = 0.0
            if np.isnan(r2):
                r2 = 0.0
            
            metrics = {
                'rmse': rmse,
                'mae': mae,
                'r2': r2
            }
            
            print(f"[TRAIN] Regression metrics: RMSE={rmse:.4f}, MAE={mae:.4f}, R²={r2:.4f}", file=sys.stderr)
        
        # Save
        model_id = str(uuid.uuid4())
        model_data = {
            'model': model,
            'scaler': scaler,
            'encoders': self.encoders.copy(),
            'features': list(X.columns),
            'target': target_col,
            'task_type': task_type,
            'column_types': column_types,
            'datetime_mapping': datetime_to_extracted
        }
        self.models[model_id] = model_data
        self.save_model(model_id, model_data)  # ← SAVE TO DISK
        
        print(f"[TRAIN] Model {model_id} saved with features: {list(X.columns)}", file=sys.stderr)
        
        return {
            'model_id': model_id,
            'metrics': metrics,
            'features': list(X.columns),
            'task_type': task_type
        }

    def predict(self, model_id: str, inputs: Dict[str, Any]) -> Dict[str, Any]:
        """Predict"""
        print(f"[PREDICT] Loading model {model_id}", file=sys.stderr)
        
        # Try to load from disk if not in memory
        if model_id not in self.models:
            m = self.load_model(model_id)
            if m is None:
                raise ValueError(f'Model {model_id} not found')
            self.models[model_id] = m
        else:
            m = self.models[model_id]
        
        model = m['model']
        scaler = m['scaler']
        features = m['features']
        column_types = m['column_types']
        
        print(f"[PREDICT] Model loaded, expecting features: {features}", file=sys.stderr)
        
        # Convert inputs
        processed = inputs.copy()
        
        # Handle datetime - ONLY for columns that exist in inputs
        for col in column_types.keys():
            if column_types[col] == 'datetime' and col in processed:
                try:
                    dt = pd.to_datetime(processed[col], dayfirst=True)
                    processed[f'{col}_year'] = int(dt.year)
                    processed[f'{col}_month'] = int(dt.month)
                    processed[f'{col}_day'] = int(dt.day)
                    processed[f'{col}_dayofweek'] = int(dt.dayofweek)
                    
                    month = dt.month
                    dayofweek = dt.dayofweek
                    processed[f'{col}_month_sin'] = float(np.sin(2 * np.pi * month / 12))
                    processed[f'{col}_month_cos'] = float(np.cos(2 * np.pi * month / 12))
                    processed[f'{col}_dayofweek_sin'] = float(np.sin(2 * np.pi * dayofweek / 7))
                    processed[f'{col}_dayofweek_cos'] = float(np.cos(2 * np.pi * dayofweek / 7))
                    
                    # Remove original datetime
                    if col in processed:
                        del processed[col]
                except Exception as e:
                    print(f"[PREDICT] Datetime conversion error: {e}", file=sys.stderr)
                    pass
        
        print(f"[PREDICT] Processed input keys: {list(processed.keys())}", file=sys.stderr)
        
        # Build vector - only use features that exist in processed
        X_values = []
        for f in features:
            if f not in processed:
                raise ValueError(f'Missing feature: {f}. Available: {list(processed.keys())}')
            X_values.append(float(processed[f]))
        
        X = np.array([X_values])
        X_scaled = scaler.transform(X)
        
        # Predict
        pred = model.predict(X_scaled)[0]
        
        result = {'prediction': float(pred)}
        if m['task_type'] == 'classification' and hasattr(model, 'predict_proba'):
            proba = model.predict_proba(X_scaled)[0]
            result['probabilities'] = [float(p) for p in proba]
            result['classes'] = [str(c) for c in model.classes_]
        
        print(f"[PREDICT] Result: {result}", file=sys.stderr)
        return result




pipeline = Pipeline()


def process_request(action: str, data: Dict[str, Any]) -> Dict[str, Any]:
    """Process requests"""
    try:
        if action == 'preprocess':
            # ✅ IMPORTANT: Use 'full_data' if available (backend), else 'preview' (frontend preview)
            if 'full_data' in data and data['full_data']:
                print(f"[PREPROCESS] Using full_data with {len(data['full_data'])} rows", file=sys.stderr)
                df = pd.DataFrame(data['full_data'])
            elif 'preview' in data and data['preview']:
                print(f"[PREPROCESS] Using preview with {len(data['preview'])} rows", file=sys.stderr)
                df = pd.DataFrame(data['preview'])
            else:
                raise ValueError('No data provided: need either full_data or preview')
            
            column_types = data['column_types']
            
            # Store original row count
            original_rows = len(df)
            print(f"[PREPROCESS] Original rows: {original_rows}", file=sys.stderr)
            
            # Preprocess
            df = pipeline.preprocess(df, column_types)
            print(f"[PREPROCESS] After preprocess: {len(df)} rows", file=sys.stderr)
            
            # Map datetime columns BEFORE extraction
            datetime_mapping = {}
            for col in df.columns:
                if column_types.get(col) == 'datetime':
                    datetime_mapping[col] = [
                        f'{col}_year', f'{col}_month', f'{col}_day', f'{col}_dayofweek',
                        f'{col}_month_sin', f'{col}_month_cos',
                        f'{col}_dayofweek_sin', f'{col}_dayofweek_cos'
                    ]
            
            # Extract datetime features
            df = pipeline.extract_datetime_features(df, column_types)
            print(f"[PREPROCESS] After extraction: {len(df)} rows", file=sys.stderr)
            
            # Calculate stats
            duplicates_removed = original_rows - len(df)
            
            return {
                'success': True,
                'preview': df.head(5).to_dict('records'),
                'full_data': df.to_dict('records'),  # ← ✅ RETURN FULL DATASET!
                'columns': df.columns.tolist(),
                'dtypes': {str(k): str(v) for k, v in df.dtypes.items()},
                'datetime_mapping': datetime_mapping,
                'stats': {
                    'duplicates_removed': duplicates_removed,
                    'rows_after': len(df),
                    'columns_after': len(df.columns),
                    'missing_values_filled': 0  # Can be calculated if needed
                }
            }
        
        elif action == 'train':
            df = pd.DataFrame(data['preprocessed_data'])
            column_types = data['column_types']
            target_col = data['target_column']
            task_type = data['task_type']
            selected_features = data.get('selected_features')
            
            # Make sure target_col is not a datetime (shouldn't be selected as target)
            if column_types.get(target_col) == 'datetime':
                raise ValueError(f'Target column cannot be datetime: {target_col}')
            
            result = pipeline.train(df, column_types, target_col, task_type, selected_features)
            return {'success': True, **result}
        
        elif action == 'predict':
            result = pipeline.predict(data['model_id'], data['inputs'])
            return {'success': True, **result}
        
        else:
            return {'success': False, 'error': f'Unknown action: {action}'}
    
    except Exception as e:
        return {'success': False, 'error': str(e)}


if __name__ == '__main__':
    try:
        request_data = json.loads(sys.stdin.read())
        action = request_data.get('action')
        data = request_data.get('data', {})
        response = process_request(action, data)
        print(json.dumps(response, ensure_ascii=False))
    except Exception as e:
        print(json.dumps({'success': False, 'error': str(e)}, ensure_ascii=False))
        sys.exit(1)

