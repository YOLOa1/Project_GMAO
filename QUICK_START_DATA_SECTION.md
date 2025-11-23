# Data Section - Quick Start Guide

## ✅ Setup Complete!

The Data Section has been fully implemented and is ready to use.

## 🚀 Getting Started

### 1. Start the Development Server

```bash
pnpm dev
```

### 2. Access the Data Section

Navigate to: `http://localhost:3000/home/data-section`

(Or click "Data Section" in the sidebar navigation)

## 📝 Basic Usage

### Upload and Process a Text File

1. **Upload**:
   - Click the upload area or drag & drop a `.txt` file
   - Supported formats: TXT (ready), PDF (needs library), DOCX (needs library), CSV (view only)

2. **Process**:
   - Click the "Process" button next to your uploaded file
   - Watch the progress modal (Extracting → Chunking → Embedding → Storing)
   - Wait for "Complete" message

3. **Search**:
   - Switch to "Search" tab
   - Enter a query (e.g., "machine learning")
   - Select "All Files" or specific file
   - Set number of results (1-20)
   - Click "Search"
   - View results with similarity scores

4. **View Stats**:
   - Switch to "Database" tab
   - See total files, processed files, and storage size
   - Check current embedding model info

## 🧪 Test with Example

Create a test file `test.txt`:

```
Artificial intelligence is transforming modern technology.
Machine learning algorithms can recognize patterns in large datasets.
Deep learning uses neural networks with multiple layers.
Natural language processing enables computers to understand human language.
```

Then:
1. Upload `test.txt`
2. Click "Process"
3. Search for: "neural networks"
4. View the matching chunk with similarity score

## 🔧 Current Configuration

### Supported File Types (Out of Box)
- ✅ **TXT** - Fully working (UTF-8 and Latin-1 encoding)
- ⚠️ **PDF** - Requires `pdfjs-dist` library
- ⚠️ **DOCX** - Requires `mammoth` library
- ⚠️ **CSV** - Upload allowed but not processed for embeddings

### Embedding Model
- **Default**: Simple TF-IDF-like model (no external dependencies)
- **Dimension**: 384
- **Suitable for**: Testing and development

### Storage
- **Location**: Browser IndexedDB
- **Database**: DataSectionDB
- **Stores**: Files (with binary data) + Embeddings (with vectors)
- **Persistence**: Data remains until browser storage is cleared

## 🎯 Next Steps (Optional)

### Add PDF Support

```bash
pnpm add pdfjs-dist
```

Then uncomment the implementation in:
`apps/web/lib/data-section/parsers/pdf.parser.ts`

### Add DOCX Support

```bash
pnpm add mammoth
```

Then uncomment the implementation in:
`apps/web/lib/data-section/parsers/docx.parser.ts`

### Use Production Embeddings

Add to `.env.local`:
```env
NEXT_PUBLIC_OPENAI_API_KEY=your_key_here
```

Or for Cohere:
```env
NEXT_PUBLIC_COHERE_API_KEY=your_key_here
```

Then in browser console:
```javascript
embeddingService.setModel('openai'); // or 'cohere'
```

## 📊 Features Available Now

- ✅ File upload (drag & drop)
- ✅ File management (list, delete)
- ✅ Text extraction (TXT)
- ✅ Text chunking with overlap
- ✅ Embedding generation (simple model)
- ✅ IndexedDB storage
- ✅ Semantic search
- ✅ Progress tracking
- ✅ Database statistics

## 🔍 Troubleshooting

### Issue: Upload works but Process fails
- **Check**: Is it a TXT file? PDF/DOCX need libraries
- **Check**: Is it a CSV file? CSVs are not processed
- **Check**: Browser console for detailed error messages

### Issue: Search returns no results
- **Check**: Did you process the file first?
- **Check**: Does the query match content in your files?
- **Check**: Try broader search terms

### Issue: Progress modal stuck
- **Check**: Browser console for errors
- **Check**: File size (very large files take longer)
- **Refresh**: Reload the page and try again

## 💡 Tips

1. **Start with small text files** (~10KB) to test quickly
2. **Use descriptive filenames** for easier searching
3. **Process files immediately** after upload
4. **Test search** with exact phrases from your files first
5. **Check Database tab** to verify files are processed

## 📚 Documentation

For detailed API reference and architecture, see:
- `apps/web/app/home/data-section/README.md` - Full documentation
- `DATA_SECTION_SUMMARY.md` - Implementation summary
- `apps/web/lib/data-section/examples.ts` - Code examples

## ✅ Verification Checklist

- [ ] Can access `/home/data-section` page
- [ ] Can see three tabs (Files, Search, Database)
- [ ] Can upload a TXT file
- [ ] Can see file in file list
- [ ] Can click "Process" button
- [ ] Can see progress modal
- [ ] Can search for content
- [ ] Can see search results with scores
- [ ] Can delete a file
- [ ] Can view database statistics

If all checkboxes pass, the Data Section is working correctly! 🎉
