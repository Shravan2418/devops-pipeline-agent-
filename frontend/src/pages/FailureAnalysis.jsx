import "./FailureAnalysis.css";
import { useState } from "react";
import {
  AlertTriangle, CheckCircle2, Clock3, Activity,
  Search, Filter, ArrowUpRight, ArrowDownRight,
  GitBranch, Bot, Terminal, ChevronRight,
  CircleAlert, RefreshCw, ShieldCheck
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area,
  XAxis, YAxis, Tooltip, CartesianGrid
} from "recharts";

const trendData = [
  { day: "Mon", failures: 5 },
  { day: "Tue", failures: 8 },
  { day: "Wed", failures: 4 },
  { day: "Thu", failures: 11 },
  { day: "Fri", failures: 7 },
  { day: "Sat", failures: 3 },
  { day: "Sun", failures: 6 },
];

const incidents = [
  {
    id: "INC-2048",
    name: "Backend Production Deployment",
    repo: "deploysage/backend-api",
    branch: "main",
    workflow: "Build & Deploy",
    time: "12 min ago",
    severity: "Critical",
    status: "Investigating",
    cause: "Database connection timeout",
    detail: "The application could not establish a connection to the PostgreSQL database during deployment.",
  },
  {
    id: "INC-2047",
    name: "Frontend CI Pipeline",
    repo: "deploysage/frontend",
    branch: "develop",
    workflow: "Frontend Build",
    time: "48 min ago",
    severity: "High",
    status: "Open",
    cause: "Dependency installation failed",
    detail: "A package version conflict prevented the dependency installation step from completing.",
  },
  {
    id: "INC-2046",
    name: "Payment Service Tests",
    repo: "deploysage/payment-service",
    branch: "feature/payment",
    workflow: "Unit Tests",
    time: "2 hours ago",
    severity: "Medium",
    status: "Resolved",
    cause: "Unit test assertion failed",
    detail: "A test expected an outdated response value. The test assertion was updated.",
  },
  {
    id: "INC-2045",
    name: "Docker Image Build",
    repo: "deploysage/infrastructure",
    branch: "main",
    workflow: "Docker Build",
    time: "5 hours ago",
    severity: "Low",
    status: "Resolved",
    cause: "Build cache inconsistency",
    detail: "A stale build cache caused an inconsistent image build. The cache was cleared.",
  },
];

