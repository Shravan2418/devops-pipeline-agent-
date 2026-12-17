import React, { useState } from "react";

import {
  Layers3,
  GitBranch,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldCheck,
  BrainCircuit,
  FileText,
  ArrowRight,
  Clock3,
  Code2,
  Settings,
  FlaskConical,
  Rocket,
  Cloud,
  Link2,
  TrendingUp,
  Zap,
  RefreshCw,
  Bell,
  User,
  ChevronDown,
  LogOut,
  X,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import "./Dashboard.css";

/* REPOSITORIES */

const repositories = [
  "acme/platform-api",
  "acme/frontend",
  "acme/payment-service",
];

/* ACTIVITY DATA */

const activityData = {
  7: [
    { day: "Jun 6", success: 30, failed: 8 },
    { day: "Jun 7", success: 31, failed: 7 },
    { day: "Jun 8", success: 30, failed: 7 },
    { day: "Jun 9", success: 35, failed: 10 },
    { day: "Jun 10", success: 39, failed: 8 },
    { day: "Jun 11", success: 43, failed: 11 },
    { day: "Jun 12", success: 39, failed: 7 },
  ],

  30: [
    { day: "Week 1", success: 25, failed: 12 },
    { day: "Week 2", success: 32, failed: 9 },
    { day: "Week 3", success: 38, failed: 7 },
    { day: "Week 4", success: 43, failed: 5 },
  ],

  90: [
    { day: "Month 1", success: 22, failed: 15 },
    { day: "Month 2", success: 34, failed: 10 },
    { day: "Month 3", success: 43, failed: 7 },
  ],
};

/* PIPELINE RUNS */

const recentRuns = [
  {
    workflow: "Build & Test",
    branch: "main",
    commit: "a83f2c1",
    status: "Success",
    duration: "6m 24s",
    time: "10 min ago",
  },
  {
    workflow: "API Integration",
    branch: "develop",
    commit: "91bd40a",
    status: "Failed",
    duration: "12m 07s",
    time: "42 min ago",
  },
  {
    workflow: "Deploy Staging",
    branch: "release",
    commit: "8ce721f",
    status: "Success",
    duration: "7m 18s",
    time: "1 hr ago",
  },
  {
    workflow: "Dependency Update",
    branch: "feature/deps",
    commit: "f2d9ab3",
    status: "Risk",
    duration: "5m 50s",
    time: "2 hrs ago",
  },
];

/* PIPELINE STAGES */

const stages = [
  {
    name: "Code",
    count: "512",
    label: "Commits",
    icon: Code2,
  },
  {
    name: "Build",
    count: "512",
    label: "Success",
    icon: Settings,
  },
  {
    name: "Test",
    count: "498",
    label: "Success",
    icon: FlaskConical,
  },
  {
    name: "Staging",
    count: "480",
    label: "Success",
    icon: Rocket,
  },
  {
    name: "Production",
    count: "472",
    label: "Deployed",
    icon: Cloud,
  },
];

/* METRIC CARDS */

const metrics = [
  {
    title: "Pipeline Runs",
    value: "248",
    change: "+12.8%",
    icon: Layers3,
    color: "blue",
    trend: [12, 17, 14, 20, 13, 17, 14, 21, 16, 19, 15, 22],
  },
  {
    title: "Successful Deployments",
    value: "219",
    percentage: "(88.3%)",
    change: "+9.6%",
    icon: CheckCircle2,
    color: "green",
    trend: [10, 14, 12, 18, 13, 17, 14, 19, 14, 18, 16, 22],
  },
  {
    title: "Failed Runs",
    value: "29",
    percentage: "(11.7%)",
    change: "-24.7%",
    icon: XCircle,
    color: "red",
    trend: [15, 19, 14, 20, 13, 17, 14, 19, 14, 17, 13, 20],
  },
  {
    title: "Risk Alerts",
    value: "4",
    change: "-33.3%",
    icon: AlertTriangle,
    color: "yellow",
    trend: [12, 17, 14, 19, 13, 17, 14, 19, 14, 17, 14, 20],
  },
];

/* MINI CHART */

function MiniTrend({ data, color }) {
  const chartData = data.map((value, index) => ({
    index,
    value,
  }));

  return (
    <div className="mini-trend">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            fill={color}
            fillOpacity={0.12}
            strokeWidth={2.5}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/* METRIC CARD */

function MetricCard({ item }) {
  const Icon = item.icon;

  const colors = {
    blue: "#079cff",
    green: "#24ed78",
    red: "#ff4b60",
    yellow: "#ffc400",
  };

  return (
    <div className={`overview-card ${item.color}`}>
      <div className="overview-icon">
        <Icon size={34} />
      </div>

      <div className="overview-content">
        <h3>{item.title}</h3>

        <div className="overview-value">
          <strong>{item.value}</strong>
          {item.percentage && <span>{item.percentage}</span>}
        </div>

        <div className="overview-change">
          <TrendingUp size={15} />
          <strong>{item.change}</strong>
          <span>vs last 30 days</span>
        </div>
      </div>

      <MiniTrend
        data={item.trend}
        color={colors[item.color]}
      />
    </div>
  );
}

/* REUSABLE POPUP */

function Popup({ title, onClose, children }) {
  return (
    <div
      className="dashboard-modal-backdrop"
      onClick={onClose}
    >
      <div
        className="dashboard-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="dashboard-modal-heading">
          <h2>{title}</h2>

          <button
            onClick={onClose}
            aria-label="Close popup"
          >
            <X size={19} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

/* DEPLOYMENT PIPELINE */

function DeploymentPipeline() {
  return (
    <section className="dashboard-panel deployment-panel">
      <div className="panel-heading">
        <div className="panel-title">
          <GitBranch />
          <h2>Deployment Pipeline</h2>
          <span>(Latest Run)</span>
        </div>

        <div className="pipeline-run-info">
          <span className="run-number">Run #2487</span>

          <span className="success-badge">
            <CheckCircle2 size={14} />
            Success
          </span>
        </div>
      </div>

      <div className="deployment-stages">
        {stages.map((stage, index) => {
          const Icon = stage.icon;

          return (
            <React.Fragment key={stage.name}>
              <div className="deployment-stage">
                <div className="stage-circle">
                  <Icon size={27} />

                  <span className="stage-check">
                    <CheckCircle2 size={16} />
                  </span>
                </div>

                <strong>{stage.name}</strong>
                <h3>{stage.count}</h3>
                <span>{stage.label}</span>
              </div>

              {index !== stages.length - 1 && (
                <ArrowRight className="stage-arrow" />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </section>
  );
}

/* PIPELINE ACTIVITY */

function PipelineActivity({ period, setPeriod }) {
  return (
    <section className="dashboard-panel activity-panel">
      <div className="panel-heading">
        <div className="panel-title">
          <TrendingUp />
          <h2>Pipeline Activity</h2>
        </div>

        <select
          className="period-select"
          value={period}
          onChange={(event) =>
            setPeriod(Number(event.target.value))
          }
        >
          <option value={7}>Last 7 Days</option>
          <option value={30}>Last 30 Days</option>
          <option value={90}>Last 90 Days</option>
        </select>
      </div>

      <div className="activity-chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={activityData[period]}>
            <CartesianGrid
              stroke="#173b5b"
              vertical={false}
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="day"
              stroke="#8da8c4"
              tick={{ fontSize: 11 }}
            />

            <YAxis
              stroke="#8da8c4"
              domain={[0, 50]}
              tick={{ fontSize: 11 }}
            />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="success"
              name="Successful Runs"
              stroke="#079cff"
              strokeWidth={3}
              dot={{ fill: "#fff", stroke: "#079cff", r: 4 }}
            />

            <Line
              type="monotone"
              dataKey="failed"
              name="Failed Runs"
              stroke="#ff4b60"
              strokeWidth={3}
              dot={{ fill: "#fff", stroke: "#ff4b60", r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="activity-legend">
        <span>
          <i className="legend-success" />
          Successful Runs
        </span>

        <span>
          <i className="legend-failed" />
          Failed Runs
        </span>
      </div>
    </section>
  );
}

/* DEPLOYMENT RISK */

function DeploymentRisk() {
  return (
    <section className="dashboard-panel risk-panel">
      <div className="panel-heading">
        <div className="panel-title">
          <ShieldCheck />
          <h2>Deployment Risk</h2>
        </div>
      </div>

      <div className="risk-content">
        <div className="risk-gauge">
          <div className="risk-gauge-visual">
            <svg
              viewBox="0 0 200 130"
              className="risk-gauge-svg"
              role="img"
              aria-label="Deployment risk score 72 out of 100"
            >
              <path
                d="M 30 110 A 70 70 0 0 1 170 110"
                fill="none"
                stroke="#16395b"
                strokeWidth="13"
                strokeLinecap="round"
              />
              <path
                d="M 30 110 A 70 70 0 0 1 170 110"
                fill="none"
                stroke="#ffab20"
                strokeWidth="13"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray="72 100"
              />
            </svg>

            <div className="risk-score">
              <strong>72</strong>
              <span>/ 100</span>
            </div>
          </div>

          <span className="risk-level">High</span>
        </div>

        <div className="risk-factors">
          <h3>Key Factors</h3>
          <div>
            <Code2 />
            <span>Similar dependency change (2 times)</span>
          </div>
          <div>
            <Clock3 />
            <span>Previous build failures on related updates</span>
          </div>
          <div>
            <FlaskConical />
            <span>Test coverage below target (76%)</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* HINDSIGHT MEMORY */

function HindsightInsight({ onViewMemory }) {
  return (
    <section className="dashboard-panel hindsight-panel">
      <div className="panel-heading">
        <div className="panel-title">
          <BrainCircuit />
          <h2>Hindsight Memory Insight</h2>
        </div>

        <span className="memory-badge">
          <Layers3 size={14} />
          Recalled from memory
        </span>
      </div>

      <div className="memory-content">
        <div className="memory-document">
          <FileText size={45} />
        </div>

        <div className="memory-details">
          <h3>
            Similar dependency conflict resolved before
          </h3>

          <p>
            A dependency update previously caused a build
            failure, which was resolved by pinning a compatible
            dependency version.
          </p>

          <button
            className="outline-button"
            onClick={onViewMemory}
          >
            View Memory <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}

/* RECENT PIPELINE RUNS */

function RecentRuns({ onViewAll }) {
  return (
    <section className="dashboard-panel recent-panel">
      <div className="panel-heading">
        <div className="panel-title">
          <Layers3 />
          <h2>Recent Pipeline Runs</h2>
        </div>

        <button
          className="text-button"
          onClick={onViewAll}
        >
          View All Runs <ArrowRight size={15} />
        </button>
      </div>

      <div className="recent-table-wrapper">
        <table className="recent-table">
          <thead>
            <tr>
              <th>Workflow</th>
              <th>Branch</th>
              <th>Commit</th>
              <th>Status</th>
              <th>Duration</th>
              <th>Time</th>
            </tr>
          </thead>

          <tbody>
            {recentRuns.map((run) => (
              <tr key={run.commit}>
                <td>
                  <span className="workflow-name">
                    <GitBranch size={17} />
                    {run.workflow}
                  </span>
                </td>

                <td>
                  <span
                    className={`branch-tag ${run.branch.replace("/", "-")}`}
                  >
                    {run.branch}
                  </span>
                </td>

                <td>
                  <span className="commit-id">
                    <Link2 size={13} />
                    {run.commit}
                  </span>
                </td>

                <td>
                  <span
                    className={`table-status ${run.status.toLowerCase()}`}
                  >
                    {run.status === "Success" && (
                      <CheckCircle2 size={13} />
                    )}

                    {run.status === "Failed" && (
                      <XCircle size={13} />
                    )}

                    {run.status === "Risk" && (
                      <AlertTriangle size={13} />
                    )}

                    {run.status}
                  </span>
                </td>

                <td>{run.duration}</td>
                <td>{run.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* RECOMMENDATION */

function Recommendation({ onReview }) {
  return (
    <section className="dashboard-panel recommendation-panel">
      <div className="recommendation-heading">
        <Zap size={29} />
        <h2>Recommended Next Step</h2>
      </div>

      <p>
        Review dependency compatibility and consider using a
        compatible dependency version before proceeding with
        deployment.
      </p>

      <button
        className="recommendation-button"
        onClick={onReview}
      >
        Review Recommendation
        <ArrowRight size={17} />
      </button>
    </section>
  );
}

/* MAIN DASHBOARD */

export default function Dashboard({
  onNavigate = () => {},
  onSignOut = () => {},
}) {
  const [period, setPeriod] = useState(7);
  const [repository, setRepository] = useState(repositories[0]);

  const [openMenu, setOpenMenu] = useState("");
  const [popup, setPopup] = useState("");

  const [refreshing, setRefreshing] = useState(false);

  const refreshDashboard = () => {
    setRefreshing(true);

    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const closeMenu = () => {
    setOpenMenu("");
  };

  return (
    <div
      className="dashboard-page"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          closeMenu();
          setPopup("");
        }
      }}
    >
      {/* HEADER */}

      <header className="dashboard-main-header">
        <div>
          <h1>Dashboard</h1>

          <p>
            Monitor pipeline health, analyze failures, learn from
            past deployments, and take action with confidence.
          </p>
        </div>

        <div className="dashboard-header-actions">

          {/* REPOSITORY SELECTOR */}

          <div className="dashboard-dropdown-wrap">
            <button
              className="repository-selector"
              onClick={() =>
                setOpenMenu(
                  openMenu === "repo" ? "" : "repo"
                )
              }
            >
              <GitBranch size={17} />
              {repository}
              <ChevronDown size={14} />
            </button>

            {openMenu === "repo" && (
              <div className="dashboard-dropdown">
                <strong className="dropdown-heading">
                  Select Repository
                </strong>

                {repositories.map((repo) => (
                  <button
                    key={repo}
                    onClick={() => {
                      setRepository(repo);
                      closeMenu();
                    }}
                  >
                    {repo === repository && (
                      <CheckCircle2 size={14} />
                    )}

                    {repo}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* GITHUB STATUS */}

          <button
            className="github-connected"
            onClick={() => setPopup("github")}
          >
            <CheckCircle2 size={16} />
            GitHub Connected
          </button>

          {/* NOTIFICATIONS */}

          <div className="dashboard-dropdown-wrap">
            <button
              className="header-icon-button"
              aria-label="Notifications"
              onClick={() =>
                setOpenMenu(
                  openMenu === "notifications"
                    ? ""
                    : "notifications"
                )
              }
            >
              <Bell size={21} />
              <span className="notification-dot" />
            </button>

            {openMenu === "notifications" && (
              <div className="dashboard-dropdown notification-dropdown">
                <strong className="dropdown-heading">
                  Notifications
                </strong>

                <div className="notification-item">
                  <AlertTriangle size={17} />
                  <span>
                    4 deployment risk alerts need review.
                  </span>
                </div>

                <div className="notification-item">
                  <XCircle size={17} />
                  <span>
                    Backend build failed recently.
                  </span>
                </div>

                <div className="notification-item">
                  <CheckCircle2 size={17} />
                  <span>
                    Latest staging deployment succeeded.
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* ADMIN PROFILE */}

          <div className="dashboard-dropdown-wrap">
            <button
              className="profile-avatar"
              aria-label="Admin profile"
              onClick={() =>
                setOpenMenu(
                  openMenu === "profile" ? "" : "profile"
                )
              }
            >
              A
            </button>

            {openMenu === "profile" && (
              <div className="dashboard-dropdown profile-dropdown">
                <div className="profile-dropdown-header">
                  <div className="profile-avatar-small">
                    A
                  </div>

                  <div>
                    <strong>Admin</strong>
                    <span>Project Lead</span>
                  </div>
                </div>

                <div className="profile-dropdown-divider" />

                <button
                  onClick={() => {
                    closeMenu();
                    onNavigate("Settings");
                  }}
                >
                  <User size={16} />
                  Account Settings
                </button>

                <button
                  className="signout-option"
                  onClick={() => {
                    closeMenu();
                    setPopup("signout");
                  }}
                >
                  <LogOut size={16} />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* REFRESH */}

      <div className="dashboard-refresh-row">
        <button
          className="dashboard-refresh-action"
          onClick={refreshDashboard}
          disabled={refreshing}
        >
          <RefreshCw
            size={14}
            className={refreshing ? "refresh-spinning" : ""}
          />

          {refreshing ? "Refreshing..." : "Refresh dashboard"}
        </button>
      </div>

      {/* OVERVIEW */}

      <div className="overview-grid">
        {metrics.map((item) => (
          <MetricCard item={item} key={item.title} />
        ))}
      </div>

      {/* PIPELINE AND ACTIVITY */}

      <div className="dashboard-grid pipeline-activity-grid">
        <DeploymentPipeline />

        <PipelineActivity
          period={period}
          setPeriod={setPeriod}
        />
      </div>

      {/* INTELLIGENCE */}

      <div className="dashboard-grid intelligence-grid">
        <DeploymentRisk />

        <HindsightInsight
          onViewMemory={() => onNavigate("Hindsight Memory")}
        />
      </div>

      {/* RECENT RUNS AND RECOMMENDATIONS */}

      <div className="dashboard-grid bottom-grid">
        <RecentRuns
          onViewAll={() => onNavigate("Pipelines")}
        />

        <Recommendation
          onReview={() => setPopup("recommendation")}
        />
      </div>

      {/* FOOTER */}

      <footer className="dashboard-footer">
        DeploySage AI · Hindsight-powered DevOps Agent

        <span>Illustrative dashboard data</span>
      </footer>

      {/* GITHUB POPUP */}

      {popup === "github" && (
        <Popup
          title="GitHub Connection"
          onClose={() => setPopup("")}
        >
          <p className="popup-success">
            <CheckCircle2 size={17} />
            GitHub connection is represented as connected in this demo.
          </p>

          <p>
            Selected repository: <strong>{repository}</strong>
          </p>

          <p>
            Live GitHub authentication and repository
            synchronization require backend integration.
          </p>

          <button
            className="modal-primary-button"
            onClick={() => setPopup("")}
          >
            Close
          </button>
        </Popup>
      )}

      {/* RECOMMENDATION POPUP */}

      {popup === "recommendation" && (
        <Popup
          title="Deployment Recommendation"
          onClose={() => setPopup("")}
        >
          <span className="risk-level">High priority</span>

          <h3 className="popup-subtitle">
            Review dependency compatibility
          </h3>

          <p>
            Check whether the current dependency update is
            compatible with the project. Compare it with
            previous failures before approving production
            deployment.
          </p>

          <p>
            <strong>Suggested review:</strong> inspect package
            versions, run automated tests, and request human
            approval before deployment.
          </p>

          <button
            className="modal-primary-button"
            onClick={() => {
              setPopup("");
              onNavigate("Approvals & Actions");
            }}
          >
            Go to Approvals & Actions
          </button>
        </Popup>
      )}

      {/* SIGN OUT CONFIRMATION */}

      {popup === "signout" && (
        <Popup
          title="Confirm Sign Out"
          onClose={() => setPopup("")}
        >
          <div className="signout-content">
            <div className="signout-icon">
              <LogOut size={28} />
            </div>

            <h3>
              Are you sure you want to sign out?
            </h3>

            <p>
              You can return to DeploySage AI later.
            </p>

            <div className="signout-actions">
              <button
                className="cancel-signout"
                onClick={() => setPopup("")}
              >
                Cancel
              </button>

              <button
                className="confirm-signout"
                onClick={() => {
                  setPopup("");
                  onSignOut();
                }}
              >
                Yes, Sign Out
              </button>
            </div>
          </div>
        </Popup>
      )}
    </div>
  );
}