import { useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  ExternalLink,
  GitBranch,
  GitFork,
  Heart,
  Layers3,
  LockKeyhole,
  MoreVertical,
  Search,
  X,
  XCircle
} from "lucide-react";

import "./Repositories.css";

const initialRepositories = [
  {
    id: 1,
    name: "platform-api",
    description: "Core platform backend",
    visibility: "Private",
    branch: "main",
    pipeline: "Success",
    run: "#2487",
    runTime: "6m ago",
    health: "Healthy",
    activity: "2 min ago",
    language: "Java"
  },
  {
    id: 2,
    name: "frontend-dashboard",
    description: "Web application and dashboards",
    visibility: "Private",
    branch: "develop",
    pipeline: "Failed",
    run: "#2486",
    runTime: "28m ago",
    health: "High Risk",
    activity: "28 min ago",
    language: "React"
  },
  {
    id: 3,
    name: "auth-service",
    description: "Authentication and access service",
    visibility: "Private",
    branch: "main",
    pipeline: "Running",
    run: "#2489",
    runTime: "2m ago",
    health: "Attention",
    activity: "2 min ago",
    language: "Node.js"
  },
  {
    id: 4,
    name: "payments-service",
    description: "Payment processing and billing",
    visibility: "Private",
    branch: "main",
    pipeline: "Success",
    run: "#2485",
    runTime: "1h ago",
    health: "Healthy",
    activity: "1 hr ago",
    language: "Java"
  },
  {
    id: 5,
    name: "infrastructure-config",
    description: "IaC and deployment configurations",
    visibility: "Private",
    branch: "release",
    pipeline: "Success",
    run: "#2484",
    runTime: "2h ago",
    health: "Healthy",
    activity: "2 hr ago",
    language: "YAML"
  },
  {
    id: 6,
    name: "deployment-worker",
    description: "Background jobs for deployments",
    visibility: "Private",
    branch: "develop",
    pipeline: "Failed",
    run: "#2483",
    runTime: "3h ago",
    health: "Attention",
    activity: "3 hr ago",
    language: "Python"
  }
];

const chartData = [
  { day: "May 29", success: 8, failed: 3 },
  { day: "May 31", success: 12, failed: 5 },
  { day: "Jun 2", success: 10, failed: 4 },
  { day: "Jun 4", success: 16, failed: 6 },
  { day: "Jun 6", success: 14, failed: 7 },
  { day: "Jun 8", success: 13, failed: 4 },
  { day: "Jun 10", success: 21, failed: 6 },
  { day: "Jun 12", success: 25, failed: 5 }
];

function Stat({ icon: Icon, title, value, change, color, down = false }) {
  const Trend = down ? ArrowDownRight : ArrowUpRight;

  return (
    <article className={`repositories-stat ${color}`}>
      <div className="repositories-stat-icon">
        <Icon size={29} />
      </div>

      <div className="repositories-stat-body">
        <span>{title}</span>

        <div className="repositories-stat-value">
          <strong>{value}</strong>

          <small>
            <Trend size={15} />
            {change}
            <em>vs last 30 days</em>
          </small>
        </div>
      </div>
    </article>
  );
}

function Pipeline({ repo }) {
  const Icon =
    repo.pipeline === "Success"
      ? CheckCircle2
      : repo.pipeline === "Failed"
        ? XCircle
        : Activity;

  return (
    <div className={`repositories-pipeline ${repo.pipeline.toLowerCase()}`}>
      <Icon size={21} />

      <div>
        <strong>{repo.pipeline}</strong>
        <span>{repo.run} · {repo.runTime}</span>
      </div>
    </div>
  );
}

function Health({ value }) {
  const Icon =
    value === "Healthy"
      ? Heart
      : value === "High Risk"
        ? AlertCircle
        : AlertTriangle;

  return (
    <span className={`repositories-health ${value.toLowerCase().replace(" ", "-")}`}>
      <Icon size={15} />
      {value}
    </span>
  );
}

