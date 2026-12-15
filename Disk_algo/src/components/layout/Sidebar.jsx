import React from 'react';
import { LayoutDashboard, Sliders, Cpu, Layers, FileSpreadsheet, X } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, desc: 'Overview & history' },
  { id: 'config', label: 'Configuration', icon: Sliders, desc: 'Disk & applications' },
  { id: 'simulator', label: 'Simulator', icon: Cpu, desc: '6 algorithms & charts' },
  { id: 'multiapp', label: 'Multi-App & Fairness', icon: Layers, desc: 'Priority, aging & AI advisor' },
  { id: 'reports', label: 'Reports', icon: FileSpreadsheet, desc: 'CSV export & history' },
];

export function Sidebar({ activeTab, onSelectTab, mobileOpen, onCloseMobile }) {
  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-1.5">
        <div className="mb-3 px-2 text-[11px] font-semibold uppercase tracking-wider text-olive-500 dark:text-olive-400">
          Workspace
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                isActive
                  ? 'bg-olive-600 text-sand-50 dark:bg-olive-500 dark:text-lab-dark'
                  : 'text-olive-800 hover:bg-sand-200/80 dark:text-sand-200 dark:hover:bg-lab-border/60'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-medium leading-tight">{item.label}</div>
                <div
                  className={`truncate text-[11px] ${
                    isActive
                      ? 'text-sand-200 dark:text-lab-dark/80'
                      : 'text-olive-500 dark:text-olive-400'
                  }`}
                >
                  {item.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="rounded-lg border border-sand-300 bg-sand-100 p-3 text-xs text-olive-700 dark:border-lab-border dark:bg-lab-dark dark:text-sand-300">
        <div className="font-semibold text-olive-900 dark:text-sand-100">
          Problem Statement 14
        </div>
        <p className="mt-1 leading-relaxed text-olive-600 dark:text-olive-300">
          Disk Scheduling Optimization. Phase 1 covers core configuration, request generation, FCFS &amp; SSTF.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-sand-300 bg-sand-50 lg:block dark:border-lab-border dark:bg-lab-surface">
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 flex-col bg-sand-50 shadow-xl dark:bg-lab-surface">
            <div className="flex h-16 items-center justify-between border-b border-sand-300 px-4 dark:border-lab-border">
              <span className="font-semibold text-olive-900 dark:text-sand-50">DiskLab Menu</span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-lg p-1.5 text-olive-600 hover:bg-sand-200 dark:text-sand-300 dark:hover:bg-lab-border"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{navContent}</div>
          </aside>
        </div>
      )}
    </>
  );
}
