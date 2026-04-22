# 🎬 PreProd — The Indie Film Production Suite

> Your film crew's mission control — unifying shot lists, gear tracking, and production status into one real-time dashboard.

## 🎯 Problem Statement

**Who is the user?** Small indie film crews — directors, cinematographers, assistant directors, gaffers — who need to coordinate during pre-production and on-set.

**What problem are we solving?** Indie film crews rely on a mess of spreadsheets, WhatsApp groups, and Google Drive links to manage their productions. There is no unified, affordable "mission control" for shot lists, gear checklists, and production status.

**Why does this matter?** Disorganized pre-production leads to wasted time on set, missed shots, misplaced equipment, and communication breakdowns. PreProd gives small crews the same organizational power that big studios take for granted.

---

## ✨ Features

### Core Features
- **🎬 Production Dashboard** — Real-time overview of all your productions with status tracking, shot completion rates, and gear statistics
- **📋 Shot List CRUD** — Dynamic table to add, edit, delete, filter, and sort shots with scene numbers, INT/EXT markers, DAY/NIGHT tags, and status cycling
- **🔧 Gear Tracker** — Track equipment inventory with check-out/check-in workflow, battery levels, category filtering, and grid/list views

### Authentication & Security
- **🔐 Email/Password Authentication** — Secure signup and login
- **🔑 Google OAuth** — One-click sign-in with Google
- **🛡️ Protected Routes** — Dashboard and production pages require authentication

### UX Features
- **🔍 Search & Filter** — Debounced search with multi-criteria filtering
- **📊 Real-Time Stats** — Computed statistics using `useMemo`
- **📱 Responsive Design** — Mobile-first, works on phones, tablets, and desktops
- **🌙 Dark Cinematic Theme** — Premium UI with glassmorphic cards and smooth animations
- **⚡ Lazy Loading** — Route-level code splitting with `React.lazy` and `Suspense`

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| React 18 | UI framework |
| Vite | Build tool & dev server |
| React Router v6 | Client-side routing |
| Firebase Auth | Authentication (Email + Google) |
| Cloud Firestore | Real-time database |
| Lucide React | Icon library |
| CSS Modules | Component-scoped styling |

---

## ⚛️ React Concepts Used

| Concept | Where |
|---------|-------|
| Functional Components | All components |
| Props & Composition | UI components, layouts |
| `useState` | Forms, filters, modals, toggles |
| `useEffect` | Firebase listeners, auth state, data subscriptions |
| `useMemo` | Filtered shot/gear lists, computed statistics |
| `useCallback` | Memoized event handlers |
| `useRef` | Scroll positions, click-outside detection, form refs |
| `useContext` | AuthContext, ProductionContext |
| Context API | Global auth and production state |
| `React.lazy` + `Suspense` | Lazy-loaded route pages |
| Controlled Components | All form inputs |
| Conditional Rendering | Auth gates, loading, empty states |
| Lists & Keys | Shot list, gear grid, production cards |
| Lifting State Up | Filter state in parent, rendering in children |
| Custom Hooks | `useFirestore`, `useDebounce` |
| React Router | 7+ routes with nested layouts, protected routes |

---

## 📁 Project Structure

```
src/
├── components/
│   ├── layout/          # Navbar, Sidebar, PageWrapper
│   ├── shared/          # ProtectedRoute
│   └── ui/              # Button, Input, Card, Modal, Badge, Select, Loader, EmptyState
├── context/
│   ├── AuthContext.jsx   # Global authentication state
│   └── ProductionContext.jsx  # Global production state
├── hooks/
│   ├── useFirestore.js   # CRUD + real-time Firestore hook
│   └── useDebounce.js    # Debounced value hook
├── pages/
│   ├── Landing.jsx       # Public landing page
│   ├── Login.jsx         # Login form
│   ├── Signup.jsx        # Registration form
│   ├── Dashboard.jsx     # Production overview
│   ├── ShotList.jsx      # Shot management (CRUD)
│   ├── GearTracker.jsx   # Equipment tracking (CRUD)
│   └── NotFound.jsx      # 404 page
├── services/
│   ├── firebase.js       # Firebase initialization
│   └── firestoreService.js  # Firestore CRUD helpers
├── styles/
│   ├── variables.css     # Design tokens
│   └── global.css        # Global styles & animations
├── utils/
│   └── helpers.js        # Utility functions
├── App.jsx               # Root component with routing
└── main.jsx              # Entry point
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+
- A Firebase project

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/preprod.git
cd preprod
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure Firebase
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Enable **Authentication** → Email/Password and Google
4. Create a **Cloud Firestore** database
5. Copy your config values

Create a `.env` file in the root:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Run the development server
```bash
npm run dev
```

### 5. Open in browser
Visit `http://localhost:5173`

---

## 📄 License

MIT
