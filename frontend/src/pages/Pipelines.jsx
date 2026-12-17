import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  ClipboardList,
  Clock3,
  Code2,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  GitBranch,
  GitCommitHorizontal,
  Layers,
  ListFilter,
  MoreVertical,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  Timer,
  Workflow,
  X,
  XCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import "./Pipelines.css";

const initialRuns = [
  {
    id: 2487,
    workflow: "Build & Test",
    repository: "platform-api",
    branch: "main",
    trigger: "push",
    status: "Success",
    duration: "6m 24s",
    started: "Jun 12, 2024 · 10:24 AM",
    commit: "a83f2c1",
    actor: "shravan",
    stages: [
      { name: "Checkout", status: "success", duration: "12s" },
      { name: "Install Dependencies", status: "success", duration: "1m 26s" },
      { name: "Build", status: "success", duration: "3m 08s" },
      { name: "Unit Tests", status: "success", duration: "1m 02s" },
      { name: "Deploy", status: "success", duration: "36s" },
    ],
    log: [
      "[INFO] Checking out repository platform-api",
      "[INFO] Installing dependencies from package-lock.json",
      "[INFO] Build completed successfully",
      "[INFO] Unit tests passed: 128 / 128",
      "[SUCCESS] Workflow completed successfully",
    ],
  },
  {
    id: 2486,
    workflow: "API Integration",
    repository: "platform-api",
    branch: "develop",
    trigger: "pull request",
    status: "Failed",
    duration: "12m 07s",
    started: "Jun 12, 2024 · 09:56 AM",
    commit: "91bd40a",
    actor: "ananya",
    stages: [
      { name: "Checkout", status: "success", duration: "12s" },
      { name: "Install Dependencies", status: "success", duration: "1m 26s" },
      { name: "Build", status: "success", duration: "3m 08s" },
      { name: "Unit Tests", status: "failed", duration: "7m 21s" },
      { name: "Deploy", status: "skipped", duration: "Skipped" },
    ],
    log: [
      "[INFO] Starting API Integration workflow",
      "[INFO] Installing dependencies from package-lock.json",
      "[INFO] Running unit tests",
      "[ERROR] Found react@18.3.1 in node_modules",
      "[ERROR] Required react@18.2.0 by package.json",
      "[FAILED] Dependency version conflict detected during unit tests",
    ],
    failure: "Dependency version conflict detected during unit tests.",
    failureDetail: "Found react@18.3.1, but the project requires react@18.2.0. Review package.json and package-lock.json before retrying the workflow.",
  },
  {
    id: 2485,
    workflow: "Deploy Staging",
    repository: "platform-api",
    branch: "release",
    trigger: "manual",
    status: "Success",
    duration: "7m 18s",
    started: "Jun 11, 2024 · 04:30 PM",
    commit: "8ce721f",
    actor: "rakesh",
    stages: [
      { name: "Checkout", status: "success", duration: "10s" },
      { name: "Install Dependencies", status: "success", duration: "1m 18s" },
      { name: "Build", status: "success", duration: "2m 42s" },
      { name: "Unit Tests", status: "success", duration: "2m 31s" },
      { name: "Deploy", status: "success", duration: "37s" },
    ],
    log: [
      "[INFO] Starting staging deployment",
      "[INFO] Build artifact generated",
      "[INFO] Unit tests passed",
      "[INFO] Staging environment updated",
      "[SUCCESS] Deployment completed",
    ],
  },
  {
    id: 2484,
    workflow: "Dependency Update",
    repository: "frontend-dashboard",
    branch: "feature/deps",
    trigger: "push",
    status: "Risk",
    duration: "5m 50s",
    started: "Jun 11, 2024 · 11:12 AM",
    commit: "f2d9ab3",
    actor: "shravan",
    stages: [
      { name: "Checkout", status: "success", duration: "9s" },
      { name: "Install Dependencies", status: "success", duration: "1m 14s" },
      { name: "Build", status: "success", duration: "2m 05s" },
      { name: "Unit Tests", status: "success", duration: "2m 22s" },
      { name: "Deploy", status: "pending", duration: "Awaiting review" },
    ],
    log: [
      "[INFO] Dependency update workflow started",
      "[INFO] Build and test stages completed",
      "[WARN] Dependency changes match a previous incident pattern",
      "[WARN] Deployment held for risk review",
    ],
    failure: "Deployment held for risk review.",
    failureDetail: "A dependency change resembles a previously observed failure pattern. Review the Hindsight memory insight before deploying.",
  },
  {
    id: 2483,
    workflow: "Unit Tests",
    repository: "auth-service",
    branch: "main",
    trigger: "push",
    status: "Running",
    duration: "2m 11s",
    started: "Jun 12, 2024 · 10:58 AM",
    commit: "c91e4d0",
    actor: "rakesh",
    stages: [
      { name: "Checkout", status: "success", duration: "8s" },
      { name: "Install Dependencies", status: "success", duration: "52s" },
      { name: "Build", status: "running", duration: "1m 11s" },
      { name: "Unit Tests", status: "pending", duration: "Waiting" },
      { name: "Deploy", status: "pending", duration: "Waiting" },
    ],
    log: [
      "[INFO] Workflow started",
      "[INFO] Dependencies installed",
      "[INFO] Build stage is running",
    ],
  },
];

