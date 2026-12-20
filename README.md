# RescueGrid

Emergency response and hospital coordination for road crashes.

**[Live demo](https://rescuegrid.nirikshak.site)** · **[Demo video](https://drive.google.com/file/d/1CU1swLhGXEu6l4UGs3RKaWE9Se1kNkhs/view?usp=sharing)** · **[Pitch deck](https://drive.google.com/file/d/1xcruP2unzPB4ZF0bdhCFIHzbfNbms7EN/view?usp=sharing)** · [Idea submission](docs/RescueGrid_Idea_Submission.pdf)

## Hardware prototype illustration

![RescueGrid hardware prototype illustration](docs/hardware-illustration.png)

*AI-enhanced illustration. [Original build photo](docs/hardware-prototype.jpeg).*

## 1. Theme and problem

**Theme** Emergency Care that Saves Crash Victims.

After a road crash, dispatchers need the incident location, crews need a destination and hospitals need advance information. Separate calls and unclear handovers can complicate coordination. The prototype explores this workflow for road users in Bareilly, Uttar Pradesh.

India recorded 480,583 road accidents and 172,890 deaths in 2023, according to the Ministry of Road Transport and Highways. These national figures describe the scale of the problem. [Road Accidents in India 2023](https://morth.gov.in/sites/default/files/Road-Accident-in-India-2023-Publications.pdf)

## 2. Solution overview

RescueGrid brings incident mapping, nearby hospital comparison, dispatch and hospital preparation into three role-based views. Administrators select a destination, ambulance crews advance the simulated trip and hospital staff review the incoming request. The workflow is demonstrated in one browser session.

## 3. How it works

```mermaid
flowchart LR
  GPS[GPS and ultrasonic sensor] --> ESP[ESP32]
  ESP -->|Wi-Fi event| API[FastAPI device API]
  API -->|Latest event polling| UI[React dashboard]
  DEMO[Bareilly sample incident] --> RANK[Hospital distance comparison]
  RANK --> UI
  UI --> ROLES[Admin, ambulance and hospital views]
```

The frontend uses React, Vite and Leaflet with OpenStreetMap tiles. It calculates straight-line distances from the incident to stored hospital reference points. The optional device API accepts GPS and sensor events and keeps the latest 30 in memory. Device tracking can display the latest position on the map. The sample incident drives the hospital comparison. Dispatch and handover state are local to the browser.

See the [hardware photo and connection guide](docs/hardware.md), [reference firmware](firmware/rescuegrid_reference/rescuegrid_reference.ino) and [sample event](data/sample-device-event.json). The reference sketch is untested on the physical build.

## 4. Setup and run

Use Node.js 20.19+ or 22.12+ and npm. From the repository root

```sh
npm --prefix frontend ci
npm run dev
```

Open the URL printed by Vite. Choose a portal and use its prefilled demo credentials.

| Role | Email | Password |
| --- | --- | --- |
| Administration | admin@rescuegrid.demo | demo123 |
| Ambulance rider | rider@rescuegrid.demo | demo123 |
| Hospital staff | hospital@rescuegrid.demo | demo123 |

For a production build and local preview, run `npm run build` and `npm run preview`. Map tiles require internet access.

### Optional device API

With Python 3.10+, open a second terminal at the repository root

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements.txt
cd backend
uvicorn server:app --host 127.0.0.1 --port 8000
```

Set `VITE_ENABLE_DEVICE_TRACKING=true` in `frontend/.env.local` before starting or building Vite to display device updates. The Vite dev and preview servers proxy `/api/device/latest` to port 8000 by default. Set `DEVICE_API_PROXY_TARGET` to change the target. A static host needs a proxy or a reachable HTTPS API configured with `VITE_DEVICE_API_URL`.

To test with a **synthetic** event, open a third terminal at the repository root

```sh
curl -X POST http://127.0.0.1:8000/api/device/event \
  -H 'Content-Type: application/json' \
  -d @data/sample-device-event.json
curl http://127.0.0.1:8000/api/device/latest
```

For a physical device on a trusted LAN, bind the API to the appropriate LAN interface and set the firmware endpoint to `http://<server-LAN-IP>:8000/api/device/event`. The prototype API has no authentication. Keep it off the public internet. Events disappear on restart.

## 5. Data and components

The Bareilly reference points are in [location.js](frontend/src/lib/location.js). The sample event uses the Bareilly Junction reference point. Hospital coordinates are reference points and require verification before real deployment.

The following is an illustrative parts budget in INR. Listed prices are examples and may differ from actual receipts. The subtotal covers only the priced items.

| Component | Quantity | Example price |
| --- | --- | --- |
| ESP32 development board | 1 | [₹819](https://robu.in/product-category/smartelex-wifi-and-bluetooth-module/) |
| L298N dual H-bridge motor driver | 1 | — |
| NEO-6M GPS module with ceramic antenna | 1 | [₹279](https://robu.in/product-category/gps-module/) |
| HC-SR04 ultrasonic sensor | 1 | [₹88.11](https://robu.in/product-category/generic-ultrasonic-sensors/) |
| 3-pin buzzer module | 1 | — |
| 2-slot 18650 battery holder | 1 | — |
| BO DC gear motors | 4 | — |
| 65 mm rubber robot wheels | 4 | — |
| 4WD acrylic robot car chassis | 1 | — |
| Dupont jumper wires | 1 set | [₹279 breadboard and jumper kit](https://robu.in/product-category/breadboard-and-zero-pcb/) |
| **Priced items subtotal** | | **₹1,465.11** |

Prices for the remaining parts and batteries have not been recorded. See [hardware documentation](docs/hardware.md) for the build photo and connection guidance.

## 6. Results and limits

The distance formula was checked against the stored Bareilly Junction reference point on 20 December 2026.

| Hospital | Straight-line distance |
| --- | --- |
| Hora Hospital | 0.37 km |
| Clara Swain Mission Hospital | 1.51 km |
| Shri Ganga Charan Hospital | 2.02 km |
| Gangasheel Hospital | 5.29 km |

A local API check accepted the synthetic event and returned it as the latest event. An earlier device log showed HTTP 200 responses with zero satellites and null coordinates, which confirms an endpoint response for that run. GPS reception depends on conditions such as sky visibility.

The simulated trip takes 20 seconds for demonstration. Distance estimates do not account for roads, traffic or hospital capacity. No reduction in real response time has been measured. A supervised pilot could measure dispatch decision time and handover completeness.

Run the API checks from the repository root after installing the Python dependencies

```sh
python -m unittest discover -s tests -v
```

## 7. Demo and pitch

- [Demo video](https://drive.google.com/file/d/1CU1swLhGXEu6l4UGs3RKaWE9Se1kNkhs/view?usp=sharing)
- [Pitch deck](https://drive.google.com/file/d/1xcruP2unzPB4ZF0bdhCFIHzbfNbms7EN/view?usp=sharing)
- [Idea submission PDF](docs/RescueGrid_Idea_Submission.pdf)
- [Presentation guide](docs/pitch-guide.md)
- [Live demo](https://rescuegrid.nirikshak.site)

## 8. Team

Team Astrava

| Member | Contribution |
| --- | --- |
| Prince Yadav | Hardware development and integration |
| Aditi Shukla | Software development, research and development |

## Repository layout

```text
frontend/  React and Vite interface
backend/   FastAPI device endpoint
firmware/  Reference ESP32 sensor sketch
data/      Synthetic device event
docs/      Hardware guide, build photo and idea submission
tests/     Local API checks
```
