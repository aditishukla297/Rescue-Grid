import { useEffect, useRef, useState } from "react";

// Backend URL: set VITE_DEVICE_API_URL in .env.local (e.g. http://192.168.1.10:8000).
// Default: same host the page was opened from, port 8000 (works on laptop + phones on same WiFi).
const API_BASE =
  import.meta.env.VITE_DEVICE_API_URL ||
  `http://${typeof window !== "undefined" && window.location.hostname ? window.location.hostname : "127.0.0.1"}:8000`;

const POLL_MS = 2000;
const OFFLINE_AFTER_MS = 8000; // no new packet from ESP32 for this long => offline
const TRAIL_MAX = 60;

export default function useRescueGridDevice(enabled = true) {
  const [device, setDevice] = useState(null);
  const [error, setError] = useState("");
  const [trail, setTrail] = useState([]);
  const [now, setNow] = useState(Date.now());
  const lastStamp = useRef(null);
  const lastChangeAt = useRef(0);

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;

    const fetchDevice = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/device/latest`);
        if (!response.ok) throw new Error("Backend unavailable");
        const data = await response.json();
        if (!active) return;

        setError("");
        setDevice(data);

        // Freshness is judged by "did a new packet arrive", using our own clock,
        // so laptop/browser clock differences never matter.
        if (data && data.updated_at && data.updated_at !== lastStamp.current) {
          lastStamp.current = data.updated_at;
          lastChangeAt.current = Date.now();

          const lat = Number(data.latitude);
          const lng = Number(data.longitude);
          if (data.gps_valid === true && Number.isFinite(lat) && Number.isFinite(lng)) {
            setTrail((prev) => {
              const last = prev[prev.length - 1];
              if (last && last[0] === lat && last[1] === lng) return prev;
              return [...prev, [lat, lng]].slice(-TRAIL_MAX);
            });
          }
        }
      } catch (err) {
        if (active) setError(err.message || "Backend unavailable");
      }
    };

    fetchDevice();
    const poll = setInterval(fetchDevice, POLL_MS);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      active = false;
      clearInterval(poll);
      clearInterval(tick);
    };
  }, [enabled]);

  const hasPacket = !!device;
  const ageMs = hasPacket && lastChangeAt.current ? now - lastChangeAt.current : null;
  const online = hasPacket && ageMs !== null && ageMs < OFFLINE_AFTER_MS && !error;

  const gpsValid =
    device?.gps_valid === true &&
    Number.isFinite(Number(device.latitude)) &&
    Number.isFinite(Number(device.longitude));

  const position = gpsValid ? [Number(device.latitude), Number(device.longitude)] : null;
  const obstacle = online && device?.event === "OBSTACLE_DETECTED";

  return {
    device,
    error,
    gpsValid,
    online,
    position,
    trail,
    obstacle,
    satellites: device?.satellites ?? 0,
    distanceCm: Number.isFinite(Number(device?.distance_cm)) && device?.distance_cm !== null ? Number(device.distance_cm) : null,
    lastSeenSec: ageMs === null ? null : Math.round(ageMs / 1000),
  };
}
