# BharatRojgar — Administrative Control Console (React + Tailwind CSS)

Professional, secure, and modern **Administrative Web Console** for managing government recruitment notifications, candidate feedback, and alert subscribers on the **BharatRojgar Job Portal**.

---

## 1. Tech Stack & Architecture

- **Frontend Framework:** React 18 + TypeScript
- **Bundler & Dev Server:** Vite 6 (Runs at `http://localhost:5173`)
- **Styling:** Tailwind CSS + PostCSS + Custom Google Font (Plus Jakarta Sans)
- **Routing & Navigation:** React Router DOM v6
- **Iconography:** Lucide React
- **Authentication & Security:** JWT Bearer Token stored in `localStorage`, automatic 401 interception, protected route guards.

---

## 2. Directory Structure

```
admin-panel/
├── src/
│   ├── components/         # Reusable UI widgets
│   │   ├── StatCard.tsx          (Animated KPI metric card)
│   │   ├── JobFormModal.tsx      (Recruitment publication / edit dialog)
│   │   └── DeleteConfirmModal.tsx(Deletion confirmation dialog)
│   ├── context/            # React AuthContext & session management
│   │   └── AuthContext.tsx
│   ├── layouts/            # Page layouts & navigation chrome
│   │   ├── AdminLayout.tsx       (Master responsive layout)
│   │   ├── Sidebar.tsx           (Persistent navigation & profile)
│   │   └── Header.tsx            (Top greeting, search & status indicator)
│   ├── pages/              # Admin pages
│   │   ├── LoginPage.tsx         (Sign-in with quick-fill demo buttons)
│   │   ├── DashboardPage.tsx     (Metrics, vacancy charts & recent items)
│   │   ├── JobsPage.tsx          (Search, filter & CRUD table for jobs)
│   │   ├── InquiriesPage.tsx     (Candidate messages & resolution)
│   │   ├── SubscribersPage.tsx   (Daily email alert subscribers list)
│   │   └── UsersPage.tsx         (Admin team profiles & roles)
│   ├── routes/             # Authentication guards
│   │   └── ProtectedRoute.tsx    (Redirects unauthenticated users to /login)
│   ├── services/           # Backend API integration client
│   │   ├── api.ts                (Centralized fetch client with Bearer auth)
│   │   ├── auth.service.ts       (/admin/login, /admin/logout, /admin/me)
│   │   ├── dashboard.service.ts  (/admin/dashboard)
│   │   ├── job.service.ts        (/admin/jobs CRUD)
│   │   ├── contact.service.ts    (/admin/contact & resolve)
│   │   └── subscription.service.ts (/admin/subscriptions)
│   ├── types/              # TypeScript interfaces
│   │   └── index.ts
│   ├── App.tsx             # Root router & route tree
│   ├── main.tsx            # React DOM mounting
│   └── index.css           # Tailwind CSS directives
├── index.html              # HTML5 entry with Plus Jakarta Sans typography
├── vite.config.ts          # Vite configuration on port 5173
├── tailwind.config.js      # Custom theme colors
└── package.json
```

---

## 3. Demo Admin Credentials

You can test the admin panel immediately with these pre-configured credentials (or use the one-click **Quick Fill** buttons on the Login page):

| Role | Email Address | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Super Administrator** | `admin@bharatrojgar.in` | `Admin@12345` | Full access (Create, Edit, Delete, Resolve, View Users) |
| **Editorial Lead** | `editor@bharatrojgar.in` | `Editor@12345` | Publishing & Content Management |

---

## 4. How to Run

### Development Mode (with Live Reload)
```bash
# Inside admin-panel/ directory:
cd admin-panel
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

### Run from Main Project Root
```bash
# In the root next_govt_portal directory:
npm run dev:admin
```

### Production Build & Preview
```bash
cd admin-panel
npm run build
npm run preview
```

---

## 5. Key Management Modules

1. **Dashboard (`/dashboard`):** Real-time aggregation of active recruitments, national vacancy counts, pending candidate inquiries, and alert subscribers.
2. **Recruitment Management (`/jobs`):** Search, multi-facet filtering (Department, Status), publishing new notifications, editing existing specifications, deleting entries, and instant previewing on the public portal (`:3000`).
3. **Candidate Inquiries (`/inquiries`):** Filter between All / Pending / Resolved candidate feedback with one-click "Mark as Resolved" action.
4. **Alert Subscribers (`/subscribers`):** View registered aspirants, their targeted states, and qualification filters.
5. **Admin Team (`/users`):** View administrative team accounts, 2FA status, and role assignments.
6. **Swagger Documentation Link:** One-click shortcut in the sidebar directly opening the interactive Swagger UI (`http://localhost:5000/docs`).
