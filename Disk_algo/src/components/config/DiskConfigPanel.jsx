import React, { useState, useEffect } from 'react';
import { HardDrive, RotateCcw, CheckCircle2 } from 'lucide-react';
import { validateDiskConfig } from '../../utils/validation';

export function DiskConfigPanel({ diskConfig, defaultConfig, onSaveConfig }) {
  const [form, setForm] = useState(diskConfig);
  const [errors, setErrors] = useState({});
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setForm(diskConfig);
  }, [diskConfig]);

  const handleChange = (field, rawValue) => {
    const updated = { ...form, [field]: rawValue };
    setForm(updated);
    const result = validateDiskConfig(updated);
    setErrors(result.errors);
    setSavedNotice(false);
  };

  const handleApply = (e) => {
    e.preventDefault();
    const numericConfig = {
      totalCylinders: Number(form.totalCylinders),
      minCylinder: Number(form.minCylinder),
      maxCylinder: Number(form.maxCylinder),
      initialHead: Number(form.initialHead),
      rpm: Number(form.rpm),
      seekTimePerCylinder: Number(form.seekTimePerCylinder),
      transferRate: Number(form.transferRate),
      queueSize: Number(form.queueSize),
    };
    const result = validateDiskConfig(numericConfig);
    setErrors(result.errors);
    if (!result.valid) return;

    onSaveConfig(numericConfig);
    setSavedNotice(true);
  };

  const handleReset = () => {
    setForm(defaultConfig);
    setErrors({});
    onSaveConfig(defaultConfig);
    setSavedNotice(true);
  };

  const fields = [
    { key: 'totalCylinders', label: 'Total Cylinders', step: '1', hint: '10 – 10,000' },
    { key: 'initialHead', label: 'Initial Head Position', step: '1', hint: 'Within min–max bounds' },
    { key: 'minCylinder', label: 'Minimum Cylinder', step: '1', hint: '>= 0' },
    { key: 'maxCylinder', label: 'Maximum Cylinder', step: '1', hint: '< Total Cylinders' },
    { key: 'rpm', label: 'Disk RPM', step: '100', hint: 'e.g. 5400, 7200, 10000' },
    { key: 'seekTimePerCylinder', label: 'Avg Seek Time / Cylinder (ms)', step: '0.01', hint: 'e.g. 0.1 ms' },
    { key: 'transferRate', label: 'Disk Transfer Rate (MB/s)', step: '1', hint: 'e.g. 150 MB/s' },
    { key: 'queueSize', label: 'Default Request Queue Size', step: '1', hint: '1 – 200 requests' },
  ];

  return (
    <section className="lab-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 pb-4 dark:border-lab-border">
        <div className="flex items-center gap-2.5">
          <div className="rounded-lg bg-olive-100 p-2 text-olive-700 dark:bg-olive-900/50 dark:text-olive-300">
            <HardDrive className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-olive-900 dark:text-sand-50">
              Disk Hardware Parameters
            </h3>
            <p className="text-xs text-olive-500 dark:text-olive-400">
              Configure physical disk geometry, timing, and queue capacity.
            </p>
          </div>
        </div>
        <button type="button" onClick={handleReset} className="lab-btn-secondary text-xs">
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Defaults
        </button>
      </div>

      <form onSubmit={handleApply} className="mt-5 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {fields.map(({ key, label, step, hint }) => (
            <div key={key}>
              <label className="mb-1 block text-xs font-medium text-olive-800 dark:text-sand-200">
                {label}
              </label>
              <input
                type="number"
                step={step}
                value={form[key]}
                onChange={(e) => handleChange(key, e.target.value)}
                className={`lab-input font-mono ${
                  errors[key] ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''
                }`}
              />
              {errors[key] ? (
                <p className="mt-1 text-[11px] text-red-600 dark:text-red-400">{errors[key]}</p>
              ) : (
                <p className="mt-1 text-[11px] text-olive-500 dark:text-olive-400">{hint}</p>
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand-200 pt-4 dark:border-lab-border">
          <div className="text-xs text-olive-600 dark:text-olive-300">
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Disk configuration applied.
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={Object.keys(errors).length > 0}
            className="lab-btn-primary"
          >
            Apply Disk Configuration
          </button>
        </div>
      </form>
    </section>
  );
}
