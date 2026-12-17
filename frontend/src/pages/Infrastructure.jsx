import "./Infrastructure.css";
import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BrainCircuit,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Cloud,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  FileCode2,
  GitBranch,
  HardDrive,
  Info,
  Layers,
  ListFilter,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
  Terminal,
  Workflow,
  X,
  Zap,
} from "lucide-react";

const CHANGE_DATA = [
  {
    id: "CHG-1048",
    title: "Update environment variable",
    detail: "API_TIMEOUT from 30s → 60s",
    environment: "Staging",
    commit: "f2d9ab3",
    author: "Shravan",
    time: "Jun 12, 2024 · 10:24 AM",
    status: "Applied",
    type: "Environment",
  },
  {
    id: "CHG-1047",
    title: "Docker image version change",
    detail: "platform-api: v1.8.0 → v1.8.1",
    environment: "Production",
    commit: "a83f2c1",
    author: "Ananya",
    time: "Jun 11, 2024 · 08:17 PM",
    status: "Applied",
    type: "Container",
  },
  {
    id: "CHG-1046",
    title: "Update database connection",
    detail: "DB_POOL_SIZE from 10 → 20",
    environment: "Staging",
    commit: "c91e4d0",
    author: "Rakesh",
    time: "Jun 11, 2024 · 03:02 PM",
    status: "Applied",
    type: "Database",
  },
  {
    id: "CHG-1045",
    title: "Modify CI workflow configuration",
    detail: ".github/workflows/deploy.yml",
    environment: "Development",
    commit: "d7e5b1a",
    author: "Shravan",
    time: "Jun 10, 2024 · 11:26 AM",
    status: "Merged",
    type: "Workflow",
  },
  {
    id: "CHG-1044",
    title: "Increase worker memory limit",
    detail: "MEMORY_LIMIT from 1024Mi → 2048Mi",
    environment: "Production",
    commit: "e49c831",
    author: "Ananya",
    time: "Jun 09, 2024 · 02:45 PM",
    status: "Pending review",
    type: "Resource",
  },
  {
    id: "CHG-1043",
    title: "Update Redis cache policy",
    detail: "Cache TTL from 300s → 600s",
    environment: "Development",
    commit: "b231e77",
    author: "Rakesh",
    time: "Jun 08, 2024 · 09:10 AM",
    status: "Applied",
    type: "Cache",
  },
];

const ACTIVITY_DATA = [
  {
    id: 1,
    title: "Configuration applied to Production",
    detail: "Deployed platform-api v1.8.1",
    time: "Jun 12, 2024 · 10:24 AM",
    tone: "success",
  },
  {
    id: 2,
    title: "Drift detected in Production",
    detail: "MEMORY_LIMIT mismatch (2048Mi vs 1024Mi)",
    time: "Jun 12, 2024 · 09:48 AM",
    tone: "warning",
  },
  {
    id: 3,
    title: "Configuration applied to Staging",
    detail: "Updated API_TIMEOUT to 60s",
    time: "Jun 11, 2024 · 03:02 PM",
    tone: "success",
  },
  {
    id: 4,
    title: "Workflow configuration merged",
    detail: "deploy.yml updated on development",
    time: "Jun 10, 2024 · 11:26 AM",
    tone: "info",
  },
  {
    id: 5,
    title: "Database pool setting changed",
    detail: "DB_POOL_SIZE increased to 20",
    time: "Jun 09, 2024 · 02:45 PM",
    tone: "info",
  },
];

const RESOURCE_METRICS = {
  Production: { cpu: 42, memory: 68, storage: 57 },
  Staging: { cpu: 35, memory: 54, storage: 43 },
  Development: { cpu: 24, memory: 39, storage: 31 },
};

function StatusPill({ children, tone = "success" }) {
  return <span className={`infra-status infra-status--${tone}`}>{children}</span>;
}

