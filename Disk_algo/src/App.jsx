import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { DashboardView } from './components/dashboard/DashboardView';
import {
  generateRandomRequests,
  generateSequentialRequests,
  generateMultiAppRequests,
} from './utils/requestGenerator';
import {
  loadSimulationHistory,
  saveSimulationRecord,
  clearSimulationHistory,
  loadTheme,
  saveTheme,
} from './utils/storage';

const DiskConfigPanel = lazy(() =>
  import('./components/config/DiskConfigPanel').then((m) => ({ default: m.DiskConfigPanel }))
);
const ApplicationConfigPanel = lazy(() =>
  import('./components/config/ApplicationConfigPanel').then((m) => ({
    default: m.ApplicationConfigPanel,
  }))
);
const RequestQueuePanel = lazy(() =>
  import('./components/simulator/RequestQueuePanel').then((m) => ({
    default: m.RequestQueuePanel,
  }))
);
const AlgorithmRunner = lazy(() =>
  import('./components/simulator/AlgorithmRunner').then((m) => ({ default: m.AlgorithmRunner }))
);
const MultiAppView = lazy(() =>
  import('./components/multiapp/MultiAppView').then((m) => ({ default: m.MultiAppView }))
);
const ReportsView = lazy(() =>
  import('./components/reports/ReportsView').then((m) => ({ default: m.ReportsView }))
);

const DEFAULT_DISK_CONFIG = {
  totalCylinders: 200,
  minCylinder: 0,
  maxCylinder: 199,
  initialHead: 53,
  direction: 'right',
  rpm: 7200,
  seekTimePerCylinder: 0.1,
  transferRate: 150,
  queueSize: 8,
};

const DEFAULT_APPLICATIONS = [
  {
    id: 'APP-01',
    name: 'Database Engine',
    requestCount: 4,
    priority: 5,
    accessPattern: 'Random',
    requestType: 'Mixed',
  },
  {
    id: 'APP-02',
    name: 'Media Streamer',
    requestCount: 4,
    priority: 3,
    accessPattern: 'Sequential',
    requestType: 'Read',
  },
];

const INITIAL_QUEUE = [98, 183, 37, 122, 14, 124, 65, 67].map((cyl, idx) => ({
  id: `REQ-${String(idx + 1).padStart(3, '0')}`,
  appId: idx % 2 === 0 ? 'APP-01' : 'APP-02',
  cylinder: cyl,
  arrivalTime: 0,
  priority: idx % 2 === 0 ? 5 : 3,
  type: idx % 3 === 0 ? 'Write' : 'Read',
}));

function ViewFallback() {
  return (
    <div className="lab-card flex items-center justify-center py-16 text-xs text-olive-600 dark:text-olive-300">
      Loading module...
    </div>
  );
}

