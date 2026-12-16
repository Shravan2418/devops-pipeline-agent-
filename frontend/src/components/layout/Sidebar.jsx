

import {
  LayoutDashboard,
  GitBranch,
  Workflow,
  Activity,
  TrendingUp,
  Brain,
  Server,
  ShieldCheck,
  Bot,
  Settings,
  Zap,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Repositories", icon: GitBranch },
  { name: "Pipelines", icon: Workflow },
  { name: "Failure Analysis", icon: Activity },
  { name: "Risk Predictions", icon: TrendingUp },
  { name: "Hindsight Memory", icon: Brain },
  { name: "Infrastructure", icon: Server },
  { name: "Approvals & Actions", icon: ShieldCheck },
  { name: "AI Assistant", icon: Bot },
  { name: "Settings", icon: Settings },
];

export default function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Zap size={23} />
        </div>
        <div>
          <h2>DeploySage<span>AI</span></h2>
          <p>DEVOPS INTELLIGENCE</p>
        </div>
      </div>

      <div className="sidebar-label">WORKSPACE</div>

      <nav className="sidebar-navigation">
        {navigation.map(({ name, icon: Icon }) => (
          <button
            key={name}
            className={`nav-item ${activePage === name ? "active" : ""}`}
            onClick={() => onNavigate(name)}
          >
            <Icon size={19} />
            <span>{name}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="memory-status">
          <span className="status-dot" />
          <div>
            <strong>Hindsight Memory</strong>
            <p>Memory System Active</p>
          </div>
        </div>
        <div className="sidebar-version">DeploySage AI · v1.0</div>
      </div>
    </aside>
  );
}
