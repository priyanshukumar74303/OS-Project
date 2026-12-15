import React, { useState } from 'react';
import { Plus, Shuffle, ListOrdered, Layers, Trash2, ListPlus } from 'lucide-react';
import { validateRequest, parseCylinderList } from '../../utils/validation';
import { StatusBadge } from '../common/StatusBadge';

export function RequestQueuePanel({
  diskConfig,
  applications,
  requestQueue,
  onSetQueue,
  onGenerateRandom,
  onGenerateSequential,
  onGenerateMultiApp,
}) {
  const [manualReq, setManualReq] = useState({
    cylinder: '',
    arrivalTime: 0,
    appId: applications[0]?.id || 'SYS-01',
    type: 'Read',
    priority: 3,
  });
  const [reqErrors, setReqErrors] = useState({});

  const [bulkInput, setBulkInput] = useState('');
  const [bulkError, setBulkError] = useState('');

  const handleAddSingle = (e) => {
    e.preventDefault();
    const candidate = {
      ...manualReq,
      cylinder: Number(manualReq.cylinder),
      arrivalTime: Number(manualReq.arrivalTime),
      priority: Number(manualReq.priority),
      appId: (manualReq.appId || 'SYS-01').trim().toUpperCase(),
    };

    const result = validateRequest(candidate, diskConfig);
    setReqErrors(result.errors);
    if (!result.valid) return;

    const nextId = `REQ-${String(requestQueue.length + 1).padStart(3, '0')}`;
    onSetQueue([...requestQueue, { ...candidate, id: nextId }]);
    setManualReq((prev) => ({ ...prev, cylinder: '' }));
    setReqErrors({});
  };

  const handleBulkAdd = (e) => {
    e.preventDefault();
    const parsed = parseCylinderList(bulkInput, diskConfig);
    if (!parsed.valid) {
      setBulkError(parsed.error);
      return;
    }

    const startIdx = requestQueue.length;
    const newItems = parsed.cylinders.map((cyl, idx) => ({
      id: `REQ-${String(startIdx + idx + 1).padStart(3, '0')}`,
      appId: applications[0]?.id || 'MANUAL',
      cylinder: cyl,
      arrivalTime: 0,
      priority: 3,
      type: 'Read',
    }));

    onSetQueue([...requestQueue, ...newItems]);
    setBulkInput('');
    setBulkError('');
  };

  const handleRemoveRequest = (id) => {
    onSetQueue(requestQueue.filter((r) => r.id !== id));
  };

  return (
    <section className="lab-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 pb-4 dark:border-lab-border">
        <div>
          <h3 className="text-base font-semibold text-olive-900 dark:text-sand-50">
            I/O Request Queue
          </h3>
          <p className="text-xs text-olive-500 dark:text-olive-400">
            Valid cylinder range: <span className="font-mono">{diskConfig.minCylinder}–{diskConfig.maxCylinder}</span> · Queue size: <span className="font-mono">{requestQueue.length}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onGenerateRandom}
            className="lab-btn-secondary text-xs"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Random ({diskConfig.queueSize})
          </button>
          <button
            type="button"
            onClick={onGenerateSequential}
            className="lab-btn-secondary text-xs"
          >
            <ListOrdered className="h-3.5 w-3.5" />
            Sequential ({diskConfig.queueSize})
          </button>
          <button
            type="button"
            onClick={onGenerateMultiApp}
            disabled={applications.length === 0}
            className="lab-btn-secondary text-xs"
          >
            <Layers className="h-3.5 w-3.5" />
            Multi-App
          </button>
          <button
            type="button"
            onClick={() => onSetQueue([])}
            disabled={requestQueue.length === 0}
            className="lab-btn-secondary text-xs text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Manual Entry Forms */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <form
          onSubmit={handleAddSingle}
          className="rounded-lg border border-sand-200 bg-sand-100/70 p-3.5 dark:border-lab-border dark:bg-lab-dark"
        >
          <div className="mb-2.5 text-xs font-semibold text-olive-800 dark:text-sand-200">
            Add Single Request
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            <div>
              <label className="mb-1 block text-[11px] text-olive-600 dark:text-olive-400">
                Cylinder
              </label>
              <input
                type="number"
                placeholder={`${diskConfig.minCylinder}-${diskConfig.maxCylinder}`}
                value={manualReq.cylinder}
                onChange={(e) => setManualReq({ ...manualReq, cylinder: e.target.value })}
                className="lab-input font-mono text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-olive-600 dark:text-olive-400">
                Arrival (ms)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={manualReq.arrivalTime}
                onChange={(e) => setManualReq({ ...manualReq, arrivalTime: e.target.value })}
                className="lab-input font-mono text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-olive-600 dark:text-olive-400">
                App ID
              </label>
              <input
                type="text"
                value={manualReq.appId}
                onChange={(e) => setManualReq({ ...manualReq, appId: e.target.value })}
                className="lab-input font-mono text-xs uppercase"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-olive-600 dark:text-olive-400">
                Type
              </label>
              <select
                value={manualReq.type}
                onChange={(e) => setManualReq({ ...manualReq, type: e.target.value })}
                className="lab-input px-2 text-xs"
              >
                <option value="Read">Read</option>
                <option value="Write">Write</option>
              </select>
            </div>
            <div className="flex items-end">
              <button type="submit" className="lab-btn-primary w-full py-2 text-xs">
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </div>
          {(reqErrors.cylinder || reqErrors.arrivalTime || reqErrors.appId) && (
            <p className="mt-2 text-[11px] text-red-600 dark:text-red-400">
              {reqErrors.cylinder || reqErrors.arrivalTime || reqErrors.appId}
            </p>
          )}
        </form>

        <form
          onSubmit={handleBulkAdd}
          className="rounded-lg border border-sand-200 bg-sand-100/70 p-3.5 dark:border-lab-border dark:bg-lab-dark"
        >
          <div className="mb-2.5 text-xs font-semibold text-olive-800 dark:text-sand-200">
            Quick Bulk Cylinder Entry
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. 98, 183, 37, 122, 14, 124, 65, 67"
              value={bulkInput}
              onChange={(e) => {
                setBulkInput(e.target.value);
                setBulkError('');
              }}
              className="lab-input font-mono text-xs"
            />
            <button type="submit" className="lab-btn-secondary shrink-0 text-xs">
              <ListPlus className="h-3.5 w-3.5" />
              Append
            </button>
          </div>
          {bulkError ? (
            <p className="mt-2 text-[11px] text-red-600 dark:text-red-400">{bulkError}</p>
          ) : (
            <p className="mt-2 text-[11px] text-olive-500 dark:text-olive-400">
              Comma or space-separated cylinder numbers (arrival time = 0 ms).
            </p>
          )}
        </form>
      </div>

      {/* Queue Table */}
      <div className="mt-4 max-h-64 overflow-y-auto rounded-lg border border-sand-200 dark:border-lab-border">
        {requestQueue.length === 0 ? (
          <div className="py-8 text-center text-xs text-olive-500 dark:text-olive-400">
            Request queue is empty. Generate requests or enter cylinders manually above.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-sand-100 text-olive-600 dark:bg-lab-dark dark:text-olive-300">
              <tr className="border-b border-sand-200 dark:border-lab-border">
                <th className="px-3 py-2 font-medium">#</th>
                <th className="px-3 py-2 font-medium">Req ID</th>
                <th className="px-3 py-2 font-medium">App ID</th>
                <th className="px-3 py-2 font-medium">Cylinder</th>
                <th className="px-3 py-2 font-medium">Arrival</th>
                <th className="px-3 py-2 font-medium">Type</th>
                <th className="px-3 py-2 font-medium">Priority</th>
                <th className="px-3 py-2 text-right font-medium">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200 bg-white dark:divide-lab-border dark:bg-lab-surface">
              {requestQueue.map((req, idx) => (
                <tr key={req.id} className="text-olive-900 dark:text-sand-100">
                  <td className="px-3 py-2 font-mono text-olive-500">{idx + 1}</td>
                  <td className="px-3 py-2 font-mono font-medium">{req.id}</td>
                  <td className="px-3 py-2 font-mono">{req.appId}</td>
                  <td className="px-3 py-2 font-mono font-semibold">{req.cylinder}</td>
                  <td className="px-3 py-2 font-mono">{req.arrivalTime} ms</td>
                  <td className="px-3 py-2">
                    <StatusBadge variant={req.type === 'Read' ? 'read' : 'write'}>
                      {req.type}
                    </StatusBadge>
                  </td>
                  <td className="px-3 py-2 font-mono">P{req.priority}</td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => handleRemoveRequest(req.id)}
                      className="rounded p-1 text-olive-400 hover:text-red-600 dark:hover:text-red-400"
                      aria-label={`Remove ${req.id}`}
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
