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

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

To create and preview a production build

```sh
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

Incidents, hospital capacity, and vehicle locations are sample data. Sign-in and workflow state are local to the browser. Live GPS, hardware integration, and shared dispatch are not connected. Route estimates use road network data without live traffic.

## Maps

Maps use OpenStreetMap tiles by default with attribution. Set `VITE_OSM_TILE_URL` and `VITE_OSM_ATTRIBUTION` to use another compatible tile provider.

To use CARTO Positron, configure `VITE_CARTO_API_KEY` in `.env.local` and follow CARTO's terms. CARTO basemaps are for stationary views here and must not be used for real-time vehicle navigation. Public tile and routing services have usage limits.
