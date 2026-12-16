import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  FileText,
  GitBranch,
  History,
  Layers,
  ListFilter,
  RefreshCw,
  Search,
  ShieldCheck,
  Terminal,
  X,
  Zap,
} from "lucide-react";
import "./ApprovalsActions.css";

const initialRequests = [
  {
    id: "APR-2486",
    title: "Rerun failed workflow #2486",
    description: "API Integration · Unit Tests",
    repository: "platform-api",
    branch: "develop",
    trigger: "AI Agent",
    risk: "High",
    requested: "Jun 12, 2024 · 10:24 AM",
    status: "Pending",
    actionType: "Rerun workflow",
    run: "#2486",
    stage: "Unit Tests",
    commit: "a83f2c1",
    environment: "Staging",
    issue: "Dependency version conflict (React 18.3.1 vs required 18.2.0)",
    evidence: [
      "npm ERR! Found: react@18.3.1",
      "npm ERR! node_modules/react",
      "npm ERR! Required: react@18.2.0",
      "npm ERR! Fix the upstream dependency",
    ],
    steps: [
      "Update package.json to use react@18.2.0.",
      "Run npm install to refresh the dependency lockfile.",
      "Rerun workflow #2486 after the dependency fix is committed.",
    ],
    scope: "Reruns workflow #2486 only; no code or configuration changes are made by this action.",
  },
  {
    id: "APR-2485",
    title: "Create incident issue for API Integration failure",
    description: "Failure report · GitHub issue",
    repository: "platform-api",
    branch: "develop",
    trigger: "AI Agent",
    risk: "Medium",
    requested: "Jun 12, 2024 · 09:56 AM",
    status: "Pending",
    actionType: "Create GitHub issue",
    run: "#2486",
    stage: "Unit Tests",
    commit: "a83f2c1",
    environment: "Development",
    issue: "Create a tracked incident for the failed API Integration workflow.",
    evidence: ["Workflow API Integration failed in Unit Tests.", "Repository: platform-api", "Branch: develop"],
    steps: ["Create an incident issue with the failure summary.", "Attach the workflow run link and relevant log excerpt."],
    scope: "Creates one issue in platform-api; it does not change source code or trigger a deployment.",
  },
  {
    id: "APR-2484",
    title: "Retry staging deployment",
    description: "Deploy Staging · platform release",
    repository: "frontend-dashboard",
    branch: "release",
    trigger: "AI Agent",
    risk: "Medium",
    requested: "Jun 11, 2024 · 07:40 PM",
    status: "Pending",
    actionType: "Retry deployment",
    run: "#2481",
    stage: "Deploy Staging",
    commit: "91bd40a",
    environment: "Staging",
    issue: "A transient staging deployment error was detected.",
    evidence: ["Deployment job exited with a transient network error.", "No source changes are included in this retry."],
    steps: ["Verify staging environment health.", "Retry the existing staging workflow run."],
    scope: "Retries the staging workflow for the same commit only.",
  },
  {
    id: "APR-2483",
    title: "Review dependency remediation",
    description: "React version alignment · manual review",
    repository: "platform-api",
    branch: "develop",
    trigger: "Hindsight",
    risk: "High",
    requested: "Jun 11, 2024 · 04:18 PM",
    status: "Pending",
    actionType: "Review recommendation",
    run: "#2319",
    stage: "Dependency check",
    commit: "f2d9ab3",
    environment: "Staging",
    issue: "A similar React dependency mismatch was resolved in a previous run.",
    evidence: ["Previous run #2319 reported a React version mismatch.", "The issue was resolved by pinning react@18.2.0."],
    steps: ["Review the dependency manifest.", "Confirm the compatible React version with the project owner."],
    scope: "Review-only recommendation; no repository changes are executed.",
  },
];

