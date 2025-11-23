# CSV Data Dashboard

## Overview

A complete, interactive dashboard interface for visualizing and analyzing CSV files from the `/data` folder. Built with Next.js, React, TypeScript, and Recharts.

## Features

✅ **Automatic File Discovery** - Lists all CSV files from `/data` folder  
✅ **Smart CSV Parsing** - Auto-detects semicolon (`;`) or comma (`,`) separators  
✅ **UTF-8 Encoding Support** - Handles accented characters (é, è, ê, etc.)  
✅ **Interactive Filtering** - Filter by designation using dropdown or text search  
✅ **Multiple Visualizations** - Bar charts, pie charts, statistics cards  
✅ **Data Type Detection** - Automatically identifies numeric, date, and categorical columns  
✅ **Responsive Design** - Works on desktop, tablet, and mobile devices  
✅ **Real-time Updates** - Filters update all visualizations instantly  

## Architecture

### Technology Stack

- **Framework**: Next.js 15.5.4 (App Router)
- **UI Components**: Radix UI + Shadcn UI
- **Charts**: Recharts 2.15.3
- **State Management**: React Hooks
- **Type Safety**: TypeScript 5.9.3
- **Styling**: Tailwind CSS 4

### Project Structure

```
apps/web/
├── app/
│   ├── api/
│   │   └── csv/
│   │       ├── list/route.ts         # API: List CSV files
│   │       └── load/route.ts         # API: Load & parse CSV
│   └── home/
│       └── csv-dashboard/
│           ├── page.tsx              # Main dashboard page
│           └── _components/
│               ├── data-table.tsx    # Data table component
│               ├── filter-controls.tsx # Filter UI
│               └── visualizations.tsx  # Chart components
├── config/
│   ├── paths.config.ts               # Updated with CSV dashboard path
│   └── navigation.config.tsx         # Updated with navigation link
└── lib/
    └── csv-utils.ts                  # CSV parsing utilities

data/                                  # CSV files location
├── AMDEC.csv
├── GMAO_Integrator.csv
└── Workload.csv
```

## Implementation Details

### 1. CSV Utilities (`lib/csv-utils.ts`)

Core functions for CSV processing:

- **`detectSeparator()`** - Auto-detects `;` or `,` separator
- **`parseCSV()`** - Parses CSV with UTF-8 encoding
- **`filterByDesignation()`** - Filters rows by designation column
- **`getUniqueValues()`** - Extracts unique values from columns
- **`isNumericColumn()`** - Detects numeric data columns
- **`isDateColumn()`** - Detects date columns (DD/MM/YYYY format)
- **`parseFrenchNumber()`** - Converts French numbers (1.234,56) to JS numbers
- **`parseFrenchDate()`** - Parses French date format (DD/MM/YYYY)
- **`getNumericStats()`** - Calculates min, max, avg, sum for numeric columns

### 2. API Routes

#### `/api/csv/list` (GET)
Lists all CSV files in `/data` folder.

**Response:**
```json
{
  "success": true,
  "files": ["AMDEC.csv", "GMAO_Integrator.csv", "Workload.csv"],
  "count": 3
}
```

#### `/api/csv/load?filename=AMDEC.csv` (GET)
Loads and parses a specific CSV file.

**Response:**
```json
{
  "success": true,
  "filename": "AMDEC.csv",
  "data": {
    "headers": ["Type de panne", "Durée arrêt (h)", ...],
    "rows": [{...}, {...}],
    "separator": ";",
    "totalRows": 1943
  }
}
```

### 3. Dashboard Components

#### **Main Page** (`page.tsx`)
- File selector dropdown
- KPI cards (total rows, filtered rows, columns, separator)
- Filter controls integration
- Dynamic visualization rendering

#### **Filter Controls** (`filter-controls.tsx`)
- Designation dropdown (shows unique values)
- Text search input
- Clear filters button
- Row count display

#### **Data Table** (`data-table.tsx`)
- Displays first 50 rows
- Scrollable with all columns
- Shows total row count

#### **Visualizations** (`visualizations.tsx`)
- **CategoryBarChart** - Top 10 values for categorical columns
- **CategoryPieChart** - Distribution pie chart
- **NumericStatsCard** - Min, max, avg, sum for numeric columns
- **NumericByCategory** - Aggregated numeric values by category

### 4. Navigation Integration

Updated configuration files:

**`paths.config.ts`:**
```typescript
app: {
  home: '/home',
  profileSettings: '/home/settings',
  csvDashboard: '/home/csv-dashboard',  // Added
}
```

**`navigation.config.tsx`:**
```typescript
{
  label: 'CSV Dashboard',
  path: pathsConfig.app.csvDashboard,
  Icon: <BarChart3 className={iconClasses} />,
}
```

## Usage Guide

### For End Users

