import useRescueGridDevice from './hooks/useRescueGridDevice';
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from './components/ui/button';
import { createRoot } from 'react-dom/client';
import { createPortal } from 'react-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import { formatDistance, formatDuration } from './lib/routing';
import { bareillyCenter, demoLocation, bareillyHospitals, distanceKm } from './lib/location';
import { MapContainer, TileLayer, CircleMarker, Marker, Tooltip, Polyline, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Activity, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Bell, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3, Crosshair, Hospital, LocateFixed, MapPin, Menu, Navigation, Phone, Radio, Route, ShieldCheck, Siren, Truck, Wifi, X } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import './style.css';

const C = { cream:'#EEEAE0', black:'#111210', yellow:'#FFD000', concrete:'#D9D6CB', red:'#C62828' };
const DeviceContext=createContext({position:null,trail:[],online:false});
const TripContext=createContext(null);
const EmergencyContext=createContext({alert:null,raise:()=>{},acknowledge:()=>{}});
const LanguageContext=createContext({lang:'en',setLang:()=>{}});
const languageNames={en:'English',hi:'हिन्दी',kn:'ಕನ್ನಡ'};
const translations={
  hi:{'Network':'नेटवर्क','Operations':'ऑपरेशन','Protocol':'प्रक्रिया','Administration login':'प्रशासन लॉगिन','ADMINISTRATION':'प्रशासन','AMBULANCE RIDER':'एम्बुलेंस चालक','HOSPITAL STAFF':'अस्पताल स्टाफ','Every minute':'हर मिनट','moves':'बढ़ाता है','care':'देखभाल','forward.':'आगे।','A shared workflow for dispatch teams, ambulance crews and emergency departments—from first alert through patient handover.':'डिस्पैच टीम, एम्बुलेंस कर्मियों और आपातकालीन विभागों के लिए एक साझा व्यवस्था—पहली सूचना से मरीज के हैंडओवर तक।','Open operations preview':'ऑपरेशन डेमो खोलें','How the response works':'प्रतिक्रिया कैसे काम करती है','One shared incident':'एक साझा घटना','Confirmed location data':'पुष्ट स्थान जानकारी','Hospital readiness':'अस्पताल की तैयारी','Accountable Handover':'जवाबदेह हैंडओवर','Administration':'प्रशासन','Ambulance rider':'एम्बुलेंस चालक','Hospital staff':'अस्पताल स्टाफ','See the whole response':'पूरी प्रतिक्रिया देखें','Move with clarity':'स्पष्ट दिशा में आगे बढ़ें','Prepare before arrival':'आगमन से पहले तैयारी करें','Exit':'बाहर जाएँ','Active':'सक्रिय','All':'सभी','Critical':'गंभीर','High':'उच्च','Incidents':'घटनाएँ','Incident feed':'डेमो घटना फ़ीड','Preview data':'डेमो डेटा','Operations view':'ऑपरेशन दृश्य','Sample incidents':'डेमो घटनाएँ','Available units':'उपलब्ध इकाइयाँ','Average response':'औसत प्रतिक्रिया','Center all':'सभी को केंद्र में दिखाएँ','Fastest road ETA':'सबसे तेज़ सड़क ETA','Compare hospitals':'अस्पतालों की तुलना करें','Hospital drive times':'अस्पताल तक ड्राइव समय','Nearest first':'सबसे तेज़ पहले','Comparing road distance and drive time…':'सड़क दूरी और समय की तुलना हो रही है…','Dispatch AMB–07 to ':'AMB–07 को यहाँ भेजें: ','At scene':'घटनास्थल पर','Proceed to scene':'घटनास्थल पर जाएँ','Proceed to hospital':'अस्पताल जाएँ','Patient pickup':'मरीज को लें','Confirm patient handover':'मरीज का हैंडओवर पुष्टि करें','Patient handed over':'मरीज सौंप दिया गया','Estimated arrival':'अनुमानित आगमन','Destination':'गंतव्य','Patient onboard · destination selected by the command desk.':'मरीज एम्बुलेंस में है · चुने गए आपातकालीन विभाग तक सबसे तेज़ सड़क मार्ग लें।','Arrived at scene':'घटनास्थल पर पहुँच गए','Patient onboard · continue to hospital':'मरीज एम्बुलेंस में है · अस्पताल जाएँ','Arrived at hospital':'अस्पताल पहुँच गए','Mark trip successful':'यात्रा सफल पूरी करें','Return to standby':'स्टैंडबाय पर लौटें','Trip complete':'यात्रा पूरी','Prepare for ':'तैयार रहें: ','arrival.':'आगमन।','Incoming patients':'आने वाले मरीज','Arriving':'आ रहे हैं','Next 30 minutes':'अगले 30 मिनट','All requests':'सभी अनुरोध','Prepare arrival':'आगमन की तैयारी करें','Arrival prepared':'आगमन के लिए तैयार','Department readiness':'विभाग की तैयारी','Units en route':'रास्ते में इकाइयाँ','Sign in':'लॉगिन करें','Email address':'ईमेल पता','Password':'पासवर्ड','Back to RescueGrid':'RescueGrid पर वापस जाएँ','Welcome back.':'वापसी पर स्वागत है।','Sign in to your RescueGrid workspace.':'अपने RescueGrid कार्यक्षेत्र में लॉगिन करें।','Preview credentials':'डेमो लॉगिन विवरण','Preview access':'डेमो पहुँच','Portal access':'पोर्टल पहुँच','Choose your team portal to explore how a coordinated response moves from first signal to hospital handover.':'समन्वित प्रतिक्रिया को देखने के लिए अपनी टीम का पोर्टल चुनें—पहली सूचना से अस्पताल हैंडओवर तक।','Use the preview credentials shown below to enter this role.':'इस भूमिका में जाने के लिए नीचे दिए डेमो लॉगिन विवरण इस्तेमाल करें।'},
  kn:{'Network':'ನೆಟ್‌ವರ್ಕ್','Operations':'ಕಾರ್ಯಾಚರಣೆ','Protocol':'ವಿಧಾನ','Administration login':'ನಿರ್ವಹಣಾ ಲಾಗಿನ್','ADMINISTRATION':'ನಿರ್ವಹಣೆ','AMBULANCE RIDER':'ಆಂಬ್ಯುಲೆನ್ಸ್ ಚಾಲಕ','HOSPITAL STAFF':'ಆಸ್ಪತ್ರೆ ಸಿಬ್ಬಂದಿ','Every minute':'ಪ್ರತಿ ನಿಮಿಷವೂ','moves':'ಮುನ್ನಡೆಸುತ್ತದೆ','care':'ಆರೈಕೆಯನ್ನು','forward.':'ಮುಂದಕ್ಕೆ.','A shared workflow for dispatch teams, ambulance crews and emergency departments—from first alert through patient handover.':'ಡಿಸ್ಪ್ಯಾಚ್ ತಂಡಗಳು, ಆಂಬ್ಯುಲೆನ್ಸ್ ಸಿಬ್ಬಂದಿ ಮತ್ತು ತುರ್ತು ವಿಭಾಗಗಳಿಗೆ ಒಂದೇ ಕಾರ್ಯಪ್ರವಾಹ—ಮೊದಲ ಎಚ್ಚರಿಕೆಯಿಂದ ರೋಗಿಯ ಹಸ್ತಾಂತರದವರೆಗೆ.','Open operations preview':'ಕಾರ್ಯಾಚರಣೆ ಡೆಮೋ ತೆರೆಯಿರಿ','How the response works':'ಪ್ರತಿಕ್ರಿಯೆ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ','One shared incident':'ಒಂದೇ ಹಂಚಿಕೆಯ ಘಟನೆ','Confirmed location data':'ದೃಢೀಕೃತ ಸ್ಥಳ ಮಾಹಿತಿ','Hospital readiness':'ಆಸ್ಪತ್ರೆಯ ಸಿದ್ಧತೆ','Accountable Handover':'ಜವಾಬ್ದಾರಿಯುತ ಹಸ್ತಾಂತರ','Administration':'ನಿರ್ವಹಣೆ','Ambulance rider':'ಆಂಬ್ಯುಲೆನ್ಸ್ ಚಾಲಕ','Hospital staff':'ಆಸ್ಪತ್ರೆ ಸಿಬ್ಬಂದಿ','See the whole response':'ಪೂರ್ಣ ಪ್ರತಿಕ್ರಿಯೆ ನೋಡಿ','Move with clarity':'ಸ್ಪಷ್ಟವಾಗಿ ಮುಂದುವರಿಯಿರಿ','Prepare before arrival':'ಆಗಮನಕ್ಕೂ ಮುನ್ನ ಸಿದ್ಧರಾಗಿ','Exit':'ನಿರ್ಗಮಿಸಿ','Active':'ಸಕ್ರಿಯ','All':'ಎಲ್ಲಾ','Critical':'ತೀವ್ರ','High':'ಹೆಚ್ಚು','Incidents':'ಘಟನೆಗಳು','Incident feed':'ಡೆಮೋ ಘಟನೆ ಫೀಡ್','Preview data':'ಡೆಮೋ ಡೇಟಾ','Operations view':'ಕಾರ್ಯಾಚರಣೆ ದೃಶ್ಯ','Sample incidents':'ಡೆಮೋ ಘಟನೆಗಳು','Available units':'ಲಭ್ಯ ಘಟಕಗಳು','Average response':'ಸರಾಸರಿ ಪ್ರತಿಕ್ರಿಯೆ','Center all':'ಎಲ್ಲವನ್ನೂ ಕೇಂದ್ರಗೊಳಿಸಿ','Fastest road ETA':'ವೇಗವಾದ ರಸ್ತೆ ETA','Compare hospitals':'ಆಸ್ಪತ್ರೆಗಳನ್ನು ಹೋಲಿಸಿ','Hospital drive times':'ಆಸ್ಪತ್ರೆ ಪ್ರಯಾಣ ಸಮಯ','Nearest first':'ವೇಗವಾದದ್ದು ಮೊದಲು','Comparing road distance and drive time…':'ರಸ್ತೆ ದೂರ ಮತ್ತು ಸಮಯ ಹೋಲಿಸಲಾಗುತ್ತಿದೆ…','At scene':'ಘಟನಾ ಸ್ಥಳದಲ್ಲಿ','Proceed to scene':'ಘಟನಾ ಸ್ಥಳಕ್ಕೆ ಹೋಗಿ','Proceed to hospital':'ಆಸ್ಪತ್ರೆಗೆ ಹೋಗಿ','Patient pickup':'ರೋಗಿಯನ್ನು ಕರೆದುಕೊಂಡು ಹೋಗಿ','Confirm patient handover':'ರೋಗಿ ಹಸ್ತಾಂತರ ದೃಢೀಕರಿಸಿ','Patient handed over':'ರೋಗಿಯನ್ನು ಹಸ್ತಾಂತರಿಸಲಾಗಿದೆ','Estimated arrival':'ಅಂದಾಜು ಆಗಮನ','Destination':'ಗಮ್ಯಸ್ಥಾನ','Arrived at scene':'ಘಟನಾ ಸ್ಥಳ ತಲುಪಿದೆ','Patient onboard · continue to hospital':'ರೋಗಿ ಆಂಬ್ಯುಲೆನ್ಸ್‌ನಲ್ಲಿದ್ದಾರೆ · ಆಸ್ಪತ್ರೆಗೆ ಮುಂದುವರಿಯಿರಿ','Arrived at hospital':'ಆಸ್ಪತ್ರೆ ತಲುಪಿದೆ','Mark trip successful':'ಪ್ರಯಾಣ ಯಶಸ್ವಿಯಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ','Return to standby':'ಸ್ಟ್ಯಾಂಡ್‌ಬೈಗೆ ಮರಳಿ','Trip complete':'ಪ್ರಯಾಣ ಪೂರ್ಣ','Incoming patients':'ಬರುತ್ತಿರುವ ರೋಗಿಗಳು','Arriving':'ಆಗಮಿಸುತ್ತಿದ್ದಾರೆ','Next 30 minutes':'ಮುಂದಿನ 30 ನಿಮಿಷಗಳು','All requests':'ಎಲ್ಲಾ ವಿನಂತಿಗಳು','Prepare arrival':'ಆಗಮನಕ್ಕೆ ಸಿದ್ಧರಾಗಿ','Arrival prepared':'ಆಗಮನಕ್ಕೆ ಸಿದ್ಧವಾಗಿದೆ','Department readiness':'ವಿಭಾಗದ ಸಿದ್ಧತೆ','Units en route':'ಮಾರ್ಗದಲ್ಲಿರುವ ಘಟಕಗಳು','Sign in':'ಲಾಗಿನ್','Email address':'ಇಮೇಲ್ ವಿಳಾಸ','Password':'ಪಾಸ್‌ವರ್ಡ್','Back to RescueGrid':'RescueGrid ಗೆ ಹಿಂತಿರುಗಿ','Welcome back.':'ಮತ್ತೆ ಸ್ವಾಗತ.','Sign in to your RescueGrid workspace.':'ನಿಮ್ಮ RescueGrid ಕಾರ್ಯಕ್ಷೇತ್ರಕ್ಕೆ ಲಾಗಿನ್ ಆಗಿ.','Preview credentials':'ಡೆಮೋ ಲಾಗಿನ್ ವಿವರಗಳು','Preview access':'ಡೆಮೋ ಪ್ರವೇಶ','Portal access':'ಪೋರ್ಟಲ್ ಪ್ರವೇಶ'}
};
function tr(lang,text){return translations[lang]?.[text]||text}
function LanguagePicker(){const {lang,setLang}=useContext(LanguageContext);return <label className="language-picker" aria-label="Language"><span>Language</span><select value={lang} onChange={e=>setLang(e.target.value)}>{Object.entries(languageNames).map(([code,name])=><option key={code} value={code}>{name}</option>)}</select></label>}
const sampleIncidents = [
  {id:'RG–2048', type:'Road collision', location:'Bareilly city centre', time:'14:32:08', severity:'CRITICAL', ...bareillyCenter, status:'Unit dispatched', unit:'AMB–07', eta:'04:18', patients:2},
  {id:'RG–2047', type:'Medical emergency', location:'Civil Lines · Bareilly', time:'14:28:51', severity:'HIGH', lat:28.3625, lng:79.4195, status:'En route', unit:'AMB–12', eta:'06:42', patients:1},
  {id:'RG–2046', type:'Vehicle rollover', location:'Pilibhit Bypass Road', time:'14:23:14', severity:'HIGH', lat:28.377, lng:79.452, status:'At scene', unit:'AMB–03', eta:'On scene', patients:1},
];
const routeLine = [];
const LocationContext = createContext(null);

