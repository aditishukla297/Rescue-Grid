
from datetime import datetime, timezone
from typing import Optional

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="RescueGrid Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

latest_location = None
recent_events = []

class DeviceEvent(BaseModel):
    device_id: str = "RESCUEGRID-CAR-01"
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    gps_valid: bool = False
    event: str = "LOCATION_UPDATE"
    satellites: int = 0
    distance_cm: Optional[float] = None

@app.get("/")
def home():
    return {"message": "RescueGrid Backend Running"}

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/api/device/event")
def receive_event(data: DeviceEvent):
    global latest_location, recent_events

    item = data.model_dump()
    item["updated_at"] = datetime.now(timezone.utc).isoformat()

    if not item["gps_valid"]:
        item["latitude"] = None
        item["longitude"] = None

    latest_location = item
    recent_events.insert(0, item)
    recent_events = recent_events[:30]

    return {"success": True, "received": item}

@app.get("/api/device/latest")
def get_latest():
    return latest_location

@app.get("/api/device/events")
def get_events():
    return {"events": recent_events}
