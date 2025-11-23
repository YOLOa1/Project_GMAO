# CSV Dashboard - Integration Guide

## Quick Start

The CSV Dashboard has been fully integrated into your Next.js Supabase SaaS Kit. Follow these steps to start using it.

## What Was Created

### New Files

```
apps/web/
├── app/
│   ├── api/csv/
│   │   ├── list/route.ts              ✅ API endpoint to list CSV files
│   │   └── load/route.ts              ✅ API endpoint to load CSV data
│   └── home/csv-dashboard/
│       ├── page.tsx                   ✅ Main dashboard page
│       └── _components/
│           ├── data-table.tsx         ✅ Data table component
│           ├── filter-controls.tsx    ✅ Filter UI component
│           └── visualizations.tsx     ✅ Chart components
└── lib/
    └── csv-utils.ts                   ✅ CSV parsing utilities
```

### Modified Files

```
apps/web/config/
├── paths.config.ts                    ✅ Added csvDashboard path
└── navigation.config.tsx              ✅ Added navigation link
```

## Testing the Dashboard

### Step 1: Start the Development Server

```powershell
cd d:\Expertise\next-supabase-saas-kit-lite
pnpm dev
```

### Step 2: Access the Dashboard

1. Open your browser to `http://localhost:3000`
2. Sign in to your account
3. Look for "CSV Dashboard" in the sidebar navigation
4. Click to open the dashboard

### Step 3: Load a CSV File

1. Select a file from the dropdown (AMDEC.csv, GMAO_Integrator.csv, or Workload.csv)
2. Wait for data to load (should be instant)
3. Explore the visualizations

### Step 4: Test Filters

1. **Dropdown Filter**: Select a specific designation (e.g., "machine1")
2. **Search Filter**: Type text to filter (e.g., "machine")
3. **Clear Filters**: Click "Clear" button to reset

## Key Features to Test

### ✅ File Selection
- [ ] Dropdown shows all 3 CSV files
- [ ] Selecting a file loads data
- [ ] Loading indicator appears briefly

### ✅ Data Display
- [ ] KPI cards show correct counts
- [ ] Data table displays rows
- [ ] All columns are visible

### ✅ Filtering
- [ ] Designation dropdown populates with unique values
- [ ] Selecting dropdown value filters data
- [ ] Search box filters data
- [ ] Clear button resets filters
- [ ] Filtered row count updates

### ✅ Visualizations
- [ ] Bar charts display for categorical data
- [ ] Numeric statistics cards show calculations
- [ ] Charts update when filters change

### ✅ Encoding
- [ ] Accented characters display correctly (é, è, ê)
- [ ] French characters in data are readable

## CSV File Requirements

Your CSV files in `/data` must:
- ✅ Be in UTF-8 encoding
- ✅ Use semicolon (`;`) or comma (`,`) as separator
- ✅ Have a "Désignation" or "designation" column

## Expected Behavior

### Current CSV Files Analysis

**AMDEC.csv**
- Separator: `;` (semicolon)
- Rows: ~1944
- Has "Désignation" column: ✅
- Encoding: UTF-8 ✅

**GMAO_Integrator.csv**
- Separator: `;` (semicolon)
- Has "Désignation" column: ✅
- Encoding: UTF-8 ✅

**Workload.csv**
- Separator: `;` (semicolon)
- Has "Désignation" column: ✅
- Encoding: UTF-8 ✅

## Troubleshooting

### Problem: Dashboard link not visible

**Solution:**
```powershell
# Clear Next.js cache and restart
rm -r apps\web\.next
pnpm dev
```

### Problem: API routes return 404

**Check:**
1. Files exist in correct location
2. Development server is running
3. No TypeScript errors: `pnpm typecheck`

### Problem: CSV files not loading

**Verify data folder path:**
```powershell
# Should list your 3 CSV files
ls .\data\*.csv
```

### Problem: Accented characters broken

**Fix CSV encoding:**
1. Open CSV in VS Code
2. Check encoding in bottom-right (should be "UTF-8")
3. If not, click encoding → "Save with Encoding" → "UTF-8"

## Adding New CSV Files

Simply add them to `/data` folder:

```powershell
# Copy new CSV to data folder
Copy-Item "C:\path\to\your\file.csv" "d:\Expertise\next-supabase-saas-kit-lite\data\"
```

Requirements:
- Must be `.csv` extension
- Must be UTF-8 encoded
- Should have "Désignation" column for filtering

## Customization Examples

### Change Maximum Rows in Table

Edit `apps/web/app/home/csv-dashboard/page.tsx`:

```typescript
<DataTable
  data={filteredData}
  headers={csvData.headers}
  maxRows={100}  // Change from 50 to 100
/>
```

### Add More Chart Types

Edit `apps/web/app/home/csv-dashboard/_components/visualizations.tsx`:

```typescript
// Add your custom chart component
export function MyLineChart({ data, columnName }: VisualizationProps) {
  // Implementation
}
```

### Modify Filter Logic

Edit `apps/web/app/home/csv-dashboard/page.tsx`:

```typescript
// Around line 80 - Add custom filter logic
const filteredData = useMemo(() => {
  let filtered = csvData.rows;
  
  // Add your custom filters here
  if (myCustomFilter) {
    filtered = filtered.filter(row => /* your logic */);
  }
  
  return filtered;
}, [csvData, myCustomFilter]);
```

## Performance Notes

- **Large Files (>10k rows)**: Table only shows first 50 rows, but all data is used for charts
- **Many Columns**: Horizontal scroll enabled automatically
- **Slow Loading**: Check file size and network tab in browser DevTools

## Next Steps

1. ✅ Test with existing CSV files
2. ✅ Verify filters work correctly
3. ✅ Check accented character display
4. 📝 Add your own CSV files
5. 🎨 Customize visualizations as needed
6. 📊 Share dashboard with team

## Code Quality

All code follows:
- ✅ TypeScript strict mode
- ✅ ESLint rules
- ✅ Prettier formatting
- ✅ Project conventions
- ✅ Responsive design
- ✅ Accessibility standards

## API Documentation

### GET `/api/csv/list`

Returns list of available CSV files.

```typescript
// Response
{
  success: boolean;
  files: string[];
  count: number;
}
```

### GET `/api/csv/load?filename=AMDEC.csv`

Loads and parses specified CSV file.

```typescript
// Response
{
  success: boolean;
  filename: string;
  data: {
    headers: string[];
    rows: Record<string, string>[];
    separator: ';' | ',';
    totalRows: number;
  };
}
```

## Support

For detailed information, see `CSV_DASHBOARD_README.md`

For technical questions:
1. Check browser console for errors
2. Review TypeScript types
3. Examine component code comments
4. Test API endpoints directly

---

**Dashboard is ready to use! 🎉**
