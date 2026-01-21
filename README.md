# Contract Management Platform

A full-stack Contract Management Platform built with Next.js and MongoDB that enables organizations to create reusable contract templates (blueprints), generate contracts from those templates, and manage contracts through a complete lifecycle workflow.

## 🚀 Live Demo

- The application is deployed and accessible at the provided URL.
- URL : https://contractify-1245.vercel.app/

## 📋 Features

### Blueprint Management
- Create reusable contract templates with configurable fields
- Supported field types:
  - **Text** - Free-form text input
  - **Date** - Date picker input
  - **Signature** - Signature capture with preview
  - **Checkbox** - Boolean checkbox input
- Each field stores: type, label, position (x/y), and required flag
- Full CRUD operations (Create, Read, Update, Delete)
- Protection: Cannot modify/delete blueprints that have existing contracts

### Contract Creation
- Select from existing blueprints
- Automatically inherits all fields from selected blueprint
- Enter values for contract fields during creation
- Pre-fill support via URL query parameters

### Contract Lifecycle Management

```
┌─────────┐     ┌──────────┐     ┌──────┐     ┌────────┐     ┌────────┐
│ Created │ ──► │ Approved │ ──► │ Sent │ ──► │ Signed │ ──► │ Locked │
└────┬────┘     └────┬─────┘     └───┬──┘     └────────┘     └────────┘
     │               │               │
     │               │               │
     ▼               ▼               ▼
┌─────────┐     ┌─────────┐     ┌─────────┐
│ Revoked │     │ Revoked │     │ Revoked │
└─────────┘     └─────────┘     └─────────┘
```

**Rules:**
- Lifecycle transitions enforced on backend
- Invalid transitions rejected with meaningful errors
- **Locked** contracts are completely immutable
- **Revoked** contracts cannot transition forward
- Frontend reflects current status and available actions

### Dashboard & Listing
- Stats overview: Total Contracts, Blueprints, Pending, Signed
- Contract table with:
  - Contract name
  - Blueprint name
  - Current status (with color-coded badges)
  - Created date
  - Action buttons for valid state transitions
- Filter by category: All, Pending, Active, Signed, Revoked
- Status history timeline for each contract

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (Next.js)                       │
│  ┌─────────┐  ┌────────────┐  ┌──────────┐  ┌────────────┐  │
│  │Dashboard│  │ Blueprints │  │Contracts │  │  Contract  │  │
│  │  Page   │  │   Pages    │  │   New    │  │   Detail   │  │
│  └────┬────┘  └─────┬──────┘  └────┬─────┘  └─────┬──────┘  │
└───────┼─────────────┼──────────────┼──────────────┼─────────┘
        │             │              │              │
        ▼             ▼              ▼              ▼
┌─────────────────────────────────────────────────────────────┐
│                   API Routes (Next.js)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ /api/blueprints │ │ /api/contracts │ │ /api/contracts/   │  │
│  │    CRUD       │  │     CRUD      │  │   [id]/transition │  │
│  └───────┬───────┘  └───────┬───────┘  └────────┬──────────┘  │
└──────────┼──────────────────┼───────────────────┼────────────┘
           │                  │                   │
           ▼                  ▼                   ▼
┌─────────────────────────────────────────────────────────────┐
│                      MongoDB Database                        │
│         ┌────────────────┐    ┌────────────────┐            │
│         │   blueprints   │    │   contracts    │            │
│         └────────────────┘    └────────────────┘            │
└─────────────────────────────────────────────────────────────┘
```

## 📊 Database Schema

### Blueprint Collection
```javascript
{
  id: String (UUID),           // Unique identifier
  name: String,                // Blueprint name
  description: String,         // Optional description
  fields: [{
    id: String (UUID),         // Field identifier
    type: String,              // 'text' | 'date' | 'signature' | 'checkbox'
    label: String,             // Field display label
    position: {                // Field position
      x: Number,
      y: Number
    },
    required: Boolean          // Is field required?
  }],
  createdAt: DateTime,
  updatedAt: DateTime
}
```

### Contract Collection
```javascript
{
  id: String (UUID),           // Unique identifier
  name: String,                // Contract name
  blueprintId: String,         // Reference to blueprint
  blueprintName: String,       // Denormalized blueprint name
  status: String,              // 'created' | 'approved' | 'sent' | 'signed' | 'locked' | 'revoked'
  fields: [{
    id: String,                // Field identifier (from blueprint)
    type: String,              // Field type
    label: String,             // Field label
    position: Object,          // Field position
    required: Boolean,         // Is required?
    value: Any                 // Field value (type depends on field type)
  }],
  statusHistory: [{
    status: String,            // New status
    previousStatus: String,    // Previous status
    timestamp: DateTime,       // When transition occurred
    note: String               // Optional note
  }],
  createdAt: DateTime,
  updatedAt: DateTime
}
```

## 🔌 API Design Summary

### Blueprint Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/blueprints` | List all blueprints |
| POST | `/api/blueprints` | Create a new blueprint |
| GET | `/api/blueprints/[id]` | Get a single blueprint |
| PUT | `/api/blueprints/[id]` | Update a blueprint |
| DELETE | `/api/blueprints/[id]` | Delete a blueprint |