export function App() {
  const [theme, setTheme] = useState(() => loadTheme());
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [diskConfig, setDiskConfig] = useState(DEFAULT_DISK_CONFIG);
  const [applications, setApplications] = useState(DEFAULT_APPLICATIONS);
  const [requestQueue, setRequestQueue] = useState(INITIAL_QUEUE);
  const [history, setHistory] = useState(() => loadSimulationHistory());
  const [latestFullResult, setLatestFullResult] = useState(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleAddApplication = (app) => {
    setApplications((prev) => [...prev, app]);
  };

  const handleRemoveApplication = (id) => {
    setApplications((prev) => prev.filter((a) => a.id !== id));
  };

  const handleGenerateRandom = () => {
    setRequestQueue(
      generateRandomRequests(diskConfig.queueSize, diskConfig, {
        appId: applications[0]?.id || 'SYS-01',
        staggeredArrival: false,
      })
    );
  };

  const handleGenerateSequential = () => {
    setRequestQueue(
      generateSequentialRequests(diskConfig.queueSize, diskConfig, {
        appId: applications[0]?.id || 'SYS-01',
        staggeredArrival: false,
      })
    );
  };

  const handleGenerateMultiApp = () => {
    const generated = generateMultiAppRequests(applications, diskConfig, {
      staggeredArrival: true,
      maxQueueSize: diskConfig.queueSize,
    });
    setRequestQueue(generated);
    setActiveTab('simulator');
  };

  const handleRecordSimulation = (result) => {
    setLatestFullResult(result);
    const record = {
      id: `SIM-${Date.now()}`,
      timestamp: new Date().toISOString(),
      algorithm: result.algorithm,
      requestCount: result.requestCount,
      initialHead: result.headPath[0],
      totalHeadMovement: result.totalHeadMovement,
      averageSeekDistance: result.averageSeekDistance,
      averageSeekTime: result.averageSeekTime,
      averageWaitingTime: result.averageWaitingTime,
      averageResponseTime: result.averageResponseTime,
      totalExecutionTime: result.totalExecutionTime,
      throughput: result.throughput,
      headPath: result.headPath,
      executionSequence: result.executionSequence,
    };
    const updated = saveSimulationRecord(record);
    setHistory(updated);
  };

  const handleClearHistory = () => {
    clearSimulationHistory();
    setHistory([]);
  };

  return (
    <div className="min-h-screen bg-sand-100 text-olive-900 dark:bg-lab-dark dark:text-sand-100">
      <Header
        theme={theme}
        onToggleTheme={handleToggleTheme}
        diskConfig={diskConfig}
        queueLength={requestQueue.length}
        onOpenMobileNav={() => setMobileNavOpen(true)}
      />

      <div className="flex min-h-[calc(100vh-4rem)]">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          mobileOpen={mobileNavOpen}
          onCloseMobile={() => setMobileNavOpen(false)}
        />

        <main className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl space-y-6">
            {activeTab === 'dashboard' && (
              <DashboardView
                diskConfig={diskConfig}
                applications={applications}
                requestQueue={requestQueue}
                history={history}
                onNavigate={setActiveTab}
                onClearHistory={handleClearHistory}
              />
            )}

            <Suspense fallback={<ViewFallback />}>
              {activeTab === 'config' && (
                <div className="space-y-6">
                  <DiskConfigPanel
                    diskConfig={diskConfig}
                    defaultConfig={DEFAULT_DISK_CONFIG}
                    onSaveConfig={setDiskConfig}
                  />
                  <ApplicationConfigPanel
                    applications={applications}
                    onAddApplication={handleAddApplication}
                    onRemoveApplication={handleRemoveApplication}
                    onGenerateFromApps={handleGenerateMultiApp}
                  />
                </div>
              )}

              {activeTab === 'simulator' && (
                <div className="space-y-6">
                  <RequestQueuePanel
                    diskConfig={diskConfig}
                    applications={applications}
                    requestQueue={requestQueue}
                    onSetQueue={setRequestQueue}
                    onGenerateRandom={handleGenerateRandom}
                    onGenerateSequential={handleGenerateSequential}
                    onGenerateMultiApp={handleGenerateMultiApp}
                  />
                  <AlgorithmRunner
                    diskConfig={diskConfig}
                    requestQueue={requestQueue}
                    onRecordSimulation={handleRecordSimulation}
                    onChangeDirection={(dir) =>
                      setDiskConfig((prev) => ({ ...prev, direction: dir }))
                    }
                  />
                </div>
              )}

              {activeTab === 'multiapp' && (
                <MultiAppView
                  diskConfig={diskConfig}
                  applications={applications}
                  requestQueue={requestQueue}
                  onSetApplications={setApplications}
                  onSetQueue={setRequestQueue}
                  onRecordSimulation={handleRecordSimulation}
                />
              )}

              {activeTab === 'reports' && (
                <ReportsView
                  history={history}
                  latestFullResult={latestFullResult}
                  onClearHistory={handleClearHistory}
                />
              )}
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
