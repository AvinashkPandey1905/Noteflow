# 📝 NoteFlow

> A modern, production-ready Notion-like SaaS application built with the MERN stack.

NoteFlow is a collaborative workspace platform that enables users to create, edit, and organize notes and documents with a rich block-based editor, real-time collaboration, nested pages, and a premium dark/light mode UI.

## ✨ Features

### Core
- 🔐 **JWT Authentication** — Secure login/signup with access + refresh token rotation
- 🏢 **Multi-tenant Workspaces** — Isolated workspaces with member management
- 📄 **Document CRUD** — Create, edit, delete, and archive documents
- 💾 **Real-time Auto-Save** — Debounced auto-save with status indicator
- 📂 **Nested Pages** — Parent-child document hierarchy with tree navigation
- 🎨 **Block-Based Editor** — Rich text editing powered by BlockNote (TipTap/ProseMirror)
- 🔍 **Full-text Search** — Search across all documents with ⌘K shortcut
- 🖼️ **File Uploads** — Image uploads via Multer (local) or Cloudinary
- 🌗 **Light/Dark Mode** — System-aware theme with smooth transitions

### Advanced
- 👥 **Real-time Collaboration** — Socket.io powered multi-user editing & presence
- 🛡️ **Role-based Access** — Viewer/Editor/Admin permissions per workspace
- 🔗 **Shareable Links** — Public/private document sharing via unique links
- 📜 **Version History** — Auto-versioning with restore capability
- 💬 **Block Comments** — Comment threads on individual content blocks
- ⚙️ **Workspace Settings** — Name, icon, and member management
- 🗑️ **Trash & Recovery** — Soft-delete with restore or permanent delete

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, Tailwind CSS v4, Redux Toolkit |
| **Editor** | BlockNote (TipTap/ProseMirror) |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB with Mongoose |
| **Auth** | JWT + bcrypt, HttpOnly cookies |
| **Real-time** | Socket.io |
| **File Upload** | Multer (local) / Cloudinary |
| **Security** | Helmet, CORS, Rate Limiting, Mongo Sanitize |

## 📁 Project Structure

```
NoteFlow/
├── client/                 # React Frontend (Vite)
│   └── src/
│       ├── components/     # Reusable UI components
│       │   ├── common/     # SearchModal, etc.
│       │   ├── editor/     # BlockNote editor wrapper
│       │   └── layout/     # Sidebar, AppLayout
│       ├── features/       # Redux slices
│       │   ├── auth/       # Authentication
│       │   ├── documents/  # Document management
│       │   ├── ui/         # Theme, modals, sidebar
│       │   └── workspace/  # Workspace management
│       ├── hooks/          # useAutoSave, useSocket
│       ├── pages/          # Route pages
│       ├── services/       # API + service layer
│       └── store/          # Redux store config
├── server/                 # Express Backend
│   └── src/
│       ├── config/         # Database config
│       ├── controllers/    # Route handlers
│       ├── middleware/      # Auth, errors, rate limiting
│       ├── models/         # Mongoose schemas
│       ├── routes/         # API routes
│       ├── socket/         # Socket.io handlers
│       └── utils/          # Token helpers
└── .env                    # Environment variables
```

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18+
- **MongoDB** (local or Atlas)
- **npm** v9+

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd NoteFlow

# Install all dependencies (root + workspaces)
npm install
cd client && npm install && cd ..
cd server && npm install && cd ..

# Set up environment variables
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secrets
```

### Development

```bash
# Start both frontend and backend concurrently
npm run dev

# Or start individually:
npm run dev:server   # Backend on http://localhost:5000
npm run dev:client   # Frontend on http://localhost:5173
```

### Production Build

```bash
cd client && npm run build
```

## 🔑 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |

### Documents
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/documents` | List workspace documents |
| POST | `/api/documents` | Create document |
| GET | `/api/documents/:id` | Get document |
| PUT | `/api/documents/:id` | Update document |
| DELETE | `/api/documents/:id` | Archive/delete document |
| PUT | `/api/documents/:id/restore` | Restore from trash |
| PUT | `/api/documents/:id/move` | Move (reparent) |
| POST | `/api/documents/:id/duplicate` | Duplicate document |
| POST | `/api/documents/:id/share` | Generate share link |

### Workspaces
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/workspaces` | List user workspaces |
| PUT | `/api/workspaces/:id` | Update workspace |
| POST | `/api/workspaces/:id/members` | Add member |
| DELETE | `/api/workspaces/:id/members/:userId` | Remove member |

### Comments & Versions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/comments/document/:id` | Get comments |
| POST | `/api/comments/document/:id` | Add comment |
| GET | `/api/versions/document/:id` | Get version history |
| POST | `/api/versions/:id/restore` | Restore version |

## 🎨 Design System

NoteFlow uses a comprehensive CSS custom property-based design system with:
- **60+ design tokens** for colors, shadows, radii, and transitions
- **Light/Dark themes** with smooth CSS transitions
- **Notion-inspired** color palette and typography (Inter font)
- **Micro-animations** (fadeIn, slideIn, scale) for premium feel
- **Custom scrollbars** and selection styles

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘ + K` | Open search |
| `ESC` | Close modals |
| `/` | Slash command (in editor) |

## 📄 License

MIT
