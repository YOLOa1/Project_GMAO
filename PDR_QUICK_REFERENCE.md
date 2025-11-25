# PDR Module - Quick Reference Guide

## 🚀 Quick Start

### 1. Install Dependencies
```bash
pip install -r apps/web/public/ml/requirements.txt
```

### 2. Start Development Server
```bash
pnpm dev
```

### 3. Access PDR
```
http://localhost:3000/home/pdr
```

## 📋 Module Structure

```
PDR (Predictive Data Recognition)
├── Upload Data (CSV/Excel)
├── Configure ML Task
│   ├── Select Target Column
│   ├── Select Features
│   └── Choose Data Cleaning Options
├── Train Model
│   └── View Results & Charts
└── Make Predictions
    └── Auto-Generated Form
```

## 🎯 Key Features

| Feature | Status | Notes |
|---------|--------|-------|
| File Upload | ✅ | CSV & Excel support |
| Data Preview | ✅ | First 20 rows |
| Auto Type Detection | ✅ | Numerical/Categorical |
| Data Cleaning | ✅ | 6 cleaning options |
| Model Training | ✅ | RandomForest algorithm |
| Metrics Display | ✅ | Regression & Classification |
| Charts | ✅ | Predictions vs Actual, Feature Importance |
| Predictions | ✅ | Real-time with probabilities |

## 📁 File Locations

### Frontend Components
```
apps/web/app/(dashboard)/pdr/
├── page.tsx                           ← Main page
└── components/
    ├── data-upload.tsx                ← File upload
    ├── data-preview.tsx               ← Data viewer
    ├── data-configuration.tsx         ← Column selection
    ├── cleaning-options.tsx           ← Cleaning config
    ├── training-results.tsx           ← Results display
    └── prediction-form.tsx            ← Predictions
```

### Backend API Routes
```
apps/web/app/api/pdr/
├── parse/route.ts                     ← File parsing
├── train/route.ts                     ← Model training
└── predict/route.ts                   ← Predictions
```

### Python ML Scripts
```
apps/web/public/ml/
├── train.py                           ← Training script
├── predict.py                         ← Prediction script
└── requirements.txt                   ← Dependencies
```

### Utilities
```
apps/web/lib/ml/
└── data-utils.ts                      ← Data processing
```

## 🔧 Configuration

### Environment Variables (Optional)
```env
PYTHON_PATH=python3
```

### Data Cleaning Options
- Remove duplicates
- Fill missing numerical (median)
- Fill missing categorical (mode)
- Convert dates to datetime
- One-hot encode categories
- Normalize numerical features

## 📊 Supported ML Tasks

### Regression (Continuous Values)
```
Metrics: MAE, RMSE, R²
Example: Predict house prices, temperatures
```

### Classification (Categories)
```
Metrics: Accuracy, F1-Score
Example: Predict Yes/No, categories, classes
```

## 🎨 UI Components Used

| Component | Source | Used In |
|-----------|--------|---------|
| Tabs | @kit/ui/tabs | Main page layout |
| Upload Input | HTML5 | Data upload |
| Table | HTML | Data preview |
| Checkbox | HTML | Cleaning options |
| Select | HTML | Column selection |
| Button | HTML | Action buttons |
| Icons | lucide-react | UI elements |

## 🔌 API Endpoints

### POST /api/pdr/parse
Parse CSV/Excel files
```json
Request: FormData with file
Response: { analysis, rawData }
```

### POST /api/pdr/train
Train ML model
```json
Request: { data, columns, target_column, feature_columns, cleaning_options }
Response: { model_name, metrics, charts, model_serialized, ... }
```

### POST /api/pdr/predict
Make predictions
```json
Request: { model_serialized, feature_values, ... }
Response: { prediction, prediction_probability }
```

## 🧪 Testing

### Sample Data
File: `sample_data.csv`
- Format: Employee data
- Target: purchased (classification)
- Features: age, income, years_employed, department

### Testing Steps
1. Upload sample_data.csv
2. Select "purchased" as target
3. Select numeric features
4. Train model
5. Make predictions

## 📈 Performance Tips

| Task | Optimization |
|------|--------------|
| Large datasets | Sample data, reduce features |
| Slow training | Use fewer features, reduce dataset |
| Memory issues | Chunk processing, increase buffer |
| Timeout errors | Increase timeout in API routes |

## ❌ Troubleshooting

### Python Not Found
```bash
# Check Python installation
python3 --version

# Set Python path
export PYTHON_PATH=/usr/bin/python3
```

### Import Errors
```bash
# Reinstall dependencies
pip install --upgrade -r apps/web/public/ml/requirements.txt
```

### File Upload Issues
- Ensure UTF-8 encoding
- No merged cells in Excel
- Unique column headers
- No special characters

### Training Errors
- Check data has no missing values in target
- Ensure at least 2 unique values in target
- Verify feature columns are correct
- Check Python dependencies installed

## 🎓 Data Format

### CSV Format
```csv
feature1,feature2,target
1.5,2.3,10
2.1,3.4,15
```

### Excel Format
- Headers in first row
- Data starts from row 2
- Supports multiple data types

## 📚 Documentation

| Document | Location | Purpose |
|----------|----------|---------|
| Setup Guide | SETUP_PDR.md | Installation & setup |
| Feature Docs | /app/(dashboard)/pdr/README.md | Detailed features |
| Implementation | PDR_IMPLEMENTATION_SUMMARY.md | Architecture & details |

## 🔐 Security Notes

- All data processed locally
- No external API calls
- Models not persisted
- Input validation on all endpoints
- Process spawning with limits

## 💡 Example Workflow

1. **Upload**: Click upload or drag CSV file
2. **Preview**: Review data in table
3. **Configure**: 
   - Select target column (what to predict)
   - Select features (what to use for prediction)
4. **Clean**: Choose cleaning options
5. **Train**: Click "Train Model"
6. **Review**: Check metrics and charts
7. **Predict**: Fill form and get predictions

## 🚀 Quick Commands

```bash
# Install Python dependencies
pip install -r apps/web/public/ml/requirements.txt

# Start development server
pnpm dev

# Test Python scripts directly
python3 public/ml/train.py < input.json > output.json

# Check Python availability
which python3
python3 --version
```

## 📞 Support

- Check SETUP_PDR.md for setup issues
- See /app/(dashboard)/pdr/README.md for feature details
- Review API routes for endpoint specs
- Check Python scripts for ML implementation

---

**Version**: 1.0
**Status**: Production Ready
**Last Updated**: November 23, 2025
