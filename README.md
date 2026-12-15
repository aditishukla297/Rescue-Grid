# RescueGrid

Editorial landing page and three role-specific emergency-response portal previews built with React, Vite, Motion, Leaflet, and Lucide.

## Run locally

```sh
npm install
npm run dev
```

The operational portals currently use clearly marked static demo records. They do not receive live GPS or incident updates. The ambulance preview labels its coordinates as sample data.

## Map tiles

By default, maps use OpenStreetMap's standard raster tiles with visible OSM attribution. Set `VITE_OSM_TILE_URL` and `VITE_OSM_ATTRIBUTION` to select another OSM-compatible provider and its required credit.

To use CARTO Positron tiles, request a key, accept CARTO's basemap terms, and set `VITE_CARTO_API_KEY` in `.env.local`. CARTO requires prominent CARTO and OpenStreetMap credit. Its current basemap offer is capped at 5 million monthly tile requests for non-commercial use and 1 million for commercial use under the free tiers. CARTO's terms prohibit using its basemaps for real-time turn-by-turn vehicle navigation or displaying the map on a moving vehicle. Keep CARTO in a stationary operations view and use an appropriately licensed provider for any in-vehicle navigation.

The OpenStreetMap Foundation's public tile servers are capacity-limited and require visible attribution. Use them as a low-volume fallback, follow the tile usage policy, and switch to a provider sized for production traffic.