function LocationProvider({children}) {
  const [point,setPoint]=useState({...demoLocation,label:'Bareilly, Uttar Pradesh',source:'Incident location'});
  const directory=useMemo(()=>[...bareillyHospitals].sort((a,b)=>distanceKm(point,a)-distanceKm(point,b)),[point]);
  const directoryStatus='Mapped hospital coordinates';
  const incidents=useMemo(()=>sampleIncidents.map((item,index)=>index===0?{...item,lat:point.lat,lng:point.lng,location:point.label}:item),[point]);
  return <LocationContext.Provider value={{point,setPoint,directory,directoryStatus,incidents}}>{children}</LocationContext.Provider>;
}

function useHospitalRoutes(incident){
  const {directory:hospitals}=useContext(LocationContext);
  return useMemo(()=>{
    const options=hospitals.map(h=>({...h,distance:distanceKm(incident,h)*1000,duration:null}))
      .sort((a,b)=>a.distance-b.distance);
    return {status:'ready',error:null,result:{
      incidentId:incident.id,options,fastest:options[0],routeCoordinates:[],
      source:'Mapped hospital coordinates · straight-line distance'
    }};
  },[incident,hospitals]);
}

function icon(type) {
  if(type==='tracker') return L.divIcon({html:'<div class="map-icon tracker-icon"><span class="tracker-ring"></span><svg viewBox="0 0 32 32"><rect x="4" y="9" width="24" height="14" rx="3"/><path d="M10 9V6h8v3M16 11v9m-4.5-4.5h9"/><circle cx="10" cy="24" r="2"/><circle cx="23" cy="24" r="2"/></svg></div>', className:'', iconSize:[36,36], iconAnchor:[18,18]});
  const html = type==='ambulance' ? '<div class="map-icon ambulance-icon"><svg viewBox="0 0 32 32"><rect x="4" y="9" width="24" height="14" rx="3"/><path d="M10 9V6h8v3M16 11v9m-4.5-4.5h9"/><circle cx="10" cy="24" r="2"/><circle cx="23" cy="24" r="2"/></svg></div>' : type==='hospital' ? '<div class="map-icon hospital-icon"><svg viewBox="0 0 32 32"><path d="M16 4v24M4 16h24"/></svg></div>' : '<div class="map-icon scene-icon"><span>!</span></div>';
  return L.divIcon({html, className:'', iconSize:[36,36], iconAnchor:[18,18]});
}
function MapTiles(){
  const key=import.meta.env.VITE_CARTO_API_KEY;
  const fallback=import.meta.env.VITE_OSM_TILE_URL||'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
  const url=key?`https://basemaps.cartocdn.com/rastertiles/positron/{z}/{x}/{y}@2x.png?key=${key}`:fallback;
  const attribution=key?'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>':(import.meta.env.VITE_OSM_ATTRIBUTION||'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors');
  return <TileLayer url={url} attribution={attribution} maxZoom={19} />;
}
function MapResize({center,recenterKey,defaultCenter,routeCoordinates,focusKey=0}) { const map=useMap(); useEffect(()=>{const container=map.getContainer();const resize=new ResizeObserver(()=>map.invalidateSize({pan:false}));resize.observe(container);const t=setTimeout(()=>map.invalidateSize(),180); if(focusKey&&center)map.flyTo(center,15,{duration:.7}); else if(routeCoordinates?.length>1)map.fitBounds(L.latLngBounds(routeCoordinates),{padding:[64,64],maxZoom:14,duration:.55}); else if(center)map.flyTo(center,13,{duration:.55}); else if(recenterKey)map.flyTo(defaultCenter,12,{duration:.55}); return()=>{clearTimeout(t);resize.disconnect()}},[map,center,recenterKey,defaultCenter,routeCoordinates,focusKey]); return null; }
function MapCenterButton({center}){const map=useMap();return <button className="map-locate" aria-label="Center map" onClick={()=>map.flyTo(center,12,{duration:.55})}><Crosshair size={17}/></button>}
function AccidentAlert() {
  return createPortal(<div className="accident-alert" role="alert" aria-live="assertive">
    <div className="accident-alert-content">
      <div className="accident-alert-icon"><Siren size={54} strokeWidth={1.7}/></div>
      <span>RESCUEGRID · SIMULATION</span>
      <h2>ACCIDENT DETECTED</h2>
      <p>Locating incident…</p>
    </div>
  </div>,document.body);
}

