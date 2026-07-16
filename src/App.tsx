import {
  Activity,
  AlertTriangle,
  Bell,
  Brain,
  ChevronDown,
  CircleSlash2,
  ClipboardList,
  Database,
  FileText,
  Filter,
  Gauge,
  HardDrive,
  LayoutDashboard,
  Laptop,
  MapPinned,
  Menu,
  Monitor,
  Radar,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  SquareUserRound,
  TriangleAlert,
  Users,
  KeyRound,
  Stethoscope,
  Shield,
  Factory,
  LogOut,
  Plus,
  ArrowRight,
  Layers3,
  Clock3,
  ScrollText,
  CheckCheck,
  Inbox,
  Map,
  FileSearch,
  ShieldCheck,
  ActivitySquare
} from 'lucide-react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, createContext, useContext } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Card, CardHeader, DataTable, SectionTitle, Badge, Button, Drawer, Input, MetricCard, SkeletonGrid, TableShell, toneForSeverity, BarChart, LineChart, DonutChart, Heatmap, Timeline, LiveFeed, BranchMap, NodeGraph, Paginator, EmptyState, getBranchTone, RiskGauge } from './lib/ui';
import type { AlertRecord, DeviceRecord, IncidentRecord, PrivilegedAccountRecord, ReportRecord, UserRecord } from './lib/mockData';
// @ts-expect-error Typescript doesn't know about pngs
import logoImg from './assets/logo.png';
import { branchActivity, branchComparison, branchData, branchRiskTrend, behaviorHeatmapData, departmentRisk, deviceData, deviceHealth, incidentData, incidentGraphLinks, incidentGraphNodes, liveFeed, loginStats, privilegedAccounts, reportData, riskDistribution, riskTrend, sessionData, highRiskUsers, alertsData, threatTrend } from './lib/mockData';
import { globalFilters, quickActions, sidebarNavigation, specs, topbarNavigation, userProfileMenu } from './lib/specs';

const navIcons: Record<string, JSX.Element> = {
  'layout-dashboard': <LayoutDashboard size={18} />,
  activity: <Activity size={18} />,
  bell: <Bell size={18} />,
  'shield-alert': <ShieldAlert size={18} />,
  brain: <Brain size={18} />,
  'triangle-alert': <TriangleAlert size={18} />,
  'key-round': <KeyRound size={18} />,
  laptop: <Laptop size={18} />,
  search: <Search size={18} />,
  radar: <Radar size={18} />,
  'file-text': <FileText size={18} />,
  'badge-check': <ShieldCheck size={18} />,
  sparkles: <Sparkles size={18} />,
  settings: <Settings size={18} />
};

const routeTitleMap: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/live-monitoring': 'Live Monitoring',
  '/alerts': 'Alerts',
  '/incidents': 'Incidents',
  '/behavior/users': 'Behavior Analytics - User Analytics',
  '/behavior/departments': 'Behavior Analytics - Department Analytics',
  '/behavior/timeline': 'Behavior Analytics - Behavior Timeline',
  '/risk': 'Risk Engine',
  '/risk/scoring': 'Risk Engine - Risk Scoring',
  '/risk/policies': 'Risk Engine - Adaptive Policies',
  '/pam/accounts': 'Privileged Access - Privileged Accounts',
  '/pam/requests': 'Privileged Access - Approval Requests',
  '/pam/sessions': 'Privileged Access - Session Monitoring',
  '/devices/trust': 'Device Monitoring - Device Trust',
  '/devices/endpoints': 'Device Monitoring - Endpoint Status',
  '/devices/hardware': 'Device Monitoring - Hardware Health',
  '/forensics': 'Forensics',
  '/threat-intelligence': 'Threat Intelligence',
  '/reports': 'Reports',
  '/compliance': 'Compliance',
  '/settings': 'Settings'
};

const notificationCategories = ['Critical', 'High', 'Medium', 'Low', 'Information'] as const;

const notificationItems = [
  { id: 'ntf-1', category: 'Critical', title: 'Critical branch spike detected', detail: 'Pune Main Branch risk rose to 82 with 14 active alerts.', time: '2m ago' },
  { id: 'ntf-2', category: 'High', title: '3 alerts assigned to you', detail: 'New alert queue items require triage and branch review.', time: '6m ago' },
  { id: 'ntf-3', category: 'Medium', title: 'Device isolation completed', detail: 'Endpoint WIN-042 was isolated after suspicious activity.', time: '11m ago' },
  { id: 'ntf-4', category: 'Low', title: 'Report export finished', detail: 'Executive Security Snapshot exported successfully.', time: '18m ago' },
  { id: 'ntf-5', category: 'Information', title: 'Risk engine updated', detail: 'Bank-wide baseline scores refreshed from live activity.', time: '24m ago' }
] as const;

type DrawerKind =
  | { type: 'branch'; name: string }
  | { type: 'alert'; id: string }
  | { type: 'incident'; id: string }
  | { type: 'user'; name: string }
  | { type: 'device'; hostname: string }
  | { type: 'session'; id: string }
  | { type: 'report'; id: string }
  | { type: 'account'; id: string }
  | { type: 'generic'; title: string; body: string };

function useSessionState<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    const stored = window.sessionStorage.getItem(key);
    return stored ? JSON.parse(stored) : initialValue;
  });

  useEffect(() => {
    window.sessionStorage.setItem(key, JSON.stringify(state));
  }, [key, state]);

  return [state, setState];
}

type AppContextType = {
  incidents: IncidentRecord[];
  setIncidents: React.Dispatch<React.SetStateAction<IncidentRecord[]>>;
  alerts: AlertRecord[];
  setAlerts: React.Dispatch<React.SetStateAction<AlertRecord[]>>;
  users: UserRecord[];
  setUsers: React.Dispatch<React.SetStateAction<UserRecord[]>>;
};

const AppStateContext = createContext<AppContextType | null>(null);

function useAppContext() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('Missing AppStateContext');
  return ctx;
}

