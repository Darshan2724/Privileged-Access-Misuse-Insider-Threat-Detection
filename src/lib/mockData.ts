export type BranchRecord = {
  id: string;
  name: string;
  code: string;
  city: string;
  state: string;
  manager: string;
  riskScore: number;
  status: 'Normal' | 'Suspicious' | 'High' | 'Critical';
  employeesOnline: number;
  connectedDevices: number;
  openIncidents: number;
  privilegedSessions: number;
  threatCount: number;
  activeAlerts: number;
  lastUpdated: string;
  marker: { lat: number; lng: number };
};

export type UserRecord = {
  id: string;
  name: string;
  department: string;
  branch: string;
  role: string;
  riskScore: number;
  lastActivity: string;
  status: 'Normal' | 'Watch' | 'High Risk' | 'Blocked';
  sessions: number;
  devices: number;
};

export type AlertRecord = {
  id: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Informational';
  type: string;
  user: string;
  device: string;
  branch: string;
  createdTime: string;
  status: 'New' | 'Acknowledged' | 'Assigned' | 'Investigating' | 'Resolved' | 'Closed' | 'False Positive';
  assignedTo: string;
  description: string;
  score: number;
};

export type IncidentRecord = {
  id: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  title: string;
  branch: string;
  owner: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  created: string;
  status: 'Open' | 'Assigned' | 'Investigating' | 'Contained' | 'Resolved' | 'Closed' | 'Escalated';
  category: string;
  user: string;
  device: string;
  summary: string;
};

export type DeviceRecord = {
  id: string;
  hostname: string;
  assignedUser: string;
  branch: string;
  operatingSystem: string;
  health: 'Healthy' | 'Warning' | 'Critical' | 'Offline';
  trustScore: number;
  risk: number;
  status: 'Online' | 'Attention' | 'Compromised' | 'Offline';
  cpu: number;
  ram: number;
  threatCount: number;
  lastEvent: string;
};

export type SessionRecord = {
  id: string;
  administrator: string;
  targetServer: string;
  startTime: string;
  duration: string;
  approval: 'Approved' | 'Pending' | 'Denied';
  risk: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Active' | 'Monitoring' | 'Terminating' | 'Completed';
  branch: string;
};

export type ReportRecord = {
  id: string;
  reportName: string;
  category: string;
  generatedBy: string;
  generatedOn: string;
  status: 'Ready' | 'Scheduled' | 'Running' | 'Failed';
  format: 'PDF' | 'Excel' | 'CSV' | 'JSON';
};

export type PrivilegedAccountRecord = {
  id: string;
  administrator: string;
  role: string;
  branch: string;
  privilegeLevel: string;
  currentStatus: 'Active' | 'Review' | 'Expired' | 'Locked';
  risk: 'Low' | 'Medium' | 'High' | 'Critical';
  lastLogin: string;
};

