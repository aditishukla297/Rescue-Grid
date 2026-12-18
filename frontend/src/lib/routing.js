const ROUTER = 'https://router.project-osrm.org';
const cache = new Map();
let queue = Promise.resolve();
let lastStartedAt = 0;

async function requestOSRM(path) {
  const task = queue.then(async () => {
    const wait = Math.max(0, 1050 - (Date.now() - lastStartedAt));
    if (wait) await new Promise(resolve => setTimeout(resolve, wait));
    lastStartedAt = Date.now();
    const response = await fetch(`${ROUTER}${path}`, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`Routing service returned ${response.status}`);
    const data = await response.json();
    if (data.code !== 'Ok') throw new Error(data.code || 'Route unavailable');
    return data;
  });
  queue = task.catch(() => {});
  return task;
}

export function getHospitalRoutes(incident, hospitals) {
  if (cache.has(incident.id)) return cache.get(incident.id);
  const request = (async () => {
    const points = [[incident.lng, incident.lat], ...hospitals.map(hospital => [hospital.lng, hospital.lat])];
    const coordinates = points.map(([longitude, latitude]) => `${longitude},${latitude}`).join(';');
    const destinationIndexes = hospitals.map((_, index) => index + 1).join(';');
    const matrix = await requestOSRM(`/table/v1/driving/${coordinates}?sources=0&destinations=${destinationIndexes}&annotations=duration,distance`);
    const options = hospitals.map((hospital, index) => ({
      ...hospital,
      duration: matrix.durations?.[0]?.[index],
      distance: matrix.distances?.[0]?.[index],
    })).filter(option => Number.isFinite(option.duration) && Number.isFinite(option.distance))
      .sort((a, b) => a.duration - b.duration);
    if (!options.length) throw new Error('No hospital routes found');

    const fastest = options[0];
    const route = await requestOSRM(`/route/v1/driving/${incident.lng},${incident.lat};${fastest.lng},${fastest.lat}?overview=full&geometries=geojson&steps=false`);
    const geometry = route.routes?.[0]?.geometry?.coordinates;
    if (!geometry?.length) throw new Error('The fastest route geometry was missing');
    const result = {
      incidentId: incident.id,
      options,
      fastest,
      routeCoordinates: geometry.map(([longitude, latitude]) => [latitude, longitude]),
      source: 'OSRM · OpenStreetMap road data',
      fetchedAt: Date.now(),
    };
    return result;
  })();
  cache.set(incident.id, request);
  request.catch(() => cache.delete(incident.id));
  return request;
}

export function formatDistance(meters) {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;
}

export function formatDuration(seconds) {
  const minutes = Math.max(1, Math.round(seconds / 60));
  return `${minutes} min`;
}