function MetricCard({ icon: Icon, title, value, change, tone, direction = "up", bars }) {
  return (
    <article className="infra-metric-card">
      <div className={`infra-metric-icon infra-metric-icon--${tone}`}>
        <Icon size={22} strokeWidth={2.1} />
      </div>
      <div className="infra-metric-copy">
        <span>{title}</span>
        <strong>{value}</strong>
        <small className={direction === "down" ? "is-negative" : "is-positive"}>
          {direction === "down" ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}
          {change} <em>vs last 30 days</em>
        </small>
      </div>
      <div className={`infra-sparkline infra-sparkline--${tone}`} aria-hidden="true">
        {bars.map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}
      </div>
    </article>
  );
}

function ResourceBar({ icon: Icon, label, value, tone }) {
  return (
    <div className="infra-resource-row">
      <span className={`infra-resource-icon infra-resource-icon--${tone}`}><Icon size={19} /></span>
      <div className="infra-resource-main">
        <div className="infra-resource-label"><strong>{label}</strong><b>{value}%</b></div>
        <div className="infra-resource-track"><span className={`infra-resource-fill infra-resource-fill--${tone}`} style={{ width: `${value}%` }} /></div>
      </div>
    </div>
  );
}

export default function Infrastructure({ onNavigate }) {
  const [repository, setRepository] = useState("acme/platform-api");
  const [environment, setEnvironment] = useState("Production");
  const [architectureView, setArchitectureView] = useState("Architecture Map");
  const [changeEnvironment, setChangeEnvironment] = useState("All Environments");
  const [changePeriod, setChangePeriod] = useState("Last 30 Days");
  const [showAllChanges, setShowAllChanges] = useState(false);
  const [showAllActivity, setShowAllActivity] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedChange, setSelectedChange] = useState(null);
  const [modal, setModal] = useState(null);
  const [driftReviewed, setDriftReviewed] = useState(false);
  const [toast, setToast] = useState("");

  const visibleChanges = useMemo(() => {
    const filtered = CHANGE_DATA.filter((item) => {
      const environmentMatches = changeEnvironment === "All Environments" || item.environment === changeEnvironment;
      const queryMatches = `${item.title} ${item.detail} ${item.commit} ${item.author}`.toLowerCase().includes(search.toLowerCase());
      return environmentMatches && queryMatches;
    });
    return showAllChanges ? filtered : filtered.slice(0, 4);
  }, [changeEnvironment, search, showAllChanges]);

  const resource = RESOURCE_METRICS[environment];

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setToast(""), 2800);
  };

  const openMemory = () => {
    if (onNavigate) onNavigate("Hindsight Memory");
    else setModal({ type: "memory" });
  };

  const handleConfirmDrift = () => {
    setDriftReviewed(true);
    setModal(null);
    notify("Drift review recorded. No infrastructure changes were applied.");
  };

  const handleCreateApproval = () => {
    setModal(null);
    if (onNavigate) onNavigate("Approvals & Actions");
    else notify("Approval request prepared for the backend integration.");
  };

  return (
    <div className="infrastructure-page">
      <div className="infra-page-header">
        <div>
          <div className="infra-kicker">INFRASTRUCTURE / CONFIGURATION</div>
          <h1>Infrastructure</h1>
          <p>Track environments, configuration changes, resource health, and deployment dependencies.</p>
        </div>
        <div className="infra-header-controls">
          <label className="infra-select-wrap" aria-label="Select repository">
            <GitBranch size={16} />
            <select value={repository} onChange={(event) => setRepository(event.target.value)}>
              <option value="acme/platform-api">acme/platform-api</option>
              <option value="acme/frontend-dashboard">acme/frontend-dashboard</option>
              <option value="acme/auth-service">acme/auth-service</option>
            </select>
            <ChevronDown size={14} />
          </label>
          <span className="infra-connected"><i /> GitHub Connected</span>
          <button className="infra-icon-button" onClick={() => notify("Infrastructure data refreshed.")} aria-label="Refresh infrastructure data">
            <RefreshCw size={17} />
          </button>
        </div>
      </div>

      <section className="infra-metrics-grid" aria-label="Infrastructure metrics">
        <MetricCard icon={Layers} title="Environments" value="4" change="0%" tone="blue" bars={[34, 52, 42, 65, 46, 72, 58, 43, 62, 50]} />
        <MetricCard icon={ShieldCheck} title="Healthy Resources" value="26" change="8.3%" tone="green" bars={[30, 42, 56, 48, 72, 58, 77, 60, 70, 64]} />
        <MetricCard icon={Code2} title="Configuration Changes" value="18" change="20%" tone="purple" bars={[28, 43, 36, 59, 48, 70, 61, 75, 58, 70]} />
        <MetricCard icon={AlertTriangle} title="Drift Alerts" value={driftReviewed ? "2" : "3"} change={driftReviewed ? "33.3%" : "50%"} tone="amber" direction={driftReviewed ? "down" : "up"} bars={[35, 50, 44, 68, 55, 77, 62, 48, 61, 42]} />
      </section>

      <section className="infra-top-grid">
        <article className="infra-panel infra-architecture-panel">
          <div className="infra-panel-heading">
            <div className="infra-title-with-icon"><NetworkIcon /><h2>Infrastructure Overview</h2></div>
            <div className="infra-segmented" role="tablist" aria-label="Infrastructure view">
              <button className={architectureView === "Architecture Map" ? "active" : ""} onClick={() => setArchitectureView("Architecture Map")} role="tab" aria-selected={architectureView === "Architecture Map"}>Architecture Map</button>
              <button className={architectureView === "Resource Topology" ? "active" : ""} onClick={() => setArchitectureView("Resource Topology")} role="tab" aria-selected={architectureView === "Resource Topology"}>Resource Topology</button>
            </div>
          </div>
          {architectureView === "Architecture Map" ? (
            <div className="infra-architecture-map">
              <button className="infra-map-node infra-github-node" onClick={() => setModal({ type: "service", title: "GitHub Actions", detail: "CI/CD workflow source for this repository." })}>
                <GitBranch size={29} /><strong>GitHub Actions</strong><small>CI / CD Pipeline</small>
              </button>
              <div className="infra-map-connector"><span /></div>
              <div className="infra-environment-stack">
                {["Development", "Staging", "Production"].map((name) => (
                  <button key={name} className={`infra-environment-node ${environment === name ? "selected" : ""}`} onClick={() => setEnvironment(name)}>
                    {name === "Development" ? <Code2 size={19} /> : name === "Staging" ? <Workflow size={19} /> : <Layers size={19} />}
                    <span><strong>{name}</strong><small><i /> Healthy</small></span>
                  </button>
                ))}
              </div>
              <div className="infra-map-connector"><span /></div>
              <div className="infra-service-node">
                <div className="infra-service-node-head"><Server size={22} /><strong>Application Services</strong></div>
                <button onClick={() => setModal({ type: "service", title: "platform-api", detail: "Core API service receiving traffic from the selected environment." })}>platform-api <i /></button>
                <button onClick={() => setModal({ type: "service", title: "worker-service", detail: "Background processing service for asynchronous jobs." })}>worker-service <i /></button>
              </div>
              <div className="infra-map-connector infra-map-branch"><span /></div>
              <div className="infra-dependency-stack">
                <button onClick={() => setModal({ type: "service", title: "PostgreSQL Database", detail: "Primary relational data store. Connection and pool settings are tracked in configuration history." })}><Database size={22} /><span><strong>PostgreSQL</strong><small>Database</small></span><i /></button>
                <button onClick={() => setModal({ type: "service", title: "Redis Cache", detail: "Cache service used by application workloads." })}><Layers size={22} /><span><strong>Redis</strong><small>Cache</small></span><i /></button>
                <button onClick={() => setModal({ type: "service", title: "AWS (EKS)", detail: "Cloud infrastructure hosting the application workloads." })}><Cloud size={22} /><span><strong>AWS (EKS)</strong><small>Cloud Infrastructure</small></span><i /></button>
              </div>
            </div>
          ) : (
            <div className="infra-topology-grid">
              {[
                { name: "platform-api", type: "Application", icon: Server, status: "Healthy" },
                { name: "PostgreSQL", type: "Database", icon: Database, status: "Healthy" },
                { name: "Redis", type: "Cache", icon: Layers, status: "Healthy" },
                { name: "worker-service", type: "Background worker", icon: Cpu, status: "Healthy" },
                { name: "AWS EKS", type: "Cluster", icon: Cloud, status: "Healthy" },
                { name: "Persistent volume", type: "Storage", icon: HardDrive, status: "Attention" },
              ].map(({ name, type, icon: Icon, status }) => (
                <button key={name} className="infra-topology-card" onClick={() => setModal({ type: "service", title: name, detail: `${type} resource in ${environment}. Current status: ${status}.` })}>
                  <Icon size={22} /><span><strong>{name}</strong><small>{type}</small></span><StatusPill tone={status === "Healthy" ? "success" : "warning"}>{status}</StatusPill>
                </button>
              ))}
            </div>
          )}
          <p className="infra-panel-footnote">Select an environment or service to inspect its details.</p>
        </article>

        <article className="infra-panel infra-resource-panel">
          <div className="infra-panel-heading">
            <div className="infra-title-with-icon"><Activity size={21} /><h2>Resource Health</h2></div>
            <label className="infra-compact-select"><select value={environment} onChange={(event) => setEnvironment(event.target.value)}><option>Production</option><option>Staging</option><option>Development</option></select><ChevronDown size={13} /></label>
          </div>
          <div className="infra-resource-list">
            <ResourceBar icon={Cpu} label="CPU Utilization" value={resource.cpu} tone="green" />
            <ResourceBar icon={BrainCircuit} label="Memory Utilization" value={resource.memory} tone="blue" />
            <ResourceBar icon={Database} label="Storage Utilization" value={resource.storage} tone="purple" />
          </div>
          <div className="infra-resource-footer"><span><i className="infra-live-dot" /> Live sample metrics</span><span>Environment: {environment}</span></div>
        </article>
      </section>

      <section className="infra-middle-grid">
        <article className="infra-panel infra-changes-panel">
          <div className="infra-panel-heading infra-changes-heading">
            <div className="infra-title-with-icon"><Code2 size={21} /><div><h2>Configuration Changes</h2><p>Recent changes across connected environments</p></div></div>
            <div className="infra-table-tools">
              <label className="infra-compact-select"><select value={changeEnvironment} onChange={(event) => setChangeEnvironment(event.target.value)}><option>All Environments</option><option>Development</option><option>Staging</option><option>Production</option></select><ChevronDown size={13} /></label>
              <label className="infra-compact-select"><select value={changePeriod} onChange={(event) => setChangePeriod(event.target.value)}><option>Last 30 Days</option><option>Last 7 Days</option><option>All Time</option></select><ChevronDown size={13} /></label>
              <button className="infra-link-button" onClick={() => setShowAllChanges((value) => !value)}>{showAllChanges ? "Show Less" : "View All Changes"} <ArrowRight size={14} /></button>
            </div>
          </div>
          <div className="infra-changes-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search changes, commit or author..." /><ListFilter size={15} /></div>
          <div className="infra-table-wrap">
            <table className="infra-table">
              <thead><tr><th>Change</th><th>Environment</th><th>Commit</th><th>Author</th><th>Time</th><th>Status</th></tr></thead>
              <tbody>
                {visibleChanges.map((item) => (
                  <tr key={item.id} onClick={() => setSelectedChange(item)} className={selectedChange?.id === item.id ? "selected" : ""} tabIndex={0} onKeyDown={(event) => event.key === "Enter" && setSelectedChange(item)}>
                    <td><strong>{item.title}</strong><small>{item.detail}</small></td>
                    <td><span className={`infra-env-pill infra-env-pill--${item.environment.toLowerCase()}`}>{item.environment}</span></td>
                    <td><code>{item.commit}</code></td>
                    <td>{item.author}</td>
                    <td>{item.time}</td>
                    <td><StatusPill tone={item.status === "Pending review" ? "warning" : item.status === "Merged" ? "info" : "success"}>{item.status}</StatusPill></td>
                  </tr>
                ))}
                {visibleChanges.length === 0 && <tr><td colSpan="6" className="infra-empty-row">No configuration changes match your filters.</td></tr>}
              </tbody>
            </table>
          </div>
          {selectedChange && <div className="infra-selected-change"><span>Selected: <strong>{selectedChange.id} · {selectedChange.title}</strong></span><button onClick={() => setModal({ type: "change", item: selectedChange })}>View details <ArrowRight size={13} /></button><button className="infra-clear-selection" onClick={() => setSelectedChange(null)} aria-label="Clear selected change"><X size={14} /></button></div>}
        </article>

        <div className="infra-side-stack">
          <article className="infra-panel infra-drift-panel">
            <div className="infra-panel-heading"><div className="infra-title-with-icon"><Layers size={20} /><h2>Infrastructure Drift</h2></div><StatusPill tone={driftReviewed ? "success" : "danger"}>{driftReviewed ? "Reviewed" : "1 High"}</StatusPill></div>
            <div className={`infra-drift-alert ${driftReviewed ? "is-reviewed" : ""}`}>
              <AlertTriangle size={23} />
              <div><strong>{driftReviewed ? "Drift review completed" : "Unexpected configuration difference"}</strong><p>Production has MEMORY_LIMIT=2048Mi, but the expected value from IaC is 1024Mi.</p><small>Detected: Jun 12, 2024 · 09:48 AM</small></div>
            </div>
            <button className="infra-outline-action" onClick={() => setModal({ type: "drift" })}>{driftReviewed ? "View review" : "Review drift"} <ArrowRight size={14} /></button>
          </article>

          <article className="infra-panel infra-memory-panel">
            <div className="infra-panel-heading"><div className="infra-title-with-icon"><BrainCircuit size={20} /><h2>Hindsight Memory Insight</h2></div><StatusPill tone="success">Relevant past incident</StatusPill></div>
            <div className="infra-memory-content"><span className="infra-memory-symbol"><Activity size={21} /></span><p>A similar environment-variable change (API_TIMEOUT modification) previously caused a staging failure. The last successful configuration (API_TIMEOUT=30s) is available as a reference.</p></div>
            <button className="infra-text-action" onClick={openMemory}>View memory <ArrowRight size={14} /></button>
          </article>
        </div>
      </section>

      <section className="infra-bottom-grid">
        <article className="infra-panel infra-activity-panel">
          <div className="infra-panel-heading"><div className="infra-title-with-icon"><Activity size={21} /><h2>Recent Infrastructure Activity</h2></div><button className="infra-link-button" onClick={() => setShowAllActivity((value) => !value)}>{showAllActivity ? "Show Less" : "View Activity"} <ArrowRight size={14} /></button></div>
          <div className="infra-activity-list">
            {(showAllActivity ? ACTIVITY_DATA : ACTIVITY_DATA.slice(0, 3)).map((item) => (
              <div className="infra-activity-item" key={item.id}><span className={`infra-activity-marker infra-activity-marker--${item.tone}`} /><div><strong>{item.title}</strong><p>{item.detail}</p></div><time>{item.time}</time></div>
            ))}
          </div>
        </article>
        <article className="infra-recommendation-panel">
          <div className="infra-recommendation-title"><Zap size={23} /><h2>Recommended Next Step</h2></div>
          <div className="infra-recommendation-body"><span className="infra-recommendation-icon"><ShieldCheck size={24} /></span><p>Review the production configuration drift and compare it with the last successful deployment configuration (v1.8.0) before applying changes.</p><button onClick={() => setModal({ type: "compare" })}>Compare &amp; Review <ArrowRight size={15} /></button></div>
        </article>
      </section>

      {toast && <div className="infra-toast" role="status"><CheckCircle2 size={17} />{toast}</div>}

      {modal && (
        <div className="infra-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}>
          <section className="infra-modal" role="dialog" aria-modal="true" aria-labelledby="infra-modal-title">
            <div className="infra-modal-header"><div><span className="infra-modal-icon"><Info size={20} /></span><div><h2 id="infra-modal-title">{modal.type === "drift" ? "Review infrastructure drift" : modal.type === "compare" ? "Configuration comparison" : modal.type === "change" ? "Configuration change details" : modal.type === "memory" ? "Hindsight memory" : modal.title}</h2><p>{modal.type === "drift" ? "Inspect the detected difference before taking action." : modal.type === "compare" ? "Compare the current production value with the last known successful configuration." : modal.type === "change" ? "Review the selected configuration change." : "Infrastructure context"}</p></div></div><button className="infra-modal-close" onClick={() => setModal(null)} aria-label="Close dialog"><X size={19} /></button></div>
            <div className="infra-modal-body">
              {modal.type === "drift" && <>
                <StatusPill tone="danger">High severity drift</StatusPill>
                <div className="infra-diff-grid"><div><small>Current production value</small><strong className="infra-diff-current">MEMORY_LIMIT=2048Mi</strong></div><div><small>Expected IaC value</small><strong className="infra-diff-expected">MEMORY_LIMIT=1024Mi</strong></div></div>
                <p className="infra-modal-note">The live production setting differs from the infrastructure-as-code baseline. Reviewing this item does not change the environment.</p>
              </>}
              {modal.type === "compare" && <>
                <div className="infra-diff-grid"><div><small>Current production</small><strong className="infra-diff-current">MEMORY_LIMIT=2048Mi</strong><p>Observed in the live environment</p></div><div><small>Last successful baseline</small><strong className="infra-diff-expected">MEMORY_LIMIT=1024Mi</strong><p>Recorded in deployment v1.8.0</p></div></div>
                <div className="infra-modal-note">Recommended: inspect workload memory usage and confirm the intended value in the repository's IaC configuration before applying a change.</div>
              </>}
              {modal.type === "change" && <div className="infra-detail-list">{Object.entries(modal.item).map(([key, value]) => <div key={key}><span>{key.replace(/[A-Z]/g, (letter) => ` ${letter}`).replace(/^./, (letter) => letter.toUpperCase())}</span><strong>{value}</strong></div>)}</div>}
              {modal.type === "service" && <p className="infra-modal-note">{modal.detail}</p>}
              {modal.type === "memory" && <div className="infra-memory-modal"><BrainCircuit size={25} /><p>A previous staging failure followed an API_TIMEOUT change from 30s to 60s. The last successful setting was API_TIMEOUT=30s. Use this historical context when reviewing future configuration changes.</p></div>}
              <div className="infra-modal-footnote"><ShieldCheck size={16} /> No infrastructure configuration will be modified by this review action.</div>
            </div>
            <div className="infra-modal-footer">
              <button className="infra-modal-secondary" onClick={() => setModal(null)}>Close</button>
              {(modal.type === "drift" || modal.type === "compare") && <button className="infra-modal-primary" onClick={modal.type === "drift" ? handleConfirmDrift : handleCreateApproval}>{modal.type === "drift" ? "Mark as reviewed" : "Request approval"} <ArrowRight size={15} /></button>}
              {modal.type === "change" && <button className="infra-modal-primary" onClick={() => { setModal(null); notify("Change details reviewed."); }}>Done <Check size={15} /></button>}
              {modal.type === "memory" && <button className="infra-modal-primary" onClick={() => { setModal(null); if (onNavigate) onNavigate("Hindsight Memory"); }}>Open memory page <ArrowRight size={15} /></button>}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function NetworkIcon() {
  return <Workflow size={21} />;
}
