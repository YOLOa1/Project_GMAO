#!/usr/bin/env python3
"""
Clean Data Preprocessing Pipeline
- NO double encoding
- NO double normalization
- NO manual preprocessing + pipeline at same time
"""

import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, LabelEncoder, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from typing import Tuple, Dict


class DataPreprocessor:
    """Cohesive preprocessing pipeline"""
    
    def __init__(self):
        self.pipeline = None
        self.label_encoders = {}  # For categorical features
        self.datetime_columns = {}  # For datetime tracking
        self.feature_names_out = []  # Track final feature names
    
    def identify_column_types(self, df: pd.DataFrame, column_types: Dict[str, str]) -> Tuple[list, list, list]:
        """
        Identify and return: numerical, categorical, datetime columns
        """
        numerical = []
        categorical = []
        datetime = []
        
        for col in df.columns:
            dtype = column_types.get(col, 'categorical')
            if dtype == 'numerical':
                numerical.append(col)
            elif dtype == 'datetime':
                datetime.append(col)
            else:
                categorical.append(col)
        
        return numerical, categorical, datetime
    
    def handle_missing_values(self, df: pd.DataFrame, numerical_cols: list, categorical_cols: list) -> pd.DataFrame:
        """
        Fill missing values:
        - Numerical: median
        - Categorical: mode
        """
        df = df.copy()
        
        # Fill numerical with median
        for col in numerical_cols:
            if col in df.columns and df[col].isnull().sum() > 0:
                df[col].fillna(df[col].median(), inplace=True)
        
        # Fill categorical with mode
        for col in categorical_cols:
            if col in df.columns and df[col].isnull().sum() > 0:
                mode_val = df[col].mode()
                if len(mode_val) > 0:
                    df[col].fillna(mode_val[0], inplace=True)
        
        return df
    
    def handle_datetime_features(self, df: pd.DataFrame, datetime_cols: list) -> Tuple[pd.DataFrame, Dict]:
        """
        Convert datetime to cyclic features (NO manual extraction here)
        This will be done in the pipeline transformer
        """
        df = df.copy()
        datetime_mapping = {}
        
        for col in datetime_cols:
            if col in df.columns:
                # Ensure datetime format
                df[col] = pd.to_datetime(df[col], dayfirst=True, errors='coerce')
                
                # Store mapping for frontend - ONLY requested features
                datetime_mapping[col] = [
                    f'{col}_year', f'{col}_month', f'{col}_day', f'{col}_dayofweek',
                    f'{col}_month_sin', f'{col}_month_cos',
                    f'{col}_dayofweek_sin', f'{col}_dayofweek_cos'
                ]
        
        return df, datetime_mapping
    
    def create_pipeline(self, numerical_cols: list, categorical_cols: list, datetime_cols: list):
        """
        CREATE SINGLE PIPELINE - no manual preprocessing before this
        """
        transformers = []
        
        # DATETIME → Cyclic encoding
        if datetime_cols:
            datetime_transformer = Pipeline(steps=[
                ('cyclic_encoder', DatetimeCyclicEncoder())
            ])
            transformers.append(('datetime', datetime_transformer, datetime_cols))
        
        # NUMERICAL → Standardization only
        if numerical_cols:
            numerical_transformer = Pipeline(steps=[
                ('scaler', StandardScaler())
            ])
            transformers.append(('numerical', numerical_transformer, numerical_cols))
        
        # CATEGORICAL → One-Hot Encoding only
        if categorical_cols:
            categorical_transformer = Pipeline(steps=[
                ('onehot', OneHotEncoder(drop='first', sparse_output=False, handle_unknown='ignore'))
            ])
            transformers.append(('categorical', categorical_transformer, categorical_cols))
        
        # MAIN PIPELINE
        self.pipeline = ColumnTransformer(
            transformers=transformers,
            remainder='drop'
        )
    
    def fit_transform(self, df: pd.DataFrame, column_types: Dict[str, str]) -> Tuple[np.ndarray, list]:
        """
        SINGLE entry point: handles everything
        """
        df = df.copy()
        
        # 1. Identify types
        numerical_cols, categorical_cols, datetime_cols = self.identify_column_types(df, column_types)
        
        # 2. Handle missing values (before pipeline)
        df = self.handle_missing_values(df, numerical_cols, categorical_cols)
        
        # 3. Prepare datetime columns (ensure datetime format, no extraction yet)
        df, self.datetime_columns = self.handle_datetime_features(df, datetime_cols)
        
        # 4. Create and fit pipeline
        self.create_pipeline(numerical_cols, categorical_cols, datetime_cols)
        
        # 5. Transform data
        X_transformed = self.pipeline.fit_transform(df)
        
        # 6. Get final feature names
        self.feature_names_out = self.pipeline.get_feature_names_out()
        
        return X_transformed, self.feature_names_out.tolist()
    
    def transform(self, df: pd.DataFrame) -> np.ndarray:
        """Apply fitted pipeline to new data"""
        df = df.copy()
        return self.pipeline.transform(df)