const activityByRange = {
  "Last 7 Days": [
    { day: "Jun 6", successful: 22, failed: 5 },
    { day: "Jun 7", successful: 25, failed: 7 },
    { day: "Jun 8", successful: 23, failed: 4 },
    { day: "Jun 9", successful: 29, failed: 8 },
    { day: "Jun 10", successful: 31, failed: 7 },
    { day: "Jun 11", successful: 35, failed: 10 },
    { day: "Jun 12", successful: 33, failed: 6 },
  ],
  "Last 14 Days": [
    { day: "May 30", successful: 10, failed: 3 },
    { day: "Jun 1", successful: 14, failed: 5 },
    { day: "Jun 3", successful: 12, failed: 4 },
    { day: "Jun 5", successful: 18, failed: 6 },
    { day: "Jun 7", successful: 17, failed: 5 },
    { day: "Jun 9", successful: 24, failed: 7 },
    { day: "Jun 12", successful: 29, failed: 6 },
  ],
  "Last 30 Days": [
    { day: "May 14", successful: 18, failed: 8 },
    { day: "May 18", successful: 21, failed: 7 },
    { day: "May 22", successful: 25, failed: 9 },
    { day: "May 26", successful: 24, failed: 6 },
    { day: "May 30", successful: 27, failed: 8 },
    { day: "Jun 4", successful: 30, failed: 7 },
    { day: "Jun 12", successful: 35, failed: 6 },
  ],
};

const statusOptions = ["All Statuses", "Success", "Failed", "Risk", "Running"];
const branchOptions = ["All Branches", "main", "develop", "release", "feature/deps"];
const workflowOptions = [
  "All Workflows",
  "Build & Test",
  "API Integration",
  "Deploy Staging",
  "Dependency Update",
  "Unit Tests",
];

function StatusBadge({ status }) {
  const className = status.toLowerCase().replaceAll(" ", "-");
  const Icon = status === "Success" ? CheckCircle2 : status === "Failed" ? XCircle : status === "Running" ? Activity : AlertTriangle;
  return (
    <span className={`pip-status pip-status-${className}`}>
      <Icon size={15} strokeWidth={2.4} />
      {status}
    </span>
  );
}

function StageIcon({ status }) {
  if (status === "success") return <CheckCircle2 size={31} />;
  if (status === "failed") return <XCircle size={31} />;
  if (status === "running") return <Activity size={31} />;
  if (status === "skipped") return <ArrowRight size={31} />;
  return <CircleDot size={31} />;
}

