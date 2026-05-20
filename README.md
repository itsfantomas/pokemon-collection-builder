# Pokémon Collection Builder

A full-stack web application that allows users to create, browse, save, download, and upload custom Pokémon collections with validation rules.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Node.js + NestJS (REST API) |
| **Frontend** | React 18 + TypeScript + Vite |
| **Database** | MongoDB 7 (via Mongoose) |
| **Data Source** | [PokeAPI v2](https://pokeapi.co/docs/v2) |
| **Containerization** | Docker + Docker Compose |

## Architectural Optimization

The default PokeAPI integration was redesigned to solve external service instability and aggressive rate limiting (`socket hang up`):

* **Local Backup (Seeding)**: A sync button in the app header triggers the backend to download all 1350 Pokémon in gentle batches of 50 with artificial delays, completely eliminating the risk of being blocked by PokeAPI.
* **Autonomous Mode**: Once synchronization is complete, the application switches entirely to MongoDB. On subsequent container restarts, the backend instantly reads from the database, making **zero requests** to the external internet.
* **Data Persistence (Docker Volumes)**: MongoDB uses a persistent volume (`mongo-data`), so the downloaded catalog and all created collections survive container restarts and rebuilds.

## Quick Start

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/) installed

### Run with Docker (Recommended)

```bash
# Clone the repository
git clone <repo-url>
cd pokemon-collection-builder

# Start all services
docker-compose up --build
```

The application will be available at:
- **Frontend**: http://localhost:8080
- **Backend API**: http://localhost:3001/api
- **MongoDB**: localhost:27017

### Run Locally (Development)

```bash
# 1. Start MongoDB (via Docker or locally)
docker run -d -p 27017:27017 --name pokemon-db mongo:7

# 2. Start the backend
cd backend
cp ../.env.example .env
npm install
npm run start:dev

# 3. Start the frontend (in another terminal)
cd frontend
npm install
npm run dev
```

- Frontend dev server: http://localhost:5173
- Backend: http://localhost:3001/api

## Features

- **Browse Pokémon**: Paginated catalog with search, fetched from PokeAPI
- **Create Collections**: Select Pokémon from the catalog with real-time validation
- **Validation Rules**:
  - Minimum 3 Pokémon of different species
  - Total weight must not exceed 1300 hectograms
- **Save & View**: Saved collections are displayed on the main page
- **Download**: Export any collection as a JSON file
- **Upload**: Import a previously exported JSON file to recreate a collection
- **Dual-Mode Architecture & Sync**: Background gentle export of the entire PokeAPI catalog (1350 Pokémon) into local MongoDB in batches of 50 with delays, enabling the application to operate fully autonomously without external network requests

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/pokemon?offset=0&limit=20&search=` | Paginated Pokémon catalog |
| `POST` | `/api/pokemon/sync` | Start background import of the catalog from PokeAPI to MongoDB |
| `GET` | `/api/pokemon/sync/status` | Get current sync progress and status |
| `GET` | `/api/lists` | All saved collections (summary) |
| `GET` | `/api/lists/:id` | Single collection (full details) |
| `POST` | `/api/lists` | Create a new collection |
| `DELETE` | `/api/lists/:id` | Delete a collection |

## Project Structure

```
├── docker-compose.yml
├── backend/          # NestJS REST API
│   ├── src/
│   │   ├── pokemon/  # PokeAPI integration + caching
│   │   ├── lists/    # Collection CRUD + validation
│   │   └── common/   # Shared filters, interceptors
│   └── Dockerfile
├── frontend/         # React + TypeScript SPA
│   ├── src/
│   │   ├── pages/    # HomePage, CreateListPage, ViewListPage
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── api/
│   │   └── utils/
│   ├── nginx.conf
│   └── Dockerfile
└── README.md
```

## Validation

Validation runs on **both** frontend (real-time feedback) and backend (authoritative):

1. **Species Rule**: At least 3 Pokémon of different species must be selected. Species is determined by the PokeAPI `species.name` field (e.g., Mega Charizard X and Charizard count as the same species).
2. **Weight Rule**: The total weight of all selected Pokémon must not exceed 1300 hectograms.

The backend performs anti-tamper validation by cross-checking submitted data against PokeAPI before saving.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | Backend server port |
| `MONGODB_URI` | `mongodb://localhost:27017/pokemon_collections` | MongoDB connection string |
| `POKEAPI_BASE_URL` | `https://pokeapi.co/api/v2` | PokeAPI base URL |

## License

MIT
