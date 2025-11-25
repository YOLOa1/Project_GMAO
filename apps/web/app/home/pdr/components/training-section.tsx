'use client';

import React from 'react';
import { Loader, Zap } from 'lucide-react';

interface TrainingSectionProps {
  dataset: any;
  preprocessedData: any;
  targetColumn: string;
  setTargetColumn: (col: string) => void;
  taskType: 'classification' | 'regression';
  setTaskType: (type: 'classification' | 'regression') => void;
  onComplete: (data: any) => void;
  onError: (error: string) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
}

interface FeatureSelectionProps {
  columns: string[];
  targetColumn: string;
  selectedFeatures: string[];
  onToggle: (col: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
}

export function TrainingSection({
  dataset,
  preprocessedData,
  targetColumn,
  setTargetColumn,
  taskType,
  setTaskType,
  onComplete,
  onError,
  loading,
  setLoading,
}: TrainingSectionProps) {
  const columns = Object.keys(dataset.column_types || {});
  const [selectedFeatures, setSelectedFeatures] = React.useState<string[]>(
    columns.filter(col => col !== targetColumn)
  );

  // Update selected features when target column changes
  React.useEffect(() => {
    setSelectedFeatures(columns.filter(col => col !== targetColumn));
  }, [targetColumn]);

  const toggleFeature = (col: string) => {
    setSelectedFeatures(prev => 
      prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]
    );
  };

  const selectAllFeatures = () => {
    setSelectedFeatures(columns.filter(col => col !== targetColumn));
  };

  const deselectAllFeatures = () => {
    setSelectedFeatures([]);
  };

  const handleTrain = async () => {
    if (!targetColumn) {
      onError('Please select a target column');
      return;
    }

    if (selectedFeatures.length === 0) {
      onError('Please select at least one feature for training');
      return;
    }

    setLoading(true);

    try {
      // Expand datetime columns to their transformed features
      const expandedFeatures: string[] = [];
      const datetimeMapping = (preprocessedData as any).datetime_mapping || {};
      
      selectedFeatures.forEach(feature => {
        if (datetimeMapping[feature]) {
          // This is a datetime column, add all its transformed features
          expandedFeatures.push(...datetimeMapping[feature]);
        } else {
          // Regular feature
          expandedFeatures.push(feature);
        }
      });

      const response = await fetch('/api/home/pdr/train_model', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preprocessed_data: (preprocessedData as any).full_data || (preprocessedData as any).preview,  // ✅ Use full_data!
          target_column: targetColumn,
          task_type: taskType,
          column_types: dataset.column_types,
          selected_features: expandedFeatures,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Training failed');
      }

      const result = await response.json();
      onComplete(result);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Training failed');
    } finally {
      setLoading(false);
    }
  };

  const availableFeatures = columns.filter(col => col !== targetColumn);

  return (
    <div className="space-y-6">
      {/* Configuration */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-6">Model Configuration</h3>

        <div className="space-y-6">
          {/* Target Column */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Target Column
            </label>
            <select
              value={targetColumn}
              onChange={(e) => setTargetColumn(e.target.value)}
              disabled={loading}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
            >
              <option value="">Select target column...</option>
              {columns.map((col) => (
                <option key={col} value={col}>
                  {col} ({dataset.column_types[col]})
                </option>
              ))}
            </select>
          </div>

          {/* Feature Selection */}
          {targetColumn && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Training Features ({selectedFeatures.length} selected)
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={selectAllFeatures}
                    disabled={loading}
                    className="text-xs text-blue-600 hover:text-blue-800 disabled:text-gray-400"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={deselectAllFeatures}
                    disabled={loading}
                    className="text-xs text-blue-600 hover:text-blue-800 disabled:text-gray-400"
                  >
                    Deselect All
                  </button>
                </div>
              </div>
              <div className="border border-gray-300 rounded-lg p-4 max-h-60 overflow-y-auto">
                <div className="grid grid-cols-2 gap-3">
                  {availableFeatures.map((col) => {
                    const isDatetime = dataset.column_types[col] === 'datetime';
                    return (
                      <label
                        key={col}
                        className="flex items-center gap-2 p-2 rounded cursor-pointer hover:bg-gray-50"
                        title={isDatetime ? 'Will be expanded to 8 cyclic features (year, month, day, dayofweek, month_sin, month_cos, dayofweek_sin, dayofweek_cos)' : ''}
                      >
                        <input
                          type="checkbox"
                          checked={selectedFeatures.includes(col)}
                          onChange={() => toggleFeature(col)}
                          disabled={loading}
                          className="w-4 h-4 text-blue-600 rounded"
                        />
                        <span className="text-sm text-gray-700">
                          {col} <span className="text-xs text-gray-500">({dataset.column_types[col]})</span>
                          {isDatetime && <span className="text-xs text-blue-600 ml-1">→8 features</span>}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Task Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Problem Type
            </label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="taskType"
                  value="classification"
                  checked={taskType === 'classification'}
                  onChange={() => setTaskType('classification')}
                  disabled={loading}
                  className="w-4 h-4"
                />
                <span className="text-gray-700">Classification</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="taskType"
                  value="regression"
                  checked={taskType === 'regression'}
                  onChange={() => setTaskType('regression')}
                  disabled={loading}
                  className="w-4 h-4"
                />
                <span className="text-gray-700">Regression</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Preprocessed Data Preview */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">
          Preprocessed Data Preview
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                {Object.keys(preprocessedData.preview[0] || {}).map((col) => (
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
              {preprocessedData.preview.slice(0, 5).map((row: any, idx: number) => (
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

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-green-50 rounded-lg border border-green-200 p-4">
          <p className="text-sm text-green-600">Duplicates Removed</p>
          <p className="text-2xl font-bold text-green-900">
            {preprocessedData.stats.duplicates_removed}
          </p>
        </div>
        <div className="bg-yellow-50 rounded-lg border border-yellow-200 p-4">
          <p className="text-sm text-yellow-600">Missing Values Filled</p>
          <p className="text-2xl font-bold text-yellow-900">
            {preprocessedData.stats.missing_values_filled}
          </p>
        </div>
      </div>

      {/* Train Button */}
      <button
        onClick={handleTrain}
        disabled={loading || !targetColumn}
        className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors font-medium"
      >
        {loading ? (
          <>
            <Loader className="w-5 h-5 animate-spin" />
            Training Model...
          </>
        ) : (
          <>
            <Zap className="w-5 h-5" />
            Train Model
          </>
        )}
      </button>
    </div>
  );
}
