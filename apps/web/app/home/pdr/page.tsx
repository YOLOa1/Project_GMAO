'use client';

import React, { useState } from 'react';
import * as TabsModule from '@kit/ui/tabs';
import { AlertCircle, CheckCircle, Loader } from 'lucide-react';
import {
  UploadSection,
  PreprocessSection,
  TrainingSection,
  PredictionSection,
} from './components';

const { Tabs, TabsContent, TabsList, TabsTrigger } = TabsModule;

interface DatasetInfo {
  preview: Record<string, any>[];
  column_types: Record<string, string>;
  rows: number;
  columns: number;
}

interface PreprocessedData {
  preview: Record<string, any>[];
  stats: {
    duplicates_removed: number;
    missing_values_filled: number;
  };
}

interface ModelInfo {
  model_id: string;
  metrics: Record<string, number>;
  task_type: 'classification' | 'regression';
  features: string[];
  target: string;
}

export default function PDRPage() {
  const [currentStep, setCurrentStep] = useState('upload');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Upload state
  const [dataset, setDataset] = useState<DatasetInfo | null>(null);

  // Preprocess state
  const [preprocessed, setPreprocessed] = useState<PreprocessedData | null>(null);

  // Training state
  const [model, setModel] = useState<ModelInfo | null>(null);
  const [targetColumn, setTargetColumn] = useState('');
  const [taskType, setTaskType] = useState<'classification' | 'regression'>('classification');

  const showError = (message: string) => {
    setError(message);
    setTimeout(() => setError(null), 5000);
  };

  const showSuccess = (message: string) => {
    setSuccess(message);
    setTimeout(() => setSuccess(null), 3000);
  };

  const handleUploadComplete = (data: DatasetInfo) => {
    setDataset(data);
    setPreprocessed(null);
    setModel(null);
    setError(null);
    showSuccess('Dataset uploaded successfully!');
    setCurrentStep('preprocess');
  };

  const handlePreprocessComplete = (data: PreprocessedData) => {
    setPreprocessed(data);
    showSuccess('Data preprocessed successfully!');
    setCurrentStep('training');
  };

  const handleTrainingComplete = (modelData: ModelInfo) => {
    setModel(modelData);
    showSuccess('Model trained successfully!');
    setCurrentStep('prediction');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Predictive Data Recognition
          </h1>
          <p className="text-lg text-gray-600">
            Upload, preprocess, train ML models, and make predictions
          </p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-red-900">Error</p>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-green-700">{success}</p>
          </div>
        )}

        {/* Tabs */}
        <Tabs value={currentStep} onValueChange={setCurrentStep} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="upload">1. Upload</TabsTrigger>
            <TabsTrigger value="preprocess" disabled={!dataset}>
              2. Preprocess
            </TabsTrigger>
            <TabsTrigger value="training" disabled={!preprocessed}>
              3. Train
            </TabsTrigger>
            <TabsTrigger value="prediction" disabled={!model}>
              4. Predict
            </TabsTrigger>
          </TabsList>

          {/* Upload Tab */}
          <TabsContent value="upload" className="space-y-6">
            <UploadSection
              onComplete={handleUploadComplete}
              onError={showError}
              loading={loading}
              setLoading={setLoading}
            />
          </TabsContent>

          {/* Preprocess Tab */}
          <TabsContent value="preprocess" className="space-y-6">
            {dataset && (
              <PreprocessSection
                dataset={dataset}
                onComplete={handlePreprocessComplete}
                onError={showError}
                loading={loading}
                setLoading={setLoading}
              />
            )}
          </TabsContent>

          {/* Training Tab */}
          <TabsContent value="training" className="space-y-6">
            {preprocessed && dataset && (
              <TrainingSection
                dataset={dataset}
                preprocessedData={preprocessed}
                targetColumn={targetColumn}
                setTargetColumn={setTargetColumn}
                taskType={taskType}
                setTaskType={setTaskType}
                onComplete={handleTrainingComplete}
                onError={showError}
                loading={loading}
                setLoading={setLoading}
              />
            )}
          </TabsContent>

          {/* Prediction Tab */}
          <TabsContent value="prediction" className="space-y-6">
            {model && (
              <PredictionSection
                model={model}
                dataset={dataset}
                onError={showError}
                loading={loading}
                setLoading={setLoading}
              />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
