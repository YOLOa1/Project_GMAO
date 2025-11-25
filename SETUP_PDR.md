# PDR Module - Setup & Installation Guide

## Quick Start

### 1. Install Python Dependencies

```bash
cd apps/web/public/ml
pip install -r requirements.txt
```

**Required packages:**
- numpy==1.24.3
- pandas==2.0.3
- scikit-learn==1.3.0
- matplotlib==3.7.2

### 2. Configure Python Path (Optional)

If Python is not in your system PATH, create/update `.env.local` in `apps/web/`:

```env
PYTHON_PATH=/usr/bin/python3
# or on Windows:
# PYTHON_PATH=C:\Python311\python.exe
```

### 3. Start Development Server

```bash
cd apps/web
pnpm dev
```

### 4. Access PDR

Navigate to: `http://localhost:3000/home/pdr`

## Features Overview

### Upload Data
- Drag & drop CSV or Excel files
- Automatic data type detection
- Data preview (first 20 rows)

### Configure ML Task
- **Select Target Column**: Choose what you want to predict
- **Select Features**: Choose predictor variables
- **Data Cleaning**: Optional preprocessing
- **Train Model**: Start ML training

### View Results
- Model performance metrics
- Feature importance chart
- Predicted vs actual plot
- Model serialization for predictions

### Make Predictions
- Auto-generated input form
- Real-time predictions
- Class probabilities (for classification)

## API Architecture

### File Upload Flow
1. User uploads CSV/Excel → Frontend
2. `/api/pdr/parse` → Analyze and preview
3. Response includes data analysis & raw data

### Training Flow
1. User configures ML task → Frontend
2. `/api/pdr/train` → Python subprocess
3. `train.py` processes & trains model
4. Response includes model, metrics, charts

### Prediction Flow
1. User fills prediction form → Frontend
2. `/api/pdr/predict` → Python subprocess
3. `predict.py` deserializes & predicts
4. Response includes prediction & probabilities

## File Structure

```
apps/web/
├── app/
│   ├── (dashboard)/pdr/
│   │   ├── page.tsx                    # Main page
│   │   ├── README.md                   # Detailed docs
│   │   └── components/
│   │       ├── data-upload.tsx         # Upload handler
│   │       ├── data-preview.tsx        # Data viewer
│   │       ├── data-configuration.tsx  # Column selection
│   │       ├── cleaning-options.tsx    # Data cleaning UI
│   │       ├── training-results.tsx    # Results display
│   │       └── prediction-form.tsx     # Prediction interface
│   └── api/pdr/
│       ├── parse/route.ts             # File parsing endpoint
│       ├── train/route.ts             # Training endpoint
│       └── predict/route.ts           # Prediction endpoint
├── lib/ml/
│   └── data-utils.ts                  # Data processing utils
└── public/ml/
    ├── train.py                       # ML training script
    ├── predict.py                     # Prediction script
    ├── requirements.txt               # Python dependencies
    └── README.md                      # ML script docs
```

## Data Format

### Input CSV Format
```csv
feature1,feature2,target
1.5,2.3,10
2.1,3.4,15
3.2,4.5,20
```

### Input Excel Format
- Standard Excel (.xlsx) or (.xls)
- First row contains headers
- Mixed data types supported

## Supported Data Types

- **Numerical**: Integer, Float, Decimals
- **Categorical**: Text, Strings, Categories
- **Boolean**: true/false values
- **Datetime**: Date strings (auto-converted)

## Task Type Auto-Detection

### Classification (if target column):
- Has < 10 unique values
- Contains text/categorical values
- Binary or multi-class problems

### Regression (if target column):
- Has > 10 unique values
- Continuous numerical values

## Model Selection

Current implementation uses **RandomForest**:
- Robust to outliers
- Works with mixed data types
- Provides feature importance
- Good general-purpose model

Future versions will support:
- Gradient Boosting
- Neural Networks
- Ensemble methods

## Performance Metrics

### Regression (Numerical Target)
- **MAE** (Mean Absolute Error): Average prediction difference
- **RMSE** (Root Mean Squared Error): Penalizes large errors
- **R²** (Coefficient of Determination): Explained variance (0-1)

### Classification (Categorical Target)
- **Accuracy**: Correct predictions / total predictions
- **F1 Score**: Balance between precision and recall

## Data Cleaning Options

| Option | Effect |
|--------|--------|
| Remove Duplicates | Removes exact duplicate rows |
| Replace Missing (Numerical) | Fills with median value |
| Replace Missing (Categorical) | Fills with most frequent value |
| Convert Dates | Auto-detects and converts date strings |
| One-Hot Encode | Converts categories to binary features |
| Normalize Features | Scales numerical features (0-1) |

## Troubleshooting

### Python Not Found
```bash
# Solution 1: Add Python to PATH
export PATH="/usr/bin:$PATH"

# Solution 2: Set PYTHON_PATH env var
export PYTHON_PATH=/usr/bin/python3

# Solution 3: Verify Python installation
which python3
python3 --version
```

### Import Errors in Python Scripts
```bash
# Reinstall dependencies
pip install --upgrade -r requirements.txt

# Verify installation
python3 -c "import sklearn; import pandas; print('OK')"
```

### Out of Memory
- Reduce dataset size (sample rows)
- Increase available memory
- Use fewer features
- Restart application

### Timeout Errors
- Increase timeout in API routes (train/route.ts: timeout parameter)
- Use simpler models
- Reduce dataset size
- Optimize Python scripts

### File Upload Issues
- Ensure CSV is UTF-8 encoded
- No merged cells in Excel
- Column headers are unique
- No special characters in headers

## Development Tips

### Testing with Sample Data
Create `sample.csv`:
```csv
age,income,purchased
25,30000,No
35,50000,Yes
45,70000,Yes
28,35000,No
```

### Debugging Python Scripts
Add debug output in train.py:
```python
import sys
print("DEBUG: Starting training", file=sys.stderr)
```

Check terminal output for debug messages.

### Local Testing
```bash
# Test Python script directly
python3 public/ml/train.py < input.json > output.json

# Test API endpoint
curl -X POST http://localhost:3000/api/pdr/train \
  -H "Content-Type: application/json" \
  -d @payload.json
```

## Performance Optimization

### For Large Datasets
1. Sample data: Use first 10,000 rows
2. Feature selection: Remove correlated features
3. Simpler models: Use fewer trees in RandomForest
4. Parallel processing: Already enabled (n_jobs=-1)

### For Slow Predictions
1. Cache model results
2. Pre-process features offline
3. Use simpler feature scaling

## Security Considerations

- User data not persisted (only in memory)
- Model serialization uses pickle (Python-only)
- No data sent to external services
- All processing local to server

## Future Enhancements

- [ ] Support for more algorithms
- [ ] Hyperparameter tuning UI
- [ ] Model persistence/export
- [ ] Batch predictions
- [ ] Time series support
- [ ] Automated feature engineering
- [ ] Model comparison
- [ ] Cross-validation

## Support & Documentation

- See `/app/(dashboard)/pdr/README.md` for detailed feature docs
- Check API routes for endpoint specifications
- Review Python scripts for ML implementation details
