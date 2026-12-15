import React, { useState } from 'react';
import { Layers, Plus, Trash2, Sparkles } from 'lucide-react';
import { validateApplication } from '../../utils/validation';
import { StatusBadge } from '../common/StatusBadge';

const INITIAL_APP_FORM = {
  name: '',
  id: '',
  requestCount: 4,
  priority: 3,
  accessPattern: 'Random',
  requestType: 'Mixed',
};

export function ApplicationConfigPanel({
  applications,
  onAddApplication,
  onRemoveApplication,
  onGenerateFromApps,
}) {
  const [form, setForm] = useState(INITIAL_APP_FORM);
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const candidate = {
      ...form,
      name: form.name.trim(),
      id: form.id.trim().toUpperCase(),
      requestCount: Number(form.requestCount),
      priority: Number(form.priority),
    };
    const result = validateApplication(candidate, applications);
    setErrors(result.errors);
    if (!result.valid) return;

    onAddApplication(candidate);
    setForm(INITIAL_APP_FORM);
    setErrors({});
  };

  return (
    <section className="lab-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 pb-4 dark:border-lab-border">
        <div className="flex items-center gap-2.5">
          <div className="rounded-lg bg-olive-100 p-2 text-olive-700 dark:bg-olive-900/50 dark:text-olive-300">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-olive-900 dark:text-sand-50">
              Application Workloads
            </h3>
            <p className="text-xs text-olive-500 dark:text-olive-400">
              Define multiple applications competing for disk I/O with distinct access patterns.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onGenerateFromApps}
          disabled={applications.length === 0}
          className="lab-btn-primary text-xs"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Generate Multi-App Queue
        </button>
      </div>

      {/* Add Application Form */}
      <form
        onSubmit={handleSubmit}
        className="mt-5 grid grid-cols-1 gap-3 rounded-lg border border-sand-200 bg-sand-100/70 p-4 sm:grid-cols-2 lg:grid-cols-6 dark:border-lab-border dark:bg-lab-dark"
      >
        <div className="lg:col-span-2">
          <label className="mb-1 block text-xs font-medium text-olive-800 dark:text-sand-200">
            Application Name
          </label>
          <input
            type="text"
            placeholder="e.g. Database Engine"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="lab-input"
          />
          {errors.name && <p className="mt-1 text-[11px] text-red-600">{errors.name}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-olive-800 dark:text-sand-200">
            App ID
          </label>
          <input
            type="text"
            placeholder="APP-04"
            value={form.id}
            onChange={(e) => setForm({ ...form, id: e.target.value })}
            className="lab-input font-mono uppercase"
          />
          {errors.id && <p className="mt-1 text-[11px] text-red-600">{errors.id}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-olive-800 dark:text-sand-200">
            Requests
          </label>
          <input
            type="number"
            min="1"
            max="100"
            value={form.requestCount}
            onChange={(e) => setForm({ ...form, requestCount: e.target.value })}
            className="lab-input font-mono"
          />
          {errors.requestCount && (
            <p className="mt-1 text-[11px] text-red-600">{errors.requestCount}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-olive-800 dark:text-sand-200">
            Priority (1-5)
          </label>
          <select
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })}
            className="lab-input"
          >
            <option value={5}>5 - Critical</option>
            <option value={4}>4 - High</option>
            <option value={3}>3 - Normal</option>
            <option value={2}>2 - Low</option>
            <option value={1}>1 - Background</option>
          </select>
        </div>

        <div className="flex flex-col justify-between gap-2">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-olive-800 dark:text-sand-200">
                Pattern
              </label>
              <select
                value={form.accessPattern}
                onChange={(e) => setForm({ ...form, accessPattern: e.target.value })}
                className="lab-input px-2 text-xs"
              >
                <option value="Random">Random</option>
                <option value="Sequential">Sequential</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-olive-800 dark:text-sand-200">
                I/O Type
              </label>
              <select
                value={form.requestType}
                onChange={(e) => setForm({ ...form, requestType: e.target.value })}
                className="lab-input px-2 text-xs"
              >
                <option value="Mixed">Mixed</option>
                <option value="Read">Read</option>
                <option value="Write">Write</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-end sm:col-span-2 lg:col-span-6">
          <button type="submit" className="lab-btn-secondary text-xs">
            <Plus className="h-3.5 w-3.5" />
            Add Application
          </button>
        </div>
      </form>

      {/* Applications Table */}
      <div className="mt-5 overflow-x-auto">
        {applications.length === 0 ? (
          <p className="py-6 text-center text-xs text-olive-500 dark:text-olive-400">
            No applications configured. Add an application above to generate multi-app workloads.
          </p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-sand-200 text-olive-500 dark:border-lab-border dark:text-olive-400">
                <th className="pb-2.5 font-medium">App ID</th>
                <th className="pb-2.5 font-medium">Name</th>
                <th className="pb-2.5 font-medium">Requests</th>
                <th className="pb-2.5 font-medium">Priority</th>
                <th className="pb-2.5 font-medium">Pattern</th>
                <th className="pb-2.5 font-medium">I/O Type</th>
                <th className="pb-2.5 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200 dark:divide-lab-border">
              {applications.map((app) => (
                <tr key={app.id} className="text-olive-900 dark:text-sand-100">
                  <td className="py-2.5 font-mono font-semibold">{app.id}</td>
                  <td className="py-2.5">{app.name}</td>
                  <td className="py-2.5 font-mono">{app.requestCount}</td>
                  <td className="py-2.5 font-mono">P{app.priority}</td>
                  <td className="py-2.5">
                    <StatusBadge variant="neutral">{app.accessPattern}</StatusBadge>
                  </td>
                  <td className="py-2.5">
                    <StatusBadge
                      variant={
                        app.requestType === 'Read'
                          ? 'read'
                          : app.requestType === 'Write'
                            ? 'write'
                            : 'olive'
                      }
                    >
                      {app.requestType}
                    </StatusBadge>
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => onRemoveApplication(app.id)}
                      className="rounded p-1 text-olive-500 hover:bg-red-50 hover:text-red-600 dark:text-olive-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                      aria-label={`Remove ${app.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
