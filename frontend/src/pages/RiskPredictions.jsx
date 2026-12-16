import { useState } from "react";
import {
  ShieldAlert, ShieldCheck, AlertTriangle, Activity,
  TrendingUp, TrendingDown, Clock3, GitBranch,
  Search, ChevronRight, Bot, CheckCircle2,
  AlertCircle, ArrowUpRight
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis,
  YAxis, Tooltip, CartesianGrid, BarChart,
  Bar
} from "recharts";
import "./RiskPredictions.css";

const trend = [
  { day: "Mon", risk: 32 },
  { day: "Tue", risk: 45 },
  { day: "Wed", risk: 38 },
  { day: "Thu", risk: 62 },
  { day: "Fri", risk: 51 },
  { day: "Sat", risk: 43 },
  { day: "Sun", risk: 35 },
];

const factors = [
  { name: "Recent pipeline failures", value: 82 },
  { name: "Dependency vulnerabilities", value: 67 },
  { name: "Configuration changes", value: 48 },
  { name: "Test coverage gaps", value: 35 },
];

const deployments = [
  {
    id: "DEP-301",
    name: "Backend API v2.4",
    repo: "deploysage/backend-api",
    branch: "main",
    score: 87,
    level: "High",
    time: "Today, 10:30 AM",
    factors: ["Repeated pipeline failures", "Database configuration changes", "Low test coverage"],
    recommendation: "Review database configuration, run integration tests and verify the latest pipeline failures before deployment.",
  },
  {
    id: "DEP-302",
    name: "Frontend Release v1.8",
    repo: "deploysage/frontend",
    branch: "release",
    score: 58,
    level: "Medium",
    time: "Today, 1:00 PM",
    factors: ["Dependency updates", "Moderate test coverage"],
    recommendation: "Run dependency compatibility checks and complete the frontend regression test suite.",
  },
  {
    id: "DEP-303",
    name: "Payment Service v3.1",
    repo: "deploysage/payment-service",
    branch: "main",
    score: 22,
    level: "Low",
    time: "Tomorrow, 9:00 AM",
    factors: ["Stable recent builds", "Successful test runs"],
    recommendation: "Continue with standard deployment monitoring and verify service health after release.",
  },
];