export default function Repositories() {
  const [repos, setRepos] = useState(initialRepositories);
  const [query, setQuery] = useState("");
  const [visibility, setVisibility] = useState("All Repositories");
  const [activity, setActivity] = useState("Active");
  const [risk, setRisk] = useState("All");
  const [range, setRange] = useState("Last 14 Days");

  const [connectOpen, setConnectOpen] = useState(false);
  const [repoUrl, setRepoUrl] = useState("");
  const [selected, setSelected] = useState(null);
  const [menu, setMenu] = useState(null);
  const [toast, setToast] = useState("");

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2500);
  };

  const filtered = useMemo(() => {
    return repos.filter((repo) => {
      const textMatch =
        `${repo.name} ${repo.description}`
          .toLowerCase()
          .includes(query.toLowerCase());

      const visibilityMatch =
        visibility === "All Repositories" ||
        repo.visibility === visibility;

      const activityMatch = activity === "Active";

      const riskMatch =
        risk === "All" ||
        (risk === "High" && repo.health === "High Risk") ||
        (risk === "Medium" && repo.health === "Attention") ||
        (risk === "Low" && repo.health === "Healthy");

      return textMatch && visibilityMatch && activityMatch && riskMatch;
    });
  }, [repos, query, visibility, activity, risk]);

  const connectRepository = (e) => {
    e.preventDefault();

    const url = repoUrl.trim().replace(/\/$/, "");
    const name = url.split("/").pop().replace(/\.git$/, "");

    if (!name || repos.some((repo) => repo.name === name)) {
      notify("Enter a valid repository URL that is not already listed.");
      return;
    }

    setRepos((current) => [
      {
        id: Date.now(),
        name,
        description: "Newly added demo repository",
        visibility: "Private",
        branch: "main",
        pipeline: "Running",
        run: "#2490",
        runTime: "Just now",
        health: "Attention",
        activity: "Just now",
        language: "Unknown"
      },
      ...current
    ]);

    setRepoUrl("");
    setConnectOpen(false);
    notify("Repository added to the demo list.");
  };

  const goToMemory = () => {
    window.dispatchEvent(
      new CustomEvent("deploysage:navigate", {
        detail: "Hindsight Memory"
      })
    );
  };

  return (
    <div className="repositories-page">

      {toast && (
        <div className="repositories-toast">
          <CheckCircle2 size={17} />
          {toast}
        </div>
      )}

      {/* STATISTICS */}

      <section className="repositories-stats">
        <Stat
          icon={Layers3}
          title="Connected Repositories"
          value={repos.length}
          change="+20%"
          color="cyan"
        />

        <Stat
          icon={GitFork}
          title="Active Pipelines"
          value="28"
          change="+12.0%"
          color="green"
        />

        <Stat
          icon={XCircle}
          title="Repositories with Failures"
          value={repos.filter((r) => r.pipeline === "Failed").length}
          change="-40.0%"
          color="red"
          down
        />

        <Stat
          icon={AlertTriangle}
          title="High Risk Repositories"
          value={repos.filter((r) => r.health === "High Risk").length}
          change="-33.3%"
          color="yellow"
          down
        />
      </section>

      {/* TOOLBAR */}

      <section className="repositories-toolbar">

        <label className="repositories-search">
          <Search size={18} />

          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search repositories..."
          />

          {query && (
            <button onClick={() => setQuery("")}>
              <X size={15} />
            </button>
          )}
        </label>

        <label className="repositories-select">
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
          >
            <option>All Repositories</option>
            <option>Private</option>
            <option>Public</option>
          </select>
          <ChevronDown size={15} />
        </label>

        <div className="repositories-tabs">
          <button
            className={activity === "Active" ? "active" : ""}
            onClick={() => setActivity("Active")}
          >
            Active
          </button>

          <button
            className={activity === "Archived" ? "active" : ""}
            onClick={() => setActivity("Archived")}
          >
            Archived
          </button>
        </div>

        <label className="repositories-select">
          <select
            value={risk}
            onChange={(e) => setRisk(e.target.value)}
          >
            <option value="All">Risk Level: All</option>
            <option value="High">High Risk</option>
            <option value="Medium">Attention</option>
            <option value="Low">Healthy</option>
          </select>
          <ChevronDown size={15} />
        </label>

        <button
          className="repositories-connect"
          onClick={() => setConnectOpen(true)}
        >
          <GitBranch size={18} />
          Connect Repository
        </button>

      </section>

      {/* REPOSITORY TABLE */}

      <section className="repositories-table-card">

        <div className="repositories-table-scroll">
          <table className="repositories-table">

            <thead>
              <tr>
                <th>Repository ↕</th>
                <th>Visibility</th>
                <th>Default Branch</th>
                <th>Latest Pipeline</th>
                <th>Health</th>
                <th>Last Activity</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((repo) => (
                <tr key={repo.id}>

                  <td>
                    <div className="repositories-name">
                      <span className="repositories-github">
                        <GitBranch size={22} />
                      </span>

                      <div>
                        <strong>{repo.name}</strong>
                        <small>{repo.description}</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className="repositories-visibility">
                      <LockKeyhole size={15} />
                      {repo.visibility}
                    </span>
                  </td>

                  <td>
                    <span className={`repositories-branch ${repo.branch}`}>
                      <GitBranch size={14} />
                      {repo.branch}
                    </span>
                  </td>

                  <td>
                    <Pipeline repo={repo} />
                  </td>

                  <td>
                    <Health value={repo.health} />
                  </td>

                  <td>
                    <span className="repositories-last">
                      <CalendarDays size={16} />
                      {repo.activity}
                    </span>
                  </td>

                  <td>
                    <div className="repositories-actions">

                      <button
                        title="View details"
                        onClick={() => setSelected(repo)}
                      >
                        <ExternalLink size={19} />
                      </button>

                      <div className="repositories-menu-wrap">
                        <button
                          title="More actions"
                          onClick={() =>
                            setMenu(menu === repo.id ? null : repo.id)
                          }
                        >
                          <MoreVertical size={20} />
                        </button>

                        {menu === repo.id && (
                          <div className="repositories-menu">

                            <button
                              onClick={() => {
                                setSelected(repo);
                                setMenu(null);
                              }}
                            >
                              View details
                            </button>

                            <button
                              onClick={() => {
                                notify(`Pipeline for ${repo.name} is demo data.`);
                                setMenu(null);
                              }}
                            >
                              View pipeline
                            </button>

                            <button
                              onClick={() => {
                                setRepos((items) =>
                                  items.filter((item) => item.id !== repo.id)
                                );
                                setMenu(null);
                                notify("Repository removed from demo list.");
                              }}
                            >
                              Remove repository
                            </button>

                          </div>
                        )}
                      </div>

                    </div>
                  </td>

                </tr>
              ))}

              {!filtered.length && (
                <tr>
                  <td colSpan="7" className="repositories-empty">
                    <Search size={26} />
                    <strong>No repositories found</strong>
                    <span>Try changing your search or filters.</span>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <footer className="repositories-table-footer">
          Showing {filtered.length} of {repos.length} repositories
        </footer>

      </section>

      {/* LOWER DASHBOARD */}

      <section className="repositories-lower-grid">

        {/* REPOSITORY INSIGHTS */}

        <article className="repositories-panel">

          <header className="repositories-panel-heading">
            <div>
              <BarChart3 size={23} />
              <h3>Repository Insights</h3>
            </div>

            <label className="repositories-select compact">
              <select
                value={range}
                onChange={(e) => setRange(e.target.value)}
              >
                <option>Last 14 Days</option>
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
              </select>
              <ChevronDown size={13} />
            </label>
          </header>

          <div className="repositories-chart">

            <div className="repositories-y-labels">
              <span>40</span>
              <span>30</span>
              <span>20</span>
              <span>10</span>
              <span>0</span>
            </div>

            <div className="repositories-bars">
              {chartData.map((item) => (
                <div className="repositories-bar-group" key={item.day}>

                  <div className="repositories-bar-stack">
                    <i style={{ height: `${item.success * 4.1}px` }} />
                    <b style={{ height: `${item.failed * 4.1}px` }} />
                  </div>

                  <small>{item.day}</small>
                </div>
              ))}
            </div>

          </div>

          <div className="repositories-legend">
            <span><i />Successful Runs (231)</span>
            <span><i />Failed Runs (27)</span>
          </div>

        </article>

        {/* RECENT ACTIVITY */}

        <article className="repositories-panel">

          <header className="repositories-panel-heading">
            <div>
              <Clock3 size={23} />
              <h3>Recent Repository Activity</h3>
            </div>
          </header>

          <div className="repositories-activity-item">
            <span className="activity-icon success">
              <CheckCircle2 size={22} />
            </span>

            <div>
              <strong>platform-api workflow succeeded</strong>
              <small>#2487 · main · Build &amp; Test</small>
            </div>

            <time>6 min ago</time>
          </div>

          <div className="repositories-activity-item">
            <span className="activity-icon failed">
              <XCircle size={22} />
            </span>

            <div>
              <strong>auth-service build failed</strong>
              <small>#2486 · main · Unit Tests</small>
            </div>

            <time>28 min ago</time>
          </div>

          <div className="repositories-activity-item">
            <span className="activity-icon branch">
              <GitBranch size={22} />
            </span>

            <div>
              <strong>infrastructure-config updated</strong>
              <small>2 commits pushed to release</small>
            </div>

            <time>2 hr ago</time>
          </div>

        </article>

        {/* HINDSIGHT INSIGHT */}

        <article className="repositories-panel repositories-hindsight">

          <header className="repositories-panel-heading">
            <div>
              <BrainCircuit size={23} />
              <h3>Hindsight Insight</h3>
            </div>
          </header>

          <div className="repositories-hindsight-body">

            <div className="repositories-hindsight-title">
              <span>
                <BrainCircuit size={23} />
              </span>

              <strong>
                Similar dependency failures detected in 2 repositories.
              </strong>
            </div>

            <p>
              The same dependency version conflict occurred in
              'frontend-dashboard' and 'deployment-worker'
              in the last 7 days.
            </p>

            <button onClick={goToMemory}>
              View memory →
            </button>

          </div>

        </article>

      </section>

      {/* CONNECT REPOSITORY MODAL */}

      {connectOpen && (
        <div
          className="repositories-modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setConnectOpen(false);
            }
          }}
        >
          <div className="repositories-modal">

            <button
              className="repositories-modal-close"
              onClick={() => setConnectOpen(false)}
            >
              <X size={20} />
            </button>

            <span className="repositories-modal-icon">
              <GitBranch size={28} />
            </span>

            <h2>Connect Repository</h2>

            <p>
              Add a GitHub repository to your DeploySage workspace.
            </p>

            <form onSubmit={connectRepository}>

              <label htmlFor="repo-url">
                GitHub Repository URL
              </label>

              <input
                id="repo-url"
                type="url"
                required
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/username/repository"
              />

              <small>
                Demo mode: this adds a local sample entry.
                GitHub OAuth is not connected.
              </small>

              <button className="repositories-connect" type="submit">
                <GitBranch size={17} />
                Add Repository
              </button>

            </form>
          </div>
        </div>
      )}

      {/* REPOSITORY DETAILS MODAL */}

      {selected && (
        <div
          className="repositories-modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelected(null);
            }
          }}
        >
          <div className="repositories-modal">

            <button
              className="repositories-modal-close"
              onClick={() => setSelected(null)}
            >
              <X size={20} />
            </button>

            <span className="repositories-modal-icon">
              <GitBranch size={28} />
            </span>

            <h2>{selected.name}</h2>
            <p>{selected.description}</p>

            <div className="repositories-details">
              {[
                ["Visibility", selected.visibility],
                ["Default branch", selected.branch],
                ["Language", selected.language],
                ["Latest pipeline", selected.pipeline],
                ["Pipeline run", selected.run],
                ["Repository health", selected.health]
              ].map(([label, value]) => (
                <div key={label}>
                  <small>{label}</small>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>

            <button
              className="repositories-connect"
              onClick={() => setSelected(null)}
            >
              Close Details
            </button>

          </div>
        </div>
      )}

    </div>
  );
}