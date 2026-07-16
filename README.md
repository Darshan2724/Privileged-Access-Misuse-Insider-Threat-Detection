# tRex Sec: Privileged Access Misuse & Insider Threat Detection

**tRex Sec** is a modern, web-based security analytics platform tailored for banking and enterprise environments. It provides predictive analytics, live threat detection, and comprehensive incident response workflows. The platform is designed with a sleek, dark-themed UI to give security teams (SOC Analysts, Security Administrators, and Executives) unparalleled visibility into privileged access misuse and insider threats.

---

## 🌟 Features

- **Role-Based Access Control (RBAC):** 10 distinct roles including Super Admin, SOC Analyst, Compliance Officer, and Bank Employee, each with tailored views and access rights.
- **Live Threat Monitoring:** Real-time dashboards visualizing critical alerts, high-risk users, and privileged sessions across a geographic map.
- **Incident Center:** Complete lifecycle management for security incidents. Create, assign, escalate, and close incidents with full data persistence.
- **Behavior Analytics:** Deep-dive into user activity. Compare users side-by-side to detect anomalies, behavioral drift, and policy violations.
- **Security Alerts Queue:** Unified inbox for system-generated alerts with bulk-action capabilities.
- **Device & Branch Health:** Track endpoint posture and aggregate risk scores at the branch level.
- **Data Persistence:** Uses localized session storage (`window.sessionStorage`) to maintain state across different user sessions without requiring a heavy backend database.

## 📸 Gallery

Here is a look at the tRex Sec platform in action:

![Screenshot 1](Photos/Screenshot%202026-07-17%20032246.png)

![Screenshot 2](Photos/Screenshot%202026-07-17%20032408.png)

![Screenshot 3](Photos/Screenshot%202026-07-17%20032426.png)

![Screenshot 4](Photos/Screenshot%202026-07-17%20032441.png)

![Screenshot 5](Photos/Screenshot%202026-07-17%20032456.png)

![Screenshot 6](Photos/Screenshot%202026-07-17%20032513.png)

## 🛠 Tech Stack

### Current Prototype Stack
*Used for rapid iteration and demonstrating UI/UX without backend dependencies.*
- **Frontend Framework:** React 18
- **Build Tool:** Vite
- **Routing:** React Router v6
- **Styling:** Custom CSS (Dark Theme, Glassmorphism)
- **Icons:** Lucide React
- **Maps:** React Leaflet
- **Data Management:** Context API & Session Storage (`window.sessionStorage`)

### Production-Grade Stack (Target Architecture)
*The intended technology stack for the fully scaled, live production environment.*
- **Frontend Framework:** Next.js 15 (TypeScript)
- **UI Components:** Tailwind CSS, shadcn/ui
- **Data Visualization:** Recharts, TanStack Table, React Flow (Graphs), React Simple Maps
- **State & Data Fetching:** Zustand, TanStack Query
- **Backend:** FastAPI (Python) with REST API & WebSockets
- **Database:** PostgreSQL (Primary) + Redis (Cache)
- **Security:** JWT Authentication, Role-Based Access Control (RBAC), bcrypt
- **Deployment:** Vercel (Frontend), Docker (Backend)

## 🚀 Getting Started

### Prerequisites

You need [Node.js](https://nodejs.org/) (v16 or higher) installed on your machine.

### Installation

1. Clone this repository:
   ```bash
   git clone https://github.com/Darshan2724/Privileged-Access-Misuse-Insider-Threat-Detection.git
   cd Privileged-Access-Misuse-Insider-Threat-Detection
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173/` (or the port specified in your terminal).

### Demo Credentials

You can log in to the platform using any of the built-in roles. Some examples include:
- **Super Admin:** `superadmin` / `admin@123`
- **SOC Analyst:** `analyst` / `soc@123`
- **Bank Employee:** `employee` / `emp@123`

*(A full list of roles and credentials can be provided or deduced from `src/App.tsx`)*

## 📦 Deployment (Production)

The app is entirely frontend-driven and uses mock data with session storage. It can be hosted for free on platforms like **Vercel**, **Netlify**, or **GitHub Pages**.

To create a production build manually:
```bash
npm run build
```
The compiled assets will be generated in the `dist` folder, ready to be served by any static web server.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome. Feel free to check the issues page if you want to contribute.

## 📄 License

This project is licensed under the MIT License.
