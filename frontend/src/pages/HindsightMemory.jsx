
import { useMemo, useState } from "react";
import {
  Brain,
  Search,
  Database,
  Activity,
  Clock3,
  Lightbulb,
  GitBranch,
  ChevronRight,
  Filter,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";
import "./HindsightMemory.css";

const memories = [
  {
    id: "MEM-1042",
    title: "Database connection failure",
    description:
      "Repeated PostgreSQL connection failures occurred after environment variable changes.",
    repository: "deploysage/backend-api",
    type: "Failure",
    confidence: 96,
    date: "Today, 10:42 AM",
    lesson: "Validate database credentials and connection settings before deployment.",
  },
  {
    id: "MEM-1038",
    title: "Successful rollback strategy",
    description:
      "A previous deployment was recovered successfully using the rollback workflow.",
    repository: "deploysage/frontend",
    type: "Success",
    confidence: 92,
    date: "Yesterday, 4:20 PM",
    lesson: "Keep the previous stable build available before production releases.",
  },
  {
    id: "MEM-1029",
    title: "Dependency version conflict",
    description:
      "An incompatible dependency version caused repeated build failures.",
    repository: "deploysage/payment-service",
    type: "Failure",
    confidence: 89,
    date: "Dec 14, 2026",
    lesson: "Check dependency compatibility and lockfile changes before running builds.",
  },
  {
    id: "MEM-1016",
    title: "Improved test coverage",
    description:
      "Adding integration tests helped prevent a recurring deployment issue.",
    repository: "deploysage/backend-api",
    type: "Learning",
    confidence: 94,
    date: "Dec 12, 2026",
    lesson: "Run integration tests before approving production deployment.",
  },
];

function HindsightMemory() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedMemory, setSelectedMemory] = useState(null);

  const filteredMemories = useMemo(() => {
    return memories.filter((memory) => {
      const matchesSearch =
        memory.title.toLowerCase().includes(search.toLowerCase()) ||
        memory.repository.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || memory.type === filter;

      return matchesSearch && matchesFilter;
    });
  }, [search, filter]);

  return (
    <section className="memory-page">
      <div className="memory-heading">
        <div>
          <span className="memory-eyebrow">
            INTELLIGENCE / CONTINUOUS LEARNING
          </span>
          <h1>Hindsight Memory</h1>
          <p>
            Learn from previous deployments and use past experiences
            to improve future decisions.
          </p>
        </div>

        <div className="memory-status">
          <span className="status-dot" />
          Memory system active
        </div>
      </div>

      <div className="memory-stats">
        <div className="memory-stat-card">
          <div className="memory-stat-icon blue">
            <Database size={21} />
          </div>
          <span>Total Memories</span>
          <h2>1,284</h2>
          <small>Experiences retained</small>
        </div>

        <div className="memory-stat-card">
          <div className="memory-stat-icon green">
            <CheckCircle2 size={21} />
          </div>
          <span>Successful Experiences</span>
          <h2>846</h2>
          <small>Positive deployment outcomes</small>
        </div>

        <div className="memory-stat-card">
          <div className="memory-stat-icon red">
            <AlertTriangle size={21} />
          </div>
          <span>Failure Experiences</span>
          <h2>312</h2>
          <small>Failures analysed and retained</small>
        </div>

        <div className="memory-stat-card">
          <div className="memory-stat-icon purple">
            <Lightbulb size={21} />
          </div>
          <span>Learned Insights</span>
          <h2>126</h2>
          <small>Reusable deployment lessons</small>
        </div>
      </div>

      <div className="memory-overview-grid">
        <div className="memory-panel memory-health">
          <div className="memory-panel-heading">
            <div>
              <h3>
                <Activity size={18} /> Memory System Health
              </h3>
              <p>Current memory engine status</p>
            </div>
            <span className="health-label">Operational</span>
          </div>

          <div className="health-score">
            <strong>98%</strong>
            <span>System health score</span>
          </div>

          <div className="health-progress">
            <div style={{ width: "98%" }} />
          </div>

          <div className="health-details">
            <div>
              <span>Memory storage</span>
              <strong>Connected</strong>
            </div>
            <div>
              <span>Last synchronization</span>
              <strong>2 minutes ago</strong>
            </div>
            <div>
              <span>Learning engine</span>
              <strong>Active</strong>
            </div>
          </div>
        </div>

        <div className="memory-panel memory-learning">
          <div className="memory-panel-heading">
            <div>
              <h3>
                <TrendingUp size={18} /> Learning Activity
              </h3>
              <p>Recent memory processing activity</p>
            </div>
            <span className="learning-badge">Last 7 days</span>
          </div>

          <div className="learning-chart">
            {[38, 58, 45, 76, 62, 88, 70].map((height, index) => (
              <div className="learning-bar-column" key={index}>
                <div
                  className="learning-bar"
                  style={{ height: `${height}%` }}
                />
                <span>
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="memory-panel memory-library">
        <div className="library-heading">
          <div>
            <h3>Deployment Memory Library</h3>
            <p>Browse previously stored deployment experiences and insights.</p>
          </div>

          <button
            className="memory-refresh"
            onClick={() => {
              setSearch("");
              setFilter("All");
            }}
          >
            <RefreshCw size={15} /> Reset filters
          </button>
        </div>

        <div className="memory-toolbar">
          <div className="memory-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search memories or repositories..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="memory-filter">
            <Filter size={16} />
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="All">All memories</option>
              <option value="Failure">Failures</option>
              <option value="Success">Successes</option>
              <option value="Learning">Learnings</option>
            </select>
          </div>
        </div>

        <div className="memory-list">
          {filteredMemories.length > 0 ? (
            filteredMemories.map((memory) => (
              <div className="memory-item" key={memory.id}>
                <div className={`memory-type-icon ${memory.type.toLowerCase()}`}>
                  {memory.type === "Failure" ? (
                    <AlertTriangle size={19} />
                  ) : memory.type === "Success" ? (
                    <CheckCircle2 size={19} />
                  ) : (
                    <Lightbulb size={19} />
                  )}
                </div>

                <div className="memory-item-content">
                  <div className="memory-item-title">
                    <h4>{memory.title}</h4>
                    <span className={`memory-tag ${memory.type.toLowerCase()}`}>
                      {memory.type}
                    </span>
                  </div>

                  <p>{memory.description}</p>

                  <div className="memory-meta">
                    <span><GitBranch size={13} /> {memory.repository}</span>
                    <span><Clock3 size={13} /> {memory.date}</span>
                  </div>
                </div>

                <div className="memory-confidence">
                  <span>Confidence</span>
                  <strong>{memory.confidence}%</strong>
                  <button
                    onClick={() => setSelectedMemory(memory)}
                    aria-label={`View ${memory.title}`}
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="memory-empty">
              No memories match your search.
            </div>
          )}
        </div>

        <div className="memory-footer">
          Showing {filteredMemories.length} of {memories.length} sample memories
        </div>
      </div>

      {selectedMemory && (
        <div
          className="memory-modal-backdrop"
          onClick={() => setSelectedMemory(null)}
        >
          <div
            className="memory-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="memory-modal-close"
              onClick={() => setSelectedMemory(null)}
            >
              ×
            </button>
            <span className="memory-eyebrow">{selectedMemory.id}</span>
            <h2>{selectedMemory.title}</h2>
            <p>{selectedMemory.description}</p>

            <div className="memory-lesson">
              <Lightbulb size={19} />
              <div>
                <strong>Learned insight</strong>
                <p>{selectedMemory.lesson}</p>
              </div>
            </div>

            <p className="modal-repository">
              Repository: {selectedMemory.repository}
            </p>
            <button
              className="memory-close-button"
              onClick={() => setSelectedMemory(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default HindsightMemory;