function deviceStatus(d){
  if(d.error) return {tone:'off',label:'Tracker · backend offline',detail:'Start server.py'};
  if(!d.device) return {tone:'off',label:'Tracker · waiting for device',detail:'No data yet'};
  if(!d.online) return {tone:'off',label:'Tracker offline',detail:d.lastSeenSec!==null?`last seen ${d.lastSeenSec}s ago`:'no signal'};
  if(!d.gpsValid) return {tone:'warn',label:'GPS searching',detail:`${d.satellites} sats · need sky view`};
  if(d.obstacle) return {tone:'alert',label:'Obstacle ahead',detail:d.distanceCm!==null?`${Math.round(d.distanceCm)} cm`:''};
  return {tone:'live',label:'Live GPS',detail:`${d.satellites} sats${d.distanceCm!==null?` · ${Math.round(d.distanceCm)} cm clear`:''}`};
}
function LiveVehicle(){
  const d=useContext(DeviceContext);
  if(!d.position) return null;
  const id=d.device?.device_id||'RESCUEGRID-CAR-01';
  return <>
    {d.trail.length>1&&<Polyline positions={d.trail} pathOptions={{color:'#2a8b59',weight:4,opacity:d.online?.85:.35}} />}
    {d.obstacle&&<CircleMarker center={d.position} radius={26} pathOptions={{color:'#C62828',weight:2,fillColor:'#C62828',fillOpacity:.15}} />}
    <Marker position={d.position} icon={icon('tracker')} opacity={d.online?1:.55}><Tooltip direction="top" offset={[0,-18]}>{id} · {d.online?'live':'last known position'}</Tooltip></Marker>
  </>;
}
function FollowVehicle({follow}){
  const map=useMap();
  const d=useContext(DeviceContext);
  const first=useRef(true);
  const lat=d.position?.[0], lng=d.position?.[1];
  useEffect(()=>{
    if(lat==null) return;
    if(first.current){first.current=false;map.flyTo([lat,lng],16,{duration:.8});return}
    if(follow) map.panTo([lat,lng],{animate:true,duration:.6});
  },[lat,lng,follow,map]);
  return null;
}
function DeviceChip({follow,setFollow}){
  const d=useContext(DeviceContext);
  const st=deviceStatus(d);
  return <div className={`device-chip ${st.tone}`} role="status"><i className="device-dot"/><b>{st.label}</b>{st.detail&&<span>{st.detail}</span>}{d.gpsValid&&<button className={follow?'is-on':''} aria-pressed={follow} onClick={()=>setFollow(v=>!v)}>{follow?'Following':'Follow'}</button>}</div>;
}
function LiveMap({role='command',selected,setSelected,routePhase,recenterKey=0,routeCoordinates,showDemoRoute=true,focusKey=0}) {
  const {point,directory:hospitals,incidents}=useContext(LocationContext);
  const trip=useContext(TripContext);
  const dev=useContext(DeviceContext);
  const [follow,setFollow]=useState(true);
  const center=useMemo(()=>[point.lat,point.lng],[point]);
  const activeCenter=useMemo(()=>selected?[selected.lat,selected.lng]:role!=='command'&&trip?.assignment&&!trip?.route?[trip.incident.lat,trip.incident.lng]:undefined,[selected,role,trip?.assignment,trip?.incident,trip?.route]);
  const tripRoute=trip?.route;
  const route=tripRoute?.length>1?tripRoute:routeCoordinates?.length?routeCoordinates:showDemoRoute?routeLine:null;
  const mapRoute=tripRoute?.length>1?tripRoute:routeCoordinates;
  const unitPosition=trip?.position||[point.lat,point.lng];
  return <div className="map-frame"><MapContainer center={center} zoom={12} zoomControl={false} scrollWheelZoom className="leaflet-map">
    <MapTiles/>{dev.enabled&&<FollowVehicle follow={follow}/>}<ZoomControl position="bottomright"/><MapResize center={activeCenter} recenterKey={recenterKey} defaultCenter={center} routeCoordinates={mapRoute} focusKey={focusKey}/><MapCenterButton center={center}/>
    {route?.length>1&&<><Polyline positions={route} pathOptions={{color:'#111210',weight:4,opacity:.78,dashArray:'8 8'}} />
    <Polyline positions={route.slice(-3)} pathOptions={{color:'#FFD000',weight:5,opacity:.92}} /></>}
    {incidents.map((p,i)=><Marker key={p.id} position={[p.lat,p.lng]} icon={icon('scene')} eventHandlers={{click:()=>setSelected?.(p)}} />)}
    {hospitals.map(h=><Marker key={h.name} position={[h.lat,h.lng]} icon={icon('hospital')}><Tooltip>{h.name}</Tooltip></Marker>)}
    {dev.enabled&&dev.position&&<LiveVehicle/>}
    {(role==='ambulance'||trip?.assignment)&&<Marker position={unitPosition} icon={icon('ambulance')}><Tooltip>{trip?.incident?.unit||'AMB–07'}</Tooltip></Marker>}
  </MapContainer>
    {dev.enabled&&<DeviceChip follow={follow} setFollow={setFollow}/>}
    <div className="map-topline"><span className="demo-square"/> Incident map · Bareilly</div>
    {tripRoute?.length>1&&<div className="trip-map-note">Illustrative trip line · straight line</div>}
    <div className="map-legend"><span><i className="legend-dot red"/>Incident</span><span><i className="legend-dot yellow"/>Response unit</span><span><i className="legend-dot green"/>Hospital</span></div>
  </div>;
}

