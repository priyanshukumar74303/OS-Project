# DiskLab – Intelligent Disk Scheduling Simulator

**Problem Statement 14:** Disk Scheduling Optimization  
**Live Deployment:** https://ayush35099-cloud.github.io/Disk_algo/  
**Repository:** https://github.com/ayush35099-cloud/Disk_algo

---

## Project Introduction & Objectives

**DiskLab** is an interactive Operating Systems laboratory web application designed to simulate how multiple applications generate disk I/O requests and how disk scheduling policies optimize head movement, seek time, waiting time, throughput, and fairness.

### Objectives
- Demonstrate and compare classic and elevator disk scheduling algorithms on identical workloads.
- Visualize disk-head movement step by step with interactive playback controls and Recharts analytics.
- Model multi-application I/O queues with priority-based scheduling, priority aging, and starvation prevention.
- Quantify workload balance using **Jain's Fairness Index**.
- Provide transparent, rule-based algorithm recommendations and CSV reporting.

---

## Six Disk Scheduling Algorithms

1. **FCFS (First-Come, First-Served):** Services requests strictly in arrival order. Fair and starvation-free, but incurs high seek distances on scattered workloads.
2. **SSTF (Shortest Seek Time First):** Selects the arrived request closest to the current head position. Reduces seek time, but can starve distant cylinders.
3. **SCAN (Elevator):** Sweeps the disk head toward one boundary (`minCylinder` or `maxCylinder`), servicing requests along the way, then reverses direction.
4. **C-SCAN (Circular SCAN):** Sweeps in one direction to the boundary and returns to the opposite boundary for uniform waiting times.
5. **LOOK:** Sweeps to the furthest pending request in the current direction and reverses without unnecessary boundary seeks.
6. **C-LOOK:** Sweeps to the furthest pending request and jumps to the furthest request on the opposite end.

---

## Multi-Application Architecture, Priority & Fairness

- **Independent Application Queues:** Configure multiple concurrent applications (e.g., Operating System, Database, Browser, File Manager, Media Player) with distinct request counts, priorities (`High`, `Medium`, `Low` / `P1–P5`), access patterns (`Random`, `Sequential`), and I/O types (`Read`, `Write`, `Mixed`).
- **Priority Scheduling with Aging:** High-priority requests are prioritized, while `effectivePriority = basePriority + floor(waitSteps / agingInterval)` prevents starvation of low-priority applications. Every scheduling decision logs its exact reason.
- **Fairness Analysis:** Computes **Jain's Fairness Index** $J(x) = \frac{(\sum x_i)^2}{n \sum x_i^2}$ across both request distribution and response times, along with per-application waiting time, head movement, and resource share.

---

## Adaptive Recommendation Engine

DiskLab includes a **transparent rule-based recommendation engine** (not a black-box ML model) that inspects queue size, cylinder span, sequentiality, and multi-application spread, compares all six algorithms, and explains why the recommended policy is suited to the current workload—including savings vs. the FCFS baseline.

---

## Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS
- **Charts & Icons:** Recharts, Lucide React
- **Persistence:** Browser `localStorage` + CSV Export
- **Testing:** Vitest
- **CI/CD & Hosting:** GitHub Actions + GitHub Pages

---

## Screenshots

> Add screenshots of the Dashboard, Simulator & Head Animator, Multi-App Fairness view, and Reports page in `docs/screenshots/` after running the app locally or visiting the live deployment.

---

## Installation & Execution

```bash
# 1. Clone the repository
git clone https://github.com/ayush35099-cloud/Disk_algo.git
cd Disk_algo

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev

# 4. Run unit tests
npm test

# 5. Build for production
npm run build
```

---

## Testing Documentation

All core modules are covered by automated Vitest unit tests under `src/tests/`:
- `algorithms.test.js` — FCFS & SSTF correctness, arrival times, edge cases
- `advancedAlgorithms.test.js` — SCAN, C-SCAN, LOOK, C-LOOK (Left & Right), duplicates, extended metrics
- `validation.test.js` — Disk geometry, application uniqueness, and cylinder list parsing
- `requestGenerator.test.js` — Random, sequential, and multi-app workload generation
- `phase3.test.js` — Priority aging, starvation prevention, Jain's Fairness Index, recommender, CSV export, and `localStorage` history

---

## GitHub Pages Deployment

1. Push the `main` branch to `https://github.com/ayush35099-cloud/Disk_algo.git`.
2. In GitHub Repository Settings → **Pages**, set **Source** to **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` runs `npm ci`, `npm test`, `npm run build`, and deploys `dist/` to GitHub Pages automatically.