function Modal({ title, subtitle, onClose, children, wide = false }) {
  return (
    <div className="pip-modal-backdrop" onMouseDown={onClose}>
      <section
        className={`pip-modal ${wide ? "pip-modal-wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="pip-modal-header">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="pip-icon-btn" onClick={onClose} aria-label="Close dialog">
            <X size={19} />
          </button>
        </header>
        <div className="pip-modal-body">{children}</div>
      </section>
    </div>
  );
}

export default function Pipelines({ onNavigate }) {
  const [runs, setRuns] = useState(initialRuns);
  const [selectedId, setSelectedId] = useState(2486);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [branchFilter, setBranchFilter] = useState("All Branches");
  const [workflowFilter, setWorkflowFilter] = useState("All Workflows");
  const [chartRange, setChartRange] = useState("Last 14 Days");
  const [modal, setModal] = useState(null);
  const [menuRunId, setMenuRunId] = useState(null);
  const [notice, setNotice] = useState("");

  const selectedRun = runs.find((run) => run.id === selectedId) || runs[0];

  const filteredRuns = useMemo(() => {
    const term = query.trim().toLowerCase();
    return runs.filter((run) => {
      const matchesQuery = !term ||
        `${run.id} ${run.workflow} ${run.repository} ${run.branch} ${run.commit} ${run.trigger}`.toLowerCase().includes(term);
      const matchesStatus = statusFilter === "All Statuses" || run.status === statusFilter;
      const matchesBranch = branchFilter === "All Branches" || run.branch === branchFilter;
      const matchesWorkflow = workflowFilter === "All Workflows" || run.workflow === workflowFilter;
      return matchesQuery && matchesStatus && matchesBranch && matchesWorkflow;
    });
  }, [runs, query, statusFilter, branchFilter, workflowFilter]);

  const chartData = activityByRange[chartRange];
  const totals = useMemo(() => ({
    total: runs.length,
    success: runs.filter((run) => run.status === "Success").length,
    failed: runs.filter((run) => run.status === "Failed").length,
    risk: runs.filter((run) => run.status === "Risk").length,
    running: runs.filter((run) => run.status === "Running").length,
  }), [runs]);

  const showNotice = (message) => {
    setNotice(message);
    window.clearTimeout(showNotice.timer);
    showNotice.timer = window.setTimeout(() => setNotice(""), 2800);
  };

  const handleRefresh = () => {
    showNotice("Pipeline data refreshed. Connect the backend for live workflow updates.");
  };

  const handleCopy = async (value) => {
    try {
      await navigator.clipboard.writeText(String(value));
      showNotice(`Copied ${value} to clipboard.`);
    } catch {
      showNotice(`Run reference: ${value}`);
    }
  };

  const handleRerun = (run) => {
    if (run.status !== "Failed") {
      showNotice("Only failed workflows can be rerun from this demo view.");
      return;
    }
    setRuns((current) => current.map((item) => item.id === run.id ? { ...item, status: "Running" } : item));
    setSelectedId(run.id);
    setMenuRunId(null);
    showNotice(`Demo state: workflow #${run.id} marked as Running. No GitHub action was executed.`);
  };

  const handleNavigate = (page) => {
    if (onNavigate) onNavigate(page);
    else showNotice(`${page} navigation is ready to be connected in App.jsx.`);
  };

  const clearFilters = () => {
    setQuery("");
    setStatusFilter("All Statuses");
    setBranchFilter("All Branches");
    setWorkflowFilter("All Workflows");
  };

  return (
    <div className="pipelines-page">
      <div className="pip-page-heading">
        <div>
          <div className="pip-eyebrow">CI/CD MONITORING / WORKFLOW HISTORY</div>
          <h1><Workflow size={29} /> Pipelines</h1>
          <p>Monitor workflow runs, inspect stages, and track deployment history.</p>
        </div>
        <div className="pip-heading-actions">
          <label className="pip-repo-select">
            <GitBranch size={17} />
            <select aria-label="Repository">
              <option>acme/platform-api</option>
              <option>acme/frontend-dashboard</option>
              <option>acme/auth-service</option>
            </select>
            <ChevronDown size={15} />
          </label>
          <span className="pip-connected"><span /> GitHub Connected</span>
        </div>
      </div>

      <section className="pip-stat-grid" aria-label="Pipeline summary">
        <article className="pip-stat-card pip-stat-blue">
          <div className="pip-stat-icon"><Layers size={23} /></div>
          <div className="pip-stat-copy"><span>Total Runs</span><strong>248</strong><small>↗ 12.8% <i>vs last 30 days</i></small></div>
          <div className="pip-mini-bars" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/></div>
        </article>
        <article className="pip-stat-card pip-stat-green">
          <div className="pip-stat-icon"><CheckCircle2 size={25} /></div>
          <div className="pip-stat-copy"><span>Successful</span><strong>219 <em>(88.3%)</em></strong><small>↗ 9.6% <i>vs last 30 days</i></small></div>
          <div className="pip-mini-bars" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/></div>
        </article>
        <article className="pip-stat-card pip-stat-red">
          <div className="pip-stat-icon"><XCircle size={25} /></div>
          <div className="pip-stat-copy"><span>Failed</span><strong>29 <em>(11.7%)</em></strong><small>↘ 24.7% <i>vs last 30 days</i></small></div>
          <div className="pip-mini-bars" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/></div>
        </article>
        <article className="pip-stat-card pip-stat-amber">
          <div className="pip-stat-icon"><Clock3 size={25} /></div>
          <div className="pip-stat-copy"><span>Average Duration</span><strong>6m 42s</strong><small>↘ 18.2% <i>vs last 30 days</i></small></div>
          <div className="pip-mini-bars" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/></div>
        </article>
      </section>

      <section className="pip-filters" aria-label="Filter pipeline runs">
        <label className="pip-search">
          <Search size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search pipeline runs..." aria-label="Search pipeline runs" />
          {query && <button onClick={() => setQuery("")} aria-label="Clear search"><X size={15}/></button>}
        </label>
        <label className="pip-select-wrap"><Filter size={15}/><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">{statusOptions.map((option) => <option key={option}>{option}</option>)}</select><ChevronDown size={15}/></label>
        <label className="pip-select-wrap"><GitBranch size={15}/><select value={branchFilter} onChange={(event) => setBranchFilter(event.target.value)} aria-label="Filter by branch">{branchOptions.map((option) => <option key={option}>{option}</option>)}</select><ChevronDown size={15}/></label>
        <label className="pip-select-wrap"><Workflow size={15}/><select value={workflowFilter} onChange={(event) => setWorkflowFilter(event.target.value)} aria-label="Filter by workflow">{workflowOptions.map((option) => <option key={option}>{option}</option>)}</select><ChevronDown size={15}/></label>
        <button className="pip-date-button" onClick={() => setChartRange((current) => current === "Last 7 Days" ? "Last 14 Days" : current === "Last 14 Days" ? "Last 30 Days" : "Last 7 Days")}><CalendarDays size={16}/>{chartRange}<ChevronDown size={15}/></button>
        <button className="pip-primary-btn" onClick={() => setModal({ type: "history" })}><RefreshCw size={16}/> Run History</button>
      </section>

      <section className="pip-table-panel">
        <div className="pip-table-heading">
          <div><h2><ListFilter size={19}/> Pipeline Runs</h2><p>{filteredRuns.length} of {runs.length} recent workflow runs <span>· Demo data</span></p></div>
          <button className="pip-clear-btn" onClick={clearFilters}>Clear filters</button>
        </div>
        <div className="pip-table-scroll">
          <table className="pip-runs-table">
            <thead><tr><th>Workflow</th><th>Repository</th><th>Branch</th><th>Trigger</th><th>Status</th><th>Duration</th><th>Started</th><th>Actions</th></tr></thead>
            <tbody>
              {filteredRuns.map((run) => (
                <tr key={run.id} className={selectedId === run.id ? "pip-row-selected" : ""} onClick={() => setSelectedId(run.id)}>
                  <td><div className="pip-workflow-cell"><span className="pip-workflow-icon"><Workflow size={17}/></span><span><strong>{run.workflow}</strong><small>#{run.id}</small></span></div></td>
                  <td><span className="pip-repository-cell"><GitBranch size={15}/>{run.repository}</span></td>
                  <td><span className={`pip-branch-pill ${run.branch === "develop" ? "branch-purple" : run.branch === "release" ? "branch-cyan" : run.branch.startsWith("feature") ? "branch-violet" : ""}`}>{run.branch}</span></td>
                  <td><span className="pip-trigger"><Play size={13}/>{run.trigger}</span></td>
                  <td><StatusBadge status={run.status}/></td>
                  <td className="pip-duration"><Timer size={14}/>{run.duration}</td>
                  <td className="pip-started">{run.started}</td>
                  <td><div className="pip-row-actions">
                    <button className="pip-icon-btn" title="View run details" aria-label={`View run ${run.id}`} onClick={(event) => { event.stopPropagation(); setSelectedId(run.id); }}><Eye size={17}/></button>
                    <button className="pip-icon-btn" title="View logs" aria-label={`View logs for run ${run.id}`} onClick={(event) => { event.stopPropagation(); setModal({ type: "logs", run }); }}><FileText size={17}/></button>
                    <div className="pip-menu-wrap">
                      <button className="pip-icon-btn" title="More actions" aria-label={`More actions for run ${run.id}`} onClick={(event) => { event.stopPropagation(); setMenuRunId(menuRunId === run.id ? null : run.id); }}><MoreVertical size={17}/></button>
                      {menuRunId === run.id && <div className="pip-row-menu" onClick={(event) => event.stopPropagation()}>
                        <button onClick={() => handleCopy(`#${run.id}`)}><Copy size={14}/> Copy run ID</button>
                        <button onClick={() => { setSelectedId(run.id); setModal({ type: "logs", run }); setMenuRunId(null); }}><FileText size={14}/> Open logs</button>
                        {run.status === "Failed" && <button onClick={() => handleRerun(run)}><RotateCcw size={14}/> Demo rerun</button>}
                      </div>}
                    </div>
                  </div></td>
                </tr>
              ))}
              {filteredRuns.length === 0 && <tr><td colSpan="8"><div className="pip-empty-state"><Search size={23}/><strong>No pipeline runs found</strong><span>Try changing your search or filters.</span><button onClick={clearFilters}>Clear filters</button></div></td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <div className="pip-lower-grid">
        <section className="pip-panel pip-selected-panel">
          <div className="pip-panel-heading">
            <div><h2><Layers size={20}/> Selected Workflow Run <span>#{selectedRun.id}</span></h2><p>{selectedRun.repository} · {selectedRun.workflow} · {selectedRun.branch}</p></div>
            <div className="pip-selected-actions"><StatusBadge status={selectedRun.status}/><button className="pip-link-btn" onClick={() => showNotice("Connect your GitHub repository to open the live workflow run.")}>View in GitHub <ExternalLink size={14}/></button></div>
          </div>
          <div className="pip-run-meta">
            <span><GitBranch size={15}/>{selectedRun.repository}</span>
            <span><Code2 size={15}/>{selectedRun.workflow}</span>
            <span><GitCommitHorizontal size={15}/>{selectedRun.commit}</span>
            <span><Clock3 size={15}/>{selectedRun.duration}</span>
          </div>
          <div className="pip-stage-track">
            {selectedRun.stages.map((stage, index) => (
              <div className={`pip-stage pip-stage-${stage.status}`} key={`${selectedRun.id}-${stage.name}`}>
                <div className="pip-stage-top"><span className="pip-stage-icon"><StageIcon status={stage.status}/></span>{index < selectedRun.stages.length - 1 && <span className="pip-stage-connector"/>}</div>
                <strong>{stage.name}</strong>
                <small>{stage.duration}</small>
              </div>
            ))}
          </div>
          {selectedRun.failure ? (
            <div className={`pip-failure-callout ${selectedRun.status === "Risk" ? "pip-risk-callout" : ""}`}>
              <div className="pip-failure-icon">{selectedRun.status === "Risk" ? <AlertTriangle size={22}/> : <XCircle size={22}/>}</div>
              <div><strong>{selectedRun.failure}</strong><p>{selectedRun.failureDetail}</p></div>
              <button onClick={() => handleNavigate("Failure Analysis")}>View Failure Analysis <ArrowRight size={15}/></button>
            </div>
          ) : (
            <div className="pip-success-callout"><CheckCircle2 size={20}/><div><strong>{selectedRun.status === "Running" ? "Workflow is currently running" : "Workflow completed successfully"}</strong><p>{selectedRun.status === "Running" ? "The latest stage information is shown above. Refresh after the workflow completes." : "All required workflow stages completed without a reported failure."}</p></div></div>
          )}
        </section>

        <div className="pip-right-stack">
          <section className="pip-panel pip-chart-panel">
            <div className="pip-panel-heading"><div><h2><BarChart3 size={20}/> Pipeline Activity Trend</h2><p>Successful and failed workflow runs</p></div><label className="pip-chart-select"><select value={chartRange} onChange={(event) => setChartRange(event.target.value)} aria-label="Chart date range"><option>Last 7 Days</option><option>Last 14 Days</option><option>Last 30 Days</option></select><ChevronDown size={14}/></label></div>
            <div className="pip-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barGap={2}>
              <CartesianGrid stroke="#243953" strokeDasharray="4 5" vertical={false}/>
              <XAxis dataKey="day" stroke="#91a6c2" tickLine={false} axisLine={false} tick={{ fill: "#AABBD0", fontSize: 11 }}/>
              <YAxis stroke="#91a6c2" tickLine={false} axisLine={false} allowDecimals={false} tick={{ fill: "#AABBD0", fontSize: 11 }}/>
              <Tooltip contentStyle={{ background: "#0d1b2e", border: "1px solid #315071", borderRadius: 9, color: "#edf5ff", fontSize: 12 }} cursor={{ fill: "rgba(60,140,230,.08)" }}/>
              <Legend wrapperStyle={{ color: "#B8C8DC", fontSize: 11, paddingTop: 10 }} iconType="circle" iconSize={8}/>
              <Bar dataKey="successful" name="Successful Runs" stackId="a" fill="#219cf5" radius={[3, 3, 0, 0]}/>
              <Bar dataKey="failed" name="Failed Runs" stackId="a" fill="#f06472" radius={[3, 3, 0, 0]}/>
            </BarChart></ResponsiveContainer></div>
          </section>
          <section className="pip-panel pip-memory-panel">
            <div className="pip-memory-title"><span><BrainCircuit size={21}/></span><div><h2>Hindsight Memory Insight</h2><p>Similar incident found</p></div><span className="pip-memory-match"><Check size={13}/> Memory match</span></div>
            <div className="pip-memory-content"><div className="pip-memory-graphic"><Layers size={28}/></div><div><strong>Dependency conflict seen in a previous run</strong><p>A similar React mismatch (18.3.1 vs 18.2.0) caused a test failure and was resolved by pinning the compatible version.</p></div></div>
            <button className="pip-memory-link" onClick={() => handleNavigate("Hindsight Memory")}>View Memory <ArrowRight size={15}/></button>
          </section>
        </div>
      </div>

      <div className="pip-demo-note"><InfoIcon /> Sample pipeline data is displayed. Connect GitHub Actions to load live workflow runs, logs and metrics.</div>

      {modal?.type === "logs" && <Modal title={`Workflow Logs · Run #${modal.run.id}`} subtitle={`${modal.run.repository} · ${modal.run.workflow} · ${modal.run.branch}`} onClose={() => setModal(null)}>
        <div className="pip-log-toolbar"><span><CircleDot size={13}/> {modal.run.status}</span><button onClick={() => handleCopy(modal.run.log.join("\n"))}><Copy size={14}/> Copy logs</button></div>
        <div className="pip-log-viewer">{modal.run.log.map((line, index) => <div className={line.includes("ERROR") || line.includes("FAILED") ? "log-error" : line.includes("WARN") ? "log-warn" : ""} key={`${modal.run.id}-log-${index}`}><span>{String(index + 1).padStart(2, "0")}</span><code>{line}</code></div>)}</div>
        <p className="pip-modal-footnote">Sanitized sample output for interface preview. Live logs will be loaded through the GitHub Actions API.</p>
      </Modal>}

      {modal?.type === "history" && <Modal title="Run History" subtitle="Recent workflow execution records" onClose={() => setModal(null)} wide>
        <div className="pip-history-summary"><span><Layers size={18}/> {runs.length} recent runs</span><span><CheckCircle2 size={18}/> {totals.success} successful</span><span><XCircle size={18}/> {totals.failed} failed</span><span><AlertTriangle size={18}/> {totals.risk} risk flagged</span></div>
        <div className="pip-history-list">{runs.map((run) => <button key={run.id} className={selectedId === run.id ? "active" : ""} onClick={() => { setSelectedId(run.id); setModal(null); }}><span className="pip-history-run"><strong>#{run.id} · {run.workflow}</strong><small>{run.repository} · {run.branch} · {run.started}</small></span><StatusBadge status={run.status}/><span className="pip-history-duration">{run.duration}</span><ArrowRight size={16}/></button>)}</div>
      </Modal>}

      {notice && <div className="pip-toast" role="status"><CheckCircle2 size={17}/>{notice}<button onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={15}/></button></div>}
    </div>
  );
}

function InfoIcon() {
  return <span className="pip-info-icon">i</span>;
}