const steps=[
  {n:'01', title:'Detection', label:'Impact detected', copy:'A sudden impact triggers an automatic alert. Exact coordinates, vehicle data and event time travel together.', x:10,y:28, color:'red', icon:<Activity size={17}/>},
  {n:'02', title:'Verification', label:'Signal verified', copy:'An operator confirms severity and patient count, then opens a single shared incident record.', x:31,y:72, color:'yellow', icon:<ShieldCheck size={17}/>},
  {n:'03', title:'Dispatch', label:'Nearest unit assigned', copy:'The closest available crew receives the verified scene, access route and hospital capacity.', x:52,y:28, color:'yellow', icon:<Radio size={17}/>},
  {n:'04', title:'En route', label:'Response in motion', copy:'Dispatch sees confirmed position updates and the route ahead. No estimated locations are shown as GPS.', x:76,y:72, color:'black', icon:<Truck size={17}/>},
  {n:'05', title:'Handover', label:'Care continues', copy:'The receiving hospital is prepared before arrival. Patient handover closes the response loop.', x:86,y:28, color:'red', icon:<Hospital size={17}/>},
];
function RoadStory(){
  const stageRef=useRef(null);
  const {scrollYProgress}=useScroll({target:stageRef,offset:['start end','end start']});
  const [mobile,setMobile]=useState(false);
  useEffect(()=>{const mq=window.matchMedia('(max-width: 700px)');const update=()=>setMobile(mq.matches);update();mq.addEventListener('change',update);return()=>mq.removeEventListener('change',update)},[]);
  const x=useTransform(scrollYProgress,mobile?[0,1]:[0,.16,.23,.45,.51,.56,.8,.86,1],mobile?['67.8%','67.8%']:['-2%','20%','25%','48%','52%','56%','77%','82%','101%']);
  const y=useTransform(scrollYProgress,mobile?[0,1]:[0,.16,.23,.45,.51,.56,.8,.86,1],mobile?['0%','100%']:['72%','72%','30%','30%','30%','72%','72%','35%','35%']);
  const angle=useTransform(scrollYProgress,mobile?[0,1]:[0,.16,.23,.45,.51,.56,.8,.86,1],mobile?[90,90]:[0,0,-90,-90,0,90,0,-90,0]);
  return <section className="road-story" id="network">
    <div className="section-heading"><div><div className="eyebrow"><span>01</span> A connected response</div><h2>From first signal<br/>to <em>continuity of care.</em></h2></div><p>Every handoff is a chance to lose time. RescueGrid keeps the people, location and decisions in one moving picture.</p></div>
    <div className="road-stage" ref={stageRef}>
      <svg className="road-svg road-svg-desktop" viewBox="0 0 1440 560" preserveAspectRatio="none" role="img" aria-label="A marked city arterial road linking five response stages">
        <g className="city-blocks"><rect x="18" y="42" width="180" height="92"/><rect x="221" y="42" width="174" height="92"/><rect x="420" y="42" width="205" height="70"/><rect x="652" y="42" width="154" height="90"/><rect x="850" y="42" width="183" height="90"/><rect x="1070" y="42" width="150" height="88"/><rect x="1245" y="42" width="172" height="78"/><rect x="20" y="432" width="182" height="88"/><rect x="228" y="432" width="147" height="96"/><rect x="414" y="454" width="216" height="72"/><rect x="656" y="432" width="156" height="94"/><rect x="852" y="432" width="183" height="90"/><rect x="1070" y="444" width="146" height="84"/><rect x="1246" y="430" width="170" height="94"/></g>
        <g className="side-streets"><path d="M0 185H1440M0 270H1440M0 475H1440M100 0V560M220 0V560M420 0V560M625 0V560M850 0V560M1035 0V560M1245 0V560M1385 0V560"/></g>
        <path className="road-shoulder" d="M-40 380H285Q330 380 330 335V205Q330 160 375 160H665Q710 160 710 205V335Q710 380 755 380H1055Q1100 380 1100 335V225Q1100 180 1145 180H1480"/>
        <path className="road-asphalt" d="M-40 380H285Q330 380 330 335V205Q330 160 375 160H665Q710 160 710 205V335Q710 380 755 380H1055Q1100 380 1100 335V225Q1100 180 1145 180H1480"/>
        <path className="road-lanes" d="M-40 380H285Q330 380 330 335V205Q330 160 375 160H665Q710 160 710 205V335Q710 380 755 380H1055Q1100 380 1100 335V225Q1100 180 1145 180H1480"/>
        <path className="road-route-glint" d="M-40 380H285Q330 380 330 335V205Q330 160 375 160H665Q710 160 710 205V335Q710 380 755 380H1055Q1100 380 1100 335V225Q1100 180 1145 180H1480"/>
        <g className="road-junctions"><circle cx="330" cy="380" r="5"/><circle cx="710" cy="380" r="5"/><circle cx="1100" cy="380" r="5"/></g>
      </svg>
      <svg className="road-svg road-svg-mobile" viewBox="0 0 360 920" preserveAspectRatio="none" role="img" aria-label="A marked city road with cross streets"><g className="city-blocks"><rect x="0" y="25" width="112" height="116"/><rect x="0" y="220" width="112" height="122"/><rect x="0" y="425" width="112" height="125"/><rect x="0" y="630" width="112" height="120"/><rect x="0" y="825" width="112" height="80"/><rect x="268" y="24" width="92" height="117"/><rect x="268" y="220" width="92" height="122"/><rect x="268" y="425" width="92" height="125"/><rect x="268" y="630" width="92" height="120"/><rect x="268" y="825" width="92" height="80"/></g><g className="side-streets"><path d="M0 170H360M0 375H360M0 585H360M0 790H360"/></g><path className="road-shoulder" d="M244 -30V950"/><path className="road-asphalt" d="M244 -30V950"/><path className="road-lanes" d="M244 -30V950"/><path className="road-route-glint" d="M244 -30V950"/><path className="road-center-path" d="M130 170H244M130 375H244M130 585H244M130 790H244"/></svg>
      {steps.map((s,i)=><motion.article className={`road-stop stop-${s.color}`} key={s.n} style={{left:`${s.x}%`,top:`${s.y}%`}} initial={{opacity:0,y:15}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.25}} transition={{duration:.45,delay:i*.07}}>
        <div className="stop-marker">{s.icon}</div><div className="stop-card"><span className="stop-number">{s.n} / {s.title}</span><h3>{s.label}</h3><p>{s.copy}</p></div>
      </motion.article>)}
      <motion.div className="road-ambulance" style={{left:x,top:y,rotate:angle}} aria-label="Illustrative ambulance following the marked route"><svg viewBox="0 0 58 34"><rect x="3" y="6" width="37" height="22" rx="3"/><path d="M40 13h8l7 7v8H40zM18 6V2h11v4M24 10v10m-5-5h10"/><circle cx="14" cy="29" r="3"/><circle cx="47" cy="29" r="3"/></svg></motion.div>
    </div>
    <div className="road-footer"><span>Detection</span><span>Verification</span><span>Dispatch</span><span>Arrival</span><span>Handover</span></div>
  </section>;
}

