import React, { useEffect, useState } from "react";
import {
  LayoutDashboard,
  TerminalSquare,
  Bell,
  Settings,
  BookOpen,
  LogOut,
  Server,
  Settings2,
  Thermometer,
  CheckCircle2,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Search,
  Filter,
  Download,
  RotateCw,
  XCircle,
  Database,
  Shield,
  Cloud,
  Network,
  Activity,
  Box,
  Cpu,
  Share2,
  GitMerge
} from "lucide-react";
import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState("processes");
  const [sysData, setSysData] = useState(null);
  const [processes, setProcesses] = useState([]);
  const [memHistory] = useState(() => Array.from({ length: 20 }, () => Math.random() * 40 + 20));

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("http://localhost:5000/system");
        const sys = await res.json();

        const procRes = await fetch("http://localhost:5000/processes");
        const proc = await procRes.json();

        setSysData(sys);
        
        // Use all fetched processes for the processes tab
        setProcesses(proc || []);
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };

    fetchData();
    const i = setInterval(fetchData, 2000);
    return () => clearInterval(i);
  }, []);

  const killProcess = async (pid) => {
    try {
      await fetch("http://localhost:5000/kill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pid })
      });
      // Optimistic update
      setProcesses(processes.filter(p => p.pid !== pid));
    } catch (err) {
      console.error("Failed to kill process");
    }
  };

  if (!sysData) {
    return (
      <div className="app-layout" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Initializing Systems...</div>
      </div>
    );
  }

  // Common calculations
  const cpuLoad = sysData.cpuUsage ? parseFloat(sysData.cpuUsage.toFixed(0)) : 42;
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (cpuLoad / 100) * circumference;
  const memUsedGB = (sysData.memory.used / 1024 / 1024 / 1024).toFixed(1);
  const memTotalGB = (sysData.memory.total / 1024 / 1024 / 1024).toFixed(0);
  const memPercent = (sysData.memory.used / sysData.memory.total) * 100;

  // Render Dashboard Content
  const renderDashboard = () => (
    <div className="dashboard-content">
      {/* CPU CARD */}
      <div className="card cpu-card">
        <div className="card-header">
          <div className="card-title">CPU LOAD ARCHITECTURE</div>
          <div className="status-badge">STABLE</div>
        </div>

        <div className="donut-container">
          <svg width="220" height="220" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="110" cy="110" r={radius} stroke="var(--border-color)" strokeWidth="8" fill="none" />
            <circle
              cx="110" cy="110" r={radius}
              stroke="var(--accent-blue)" strokeWidth="8" fill="none"
              strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
              strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
            />
          </svg>
          <div className="donut-center">
            <div className="donut-value">{cpuLoad}%</div>
            <div className="donut-label">LOAD AVG</div>
          </div>
        </div>

        <div className="cpu-metrics">
          <div className="metric-box">
            <div className="metric-label">THREADS</div>
            <div className="metric-val">{sysData.threads || '1,204'}</div>
          </div>
          <div className="metric-box">
            <div className="metric-label">TEMP</div>
            <div className="metric-val green">48.2°C</div>
          </div>
        </div>

        <div className="core-loads">
          <div className="core-row">
            <div className="core-info">
              <span>CORE 01 - 04</span>
              <span>{Math.max(10, cpuLoad - 10).toFixed(0)}%</span>
            </div>
            <div className="core-bar-bg">
              <div className="core-bar-fill" style={{ width: `${Math.max(10, cpuLoad - 10)}%` }}></div>
            </div>
          </div>
          <div className="core-row">
            <div className="core-info">
              <span>CORE 05 - 08</span>
              <span>{Math.min(100, cpuLoad + 16).toFixed(0)}%</span>
            </div>
            <div className="core-bar-bg">
              <div className="core-bar-fill" style={{ width: `${Math.min(100, cpuLoad + 16)}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* MEMORY CARD */}
      <div className="card memory-card">
        <div>
          <div className="memory-header">
            <div className="card-title">MEMORY CONSUMPTION</div>
            <div className="memory-val">
              {memUsedGB} GB <span className="memory-total">/ {memTotalGB} GB</span>
            </div>
          </div>
          
          <div className="memory-chart">
            {memHistory.map((h, i) => (
              <div key={i} className="mem-bar" style={{ height: `${h}%` }}></div>
            ))}
            <div className="mem-bar" style={{ height: `${memPercent}%` }}></div>
          </div>
          <div className="mem-labels">
            <span>T-60 MIN</span>
            <span>T-30 MIN</span>
            <span>CURRENT</span>
          </div>
        </div>
      </div>

      {/* UPTIME CARD */}
      <div className="card">
        <div className="card-title">NODE UPTIME</div>
        <div className="uptime-val">14D 06H 22M</div>
        <div className="boot-time">BOOT: 2023-10-12 08:44:12</div>
      </div>

      {/* NETWORK CARD */}
      <div className="card">
        <div className="card-header" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">NETWORK THROUGHPUT</div>
        </div>
        
        <div className="network-stats">
          <div>
            <div className="net-direction down"><ArrowDown size={14} strokeWidth={3} /> INCOMING</div>
            <div className="net-val">142.8 <span className="net-unit">MB/s</span></div>
          </div>
          <div>
            <div className="net-direction up"><ArrowUp size={14} strokeWidth={3} /> OUTGOING</div>
            <div className="net-val">12.1 <span className="net-unit">MB/s</span></div>
          </div>
        </div>

        <div className="net-bottom">
          <div className="net-item">
            <span className="net-item-label">PACKETS/S</span>
            <span className="net-item-val">4,209</span>
          </div>
          <div className="net-item">
            <span className="net-item-label">LATENCY</span>
            <span className="net-item-val">14ms</span>
          </div>
          <div className="net-item">
            <span className="net-item-label">LOSS</span>
            <span className="net-item-val" style={{ color: 'var(--accent-green)' }}>0.00%</span>
          </div>
        </div>
      </div>

      {/* SYSTEM HEALTH */}
      <div className="card">
        <div className="card-title" style={{ marginBottom: '1.5rem' }}>SYSTEM HEALTH</div>
        <div className="health-list">
          <div className="health-item">
            <div className="health-icon good"><CheckCircle2 size={20} /></div>
            <div className="health-name">KERNEL</div>
            <div className="health-status good">v6.4.2-LTS</div>
          </div>
          <div className="health-item">
            <div className="health-icon good"><CheckCircle2 size={20} /></div>
            <div className="health-name">FIREWALL</div>
            <div className="health-status good">ACTIVE</div>
          </div>
          <div className="health-item">
            <div className="health-icon warn"><AlertTriangle size={20} /></div>
            <div className="health-name">DISKS</div>
            <div className="health-status warn">
              {sysData.disk ? `${sysData.disk.use.toFixed(0)}% FULL` : '84% FULL'}
            </div>
          </div>
        </div>
      </div>

      {/* ACTIVE PROCESSES MINI */}
      <div className="card">
        <div className="card-title" style={{ marginBottom: '1.5rem' }}>ACTIVE PROCESSES</div>
        <div className="process-list">
          {processes.slice(0, 3).map((p, i) => (
            <div className="process-item" key={i}>
              <div className="process-info">
                <span className="process-name">{p.name || 'unknown'}</span>
                <span className="process-pid">PID {p.pid}</span>
              </div>
              <div className="process-cpu">{p.cpu}%</div>
            </div>
          ))}
        </div>
        <button className="btn-ghost" onClick={() => setActiveTab('processes')}>VIEW ALL PROCESSES</button>
      </div>
    </div>
  );

  // Helper to map process name to an icon and styled path
  const getProcessMeta = (name) => {
    const lName = name.toLowerCase();
    if (lName.includes("postgres") || lName.includes("sql")) return { icon: <Database size={16} />, color: "var(--accent-blue)", path: `/usr/bin/${name}` };
    if (lName.includes("node") || lName.includes("react")) return { icon: <Box size={16} />, color: "var(--accent-yellow)", path: `/home/app/${name}` };
    if (lName.includes("audit") || lName.includes("sec")) return { icon: <Shield size={16} />, color: "var(--text-main)", path: `/sbin/${name}` };
    if (lName.includes("sync") || lName.includes("cloud")) return { icon: <Cloud size={16} />, color: "var(--accent-blue)", path: `/opt/cloud/${name}` };
    if (lName.includes("backup") || lName.includes("legacy")) return { icon: <AlertTriangle size={16} />, color: "var(--accent-red)", path: `/tmp/${name}.sh` };
    return { icon: <TerminalSquare size={16} />, color: "var(--text-muted)", path: `/bin/${name}` };
  };

  const getProcessStateUI = (stateStr, cpu) => {
    // If it's heavy CPU, mark busy. If zombie/dead in string, mark zombie.
    const s = stateStr ? stateStr.toLowerCase() : "";
    if (s.includes("zombie") || s.includes("dead")) return { label: "ZOMBIE", dot: "var(--accent-red)" };
    if (cpu > 10) return { label: "BUSY", dot: "var(--accent-yellow)" };
    if (s.includes("sleep") || s.includes("idle") || cpu === 0) return { label: "IDLE", dot: "var(--text-muted)" };
    return { label: "RUNNING", dot: "var(--accent-green)" };
  };

  // Render Processes Content
  const renderProcesses = () => (
    <div className="processes-content">
      {/* Top Stats Row */}
      <div className="processes-stats-row">
        
        {/* Total Processes Card */}
        <div className="card proc-stat-card">
          <div className="bg-icon"><GitMerge size={120} strokeWidth={0.5} /></div>
          <div className="card-title">TOTAL PROCESSES</div>
          <div className="proc-stat-val">124</div>
          <div className="proc-stat-trend">
            <ArrowUp size={12} strokeWidth={3} /> 12% <span className="trend-text">VS LAST CYCLE</span>
          </div>
        </div>

        {/* Active Threads Card */}
        <div className="card proc-stat-card">
          <div className="bg-icon"><Share2 size={120} strokeWidth={0.5} /></div>
          <div className="card-title">ACTIVE THREADS</div>
          <div className="proc-stat-val">{sysData.threads ? sysData.threads * 153 : '1,842'}</div>
          <div className="thread-bar-bg">
            <div className="thread-bar-fill"></div>
          </div>
        </div>

        {/* Resource Distribution Card */}
        <div className="card proc-stat-card wide">
          <div className="card-header" style={{ marginBottom: '1rem' }}>
            <div className="card-title">RESOURCE LOAD DISTRIBUTION</div>
            <div className="status-badge" style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)', color: 'var(--accent-green)' }}>OPTIMAL</div>
          </div>
          <div className="sys-health-text">System Health 98.2%</div>
          
          <div className="resource-boxes">
            <div className="resource-box blue-glow">
              <span className="res-label">CPU:</span> <span className="res-val">{cpuLoad}%</span>
            </div>
            <div className="resource-box green-glow">
              <span className="res-label">RAM:</span> <span className="res-val">{memPercent.toFixed(0)}%</span>
            </div>
            <div className="resource-box yellow-glow">
              <span className="res-label">I/O:</span> <span className="res-val">09%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Processes Table */}
      <div className="card table-card">
        <div className="table-header-row">
          <div className="table-title">
            <Activity size={20} className="blue-icon" /> Active Processes
          </div>
          <div className="table-actions">
            <button className="btn-outline"><Filter size={14} /> FILTER</button>
            <button className="btn-outline"><Download size={14} /> EXPORT</button>
          </div>
        </div>

        <div className="table-container">
          <table className="full-table">
            <thead>
              <tr>
                <th>PROCESS NAME</th>
                <th>PID</th>
                <th>STATUS</th>
                <th>CPU%</th>
                <th>RAM USAGE</th>
                <th style={{ textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {/* Mock injected specific rows if true list doesn't have them, to perfectly match screenshot if needed. We'll use real data but apply the styles */}
              {processes.map((p, i) => {
                const meta = getProcessMeta(p.name);
                const stateUI = getProcessStateUI(p.state, p.cpu);
                return (
                  <tr key={p.pid + i}>
                    <td>
                      <div className="proc-name-col">
                        <div className="proc-icon" style={{ color: meta.color, backgroundColor: `color-mix(in srgb, ${meta.color} 10%, transparent)` }}>
                          {meta.icon}
                        </div>
                        <div className="proc-details">
                          <div className="p-name">{p.name}</div>
                          <div className="p-path">{meta.path}</div>
                        </div>
                      </div>
                    </td>
                    <td className="mono-text">{p.pid}</td>
                    <td>
                      <div className="status-col" style={{ color: stateUI.dot }}>
                        <span className="status-dot-small" style={{ backgroundColor: stateUI.dot }}></span>
                        {stateUI.label}
                      </div>
                    </td>
                    <td className="mono-text" style={{ color: stateUI.dot }}>{p.cpu.toFixed(1)}%</td>
                    <td className="mono-text">{p.memory > 1000 ? (p.memory/1024).toFixed(1) + ' GB' : p.memory.toFixed(0) + ' MB'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-icons">
                        <RotateCw size={16} className="act-icon refresh" />
                        <XCircle size={16} className="act-icon kill" onClick={() => killProcess(p.pid)} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          <div className="showing-text">SHOWING 1-{Math.min(processes.length, 20)} OF {processes.length} PROCESSES</div>
          <div className="pagination">
            <button className="page-btn">&lt;</button>
            <button className="page-btn active">1</button>
            <button className="page-btn">2</button>
            <button className="page-btn">3</button>
            <button className="page-btn">&gt;</button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="app-layout">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="node-status">
          <div className="node-title">
            <div className="status-dot"></div>
            NODE-01
          </div>
          <div className="node-subtitle">STATUS: OPERATIONAL</div>
        </div>

        <nav className="nav-links">
          <a className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <LayoutDashboard size={18} /> DASHBOARD
          </a>
          <a className={`nav-item ${activeTab === 'processes' ? 'active' : ''}`} onClick={() => setActiveTab('processes')}>
            <TerminalSquare size={18} /> PROCESSES
          </a>
        </nav>

      </aside>

      {/* MAIN AREA */}
      <main className="main-area">
        {/* TOP NAVIGATION */}
        <header className="top-nav">
          <div className="top-nav-left" style={activeTab === 'processes' ? { width: '400px' } : {}}>
            <div className="brand">SYSTEM COMMAND</div>
            
            {activeTab === 'dashboard' ? (
              <div className="top-tabs">
                <div className="tab active">Overview</div>
                <div className="tab">Analytics</div>
                <div className="tab">Nodes</div>
              </div>
            ) : (
              <div className="search-bar-container">
                <Search size={16} className="search-icon" />
                <input type="text" className="search-input" placeholder="SEARCH PROCESSES..." />
              </div>
            )}
            
          </div>
          <div className="top-nav-right">
            <div className="icon-group">
              <Server size={18} />
              <Settings2 size={18} />
              <Thermometer size={18} />
            </div>
            <button className="btn-optimize">OPTIMIZE</button>
            <div className="avatar"></div>
          </div>
        </header>

        {/* CONTENT */}
        {activeTab === 'dashboard' ? renderDashboard() : renderProcesses()}
      </main>
    </div>
  );
}

export default App;