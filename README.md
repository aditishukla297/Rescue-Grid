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

Frontend reads `http://<current-host>:8000/api/device/latest` every 2 seconds. To point it elsewhere set `VITE_DEVICE_API_URL` in `.env.local`. Note: a site served over HTTPS (like the hosted demo) cannot call a plain `http://` backend, so run it locally or put the backend behind HTTPS.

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

Incidents, hospital capacity, and vehicle locations are sample data. Sign-in and workflow state are local to the browser. The ESP32 car tracker (GPS + ultrasonic) shows up live on every portal map when the backend is running. Shared dispatch is not connected. Route estimates use road network data without live traffic.

## Maps

Maps use OpenStreetMap tiles by default with attribution. Set `VITE_OSM_TILE_URL` and `VITE_OSM_ATTRIBUTION` to use another compatible tile provider.

To use CARTO Positron, configure `VITE_CARTO_API_KEY` in `.env.local` and follow CARTO's terms. CARTO basemaps are for stationary views here and must not be used for real-time vehicle navigation. Public tile and routing services have usage limits.

## Folder structure

```
frontend/   React + Vite app (src, public, package.json)
backend/    FastAPI server (server.py, requirements.txt)
```
