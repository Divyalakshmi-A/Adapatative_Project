# Adaptive Learning Path Builder

A full-stack visual builder for creating adaptive learning flows. Instructional designers and educators can drag learning components onto a canvas, connect them with conditional branches, edit properties, save the complete path as JSON, and reload it from the backend.

---

## Project Overview

The **Adaptive Learning Path Builder** is a full-stack assessment project built with **React + TypeScript** on the frontend and **Java Spring Boot** on the backend.

The application allows users to visually create an adaptive learning path by:

- Dragging learning components onto a React Flow canvas
- Connecting nodes with conditional edges
- Editing node and edge properties in a side panel
- Saving the learning path as structured JSON
- Loading the latest saved draft from the H2 database

Each learning path consists of connected nodes representing **Start**, **Assessments**, **Units**, **Groups**, and **End** steps. Conditional branching rules (for example, score-based routing) determine how learners move through the flow.

---

## Features

- Drag and drop learning components from the sidebar palette
- Interactive **React Flow** canvas with zoom controls
- Connect nodes with edges to define flow sequence
- Edit node properties (label, description, difficulty, duration)
- Configure conditional branching on edges (score, passed, operators, thresholds)
- **Save Draft** — persist the canvas as JSON via REST API
- **Load** — retrieve the latest saved learning path
- **Builder / Preview** modes — edit or view-only canvas interaction
- JSON persistence with viewport (zoom and pan) support
- REST API integration with Axios
- H2 file-based database storage
- Content library loaded from backend component catalog

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React | UI framework |
| TypeScript | Type-safe frontend code |
| Vite | Development server and build tool |
| React Flow | Node-based flow canvas |
| Material UI (MUI) | UI components and layout |
| Axios | HTTP client for REST API calls |

### Backend

| Technology | Purpose |
|---|---|
| Java 8 | Backend language |
| Spring Boot 2.7 | Application framework |
| Spring Web | REST API layer |
| Spring Data JPA | Database access |
| H2 Database | Embedded file-based storage |
| Maven | Build and dependency management |

---

## Project Structure

```
adaptive-learning-builder/
│
├── frontend/
│   ├── src/
│   │   ├── api/                  # Axios API clients
│   │   │   ├── apiClient.ts
│   │   │   ├── componentApi.ts
│   │   │   └── learningPathApi.ts
│   │   ├── components/           # React UI components
│   │   │   ├── AppLayout.tsx
│   │   │   ├── Canvas.tsx
│   │   │   ├── ReactFlowCanvas.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Toolbar.tsx
│   │   │   ├── PropertiesPanel.tsx
│   │   │   └── LearningNode.tsx
│   │   ├── models/               # TypeScript interfaces
│   │   ├── pages/
│   │   │   └── BuilderPage.tsx
│   │   ├── utils/                # JSON mapping and demo graph
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── backend/
│   ├── src/main/java/com/adaptivelearning/builder/
│   │   ├── config/               # CORS configuration
│   │   ├── controller/           # REST controllers
│   │   ├── service/              # Business logic
│   │   ├── repository/           # JPA repositories
│   │   ├── entity/               # JPA entities
│   │   ├── dto/                  # Request/response objects
│   │   └── exception/            # Global error handling
│   ├── src/main/resources/
│   │   ├── application.properties
│   │   └── available-content.example.json
│   └── pom.xml
│
└── README.md
```

---

## How the Application Works

1. User drags learning components from the sidebar onto the canvas.
2. User connects components using edges to define the learning flow.
3. User selects a node or edge and edits properties in the right panel.
4. React Flow stores **nodes**, **edges**, and **viewport** state in React.
5. Clicking **Save Draft** converts the canvas into a **Learning Path JSON** document using `toLearningPathDocument()`.
6. The JSON is sent to Spring Boot through the REST API.
   - First save → `POST /api/learning-paths`
   - Subsequent saves → `PUT /api/learning-paths/{id}` (updates the same draft row)
7. Spring Boot validates and stores the JSON in the H2 database.
8. Clicking **Load** calls `GET /api/learning-paths/latest` to fetch the most recently saved draft.
9. The frontend reconstructs the canvas from the stored JSON using `fromLearningPathDocument()`.

---

## REST API Endpoints

### Learning Paths

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/learning-paths` | Creates a new learning path draft |
| `PUT` | `/api/learning-paths/{id}` | Updates an existing learning path draft |
| `GET` | `/api/learning-paths/latest` | Returns the latest saved draft |
| `GET` | `/api/learning-paths/{id}` | Returns a learning path by ID |

**Request body (POST / PUT):**

```json
{
  "name": "SAT Adaptive Path",
  "jsonData": "{ \"name\": \"SAT Adaptive Path\", \"status\": \"draft\", \"nodes\": [], \"edges\": [] }"
}
```

**Response:**

```json
{
  "id": 1,
  "name": "SAT Adaptive Path",
  "jsonData": "..."
}
```

### Components

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/components` | Returns available learning components for the sidebar |

---

## Database

This project uses an **H2 file-based database** for simplicity. The complete learning path is stored as a **JSON document** in a single table instead of multiple relational tables.

### Table: `LEARNING_PATHS`

| Column | Type | Description |
|---|---|---|
| `ID` | BIGINT (PK) | Auto-generated primary key |
| `NAME` | VARCHAR | Learning path display name |
| `JSON_DATA` | CLOB | Full learning path JSON (nodes, edges, canvas, conditions) |

Storing the path as JSON keeps the implementation interview-friendly and makes save/load straightforward, while still using JPA for persistence.

---

## Running the Project

### Prerequisites

- **Node.js** 18+ and npm
- **Java 8** (JDK 1.8)
- **Maven** 3.6+

### Backend

```bash
cd backend
mvn spring-boot:run
```

Backend runs at: **http://localhost:8080**

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

> **Note:** The Vite dev server proxies `/api` requests to `http://localhost:8080`, so the frontend and backend work together without CORS issues during local development.

---

## H2 Database Console

| Setting | Value |
|---|---|
| **URL** | http://localhost:8080/h2-console |
| **Driver Class** | `org.h2.Driver` |
| **JDBC URL** | `jdbc:h2:file:./data/learningdb` |
| **Username** | `sa` |
| **Password** | *(leave blank)* |

**Example query:**

```sql
SELECT * FROM LEARNING_PATHS;
```

---

## Sample Workflow

Create an adaptive SAT-style flow:

```
        Start
          ↓
      Assessment
          ↓
        Group
       ↙     ↘
     Easy   Advanced
       ↘     ↙
       Complete
```

1. Drag **Start**, **Section**, **Group**, and **End** components onto the canvas.
2. Connect nodes with edges.
3. Click an edge and configure conditional branching (for example, score below 50% → Easy path).
4. Click **Save Draft** and verify the record in the H2 console.
5. Modify or delete nodes, then click **Load** to restore the latest saved version.
6. Switch to **Preview** mode to view the flow without editing.

---

## Future Improvements

- Authentication and authorization
- MySQL / PostgreSQL support for production
- User management and multi-tenant drafts
- Version history for learning paths
- Export / import JSON files
- JSON Schema validation on save
- Undo / redo on the canvas
- Toast notifications and improved error UX
- Automated unit and integration tests

---

## Author

**Developed by:** Divyalakshmi A

**Role:** Java Full Stack Developer

---

## License

This project was developed as a technical assessment submission.
