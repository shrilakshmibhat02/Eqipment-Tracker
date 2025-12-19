# Equipment Tracker (Take-Home)

A simple single-page web application to **view**, **add**, **edit**, and **delete** equipment items.

Each equipment item includes:
- Name (text)
- Type (Machine, Vessel, Tank, Mixer)
- Status (Active, Inactive, Under Maintenance)
- Last Cleaned Date (date)

## Tech
- Frontend: React (Create React App)
- Backend: Node.js + Express REST API
- Storage: JSON file (`server/data/equipment.json`)

## How to run locally

### 1) Start the backend

```bash
cd server
npm install
npm run start
```

The API runs at `http://localhost:5000`.

### 2) Start the frontend

Open another terminal:

```bash
cd client
npm install
npm start
```

The React app runs at `http://localhost:3000` and proxies API requests to the backend.

## API endpoints
- `GET    /api/equipment` – list all equipment
- `POST   /api/equipment` – add new equipment
- `PUT    /api/equipment/:id` – update equipment
- `DELETE /api/equipment/:id` – delete equipment

## Notes / assumptions
- This project uses a simple JSON file as storage to keep setup lightweight.
- Validation is implemented on both the client (required fields) and server (allowed values and date format).

## If I had more time
- Add search/filter and sorting.
- Add pagination for large lists.
- Switch JSON storage to a database (e.g., SQLite/Postgres) and add migrations.
- Add unit tests.
