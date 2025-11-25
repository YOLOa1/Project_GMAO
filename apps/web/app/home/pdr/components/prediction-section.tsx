'use client';

import React, { useState } from 'react';
import { Loader, Send } from 'lucide-react';

interface PredictionSectionProps {
  model: any;
  dataset: any;
  onError: (error: string) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
}

export function PredictionSection({
  model,
  dataset,
  onError,
  loading,
  setLoading,
}: PredictionSectionProps) {
  const [inputs, setInputs] = useState<Record<string, any>>({});
  const [prediction, setPrediction] = useState<any>(null);

  // Get unique feature names (exclude generated datetime features)
  const getOriginalFeatures = () => {
    const originalFeatures = new Set<string>();
    const datetimeFeatureSuffixes = [
      '_year', '_month', '_day', '_dayofweek',
      '_month_sin', '_month_cos', '_dayofweek_sin', '_dayofweek_cos',
      '_day_sin', '_day_cos'
    ];

    model.features.forEach((feature: string) => {
      // Check if it's a generated datetime feature
      const isDatetimeFeature = datetimeFeatureSuffixes.some(suffix => feature.endsWith(suffix));
      
      if (isDatetimeFeature) {
        // Extract original column name
        let originalCol = feature;
        for (const suffix of datetimeFeatureSuffixes) {
          if (feature.endsWith(suffix)) {
            originalCol = feature.slice(0, -suffix.length);
            break;
          }
        }
        originalFeatures.add(originalCol);
      } else {
        originalFeatures.add(feature);
      }
    });

    return Array.from(originalFeatures);
  };

  const originalFeatures = getOriginalFeatures();

  const handlePredict = async () => {
    setLoading(true);
    setPrediction(null);

    try {
      const response = await fetch('/api/home/pdr/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model_id: model.model_id,
          inputs,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Prediction failed');
      }

      const result = await response.json();
      setPrediction(result);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Prediction failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Model Info */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Model Information</h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-600">Model ID</p>
            <p className="font-mono text-sm text-gray-900">{model.model_id.slice(0, 8)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Task Type</p>
            <p className="capitalize font-medium text-gray-900">{model.task_type}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Features</p>
            <p className="font-medium text-gray-900">{model.features.length}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Target</p>
            <p className="font-medium text-gray-900">{model.target}</p>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Model Metrics</h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(model.metrics).map(([key, value]: [string, any]) => (
            <div key={key} className="p-4 bg-blue-50 rounded border border-blue-200">
              <p className="text-sm text-blue-600 capitalize">{key.replace(/_/g, ' ')}</p>
              <p className="text-2xl font-bold text-blue-900">
                {typeof value === 'number' ? value.toFixed(3) : value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Prediction Form */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-6">Make Prediction</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {originalFeatures.map((feature: string) => {
            const columnType = dataset?.column_types?.[feature] || 'categorical';
            
            return (
              <div key={feature}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {feature}
                  <span className="text-xs text-gray-500 ml-2">
                    ({columnType})
                  </span>
                </label>

                {columnType === 'numerical' ? (
                  <input
                    type="number"
                    step="any"
                    placeholder="Enter value..."
                    value={inputs[feature] ?? ''}
                    onChange={(e) =>
                      setInputs({ ...inputs, [feature]: parseFloat(e.target.value) || '' })
                    }
                    disabled={loading}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                  />
                ) : columnType === 'datetime' ? (
                  <input
                    type="date"
                    placeholder="Select date..."
                    value={inputs[feature] ?? ''}
                    onChange={(e) => setInputs({ ...inputs, [feature]: e.target.value })}
                    disabled={loading}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                  />
                ) : (
                  <input
                    type="text"
                    placeholder="Enter value..."
                    value={inputs[feature] ?? ''}
                    onChange={(e) => setInputs({ ...inputs, [feature]: e.target.value })}
                    disabled={loading}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                  />
                )}
              </div>
            );
          })}
        </div>

        <button
          onClick={handlePredict}
          disabled={loading || originalFeatures.some((f: string) => inputs[f] === undefined || inputs[f] === '')}
          className="mt-6 w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors font-medium"
        >
          {loading ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              Making prediction...
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              Get Prediction
            </>
          )}
        </button>
      </div>

      {/* Prediction Result */}
      {prediction && (
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-200 p-6">
          <h3 className="text-xl font-semibold text-green-900 mb-4">Prediction Result</h3>

          <div className="text-5xl font-bold text-green-600 mb-4">
            {typeof prediction.prediction === 'number'
              ? model.task_type === 'regression'
                ? prediction.prediction.toFixed(2)
                : prediction.prediction
              : prediction.prediction}
          </div>

          {prediction.probabilities && (
            <div className="mt-6 pt-6 border-t border-green-200">
              <p className="text-sm font-medium text-green-900 mb-3">Class Probabilities</p>
              <div className="space-y-2">
                {prediction.classes.map((cls: string, idx: number) => (
                  <div key={cls} className="flex items-center gap-3">
                    <span className="w-24 text-sm font-medium text-gray-700">{cls}</span>
                    <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500 transition-all"
                        style={{
                          width: `${(prediction.probabilities[idx] * 100).toFixed(0)}%`,
                        }}
                      />
                    </div>
                    <span className="w-12 text-sm text-right text-gray-700">
                      {(prediction.probabilities[idx] * 100).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
