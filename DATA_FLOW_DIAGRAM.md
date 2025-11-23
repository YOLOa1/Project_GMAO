# CSV Dashboard - Data Flow & Component Map

## 🔄 Complete Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                          USER INTERFACE                              │
│                    (/home/csv-dashboard)                             │
└─────────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         PAGE COMPONENT                               │
│                    (csv-dashboard/page.tsx)                          │
│                                                                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │
│  │   useState   │  │   useState   │  │   useMemo    │              │
│  │   - files    │  │ - csvData    │  │ - filtered   │              │
│  │   - loading  │  │ - filters    │  │ - columnTypes│              │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘              │
│         │                 │                  │                       │
│         └─────────────────┴──────────────────┘                       │
│                           │                                          │
└───────────────────────────┼──────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│ File Selector│   │   Filters    │   │Visualizations│
│  Component   │   │  Component   │   │  Components  │
└──────┬───────┘   └──────┬───────┘   └──────┬───────┘
       │                  │                   │
       │ onChange         │ onChange          │ receives
       │                  │                   │ filtered data
       ▼                  ▼                   ▼
┌──────────────────────────────────────────────────────┐
│              STATE UPDATE (React)                    │
│  • selectedFile → triggers API call                  │
│  • selectedDesignation → filters data                │
│  • searchTerm → filters data                         │
└──────────────┬───────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────────────┐
│           API CALL (fetch)                           │
│  GET /api/csv/list                                   │
│  GET /api/csv/load?filename=AMDEC.csv               │
└──────────────┬───────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────────────┐
│           API ROUTES (Server-Side)                   │
│  📁 app/api/csv/list/route.ts                        │
│  📁 app/api/csv/load/route.ts                        │
│                                                       │
│  • Validate filename                                 │
│  • Read file from /data                              │
│  • Parse with UTF-8 encoding                         │
└──────────────┬───────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────────────┐
│           CSV UTILITIES                              │
│  📁 lib/csv-utils.ts                                 │
│                                                       │
│  • detectSeparator()                                 │
│  • parseCSV()                                        │
│  • filterByDesignation()                             │
│  • getUniqueValues()                                 │
│  • isNumericColumn()                                 │
│  • parseFrenchNumber()                               │
└──────────────┬───────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────────────┐
│           FILE SYSTP                                │
│  📁 /data/                                           │
│     • AMDEC.csv                                      │
│     • GMAO_Integrator.csv                            │
│     • Workload.csv                                   │
└──────────────────────────────────────────────────────┘
```

## 🧩 Component Hierarchy

```
page.tsx (Main Dashboard)
│
├── Card (File Selector)
│   └── Select
│       └── SelectItem[] (for each CSV file)
│
├── Card[] (KPI Cards - 4 total)
│   ├── Total Rows
│   ├── Filtered Rows
│   ├── Columns Count
│   └── Separator Type
│
├── Grid Layout (Filters + Table)
│   │
│   ├── FilterControls
│   │   ├── Select (Designation Dropdown)
│   │   └── Input (Search Box)
│   │
│   └── Card (Data Preview)
│       └── DataTable
│           ├── Table
│           ├── TableHeader
│           └── TableBody
│               └── TableRow[]
│
└── Visualizations Section
    │
    ├── CategoryBarChart[] (for categorical columns)
    │   └── BarChart (Recharts)
    │
    ├── NumericStatsCard[] (for numeric columns)
    │   └── Statistics Grid
    │
    └── NumericByCategory[] (aggregated views)
        └── BarChart (Recharts)
```

## 🔀 State Management Flow

```
User Action → Component Event → State Update → Effect Hook → API Call → Response → State Update → Re-render

Example: Select File
═══════════════════

1. User clicks dropdown
   └── Select component

2. User selects "AMDEC.csv"
   └── onValueChange(filename)

3. handleFileSelect(filename)
   └── setSelectedFile(filename)
   └── loadCSVData(filename)

4. loadCSVData makes API call
   └── fetch('/api/csv/load?filename=AMDEC.csv')

5. API route processes request
   └── Reads file
   └── Parses CSV
   └── Returns JSON

6. Response updates state
   └── setCSVData(result.data)

7. useMemo recalculates
   └── filteredData
   └── columnTypes
   └── uniqueDesignations

8. React re-renders
   └── Updates all visualizations
   └── Updates data table
   └── Updates filters
```

## 🎯 Filter Logic Flow

```
Initial Data (csvData.rows)
│
├─ Dropdown Filter (selectedDesignation !== 'all')
│  └─ Filter by exact designation match
│     └─ filteredByDropdown[]
│
└─ Search Filter (searchTerm !== '')
   └─ Filter by designation contains text
      └─ filteredBySearch[]
         │
         └─ FINAL: filteredData[]
            │
            ├─ Used by DataTable
            ├─ Used by Charts
            └─ Used to calculate column types
```

## 📊 Visualization Decision Tree

```
For each column in CSV:
│
├─ Is Numeric? (70% values are numbers)
│  ├─ YES → NumericStatsCard
│  │        └─ Shows: min, max, avg, sum, count
│  │
│  └─ Has Designation Column?
│     ├─ YES → NumericByCategory
│     │        └─ Shows: Bar chart aggregated by designation
│     └─ NO → Skip
│
└─ Is Date? (70% values match DD/MM/YYYY)
   ├─ YES → (Future: Time series chart)
   │
   └─ NO → Categorical
           ├─ CategoryBarChart
           │  └─ Shows: Top 10 values as bars
           └─ CategoryPieChart
              └─ Shows: Top 8 values as pie slices