const branchSeed: BranchRecord[] = [
  {
    id: 'pune-main-branch',
    name: 'Pune Main Branch',
    code: 'BOM-PUN-001',
    city: 'Pune',
    state: 'Maharashtra',
    manager: 'S. Kulkarni',
    riskScore: 82,
    status: 'Critical',
    employeesOnline: 214,
    connectedDevices: 173,
    openIncidents: 6,
    privilegedSessions: 8,
    threatCount: 11,
    activeAlerts: 14,
    lastUpdated: '2m ago',
    marker: { lat: 18.5204, lng: 73.8567 }
  },
  {
    id: 'mumbai-fort-branch',
    name: 'Mumbai Fort Branch',
    code: 'BOM-MUM-014',
    city: 'Mumbai',
    state: 'Maharashtra',
    manager: 'A. Patil',
    riskScore: 67,
    status: 'High',
    employeesOnline: 188,
    connectedDevices: 154,
    openIncidents: 4,
    privilegedSessions: 6,
    threatCount: 9,
    activeAlerts: 10,
    lastUpdated: '4m ago',
    marker: { lat: 19.0760, lng: 72.8777 }
  },
  {
    id: 'delhi-connaught',
    name: 'Delhi Connaught Branch',
    code: 'BOM-DEL-008',
    city: 'New Delhi',
    state: 'Delhi',
    manager: 'R. Sharma',
    riskScore: 48,
    status: 'Suspicious',
    employeesOnline: 169,
    connectedDevices: 141,
    openIncidents: 3,
    privilegedSessions: 5,
    threatCount: 6,
    activeAlerts: 8,
    lastUpdated: '3m ago',
    marker: { lat: 28.6139, lng: 77.2090 }
  },
  {
    id: 'kolkata-chowringhee',
    name: 'Kolkata Chowringhee Branch',
    code: 'BOM-KOL-019',
    city: 'Kolkata',
    state: 'West Bengal',
    manager: 'M. Banerjee',
    riskScore: 36,
    status: 'Suspicious',
    employeesOnline: 157,
    connectedDevices: 129,
    openIncidents: 2,
    privilegedSessions: 3,
    threatCount: 4,
    activeAlerts: 6,
    lastUpdated: '1m ago',
    marker: { lat: 22.5726, lng: 88.3639 }
  },
  {
    id: 'bengaluru-ml-road',
    name: 'Bengaluru M.G. Road Branch',
    code: 'BOM-BLR-006',
    city: 'Bengaluru',
    state: 'Karnataka',
    manager: 'N. Rao',
    riskScore: 24,
    status: 'Normal',
    employeesOnline: 132,
    connectedDevices: 118,
    openIncidents: 1,
    privilegedSessions: 2,
    threatCount: 2,
    activeAlerts: 3,
    lastUpdated: '6m ago',
    marker: { lat: 12.9716, lng: 77.5946 }
  },
  {
    id: 'nagpur-sitabuldi',
    name: 'Nagpur Sitabuldi Branch',
    code: 'BOM-NAG-002',
    city: 'Nagpur',
    state: 'Maharashtra',
    manager: 'P. Deshmukh',
    riskScore: 31,
    status: 'Normal',
    employeesOnline: 121,
    connectedDevices: 106,
    openIncidents: 1,
    privilegedSessions: 2,
    threatCount: 3,
    activeAlerts: 4,
    lastUpdated: '5m ago',
    marker: { lat: 21.1458, lng: 79.0882 }
  },
  {
    id: 'hyderabad-begumpet',
    name: 'Hyderabad Begumpet Branch',
    code: 'BOM-HYD-011',
    city: 'Hyderabad',
    state: 'Telangana',
    manager: 'V. Iyer',
    riskScore: 59,
    status: 'High',
    employeesOnline: 146,
    connectedDevices: 133,
    openIncidents: 2,
    privilegedSessions: 4,
    threatCount: 5,
    activeAlerts: 7,
    lastUpdated: '2m ago',
    marker: { lat: 17.3850, lng: 78.4867 }
  },
  {
    id: 'ahmedabad-navrangpura',
    name: 'Ahmedabad Navrangpura Branch',
    code: 'BOM-AHM-004',
    city: 'Ahmedabad',
    state: 'Gujarat',
    manager: 'D. Joshi',
    riskScore: 27,
    status: 'Normal',
    employeesOnline: 115,
    connectedDevices: 102,
    openIncidents: 0,
    privilegedSessions: 2,
    threatCount: 1,
    activeAlerts: 2,
    lastUpdated: '7m ago',
    marker: { lat: 23.0225, lng: 72.5714 }
  }
];

const departments = ['Retail Banking', 'Corporate Banking', 'Operations', 'IT', 'Risk', 'Compliance', 'Treasury'];
const roles = ['Branch Manager', 'Analyst', 'Administrator', 'Officer', 'Engineer', 'Auditor'];
const statuses = ['Normal', 'Watch', 'High Risk', 'Blocked'] as const;
const branches = branchSeed.map((branch) => branch.name);