export default function RiskPredictions() {
  const [selected, setSelected] = useState(deployments[0]);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");

  const visibleDeployments = deployments.filter((item) => {
    const matchesLevel = filter === "All" || item.level === filter;
    const matchesSearch = `${item.name} ${item.repo}`
      .toLowerCase().includes(query.toLowerCase());
    return matchesLevel && matchesSearch;
  });

  const riskColor = (level) => {
    if (level === "High") return "high";
    if (level === "Medium") return "medium";
    return "low";
  };

  return (
    <div className="risk-page">
      <div className="risk-heading">
        <div>
          <div className="risk-kicker">PREDICTIVE INTELLIGENCE / DEPLOYMENT SAFETY</div>
          <h1>Risk Predictions</h1>
          <p>Identify deployment risks early and make safer release decisions.</p>
        </div>
        <div className="risk-status">
          <span className="risk-status-dot"/>
          Prediction engine active
        </div>
      </div>

      <section className="risk-overview">
        <div className="risk-score-card">
          <div className="risk-score-heading">
            <div>
              <span className="risk-card-label">OVERALL DEPLOYMENT RISK</span>
              <h2>Risk Overview</h2>
            </div>
            <ShieldAlert size={22}/>
          </div>
          <div className="risk-score-content">
            <div className="risk-score-number">
              <strong>67</strong><span>/100</span>
              <small>Elevated risk</small>
            </div>
            <div className="risk-score-meter">
              <div className="risk-meter-track">
                <span style={{width:"67%"}}/>
              </div>
              <div className="risk-meter-labels">
                <span>Low</span><span>Medium</span><span>High</span>
              </div>
            </div>
          </div>
          <p className="risk-score-description">
            Several deployment conditions require attention before the next release.
          </p>
        </div>

        <div className="risk-summary-card">
          <div className="risk-summary-icon red"><AlertTriangle size={19}/></div>
          <span>High Risk</span>
          <strong>08</strong>
          <small>Deployments requiring attention</small>
        </div>
        <div className="risk-summary-card">
          <div className="risk-summary-icon orange"><Activity size={19}/></div>
          <span>Medium Risk</span>
          <strong>14</strong>
          <small>Deployments to monitor</small>
        </div>
        <div className="risk-summary-card">
          <div className="risk-summary-icon green"><ShieldCheck size={19}/></div>
          <span>Low Risk</span>
          <strong>23</strong>
          <small>Relatively stable deployments</small>
        </div>
      </section>

      <div className="risk-charts-grid">
        <section className="risk-panel">
          <div className="risk-panel-heading">
            <div>
              <h3>Deployment Risk Trend</h3>
              <p>Predicted risk score over the last 7 days</p>
            </div>
            <span className="risk-period">7 days</span>
          </div>
          <div className="risk-trend-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a879ff" stopOpacity={0.3}/>
                    <stop offset="100%" stopColor="#a879ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#26344a" strokeDasharray="4 5" vertical={false}/>
                <XAxis dataKey="day" stroke="#8292ac" tickLine={false} axisLine={false}/>
                <YAxis domain={[0,100]} stroke="#8292ac" tickLine={false} axisLine={false}/>
                <Tooltip contentStyle={{background:"#111d30",border:"1px solid #30435e",borderRadius:8,color:"#fff"}}/>
                <Area type="monotone" dataKey="risk" stroke="#aa83ff" strokeWidth={2.5} fill="url(#riskGradient)"/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="risk-panel">
          <div className="risk-panel-heading">
            <div>
              <h3>Contributing Risk Factors</h3>
              <p>Factors influencing deployment risk</p>
            </div>
          </div>
          <div className="risk-factors-list">
            {factors.map((factor) => (
              <div className="risk-factor" key={factor.name}>
                <div className="risk-factor-label">
                  <span>{factor.name}</span><strong>{factor.value}%</strong>
                </div>
                <div className="risk-factor-track">
                  <span style={{width:`${factor.value}%`}}/>
                </div>
              </div>
            ))}
          </div>
          <div className="risk-factor-note">
            <AlertCircle size={15}/>
            Historical pipeline behaviour influences these sample scores.
          </div>
        </section>
      </div>

      <section className="risk-panel deployment-panel">
        <div className="risk-panel-heading deployment-heading">
          <div>
            <h3>Predicted Deployment Risks</h3>
            <p>Review upcoming deployments and their predicted risk levels</p>
          </div>
          <div className="risk-filters">
            <div className="risk-search">
              <Search size={14}/>
              <input
                placeholder="Search deployments..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option>All</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>
        </div>

        <div className="risk-deployment-list">
          {visibleDeployments.map((item) => (
            <button
              key={item.id}
              className={`risk-deployment-row ${selected.id === item.id ? "active" : ""}`}
              onClick={() => setSelected(item)}
            >
              <span className={`risk-deployment-icon ${riskColor(item.level)}`}>
                <GitBranch size={18}/>
              </span>
              <span className="risk-deployment-main">
                <strong>{item.name}</strong>
                <small>{item.id} · {item.repo}</small>
              </span>
              <span className={`risk-level ${riskColor(item.level)}`}>{item.level} Risk</span>
              <span className="risk-deployment-score">{item.score}<small>/100</small></span>
              <ChevronRight size={17}/>
            </button>
          ))}
          {visibleDeployments.length === 0 && (
            <p className="risk-empty">No deployments match your search.</p>
          )}
        </div>
      </section>

      <div className="risk-bottom-grid">
        <section className="risk-panel readiness-panel">
          <div className="risk-panel-heading">
            <div>
              <h3><ShieldCheck size={17}/> Deployment Readiness</h3>
              <p>Assessment for {selected.id}</p>
            </div>
            <span className={`risk-level ${riskColor(selected.level)}`}>
              {selected.level} Risk
            </span>
          </div>
          <div className="readiness-content">
            <div className="readiness-score">
              <div>
                <span>Risk score</span>
                <strong>{selected.score}<small>/100</small></strong>
              </div>
              <div className={`readiness-indicator ${riskColor(selected.level)}`}>
                {selected.level === "Low" ? <CheckCircle2 size={22}/> : <AlertTriangle size={22}/>}
              </div>
            </div>
            <div className="readiness-meter">
              <span style={{width:`${selected.score}%`}}/>
            </div>
            <div className="readiness-details">
              <div><span>Repository</span><strong>{selected.repo}</strong></div>
              <div><span>Branch</span><strong>{selected.branch}</strong></div>
              <div><span>Scheduled time</span><strong>{selected.time}</strong></div>
            </div>
          </div>
        </section>

        <section className="risk-panel prevention-panel">
          <div className="risk-ai-heading">
            <span className="risk-ai-icon"><Bot size={19}/></span>
            <div><h3>AI Preventive Recommendations</h3><p>Suggested actions before deployment</p></div>
            <span className="risk-ai-label">AI INSIGHT</span>
          </div>
          <div className="risk-recommendation">
            <h4>Recommended actions</h4>
            <p>{selected.recommendation}</p>
            <div className="risk-contributors">
              <strong>Detected risk factors</strong>
              {selected.factors.map((factor) => (
                <span key={factor}><AlertCircle size={13}/>{factor}</span>
              ))}
            </div>
          </div>
          <div className="risk-human-note">
            <ShieldCheck size={15}/>
            Predictions are advisory. Deployment decisions remain with the team.
          </div>
        </section>
      </div>

      <div className="risk-demo-note">
        Demo environment · All risk scores and predictions are sample data, not live deployment assessments.
      </div>
    </div>
  );
}