class DatetimeCyclicEncoder:
    """
    Custom transformer for datetime cyclic encoding
    """
    def fit(self, X, y=None):
        return self
    
    def transform(self, X):
        X = X.copy()
        
        for col in X.columns:
            # Ensure datetime
            X[col] = pd.to_datetime(X[col], dayfirst=True, errors='coerce')
            
            # Extract components
            month = X[col].dt.month
            day = X[col].dt.day
            dayofweek = X[col].dt.dayofweek
            
            # Cyclic encoding
            month_sin = np.sin(2 * np.pi * month / 12)
            month_cos = np.cos(2 * np.pi * month / 12)
            dow_sin = np.sin(2 * np.pi * dayofweek / 7)
            dow_cos = np.cos(2 * np.pi * dayofweek / 7)
            day_sin = np.sin(2 * np.pi * day / 31)
            day_cos = np.cos(2 * np.pi * day / 31)
            
            # Create output with all features
            X[f'{col}_year'] = X[col].dt.year
            X[f'{col}_month'] = month
            X[f'{col}_day'] = day
            X[f'{col}_dayofweek'] = dayofweek
            X[f'{col}_month_sin'] = month_sin
            X[f'{col}_month_cos'] = month_cos
            X[f'{col}_dayofweek_sin'] = dow_sin
            X[f'{col}_dayofweek_cos'] = dow_cos
            X[f'{col}_day_sin'] = day_sin
            X[f'{col}_day_cos'] = day_cos
        
        # Return only the new features (drop original datetime)
        new_cols = []
        for col in X.columns:
            if not pd.api.types.is_datetime64_any_dtype(X[col]):
                new_cols.append(col)
        
        return X[new_cols].values
    
    def get_feature_names_out(self, input_features=None):
        output_features = []
        for col in input_features:
            # Only the requested features
            for suffix in ['_year', '_month', '_day', '_dayofweek', 
                          '_month_sin', '_month_cos', '_dayofweek_sin', '_dayofweek_cos']:
                output_features.append(f'{col}{suffix}')
        return np.array(output_features)


# USAGE EXAMPLE
if __name__ == '__main__':
    import sys
    import json
    
    # Read input
    request = json.loads(sys.stdin.read())
    action = request.get('action')
    data = request.get('data', {})
    
    if action == 'preprocess':
        df = pd.DataFrame(data['preview'])
        column_types = data['column_types']
        
        # Single preprocessor instance
        preprocessor = DataPreprocessor()
        X_transformed, feature_names = preprocessor.fit_transform(df, column_types)
        
        # Convert to records for response
        transformed_df = pd.DataFrame(X_transformed, columns=feature_names)
        
        print(json.dumps({
            'success': True,
            'preview': transformed_df.head(5).to_dict('records'),
            'feature_names': feature_names,
            'datetime_mapping': preprocessor.datetime_columns,
        }, ensure_ascii=False))
    else:
        print(json.dumps({'success': False, 'error': 'Unknown action'}))