export const branchData = branchSeed;

export const highRiskUsers: UserRecord[] = Array.from({ length: 12 }, (_, index) => {
  const branch = branchSeed[index % branchSeed.length];
  return {
    id: `user-${index + 1}`,
    name: ['A. Sharma', 'N. Patil', 'R. Khan', 'M. Rao', 'S. Iyer', 'D. Kulkarni', 'P. Das', 'V. Menon'][index % 8],
    department: departments[index % departments.length],
    branch: branch.name,
    role: roles[index % roles.length],
    riskScore: 92 - index * 4,
    lastActivity: `${index + 1}m ago`,
    status: statuses[index % statuses.length],
    sessions: 1 + (index % 4),
    devices: 1 + (index % 3)
  };
});

export const alertsData: AlertRecord[] = Array.from({ length: 18 }, (_, index) => {
  const branch = branchSeed[index % branchSeed.length];
  const severityOrder: AlertRecord['severity'][] = ['Critical', 'High', 'Medium', 'Low', 'Informational'];
  const statusOrder: AlertRecord['status'][] = ['New', 'Acknowledged', 'Assigned', 'Investigating', 'Resolved', 'Closed', 'False Positive'];
  const types = ['Failed Login', 'Privilege Escalation', 'Sensitive File Access', 'Database Export', 'USB Connected', 'Impossible Travel', 'Multiple Failed MFA', 'Unauthorized Device'];
  const users = ['A. Sharma', 'N. Patil', 'R. Khan', 'M. Rao', 'S. Iyer', 'D. Kulkarni'];
  const devices = ['WIN-042', 'MAC-019', 'NB-115', 'SRV-08', 'LAP-22'];
  return {
    id: `AL-${1000 + index}`,
    severity: severityOrder[index % severityOrder.length],
    type: types[index % types.length],
    user: users[index % users.length],
    device: devices[index % devices.length],
    branch: branch.name,
    createdTime: `${index + 1}m ago`,
    status: statusOrder[index % statusOrder.length],
    assignedTo: ['Priya S', 'Rahul M', 'Unassigned', 'Anita K'][index % 4],
    description: 'Detected anomalous security event requiring triage.',
    score: 100 - index * 3
  };
});

export const incidentData: IncidentRecord[] = Array.from({ length: 12 }, (_, index) => {
  const branch = branchSeed[(index + 1) % branchSeed.length];
  const statusOrder: IncidentRecord['status'][] = ['Open', 'Assigned', 'Investigating', 'Contained', 'Resolved', 'Closed'];
  const priorityOrder: IncidentRecord['priority'][] = ['Critical', 'High', 'Medium', 'Low'];
  const severityOrder: IncidentRecord['severity'][] = ['Critical', 'High', 'Medium', 'Low'];
  const categories = ['Credential Compromise', 'Insider Threat', 'Privilege Misuse', 'Unauthorized Access', 'Sensitive Data Access', 'USB Activity', 'Policy Violation'];
  const users = ['A. Sharma', 'N. Patil', 'R. Khan', 'M. Rao', 'S. Iyer'];
  const devices = ['WIN-042', 'MAC-019', 'SRV-08', 'NB-115'];
  return {
    id: `INC-${200 + index}`,
    priority: priorityOrder[index % priorityOrder.length],
    title: `${categories[index % categories.length]} Case`,
    branch: branch.name,
    owner: ['Priya S', 'Rahul M', 'Anita K', 'Meera P'][index % 4],
    severity: severityOrder[index % severityOrder.length],
    created: `${index + 2}h ago`,
    status: statusOrder[index % statusOrder.length],
    category: categories[index % categories.length],
    user: users[index % users.length],
    device: devices[index % devices.length],
    summary: 'Investigation workspace retains context, evidence, and timeline in a single slide-over drawer.'
  };
});