### Contract Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/contracts` | List contracts (supports filters) |
| POST | `/api/contracts` | Create contract from blueprint |
| GET | `/api/contracts/[id]` | Get a single contract |
| PUT | `/api/contracts/[id]` | Update contract field values |
| DELETE | `/api/contracts/[id]` | Delete contract (only if 'created') |
| POST | `/api/contracts/[id]/transition` | Change contract status |

### Stats Endpoint

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stats` | Get dashboard statistics |

### Query Parameters

**GET /api/contracts:**
- `?status=created` - Filter by exact status
- `?category=pending` - Filter by category (pending, active, signed, revoked)
- `?blueprintId=xxx` - Filter by blueprint

### Error Responses

All endpoints return consistent error responses:
```json
{
  "error": "Human-readable error message"
}
```

HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `404` - Not Found
- `500` - Internal Server Error

## 🛠️ Tech Stack

- **Frontend:** Next.js 14, React 18, Tailwind CSS, shadcn/ui
- **Backend:** Next.js API Routes
- **Database:** MongoDB
- **UI Components:** Radix UI primitives via shadcn/ui
- **Icons:** Lucide React
- **Notifications:** Sonner (toast notifications)
- **State Management:** React useState/useEffect hooks

## 📦 Setup Instructions

### Prerequisites
- Node.js 18+ 
- MongoDB (local or cloud instance)
- Yarn package manager

### Installation

1. **Clone the repository:**
```bash
git clone https://github.com/ParagGhatage/Contractify.git
cd app
```

2. **Install dependencies:**
```bash
yarn install
```

3. **Configure environment variables:**

Create or edit `.env` file:
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=contract_management
```

4. **Start the development server:**
```bash
yarn dev
```

5. **Access the application:**
- Frontend: http://localhost:3000
- API: http://localhost:3000/api

### Production Build

```bash
yarn build
yarn start
```

## 📁 Project Structure

```
/app
├── app/
│   ├── api/
│   │   ├── blueprints/
│   │   │   ├── route.js          # GET (list), POST (create)
│   │   │   └── [id]/
│   │   │       └── route.js      # GET, PUT, DELETE
│   │   ├── contracts/
│   │   │   ├── route.js          # GET (list), POST (create)
│   │   │   └── [id]/
│   │   │       ├── route.js      # GET, PUT, DELETE
│   │   │       └── transition/
│   │   │           └── route.js  # POST (status change)
│   │   └── stats/
│   │       └── route.js          # GET (dashboard stats)
│   ├── blueprints/
│   │   ├── page.js               # Blueprint listing
│   │   ├── new/
│   │   │   └── page.js           # Create blueprint
│   │   └── [id]/
│   │       └── edit/
│   │           └── page.js       # Edit blueprint
│   ├── contracts/
│   │   ├── new/
│   │   │   └── page.js           # Create contract
│   │   └── [id]/
│   │       └── page.js           # Contract detail/edit
│   ├── page.js                   # Dashboard
│   ├── layout.js                 # Root layout
│   └── globals.css               # Global styles
├── components/
│   └── ui/                       # shadcn/ui components
├── lib/
│   ├── db.js                     # MongoDB connection
│   ├── lifecycle.js              # Contract state machine
│   └── utils.js                  # Utility functions
├── .env                          # Environment variables
├── package.json
└── README.md
```

## ⚖️ Assumptions & Trade-offs

### Assumptions
1. **No Authentication:** As specified, authentication is not implemented. In production, add auth middleware.
2. **Single User:** The system assumes single-user usage; no user ownership of contracts.
3. **Simple Signatures:** Signatures are text-based; real e-signature would need integration.
4. **MongoDB:** Chose NoSQL for flexibility with dynamic field structures.

### Trade-offs
1. **Denormalized Blueprint Name:** Stored in contracts for faster queries, but requires sync if blueprint renamed.
2. **Client-side Filtering:** Simple approach; for large datasets, implement server-side pagination.
3. **No File Attachments:** Focused on core requirements; attachments would need file storage.
4. **Status History Growth:** Stored inline; for heavy usage, consider separate collection.

## 🧪 Testing

### Backend Tests (34 tests passed)
- Blueprint CRUD operations
- Contract CRUD operations  
- Lifecycle transition validation
- Error handling and edge cases

### Frontend Tests (All UI flows verified)
- Dashboard functionality
- Blueprint creation/editing
- Contract creation workflow
- Lifecycle state transitions
- Form validations

## 🔒 Lifecycle Transition Rules

| From | To | Allowed |
|------|----|---------|
| created | approved | ✅ |
| created | revoked | ✅ |
| approved | sent | ✅ |
| approved | revoked | ✅ |
| sent | signed | ✅ |
| sent | revoked | ✅ |
| signed | locked | ✅ |
| locked | * | ❌ (terminal) |
| revoked | * | ❌ (terminal) |

## 📄 License

MIT License