1. **Access Dashboard**: Navigate to "CSV Dashboard" from the sidebar
2. **Select File**: Choose a CSV file from the dropdown
3. **View Data**: Explore the data table and visualizations
4. **Apply Filters**:
   - Select a designation from dropdown OR
   - Type search term in text box
   - Clear filters using "Clear" button
5. **Analyze**: View charts and statistics that update automatically

### For Developers

#### Adding New CSV Files

Simply place CSV files in the `/data` folder. Requirements:
- File extension: `.csv`
- Encoding: UTF-8
- Separator: semicolon (`;`) or comma (`,`)
- Must contain a column with "designation" or "désignation" in the name

#### Customizing Visualizations

Edit `_components/visualizations.tsx`:

```typescript
// Add new chart type
export function MyCustomChart({ data, columnName }: VisualizationProps) {
  // Your implementation
}
```

Then use in `page.tsx`:

```typescript
<MyCustomChart 
  data={filteredData}
  columnName="Your Column"
  title="Custom Chart"
/>
```

#### Modifying Filters

Edit `_components/filter-controls.tsx` to add new filter types:

```typescript
// Add new filter
<div className="space-y-2">
  <Label>New Filter</Label>
  <Select value={newFilter} onValueChange={setNewFilter}>
    {/* Options */}
  </Select>
</div>
```

#### Extending CSV Utilities

Add new parsing functions in `lib/csv-utils.ts`:

```typescript
export function myCustomParser(value: string): any {
  // Your parsing logic
}
```

## Data Format Requirements

### CSV File Constraints

1. **Encoding**: Must be UTF-8 to support accented characters
2. **Separator**: Auto-detected (`;` or `,`)
3. **Designation Column**: Must have a column containing:
   - "Désignation" (French with accent)
   - "designation" (lowercase)
   - Any variation with the word "designation"

### Example CSV Structure

```csv
Type de panne;Durée arrêt (h);Résumé intervention;Date intervention;Désignation
Hydraulique;1,08333;Verification de la pompe;29/03/2025;machine1
Mécanique;2,5;Changement du moteur;28/03/2025;machine2
```

### Supported Data Types

| Type | Detection | Examples |
|------|-----------|----------|
| **Numeric** | Contains numbers, French format | `1.234,56`, `42`, `3,14` |
| **Date** | DD/MM/YYYY pattern | `29/03/2025`, `15/06/2024` |
| **Categorical** | Everything else | `machine1`, `Hydraulique` |

## Error Handling

The dashboard includes robust error handling:

- **File not found**: Shows error message
- **Invalid CSV format**: Graceful error display
- **Encoding issues**: UTF-8 ensures proper character display
- **Empty files**: Shows "No data to display" message
- **Missing columns**: Filters disabled if designation column absent

## Performance Considerations

- **Large Files**: Only first 50 rows displayed in table (all data used for charts)
- **Chart Limits**: Bar/Pie charts show top 10/8 values to prevent overcrowding
- **Client-Side Filtering**: Fast, no server round-trip required
- **Memoization**: Uses React `useMemo` to prevent unnecessary recalculations

## Security

- **Path Traversal Protection**: API validates filenames
- **File Type Restriction**: Only `.csv` files allowed
- **Scope Limitation**: Only reads from `/data` folder
- **No File Upload**: Read-only access to pre-existing files

## Browser Compatibility

Tested and working on:
- Chrome 120+
- Firefox 120+
- Safari 17+
- Edge 120+

## Future Enhancements

Potential improvements:

- [ ] Export filtered data to CSV
- [ ] Save filter presets
- [ ] Time-series charts for date columns
- [ ] Advanced aggregations (GROUP BY)
- [ ] Custom column selection for visualizations
- [ ] PDF export of dashboard
- [ ] Dark mode optimizations for charts
- [ ] Pagination for data table

## Troubleshooting

### Issue: CSV file not appearing in list

**Solution**: 
- Ensure file is in `/data` folder at project root
- Check file has `.csv` extension
- Restart dev server: `pnpm dev`

### Issue: Accented characters showing as �

**Solution**:
- Save CSV file with UTF-8 encoding
- In Excel: "Save As" → "CSV UTF-8 (Comma delimited)"
- In VS Code: Check encoding in status bar (bottom-right)

### Issue: Filters not working

**Solution**:
- Verify CSV has a "Désignation" or "designation" column
- Check column name spelling and case
- Reload the CSV file

### Issue: Charts not displaying

**Solution**:
- Check browser console for errors
- Verify data has at least 2 rows
- Ensure columns have valid data

## Development Commands

```bash
# Start development server
pnpm dev

# Build for production
pnpm build

# Run type checking
pnpm typecheck

# Run linting
pnpm lint

# Format code
pnpm format:fix
```

## License

Part of the Next.js Supabase SaaS Kit - see project LICENSE

## Support

For issues or questions:
1. Check this README
2. Review code comments in source files
3. Check project documentation
4. Create an issue in the repository

---

**Built with ❤️ using Next.js, React, and TypeScript**
