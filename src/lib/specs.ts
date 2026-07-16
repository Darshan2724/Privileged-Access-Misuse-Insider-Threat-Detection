import projectPrd from '../../01_Project_PRD.json';
import rolesPrd from '../../02_Roles_PRD.json';
import designSystem from '../../03_Design_System.json';
import informationArchitecture from '../../04_Information_Architecture.json';
import dashboardBlueprint from '../../05.01_Dashboard_UI_Blueprint.json';
import liveMonitoring from '../../05.02_Live_Monitoring.json';
import alerts from '../../05.03_Alerts.json';
import incidents from '../../05.04_Incident_Center.json';
import behavior from '../../05.05_Behavior_Analytics.json';
import risk from '../../05.06_Risk_Engine.json';
import privilegedAccess from '../../05.07_Privileged_Access.json';
import devices from '../../05.08_Device_Monitoring.json';
import branch from '../../05.09_Branch_Dashboard.json';
import reports from '../../05.10_Reports.json';
import settings from '../../05.11_Settings.json';

export const specs = {
  projectPrd,
  rolesPrd,
  designSystem,
  informationArchitecture,
  dashboardBlueprint,
  liveMonitoring,
  alerts,
  incidents,
  behavior,
  risk,
  privilegedAccess,
  devices,
  branch,
  reports,
  settings
};

export const sidebarNavigation = informationArchitecture.navigation.sidebar;
export const topbarNavigation = informationArchitecture.top_navigation;
export const globalFilters = informationArchitecture.global_filters;
export const quickActions = informationArchitecture.quick_actions;
export const userProfileMenu = informationArchitecture.user_profile_menu;
