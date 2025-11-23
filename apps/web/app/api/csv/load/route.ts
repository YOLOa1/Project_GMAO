import { promises as fs } from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';

import { parseCSV } from '~/lib/csv-utils';

/**
 * API Route to load and parse a specific CSV file
 * GET /api/csv/load?filename=AMDEC.csv
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const filename = searchParams.get('filename');

    if (!filename) {
      return NextResponse.json(
        {
          success: false,
          error: 'Filename parameter is required',
        },
        { status: 400 },
      );
    }

    // Security: Prevent path traversal attacks
    const safeName = path.basename(filename);
    if (safeName !== filename || !safeName.toLowerCase().endsWith('.csv')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid filename',
        },
        { status: 400 },
      );
    }

    const dataDir = path.join(process.cwd(), '..', '..', 'data');
    const filePath = path.join(dataDir, safeName);

    // Check if file exists
    try {
      await fs.access(filePath);
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: 'File not found',
        },
        { status: 404 },
      );
    }

    // Read file as buffer first to handle different encodings
    const buffer = await fs.readFile(filePath);
    
    // Try to decode with different encodings
    let content: string;
    try {
      // First try UTF-8
      content = buffer.toString('utf-8');
      // Check if it contains replacement characters (indicates wrong encoding)
      if (content.includes('�')) {
        // Try latin1 (Windows-1252)
        content = buffer.toString('latin1');
      }
    } catch {
      // Fallback to latin1
      content = buffer.toString('latin1');
    }

    // Parse CSV
    const parsed = parseCSV(content);

    return NextResponse.json({
      success: true,
      filename: safeName,
      data: parsed,
    });
  } catch (error) {
    console.error('Error loading CSV file:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to load CSV file',
      },
      { status: 500 },
    );
  }
}