function Header({view,setView,openLogin}) {
  const {lang}=useContext(LanguageContext);
  const [menuOpen,setMenuOpen]=useState(false);
  return <header className="site-header"><button className="brand" onClick={()=>setView('home')} aria-label="RescueGrid home"><span className="brand-mark"><i/><i/><i/><i/></span><span>RESCUE<span className="brand-light">GRID</span></span></button>
    <nav className="main-nav"><a href="#network">{tr(lang,'Network')}</a><a href="#operations">{tr(lang,'Operations')}</a><a href="#protocol">{tr(lang,'Protocol')}</a></nav>
    <div className="header-right"><LanguagePicker/><button className="text-link portal-trigger" onClick={()=>openLogin('command')}>{tr(lang,'Administration login')} <ArrowUpRight size={15}/></button><button className="menu-button" aria-label={menuOpen?'Close menu':'Open menu'} aria-expanded={menuOpen} onClick={()=>setMenuOpen(v=>!v)}><Menu/></button>{menuOpen&&<div className="site-menu">{[['ADMINISTRATION','command'],['AMBULANCE RIDER','ambulance'],['HOSPITAL STAFF','hospital']].map(([label,target])=><button key={target} onClick={()=>{setMenuOpen(false);openLogin(target)}}>{tr(lang,label)}<ArrowUpRight size={14}/></button>)}</div>}</div>
  </header>;
}
function Landing({setView,openLogin}) {
  const {lang}=useContext(LanguageContext);
  return <><section className="hero"><div className="hero-kicker"><span className="demo-square"/> RescueGrid MVP · Bareilly response</div><div className="hero-grid"><div className="hero-left"><h1>{tr(lang,'Every minute')}<br/>{tr(lang,'moves')} <em>{tr(lang,'care')}</em><br/>{tr(lang,'forward.')}</h1><p className="hero-copy">{tr(lang,'A shared workflow for dispatch teams, ambulance crews and emergency departments—from first alert through patient handover.')}</p><div className="hero-actions"><Button variant="primary" className="button-primary" onClick={()=>openLogin('command')}>{tr(lang,'Open operations preview')} <ArrowRight size={17}/></Button><a className="under-link" href="#network">{tr(lang,'How the response works')} <ArrowDownRight size={16}/></a></div></div><div className="hero-visual"><div className="hero-coordinate">Incident area<br/>Bareilly, India</div><svg viewBox="0 0 700 570" className="hero-road" preserveAspectRatio="xMidYMid meet"><g className="hero-city-blocks"><rect x="30" y="35" width="135" height="110"/><rect x="205" y="36" width="155" height="110"/><rect x="408" y="35" width="125" height="98"/><rect x="625" y="175" width="55" height="115"/><rect x="30" y="475" width="170" height="70"/><rect x="390" y="468" width="145" height="82"/></g><g className="hero-side-streets"><path d="M0 175H700M0 305H700M0 472H700M185 0V570M385 0V570M620 0V570"/></g><path className="hero-road-edge" d="M-40 418H245Q300 418 300 363V270Q300 215 355 215H535Q590 215 590 160V-40"/><path className="hero-road-line" d="M-40 418H245Q300 418 300 363V270Q300 215 355 215H535Q590 215 590 160V-40"/><path className="hero-road-dash" d="M-40 418H245Q300 418 300 363V270Q300 215 355 215H535Q590 215 590 160V-40"/></svg><div className="hero-route-tag tag-a"><span className="legend-dot red"/> Incident <b>14:32</b></div><div className="hero-route-tag tag-b"><span className="legend-dot yellow"/> AMB–07 <b>04:18 ETA</b></div><div className="hero-scene"><span>!</span></div><div className="hero-hospital"><Hospital size={18}/></div><div className="hero-ambulance"><Truck size={19}/></div><div className="hero-visual-note">Bareilly, Uttar Pradesh<br/>RG–2048 · incident</div></div></div><div className="hero-bottom"><span>Incident · Bareilly, Uttar Pradesh</span><span className="scroll-cue">{tr(lang,'How the response works')} <ArrowDownRight size={14}/></span><span>01 — 05</span></div></section>
    <div className="proof-strip"><span>{tr(lang,'One shared incident')}</span><span>{tr(lang,'Confirmed location data')}</span><span>{tr(lang,'Hospital readiness')}</span><span>{tr(lang,'Accountable Handover')}</span></div>
    <RoadStory/>
    <section className="statement" id="protocol"><div className="eyebrow"><span>02</span> Built around the handoff</div><div className="statement-row"><h2>Good response is<br/><em>a chain, not a moment.</em></h2><p>RescueGrid gives every team a shared operational picture—while keeping each role focused on the decision in front of them.</p></div><div className="role-links" id="operations">{[['01','Administration','See the whole response','command'],['02','Ambulance rider','Move with clarity','ambulance'],['03','Hospital staff','Prepare before arrival','hospital']].map(([n,t,d,v])=><button className="role-link" key={v} onClick={()=>openLogin(v)}><span>{n}</span><div><h3>{t}</h3><p>{d}</p></div><ArrowUpRight size={20}/></button>)}</div></section>
    <footer className="site-footer"><span className="brand footer-brand"><span className="brand-mark"><i/><i/><i/><i/></span> RESCUE<span className="brand-light">GRID</span></span><span>COORDINATED RESPONSE. CONTINUOUS CARE.</span><span>© RESCUEGRID 2026</span></footer>
  </>;
}

const demoAccounts={
  command:{label:'Administration',title:'Command desk',email:'admin@rescuegrid.demo',initial:'C',description:'Review incidents, coordinate responding units and keep the network in view.'},
  ambulance:{label:'Ambulance rider',title:'Driver unit',email:'rider@rescuegrid.demo',initial:'A',description:'See the assigned destination, confirm arrival and complete the patient handover.'},
  hospital:{label:'Hospital staff',title:'Emergency department',email:'hospital@rescuegrid.demo',initial:'H',description:'Prepare for incoming patients and monitor units en route.'}
};
function LoginPortal({initialRole,onSuccess,onHome}){
  const {lang}=useContext(LanguageContext);
  const [role,setRole]=useState(initialRole);const [email,setEmail]=useState(demoAccounts[initialRole].email);const [password,setPassword]=useState('demo123');const [error,setError]=useState('');
  const account=demoAccounts[role];
  function chooseRole(next){setRole(next);setEmail(demoAccounts[next].email);setPassword('demo123');setError('')}
  function signIn(event){event.preventDefault();if(email.trim().toLowerCase()!==account.email||password!=='demo123'){setError('Use the preview credentials shown below to enter this role.');return}onSuccess(role)}
  return <main className="login-page"><header className="login-header"><button className="brand" onClick={onHome} aria-label="RescueGrid home"><span className="brand-mark"><i/><i/><i/><i/></span><span>RESCUE<span className="brand-light">GRID</span></span></button><span className="login-mode"><i/> Interface preview · Bareilly</span><LanguagePicker/></header><div className="login-layout"><section className="login-story"><div className="eyebrow"><span>RescueGrid account</span></div><h1>One response.<br/><em>Every role.</em></h1><p>Choose your team portal to explore how a coordinated response moves from first signal to hospital handover.</p><div className="login-story-foot"><span>01 / 03</span><span>Command · field · care</span></div></section><section className="login-panel"><div className="eyebrow"><span>{tr(lang,'Portal access')}</span><span className="login-demo-tag">{tr(lang,'Preview access')}</span></div><h2>{tr(lang,'Welcome back.')}</h2><p className="login-intro">{tr(lang,'Sign in to your RescueGrid workspace.')}</p><div className="login-roles" role="group" aria-label="Choose portal role">{Object.entries(demoAccounts).map(([key,item])=><button key={key} className={role===key?'active':''} aria-pressed={role===key} onClick={()=>chooseRole(key)}><span>{item.initial}</span>{tr(lang,item.label)}</button>)}</div><div className="login-role-description"><b>{account.title}</b><span>{account.description}</span></div><form className="login-form" onSubmit={signIn}><label htmlFor="demo-email">{tr(lang,'Email address')}</label><input id="demo-email" type="email" autoComplete="username" value={email} onChange={e=>{setEmail(e.target.value);setError('')}}/><label htmlFor="demo-password">{tr(lang,'Password')}</label><input id="demo-password" type="password" autoComplete="current-password" value={password} onChange={e=>{setPassword(e.target.value);setError('')}}/><div className="demo-credentials"><span>{tr(lang,'Preview credentials')}</span><b>{account.email} <i>/</i> demo123</b></div>{error&&<div className="login-error" role="alert">{error}</div>}<button className="button-primary login-submit" type="submit">{tr(lang,'Sign in')} {tr(lang,account.label)}<ArrowRight size={16}/></button></form><p className="login-disclaimer">Preview build: sign-in is local to this browser. Live GPS, incident intake, and hardware connections are still in progress.</p><button className="login-home-link" onClick={onHome}><ArrowLeft size={14}/> {tr(lang,'Back to RescueGrid')}</button></section></div></main>
}

function playAccidentSiren(){
  const AudioContextClass=window.AudioContext||window.webkitAudioContext;
  if(!AudioContextClass)return ()=>{};
  let audio;
  try{
    audio=new AudioContextClass();
    const oscillator=audio.createOscillator();
    const gain=audio.createGain();
    const start=audio.currentTime;
    oscillator.type='sine';
    oscillator.frequency.setValueAtTime(620,start);
    for(let i=0;i<6;i++){
      oscillator.frequency.linearRampToValueAtTime(1000,start+i*.5+.25);
      oscillator.frequency.linearRampToValueAtTime(620,start+(i+1)*.5);
    }
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(.07,start+.08);
    gain.gain.setValueAtTime(.07,start+2.8);
    gain.gain.linearRampToValueAtTime(0,start+3);
    oscillator.connect(gain);gain.connect(audio.destination);
    audio.resume().catch(()=>{});
    oscillator.start(start);oscillator.stop(start+3);
    const close=()=>{if(audio.state!=='closed')audio.close().catch(()=>{})};
    oscillator.onended=close;
    return close;
  }catch{
    if(audio&&audio.state!=='closed')audio.close().catch(()=>{});
    return ()=>{};
  }
}

