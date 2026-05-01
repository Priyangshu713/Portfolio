import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, AlertCircle, Wand2, RefreshCw, Activity, Database, Settings, Upload, FileJson, FileSpreadsheet, Trash2, Eye, EyeOff, Pencil, CheckCircle2, Table2 } from 'lucide-react';
import { InsightLabConfig, InsightLabDataRow, getInsightLabConfig, getInsightLabData, saveInsightLabConfig, saveInsightLabData, DEFAULT_LAB_CONFIG, DEFAULT_LAB_DATA, detectSchema, DetectedColumn, parseCSV } from '../../lib/insightLabStorage';

const InsightLabManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'config' | 'data'>('config');
  const [config, setConfig] = useState<InsightLabConfig>(DEFAULT_LAB_CONFIG);
  const [data, setData] = useState<InsightLabDataRow[]>(DEFAULT_LAB_DATA);
  const [dataJson, setDataJson] = useState<string>('');
  const [showRawEditor, setShowRawEditor] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dataError, setDataError] = useState<string>('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  
  // Column label editing
  const [editingLabel, setEditingLabel] = useState<string | null>(null);
  const [editLabelValue, setEditLabelValue] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [configData, rowsData] = await Promise.all([
        getInsightLabConfig(),
        getInsightLabData()
      ]);
      setConfig(configData);
      setData(rowsData);
      setDataJson(JSON.stringify(rowsData, null, 2));
      setLoading(false);
    };
    load();
  }, []);

  const schema = useMemo(() => detectSchema(data, config), [data, config]);

  const handleSaveConfig = async () => {
    setSaving(true);
    const success = await saveInsightLabConfig(config);
    setSaving(false);
    if (success) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  const handleSaveData = async () => {
    try {
      setDataError('');
      let dataToSave = data;
      
      if (showRawEditor) {
        const parsedData = JSON.parse(dataJson) as InsightLabDataRow[];
        if (!Array.isArray(parsedData)) throw new Error("Data must be a JSON array.");
        dataToSave = parsedData;
        setData(parsedData);
      }
      
      setSaving(true);
      const success = await saveInsightLabData(dataToSave);
      setSaving(false);
      
      if (success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (e: any) {
      setDataError(e.message || "Invalid JSON format");
    }
  };

  const resetToDefaultConfig = () => {
    if (confirm("Reset configuration to default?")) {
      setConfig(DEFAULT_LAB_CONFIG);
    }
  };

  const resetToDefaultData = () => {
    if (confirm("Reset data engine to default sample dataset?")) {
      setData(DEFAULT_LAB_DATA);
      setDataJson(JSON.stringify(DEFAULT_LAB_DATA, null, 2));
      setDataError('');
      setUploadSuccess('');
    }
  };

  // ─── File Upload Handler ──────────────────────────────────────────
  const handleFileUpload = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        let parsed: InsightLabDataRow[];

        if (file.name.endsWith('.csv')) {
          parsed = parseCSV(content);
        } else {
          parsed = JSON.parse(content);
          if (!Array.isArray(parsed)) throw new Error("JSON must be an array of objects.");
        }

        if (parsed.length === 0) throw new Error("File contains no data rows.");

        setData(parsed);
        setDataJson(JSON.stringify(parsed, null, 2));
        setDataError('');
        setUploadSuccess(`✓ Loaded ${parsed.length} rows with ${Object.keys(parsed[0]).length} columns from ${file.name}`);
        setTimeout(() => setUploadSuccess(''), 5000);
      } catch (err: any) {
        setDataError(`Failed to parse ${file.name}: ${err.message}`);
      }
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && (file.name.endsWith('.csv') || file.name.endsWith('.json'))) {
      handleFileUpload(file);
    } else {
      setDataError("Please upload a .csv or .json file.");
    }
  }, [handleFileUpload]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
    e.target.value = '';
  }, [handleFileUpload]);

  // ─── Column Controls ──────────────────────────────────────────────
  const toggleColumnHidden = (colKey: string) => {
    setConfig(prev => {
      const hidden = new Set(prev.hiddenColumns || []);
      if (hidden.has(colKey)) {
        hidden.delete(colKey);
      } else {
        hidden.add(colKey);
      }
      return { ...prev, hiddenColumns: Array.from(hidden) };
    });
  };

  const saveColumnLabel = (colKey: string) => {
    setConfig(prev => ({
      ...prev,
      columnLabels: { ...(prev.columnLabels || {}), [colKey]: editLabelValue }
    }));
    setEditingLabel(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  const allColumns = data.length > 0 ? Object.keys(data[0]) : [];
  const hiddenSet = new Set(config.hiddenColumns || []);

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Activity className="text-primary-500" size={28} />
            Insight Lab Manager
          </h1>
          <p className="text-gray-500 mt-2">Upload any dataset (CSV/JSON) and the dashboard auto-generates filters, KPIs, and charts.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200 pb-px">
        <button
          onClick={() => setActiveTab('config')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-sm font-medium transition-colors ${
            activeTab === 'config'
              ? 'bg-white border-x border-t border-gray-200 text-primary-600 -mb-px'
              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50 border-transparent'
          }`}
        >
          <Settings size={16} />
          Configuration
        </button>
        <button
          onClick={() => setActiveTab('data')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-sm font-medium transition-colors ${
            activeTab === 'data'
              ? 'bg-white border-x border-t border-gray-200 text-primary-600 -mb-px'
              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50 border-transparent'
          }`}
        >
          <Database size={16} />
          Data Engine
        </button>
      </div>

      {/* Content */}
      <div className="bg-white rounded-b-xl rounded-tr-xl border border-gray-200 p-6 shadow-sm">
        <AnimatePresence mode="wait">
          
          {/* Config Tab */}
          {activeTab === 'config' && (
            <motion.div
              key="config"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {/* Header Actions */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="relative inline-flex items-center cursor-pointer" onClick={() => setConfig({ ...config, isEnabled: !config.isEnabled })}>
                    <div className={`w-11 h-6 rounded-full transition-colors ${config.isEnabled ? 'bg-primary-500' : 'bg-gray-200'}`}>
                      <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${config.isEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
                    </div>
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-gray-900">Enable Insight Lab</h2>
                    <p className="text-xs text-gray-500">Toggle visibility on the main portfolio</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button onClick={resetToDefaultConfig} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                    <RefreshCw size={12} /> Reset Config
                  </button>
                  <button
                    onClick={handleSaveConfig}
                    disabled={saving}
                    className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg shadow-sm transition-colors"
                  >
                    <Save size={14} /> {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Config'}
                  </button>
                </div>
              </div>

              {/* Grid of Cards */}
              <div className="grid md:grid-cols-2 gap-6">
                
                {/* Normal Mode Card */}
                <div className="p-5 bg-gray-50 border border-gray-100 rounded-xl space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Activity size={16} className="text-primary-500" />
                    <h3 className="font-bold text-gray-900">Normal Mode Content</h3>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wider">Title</label>
                    <input
                      type="text"
                      value={config.title}
                      onChange={e => setConfig({ ...config, title: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 bg-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wider">Subtitle</label>
                    <textarea
                      rows={3}
                      value={config.subtitle}
                      onChange={e => setConfig({ ...config, subtitle: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 bg-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none resize-none text-sm leading-relaxed"
                    />
                  </div>
                </div>

                {/* Fun Mode Card */}
                <div className="p-5 bg-purple-50 border border-purple-100 rounded-xl space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Wand2 size={16} className="text-purple-500" />
                    <h3 className="font-bold text-gray-900">Fun Mode Content (Music Active)</h3>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wider">Title</label>
                    <input
                      type="text"
                      value={config.funTitle}
                      onChange={e => setConfig({ ...config, funTitle: e.target.value })}
                      className="w-full px-3 py-2 border border-purple-200 bg-white rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wider">Subtitle</label>
                    <textarea
                      rows={3}
                      value={config.funSubtitle}
                      onChange={e => setConfig({ ...config, funSubtitle: e.target.value })}
                      className="w-full px-3 py-2 border border-purple-200 bg-white rounded-lg focus:ring-2 focus:ring-purple-500 outline-none resize-none text-sm leading-relaxed"
                    />
                  </div>
                </div>

                {/* Demo URL */}
                <div className="md:col-span-2 p-5 bg-white border border-gray-200 rounded-xl flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                  <div className="flex-1 w-full">
                    <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wider">Full Dashboard Demo URL</label>
                    <input
                      type="text"
                      value={config.demoUrl}
                      onChange={e => setConfig({ ...config, demoUrl: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                      placeholder="https://..."
                    />
                  </div>
                  <div className="text-xs text-gray-400 max-w-xs sm:text-right">
                    Button at the bottom of the Insight Lab linking to your full Streamlit/PowerBI dashboard.
                  </div>
                </div>

                {/* Column Configuration */}
                {schema.length > 0 && (
                  <div className="md:col-span-2 p-5 bg-gray-50 border border-gray-100 rounded-xl">
                    <div className="flex items-center gap-2 mb-4">
                      <Table2 size={16} className="text-primary-500" />
                      <h3 className="font-bold text-gray-900">Column Display</h3>
                      <span className="text-xs text-gray-400 ml-auto">{schema.length} active columns</span>
                    </div>
                    <div className="space-y-2">
                      {allColumns.map(colKey => {
                        const isHidden = hiddenSet.has(colKey);
                        const col = schema.find(c => c.key === colKey);
                        const displayLabel = config.columnLabels?.[colKey] || colKey;
                        const isEditing = editingLabel === colKey;
                        
                        return (
                          <div key={colKey} className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${isHidden ? 'bg-gray-100 opacity-50' : 'bg-white border border-gray-100'}`}>
                            <button onClick={() => toggleColumnHidden(colKey)} className="shrink-0" title={isHidden ? 'Show column' : 'Hide column'}>
                              {isHidden ? <EyeOff size={14} className="text-gray-400" /> : <Eye size={14} className="text-emerald-500" />}
                            </button>
                            
                            {isEditing ? (
                              <div className="flex items-center gap-2 flex-1">
                                <input
                                  type="text"
                                  value={editLabelValue}
                                  onChange={e => setEditLabelValue(e.target.value)}
                                  onKeyDown={e => e.key === 'Enter' && saveColumnLabel(colKey)}
                                  className="flex-1 px-2 py-1 text-sm border border-primary-300 rounded focus:ring-1 focus:ring-primary-500 outline-none"
                                  autoFocus
                                />
                                <button onClick={() => saveColumnLabel(colKey)} className="text-primary-500 hover:text-primary-700">
                                  <CheckCircle2 size={16} />
                                </button>
                              </div>
                            ) : (
                              <>
                                <span className="text-sm font-medium text-gray-900 flex-1">{displayLabel}</span>
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gray-100 text-gray-500">
                                  {col?.type || (isHidden ? 'hidden' : '?')}
                                </span>
                                <button onClick={() => { setEditingLabel(colKey); setEditLabelValue(displayLabel); }} className="text-gray-400 hover:text-gray-600" title="Rename">
                                  <Pencil size={12} />
                                </button>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-[10px] text-gray-400 mt-3">Hide columns to remove them from filters and KPIs. Rename columns to change their display labels. Save Config to persist.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Data Tab */}
          {activeTab === 'data' && (
            <motion.div
              key="data"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Data Engine</h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Upload any CSV or JSON file. The dashboard auto-detects columns and generates filters + KPIs.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={resetToDefaultData} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                    <Wand2 size={12} /> Reset Data
                  </button>
                  <button
                    onClick={handleSaveData}
                    disabled={saving}
                    className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg shadow-sm transition-colors disabled:opacity-60"
                  >
                    <Save size={14} /> {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Data'}
                  </button>
                </div>
              </div>

              {/* Upload Zone */}
              <div
                className="relative border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center hover:border-primary-300 transition-colors cursor-pointer group"
                onDragOver={e => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => document.getElementById('insight-file-input')?.click()}
              >
                <input
                  id="insight-file-input"
                  type="file"
                  accept=".csv,.json"
                  onChange={handleFileInput}
                  className="hidden"
                />
                <div className="w-14 h-14 rounded-2xl bg-primary-50 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary-100 transition-colors">
                  <Upload size={24} className="text-primary-500" />
                </div>
                <p className="text-sm font-bold text-gray-900 mb-1">Drop a CSV or JSON file here</p>
                <p className="text-xs text-gray-500">or click to browse • Supports any tabular data shape</p>
                <div className="flex items-center justify-center gap-4 mt-4">
                  <span className="flex items-center gap-1.5 text-[10px] font-medium text-gray-400 uppercase tracking-wider">
                    <FileSpreadsheet size={12} /> .csv
                  </span>
                  <span className="flex items-center gap-1.5 text-[10px] font-medium text-gray-400 uppercase tracking-wider">
                    <FileJson size={12} /> .json
                  </span>
                </div>
              </div>

              {/* Status Messages */}
              {uploadSuccess && (
                <div className="p-3 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg flex items-center gap-2 text-sm font-medium">
                  <CheckCircle2 size={16} />
                  {uploadSuccess}
                </div>
              )}
              {dataError && (
                <div className="p-3 bg-red-50 text-red-600 border border-red-200 rounded-lg flex items-center gap-2 text-sm font-medium">
                  <AlertCircle size={16} />
                  {dataError}
                </div>
              )}

              {/* Schema Preview */}
              {schema.length > 0 && (
                <div className="p-5 bg-gray-50 border border-gray-100 rounded-xl">
                  <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <Table2 size={14} className="text-primary-500" />
                    Detected Schema
                    <span className="text-xs text-gray-400 font-normal ml-auto">{data.length} rows • {schema.length} columns</span>
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                    {schema.map(col => (
                      <div key={col.key} className="px-3 py-2.5 bg-white rounded-lg border border-gray-100">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                            col.type === 'number' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
                          }`}>
                            {col.type === 'number' ? 'NUM' : 'STR'}
                          </span>
                          <span className="text-xs font-bold text-gray-900 truncate">{col.label}</span>
                        </div>
                        <p className="text-[10px] text-gray-400">
                          {col.type === 'string' ? `${col.uniqueValues?.length || 0} unique values` : 'Metric / KPI'}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Data Preview Table */}
              {data.length > 0 && (
                <div className="border border-gray-100 rounded-xl overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-100">
                    <h3 className="text-sm font-bold text-gray-900">Data Preview (first 5 rows)</h3>
                    <button
                      onClick={() => setShowRawEditor(!showRawEditor)}
                      className="text-xs font-medium text-primary-600 hover:text-primary-700 transition-colors"
                    >
                      {showRawEditor ? 'Hide Raw JSON' : 'Show Raw JSON'}
                    </button>
                  </div>
                  
                  {!showRawEditor ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-gray-50/50">
                            {allColumns.map(col => (
                              <th key={col} className="px-4 py-2 text-left text-[10px] font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap border-b border-gray-100">
                                {config.columnLabels?.[col] || col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {data.slice(0, 5).map((row, i) => (
                            <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/50">
                              {allColumns.map(col => (
                                <td key={col} className="px-4 py-2 text-gray-700 whitespace-nowrap font-mono text-xs">
                                  {typeof row[col] === 'number' ? row[col].toLocaleString() : String(row[col] ?? '')}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="h-[400px] bg-gray-950 overflow-hidden">
                      <textarea
                        value={dataJson}
                        onChange={e => { setDataJson(e.target.value); setDataError(''); }}
                        className="w-full h-full p-4 font-mono text-sm text-green-400 bg-transparent outline-none resize-none leading-relaxed"
                        spellCheck={false}
                      />
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};

export default InsightLabManager;