export const deviceData: DeviceRecord[] = Array.from({ length: 16 }, (_, index) => {
  const branch = branchSeed[index % branchSeed.length];
  const healthLevels: DeviceRecord['health'][] = ['Healthy', 'Warning', 'Critical', 'Offline'];
  const statusLevels: DeviceRecord['status'][] = ['Online', 'Attention', 'Compromised', 'Offline'];
  const os = ['Windows 11', 'Windows 10', 'macOS 14', 'Ubuntu 22.04', 'RHEL 9'];
  const users = ['A. Sharma', 'N. Patil', 'R. Khan', 'M. Rao', 'S. Iyer'];
  return {
    id: `DEV-${300 + index}`,
    hostname: [`NBLT`, `SRV`, `WS`, `NB`, `ATM`][index % 5] + `-${index + 10}`,
    assignedUser: users[index % users.length],
    branch: branch.name,
    operatingSystem: os[index % os.length],
    health: healthLevels[index % healthLevels.length],
    trustScore: 96 - index * 5,
    risk: 18 + index * 4,
    status: statusLevels[index % statusLevels.length],
    cpu: 20 + index * 2,
    ram: 35 + index * 3,
    threatCount: index % 6,
    lastEvent: `${index + 1}m ago`
  };
});

export const sessionData: SessionRecord[] = Array.from({ length: 10 }, (_, index) => {
  const branch = branchSeed[index % branchSeed.length];
  const approvalLevels: SessionRecord['approval'][] = ['Approved', 'Pending', 'Denied'];
  const riskLevels: SessionRecord['risk'][] = ['Low', 'Medium', 'High', 'Critical'];
  const statuses: SessionRecord['status'][] = ['Active', 'Monitoring', 'Terminating', 'Completed'];
  return {
    id: `SES-${500 + index}`,
    administrator: ['Admin A', 'Admin B', 'Admin C', 'Admin D'][index % 4],
    targetServer: [`SRV-${10 + index}`, `DB-${20 + index}`, `APP-${30 + index}`][index % 3],
    startTime: `${index + 1}h ago`,
    duration: `${20 + index * 7}m`,
    approval: approvalLevels[index % approvalLevels.length],
    risk: riskLevels[index % riskLevels.length],
    status: statuses[index % statuses.length],
    branch: branch.name
  };
});

export const privilegedAccounts: PrivilegedAccountRecord[] = Array.from({ length: 10 }, (_, index) => {
  const branch = branchSeed[index % branchSeed.length];
  const currentStatuses: PrivilegedAccountRecord['currentStatus'][] = ['Active', 'Review', 'Expired', 'Locked'];
  const risks: PrivilegedAccountRecord['risk'][] = ['Low', 'Medium', 'High', 'Critical'];
  return {
    id: `PAM-${700 + index}`,
    administrator: ['Admin A', 'Admin B', 'Admin C', 'Admin D', 'Admin E'][index % 5],
    role: ['Database Admin', 'System Admin', 'Security Admin', 'Network Admin'][index % 4],
    branch: branch.name,
    privilegeLevel: ['Tier 1', 'Tier 2', 'Tier 3'][index % 3],
    currentStatus: currentStatuses[index % currentStatuses.length],
    risk: risks[index % risks.length],
    lastLogin: `${index + 2}h ago`
  };
});

export const reportData: ReportRecord[] = Array.from({ length: 8 }, (_, index) => ({
  id: `RPT-${900 + index}`,
  reportName: ['Executive Security Snapshot', 'Branch Risk Summary', 'Incident Closure Report', 'Alert Trends', 'Device Health Summary'][index % 5],
  category: ['Executive Dashboard Report', 'Branch Security Report', 'Incident Report', 'Alert Summary', 'Device Health Report'][index % 5],
  generatedBy: ['Priya S', 'Rahul M', 'Anita K'][index % 3],
  generatedOn: `${index + 1}d ago`,
  status: ['Ready', 'Scheduled', 'Running', 'Failed'][index % 4] as ReportRecord['status'],
  format: ['PDF', 'Excel', 'CSV', 'JSON'][index % 4] as ReportRecord['format']
}));

