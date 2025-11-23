import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

/**
 * API Route to list all CSV files in the /data folder
 * GET /api/csv/list
 */
export async function GET() {
  try {
    const dataDir = path.join(process.cwd(), '..', '..', 'data');
    const files = await fs.readdir(dataDir);

    // Filter only CSV files
    const csvFiles = files.filter((file) => file.toLowerCase().endsWith('.csv'));

    return NextResponse.json({
      success: true,
      files: csvFiles,
      count: csvFiles.length,
    });
  } catch (error) {
    console.error('Error listing CSV files:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to list CSV files',
        files: [],
        count: 0,
      },
      { status: 500 },
    );
  }
}