const initialHistory = [
  { id: "ACT-2447", action: "Rerun workflow #2447", repository: "platform-api", executor: "AI Agent", approver: "Admin", time: "Jun 11, 2024 · 06:22 PM", outcome: "Success" },
  { id: "ACT-2442", action: "Create dependency issue", repository: "platform-api", executor: "AI Agent", approver: "Admin", time: "Jun 10, 2024 · 03:15 PM", outcome: "Success" },
  { id: "ACT-2438", action: "Retry staging deploy", repository: "frontend-dashboard", executor: "AI Agent", approver: "Admin", time: "Jun 09, 2024 · 11:08 AM", outcome: "Success" },
];

function StatCard({ icon: Icon, label, value, note, tone }) {
  return (
    <article className="aa-stat-card">
      <div className={`aa-stat-icon ${tone}`}><Icon size={22} /></div>
      <div className="aa-stat-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{note}</small>
      </div>
    </article>
  );
}

export default function ApprovalsActions() {
  const [requests, setRequests] = useState(initialRequests);
  const [selectedId, setSelectedId] = useState(initialRequests[0].id);
  const [history, setHistory] = useState(initialHistory);
  const [search, setSearch] = useState("");
  const [repositoryFilter, setRepositoryFilter] = useState("All repositories");
  const [riskFilter, setRiskFilter] = useState("All risk levels");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [notice, setNotice] = useState("");

  const selected = requests.find((item) => item.id === selectedId) || requests[0];
  const filtered = useMemo(() => requests.filter((item) => {
    const searchText = `${item.title} ${item.repository} ${item.id} ${item.branch}`.toLowerCase();
    return searchText.includes(search.toLowerCase())
      && (repositoryFilter === "All repositories" || item.repository === repositoryFilter)
      && (riskFilter === "All risk levels" || item.risk === riskFilter)
      && (statusFilter === "All statuses" || item.status === statusFilter);
  }), [requests, search, repositoryFilter, riskFilter, statusFilter]);

  const pendingCount = requests.filter((item) => item.status === "Pending").length;
  const approvedCount = requests.filter((item) => item.status === "Approved").length;
  const rejectedCount = requests.filter((item) => item.status === "Rejected").length;

  const updateDecision = (id, decision) => {
    const item = requests.find((request) => request.id === id);
    if (!item || item.status !== "Pending") return;
    setRequests((current) => current.map((request) => request.id === id ? { ...request, status: decision } : request));
    setNotice(`${item.title}: ${decision.toLowerCase()}. No action has been executed automatically.`);
    if (decision === "Approved") {
      setHistory((current) => [{
        id: `ACT-${Date.now()}`,
        action: item.title,
        repository: item.repository,
        executor: "Awaiting execution",
        approver: "Admin",
        time: "Just now",
        outcome: "Approved",
      }, ...current]);
    }
  };

  const copyEvidence = async () => {
    try {
      await navigator.clipboard.writeText(selected.evidence.join("\n"));
      setNotice("Log evidence copied to clipboard.");
    } catch {
      setNotice("Clipboard access is unavailable in this browser.");
    }
  };

  return (
    <div className="approvals-page">
      <div className="aa-page-heading">
        <div>
          <div className="aa-eyebrow">HUMAN-IN-THE-LOOP REMEDIATION</div>
          <h1>Approvals &amp; Actions</h1>
          <p>Review AI recommendations and control automated remediation.</p>
        </div>
        <div className="aa-heading-actions">
          <span className="aa-repo-select"><GitBranch size={16} /> acme / platform-api <span>⌄</span></span>
          <span className="aa-connected"><i /> GitHub Connected</span>
          <button className="aa-icon-button" onClick={() => setNotice("Approval queue refreshed.")} aria-label="Refresh approvals"><RefreshCw size={18} /></button>
        </div>
      </div>

      {notice && <div className="aa-toast" role="status"><CheckCircle2 size={16} />{notice}<button onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={15} /></button></div>}

      <section className="aa-stats-grid" aria-label="Approval metrics">
        <StatCard icon={Clock3} label="Pending Approvals" value={pendingCount} note="Awaiting review" tone="amber" />
        <StatCard icon={CheckCircle2} label="Approved Today" value={7 + approvedCount} note="↑ 40% vs last 7 days" tone="green" />
        <StatCard icon={X} label="Rejected" value={2 + rejectedCount} note="↓ 33.3% vs last 7 days" tone="red" />
        <StatCard icon={Zap} label="Executed Successfully" value="18" note="↑ 28.6% vs last 7 days" tone="purple" />
      </section>

      <section className="aa-panel aa-queue-panel">
        <div className="aa-panel-header aa-queue-header">
          <div className="aa-panel-title">
            <span className="aa-title-icon"><Layers size={20} /></span>
            <div><h2>Pending Approval Queue ({pendingCount})</h2><p>Review actions requested by DeploySage AI</p></div>
          </div>
          <div className="aa-filters">
            <label className="aa-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search actions..." /></label>
            <select value={repositoryFilter} onChange={(event) => setRepositoryFilter(event.target.value)} aria-label="Filter by repository">
              <option>All repositories</option><option>platform-api</option><option>frontend-dashboard</option>
            </select>
            <select value={riskFilter} onChange={(event) => setRiskFilter(event.target.value)} aria-label="Filter by risk">
              <option>All risk levels</option><option>High</option><option>Medium</option><option>Low</option>
            </select>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
              <option>All statuses</option><option>Pending</option><option>Approved</option><option>Rejected</option>
            </select>
          </div>
        </div>

        <div className="aa-table-wrap">
          <table className="aa-table">
            <thead><tr><th>Action / Recommendation</th><th>Repository</th><th>Triggered By</th><th>Risk</th><th>Requested</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className={selectedId === item.id ? "is-selected" : ""} onClick={() => setSelectedId(item.id)}>
                  <td><button className="aa-action-cell" onClick={() => setSelectedId(item.id)}><span className="aa-row-icon"><RefreshCw size={18} /></span><span><strong>{item.title}</strong><small>{item.description}</small></span></button></td>
                  <td><span className="aa-repository-cell"><GitBranch size={15} />{item.repository}</span></td>
                  <td>{item.trigger === "Hindsight" ? <span className="aa-trigger hindsight"><Layers size={14} />Hindsight</span> : <span className="aa-trigger"><Zap size={14} />AI Agent</span>}</td>
                  <td><span className={`aa-risk ${item.risk.toLowerCase()}`}>{item.risk}</span></td>
                  <td className="aa-date-cell">{item.requested}</td>
                  <td><span className={`aa-status ${item.status.toLowerCase()}`}><i />{item.status}</span></td>
                  <td><div className="aa-row-actions"><button className="aa-approve-small" disabled={item.status !== "Pending"} onClick={(event) => { event.stopPropagation(); updateDecision(item.id, "Approved"); }}> <Check size={14} /> Approve</button><button className="aa-reject-small" disabled={item.status !== "Pending"} onClick={(event) => { event.stopPropagation(); updateDecision(item.id, "Rejected"); }}><X size={14} /> Reject</button></div></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan="7" className="aa-empty">No approval requests match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <div className="aa-detail-grid">
        <section className="aa-panel aa-action-detail">
          <div className="aa-panel-header">
            <div className="aa-panel-title"><span className="aa-title-icon"><RefreshCw size={19} /></span><div><h2>Action Details — {selected.title}</h2><p>{selected.id} · {selected.repository} · {selected.branch}</p></div></div>
            <span className={`aa-risk ${selected.risk.toLowerCase()}`}>{selected.risk} Risk</span>
          </div>
          <div className="aa-metadata-grid">
            <div><span>Repository</span><strong><GitBranch size={14} />{selected.repository}</strong></div>
            <div><span>Workflow Run</span><strong className="aa-link-text">{selected.run} <ArrowRight size={13} /></strong></div>
            <div><span>Failed Stage</span><strong className="aa-failed-text">{selected.stage}</strong></div>
            <div><span>Commit</span><strong className="aa-link-text">{selected.commit}</strong></div>
          </div>
          <div className="aa-evidence-remediation">
            <div className="aa-evidence-block">
              <div className="aa-subheading"><Terminal size={17} /><h3>Evidence (Log Snippet)</h3><button onClick={copyEvidence} aria-label="Copy log evidence"><Copy size={14} /> Copy</button></div>
              <div className="aa-terminal">{selected.evidence.map((line, index) => <p key={`${selected.id}-${index}`}><span>{String(index + 1).padStart(2, "0")}</span>{line}</p>)}</div>
            </div>
            <div className="aa-remediation-block">
              <div className="aa-subheading"><Zap size={17} /><h3>Proposed Remediation Steps</h3></div>
              <ol>{selected.steps.map((step, index) => <li key={step}><span>{index + 1}</span>{step}</li>)}</ol>
            </div>
          </div>
          <div className="aa-approval-callout">
            <div className="aa-approval-mark"><ShieldCheck size={27} /></div>
            <div className="aa-approval-copy"><h3>{selected.status === "Pending" ? "Approve this action?" : `Action ${selected.status.toLowerCase()}`}</h3><p>Approval authorizes only the specified action. No code changes, merges, configuration updates or production deployments are performed by this approval.</p></div>
            <div className="aa-confirm-actions"><button className="aa-approve-primary" disabled={selected.status !== "Pending"} onClick={() => updateDecision(selected.id, "Approved")}><Check size={16} /> Approve Action</button><button className="aa-reject-primary" disabled={selected.status !== "Pending"} onClick={() => updateDecision(selected.id, "Rejected")}><X size={16} /> Reject</button></div>
          </div>
        </section>

        <aside className="aa-side-stack">
          <section className="aa-panel aa-insight-panel">
            <div className="aa-panel-header"><div className="aa-panel-title"><span className="aa-title-icon purple"><Layers size={19} /></span><div><h2>Hindsight Insight</h2><p>Historical context for this recommendation</p></div></div><span className="aa-success-tag"><CheckCircle2 size={13} /> Similar fix found</span></div>
            <p>A similar dependency conflict was resolved successfully in a previous run by pinning the compatible version <code>react@18.2.0</code>.</p>
            <button className="aa-text-link" onClick={() => setNotice("Memory reference: previous dependency resolution in workflow run #2319.")}>View Memory <ArrowRight size={15} /></button>
          </section>
          <section className="aa-panel aa-permissions-panel">
            <div className="aa-panel-title"><span className="aa-title-icon"><ShieldCheck size={19} /></span><div><h2>Requested Permissions</h2><p>Scope of the requested operation</p></div></div>
            <ul><li><CheckCircle2 size={15} /> Use the connected GitHub repository.</li><li><CheckCircle2 size={15} /> Access the selected workflow run.</li><li><CheckCircle2 size={15} /> No merge or production deployment.</li></ul>
            <div className="aa-scope-box"><span>Environment</span><strong>{selected.environment}</strong><span>Action scope</span><p>{selected.scope}</p></div>
          </section>
        </aside>
      </div>

      <section className="aa-panel aa-history-panel">
        <div className="aa-panel-header"><div className="aa-panel-title"><span className="aa-title-icon"><History size={20} /></span><div><h2>Recent Action History</h2><p>Approvals and execution outcomes</p></div></div><span className="aa-history-note">Approval does not mean execution</span></div>
        <div className="aa-table-wrap"><table className="aa-table aa-history-table"><thead><tr><th>Action</th><th>Repository</th><th>Executor</th><th>Approver</th><th>Time</th><th>Outcome</th></tr></thead><tbody>{history.slice(0, 5).map((item) => <tr key={item.id}><td><strong>{item.action}</strong></td><td>{item.repository}</td><td>{item.executor}</td><td>{item.approver}</td><td>{item.time}</td><td><span className={`aa-status ${item.outcome === "Success" ? "approved" : "pending"}`}><i />{item.outcome}</span></td></tr>)}</tbody></table></div>
      </section>
      <p className="aa-demo-note"><ListFilter size={13} /> Demo data · Approval decisions are local UI state until connected to the backend.</p>
    </div>
  );
}