```

## 🔧 Function Call Chain

### When Loading a CSV File

```
User selects file
│
└─► handleFileSelect(filename)
    │
    └─► loadCSVData(filename)
        │
        ├─► fetch('/api/csv/load?filename=...')
        │   │
        │   └─► API: GET /api/csv/load
        │       │
        │       ├─► fs.readFile(path, 'utf-8')
        │       │
        │       └─► parseCSV(content)
        │           │
        │           ├─► detectSeparator(content)
        │           │   └─► Returns ';' or ','
        │           │
        │           ├─► Split by separator
        │           │
        │           └─► Build rows array
        │               └─► Returns CSVParseResult
        │
        └─► setCSVData(result.data)
            │
            └─► Triggers useMemo hooks
                │
                ├─► Calculate uniqueDesignations
                │   └─► getUniqueValues()
                │
                ├─► Calculate filteredData
                │   └─► filterByDesignation()
                │
                └─► Calculate columnTypes
                    ├─► isNumericColumn()
                    └─► isDateColumn()
```

## 📦 Data Structure Reference

### CSVParseResult
```typescript
{
  headers: string[],          // ["Type de panne", "Durée arrêt (h)", ...]
  rows: Record<string, string>[],  // [{col1: "val1", col2: "val2"}, ...]
  separator: ';' | ',',       // Detected separator
  totalRows: number           // Count of data rows
}
```

### Component Props Flow
```typescript
page.tsx
│
├─► FilterControls
│   ├─ uniqueDesignations: string[]
│   ├─ selectedDesignation: string
│   ├─ onDesignationChange: (value: string) => void
│   ├─ searchTerm: string
│   ├─ onSearchChange: (value: string) => void
│   └─ onClearFilters: () => void
│
├─► DataTable
│   ├─ data: Record<string, string>[]
│   ├─ headers: string[]
│   └─ maxRows?: number
│
└─► Visualizations
    ├─ data: Record<string, string>[]
    ├─ columnName: string
    ├─ title: string
    └─ description?: string
```

## 🎨 UI Component Stack

```
Shadcn/UI Components Used:
│
├─ Card, CardHeader, CardTitle, CardDescription, CardContent
│  └─ Primary container for all sections
│
├─ Select, SelectTrigger, SelectValue, SelectContent, SelectItem
│  └─ File selector & designation dropdown
│
├─ Input
│  └─ Search text box
│
├─ Button
│  └─ Clear filters
│
├─ Badge
│  └─ Separator type indicator
│
├─ Table, TableHeader, TableBody, TableRow, TableCell, TableHead
│  └─ Data table display
│
├─ Label
│  └─ Form labels
│
├─ Alert, AlertTitle, AlertDescription
│  └─ Error messages
│
└─ Recharts Components
   ├─ BarChart, Bar
   ├─ PieChart, Pie, Cell
   ├─ LineChart, Line
   ├─ CartesianGrid, XAxis, YAxis
   ├─ Tooltip, Legend
   └─ ResponsiveContainer
```

## 🚦 Loading States

```
Initial State: No file selected
│
User selects file
│
├─ Loading State
│  ├─ loading = true
│  ├─ Show Loader2 spinner
│  └─ Message: "Loading CSV data..."
│
API Response
│
├─ Success
│  ├─ loading = false
│  ├─ csvData = result.data
│  └─ Show visualizations
│
└─ Error
   ├─ loading = false
   ├─ error = "Error message"
   └─ Show Alert (destructive)
```

## 🔐 Security Checkpoints

```
User Input: filename="../../etc/passwd"
│
API Route: /api/csv/load
│
├─ Checkpoint 1: Parameter validation
│  └─ filename must exist
│
├─ Checkpoint 2: path.basename()
│  └─ "../../etc/passwd" → "passwd"
│
├─ Checkpoint 3: Extension check
│  └─ Must end with .csv
│
├─ Checkpoint 4: Path construction
│  └─ dataDir + safeName = /data/passwd
│
└─ Checkpoint 5: File existence
   └─ fs.access() checks if file exists in /data
```

## 📈 Performance Optimizations Map

```
Performance Strategy:
│
├─ Client-Side
│  ├─ useMemo for expensive calculations
│  │  ├─ filteredData (only recalc when filters change)
│  │  ├─ columnTypes (only recalc when data changes)
│  │  └─ uniqueDesignations (only recalc when data changes)
│  │
│  ├─ useCallback for stable function references
│  │  ├─ handleFileSelect
│  │  └─ handleClearFilters
│  │
│  └─ Render optimization
│     ├─ Table: max 50 rows displayed
│     ├─ Charts: top 10 items only
│     └─ Lazy loading for large datasets
│
└─ Server-Side
   ├─ Stream reading for large files
   ├─ UTF-8 native encoding (no conversion)
   └─ Minimal processing (parse once)
```

---

## 🎯 Quick Reference: Where to Find Things

| Need to... | Look here |
|------------|-----------|
| Add new visualization | `_components/visualizations.tsx` |
| Modify parsing logic | `lib/csv-utils.ts` |
| Change API behavior | `app/api/csv/*/route.ts` |
| Update filters | `_components/filter-controls.tsx` |
| Modify main layout | `csv-dashboard/page.tsx` |
| Add navigation item | `config/navigation.config.tsx` |
| Change paths | `config/paths.config.ts` |

---

*This document provides a visual guide to understanding the complete CSV Dashboard implementation.*
