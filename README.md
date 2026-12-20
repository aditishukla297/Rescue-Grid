# RescueGrid

RescueGrid is a hackathon prototype for coordinating emergency response across administration, ambulance crews, and hospital staff.

## Live demo

**[Open RescueGrid](https://rescuegrid.nirikshak.site)**

## Features

- Administration portal with an incident queue and hospital route comparison.
- Ambulance portal with destination, arrival, and patient handover steps.
- Hospital portal with incoming requests and readiness controls.
- Road routes and estimated drive times from OSRM using OpenStreetMap data.
- English, Hindi, and Kannada language options for key interface controls.

## Live GPS tracker (ESP32)

1. Start the backend: `cd backend`, `pip install -r requirements.txt`, then `uvicorn server:app --host 0.0.0.0 --port 8000`
2. In the ESP32 sketch set `SERVER_URL` to `http://<laptop-ip>:8000/api/device/event` (laptop and ESP32 on the same WiFi).
3. Start the frontend (`cd frontend`, `npm install`, `npm run dev`) and open a portal. A green car marker, trail and status chip appear once the GPS has a fix.

When `VITE_ENABLE_DEVICE_TRACKING=true` is set before building, the frontend reads `/api/device/latest` every 2 seconds through the Vite proxy. By default, the proxy connects to `http://127.0.0.1:8000`. Set `DEVICE_API_PROXY_TARGET` in the Vite process environment if the backend runs elsewhere. This allows the HTTPS frontend to read from a backend on the same server. If hosting static files directly, configure your web server to proxy `/api/device/latest` to FastAPI. A separate HTTPS API can also be configured with `VITE_DEVICE_API_URL` in `frontend/.env.local` before building.

The device must be able to reach the backend's POST endpoint. Keep the device endpoint on a trusted network or add authentication before exposing it publicly. Device data is stored in memory and is lost when the backend restarts.

## Deploy on the existing server

From the repository root, run `git pull --ff-only origin main`, then `npm run build` and `pm2 restart rescuegrid`. The root build command installs the frontend dependencies and builds the app. Start the FastAPI backend separately on port 8000 for live tracking.

## Run locally (frontend folder)

```sh
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite.

To create and preview a production build

```sh
cd frontend
npm run build
npm run preview
```

## Demo access

Choose a portal on the landing page. The login screen fills in the demo credentials for the selected role.

| Role | Email | Password |
| --- | --- | --- |
| Administration | admin@rescuegrid.demo | demo123 |
| Ambulance rider | rider@rescuegrid.demo | demo123 |
| Hospital staff | hospital@rescuegrid.demo | demo123 |

## Prototype scope

Incidents, hospital capacity, and vehicle locations are sample data. Sign-in and workflow state are local to the browser. The optional ESP32 tracker is disabled by default for the Bareilly demonstration. Enable it explicitly before building to show device data. Shared dispatch is not connected. Route estimates use road network data without live traffic.

## Maps

Maps use OpenStreetMap tiles by default with attribution. Set `VITE_OSM_TILE_URL` and `VITE_OSM_ATTRIBUTION` to use another compatible tile provider.

To use CARTO Positron, configure `VITE_CARTO_API_KEY` in `.env.local` and follow CARTO's terms. CARTO basemaps are for stationary views here and must not be used for real-time vehicle navigation. Public tile and routing services have usage limits.

## Folder structure

```
frontend/   React + Vite app (src, public, package.json)
backend/    FastAPI server (server.py, requirements.txt)
```

## Bareilly demonstration

The public demonstration starts at the public Bareilly Junction railway station reference point. Change `demoLocation` in `frontend/src/lib/location.js` for a local recording.

Hospital coordinates are stored locally and distances are straight-line estimates. The administrator can select a hospital. The ambulance and hospital views share an illustrative 20-second trip in the current browser session. The displayed line is schematic, with no road ETA. Map tiles require internet access. The emergency button raises an in-session alert.
