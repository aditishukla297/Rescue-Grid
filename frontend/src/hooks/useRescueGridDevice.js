import { useEffect, useRef, useState } from "react";

// The Vite proxy serves the backend through the page origin by default.
const API_BASE = (import.meta.env.VITE_DEVICE_API_URL || "").replace(/\/$/, "");

function hasValidCoordinates(data) {
  return data?.gps_valid === true &&
    typeof data.latitude === "number" && Number.isFinite(data.latitude) && Math.abs(data.latitude) <= 90 &&
    typeof data.longitude === "number" && Number.isFinite(data.longitude) && Math.abs(data.longitude) <= 180;
}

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
          if (hasValidCoordinates(data)) {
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

  const gpsValid = hasValidCoordinates(device);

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
