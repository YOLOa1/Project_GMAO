'use client';

import React from 'react';
import { Loader, Zap } from 'lucide-react';

interface PreprocessSectionProps {
  dataset: any;
  onComplete: (data: any) => void;
  onError: (error: string) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
}

export function PreprocessSection({
  dataset,
  onComplete,
  onError,
  loading,
  setLoading,
}: PreprocessSectionProps) {
  const handlePreprocess = async () => {
    setLoading(true);

    try {
      const response = await fetch('/api/home/pdr/preprocess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preview: dataset.preview,
          column_types: dataset.column_types,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Preprocessing failed');
      }

      const result = await response.json();
      onComplete(result);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Preprocessing failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Dataset Preview */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Dataset Preview</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                {Object.keys(dataset.preview[0] || {}).map((col) => (
                  <th
                    key={col}
                    className="px-4 py-2 text-left font-medium text-gray-700"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dataset.preview.slice(0, 5).map((row: any, idx: number) => (
                <tr key={idx} className="border-b hover:bg-gray-50">
                  {Object.values(row).map((val: any, i: number) => (
                    <td key={i} className="px-4 py-2 text-gray-600">
                      {String(val).slice(0, 50)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Column Types */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Column Types</h3>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {Object.entries(dataset.column_types).map(([col, type]: [string, any]) => (
            <div
              key={col}
              className="p-3 bg-gray-50 rounded border border-gray-200"
            >
              <p className="text-sm font-medium text-gray-700">{col}</p>
              <p className="text-xs text-gray-500 mt-1">
                <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 rounded">
                  {type}
                </span>
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Dataset Info */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Rows</p>
          <p className="text-2xl font-bold text-gray-900">{dataset.rows}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600">Columns</p>
          <p className="text-2xl font-bold text-gray-900">{dataset.columns}</p>
        </div>
      </div>

      {/* Action Button */}
      <button
        onClick={handlePreprocess}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors font-medium"
      >
        {loading ? (
          <>
            <Loader className="w-5 h-5 animate-spin" />
            Preprocessing...
          </>
        ) : (
          <>
            <Zap className="w-5 h-5" />
            Clean & Preprocess Data
          </>
        )}
      </button>
    </div>
  );
}