export const liveEvents = [
  'User Login',
  'Failed Login',
  'Privilege Escalation',
  'Sensitive File Access',
  'USB Connected',
  'Password Reset',
  'Policy Change',
  'Device Connected',
  'Application Started',
  'VPN Login',
  'Database Export',
  'Account Locked'
];

export const liveFeed = Array.from({ length: 24 }, (_, index) => {
  const branch = branchSeed[index % branchSeed.length];
  const severityOrder: AlertRecord['severity'][] = ['Critical', 'High', 'Medium', 'Low', 'Informational'];
  return {
    id: `EV-${index + 1}`,
    time: `${index + 1}m ago`,
    severity: severityOrder[index % severityOrder.length],
    event: liveEvents[index % liveEvents.length],
    user: ['A. Sharma', 'N. Patil', 'R. Khan', 'M. Rao', 'S. Iyer'][index % 5],
    branch: branch.name,
    device: ['WIN-042', 'MAC-019', 'NB-115', 'SRV-08'][index % 4],
    status: ['Observed', 'Pending', 'Alerted', 'Blocked'][index % 4]
  };
});

export const loginStats = [
  { label: 'Successful', value: 482 },
  { label: 'Failed', value: 23 },
  { label: 'Blocked', value: 7 },
  { label: 'MFA', value: 311 },
  { label: 'Password Reset', value: 18 }
];

export const deviceHealth = [
  { label: 'Healthy', value: 62 },
  { label: 'Warning', value: 18 },
  { label: 'Critical', value: 10 },
  { label: 'Offline', value: 10 }
];

export const riskTrend = [42, 45, 48, 44, 50, 53, 55, 58, 61, 59, 63, 66];
export const threatTrend = [12, 13, 11, 15, 16, 19, 18, 21, 24, 22, 26, 29];
export const activityTrend = [23, 28, 25, 31, 30, 34, 37, 39, 41, 42, 45, 47];
export const branchRiskTrend = [58, 56, 61, 63, 64, 67, 70, 72, 74, 71, 76, 79];

export const branchComparison = branchData.map((branch, index) => ({
  label: branch.name.split(' ')[0],
  value: 20 + index * 8 + (branch.riskScore % 7)
}));

export const riskDistribution = [
  { label: 'Critical', value: 19 },
  { label: 'High', value: 31 },
  { label: 'Medium', value: 28 },
  { label: 'Low', value: 22 }
];

export const departmentRisk = [
  { label: 'IT', value: 82 },
  { label: 'Operations', value: 68 },
  { label: 'Retail', value: 54 },
  { label: 'Risk', value: 47 },
  { label: 'Compliance', value: 39 },
  { label: 'Treasury', value: 76 }
];

export const behaviorHeatmapData = [
  { row: 'Users', cells: [10, 16, 20, 18, 11, 8, 14] },
  { row: 'Departments', cells: [6, 11, 17, 14, 20, 15, 9] },
  { row: 'Branches', cells: [18, 12, 8, 15, 19, 22, 10] },
  { row: 'Privileged', cells: [20, 18, 16, 14, 12, 10, 8] }
];

export const incidentGraphNodes = [
  { label: 'Incident', x: 50, y: 50 },
  { label: 'User', x: 18, y: 22 },
  { label: 'Device', x: 82, y: 24 },
  { label: 'Branch', x: 16, y: 78 },
  { label: 'Session', x: 50, y: 80 },
  { label: 'Alert', x: 82, y: 78 },
  { label: 'Policy', x: 50, y: 16 },
  { label: 'Administrator', x: 50, y: 94 }
];

export const incidentGraphLinks: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [0, 6],
  [0, 7]
];

export const branchActivity = [
  'Employee Login',
  'Employee Logout',
  'USB Connected',
  'Database Access',
  'Privilege Request',
  'VPN Login',
  'Password Reset',
  'Sensitive File Access',
  'Policy Violation',
  'Device Connected'
];