export default function FailureAnalysis() {
  const [selected, setSelected] = useState(incidents[0]);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");

  const filteredIncidents = incidents.filter((item) => {
    const matchesFilter = filter === "All" || item.severity === filter;
    const matchesQuery = `${item.name} ${item.id} ${item.repo}`
      .toLowerCase().includes(query.toLowerCase());
    return matchesFilter && matchesQuery;
  });

  return (
    <div className="failure-page">
      <div className="failure-heading">
        <div>
          <div className="section-kicker">INCIDENT MANAGEMENT / ANALYTICS</div>
          <h1>Failure Analysis</h1>
          <p>Understand pipeline failures, identify root causes and resolve incidents faster.</p>
        </div>
        <button className="refresh-button" onClick={() => setSelected(incidents[0])}>
          <RefreshCw size={15} /> Refresh data
        </button>
      </div>

      <div className="failure-stats">
        <div className="failure-stat">
          <div className="stat-top">
            <span>Total Incidents</span>
            <span className="stat-icon blue"><Activity size={19}/></span>
          </div>
          <strong>128</strong>
          <small><ArrowDownRight size={13}/> 12% <span>vs last week</span></small>
        </div>
        <div className="failure-stat">
          <div className="stat-top">
            <span>Critical Failures</span>
            <span className="stat-icon red"><AlertTriangle size={19}/></span>
          </div>
          <strong>08</strong>
          <small className="negative"><ArrowUpRight size={13}/> 3 <span>this week</span></small>
        </div>
        <div className="failure-stat">
          <div className="stat-top">
            <span>Resolved Incidents</span>
            <span className="stat-icon green"><CheckCircle2 size={19}/></span>
          </div>
          <strong>96</strong>
          <small><ArrowUpRight size={13}/> 8.4% <span>vs last week</span></small>
        </div>
        <div className="failure-stat">
          <div className="stat-top">
            <span>Average Resolution</span>
            <span className="stat-icon purple"><Clock3 size={19}/></span>
          </div>
          <strong>18.5 <em>min</em></strong>
          <small><ArrowDownRight size={13}/> 6.2% <span>faster this week</span></small>
        </div>
      </div>

      <div className="failure-middle">
        <section className="failure-panel trend-panel">
          <div className="panel-heading">
            <div>
              <h3>Pipeline Failure Trend</h3>
              <p>Deployment failures over the last 7 days</p>
            </div>
            <span className="chart-period">Last 7 days⌄</span>
          </div>
          <div className="trend-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="failureGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4b9cff" stopOpacity={0.3}/>
                    <stop offset="100%" stopColor="#4b9cff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#26344a" strokeDasharray="4 5" vertical={false}/>
                <XAxis dataKey="day" stroke="#7789a5" tickLine={false} axisLine={false} />
                <YAxis stroke="#7789a5" tickLine={false} axisLine={false} allowDecimals={false}/>
                <Tooltip contentStyle={{background:"#111d30",border:"1px solid #30435e",borderRadius:8,color:"#fff"}}/>
                <Area type="monotone" dataKey="failures" stroke="#55a5ff" strokeWidth={2.5} fill="url(#failureGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="failure-panel severity-panel">
          <div className="panel-heading">
            <div>
              <h3>Failure Severity</h3>
              <p>Incident distribution</p>
            </div>
          </div>
          <div className="severity-list">
            <div><span className="severity-name"><i className="severity-dot critical"/>Critical</span><strong>08</strong></div>
            <div className="severity-track"><span className="critical-fill" style={{width:"18%"}}/></div>
            <div><span className="severity-name"><i className="severity-dot high"/>High</span><strong>24</strong></div>
            <div className="severity-track"><span className="high-fill" style={{width:"42%"}}/></div>
            <div><span className="severity-name"><i className="severity-dot medium"/>Medium</span><strong>36</strong></div>
            <div className="severity-track"><span className="medium-fill" style={{width:"63%"}}/></div>
            <div><span className="severity-name"><i className="severity-dot low"/>Low</span><strong>12</strong></div>
            <div className="severity-track"><span className="low-fill" style={{width:"25%"}}/></div>
          </div>
          <div className="severity-footer">
            <span>Total tracked incidents</span><strong>80</strong>
          </div>
        </section>
      </div>

      <section className="failure-panel incidents-panel">
        <div className="panel-heading incidents-heading">
          <div>
            <h3>Recent Incidents</h3>
            <p>Review and investigate recent pipeline failures</p>
          </div>
          <div className="incident-controls">
            <div className="incident-search">
              <Search size={15}/>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search incidents..."/>
            </div>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option>All</option>
              <option>Critical</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>
        </div>

        <div className="incident-list">
          {filteredIncidents.map((incident) => (
            <button
              key={incident.id}
              className={`incident-row ${selected.id === incident.id ? "selected" : ""}`}
              onClick={() => setSelected(incident)}
            >
              <span className={`incident-symbol ${incident.severity.toLowerCase()}`}><CircleAlert size={18}/></span>
              <span className="incident-main">
                <strong>{incident.name}</strong>
                <small>{incident.id} · {incident.repo}</small>
              </span>
              <span className={`severity-badge ${incident.severity.toLowerCase()}`}>{incident.severity}</span>
              <span className="incident-time">{incident.time}</span>
              <ChevronRight size={17} className="incident-chevron"/>
            </button>
          ))}
          {filteredIncidents.length === 0 && <p className="empty-incidents">No matching incidents found.</p>}
        </div>
      </section>

      <div className="analysis-grid">
        <section className="failure-panel root-cause-panel">
          <div className="panel-heading">
            <div>
              <h3><GitBranch size={17}/> Root Cause Analysis</h3>
              <p>Investigation details for {selected.id}</p>
            </div>
            <span className="analysis-live">● Selected</span>
          </div>
          <div className="cause-content">
            <span className={`severity-badge ${selected.severity.toLowerCase()}`}>{selected.severity} severity</span>
            <h4>{selected.cause}</h4>
            <p>{selected.detail}</p>
            <div className="cause-meta">
              <div><span>Repository</span><strong>{selected.repo}</strong></div>
              <div><span>Branch</span><strong>{selected.branch}</strong></div>
              <div><span>Workflow</span><strong>{selected.workflow}</strong></div>
              <div><span>Status</span><strong>{selected.status}</strong></div>
            </div>
          </div>
        </section>

        <section className="failure-panel ai-recommendation">
          <div className="ai-title">
            <span className="ai-icon"><Bot size={19}/></span>
            <div><h3>AI Recommendations</h3><p>Suggested next steps</p></div>
            <span className="ai-tag">AI INSIGHT</span>
          </div>
          <div className="recommendation-content">
            <h4>Recommended remediation</h4>
            <p>
              {selected.id === "INC-2048"
                ? "Verify database availability, review connection pool limits and check the deployment environment variables."
                : selected.id === "INC-2047"
                ? "Review package-lock changes, verify compatible package versions and retry dependency installation."
                : selected.id === "INC-2046"
                ? "Review the updated test assertion and run the unit test suite again."
                : "Clear the Docker build cache and rebuild the image to ensure a consistent result."}
            </p>
            <div className="recommendation-note">
              <ShieldCheck size={16}/>
              Human approval required before executing remediation.
            </div>
          </div>
          <button className="review-action" onClick={() => alert("Remediation approval workflow will be connected to the backend.")}>
            Review remediation <ArrowUpRight size={15}/>
          </button>
        </section>
      </div>

      <section className="failure-panel logs-panel">
        <div className="panel-heading">
          <div>
            <h3><Terminal size={17}/> Failure Logs</h3>
            <p>Sample workflow output · {selected.id}</p>
          </div>
          <span className="log-indicator">● LOG OUTPUT</span>
        </div>
        <div className="terminal-window">
          <div className="terminal-top"><span/><span/><span/><small>workflow-error.log</small></div>
          <div className="terminal-lines">
            <p><span>01</span> <b className="log-muted">[INFO]</b> Starting deployment workflow...</p>
            <p><span>02</span> <b className="log-muted">[INFO]</b> Repository: {selected.repo}</p>
            <p><span>03</span> <b className="log-muted">[INFO]</b> Branch: {selected.branch}</p>
            <p><span>04</span> <b className="log-error">[ERROR]</b> {selected.cause}</p>
            <p><span>05</span> <b className="log-error">[FAILED]</b> Workflow execution terminated.</p>
            <p><span>06</span> <b className="log-warning">[ACTION]</b> Awaiting investigation and approved remediation.</p>
          </div>
        </div>
      </section>
      <div className="sample-data-note">Demo environment · Displayed incident information is sample data, not live GitHub Actions telemetry.</div>
    </div>
  );
}

