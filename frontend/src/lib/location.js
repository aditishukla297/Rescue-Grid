export const bareillyCenter = { lat: 28.36667, lng: 79.43056 };
// Public reference point: Bareilly Junction railway station.
// https://en.wikipedia.org/wiki/Bareilly_Junction_railway_station
export const demoLocation = { lat: 28.3369682, lng: 79.410857 };
// Fixed mapped coordinates for the Bareilly demonstration.
// Hora: https://mapcarta.com/N7018564206
// Clara Swain Mission: https://covistan.com/center/609542/Clara-Swain-Hospital-J-V
// Ganga Charan: https://dredge-india.com/files/vidal-hosp-list.pdf
// Gangasheel: https://mapcarta.com/W1257838198
export const bareillyHospitals = [
  { name: 'Hora Hospital', lat: 28.33827, lng: 79.40735 },
  { name: 'Clara Swain Mission Hospital', lat: 28.3498, lng: 79.4158 },
  { name: 'Shri Ganga Charan Hospital', lat: 28.350883, lng: 79.424151 },
  { name: 'Gangasheel Hospital', lat: 28.38113, lng: 79.43088 },
];

export function distanceKm(a, b) {
  const rad = n => n * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