function playAlertTone(){
  const AudioContextClass=window.AudioContext||window.webkitAudioContext;
  if(!AudioContextClass)return;
  const audio=new AudioContextClass();
  audio.resume();
  [880,660].forEach((frequency,index)=>{
    const startAt=audio.currentTime+index*.18;
    const oscillator=audio.createOscillator();
    const gain=audio.createGain();
    oscillator.type='sine';oscillator.frequency.setValueAtTime(frequency,startAt);
    gain.gain.setValueAtTime(.0001,startAt);gain.gain.exponentialRampToValueAtTime(.11,startAt+.025);gain.gain.exponentialRampToValueAtTime(.0001,startAt+.14);
    oscillator.connect(gain);gain.connect(audio.destination);oscillator.start(startAt);oscillator.stop(startAt+.15);
    if(index===1)oscillator.onended=()=>audio.close();
  });
}
function PortalHeader({view,setView,onPreviewAlert,hospitalName='Hora Hospital'}){
 const {lang}=useContext(LanguageContext);const emergency=useContext(EmergencyContext);return <><header className="portal-header"><button className="brand" onClick={()=>setView('home')}><span className="brand-mark"><i/><i/><i/><i/></span><span>RESCUE<span className="brand-light">GRID</span></span></button><div className="portal-context"><span className="demo-square"/> {tr(lang,'Operations')} preview · Bareilly</div><div className="portal-header-right"><LanguagePicker/>{view==='command'&&<button className="icon-button" aria-label="Preview alert sound" title="Preview alert sound" onClick={onPreviewAlert}><Bell size={18}/><i className="notification-dot"/></button>}<div className="profile-chip"><span className="profile-initial">{view==='command'?'C':view==='hospital'?'H':'A'}</span><span>{view==='command'?'Command desk':view==='hospital'?`${hospitalName} · Emergency department`:'Ambulance AMB–07'}</span><ChevronDown size={14}/></div><button className="exit-link" onClick={()=>setView('home')}>{tr(lang,'Exit')} <ArrowUpRight size={14}/></button></div></header>{emergency.alert&&view!=='ambulance'&&<div className="emergency-notice" role="alert">
  <Siren size={18}/><span>Emergency alert · AMB–07 · RG–2048</span>
  <button type="button" onClick={emergency.acknowledge}>Acknowledge</button>
</div>}</>
}
function IncidentList({selected,setSelected,filter}) {const {incidents}=useContext(LocationContext);const visible=incidents.filter(i=>filter==='ALL'||i.severity===filter);return <div className="incident-list">{visible.map(i=><button key={i.id} className={`incident-row ${selected?.id===i.id?'is-selected':''}`} onClick={()=>setSelected(i)}><div className="incident-row-top"><span className={`severity-pill ${i.severity.toLowerCase()}`}><i/> {i.severity}</span><span className="incident-id">{i.id}</span></div><b>{i.type}</b><span className="incident-loc"><MapPin size={13}/>{i.location}</span><div className="incident-row-bottom"><span>{i.time}</span><span className="incident-status">{i.status}</span><ChevronRight size={14}/></div></button>)}</div>}
function CommandPortal({setView,assignments,onDispatch}){
 const {incidents,directory,directoryStatus}=useContext(LocationContext);
 const [alertActive,setAlertActive]=useState(false);const [locationRevealed,setLocationRevealed]=useState(false);const [focusKey,setFocusKey]=useState(0);const alertTimer=useRef(null);const stopSiren=useRef(()=>{});
 useEffect(()=>()=>{clearTimeout(alertTimer.current);stopSiren.current()},[]);
 const {lang}=useContext(LanguageContext);
 const [selected,setSelected]=useState(incidents[0]);const [collapsed,setCollapsed]=useState(false);const [filter,setFilter]=useState('ALL');const [detailOpen,setDetailOpen]=useState(false);const [recenterKey,setRecenterKey]=useState(0);const incident=selected||incidents[0];const routes=useHospitalRoutes(incident);const assigned=assignments[incident.id];
 useEffect(()=>{setSelected(incidents[0])},[incidents]);
 const selectIncident=i=>{setSelected(i);setDetailOpen(false);setLocationRevealed(false);setFocusKey(0)};
 function simulateAccident(){
   if(alertTimer.current)return;
   stopSiren.current();stopSiren.current=playAccidentSiren();
   setDetailOpen(false);setLocationRevealed(false);setAlertActive(true);
   alertTimer.current=setTimeout(()=>{
     alertTimer.current=null;stopSiren.current();setSelected(incidents[0]);setAlertActive(false);
     setLocationRevealed(true);setFocusKey(k=>k+1);
   },3000);
 }
 return <div className="portal-shell command-shell"><PortalHeader view="command" setView={setView} onPreviewAlert={playAlertTone}/><main className="command-main"><div className={`incident-sidebar ${collapsed?'is-collapsed':''}`}><div className="sidebar-head"><div><div className="eyebrow"><span>01</span> Incidents</div><div className="queue-count">Active <b>{incidents.length.toString().padStart(2,'0')}</b></div></div><button className="sidebar-toggle" onClick={()=>setCollapsed(!collapsed)} aria-label="Toggle incident queue">{collapsed?<ChevronRight/>:<ChevronLeft/>}</button></div><div className="queue-filters">{[['ALL',incidents.length],['CRITICAL',incidents.filter(i=>i.severity==='CRITICAL').length],['HIGH',incidents.filter(i=>i.severity==='HIGH').length]].map(([key,count])=><button key={key} className={filter===key?'filter-active':''} aria-pressed={filter===key} onClick={()=>setFilter(key)}>{key==='ALL'?'All':key[0]+key.slice(1).toLowerCase()} <b>{String(count).padStart(2,'0')}</b></button>)}</div><button type="button" className="simulate-accident" onClick={simulateAccident} disabled={alertActive}><Siren size={17}/> Simulate accident</button><IncidentList selected={selected} setSelected={selectIncident} filter={filter}/><div className="sidebar-foot"><span><i className="demo-square"/> Incident feed</span><span>{'Operations'}</span></div></div><section className="ops-map"><LiveMap selected={selected} setSelected={selectIncident} recenterKey={recenterKey} focusKey={focusKey} routeCoordinates={locationRevealed?undefined:routes.result?.routeCoordinates} showDemoRoute={false}/>
 {locationRevealed&&<div className="incident-location-reveal" role="status">
   <MapPin size={21}/><div><strong>Incident location identified</strong><span>Bareilly · {incidents[0].lat.toFixed(6)}, {incidents[0].lng.toFixed(6)}</span></div>
   <button type="button" aria-label="Dismiss location notice" onClick={()=>{setLocationRevealed(false);setFocusKey(0)}}><X size={16}/></button>
 </div>}
 {alertActive&&<AccidentAlert/>}<div className="map-status-bar"><div><span>{tr(lang,'Operations view')}</span><b>{'Active incidents'}</b></div><div><span>{tr(lang,'Available units')}</span><b>08 <i>of 12</i></b></div><div><span>{tr(lang,'Average response')}</span><b>06:42 <i>min</i></b></div><button className="map-action" onClick={()=>{setSelected(null);setLocationRevealed(false);setFocusKey(0);setRecenterKey(k=>k+1)}}><LocateFixed size={15}/> Center all</button></div><div className={`incident-float ${selected?'':'is-hidden'}`}><div className="float-top"><span className="severity-pill critical"><i/> {selected?.severity==='CRITICAL'?'Critical':'High'}</span><button onClick={()=>setSelected(null)} aria-label="Close incident detail"><X size={15}/></button></div><div className="float-id">{selected?.id||'RG–2048'} <span>· incident</span></div><h3>{selected?.type||'ROAD COLLISION'}</h3><p><MapPin size={14}/>{selected?.location||incidents[0].location}</p><div className="float-metrics"><div><span>Responding unit</span><b><Truck size={15}/> {selected?.unit||'AMB–07'}</b></div><div><span>Arrival in</span><b>{selected?.eta||'04:18'}</b></div></div><div className="fastest-hospital-preview"><span>Nearest hospital</span><b>{assigned?.hospital?.name||routes.result?.fastest.name||'Comparing routes…'}</b><strong>{assigned?formatDistance(assigned.hospital.distance):routes.result?formatDistance(routes.result.fastest.distance)+' straight line':''}</strong></div><button className="button-primary small" onClick={()=>{setLocationRevealed(false);setFocusKey(0);setDetailOpen(true)}}>Compare hospitals <ArrowRight size={15}/></button></div>{detailOpen&&createPortal(<div className="incident-dialog-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setDetailOpen(false)}}><section className="incident-dialog" role="dialog" aria-modal="true" aria-labelledby="incident-dialog-title"><div className="float-top"><span className="eyebrow"><span>Incident record</span> / {incident.id}</span><button onClick={()=>setDetailOpen(false)} aria-label="Close incident record"><X size={17}/></button></div><h2 id="incident-dialog-title">{incident.type}</h2><p><MapPin size={15}/>{incident.location}</p><div className="incident-record-grid"><div><span>Priority</span><b>{incident.severity}</b></div><div><span>Responding unit</span><b>{incident.unit}</b></div><div><span>Patients</span><b>{incident.patients}</b></div><div><span>Time reported</span><b>{incident.time}</b></div></div><div className="hospital-routing-panel"><div className="route-panel-heading"><span>Hospital distances</span><span>{routes.status==='ready'?'Nearest first':'ROUTING'}</span></div>{routes.status==='loading'?<p className="route-status">{tr(lang,'Comparing road distance and drive time…')}</p>:routes.status==='error'?<div className="route-status route-error">Road routing is unavailable. No hospital has been auto-selected.<ul>{directory.map(h=><li key={h.name}>{h.name} · {distanceKm(incident,h).toFixed(1)} km straight line</li>)}</ul><small>{directoryStatus}</small></div>:<><div className="hospital-route-list">{routes.result.options.map((option,index)=><div className={index===0?'recommended':''} key={option.name}><span>{String(index+1).padStart(2,'0')}</span><b>{option.name}{index===0&&<i> Nearest</i>}</b><strong>{formatDistance(option.distance)}</strong><small>Straight line</small><button type="button" className="select-hospital" onClick={()=>{onDispatch(incident,{...routes.result,fastest:option});setDetailOpen(false);setView('ambulance')}}>Select hospital</button></div>)}</div><p className="route-source">{routes.result.source}. Road travel time and availability require confirmation.</p><button className="button-primary small dispatch-fastest" onClick={()=>{onDispatch(incident,routes.result);setDetailOpen(false);setView('ambulance')}}>Dispatch AMB–07 to {routes.result.fastest.name}<ArrowRight size={15}/></button></>}</div><div className="incident-record-note">Incident workflow demonstration. GPS tracking is not connected.</div><button className="dialog-secondary" onClick={()=>{setDetailOpen(false);setView('ambulance')}}>Open unit trip without dispatch <ArrowRight size={14}/></button></section></div>,document.body)}</section></main></div>
}

function AmbulancePortal({setView}){
 const emergency=useContext(EmergencyContext);
  const {lang}=useContext(LanguageContext);
  const [actionMessage,setActionMessage]=useState('');
  const trip=useContext(TripContext);
  const {phase,setPhase,progress}=trip;
  const incident=trip.incident;
  const hospitalTarget=trip.assignment?.hospital;const destinationName=hospitalTarget?hospitalTarget.name:'Awaiting hospital selection';const hospitalEta='—';
  const phaseInfo={
    scene:{step:0,kicker:`Incident · ${incident.id}`,title:'Proceed to scene',eta:'—',destination:incident.location,note:`${incident.type} · ${incident.patients} patient(s)`},
    pickup:{step:0,kicker:'Pickup · confirm patient',title:'Patient pickup',eta:'At scene',destination:incident.location,note:'Confirm the patient is onboard before starting the hospital leg.'},
    hospital:{step:1,kicker:`Hospital · ${hospitalTarget?.name||'Hospital'} · ${incident.id}`,title:'Proceed to hospital',eta:hospitalEta,destination:destinationName,note:'Patient onboard · destination selected by the command desk.'},
    handover:{step:2,kicker:`Handover · ${hospitalTarget?.name||'Hospital'}`,title:'Confirm patient handover',eta:'At hospital',destination:destinationName,note:'Hand the patient to the receiving team, then mark the trip successful.'},
    complete:{step:3,kicker:`Trip ${incident.id} · complete`,title:'Patient handed over',eta:'Complete',destination:destinationName,note:`The demo trip is marked successful after handover at ${hospitalTarget?.name||'the selected hospital'}.`}
  };
  const info=phaseInfo[phase];
  const isHospitalLeg=phase==='hospital'||phase==='handover'||phase==='complete';
  const action={scene:['Arrived at scene',()=>setPhase('pickup')],pickup:['Patient onboard · continue to hospital',trip.startJourney],hospital:['Arrived at hospital',()=>setPhase('handover')],handover:['Mark trip successful',()=>setPhase('complete')],complete:['Return to standby',()=>setPhase('scene')]}[phase];
  return <div className="portal-shell ambulance-shell"><PortalHeader view="ambulance" setView={setView}/><main className="ambulance-map"><LiveMap role="ambulance" routePhase={phase} showDemoRoute={false}/><div className="gps-status"><span className="demo-square"/> {isHospitalLeg?'Destination':'Incident location'} <span>{isHospitalLeg?destinationName:incident.location}</span></div><div className="mobile-map-top"><div><span className="demo-square"/> Ambulance {incident.unit}</div><button aria-label="Contact dispatch" onClick={()=>setView('command')}><Phone size={18}/></button></div><section className="ambulance-sheet sheet-open"><div className="sheet-head"><div><div className="eyebrow"><span>01</span> {info.kicker}</div><h2>{info.title}</h2></div><span className={phase==='complete'?'enroute-pill complete-pill':'enroute-pill'}><i/> {phase==='complete'?'Delivered':phase==='hospital'||phase==='handover'?'To hospital':'Active'}</span></div>{phase!=='complete'&&<div className="trip-progress" aria-label="Trip progress"><span className={phase==='hospital'||phase==='handover'?'trip-step done':'trip-step active'}>At scene</span><span className={phase==='handover'?'trip-step done':phase==='hospital'?'trip-step active':'trip-step'}>Hospital</span><span className={phase==='handover'?'trip-step active':'trip-step'}>Handover</span></div>}{phase==='hospital'&&<div className="trip-progress-meter"><span>Demonstration trip · {Math.round(progress*100)}%</span><progress value={progress} max={1}/></div>}{hospitalTarget&&<div className="ambulance-destination"><MapPin size={17}/><div><small>Assigned hospital</small><b>{hospitalTarget.name}</b><span>{formatDistance(hospitalTarget.distance)} straight line from incident</span></div></div>}
{phase==='pickup'&&!hospitalTarget&&<div className="route-status route-error" role="status">Select a hospital at the command desk before continuing. <button type="button" onClick={()=>setView('command')}>Open command desk</button></div>}<div className="eta-band"><div><span>{isHospitalLeg?'Road ETA unavailable':'Arrival status'}</span><strong>{info.eta}</strong></div><div className="eta-divider"/><div className="destination-block"><span>{tr(lang,'Destination')}</span><b>{info.destination}</b></div></div><div className={phase==='complete'?'dispatch-note success-note':'dispatch-note'}><div className="note-icon">{phase==='complete'?<Check size={17}/>:<Radio size={17}/>}</div><div><b>{phase==='complete'?'Delivery complete':`Incident · ${incident.id}`}</b><p>{info.note}</p></div>{phase!=='complete'&&<ArrowUpRight size={16}/>}</div><Button variant="primary" className="button-primary driver-phase-action" disabled={(phase==='pickup'&&!hospitalTarget)||(phase==='hospital'&&progress<1)} onClick={action[1]}>{phase==='complete'?<Check size={16}/>:<ArrowRight size={16}/>} {action[0]}</Button><div className="sheet-actions"><button className="action-button" onClick={()=>setView('command')}><Phone size={16}/> Dispatch</button><button className="action-button emergency" onClick={()=>{emergency.raise();setActionMessage('Emergency alert raised in this session. Open the command desk to acknowledge it.')}}><Siren size={16}/> Emergency</button></div>{actionMessage&&<div className="interaction-notice" role="status">{actionMessage}</div>}<div className="gps-confirmation"><MapPin size={14}/> {incident.location} · {incident.lat.toFixed(6)}, {incident.lng.toFixed(6)}</div></section></main></div>
}
function HospitalPortal({setView,assignments}){
 const {incidents}=useContext(LocationContext);
 const {lang}=useContext(LanguageContext);
 const trip=useContext(TripContext);
 const incoming=trip.assignment?[trip.incident]:[];const [prepared,setPrepared]=useState({});const [available,setAvailable]=useState(true);const [expanded,setExpanded]=useState(false);const [message,setMessage]=useState('');
 const assignedTrip=trip.assignment;const receivingHospital=assignedTrip?.hospital?.name||'Hora Hospital';
 const [nextOnly,setNextOnly]=useState(true);const list=incoming;
 return <div className="portal-shell hospital-shell"><PortalHeader view="hospital" setView={setView} hospitalName={receivingHospital}/><main className="hospital-main"><section className="hospital-header"><div><div className="eyebrow"><span>01</span> Emergency department ·  {receivingHospital}</div><h1>Prepare for <em>arrival.</em></h1></div><div className="hospital-live"><span className={available?'live-pulse':'availability-paused'}/>{available?'Receiving status · preview':'Receiving paused · preview'} <b>{available?'Open':'Paused'}</b><button onClick={()=>setAvailable(v=>!v)}>{available?'Pause receiving':'Resume receiving'} <ChevronDown size={14}/></button></div></section><div className="hospital-workspace"><section className="incoming-column"><div className="column-head"><div><span className="eyebrow">{tr(lang,'Incoming patients')}</span><h2>Arriving <b>{list.length.toString().padStart(2,'0')}</b></h2></div><button className="quiet-filter" aria-pressed={nextOnly} onClick={()=>setNextOnly(v=>!v)}>{nextOnly?'Next 30 minutes':'All requests'} <ChevronDown size={14}/></button></div>{!list.length&&<p className="route-status">Awaiting command dispatch.</p>}{list.map((p,i)=><article key={p.id} className={`patient-card ${i===0?'priority-card':''}`}><div className="patient-card-top"><span className={`severity-pill ${p.severity.toLowerCase()}`}><i/> {p.severity}</span><span>{trip.phase==='hospital'?Math.round(trip.progress*100)+'% complete':'Dispatched'}</span></div><div className="patient-card-title"><div><span>{p.id} · {p.unit}</span><h3>{p.type}</h3></div><span className="patient-count">{p.patients} <small>PT</small></span></div><p className="patient-route"><MapPin size={14}/>{p.location}</p><div className="capacity-row"><span>Reported needs</span><b>{i===0?'Trauma team · 2 patients':'Emergency bay · 1 patient'}</b></div><div className="patient-actions"><button className="button-primary small" onClick={()=>setPrepared(v=>({...v,[p.id]:!v[p.id]}))}>{prepared[p.id]?'Arrival prepared':'Prepare arrival'} {prepared[p.id]?<Check size={14}/>:<ArrowRight size={14}/>}</button><button className="icon-button" aria-label={`Contact unit ${p.unit}`} onClick={()=>setMessage(`Contact channel for ${p.unit} is unavailable in this demo.`)}><Phone size={16}/></button></div></article>)}<div className="capacity-summary"><div className="capacity-summary-head"><span>{tr(lang,'Department readiness')}</span><span>Sample data</span></div><div className="readiness-grid"><div><span>Trauma bays</span><b>03 <i>/ 05</i></b></div><div><span>Emergency beds</span><b>08 <i>/ 14</i></b></div><div><span>On-call team</span><b className="ready"><i/> READY</b></div></div></div>{message&&<div className="interaction-notice" role="status">{message}</div>}</section><section className={`hospital-map-column ${expanded?'map-expanded':''}`}><div className="hospital-map-head"><div><span className="eyebrow">Ambulance route</span><h2>{tr(lang,'Units en route')}</h2></div><button className="map-expand" aria-label={expanded?'Restore map size':'Expand map'} onClick={()=>setExpanded(v=>!v)}><ArrowUpRight size={16}/></button></div><div className="hospital-map"><LiveMap role="hospital" showDemoRoute={false}/><div className="unit-map-card"><div className="unit-icon"><Truck size={18}/></div><div><span>{trip.incident.unit} · {trip.incident.id}</span><b>{assignedTrip?`${trip.phase==='hospital'?'En route':trip.phase==='handover'||trip.phase==='complete'?'Arrived':'Dispatched'} · ${assignedTrip.hospital.name}`:'Awaiting command dispatch'}</b></div><span className="live-pulse"/></div></div><div className="hospital-unit-list"><div><span className="unit-indicator moving"/><b>{trip.incident.unit}</b><span>{trip.incident.type}</span><strong>{assignedTrip?Math.round(trip.progress*100)+'%':'—'}</strong></div></div></section></div></main></div>
}

function AppContent(){
  const {point,incidents}=useContext(LocationContext);
  const trackingEnabled=import.meta.env.VITE_ENABLE_DEVICE_TRACKING==="true";
  const device=useRescueGridDevice(trackingEnabled);
  const [emergencyAlert,setEmergencyAlert]=useState(null);
  const [view,setView]=useState('home');
  const [lang,setLang]=useState(()=>localStorage.getItem('rescuegrid-language')||'en');
  const [loginRole,setLoginRole]=useState('command');
  const [assignments,setAssignments]=useState({});
  const [activeId,setActiveId]=useState('RG–2048');
  const [phase,setPhase]=useState('scene');
  const [startedAt,setStartedAt]=useState(null);
  const [progress,setProgress]=useState(0);
  const incident=incidents.find(i=>i.id===activeId)||incidents[0];
  const assignment=assignments[activeId];
  useEffect(()=>{setAssignments({});setPhase('scene');setStartedAt(null);setProgress(0)},[point]);
  useEffect(()=>{
    if(phase!=='hospital'||!startedAt)return;
    let timer;const tick=()=>{const value=Math.min(1,(Date.now()-startedAt)/20000);setProgress(value);if(value>=1)clearInterval(timer)};
    timer=setInterval(tick,100);tick();
    return()=>clearInterval(timer);
  },[phase,startedAt]);
  function setTripPhase(next){
    setPhase(next);
    if(next==='scene'){setStartedAt(null);setProgress(0)}
    if(next==='handover'||next==='complete')setProgress(1);
  }
  function startJourney(){
    if(!assignment)return;
    setProgress(0);setStartedAt(Date.now());setPhase('hospital');
  }
  const route=useMemo(()=>assignment&&['hospital','handover','complete'].includes(phase)
    ?[[incident.lat,incident.lng],[assignment.hospital.lat,assignment.hospital.lng]]:undefined,
    [assignment,phase,incident]);
  const position=useMemo(()=>{
    if(!route)return [incident.lat,incident.lng];
    const t=phase==='hospital'?progress:1;
    return [route[0][0]+(route[1][0]-route[0][0])*t,route[0][1]+(route[1][1]-route[0][1])*t];
  },[route,phase,progress,incident]);
  const trip={incident,assignment,phase,setPhase:setTripPhase,startJourney,progress,route,position};
  const openLogin=role=>{setLoginRole(role);setView('login')};
  function dispatchIncident(item,result){
    setAssignments(current=>({...current,[item.id]:{incidentId:item.id,hospital:result.fastest,options:result.options,routeCoordinates:result.routeCoordinates,source:result.source}}));
    setActiveId(item.id);setTripPhase('scene');setStartedAt(null);
  }
  useEffect(()=>{document.body.dataset.view=view;document.documentElement.lang=lang;window.scrollTo(0,0)},[view,lang]);
  useEffect(()=>{localStorage.setItem('rescuegrid-language',lang)},[lang]);
  return <EmergencyContext.Provider value={{alert:emergencyAlert,raise:()=>setEmergencyAlert(Date.now()),acknowledge:()=>setEmergencyAlert(null)}}>
    <DeviceContext.Provider value={{...device,enabled:trackingEnabled}}><TripContext.Provider value={trip}><LanguageContext.Provider value={{lang,setLang}}>
      {view==='home'&&<Header view={view} setView={setView} openLogin={openLogin}/>}
      {view==='home'?<Landing setView={setView} openLogin={openLogin}/>:view==='login'?<LoginPortal initialRole={loginRole} onSuccess={setView} onHome={()=>setView('home')}/>:view==='command'?<CommandPortal setView={setView} assignments={assignments} onDispatch={dispatchIncident}/>:view==='ambulance'?<AmbulancePortal setView={setView} assignment={assignment}/>:<HospitalPortal setView={setView} assignments={assignments}/>}
    </LanguageContext.Provider></TripContext.Provider></DeviceContext.Provider>
  </EmergencyContext.Provider>;
}

createRoot(document.getElementById('root')).render(<App/>);

function App(){return <LocationProvider><AppContent/></LocationProvider>}