function App() {
  const [loggedInRole, setLoggedInRole] = useState<string | null>(() => window.sessionStorage.getItem('trex-role'));

  const [incidents, setIncidents] = useSessionState<IncidentRecord[]>('trex-incidents', incidentData);
  const [alerts, setAlerts] = useSessionState<AlertRecord[]>('trex-alerts', alertsData);
  const [users, setUsers] = useSessionState<UserRecord[]>('trex-users', highRiskUsers as unknown as UserRecord[]);

  const handleLogin = (role: string) => {
    window.sessionStorage.setItem('trex-role', role);
    setLoggedInRole(role);
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem('trex-role');
    setLoggedInRole(null);
  };

  if (!loggedInRole) {
    return (
      <Routes>
        <Route path="*" element={<LoginPage onLogin={handleLogin} />} />
      </Routes>
    );
  }

  const ProtectedRoute = ({ role, moduleId, children }: { role: string; moduleId: string; children: React.ReactNode }) => {
    if (role === 'Super Admin' || roleAccessMap[role]?.includes(moduleId)) {
      return <>{children}</>;
    }
    return <Navigate to="/403" replace />;
  };

  return (
    <AppStateContext.Provider value={{ incidents, setIncidents, alerts, setAlerts, users, setUsers }}>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route element={<Shell userRole={loggedInRole} onLogout={handleLogout} />}>
        <Route path="/dashboard" element={<DashboardPage userRole={loggedInRole} />} />
        <Route path="/live-monitoring" element={<ProtectedRoute role={loggedInRole} moduleId="live_monitoring"><LiveMonitoringPage /></ProtectedRoute>} />
        <Route path="/alerts" element={<ProtectedRoute role={loggedInRole} moduleId="alerts"><AlertsPage /></ProtectedRoute>} />
        <Route path="/incidents" element={<ProtectedRoute role={loggedInRole} moduleId="incidents"><IncidentsPage /></ProtectedRoute>} />
        <Route path="/behavior/users" element={<ProtectedRoute role={loggedInRole} moduleId="behavior"><BehaviorPage variant="users" /></ProtectedRoute>} />
        <Route path="/behavior/departments" element={<ProtectedRoute role={loggedInRole} moduleId="behavior"><BehaviorPage variant="departments" /></ProtectedRoute>} />
        <Route path="/behavior/timeline" element={<ProtectedRoute role={loggedInRole} moduleId="behavior"><BehaviorPage variant="timeline" /></ProtectedRoute>} />
        <Route path="/risk" element={<ProtectedRoute role={loggedInRole} moduleId="risk"><RiskPage variant="overview" /></ProtectedRoute>} />
        <Route path="/risk/scoring" element={<ProtectedRoute role={loggedInRole} moduleId="risk"><RiskPage variant="scoring" /></ProtectedRoute>} />
        <Route path="/risk/policies" element={<ProtectedRoute role={loggedInRole} moduleId="risk"><RiskPage variant="policies" /></ProtectedRoute>} />
        <Route path="/pam/accounts" element={<ProtectedRoute role={loggedInRole} moduleId="privileged"><PamPage variant="accounts" /></ProtectedRoute>} />
        <Route path="/pam/requests" element={<ProtectedRoute role={loggedInRole} moduleId="privileged"><PamPage variant="requests" /></ProtectedRoute>} />
        <Route path="/pam/sessions" element={<ProtectedRoute role={loggedInRole} moduleId="privileged"><PamPage variant="sessions" /></ProtectedRoute>} />
        <Route path="/devices/trust" element={<ProtectedRoute role={loggedInRole} moduleId="devices"><DevicesPage variant="trust" /></ProtectedRoute>} />
        <Route path="/devices/endpoints" element={<ProtectedRoute role={loggedInRole} moduleId="devices"><DevicesPage variant="endpoints" /></ProtectedRoute>} />
        <Route path="/devices/hardware" element={<ProtectedRoute role={loggedInRole} moduleId="devices"><DevicesPage variant="hardware" /></ProtectedRoute>} />
        <Route path="/branch/:branchId" element={<ProtectedRoute role={loggedInRole} moduleId="dashboard"><BranchPage /></ProtectedRoute>} />
        <Route path="/forensics" element={<ProtectedRoute role={loggedInRole} moduleId="forensics"><ForensicsPage /></ProtectedRoute>} />
        <Route path="/threat-intelligence" element={<ProtectedRoute role={loggedInRole} moduleId="intelligence"><ThreatIntelligencePage /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute role={loggedInRole} moduleId="reports"><ReportsPage /></ProtectedRoute>} />
        <Route path="/compliance" element={<ProtectedRoute role={loggedInRole} moduleId="compliance"><CompliancePage /></ProtectedRoute>} />

        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/403" element={<StatusPage code="403" title="Access Restricted" message="This route is protected by the role and permission model defined in the JSON contract." />} />
        <Route path="/404" element={<StatusPage code="404" title="Page Not Found" message="The requested page does not exist in the current prototype build." />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Route>
    </Routes>
    </AppStateContext.Provider>
  );
}

const roleAccessMap: Record<string, string[]> = {
  'Super Admin': ['dashboard', 'live_monitoring', 'alerts', 'incidents', 'behavior', 'risk', 'privileged', 'devices', 'forensics', 'intelligence', 'reports', 'compliance', 'settings'],
  'Security Administrator': ['dashboard', 'alerts', 'behavior', 'devices', 'reports', 'settings'],
  'SOC Analyst': ['dashboard', 'live_monitoring', 'alerts', 'incidents', 'behavior', 'forensics', 'intelligence'],
  'SOC Manager': ['dashboard', 'live_monitoring', 'alerts', 'incidents', 'behavior', 'forensics', 'intelligence', 'reports'],
  'Compliance Officer': ['dashboard', 'reports', 'compliance', 'risk', 'devices'],
  'Risk Officer': ['dashboard', 'live_monitoring', 'risk', 'behavior', 'reports', 'devices'],
  'Identity Administrator': ['dashboard', 'alerts', 'behavior', 'privileged', 'settings'],
  'Privileged User': ['dashboard', 'privileged', 'devices'],
  'Employee': ['dashboard', 'devices'],
  'Executive': ['dashboard', 'live_monitoring', 'risk', 'reports', 'compliance']
};

function Shell({ userRole, onLogout }: { userRole: string; onLogout: () => void }) {
  const location = useLocation();
  const navigate = useNavigate();
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const notificationAnchorRef = useRef<HTMLDivElement | null>(null);
  const profileAnchorRef = useRef<HTMLDivElement | null>(null);
  const [activeNotificationCategory, setActiveNotificationCategory] = useState<(typeof notificationCategories)[number]>('Critical');

  const searchResults = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) {
      return [] as Array<{ label: string; route: string; kind: string }>;
    }
    const results: Array<{ label: string; route: string; kind: string }> = [];
    sidebarNavigation.forEach((item: any) => {
      if (String(item.title).toLowerCase().includes(q)) {
        results.push({ label: item.title, route: item.route ?? item.children?.[0]?.route ?? '/dashboard', kind: 'Module' });
      }
      item.children?.forEach((child: any) => {
        if (String(child.title).toLowerCase().includes(q)) {
          results.push({ label: child.title, route: child.route, kind: item.title });
        }
      });
    });
    highRiskUsers.forEach((user) => {
      if (user.name.toLowerCase().includes(q) || user.branch.toLowerCase().includes(q)) {
        results.push({ label: user.name, route: '/dashboard', kind: 'User' });
      }
    });
    alertsData.forEach((alert) => {
      if (alert.id.toLowerCase().includes(q) || alert.type.toLowerCase().includes(q)) {
        results.push({ label: `${alert.id} · ${alert.type}`, route: '/alerts', kind: 'Alert' });
      }
    });
    incidentData.forEach((incident) => {
      if (incident.id.toLowerCase().includes(q) || incident.title.toLowerCase().includes(q)) {
        results.push({ label: `${incident.id} · ${incident.title}`, route: '/incidents', kind: 'Incident' });
      }
    });
    deviceData.forEach((device) => {
      if (device.hostname.toLowerCase().includes(q) || device.assignedUser.toLowerCase().includes(q)) {
        results.push({ label: device.hostname, route: '/devices/endpoints', kind: 'Device' });
      }
    });
    reportData.forEach((report) => {
      if (report.reportName.toLowerCase().includes(q) || report.category.toLowerCase().includes(q)) {
        results.push({ label: report.reportName, route: '/reports', kind: 'Report' });
      }
    });
    branchData.forEach((branch) => {
      if (branch.name.toLowerCase().includes(q) || branch.code.toLowerCase().includes(q)) {
        results.push({ label: branch.name, route: `/branch/${branch.id}`, kind: 'Branch' });
      }
    });
    return results.slice(0, 8);
  }, [searchValue]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        setShowSearchResults(Boolean(searchValue.trim()));
        return;
      }
      if (event.key === 'Escape') {
        setShowSearchResults(false);
        setShowNotifications(false);
        setShowProfile(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchValue]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (showNotifications && notificationAnchorRef.current && !notificationAnchorRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (showProfile && profileAnchorRef.current && !profileAnchorRef.current.contains(event.target as Node)) {
        setShowProfile(false);
      }
    };
    window.addEventListener('mousedown', onClick);
    return () => window.removeEventListener('mousedown', onClick);
  }, [showNotifications, showProfile]);

  const handleQuickAction = (action: string) => {
    const mapping: Record<string, string> = {
      'Investigate Alert': '/alerts',
      'Create Incident': '/incidents',
      'Block User': '/behavior/users',
      'Disable Device': '/devices/endpoints',
      'Terminate Session': '/pam/sessions',
      'Force Password Reset': '/alerts',
      'Generate Report': '/reports',
      'Request Privilege': '/pam/requests',
      'Start Investigation': '/incidents'
    };
    navigate(mapping[action] ?? '/dashboard');
  };

  const pageTitle = routeTitleMap[location.pathname] ?? routeTitleMap[`/${location.pathname.split('/').filter(Boolean)[0]}`] ?? 'tRex Sec';

  useEffect(() => {
    setShowSearchResults(false);
    setShowNotifications(false);
    setShowProfile(false);
  }, [location.pathname]);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-row">
          <img src={logoImg} alt="Logo" style={{ width: '32px', height: '32px', objectFit: 'contain', borderRadius: '50%' }} />
          <div>
            <strong><span style={{ color: '#4ade80', display: 'inline' }}>tRex</span> <span style={{ color: '#94a3b8', display: 'inline' }}>Sec</span></strong>
            <span>Predict. Detect. Respond.</span>
          </div>
        </div>
        <nav className="sidebar-nav">
          {sidebarNavigation
            .filter((item: any) => roleAccessMap[userRole]?.includes(item.id) || userRole === 'Super Admin')
            .map((item: any) => {
            const isActive = location.pathname === item.route || location.pathname.startsWith(`${item.route}/`);
            return (
              <div key={item.id} className="nav-group">
                <button className={isActive ? 'nav-item nav-item-active' : 'nav-item'} onClick={() => item.route && navigate(item.route)}>
                  <span className="nav-icon">{navIcons[item.icon] ?? <CircleSlash2 size={18} />}</span>
                  <span>{item.title}</span>
                  {item.children?.length ? <ChevronDown size={14} className="nav-chevron" /> : null}
                </button>
                {item.children?.length ? (
                  <div className="nav-children">
                    {item.children.map((child: any) => (
                      <button key={child.route} className={location.pathname === child.route ? 'nav-child nav-child-active' : 'nav-child'} onClick={() => navigate(child.route)}>
                        {child.title}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>
      </aside>
      <div className="shell-main">
        <header className="topbar">
          <div className="topbar-left">
            <div className="global-search-shell">
              <Input
                value={searchValue}
                onChange={(value) => {
                  setSearchValue(value);
                  setShowSearchResults(Boolean(value.trim()));
                }}
                placeholder="Search users, alerts, incidents, devices, reports"
                ref={searchInputRef}
              />
              {showSearchResults && searchResults.length ? (
                <div className="search-results">
                  {searchResults.map((result) => (
                    <button
                      key={`${result.kind}-${result.label}`}
                      className="search-result"
                      onClick={() => {
                        navigate(result.route);
                        setSearchValue('');
                      }}
                    >
                      <strong>{result.label}</strong>
                      <span>{result.kind}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
          <div className="topbar-right">
            <div className="topbar-popover-anchor" ref={notificationAnchorRef}>
              <button className="status-pill" onClick={() => setShowNotifications((current) => !current)}>
                <Bell size={16} />
                <span>12</span>
              </button>
              {showNotifications ? (
                <NotificationCenterPanel
                  category={activeNotificationCategory}
                  categories={notificationCategories as unknown as string[]}
                  items={notificationItems as unknown as Array<{ id: string; category: string; title: string; detail: string; time: string }>}
                  onCategoryChange={(category) => setActiveNotificationCategory(category as typeof activeNotificationCategory)}
                />
              ) : null}
            </div>
            <div className="topbar-popover-anchor" ref={profileAnchorRef}>
              <button className="profile-pill" onClick={() => setShowProfile((current) => !current)}>
                <span className="avatar">{userRole.split(' ').map(w => w[0]).join('').slice(0, 2)}</span>
                <span>{userRole}</span>
                <ChevronDown size={14} />
              </button>
              {showProfile ? <DropdownPanel title="User Menu" items={[...userProfileMenu as string[], 'Logout']} onSelect={(item) => { if (item === 'Logout') { onLogout(); } }} /> : null}
            </div>
          </div>
        </header>
        <main className="content-shell">
          <div className="page-head">
            <h1>{pageTitle}</h1>
            <div className="page-head-actions">
              {quickActions.slice(0, 3).map((action: any) => (
                <Button key={action} tone="secondary" icon={<ArrowRight size={16} />} onClick={() => handleQuickAction(action)}>
                  {action}
                </Button>
              ))}
            </div>
          </div>
          <Routes>
            <Route path="*" element={<div />} />
          </Routes>
          <RoutesOutlet />
        </main>
      </div>
    </div>
  );
}

function RoutesOutlet() {
  return (
    <Routes>
      <Route path="/dashboard" element={<DashboardPage userRole="Super Admin" />} />
      <Route path="/live-monitoring" element={<LiveMonitoringPage />} />
      <Route path="/alerts" element={<AlertsPage />} />
      <Route path="/incidents" element={<IncidentsPage />} />
      <Route path="/behavior/users" element={<BehaviorPage variant="users" />} />
      <Route path="/behavior/departments" element={<BehaviorPage variant="departments" />} />
      <Route path="/behavior/timeline" element={<BehaviorPage variant="timeline" />} />
      <Route path="/risk" element={<RiskPage variant="overview" />} />
      <Route path="/risk/scoring" element={<RiskPage variant="scoring" />} />
      <Route path="/risk/policies" element={<RiskPage variant="policies" />} />
      <Route path="/pam/accounts" element={<PamPage variant="accounts" />} />
      <Route path="/pam/requests" element={<PamPage variant="requests" />} />
      <Route path="/pam/sessions" element={<PamPage variant="sessions" />} />
      <Route path="/devices/trust" element={<DevicesPage variant="trust" />} />
      <Route path="/devices/endpoints" element={<DevicesPage variant="endpoints" />} />
      <Route path="/devices/hardware" element={<DevicesPage variant="hardware" />} />
      <Route path="/branch/:branchId" element={<BranchPage />} />
      <Route path="/forensics" element={<ForensicsPage />} />
      <Route path="/threat-intelligence" element={<ThreatIntelligencePage />} />
      <Route path="/reports" element={<ReportsPage />} />
      <Route path="/compliance" element={<CompliancePage />} />

      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/403" element={<StatusPage code="403" title="Access Restricted" message="This route is protected by the role and permission model defined in the JSON contract." />} />
      <Route path="/404" element={<StatusPage code="404" title="Page Not Found" message="The requested page does not exist in the current prototype build." />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}

function DropdownPanel({ title, items, onSelect }: { title: string; items: string[]; onSelect?: (item: string) => void }) {
  return (
    <div className="dropdown-panel">
      <strong>{title}</strong>
      <div>
        {items.map((item: any) => (
          <button key={item} className="dropdown-item" onClick={() => onSelect?.(item)}>
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

function NotificationCenterPanel({
  category,
  categories,
  items,
  onCategoryChange
}: {
  category: string;
  categories: string[];
  items: Array<{ id: string; category: string; title: string; detail: string; time: string }>;
  onCategoryChange: (category: string) => void;
}) {
  const filtered = items.filter((item) => item.category === category);

  return (
    <div className="dropdown-panel notification-panel">
      <div className="notification-panel-header">
        <strong>Notifications</strong>
      </div>
      <div className="notification-categories">
        {categories.map((item) => (
          <button key={item} className={item === category ? 'notification-category active' : 'notification-category'} onClick={() => onCategoryChange(item)}>
            {item}
          </button>
        ))}
      </div>
      <div className="notification-actions">
        <Button tone="secondary">Read All</Button>
        <Button tone="secondary">Archive</Button>
        <Button tone="secondary">Investigate</Button>
      </div>
      <div className="notification-list">
        {filtered.map((item) => (
          <div key={item.id} className="notification-item">
            <Badge tone={toneForSeverity(item.category)} compact>{item.category}</Badge>
            <div>
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
            </div>
            <span>{item.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}



function useLoadingGate() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 420);
    return () => window.clearTimeout(id);
  }, []);
  return ready;
}

function PageFrame({ children, summaryCards, toolbar }: { title?: string; subtitle?: string; children: React.ReactNode; summaryCards?: React.ReactNode; toolbar?: React.ReactNode }) {
  const ready = useLoadingGate();
  return (
    <div className="page-frame">
      {toolbar}
      {summaryCards}
      {!ready ? <SkeletonGrid count={6} /> : children}
    </div>
  );
}

function buildMetricCards(items: Array<{ title: string; value: string | number; delta?: string; tone?: any; icon?: React.ReactNode; onClick?: () => void; subtitle?: string }>) {
  return <div className="metric-grid">{items.map((item) => <MetricCard key={item.title} {...item} />)}</div>;
}

function DashboardPage({ userRole }: { userRole: string }) {
  const navigate = useNavigate();
  const { incidents, alerts, users } = useAppContext();
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
  const branch = useMemo(() => branchData.find((item) => item.id === selectedBranch) ?? branchData[0], [selectedBranch]);
  const dashboard = specs.dashboardBlueprint.dashboard;
  const canAccess = (moduleId: string) => userRole === 'Super Admin' || roleAccessMap[userRole]?.includes(moduleId);

  const sectionCards = buildMetricCards([
    { title: 'Overall Security Status', value: 'Elevated', delta: '+2 from yesterday', tone: 'warning', icon: <ShieldAlert size={18} />, onClick: canAccess('risk') ? () => navigate('/risk') : undefined },
    { title: 'Overall Risk Score', value: '68', delta: '+4', tone: 'critical', icon: <Gauge size={18} />, onClick: canAccess('risk') ? () => navigate('/risk') : undefined },
    { title: 'Critical Alerts', value: String(alerts.filter(a => a.severity === 'High').length), delta: '+3', tone: 'critical', icon: <AlertTriangle size={18} />, onClick: canAccess('alerts') ? () => navigate('/alerts') : undefined },
    { title: 'Open Incidents', value: String(incidents.filter(i => i.status === 'Open').length), delta: '+1', tone: 'warning', icon: <ClipboardList size={18} />, onClick: canAccess('incidents') ? () => navigate('/incidents') : undefined },
    { title: 'Privileged Sessions', value: '38', delta: '+6', tone: 'info', icon: <KeyRound size={18} />, onClick: canAccess('privileged') ? () => navigate('/pam/sessions') : undefined },
    { title: 'Connected Devices', value: '1,982', delta: '+22', tone: 'success', icon: <Laptop size={18} />, onClick: canAccess('devices') ? () => navigate('/devices/endpoints') : undefined }
  ]);

  const widgets = (
    <div className="dashboard-layout">
      <Card className="map-card dashboard-map-card" interactive>
        <CardHeader title="India Branch Map" subtitle="Hover to inspect branch posture. Click a marker to open the branch dashboard." />
        <BranchMap branches={branchData} onBranchClick={(next) => navigate(`/branch/${next.id}`)} />
      </Card>
      <div className="dashboard-row">
        <Card className="dashboard-panel" interactive>
          <CardHeader title="Live Threat Feed" subtitle="Streaming SOC events across the bank." />
          <LiveFeed items={liveFeed.slice(0, 12)} autoScroll />
        </Card>
        <Card className="dashboard-panel" interactive>
          <CardHeader title="High Risk Users" subtitle="Employees with elevated risk posture." />
          <DataTable
            rows={users}
            columns={[
              { key: 'name', label: 'Employee', sortable: true },
              { key: 'department', label: 'Department', sortable: true },
              { key: 'branch', label: 'Branch', sortable: true },
              { key: 'riskScore', label: 'Risk Score', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.riskScore}</Badge> },
              { key: 'lastActivity', label: 'Last Activity', sortable: true },
              { key: 'status', label: 'Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }
            ]}
            pageSize={4}
            onRowClick={(row) => setSelectedBranch(branchData.find((item) => item.name === row.branch)?.id ?? null)}
          />
        </Card>
      </div>
      <div className="dashboard-row">
        <Card className="dashboard-panel" interactive>
          <CardHeader title="Privileged Sessions" subtitle="Administrators currently active in sensitive systems." />
          <DataTable
            rows={sessionData}
            columns={[
              { key: 'administrator', label: 'Administrator', sortable: true },
              { key: 'targetServer', label: 'Server', sortable: true },
              { key: 'duration', label: 'Session Duration', sortable: true },
              { key: 'approval', label: 'Approval', sortable: true },
              { key: 'risk', label: 'Risk', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.risk)}>{row.risk}</Badge> },
              { key: 'status', label: 'Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }
            ]}
            pageSize={5}
            onRowClick={(row) => setSelectedBranch(branchData.find((item) => item.name === row.branch)?.id ?? null)}
          />
        </Card>
        <Card className="dashboard-panel" interactive>
          <CardHeader title="Device Health" subtitle="Current endpoint posture across the estate." />
          <div className="chart-split">
            <DonutChart data={deviceHealth} size={160} />
            <DataTable
              rows={deviceData.slice(0, 4)}
              columns={[
                { key: 'hostname', label: 'Device', sortable: true },
                { key: 'health', label: 'Health', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.health)}>{row.health}</Badge> },
                { key: 'trustScore', label: 'Trust', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.trustScore > 75 ? 'Success' : row.trustScore > 50 ? 'Warning' : 'Critical')}>{row.trustScore}</Badge> },
                { key: 'status', label: 'Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }
              ]}
              pageSize={4}
            />
          </div>
        </Card>
      </div>
      <div className="dashboard-row">
        <Card className="dashboard-panel" interactive>
          <CardHeader title="Recent Alerts" subtitle="Latest detections arriving in the alert queue." />
          <DataTable
            rows={alertsData.slice(0, 6)}
            columns={[
              { key: 'severity', label: 'Severity', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.severity)}>{row.severity}</Badge> },
              { key: 'type', label: 'Alert', sortable: true },
              { key: 'user', label: 'User', sortable: true },
              { key: 'createdTime', label: 'Time', sortable: true },
              { key: 'status', label: 'Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }
            ]}
            pageSize={5}
            onRowClick={canAccess('alerts') ? () => navigate('/alerts') : undefined}
          />
        </Card>
        <Card className="dashboard-panel" interactive>
          <CardHeader title="Incident Queue" subtitle="Open work items for SOC response." />
          <div className="incident-cards">
            {['Open', 'Investigating', 'Resolved', 'Escalated'].map((status, index) => (
              <button key={status} className="incident-card" onClick={canAccess('incidents') ? () => navigate('/incidents') : undefined}>
                <span>{status}</span>
                <strong>{12 - index * 2}</strong>
              </button>
            ))}
          </div>
        </Card>
      </div>
      <Card className="dashboard-panel dashboard-full" interactive>
        <CardHeader title="Branch Status" subtitle="Bank-wide operational security posture." />
        <DataTable
          rows={branchData}
          columns={[
            { key: 'name', label: 'Branch', sortable: true },
            { key: 'employeesOnline', label: 'Employees', sortable: true },
            { key: 'connectedDevices', label: 'Devices', sortable: true },
            { key: 'threatCount', label: 'Threats', sortable: true },
            { key: 'openIncidents', label: 'Incidents', sortable: true },
            { key: 'riskScore', label: 'Risk', sortable: true, render: (row) => <Badge tone={getBranchTone(row.status)}>{row.riskScore}</Badge> },
            { key: 'status', label: 'Status', sortable: true, render: (row) => <Badge tone={getBranchTone(row.status)}>{row.status}</Badge> }
          ]}
          pageSize={6}
          onRowClick={(row) => navigate(`/branch/${row.id}`)}
        />
      </Card>
    </div>
  );

  return (
    <PageFrame title={dashboard.title} subtitle={dashboard.subtitle} summaryCards={sectionCards}>
      {widgets}
      <Drawer open={Boolean(selectedBranch)} title={branch.name} subtitle={branch.code} onClose={() => setSelectedBranch(null)}>
        <div className="drawer-section-grid">
          <InfoRow label="Branch" value={branch.name} />
          <InfoRow label="Code" value={branch.code} />
          <InfoRow label="City" value={branch.city} />
          <InfoRow label="Manager" value={branch.manager} />
          <InfoRow label="Risk Score" value={String(branch.riskScore)} />
          <InfoRow label="Status" value={branch.status} />
          <InfoRow label="Employees Online" value={String(branch.employeesOnline)} />
          <InfoRow label="Connected Devices" value={String(branch.connectedDevices)} />
          <InfoRow label="Open Incidents" value={String(branch.openIncidents)} />
          <InfoRow label="Privileged Sessions" value={String(branch.privilegedSessions)} />
          <InfoRow label="Threat Count" value={String(branch.threatCount)} />
          <InfoRow label="Last Updated" value={branch.lastUpdated} />
        </div>
        <Button tone="primary" onClick={() => navigate(`/branch/${branch.id}`)}>Open Branch Dashboard</Button>
      </Drawer>
    </PageFrame>
  );
}

function LiveMonitoringPage() {
  const navigate = useNavigate();
  const [activeEvent, setActiveEvent] = useState<string | null>(null);
  const summaryCards = buildMetricCards([
    { title: 'Live Users', value: '1,248', delta: '+18', tone: 'info', icon: <Users size={18} /> },
    { title: 'Online Devices', value: '1,982', delta: '+22', tone: 'success', icon: <Monitor size={18} /> },
    { title: 'Active Sessions', value: '322', delta: '+9', tone: 'primary', icon: <Activity size={18} /> },
    { title: 'Events / Minute', value: '184', delta: '+26', tone: 'warning', icon: <ActivitySquare size={18} /> },
    { title: 'Failed Logins', value: '23', delta: '+3', tone: 'critical', icon: <ShieldAlert size={18} /> },
    { title: 'Threat Events', value: '41', delta: '+5', tone: 'critical', icon: <TriangleAlert size={18} /> }
  ]);

  const toolbar = (
    <div className="toolbar-row">
      <div className="filter-strip">
        {globalFilters.slice(0, 6).map((item) => <Badge key={item} tone="info">{item}</Badge>)}
      </div>
      <div className="action-strip">
        {['Pause Live', 'Resume', 'Playback x1', 'Playback x2', 'Playback x5', 'Refresh', 'Export', 'Fullscreen'].map((action) => (
          <Button key={action} tone={action === 'Pause Live' ? 'danger' : 'secondary'}>{action}</Button>
        ))}
      </div>
    </div>
  );

  const widgets = (
    <div className="monitor-grid">
      <Card className="span-2" interactive>
        <CardHeader title="Real-Time Event Stream" subtitle="Auto-refreshing SOC event feed." />
        <LiveFeed items={liveFeed.slice(0, 18)} autoScroll />
      </Card>
      <Card interactive>
        <CardHeader title="Live Activity Timeline" subtitle="Event chronology in vertical order." />
        <Timeline
          events={branchActivity.slice(0, 8).map((event, index) => ({ title: event, subtitle: ['Branch North', 'Branch South', 'Branch East', 'Branch West'][index % 4], time: `${index + 1}m ago`, tone: toneForSeverity(index % 2 === 0 ? 'high' : 'info') }))}
        />
      </Card>
      <Card interactive>
        <CardHeader title="Active User Sessions" subtitle="Live sessions currently under surveillance." />
        <DataTable
          rows={sessionData}
          columns={[
            { key: 'administrator', label: 'User', sortable: true },
            { key: 'branch', label: 'Branch', sortable: true },
            { key: 'targetServer', label: 'Session ID', sortable: true },
            { key: 'startTime', label: 'Login Time', sortable: true },
            { key: 'duration', label: 'Duration', sortable: true },
            { key: 'risk', label: 'Risk', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.risk)}>{row.risk}</Badge> },
            { key: 'status', label: 'Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }
          ]}
          pageSize={4}
          onRowClick={(row) => setActiveEvent(row.id)}
        />
      </Card>
      <Card interactive>
        <CardHeader title="Connected Devices" subtitle="Endpoint posture and ongoing activity." />
        <DataTable
          rows={deviceData}
          columns={[
            { key: 'hostname', label: 'Hostname', sortable: true },
            { key: 'operatingSystem', label: 'Operating System', sortable: true },
            { key: 'branch', label: 'Branch', sortable: true },
            { key: 'health', label: 'Health', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.health)}>{row.health}</Badge> },
            { key: 'cpu', label: 'CPU', sortable: true },
            { key: 'ram', label: 'RAM', sortable: true },
            { key: 'status', label: 'Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> },
            { key: 'threatCount', label: 'Threat Count', sortable: true }
          ]}
          pageSize={5}
          onRowClick={() => navigate('/devices/endpoints')}
        />
      </Card>
      <Card interactive>
        <CardHeader title="Live Branch Activity" subtitle="Security posture summarized by branch." />
        <div className="incident-cards branch-cards">
          {branchData.slice(0, 6).map((branch) => (
            <button key={branch.id} className="branch-card" onClick={() => navigate(`/branch/${branch.id}`)}>
              <span>{branch.name}</span>
              <strong>{branch.activeAlerts} alerts</strong>
              <Badge tone={getBranchTone(branch.status)}>{branch.status}</Badge>
            </button>
          ))}
        </div>
      </Card>
      <Card interactive>
        <CardHeader title="Threat Detection Summary" subtitle="AI-detected threats across the estate." />
        <div className="stat-band">
          <div><strong>41</strong><span>Threats Detected</span></div>
          <div><strong>12</strong><span>Blocked</span></div>
          <div><strong>8</strong><span>Quarantined</span></div>
          <div><strong>21</strong><span>Under Review</span></div>
        </div>
      </Card>
      <Card interactive>
        <CardHeader title="Login Monitor" subtitle="Authentication distribution across the estate." />
        <div className="stat-band">
          {loginStats.map((stat) => (
            <div key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </Card>
      <Card interactive>
        <CardHeader title="System Performance" subtitle="Realtime charts for security operations health." />
        <div className="chart-grid-inner">
          <Card className="inner-chart"><CardHeader title="Events Per Minute" /><LineChart data={riskTrend} /></Card>
          <Card className="inner-chart"><CardHeader title="Threat Trend" /><LineChart data={threatTrend} /></Card>
          <Card className="inner-chart"><CardHeader title="Logins Per Hour" /><BarChart data={branchComparison.slice(0, 6)} /></Card>
          <Card className="inner-chart"><CardHeader title="Network Activity" /><LineChart data={branchRiskTrend} /></Card>
        </div>
      </Card>
    </div>
  );

  return (
    <PageFrame title="Live Monitoring" subtitle="Real-time visibility into security events across Bank of Maharashtra." summaryCards={summaryCards} toolbar={toolbar}>
      {widgets}
      <Drawer open={Boolean(activeEvent)} title="Live Session Detail" subtitle="Context remains on the live monitoring page." onClose={() => setActiveEvent(null)}>
        <div className="drawer-section-grid">
          <InfoRow label="Session" value={activeEvent ?? 'N/A'} />
          <InfoRow label="Status" value="Active" />
          <InfoRow label="Risk" value="High" />
          <InfoRow label="Branch" value="Pune Main Branch" />
          <InfoRow label="Target Server" value="SRV-18" />
          <InfoRow label="Commands" value="3 observed" />
        </div>
        <Button tone="primary" onClick={() => navigate('/pam/sessions')}>Open Privileged Access</Button>
      </Drawer>
    </PageFrame>
  );
}

function AlertsPage() {
  const navigate = useNavigate();
  const { alerts, setAlerts } = useAppContext();
  const [selectedAlerts, setSelectedAlerts] = useState<string[]>([]);
  const [activeAlert, setActiveAlert] = useState<AlertRecord | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const summaryCards = buildMetricCards([
    { title: 'Critical Alerts', value: alerts.filter(a => a.severity === 'High').length, tone: 'critical', icon: <AlertTriangle size={18} /> },
    { title: 'High Alerts', value: alerts.filter(a => a.severity === 'Medium').length, tone: 'warning', icon: <TriangleAlert size={18} /> },
    { title: 'Low Alerts', value: alerts.filter(a => a.severity === 'Low').length, tone: 'success', icon: <CheckCheck size={18} /> },
    { title: 'Acknowledged', value: alerts.filter(a => a.status === 'Acknowledged').length, tone: 'primary', icon: <Inbox size={18} /> },
    { title: 'Assigned', value: alerts.filter(a => a.assignedTo !== 'Unassigned').length, tone: 'secondary', icon: <Users size={18} /> }
  ]);

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      ["ID,Type,Severity,Status,User,Device,Branch,Created"].join(",") + "\n" +
      alerts.map(a => `${a.id},${a.type},${a.severity},${a.status},${a.user},${a.device},${a.branch},${a.createdTime}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "alerts_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  const handleBulkAction = (action: string) => {
    if (!selectedAlerts.length) return alert('Select alerts first');
    setAlerts(prev => prev.map(a => {
      if (selectedAlerts.includes(a.id)) {
        if (action === 'Close') return { ...a, status: 'Resolved' };
        if (action === 'Acknowledge') return { ...a, status: 'Acknowledged' };
        if (action === 'Assign') return { ...a, assignedTo: 'Security Analyst' };
      }
      return a;
    }));
    setSelectedAlerts([]);
  };

  const toolbar = (
    <div className="toolbar-row">
      <div className="filter-strip scrollable">
        {['Severity', 'Status', 'Branch', 'Department', 'User', 'Device', 'Alert Type', 'Assigned Analyst', 'Date'].map((filter) => <Badge key={filter} tone="info">{filter}</Badge>)}
      </div>
      <div className="action-strip">
        <Button tone="secondary" onClick={handleRefresh}>{isRefreshing ? 'Refreshing...' : 'Refresh'}</Button>
        <Button tone="secondary" onClick={handleExport}>Export</Button>
        <Button tone="secondary" onClick={() => handleBulkAction('Assign')}>Bulk Assign</Button>
        <Button tone="secondary" onClick={() => handleBulkAction('Close')}>Bulk Close</Button>
        <Button tone="secondary" onClick={() => handleBulkAction('Acknowledge')}>Bulk Acknowledge</Button>
      </div>
    </div>
  );

  return (
    <PageFrame title="Alert Center" subtitle="Monitor and investigate security alerts across the organization." summaryCards={summaryCards} toolbar={toolbar}>
      <div className="widget-stack">
        <Card interactive>
          <CardHeader title="Security Alerts" subtitle="Sortable, filterable, searchable, clickable queue." />
          <DataTable
            rows={alerts}
            columns={[
              { key: 'severity', label: 'Severity', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.severity)}>{row.severity}</Badge> },
              { key: 'id', label: 'Alert ID', sortable: true },
              { key: 'type', label: 'Alert Type', sortable: true },
              { key: 'user', label: 'User', sortable: true },
              { key: 'device', label: 'Device', sortable: true },
              { key: 'branch', label: 'Branch', sortable: true },
              { key: 'createdTime', label: 'Created Time', sortable: true },
              { key: 'status', label: 'Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> },
              { key: 'assignedTo', label: 'Assigned To', sortable: true }
            ]}
            pageSize={7}
            selectedIds={selectedAlerts}
            onSelectionChange={setSelectedAlerts}
            onRowClick={(row) => setActiveAlert(row)}
            rowActions={[
              { label: 'Investigate', onClick: (row) => setActiveAlert(row), tone: 'primary' },
              { label: 'Incident', onClick: () => navigate('/incidents') },
              { label: 'Block User', onClick: () => navigate('/dashboard') }
            ]}
          />
        </Card>
        <div className="chart-grid-three">
          <Card interactive><CardHeader title="Alerts by Severity" /><DonutChart data={riskDistribution} /></Card>
          <Card interactive><CardHeader title="Alerts by Branch" /><BarChart data={branchComparison.slice(0, 6)} /></Card>
          <Card interactive><CardHeader title="Alerts by Type" /><LineChart data={riskTrend} /></Card>
          <Card interactive><CardHeader title="Alerts by Time" /><LineChart data={threatTrend} /></Card>
          <Card interactive><CardHeader title="Alerts by Department" /><BarChart data={departmentRisk.slice(0, 6)} /></Card>
        </div>
      </div>
      <Drawer open={Boolean(activeAlert)} title={activeAlert?.id ?? 'Alert Detail'} subtitle={activeAlert?.type} onClose={() => setActiveAlert(null)}>
        <div className="drawer-section-grid">
          <InfoRow label="Severity" value={activeAlert?.severity ?? ''} />
          <InfoRow label="Status" value={activeAlert?.status ?? ''} />
          <InfoRow label="User" value={activeAlert?.user ?? ''} />
          <InfoRow label="Device" value={activeAlert?.device ?? ''} />
          <InfoRow label="Branch" value={activeAlert?.branch ?? ''} />
          <InfoRow label="Risk Score" value={String(activeAlert?.score ?? '')} />
        </div>
        <div className="drawer-action-row">
          <Button tone="primary" onClick={() => navigate('/incidents')}>Create Incident</Button>
          <Button tone="secondary" onClick={() => navigate('/dashboard')}>Open Branch</Button>
        </div>
      </Drawer>
    </PageFrame>
  );
}

function IncidentsPage() {
  const navigate = useNavigate();
  const { incidents, setIncidents } = useAppContext();
  const [activeIncident, setActiveIncident] = useState<IncidentRecord | null>(null);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const summaryCards = buildMetricCards([
    { title: 'Open Incidents', value: incidents.filter(i => i.status === 'Open').length, tone: 'critical', icon: <ClipboardList size={18} /> },
    { title: 'Investigating', value: incidents.filter(i => i.status === 'Investigating').length, tone: 'warning', icon: <Activity size={18} /> },
    { title: 'Resolved', value: incidents.filter(i => i.status === 'Resolved').length, tone: 'success', icon: <CheckCheck size={18} /> },
    { title: 'Escalated', value: incidents.filter(i => i.status === 'Escalated').length, tone: 'info', icon: <ArrowRight size={18} /> },
    { title: 'Average Resolution Time', value: '38m', tone: 'primary', icon: <Clock3 size={18} /> },
    { title: 'Assigned To Me', value: incidents.filter(i => i.owner.includes('Analyst')).length, tone: 'secondary', icon: <SquareUserRound size={18} /> }
  ]);

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      ["ID,Title,Priority,Severity,Status,Owner,Branch,Created"].join(",") + "\n" +
      incidents.map(i => `${i.id},${i.title},${i.priority},${i.severity},${i.status},${i.owner},${i.branch},${i.created}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "incidents_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  const handleBulkAction = (action: string) => {
    if (!selectedRows.length) return alert('Select incidents first');
    setIncidents(prev => prev.map(inc => {
      if (selectedRows.includes(inc.id)) {
        if (action === 'Close') return { ...inc, status: 'Resolved' };
        if (action === 'Escalate') return { ...inc, status: 'Escalated' };
        if (action === 'Assign') return { ...inc, owner: 'Assigned Analyst' };
      }
      return inc;
    }));
    setSelectedRows([]);
  };

  const handleCreateSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newInc: IncidentRecord = {
      id: `INC-${Math.floor(Math.random() * 90000) + 10000}`,
      title: formData.get('title') as string,
      priority: formData.get('priority') as 'High' | 'Medium' | 'Low',
      severity: formData.get('severity') as 'High' | 'Medium' | 'Low',
      status: 'Open',
      owner: 'Unassigned',
      branch: formData.get('branch') as string,
      created: new Date().toISOString(),
      category: 'System',
      user: 'Unknown',
      device: 'Unknown',
      summary: ''
    };
    setIncidents(prev => [newInc, ...prev]);
    setIsCreating(false);
  };

  const toolbar = (
    <div className="toolbar-row">
      <div className="filter-strip scrollable">
        {['Incident ID', 'Severity', 'Priority', 'Status', 'Branch', 'Department', 'Assigned Analyst', 'Created Date', 'Incident Type'].map((filter) => <Badge key={filter} tone="info">{filter}</Badge>)}
      </div>
      <div className="action-strip">
        <Button tone="primary" onClick={() => setIsCreating(true)}>Create Incident</Button>
        <Button tone="secondary" onClick={handleExport}>Export</Button>
        <Button tone="secondary" onClick={handleRefresh}>{isRefreshing ? 'Refreshing...' : 'Refresh'}</Button>
        <Button tone="secondary" onClick={() => handleBulkAction('Assign')}>Bulk Assign</Button>
        <Button tone="secondary" onClick={() => handleBulkAction('Close')}>Bulk Close</Button>
        <Button tone="secondary" onClick={() => handleBulkAction('Escalate')}>Bulk Escalate</Button>
      </div>
    </div>
  );

  return (
    <PageFrame title="Incident Center" subtitle="Centralized investigation and response workspace for security incidents." summaryCards={summaryCards} toolbar={toolbar}>
      <div className="incident-workspace">
        <Card interactive className="span-2">
          <CardHeader title="Incident Queue" subtitle="Open, assign, escalate, and resolve without leaving the workspace." />
          <DataTable
            rows={incidents}
            columns={[
              { key: 'priority', label: 'Priority', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.priority)}>{row.priority}</Badge> },
              { key: 'id', label: 'Incident ID', sortable: true },
              { key: 'title', label: 'Title', sortable: true },
              { key: 'branch', label: 'Branch', sortable: true },
              { key: 'owner', label: 'Owner', sortable: true },
              { key: 'severity', label: 'Severity', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.severity)}>{row.severity}</Badge> },
              { key: 'created', label: 'Created', sortable: true },
              { key: 'status', label: 'Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }
            ]}
            pageSize={7}
            selectedIds={selectedRows}
            onSelectionChange={setSelectedRows}
            onRowClick={(row) => setActiveIncident(row)}
          />
        </Card>

        <Card interactive>
          <CardHeader title="Incidents by Severity" /><BarChart data={branchComparison.slice(0, 6)} /></Card>
        <Card interactive>
          <CardHeader title="Incidents by Branch" /><BarChart data={departmentRisk.slice(0, 6)} /></Card>
        <Card interactive>
          <CardHeader title="Incident Trend" /><LineChart data={riskTrend} /></Card>
        <Card interactive>
          <CardHeader title="Resolution Time" /><LineChart data={threatTrend} /></Card>
        <Card interactive>
          <CardHeader title="Incident Categories" /><BarChart data={departmentRisk.slice(0, 4)} /></Card>
      </div>
      <Drawer open={Boolean(activeIncident)} title={activeIncident?.id ?? 'Incident Detail'} subtitle={activeIncident?.title} onClose={() => setActiveIncident(null)}>
        <div className="drawer-section-grid">
          <InfoRow label="Priority" value={activeIncident?.priority ?? ''} />
          <InfoRow label="Status" value={activeIncident?.status ?? ''} />
          <InfoRow label="Owner" value={activeIncident?.owner ?? ''} />
          <InfoRow label="Branch" value={activeIncident?.branch ?? ''} />
          <InfoRow label="Created" value={activeIncident?.created ?? ''} />
          <InfoRow label="Severity" value={activeIncident?.severity ?? ''} />
        </div>
        <div className="drawer-action-row">
          <Button tone="primary" onClick={() => navigate('/forensics')}>Open Forensics</Button>
          <Button tone="secondary" onClick={() => navigate('/dashboard')}>Open Branch</Button>
        </div>
      </Drawer>

      <Drawer open={isCreating} title="Create Incident" subtitle="Log a new security incident." onClose={() => setIsCreating(false)}>
        <form onSubmit={handleCreateSubmit} className="drawer-section-grid" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <label>Title<input name="title" required className="ui-input" placeholder="e.g. Suspicious Login Activity" style={{ width: '100%', padding: '0.5rem', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '6px' }} /></label>
          <label>Priority
            <select name="priority" className="ui-input" required defaultValue="Medium">
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </label>
          <label>Severity
            <select name="severity" className="ui-input" required defaultValue="Medium">
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </label>
          <Button tone="primary" type="submit">Submit Incident</Button>
        </form>
      </Drawer>
    </PageFrame>
  );
}

function BehaviorPage({ variant }: { variant: 'users' | 'departments' | 'timeline' }) {
  const navigate = useNavigate();
  const { users } = useAppContext();
  const [activeUser, setActiveUser] = useState<UserRecord | null>(null);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isComparing, setIsComparing] = useState(false);

  const summaryCards = buildMetricCards([
    { title: 'Users Monitored', value: 1248, tone: 'info', icon: <Users size={18} /> },
    { title: 'Behavior Anomalies', value: 38, tone: 'warning', icon: <TriangleAlert size={18} /> },
    { title: 'High Risk Users', value: 19, tone: 'critical', icon: <ShieldAlert size={18} /> },
    { title: 'Privileged Activities', value: 87, tone: 'primary', icon: <KeyRound size={18} /> },
    { title: 'Policy Violations', value: 12, tone: 'warning', icon: <AlertTriangle size={18} /> },
    { title: 'Normal Behavior', value: 1_102, tone: 'success', icon: <CheckCheck size={18} /> }
  ]);

  const widgets = variant === 'users'
    ? (
      <div className="behavior-grid">
        <Card interactive className="span-2"><CardHeader title="Behavior Risk Heatmap" subtitle="High-risk departments, branches, and users." /><Heatmap data={behaviorHeatmapData} /></Card>
        <Card interactive><CardHeader title="User Activity Timeline" /><Timeline events={branchActivity.slice(0, 8).map((event, index) => ({ title: event, subtitle: ['Login', 'Logout', 'File Access', 'USB Activity'][index % 4], time: `${index + 2}m ago`, tone: toneForSeverity(index % 2 ? 'high' : 'info') }))} /></Card>
        <Card interactive><CardHeader title="Behavior Score Distribution" /><BarChart data={departmentRisk.slice(0, 6)} /></Card>
        <Card interactive><CardHeader title="Behavior Trend" /><LineChart data={riskTrend} /></Card>
        <Card interactive><CardHeader title="Department Behavior Comparison" /><BarChart data={branchComparison.slice(0, 6)} /></Card>
        <Card interactive className="span-2">
          <CardHeader title="Behavior Monitoring" subtitle="Click any row to inspect behavior context." />
          <DataTable
            rows={users}
            columns={[
              { key: 'name', label: 'Employee', sortable: true },
              { key: 'department', label: 'Department', sortable: true },
              { key: 'branch', label: 'Branch', sortable: true },
              { key: 'riskScore', label: 'Behavior Score', sortable: true },
              { key: 'status', label: 'Risk Level', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> },
              { key: 'lastActivity', label: 'Last Activity', sortable: true },
              { key: 'status', label: 'Current Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }
            ]}
            pageSize={6}
            selectedIds={selectedUsers}
            onSelectionChange={setSelectedUsers}
            onRowClick={(row) => setActiveUser(row)}
          />
        </Card>
      </div>
    )
    : variant === 'departments'
      ? (
        <div className="behavior-grid">
          <Card interactive className="span-2"><CardHeader title="Department Behavior Comparison" subtitle="Comparison across departments and branches." /><BarChart data={departmentRisk} /></Card>
          <Card interactive><CardHeader title="Behavior Score Distribution" /><BarChart data={branchComparison.slice(0, 6)} /></Card>
          <Card interactive><CardHeader title="Behavior Trend" /><LineChart data={riskTrend} /></Card>
          <Card interactive className="span-2"><CardHeader title="Behavior Risk Heatmap" /><Heatmap data={behaviorHeatmapData} /></Card>
          <Card interactive className="span-2"><CardHeader title="Users Monitored" subtitle="Department-focused behavior records." /><DataTable rows={users} columns={[{ key: 'name', label: 'Employee', sortable: true }, { key: 'department', label: 'Department', sortable: true }, { key: 'branch', label: 'Branch', sortable: true }, { key: 'riskScore', label: 'Score', sortable: true }, { key: 'status', label: 'Risk', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }]} pageSize={6} selectedIds={selectedUsers} onSelectionChange={setSelectedUsers} onRowClick={(row) => setActiveUser(row)} /></Card>
        </div>
      )
      : (
        <div className="behavior-grid">
          <Card interactive className="span-2"><CardHeader title="User Activity Timeline" subtitle="Chronological behavior stream." /><Timeline events={branchActivity.slice(0, 10).map((event, index) => ({ title: event, subtitle: ['Branch', 'Department', 'Privilege'][index % 3], time: `${index + 1}m ago`, tone: toneForSeverity(index % 2 ? 'warning' : 'info') }))} /></Card>
          <Card interactive><CardHeader title="Behavior Risk Heatmap" /><Heatmap data={behaviorHeatmapData} /></Card>
          <Card interactive><CardHeader title="Behavior Trend" /><LineChart data={riskTrend} /></Card>
          <Card interactive><CardHeader title="Department Behavior Comparison" /><BarChart data={departmentRisk} /></Card>

        </div>
      );

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      ["Name,Department,Branch,Risk Score,Status,Role"].join(",") + "\n" +
      users.map(u => `${u.name},${u.department},${u.branch},${u.riskScore},${u.status},${u.role}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "users_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCompare = () => {
    if (selectedUsers.length < 2) return alert('Select at least 2 users to compare.');
    setIsComparing(true);
  };

  const handleResetFilters = () => {
    setSelectedUsers([]);
  };

  const toolbar = (
    <div className="toolbar-row">
      <div className="filter-strip scrollable">
        {['Branch', 'Department', 'Employee', 'Role', 'Privilege Level', 'Risk Level', 'Behavior Type', 'Date Range'].map((item) => <Badge key={item} tone="info">{item}</Badge>)}
      </div>
      <div className="action-strip">
        <Button tone="secondary" onClick={handleRefresh}>{isRefreshing ? 'Refreshing...' : 'Refresh'}</Button>
        <Button tone="secondary" onClick={handleExport}>Export</Button>
        <Button tone="secondary" onClick={handleCompare}>Compare Users</Button>
        <Button tone="secondary" onClick={handleResetFilters}>Reset Filters</Button>
      </div>
    </div>
  );

  return (
    <PageFrame title="Behavior Analytics" subtitle="Analyze employee and privileged user behavior across the organization." summaryCards={summaryCards} toolbar={toolbar}>
      {widgets}
      <Drawer open={Boolean(activeUser)} title={activeUser?.name ?? 'Behavior Detail'} subtitle={activeUser?.department} onClose={() => setActiveUser(null)}>
        <div className="drawer-section-grid">
          <InfoRow label="Branch" value={activeUser?.branch ?? ''} />
          <InfoRow label="Role" value={activeUser?.role ?? ''} />
          <InfoRow label="Behavior Score" value={String(activeUser?.riskScore ?? '')} />
          <InfoRow label="Risk Level" value={activeUser?.status ?? ''} />
          <InfoRow label="Sessions" value={String(activeUser?.sessions ?? '')} />
          <InfoRow label="Devices" value={String(activeUser?.devices ?? '')} />
        </div>
        <Button tone="primary" onClick={() => navigate('/risk')}>Open Risk Engine</Button>
      </Drawer>

      <Drawer open={isComparing} title="Compare Users" subtitle="Side-by-side risk and behavior analysis." width="60%" onClose={() => setIsComparing(false)}>
        <div className="drawer-section-grid" style={{ gridTemplateColumns: `repeat(${Math.min(selectedUsers.length, 3)}, 1fr)` }}>
          {selectedUsers.slice(0, 3).map(id => {
            const user = users.find(u => u.id === id);
            return user ? (
              <Card key={user.id}>
                <CardHeader title={user.name} subtitle={user.role} />
                <div style={{ padding: '0 1rem 1rem' }}>
                  <InfoRow label="Risk Score" value={String(user.riskScore)} />
                  <InfoRow label="Status" value={user.status} />
                  <InfoRow label="Department" value={user.department} />
                  <InfoRow label="Sessions" value={String(user.sessions)} />
                </div>
              </Card>
            ) : null;
          })}
        </div>
      </Drawer>
    </PageFrame>
  );
}

function RiskPage({ variant }: { variant: 'overview' | 'scoring' | 'policies' }) {
  const navigate = useNavigate();
  const [activeRow, setActiveRow] = useState<string | null>(null);
  const summaryCards = buildMetricCards([
    { title: 'Overall Enterprise Risk', value: '68', tone: 'critical', icon: <Gauge size={18} />, onClick: () => navigate('/risk') },
    { title: 'High Risk Users', value: 19, tone: 'warning', icon: <Users size={18} />, onClick: () => navigate('/behavior/users') },
    { title: 'High Risk Devices', value: 11, tone: 'critical', icon: <Monitor size={18} /> },
    { title: 'High Risk Branches', value: 4, tone: 'info', icon: <MapPinned size={18} />, onClick: () => navigate('/dashboard') },
    { title: 'Privileged Accounts at Risk', value: 6, tone: 'primary', icon: <KeyRound size={18} />, onClick: () => navigate('/pam/accounts') },
    { title: 'Average Risk Score', value: '61', tone: 'secondary', icon: <Database size={18} /> }
  ]);

  const widgets = variant === 'overview'
    ? (
      <div className="risk-grid">
        <Card interactive><CardHeader title="Enterprise Risk Overview" subtitle="Overall security posture of the bank." /><RiskGauge value={68} label="Enterprise Risk" /></Card>
        <Card interactive><CardHeader title="Risk Trend" /><LineChart data={riskTrend} /></Card>
        <Card interactive><CardHeader title="Branch Risk Heatmap" /><Heatmap data={behaviorHeatmapData} /></Card>
        <Card interactive><CardHeader title="Risk Distribution" /><DonutChart data={riskDistribution} /></Card>
        <Card interactive className="span-2"><CardHeader title="Top 20 High Risk Users" /><DataTable rows={highRiskUsers} columns={[{ key: 'name', label: 'Entity', sortable: true }, { key: 'branch', label: 'Branch', sortable: true }, { key: 'riskScore', label: 'Risk Score', sortable: true }, { key: 'status', label: 'Risk Level', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }]} pageSize={6} onRowClick={(row) => setActiveRow(row.name)} /></Card>
        <Card interactive className="span-2"><CardHeader title="Top 20 High Risk Devices" /><DataTable rows={deviceData} columns={[{ key: 'hostname', label: 'Entity', sortable: true }, { key: 'branch', label: 'Branch', sortable: true }, { key: 'risk', label: 'Risk Score', sortable: true }, { key: 'health', label: 'Risk Level', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.health)}>{row.health}</Badge> }]} pageSize={6} onRowClick={(row) => setActiveRow(row.hostname)} /></Card>
        <Card interactive><CardHeader title="Top High Risk Branches" /><BarChart data={departmentRisk} /></Card>
      </div>
    )
    : variant === 'scoring'
      ? (
        <div className="risk-grid">
          <Card interactive className="span-2"><CardHeader title="Risk Score Weighting" subtitle="Signals and contributions to the score." /><BarChart data={departmentRisk} /></Card>
          <Card interactive><CardHeader title="Risk Factors" /><Timeline events={['Failed Logins', 'Unusual Login Time', 'Unknown Device', 'USB Usage', 'Privilege Escalation', 'Sensitive File Access'].map((factor, index) => ({ title: factor, subtitle: `Weight ${index + 1}`, time: `${index + 1} point`, tone: toneForSeverity(index % 2 ? 'high' : 'info') }))} /></Card>
          <Card interactive><CardHeader title="Risk Gauge" /><RiskGauge value={68} label="Current Score" compact /></Card>
          <Card interactive><CardHeader title="Risk Trend" /><LineChart data={riskTrend} /></Card>
          <Card interactive className="span-2"><CardHeader title="Top Entities" /><DataTable rows={highRiskUsers.slice(0, 6)} columns={[{ key: 'name', label: 'Entity', sortable: true }, { key: 'branch', label: 'Branch', sortable: true }, { key: 'riskScore', label: 'Risk Score', sortable: true }, { key: 'status', label: 'Risk Level', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }]} pageSize={6} /></Card>
        </div>
      )
      : (
        <div className="risk-grid">
          <Card interactive className="span-2"><CardHeader title="Adaptive Policies" subtitle="Policy placeholders linked to the risk engine." /><EmptyState title="Policies" message="Risk policy management is represented as a placeholder widget in this prototype." action={<Button tone="primary" onClick={() => navigate('/settings')}>Open Settings</Button>} /></Card>
          <Card interactive><CardHeader title="Risk Trend (30 days)" /><LineChart data={branchRiskTrend} /></Card>
          <Card interactive><CardHeader title="Branch Risk Heatmap" /><Heatmap data={behaviorHeatmapData} /></Card>
          <Card interactive><CardHeader title="Risk Trend" /><LineChart data={riskTrend} /></Card>
          <Card interactive><CardHeader title="Top Branches" /><BarChart data={departmentRisk} /></Card>
        </div>
      );

  return (
    <PageFrame title="Risk Engine" subtitle="Enterprise-wide dynamic risk assessment and prioritization." summaryCards={summaryCards} toolbar={<div className="toolbar-row"><div className="filter-strip scrollable">{['Risk Level', 'Branch', 'Department', 'User', 'Device', 'Role', 'Incident Status', 'Date'].map((item) => <Badge key={item} tone="info">{item}</Badge>)}</div><div className="action-strip">{['Refresh', 'Export', 'Compare Risks', 'Reset Filters'].map((item) => <Button key={item} tone="secondary">{item}</Button>)}</div></div>}>
      {widgets}
      <Drawer open={Boolean(activeRow)} title={activeRow ?? 'Risk Detail'} subtitle="Selected entity remains in context." onClose={() => setActiveRow(null)}>
        <InfoRow label="Entity" value={activeRow ?? ''} />
        <InfoRow label="Risk Level" value="High" />
        <InfoRow label="Primary Reason" value="Multiple failed logins and unusual activity" />
        <Button tone="primary" onClick={() => navigate('/incidents')}>Open Incident Center</Button>
      </Drawer>
    </PageFrame>
  );
}

function PamPage({ variant }: { variant: 'accounts' | 'requests' | 'sessions' }) {
  const navigate = useNavigate();
  const [activeAccount, setActiveAccount] = useState<PrivilegedAccountRecord | null>(null);
  const summaryCards = buildMetricCards([
    { title: 'Privileged Accounts', value: privilegedAccounts.length, tone: 'primary', icon: <KeyRound size={18} /> },
    { title: 'Active Admin Sessions', value: sessionData.length, tone: 'info', icon: <Activity size={18} /> },
    { title: 'Pending Approvals', value: 7, tone: 'warning', icon: <Inbox size={18} /> },
    { title: 'Expired Privileges', value: 3, tone: 'critical', icon: <CircleSlash2 size={18} /> },
    { title: 'Emergency Access', value: 2, tone: 'warning', icon: <ShieldAlert size={18} /> },
    { title: 'Critical Actions Today', value: 11, tone: 'critical', icon: <AlertTriangle size={18} /> }
  ]);

  const widgets = variant === 'accounts'
    ? (
      <div className="pam-grid">
        <Card interactive className="span-2"><CardHeader title="Privileged Accounts" subtitle="Every privileged account remains clickable." /><DataTable rows={privilegedAccounts} columns={[{ key: 'administrator', label: 'Administrator', sortable: true }, { key: 'role', label: 'Role', sortable: true }, { key: 'branch', label: 'Branch', sortable: true }, { key: 'privilegeLevel', label: 'Privilege Level', sortable: true }, { key: 'currentStatus', label: 'Current Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.currentStatus)}>{row.currentStatus}</Badge> }, { key: 'risk', label: 'Risk', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.risk)}>{row.risk}</Badge> }, { key: 'lastLogin', label: 'Last Login', sortable: true }]} pageSize={6} onRowClick={(row) => setActiveAccount(row)} /></Card>
        <Card interactive><CardHeader title="Live Administrative Sessions" /><DataTable rows={sessionData} columns={[{ key: 'administrator', label: 'Administrator', sortable: true }, { key: 'targetServer', label: 'Target Server', sortable: true }, { key: 'startTime', label: 'Start Time', sortable: true }, { key: 'duration', label: 'Duration', sortable: true }, { key: 'approval', label: 'Approval', sortable: true }, { key: 'risk', label: 'Risk', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.risk)}>{row.risk}</Badge> }]} pageSize={5} /></Card>
        <Card interactive><CardHeader title="Pending Privilege Requests" /><DataTable rows={highRiskUsers.slice(0, 8)} columns={[{ key: 'name', label: 'Employee', sortable: true }, { key: 'role', label: 'Requested Role', sortable: true }, { key: 'branch', label: 'Requested Resource', sortable: true }, { key: 'department', label: 'Reason', sortable: true }, { key: 'status', label: 'Approval Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }]} pageSize={5} /></Card>
        <Card interactive><CardHeader title="Privilege Usage" /><BarChart data={branchComparison.slice(0, 6)} /></Card>
        <Card interactive><CardHeader title="Administrative Activity Timeline" /><Timeline events={['Privilege Elevation', 'Role Assignment', 'Database Export', 'Server Login', 'Policy Update', 'Password Reset'].map((item, index) => ({ title: item, subtitle: 'Privileged action', time: `${index + 1}h ago`, tone: toneForSeverity(index % 2 ? 'critical' : 'info') }))} /></Card>
        <Card interactive><CardHeader title="Critical Administrative Actions" /><DataTable rows={privilegedAccounts.slice(0, 6)} columns={[{ key: 'administrator', label: 'Administrator', sortable: true }, { key: 'role', label: 'Action', sortable: true }, { key: 'branch', label: 'Branch', sortable: true }, { key: 'risk', label: 'Risk', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.risk)}>{row.risk}</Badge> }]} pageSize={5} /></Card>
      </div>
    )
    : variant === 'requests'
      ? (
        <div className="pam-grid">
          <Card interactive className="span-2"><CardHeader title="Approval Requests" subtitle="Manager, security, SOC, and executive approval chain." /><Timeline events={['Request Submitted', 'Manager Approval', 'Security Approval', 'Access Granted', 'Access Revoked'].map((step, index) => ({ title: step, subtitle: 'Approval workflow step', time: `${index + 1} step`, tone: toneForSeverity(index === 0 ? 'info' : index < 3 ? 'warning' : 'success') }))} /></Card>
          <Card interactive><CardHeader title="Pending Privilege Requests" /><DataTable rows={highRiskUsers.slice(0, 8)} columns={[{ key: 'name', label: 'Employee', sortable: true }, { key: 'role', label: 'Requested Role', sortable: true }, { key: 'branch', label: 'Requested Resource', sortable: true }, { key: 'department', label: 'Reason', sortable: true }, { key: 'status', label: 'Approval Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }]} pageSize={5} /></Card>
          <Card interactive><CardHeader title="Privilege Usage" /><BarChart data={branchComparison.slice(0, 6)} /></Card>
        </div>
      )
      : (
        <div className="pam-grid">
          <Card interactive className="span-2"><CardHeader title="Session Monitoring" subtitle="Administrative commands and target resources stay visible." /><DataTable rows={sessionData} columns={[{ key: 'administrator', label: 'Administrator', sortable: true }, { key: 'targetServer', label: 'Target Resource', sortable: true }, { key: 'duration', label: 'Session Duration', sortable: true }, { key: 'status', label: 'Session Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }, { key: 'risk', label: 'Risk', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.risk)}>{row.risk}</Badge> }]} pageSize={6} /></Card>
          <Card interactive><CardHeader title="Administrative Activity Timeline" /><Timeline events={['Login', 'Command', 'File Transfer', 'Database Query', 'Approval Check', 'Terminate Session'].map((step, index) => ({ title: step, subtitle: 'Session event', time: `${index + 1}m ago`, tone: toneForSeverity(index % 2 ? 'warning' : 'info') }))} /></Card>
          <Card interactive><CardHeader title="Session Risk Timeline" /><LineChart data={threatTrend} /></Card>
        </div>
      );

  return (
    <PageFrame title="Privileged Access Center" subtitle="Monitor and manage privileged identities, approvals and administrative activity." summaryCards={summaryCards} toolbar={<div className="toolbar-row"><div className="filter-strip scrollable">{['Branch', 'Department', 'Privilege Level', 'Account Type', 'Approval Status', 'Session Status', 'Risk Level', 'Date'].map((item) => <Badge key={item} tone="info">{item}</Badge>)}</div><div className="action-strip">{['Request Access', 'Approve', 'Reject', 'Refresh', 'Export', 'Reset Filters'].map((item) => <Button key={item} tone={item === 'Request Access' ? 'primary' : 'secondary'}>{item}</Button>)} </div></div>}>
      {widgets}
      <Drawer open={Boolean(activeAccount)} title={activeAccount?.administrator ?? 'Privileged Account'} subtitle={activeAccount?.role} onClose={() => setActiveAccount(null)}>
        <div className="drawer-section-grid">
          <InfoRow label="Branch" value={activeAccount?.branch ?? ''} />
          <InfoRow label="Privilege Level" value={activeAccount?.privilegeLevel ?? ''} />
          <InfoRow label="Current Status" value={activeAccount?.currentStatus ?? ''} />
          <InfoRow label="Risk" value={activeAccount?.risk ?? ''} />
          <InfoRow label="Last Login" value={activeAccount?.lastLogin ?? ''} />
        </div>
        <div className="drawer-action-row">
          <Button tone="primary" onClick={() => navigate('/pam/sessions')}>Terminate Session</Button>
          <Button tone="secondary" onClick={() => navigate('/incidents')}>Open Incident</Button>
        </div>
      </Drawer>
    </PageFrame>
  );
}

function DevicesPage({ variant }: { variant: 'trust' | 'endpoints' | 'hardware' }) {
  const navigate = useNavigate();
  const [activeDevice, setActiveDevice] = useState<DeviceRecord | null>(null);
  const summaryCards = buildMetricCards([
    { title: 'Total Devices', value: deviceData.length, tone: 'primary', icon: <Laptop size={18} /> },
    { title: 'Healthy Devices', value: 62, tone: 'success', icon: <ShieldCheck size={18} /> },
    { title: 'At Risk Devices', value: 18, tone: 'warning', icon: <ShieldAlert size={18} /> },
    { title: 'Compromised Devices', value: 4, tone: 'critical', icon: <TriangleAlert size={18} /> },
    { title: 'Offline Devices', value: 6, tone: 'info', icon: <CircleSlash2 size={18} /> },
    { title: 'Unknown Devices', value: 3, tone: 'warning', icon: <HardDrive size={18} /> }
  ]);

  const widgets = variant === 'trust'
    ? (
      <div className="device-grid">
        <Card interactive className="span-2"><CardHeader title="Enterprise Device Inventory" subtitle="Rows are clickable, searchable, sortable and filterable." /><DataTable rows={deviceData} columns={[{ key: 'hostname', label: 'Hostname', sortable: true }, { key: 'assignedUser', label: 'Assigned User', sortable: true }, { key: 'branch', label: 'Branch', sortable: true }, { key: 'operatingSystem', label: 'Operating System', sortable: true }, { key: 'health', label: 'Health', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.health)}>{row.health}</Badge> }, { key: 'trustScore', label: 'Trust Score', sortable: true }, { key: 'risk', label: 'Risk', sortable: true }, { key: 'status', label: 'Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }]} pageSize={6} onRowClick={(row) => setActiveDevice(row)} /></Card>
        <Card interactive><CardHeader title="Device Health Distribution" /><DonutChart data={deviceHealth} /></Card>
        <Card interactive><CardHeader title="Operating System Distribution" /><BarChart data={branchComparison.slice(0, 6)} /></Card>
        <Card interactive><CardHeader title="Device Activity Timeline" /><Timeline events={['Device Boot', 'USB Connected', 'Application Installed', 'VPN Connected', 'Firewall Disabled', 'Unauthorized Software'].map((step, index) => ({ title: step, subtitle: 'Device event', time: `${index + 1}m ago`, tone: toneForSeverity(index % 2 ? 'high' : 'info') }))} /></Card>
        <Card interactive><CardHeader title="Recent Device Events" /><LiveFeed items={liveFeed.slice(0, 10)} autoScroll /></Card>
        <Card interactive><CardHeader title="Branch Device Status" /><Heatmap data={behaviorHeatmapData} /></Card>
      </div>
    )
    : variant === 'endpoints'
      ? (
        <div className="device-grid">
          <Card interactive className="span-2"><CardHeader title="Endpoint Status" subtitle="Devices across branches and departments." /><DataTable rows={deviceData} columns={[{ key: 'hostname', label: 'Hostname', sortable: true }, { key: 'branch', label: 'Branch', sortable: true }, { key: 'health', label: 'Health', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.health)}>{row.health}</Badge> }, { key: 'trustScore', label: 'Trust Score', sortable: true }, { key: 'status', label: 'Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }, { key: 'threatCount', label: 'Threat Count', sortable: true }]} pageSize={6} onRowClick={(row) => setActiveDevice(row)} /></Card>

          <Card interactive><CardHeader title="Branch Device Status" /><Heatmap data={behaviorHeatmapData} /></Card>
          <Card interactive><CardHeader title="Recent Device Events" /><LiveFeed items={liveFeed.slice(0, 10)} autoScroll /></Card>
        </div>
      )
      : (
        <div className="device-grid">
          <Card interactive className="span-2"><CardHeader title="Hardware Health" subtitle="Trust, security, and system hardware status." /><DataTable rows={deviceData} columns={[{ key: 'hostname', label: 'Hostname', sortable: true }, { key: 'operatingSystem', label: 'Operating System', sortable: true }, { key: 'cpu', label: 'CPU', sortable: true }, { key: 'ram', label: 'RAM', sortable: true }, { key: 'trustScore', label: 'Trust Score', sortable: true }, { key: 'health', label: 'Health', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.health)}>{row.health}</Badge> }]} pageSize={6} onRowClick={(row) => setActiveDevice(row)} /></Card>

          <Card interactive><CardHeader title="Activity Trend" /><LineChart data={branchRiskTrend} /></Card>
          <Card interactive><CardHeader title="Branch Comparison" /><BarChart data={branchComparison.slice(0, 6)} /></Card>
          <Card interactive><CardHeader title="Branch Device Status" /><Heatmap data={behaviorHeatmapData} /></Card>
        </div>
      );

  return (
    <PageFrame title="Device Monitoring" subtitle="Real-time visibility into enterprise endpoints and connected devices." summaryCards={summaryCards} toolbar={<div className="toolbar-row"><div className="filter-strip scrollable">{['Branch', 'Department', 'Operating System', 'Device Type', 'Health', 'Trust Score', 'Risk Level', 'Status'].map((item) => <Badge key={item} tone="info">{item}</Badge>)}</div><div className="action-strip">{['Refresh', 'Export', 'Disconnect Device', 'Isolate Device', 'Reset Filters'].map((item) => <Button key={item} tone={item === 'Disconnect Device' ? 'danger' : 'secondary'}>{item}</Button>)} </div></div>}>
      {widgets}
      <Drawer open={Boolean(activeDevice)} title={activeDevice?.hostname ?? 'Device'} subtitle={activeDevice?.branch} onClose={() => setActiveDevice(null)}>
        <div className="drawer-section-grid">
          <InfoRow label="Assigned User" value={activeDevice?.assignedUser ?? ''} />
          <InfoRow label="Operating System" value={activeDevice?.operatingSystem ?? ''} />
          <InfoRow label="Hardware Information" value={`CPU ${activeDevice?.cpu ?? ''}% / RAM ${activeDevice?.ram ?? ''}%`} />
          <InfoRow label="Security Status" value={activeDevice?.health ?? ''} />
          <InfoRow label="Risk Summary" value={String(activeDevice?.risk ?? '')} />
          <InfoRow label="Last Event" value={activeDevice?.lastEvent ?? ''} />
        </div>
        <div className="drawer-action-row">
          <Button tone="primary" onClick={() => navigate('/alerts')}>Open Alert Center</Button>
          <Button tone="secondary" onClick={() => navigate('/incidents')}>Open Incident Center</Button>
        </div>
      </Drawer>
    </PageFrame>
  );
}

function BranchPage() {
  const { branchId } = useParams();
  const navigate = useNavigate();
  const branch = branchData.find((item) => item.id === branchId) ?? branchData[0];
  const summaryCards = buildMetricCards([
    { title: 'Branch Risk Score', value: branch.riskScore, tone: getBranchTone(branch.status), icon: <Gauge size={18} /> },
    { title: 'Employees Online', value: branch.employeesOnline, tone: 'success', icon: <Users size={18} /> },
    { title: 'Connected Devices', value: branch.connectedDevices, tone: 'primary', icon: <Laptop size={18} /> },
    { title: 'Active Alerts', value: branch.activeAlerts, tone: 'warning', icon: <Bell size={18} /> },
    { title: 'Open Incidents', value: branch.openIncidents, tone: 'critical', icon: <ClipboardList size={18} /> },
    { title: 'Privileged Sessions', value: branch.privilegedSessions, tone: 'info', icon: <KeyRound size={18} /> }
  ]);

  return (
    <PageFrame title="Branch Security Dashboard" subtitle="Real-time operational security overview for a selected Bank of Maharashtra branch." summaryCards={summaryCards} toolbar={<div className="toolbar-row"><div className="filter-strip scrollable">{['Department', 'Employee', 'Device', 'Risk Level', 'Status', 'Date'].map((item) => <Badge key={item} tone="info">{item}</Badge>)}</div><div className="action-strip">{['Refresh', 'Export Report', 'View Timeline', 'Reset Filters'].map((item) => <Button key={item} tone="secondary">{item}</Button>)}</div></div>}>
      <div className="branch-grid">
        <Card interactive className="span-2"><CardHeader title="Branch Security Overview" subtitle="Selected branch context stays in view." />
          <div className="branch-overview-grid">
            <InfoRow label="Branch Name" value={branch.name} />
            <InfoRow label="Branch Code" value={branch.code} />
            <InfoRow label="Manager" value={branch.manager} />
            <InfoRow label="City" value={branch.city} />
            <InfoRow label="State" value={branch.state} />
            <InfoRow label="Current Risk" value={String(branch.riskScore)} />
            <InfoRow label="Security Status" value={branch.status} />
          </div>
        </Card>
        <Card interactive><CardHeader title="Employees" /><DataTable rows={highRiskUsers.filter((row) => row.branch === branch.name)} columns={[{ key: 'name', label: 'Employee', sortable: true }, { key: 'department', label: 'Department', sortable: true }, { key: 'role', label: 'Role', sortable: true }, { key: 'riskScore', label: 'Risk Score', sortable: true }, { key: 'status', label: 'Current Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }]} pageSize={5} /></Card>
        <Card interactive><CardHeader title="Connected Devices" /><DataTable rows={deviceData.filter((row) => row.branch === branch.name)} columns={[{ key: 'hostname', label: 'Hostname', sortable: true }, { key: 'assignedUser', label: 'Assigned User', sortable: true }, { key: 'operatingSystem', label: 'Operating System', sortable: true }, { key: 'trustScore', label: 'Trust Score', sortable: true }, { key: 'health', label: 'Health', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.health)}>{row.health}</Badge> }]} pageSize={5} /></Card>
        <Card interactive><CardHeader title="Active Alerts" /><DataTable rows={alertsData.filter((row) => row.branch === branch.name)} columns={[{ key: 'severity', label: 'Severity', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.severity)}>{row.severity}</Badge> }, { key: 'type', label: 'Alert Type', sortable: true }, { key: 'user', label: 'User', sortable: true }, { key: 'status', label: 'Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }]} pageSize={5} /></Card>
        <Card interactive><CardHeader title="Open Incidents" /><DataTable rows={incidentData.filter((row) => row.branch === branch.name)} columns={[{ key: 'priority', label: 'Priority', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.priority)}>{row.priority}</Badge> }, { key: 'id', label: 'Incident ID', sortable: true }, { key: 'title', label: 'Title', sortable: true }, { key: 'status', label: 'Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }]} pageSize={5} /></Card>
        <Card interactive><CardHeader title="Live Branch Activity" /><Timeline events={branchActivity.map((step, index) => ({ title: step, subtitle: branch.name, time: `${index + 1}m ago`, tone: toneForSeverity(index % 2 ? 'warning' : 'info') }))} /></Card>
        <Card interactive><CardHeader title="Department Risk Comparison" /><BarChart data={departmentRisk} /></Card>
        <Card interactive><CardHeader title="Device Trust Distribution" /><DonutChart data={deviceHealth} /></Card>
        <Card interactive><CardHeader title="Security Trend" /><LineChart data={branchRiskTrend} /></Card>
      </div>
      <div className="page-foot-actions">
        {['Open Live Monitoring', 'Open Alerts', 'Open Incidents', 'Open Behavior Analytics', 'Open Risk Engine', 'Open Privileged Access', 'Generate Report'].map((action) => <Button key={action} tone="secondary" onClick={() => navigate('/dashboard')}>{action}</Button>)}
      </div>
    </PageFrame>
  );
}

function ReportsPage() {
  const navigate = useNavigate();
  const [activeReport, setActiveReport] = useState<ReportRecord | null>(null);
  const summaryCards = buildMetricCards([
    { title: 'Reports Generated', value: reportData.length, tone: 'primary', icon: <FileText size={18} /> },
    { title: 'Scheduled Reports', value: 12, tone: 'info', icon: <Clock3 size={18} /> },
    { title: 'Compliance Reports', value: 4, tone: 'warning', icon: <ShieldCheck size={18} /> },
    { title: 'Executive Reports', value: 3, tone: 'success', icon: <SquareUserRound size={18} /> },
    { title: 'Incident Reports', value: 5, tone: 'critical', icon: <ClipboardList size={18} /> },
    { title: 'Last Export', value: '8m ago', tone: 'secondary', icon: <Inbox size={18} /> }
  ]);

  return (
    <PageFrame title="Reports Center" subtitle="Generate, export and manage enterprise security reports." summaryCards={summaryCards} toolbar={<div className="toolbar-row"><div className="filter-strip scrollable">{['Report Type', 'Branch', 'Department', 'Date Range', 'Author', 'Status'].map((item) => <Badge key={item} tone="info">{item}</Badge>)}</div><div className="action-strip">{['Create Report', 'Export', 'Schedule Report', 'Refresh', 'Reset Filters'].map((item) => <Button key={item} tone={item === 'Create Report' ? 'primary' : 'secondary'}>{item}</Button>)} </div></div>}>
      <div className="reports-grid">
        <Card interactive className="span-2"><CardHeader title="Available Report Templates" subtitle="Template cards for enterprise reporting." />
          <div className="template-grid">
            {specs.reports.report_categories.map((template: string) => <button key={template} className="template-card" onClick={() => setActiveReport(reportData[0])}><span>{template}</span><strong>Preview</strong></button>)}
          </div>
        </Card>
        <Card interactive><CardHeader title="Recent Reports" /><DataTable rows={reportData} columns={[{ key: 'reportName', label: 'Report Name', sortable: true }, { key: 'category', label: 'Category', sortable: true }, { key: 'generatedBy', label: 'Generated By', sortable: true }, { key: 'generatedOn', label: 'Generated On', sortable: true }, { key: 'status', label: 'Status', sortable: true, render: (row) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }, { key: 'format', label: 'Actions', sortable: true, render: (row) => <Badge tone="info">{row.format}</Badge> }]} pageSize={5} onRowClick={(row) => setActiveReport(row)} /></Card>
        <Card interactive><CardHeader title="Scheduled Reports" /><Timeline events={['Daily SOC Summary', 'Branch Risk Report', 'Executive Snapshot', 'Compliance Audit'].map((item, index) => ({ title: item, subtitle: 'Scheduled export', time: `${index + 1}d`, tone: toneForSeverity(index % 2 ? 'info' : 'warning') }))} /></Card>
        <Card interactive><CardHeader title="Most Generated Reports" /><BarChart data={branchComparison.slice(0, 6)} /></Card>
        <Card interactive><CardHeader title="Branch Security Summary" /><DataTable rows={branchData.slice(0, 6)} columns={[{ key: 'name', label: 'Branch', sortable: true }, { key: 'riskScore', label: 'Risk Score', sortable: true }, { key: 'status', label: 'Status', sortable: true, render: (row) => <Badge tone={getBranchTone(row.status)}>{row.status}</Badge> }]} pageSize={5} onRowClick={(row) => navigate(`/branch/${row.id}`)} /></Card>
      </div>
      <Drawer open={Boolean(activeReport)} title={activeReport?.reportName ?? 'Report Preview'} subtitle={activeReport?.category} onClose={() => setActiveReport(null)}>
        <div className="drawer-section-grid">
          <InfoRow label="Generated By" value={activeReport?.generatedBy ?? ''} />
          <InfoRow label="Generated On" value={activeReport?.generatedOn ?? ''} />
          <InfoRow label="Status" value={activeReport?.status ?? ''} />
          <InfoRow label="Format" value={activeReport?.format ?? ''} />
        </div>
        <Button tone="primary" onClick={() => navigate('/dashboard')}>Open Branch Dashboard</Button>
      </Drawer>
    </PageFrame>
  );
}

function SettingsPage() {
  const [selectedSection, setSelectedSection] = useState<string>('General');
  const [saved, setSaved] = useState(false);
  const sections = specs.settings.navigation.sections as string[];
  const settingsSectionMap: Record<string, string[]> = {
    General: specs.settings.general.fields,
    Organization: specs.settings.organization.fields,
    Branches: specs.settings.branches.features,
    Authentication: specs.settings.authentication.features,
    'Risk Engine': specs.settings.risk_engine.features,
    'Behavior Analytics': specs.settings.behavior_analytics.features,
    'Alert Rules': specs.settings.alert_rules.features,
    'Incident Workflow': specs.settings.incident_workflow.features,
    'Privileged Access': specs.settings.privileged_access.features,
    'Device Monitoring': specs.settings.device_monitoring.features,
    Notifications: specs.settings.notifications.channels,
    Reports: specs.settings.reports.features,
    Dashboard: specs.settings.dashboard.features,
    Security: specs.settings.security.features,
    Integrations: specs.settings.integrations.available,
    'Backup & Restore': specs.settings.backup_restore.features,
    Audit: specs.settings.audit.features,
    Appearance: specs.settings.appearance.features,
    About: specs.settings.about.show
  };

  const handleSave = () => {
    window.localStorage.setItem('trex-sec-settings', selectedSection);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1500);
  };

  return (
    <PageFrame title="System Settings" subtitle="Configure and manage the tRex Sec platform." summaryCards={buildMetricCards([
      { title: 'Configuration Sections', value: sections.length, tone: 'primary', icon: <Settings size={18} /> },
      { title: 'Stored Locally', value: 'Yes', tone: 'success', icon: <Inbox size={18} /> },
      { title: 'Protected Changes', value: 'Enabled', tone: 'warning', icon: <ShieldCheck size={18} /> },
      { title: 'Audit Trail', value: 'Immutable', tone: 'info', icon: <ScrollText size={18} /> },
      { title: 'Current Theme', value: 'Dark', tone: 'secondary', icon: <Settings size={18} /> },
      { title: 'Application Version', value: '1.0', tone: 'primary', icon: <Factory size={18} /> }
    ])} toolbar={<div className="toolbar-row"><div className="filter-strip scrollable">{specs.settings.quick_actions.map((item: string) => <Badge key={item} tone="info">{item}</Badge>)}</div><div className="action-strip"><Button tone="primary" onClick={handleSave}>Save Settings</Button><Button tone="secondary">Discard Changes</Button><Button tone="secondary">Reset Defaults</Button></div></div>}>
      <div className="settings-layout">
        <Card className="settings-nav">
          <CardHeader title="Settings Navigation" subtitle="Left-side navigation from the JSON contract." />
          <div className="settings-nav-list">
            {sections.map((section) => <button key={section} className={section === selectedSection ? 'settings-nav-item active' : 'settings-nav-item'} onClick={() => setSelectedSection(section)}>{section}</button>)}
          </div>
        </Card>
        <div className="settings-content">
          <Card interactive>
            <CardHeader title={selectedSection} subtitle="Grouped settings rendered as cards and protected by confirmation behavior." />
            <div className="settings-section-list">
              {(settingsSectionMap[selectedSection] ?? []).map((item) => (
                <div key={item} className="settings-item-card">
                  <strong>{item}</strong>
                  <span>{selectedSection} setting or capability defined in the JSON specification.</span>
                </div>
              ))}
            </div>
          </Card>
          <Card interactive>
            <CardHeader title="Prototype Notes" subtitle="Local persistence and confirmation-aware configuration behavior." />
            <Timeline
              events={[
                { title: 'Save settings', subtitle: 'Writes current prototype choice to localStorage', tone: 'success' },
                { title: 'Discard changes', subtitle: 'Clears unsaved adjustments', tone: 'warning' },
                { title: 'Reset defaults', subtitle: 'Restores contract defaults', tone: 'info' }
              ]}
            />
            {saved ? <Badge tone="success">Saved locally</Badge> : null}
          </Card>
        </div>
      </div>
    </PageFrame>
  );
}

function ForensicsPage() {
  const navigate = useNavigate();
  const summaryCards = buildMetricCards([
    { title: 'Active Investigations', value: 7, tone: 'critical', icon: <FileSearch size={18} /> },
    { title: 'Evidence Items', value: 142, tone: 'info', icon: <Database size={18} /> },
    { title: 'Cases This Month', value: 12, tone: 'warning', icon: <ClipboardList size={18} /> },
    { title: 'Artifacts Collected', value: 384, tone: 'primary', icon: <Layers3 size={18} /> },
    { title: 'Chain of Custody', value: 'Intact', tone: 'success', icon: <ShieldCheck size={18} /> },
    { title: 'Avg Resolution', value: '4.2 days', tone: 'secondary', icon: <Clock3 size={18} /> }
  ]);

  const forensicCases = [
    { id: 'FOR-001', title: 'Unauthorized Database Export', analyst: 'Priya Desai', branch: 'Pune Main Branch', status: 'Active', priority: 'Critical', created: '2024-03-14', evidence: 12 },
    { id: 'FOR-002', title: 'Suspicious Admin Session', analyst: 'Arjun Patel', branch: 'Mumbai HQ', status: 'Active', priority: 'High', created: '2024-03-13', evidence: 8 },
    { id: 'FOR-003', title: 'Insider Data Exfiltration', analyst: 'Sneha Kulkarni', branch: 'Nagpur Branch', status: 'Under Review', priority: 'Critical', created: '2024-03-12', evidence: 23 },
    { id: 'FOR-004', title: 'Privilege Escalation Attempt', analyst: 'Rahul Sharma', branch: 'Delhi Branch', status: 'Active', priority: 'Medium', created: '2024-03-11', evidence: 6 },
    { id: 'FOR-005', title: 'USB Data Transfer', analyst: 'Priya Desai', branch: 'Kolkata Branch', status: 'Resolved', priority: 'High', created: '2024-03-10', evidence: 15 },
    { id: 'FOR-006', title: 'Malware Infection Chain', analyst: 'Arjun Patel', branch: 'Chennai Branch', status: 'Resolved', priority: 'Critical', created: '2024-03-09', evidence: 31 },
    { id: 'FOR-007', title: 'After-Hours Access Pattern', analyst: 'Sneha Kulkarni', branch: 'Pune Main Branch', status: 'Active', priority: 'Medium', created: '2024-03-08', evidence: 4 }
  ];

  return (
    <PageFrame title="Forensics" subtitle="" summaryCards={summaryCards} toolbar={<div className="toolbar-row"><div className="filter-strip scrollable">{['Case ID', 'Analyst', 'Branch', 'Priority', 'Status', 'Date Range'].map((item) => <Badge key={item} tone="info">{item}</Badge>)}</div><div className="action-strip">{['New Investigation', 'Export Evidence', 'Refresh'].map((item) => <Button key={item} tone={item === 'New Investigation' ? 'primary' : 'secondary'}>{item}</Button>)}</div></div>}>
      <div className="risk-grid">
        <Card interactive className="span-2">
          <CardHeader title="Forensic Investigations" subtitle="Active and closed digital forensic cases." />
          <DataTable
            rows={forensicCases}
            columns={[
              { key: 'priority', label: 'Priority', sortable: true, render: (row: any) => <Badge tone={toneForSeverity(row.priority)}>{row.priority}</Badge> },
              { key: 'id', label: 'Case ID', sortable: true },
              { key: 'title', label: 'Title', sortable: true },
              { key: 'analyst', label: 'Analyst', sortable: true },
              { key: 'branch', label: 'Branch', sortable: true },
              { key: 'evidence', label: 'Evidence Items', sortable: true },
              { key: 'created', label: 'Created', sortable: true },
              { key: 'status', label: 'Status', sortable: true, render: (row: any) => <Badge tone={toneForSeverity(row.status)}>{row.status}</Badge> }
            ]}
            pageSize={6}
          />
        </Card>
        <Card interactive>
          <CardHeader title="Evidence Collection Timeline" />
          <Timeline events={[
            { title: 'Memory dump captured', subtitle: 'FOR-001 · Pune Main Branch', time: '14m ago', tone: 'critical' },
            { title: 'Network logs exported', subtitle: 'FOR-002 · Mumbai HQ', time: '28m ago', tone: 'warning' },
            { title: 'Disk image created', subtitle: 'FOR-003 · Nagpur Branch', time: '1h ago', tone: 'info' },
            { title: 'Registry snapshot taken', subtitle: 'FOR-004 · Delhi Branch', time: '2h ago', tone: 'info' },
            { title: 'Session recording archived', subtitle: 'FOR-001 · Pune Main Branch', time: '3h ago', tone: 'warning' },
            { title: 'Email headers extracted', subtitle: 'FOR-005 · Kolkata Branch', time: '4h ago', tone: 'success' }
          ]} />
        </Card>
        <Card interactive>
          <CardHeader title="Cases by Priority" />
          <BarChart data={[{ label: 'Critical', value: 3 }, { label: 'High', value: 2 }, { label: 'Medium', value: 2 }, { label: 'Low', value: 0 }]} />
        </Card>
        <Card interactive>
          <CardHeader title="Investigation Trend" />
          <LineChart data={riskTrend} />
        </Card>
        <Card interactive>
          <CardHeader title="Incident-Forensic Graph" />
          <NodeGraph nodes={incidentGraphNodes} links={incidentGraphLinks} onNodeClick={() => navigate('/incidents')} />
        </Card>
      </div>
    </PageFrame>
  );
}

function ThreatIntelligencePage() {
  const summaryCards = buildMetricCards([
    { title: 'Active Threat Feeds', value: 14, tone: 'primary', icon: <Radar size={18} /> },
    { title: 'IOCs Detected', value: 2_847, tone: 'critical', icon: <ShieldAlert size={18} /> },
    { title: 'Blocked IPs', value: 1_234, tone: 'warning', icon: <CircleSlash2 size={18} /> },
    { title: 'Malware Signatures', value: 892, tone: 'info', icon: <TriangleAlert size={18} /> },
    { title: 'Threat Actors Tracked', value: 23, tone: 'critical', icon: <Users size={18} /> },
    { title: 'Last Feed Sync', value: '3m ago', tone: 'success', icon: <Clock3 size={18} /> }
  ]);

  const threatFeeds = [
    { id: 'TF-001', name: 'CERT-In Advisory Feed', type: 'Government', status: 'Active', lastSync: '3m ago', iocs: 428, severity: 'Critical' },
    { id: 'TF-002', name: 'FinCERT Threat Indicators', type: 'Financial Sector', status: 'Active', lastSync: '8m ago', iocs: 312, severity: 'High' },
    { id: 'TF-003', name: 'Open Threat Exchange', type: 'Community', status: 'Active', lastSync: '12m ago', iocs: 891, severity: 'Medium' },
    { id: 'TF-004', name: 'RBI Cyber Alert', type: 'Regulatory', status: 'Active', lastSync: '15m ago', iocs: 156, severity: 'Critical' },
    { id: 'TF-005', name: 'MITRE ATT&CK Mapping', type: 'Framework', status: 'Active', lastSync: '30m ago', iocs: 523, severity: 'High' },
    { id: 'TF-006', name: 'Dark Web Monitor', type: 'Intelligence', status: 'Active', lastSync: '45m ago', iocs: 287, severity: 'Critical' },
    { id: 'TF-007', name: 'Phishing Domain Feed', type: 'Detection', status: 'Active', lastSync: '1h ago', iocs: 250, severity: 'High' }
  ];

  const recentIOCs = [
    { id: 'IOC-4281', type: 'IP Address', value: '185.220.101.xxx', source: 'CERT-In', action: 'Blocked', detected: '3m ago', severity: 'Critical' },
    { id: 'IOC-4280', type: 'Domain', value: 'malicious-bank.xyz', source: 'FinCERT', action: 'Blocked', detected: '8m ago', severity: 'High' },
    { id: 'IOC-4279', type: 'File Hash', value: 'a3f2b8c...e91d', source: 'OTX', action: 'Quarantined', detected: '15m ago', severity: 'Critical' },
    { id: 'IOC-4278', type: 'URL', value: 'http://phish.example/login', source: 'Phishing Feed', action: 'Blocked', detected: '22m ago', severity: 'High' },
    { id: 'IOC-4277', type: 'IP Address', value: '103.248.xxx.xxx', source: 'Dark Web', action: 'Monitoring', detected: '30m ago', severity: 'Medium' },
    { id: 'IOC-4276', type: 'Email', value: 'attacker@suspicious.com', source: 'CERT-In', action: 'Blocked', detected: '45m ago', severity: 'High' }
  ];

  return (
    <PageFrame title="Threat Intelligence" subtitle="" summaryCards={summaryCards} toolbar={<div className="toolbar-row"><div className="filter-strip scrollable">{['Feed Source', 'IOC Type', 'Severity', 'Action', 'Date Range'].map((item) => <Badge key={item} tone="info">{item}</Badge>)}</div><div className="action-strip">{['Sync Feeds', 'Export IOCs', 'Add Feed', 'Refresh'].map((item) => <Button key={item} tone={item === 'Sync Feeds' ? 'primary' : 'secondary'}>{item}</Button>)}</div></div>}>
      <div className="risk-grid">
        <Card interactive className="span-2">
          <CardHeader title="Threat Intelligence Feeds" subtitle="Connected threat data sources and indicators of compromise." />
          <DataTable
            rows={threatFeeds}
            columns={[
              { key: 'severity', label: 'Severity', sortable: true, render: (row: any) => <Badge tone={toneForSeverity(row.severity)}>{row.severity}</Badge> },
              { key: 'name', label: 'Feed Name', sortable: true },
              { key: 'type', label: 'Type', sortable: true },
              { key: 'iocs', label: 'IOCs', sortable: true },
              { key: 'lastSync', label: 'Last Sync', sortable: true },
              { key: 'status', label: 'Status', sortable: true, render: (row: any) => <Badge tone="success">{row.status}</Badge> }
            ]}
            pageSize={6}
          />
        </Card>
        <Card interactive>
          <CardHeader title="IOC Detection Trend" />
          <LineChart data={threatTrend} />
        </Card>
        <Card interactive className="span-2">
          <CardHeader title="Recent IOC Detections" subtitle="Indicators of Compromise recently matched in bank infrastructure." />
          <DataTable
            rows={recentIOCs}
            columns={[
              { key: 'severity', label: 'Severity', sortable: true, render: (row: any) => <Badge tone={toneForSeverity(row.severity)}>{row.severity}</Badge> },
              { key: 'type', label: 'Type', sortable: true },
              { key: 'value', label: 'Indicator', sortable: true },
              { key: 'source', label: 'Source', sortable: true },
              { key: 'action', label: 'Action', sortable: true, render: (row: any) => <Badge tone={toneForSeverity(row.action === 'Blocked' ? 'Critical' : row.action === 'Quarantined' ? 'Warning' : 'Info')}>{row.action}</Badge> },
              { key: 'detected', label: 'Detected', sortable: true }
            ]}
            pageSize={5}
          />
        </Card>
        <Card interactive>
          <CardHeader title="Threat Activity Heatmap" />
          <Heatmap data={behaviorHeatmapData} />
        </Card>
        <Card interactive>
          <CardHeader title="Blocked Threats by Type" />
          <BarChart data={[{ label: 'IP', value: 1234 }, { label: 'Domain', value: 567 }, { label: 'Hash', value: 289 }, { label: 'URL', value: 445 }, { label: 'Email', value: 312 }]} />
        </Card>
        <Card interactive>
          <CardHeader title="Recent Threat Events" />
          <LiveFeed items={liveFeed.slice(0, 8)} autoScroll />
        </Card>
      </div>
    </PageFrame>
  );
}

function CompliancePage() {
  const navigate = useNavigate();
  const summaryCards = buildMetricCards([
    { title: 'Compliance Score', value: '87%', tone: 'success', icon: <ShieldCheck size={18} /> },
    { title: 'Open Findings', value: 14, tone: 'warning', icon: <AlertTriangle size={18} /> },
    { title: 'Audit Logs Today', value: '12,847', tone: 'info', icon: <ScrollText size={18} /> },
    { title: 'Policies Active', value: 42, tone: 'primary', icon: <FileText size={18} /> },
    { title: 'Regulatory Frameworks', value: 6, tone: 'secondary', icon: <Layers3 size={18} /> },
    { title: 'Next Audit', value: '12 days', tone: 'warning', icon: <Clock3 size={18} /> }
  ]);

  const complianceFrameworks = [
    { id: 'CF-001', framework: 'RBI Cyber Security Framework', status: 'Compliant', score: 92, controls: 48, lastAudit: '2024-02-15', findings: 2 },
    { id: 'CF-002', framework: 'ISO 27001:2022', status: 'Compliant', score: 88, controls: 114, lastAudit: '2024-01-20', findings: 5 },
    { id: 'CF-003', framework: 'PCI DSS v4.0', status: 'Partial', score: 79, controls: 78, lastAudit: '2024-03-01', findings: 3 },
    { id: 'CF-004', framework: 'SEBI Cyber Resilience', status: 'Compliant', score: 91, controls: 36, lastAudit: '2024-02-28', findings: 1 },
    { id: 'CF-005', framework: 'Data Protection (DPDP)', status: 'In Progress', score: 72, controls: 52, lastAudit: '2024-03-10', findings: 3 },
    { id: 'CF-006', framework: 'NIST CSF 2.0', status: 'Partial', score: 81, controls: 108, lastAudit: '2024-01-15', findings: 0 }
  ];

  const auditLogs = [
    { id: 'AUD-12847', action: 'User Login', user: 'Priya Desai', branch: 'Pune Main Branch', timestamp: '2024-03-14 14:32:18', result: 'Success', risk: 'Low' },
    { id: 'AUD-12846', action: 'Database Query Export', user: 'Rahul Sharma', branch: 'Mumbai HQ', timestamp: '2024-03-14 14:28:04', result: 'Approved', risk: 'High' },
    { id: 'AUD-12845', action: 'Role Assignment', user: 'Admin System', branch: 'Delhi Branch', timestamp: '2024-03-14 14:22:51', result: 'Success', risk: 'Medium' },
    { id: 'AUD-12844', action: 'Policy Modification', user: 'Sneha Kulkarni', branch: 'Nagpur Branch', timestamp: '2024-03-14 14:15:33', result: 'Success', risk: 'Medium' },
    { id: 'AUD-12843', action: 'Failed Login Attempt', user: 'Unknown', branch: 'Kolkata Branch', timestamp: '2024-03-14 14:08:12', result: 'Failed', risk: 'Critical' },
    { id: 'AUD-12842', action: 'Privilege Elevation', user: 'Arjun Patel', branch: 'Chennai Branch', timestamp: '2024-03-14 14:01:47', result: 'Approved', risk: 'High' }
  ];

  return (
    <PageFrame title="Compliance" subtitle="" summaryCards={summaryCards} toolbar={<div className="toolbar-row"><div className="filter-strip scrollable">{['Framework', 'Status', 'Branch', 'Action Type', 'Risk Level', 'Date Range'].map((item) => <Badge key={item} tone="info">{item}</Badge>)}</div><div className="action-strip">{['Run Audit', 'Export Report', 'Refresh'].map((item) => <Button key={item} tone={item === 'Run Audit' ? 'primary' : 'secondary'}>{item}</Button>)}</div></div>}>
      <div className="risk-grid">
        <Card interactive className="span-2">
          <CardHeader title="Regulatory Compliance Frameworks" subtitle="Compliance status across applicable regulatory standards." />
          <DataTable
            rows={complianceFrameworks}
            columns={[
              { key: 'framework', label: 'Framework', sortable: true },
              { key: 'controls', label: 'Controls', sortable: true },
              { key: 'score', label: 'Score', sortable: true, render: (row: any) => <Badge tone={toneForSeverity(row.score >= 90 ? 'Success' : row.score >= 80 ? 'Warning' : 'Critical')}>{row.score}%</Badge> },
              { key: 'findings', label: 'Findings', sortable: true },
              { key: 'lastAudit', label: 'Last Audit', sortable: true },
              { key: 'status', label: 'Status', sortable: true, render: (row: any) => <Badge tone={toneForSeverity(row.status === 'Compliant' ? 'Success' : row.status === 'Partial' ? 'Warning' : 'Info')}>{row.status}</Badge> }
            ]}
            pageSize={6}
          />
        </Card>
        <Card interactive>
          <CardHeader title="Compliance Score Trend" />
          <LineChart data={branchRiskTrend} />
        </Card>
        <Card interactive className="span-2">
          <CardHeader title="Audit Log" subtitle="Immutable, tamper-resistant activity log." />
          <DataTable
            rows={auditLogs}
            columns={[
              { key: 'risk', label: 'Risk', sortable: true, render: (row: any) => <Badge tone={toneForSeverity(row.risk)}>{row.risk}</Badge> },
              { key: 'id', label: 'Log ID', sortable: true },
              { key: 'action', label: 'Action', sortable: true },
              { key: 'user', label: 'User', sortable: true },
              { key: 'branch', label: 'Branch', sortable: true },
              { key: 'timestamp', label: 'Timestamp', sortable: true },
              { key: 'result', label: 'Result', sortable: true, render: (row: any) => <Badge tone={toneForSeverity(row.result === 'Success' || row.result === 'Approved' ? 'Success' : 'Critical')}>{row.result}</Badge> }
            ]}
            pageSize={5}
          />
        </Card>
        <Card interactive>
          <CardHeader title="Compliance by Framework" />
          <DonutChart data={[{ label: 'Compliant', value: 3 }, { label: 'Partial', value: 2 }, { label: 'In Progress', value: 1 }]} />
        </Card>
        <Card interactive>
          <CardHeader title="Policy Enforcement Timeline" />
          <Timeline events={[
            { title: 'RBI Framework audit completed', subtitle: 'Score: 92%', time: '27d ago', tone: 'success' },
            { title: 'PCI DSS gap identified', subtitle: '3 findings open', time: '13d ago', tone: 'warning' },
            { title: 'DPDP assessment started', subtitle: 'In progress', time: '4d ago', tone: 'info' },
            { title: 'ISO 27001 surveillance audit', subtitle: 'Scheduled', time: '12d', tone: 'info' }
          ]} />
        </Card>
        <Card interactive>
          <CardHeader title="Findings by Category" />
          <BarChart data={[{ label: 'Access Control', value: 4 }, { label: 'Encryption', value: 3 }, { label: 'Logging', value: 2 }, { label: 'Network', value: 3 }, { label: 'Data Protection', value: 2 }]} />
        </Card>
      </div>
    </PageFrame>
  );
}

function LoginPage({ onLogin }: { onLogin: (role: string) => void }) {
  const [selectedRole, setSelectedRole] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const credentials: Record<string, { username: string; password: string; label: string; description: string }> = {
    'Super Admin': { username: 'superadmin', password: 'admin@123', label: 'Super Admin', description: 'Complete system ownership — full access to all modules.' },
    'Security Administrator': { username: 'secadmin', password: 'sec@123', label: 'Security Administrator', description: 'Manages security configuration, policies, and devices.' },
    'SOC Analyst': { username: 'analyst', password: 'soc@123', label: 'SOC Analyst', description: 'Investigates alerts and creates incidents.' },
    'SOC Manager': { username: 'socmgr', password: 'mgr@123', label: 'SOC Manager', description: 'Manages SOC operations, assigns team, full alert access.' },
    'Compliance Officer': { username: 'compliance', password: 'comp@123', label: 'Compliance Officer', description: 'Audits compliance, views reports and audit logs.' },
    'Risk Officer': { username: 'riskofficer', password: 'risk@123', label: 'Risk Officer', description: 'Views risk dashboards, analytics, and reports.' },
    'Identity Administrator': { username: 'idadmin', password: 'id@123', label: 'Identity Administrator', description: 'Manages user identities, groups, and authentication.' },
    'Privileged User': { username: 'privuser', password: 'priv@123', label: 'Privileged User', description: 'Bank administrator with elevated access and session recording.' },
    'Employee': { username: 'employee', password: 'emp@123', label: 'Bank Employee', description: 'Regular monitored employee — views own profile, alerts, devices.' },
    'Executive': { username: 'executive', password: 'exec@123', label: 'Executive', description: 'Views executive dashboards, risk reports, and analytics.' }
  };

  const handleLogin = () => {
    if (!selectedRole) { setError('Please select a role'); return; }
    const cred = credentials[selectedRole];
    if (username === cred.username && password === cred.password) {
      onLogin(selectedRole);
    } else {
      setError('Invalid credentials. Check the credentials table below.');
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-brand">
          <img src={logoImg} alt="Logo" style={{ width: '40px', height: '40px', objectFit: 'contain', borderRadius: '50%' }} />
          <div>
            <h1><span style={{ color: '#4ade80', display: 'inline' }}>tRex</span> <span style={{ color: '#94a3b8', display: 'inline' }}>Sec</span></h1>
            <p>Predict. Detect. Respond.</p>
          </div>
        </div>
        <Card className="login-card">
          <CardHeader title="Sign In" subtitle="Select your role and enter credentials to access the platform." />
          <div className="login-form">
            <div className="login-roles">
              {Object.entries(credentials).map(([role, cred]) => (
                <button key={role} className={selectedRole === role ? 'role-chip role-chip-active' : 'role-chip'} onClick={() => { setSelectedRole(role); setUsername(cred.username); setPassword(cred.password); setError(''); }}>
                  {cred.label}
                </button>
              ))}
            </div>
            {selectedRole && <p className="role-description">{credentials[selectedRole].description}</p>}
            <Input value={username} onChange={(v) => { setUsername(v); setError(''); }} placeholder="Username" />
            <Input value={password} onChange={(v) => { setPassword(v); setError(''); }} placeholder="Password" />
            {error && <Badge tone="critical">{error}</Badge>}
            <Button tone="primary" onClick={handleLogin}>Sign In</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

function StatusPage({ code, title, message }: { code: string; title: string; message: string }) {
  return (
    <div className="status-page">
      <Card className="status-card">
        <div className="status-code">{code}</div>
        <h1>{title}</h1>
        <p>{message}</p>
        <Button tone="primary" onClick={() => window.location.assign('/dashboard')}>Return to Dashboard</Button>
      </Card>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="info-row">
      <span>{label}</span>
      <strong>{value || '—'}</strong>
    </div>
  );
}

export default App;

