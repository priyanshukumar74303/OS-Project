import React from 'react';
import { HardDrive, Moon, Sun, Menu } from 'lucide-react';

export function Header({ theme, onToggleTheme, diskConfig, queueLength, onOpenMobileNav }) {
  return (
    <header className="sticky top-0 z-30 border-b border-sand-300 bg-sand-50/95 backdrop-blur-sm dark:border-lab-border dark:bg-lab-surface/95">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileNav}
            className="rounded-lg p-2 text-olive-700 hover:bg-sand-200 lg:hidden dark:text-sand-200 dark:hover:bg-lab-border"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-olive-600 text-sand-50 dark:bg-olive-500 dark:text-lab-dark">
              <HardDrive className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight text-olive-900 dark:text-sand-50">
                  DiskLab
                </h1>
                <span className="hidden rounded border border-olive-300 bg-olive-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-olive-700 sm:inline-block dark:border-olive-700 dark:bg-olive-900/50 dark:text-olive-200">
                  PHASE 3
                </span>
              </div>
              <p className="hidden text-xs text-olive-500 sm:block dark:text-olive-300">
                Intelligent Disk Scheduling Simulator
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 rounded-lg border border-sand-300 bg-sand-100 px-3 py-1.5 font-mono text-xs text-olive-700 md:flex dark:border-lab-border dark:bg-lab-dark dark:text-sand-200">
            <span>
              Cyl: <strong>{diskConfig.minCylinder}–{diskConfig.maxCylinder}</strong>
            </span>
            <span className="text-sand-400 dark:text-lab-border">|</span>
            <span>
              Head: <strong>{diskConfig.initialHead}</strong>
            </span>
            <span className="text-sand-400 dark:text-lab-border">|</span>
            <span>
              Queue: <strong>{queueLength}</strong> reqs
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-sand-300 bg-white text-olive-700 transition-colors hover:bg-sand-200/70 dark:border-lab-border dark:bg-lab-dark dark:text-sand-200 dark:hover:bg-lab-border"
            aria-label="Toggle color theme"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
