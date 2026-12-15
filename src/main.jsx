import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from './components/ui/button';
import { createRoot } from 'react-dom/client';
import { motion, useScroll, useTransform } from 'motion/react';
import { MapContainer, TileLayer, CircleMarker, Marker, Polyline, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Activity, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Bell, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3, Crosshair, Hospital, LocateFixed, MapPin, Menu, Navigation, Phone, Radio, Route, ShieldCheck, Siren, Truck, Wifi, X } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import './style.css';

const C = { cream:'#EEEAE0', black:'#111210', yellow:'#FFD000', concrete:'#D9D6CB', red:'#C62828' };
const incidents = [
  {id:'RG–2048', type:'ROAD COLLISION', location:'Outer Ring Road · Mahadevapura', time:'14:32:08', severity:'CRITICAL', lat:12.9915, lng:77.6954, status:'Unit dispatched', unit:'AMB–07', eta:'04:18', patients:2},
  {id:'RG–2047', type:'MEDICAL EMERGENCY', location:'Indiranagar 100 Ft Rd', time:'14:28:51', severity:'HIGH', lat:12.9785, lng:77.6408, status:'En route', unit:'AMB–12', eta:'06:42', patients:1},
  {id:'RG–2046', type:'VEHICLE ROLLOVER', location:'HAL Airport Rd · Marathahalli', time:'14:23:14', severity:'HIGH', lat:12.9531, lng:77.6978, status:'At scene', unit:'AMB–03', eta:'On scene', patients:1},
];
const hospitals = [{name:'Manipal Hospital',lat:12.9592,lng:77.6471,beds:3},{name:'Sakra World Hospital',lat:12.9308,lng:77.6831,beds:2},{name:'Cloudnine Hospital',lat:12.9782,lng:77.6402,beds:1}];
const routeLine = [[12.9588,77.6495],[12.9654,77.6552],[12.9701,77.6626],[12.9777,77.6694],[12.984,77.6781],[12.9915,77.6954]];
const hospitalLeg = [[12.9915,77.6954],[12.984,77.686],[12.9777,77.6694],[12.9701,77.658],[12.9654,77.651],[12.9592,77.6471]];

function icon(type) {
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
function MapResize({center}) { const map=useMap(); useEffect(()=>{const t=setTimeout(()=>map.invalidateSize(),180); if(center)map.flyTo(center,13,{duration:.55}); return()=>clearTimeout(t)},[map,center]); return null; }
function LiveMap({role='command',selected,setSelected,routePhase}) {
  const center=role==='ambulance'?[12.978,77.667]:[12.967,77.667];
  const activeCenter=useMemo(()=>selected?[selected.lat,selected.lng]:undefined,[selected]);
  const route=role==='ambulance'&&['hospital','handover','complete'].includes(routePhase)?hospitalLeg:routeLine;
  return <div className="map-frame"><MapContainer center={center} zoom={12} zoomControl={false} scrollWheelZoom className="leaflet-map">
    <MapTiles/><ZoomControl position="bottomright"/><MapResize center={activeCenter} />
    <Polyline positions={route} pathOptions={{color:'#111210',weight:4,opacity:.78,dashArray:'8 8'}} />
    <Polyline positions={route.slice(-3)} pathOptions={{color:'#FFD000',weight:5,opacity:.92}} />
    {incidents.map((p,i)=><Marker key={p.id} position={[p.lat,p.lng]} icon={icon('scene')} eventHandlers={{click:()=>setSelected?.(p)}} />)}
    {hospitals.map(h=><Marker key={h.name} position={[h.lat,h.lng]} icon={icon('hospital')} />)}
    <Marker position={[12.9777,77.6694]} icon={icon('ambulance')} />
  </MapContainer>
    <div className="map-topline"><span className="demo-square"/> DEMO SCENARIO <span className="map-sep">/</span> BENGALURU, IN</div>
    <div className="map-legend"><span><i className="legend-dot red"/>Incident</span><span><i className="legend-dot yellow"/>Response unit</span><span><i className="legend-dot green"/>Hospital</span></div>
    <button className="map-locate" aria-label="Center map"><Crosshair size={17}/></button>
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
    <div className="section-heading"><div><div className="eyebrow"><span>01</span> ONE RESPONSE, CONNECTED</div><h2>From first signal<br/>to <em>continuity of care.</em></h2></div><p>Every handoff is a chance to lose time. RescueGrid keeps the people, location and decisions in one moving picture.</p></div>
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
    <div className="road-footer"><span>DETECTION</span><span>VERIFICATION</span><span>DISPATCH</span><span>ARRIVAL</span><span>HANDOVER</span></div>
  </section>;
}

function Header({view,setView}) {
  return <header className="site-header"><button className="brand" onClick={()=>setView('home')} aria-label="RescueGrid home"><span className="brand-mark"><i/><i/><i/><i/></span><span>RESCUE<span className="brand-light">GRID</span></span></button>
    <nav className="main-nav"><a href="#network">Network</a><a href="#operations">Operations</a><a href="#protocol">Protocol</a></nav>
    <div className="header-right"><button className="text-link portal-trigger" onClick={()=>setView('command')}>Open command <ArrowUpRight size={15}/></button><button className="menu-button" aria-label="Open menu"><Menu/></button></div>
  </header>;
}
function Landing({setView}) {
  return <><section className="hero"><div className="hero-kicker"><span className="demo-square"/> RESPONSE NETWORK / DEMO SCENARIO <span className="kicker-divider"/> BENGALURU / SAMPLE</div><div className="hero-grid"><div className="hero-left"><h1>Every minute<br/>moves <em>care</em><br/>forward.</h1><p className="hero-copy">One connected response from impact to handover. RescueGrid brings dispatch, crews and hospitals into the same moment.</p><div className="hero-actions"><Button variant="primary" className="button-primary" onClick={()=>setView('command')}>Enter the network <ArrowRight size={17}/></Button><a className="under-link" href="#network">See how it works <ArrowDownRight size={16}/></a></div></div><div className="hero-visual"><div className="hero-coordinate">SAMPLE COORDINATES<br/>BENGALURU, IN</div><svg viewBox="0 0 700 570" className="hero-road" preserveAspectRatio="xMidYMid meet"><g className="hero-city-blocks"><rect x="30" y="35" width="135" height="110"/><rect x="205" y="36" width="155" height="110"/><rect x="408" y="35" width="125" height="98"/><rect x="625" y="175" width="55" height="115"/><rect x="30" y="475" width="170" height="70"/><rect x="390" y="468" width="145" height="82"/></g><g className="hero-side-streets"><path d="M0 175H700M0 305H700M0 472H700M185 0V570M385 0V570M620 0V570"/></g><path className="hero-road-edge" d="M-40 418H245Q300 418 300 363V270Q300 215 355 215H535Q590 215 590 160V-40"/><path className="hero-road-line" d="M-40 418H245Q300 418 300 363V270Q300 215 355 215H535Q590 215 590 160V-40"/><path className="hero-road-dash" d="M-40 418H245Q300 418 300 363V270Q300 215 355 215H535Q590 215 590 160V-40"/></svg><div className="hero-route-tag tag-a"><span className="legend-dot red"/> SAMPLE INCIDENT <b>14:32</b></div><div className="hero-route-tag tag-b"><span className="legend-dot yellow"/> AMB–07 <b>04:18 ETA</b></div><div className="hero-scene"><span>!</span></div><div className="hero-hospital"><Hospital size={18}/></div><div className="hero-ambulance"><Truck size={19}/></div><div className="hero-visual-note">OUTER RING ROAD / MAHADEVAPURA<br/>RG–2048 · STATIC DEMO DATA</div></div></div><div className="hero-bottom"><span>BUILT FOR THE MOMENTS THAT MATTER</span><span className="scroll-cue">SCROLL TO FOLLOW <ArrowDownRight size={14}/></span><span>01 — 05</span></div></section>
    <div className="proof-strip"><span>ONE SHARED INCIDENT</span><span>CONFIRMED LOCATION DATA</span><span>HOSPITAL READINESS</span><span>ACCOUNTABLE HANDOVER</span></div>
    <RoadStory/>
    <section className="statement" id="protocol"><div className="eyebrow"><span>02</span> DESIGNED AROUND THE HANDOFF</div><div className="statement-row"><h2>Good response is<br/><em>a chain, not a moment.</em></h2><p>RescueGrid gives every team a shared operational picture—while keeping each role focused on the decision in front of them.</p></div><div className="role-links">{[['01','Command','See the whole response','command'],['02','Ambulance','Move with clarity','ambulance'],['03','Hospital','Prepare before arrival','hospital']].map(([n,t,d,v])=><button className="role-link" key={v} onClick={()=>setView(v)}><span>{n}</span><div><h3>{t}</h3><p>{d}</p></div><ArrowUpRight size={20}/></button>)}</div></section>
    <footer className="site-footer"><span className="brand footer-brand"><span className="brand-mark"><i/><i/><i/><i/></span> RESCUE<span className="brand-light">GRID</span></span><span>COORDINATED RESPONSE. CONTINUOUS CARE.</span><span>© RESCUEGRID 2026</span></footer>
  </>;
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
function PortalHeader({view,setView,onPreviewAlert}){
 return <header className="portal-header"><button className="brand" onClick={()=>setView('home')}><span className="brand-mark"><i/><i/><i/><i/></span><span>RESCUE<span className="brand-light">GRID</span></span></button><div className="portal-context"><span className="demo-square"/> DEMO OPERATIONS <span>/</span> BENGALURU</div><div className="portal-header-right"><button className="icon-button" aria-label={view==='command'?'Preview alert sound':'Notifications'} title={view==='command'?'Preview alert sound':'Notifications'} onClick={onPreviewAlert}><Bell size={18}/><i className="notification-dot"/></button><div className="profile-chip"><span className="profile-initial">{view==='command'?'C':view==='hospital'?'H':'A'}</span><span>{view==='command'?'COMMAND DESK':view==='hospital'?'MANIPAL / ED':'UNIT AMB–07'}</span><ChevronDown size={14}/></div><button className="exit-link" onClick={()=>setView('home')}>EXIT <ArrowUpRight size={14}/></button></div></header>
}
function IncidentList({selected,setSelected}) {return <div className="incident-list">{incidents.map(i=><button key={i.id} className={`incident-row ${selected?.id===i.id?'is-selected':''}`} onClick={()=>setSelected(i)}><div className="incident-row-top"><span className={`severity-pill ${i.severity.toLowerCase()}`}><i/> {i.severity}</span><span className="incident-id">{i.id}</span></div><b>{i.type}</b><span className="incident-loc"><MapPin size={13}/>{i.location}</span><div className="incident-row-bottom"><span>{i.time}</span><span className="incident-status">{i.status}</span><ChevronRight size={14}/></div></button>)}</div>}
function CommandPortal({setView}){const [selected,setSelected]=useState(incidents[0]);const [collapsed,setCollapsed]=useState(false);return <div className="portal-shell command-shell"><PortalHeader view="command" setView={setView} onPreviewAlert={playAlertTone}/><main className="command-main"><div className={`incident-sidebar ${collapsed?'is-collapsed':''}`}><div className="sidebar-head"><div><div className="eyebrow"><span>01</span> INCIDENT QUEUE</div><div className="queue-count">Active <b>03</b></div></div><button className="sidebar-toggle" onClick={()=>setCollapsed(!collapsed)} aria-label="Toggle incident queue">{collapsed?<ChevronRight/>:<ChevronLeft/>}</button></div><div className="queue-filters"><span className="filter-active">ALL <b>03</b></span><span>CRITICAL <b>01</b></span><span>HIGH <b>02</b></span></div><IncidentList selected={selected} setSelected={setSelected}/><div className="sidebar-foot"><span><i className="demo-square"/> STATIC SAMPLE FEED</span><span>DEMO SNAPSHOT</span></div></div><section className="ops-map"><LiveMap selected={selected} setSelected={setSelected}/><div className="map-status-bar"><div><span>OPERATIONS VIEW</span><b>Sample incidents</b></div><div><span>AVAILABLE UNITS</span><b>08 <i>of 12</i></b></div><div><span>MEAN RESPONSE</span><b>06:42 <i>min</i></b></div><button className="map-action"><LocateFixed size={15}/> CENTER ALL</button></div><div className="incident-float"><div className="float-top"><span className="severity-pill critical"><i/> CRITICAL · DEMO</span><button onClick={()=>setSelected(null)} aria-label="Close incident detail"><X size={15}/></button></div><div className="float-id">{selected?.id||'RG–2048'} <span>· SAMPLE</span></div><h3>{selected?.type||'ROAD COLLISION'}</h3><p><MapPin size={14}/>{selected?.location||'Outer Ring Road · Mahadevapura'}</p><div className="float-metrics"><div><span>RESPONDING UNIT</span><b><Truck size={15}/> {selected?.unit||'AMB–07'}</b></div><div><span>ARRIVAL IN</span><b>{selected?.eta||'04:18'}</b></div></div><button className="button-primary small">Open incident <ArrowRight size={15}/></button></div></section></main></div>}

function AmbulancePortal({setView}){
  const [phase,setPhase]=useState('scene');
  const phaseInfo={
    scene:{step:0,kicker:'PICKUP / INCIDENT RG–2048',title:'Proceed to scene',eta:'04:18',destination:'Outer Ring Road · Mahadevapura',note:'Road collision · 2 patients · access via service lane'},
    pickup:{step:0,kicker:'PICKUP / CONFIRM PATIENT',title:'Patient pickup',eta:'At scene',destination:'Outer Ring Road · Mahadevapura',note:'Confirm the patient is onboard before starting the hospital leg.'},
    hospital:{step:1,kicker:'DROP-OFF / HOSPITAL RG–2048',title:'Proceed to hospital',eta:'08:24',destination:'Manipal Hospital · Emergency entrance',note:'Patient onboard · continue to the receiving emergency department.'},
    handover:{step:2,kicker:'HANDOVER / MANIPAL EMERGENCY',title:'Confirm patient handover',eta:'At hospital',destination:'Manipal Hospital · Emergency entrance',note:'Hand the patient to the receiving team, then mark the trip successful.'},
    complete:{step:3,kicker:'TRIP RG–2048 / COMPLETE',title:'Patient handed over',eta:'Complete',destination:'Manipal Hospital · Emergency entrance',note:'The demo trip is marked successful after hospital handover.'}
  };
  const info=phaseInfo[phase];
  const action={scene:['Arrived at scene',()=>setPhase('pickup')],pickup:['Patient onboard · continue to hospital',()=>setPhase('hospital')],hospital:['Arrived at hospital',()=>setPhase('handover')],handover:['Mark trip successful',()=>setPhase('complete')],complete:['Return to standby',()=>setPhase('scene')]}[phase];
  return <div className="portal-shell ambulance-shell"><PortalHeader view="ambulance" setView={setView}/><main className="ambulance-map"><LiveMap role="ambulance" routePhase={phase}/><div className="gps-status"><span className="demo-square"/> LOCATION PREVIEW <span>SAMPLE COORDINATES · NOT GPS</span></div><div className="mobile-map-top"><div><span className="demo-square"/> UNIT AMB–07 / DEMO</div><button aria-label="Call dispatch"><Phone size={18}/></button></div><section className="ambulance-sheet sheet-open"><div className="sheet-head"><div><div className="eyebrow"><span>01</span> {info.kicker}</div><h2>{info.title}</h2></div><span className={phase==='complete'?'enroute-pill complete-pill':'enroute-pill'}><i/> {phase==='complete'?'DELIVERED':phase==='hospital'||phase==='handover'?'TO HOSPITAL':'ACTIVE'}</span></div>{phase!=='complete'&&<div className="trip-progress" aria-label="Trip progress"><span className={phase==='hospital'||phase==='handover'?'trip-step done':'trip-step active'}>PICKUP</span><span className={phase==='handover'?'trip-step done':phase==='hospital'?'trip-step active':'trip-step'}>HOSPITAL</span><span className={phase==='handover'?'trip-step active':'trip-step'}>HANDOVER</span></div>}<div className="eta-band"><div><span>DEMO ETA</span><strong>{info.eta}</strong></div><div className="eta-divider"/><div className="destination-block"><span>DESTINATION</span><b>{info.destination}</b></div></div><div className={phase==='complete'?'dispatch-note success-note':'dispatch-note'}><div className="note-icon">{phase==='complete'?<Check size={17}/>:<Radio size={17}/>}</div><div><b>{phase==='complete'?'Delivery complete':'Incident · RG–2048'}</b><p>{info.note}</p></div>{phase!=='complete'&&<ArrowUpRight size={16}/>}</div><Button variant="primary" className="button-primary driver-phase-action" onClick={action[1]}>{phase==='complete'?<Check size={16}/>:<ArrowRight size={16}/>} {action[0]}</Button><div className="sheet-actions"><button className="action-button"><Phone size={16}/> Dispatch</button><button className="action-button emergency"><Siren size={16}/> Emergency</button></div><div className="gps-confirmation"><Wifi size={14}/> Demo coordinates only. Route progress changes when the driver confirms each handoff.</div></section></main></div>
}
function HospitalPortal({setView}){const [incoming,setIncoming]=useState(incidents.slice(0,2));return <div className="portal-shell hospital-shell"><PortalHeader view="hospital" setView={setView}/><main className="hospital-main"><section className="hospital-header"><div><div className="eyebrow"><span>01</span> EMERGENCY DEPARTMENT / MANIPAL</div><h1>Prepare for <em>arrival.</em></h1></div><div className="hospital-live"><span className="live-pulse"/> RECEIVING STATUS / SAMPLE <b>OPEN</b><button>Update availability <ChevronDown size={14}/></button></div></section><div className="hospital-workspace"><section className="incoming-column"><div className="column-head"><div><span className="eyebrow">INCOMING PATIENTS</span><h2>Arriving <b>02</b></h2></div><button className="quiet-filter">NEXT 30 MIN <ChevronDown size={14}/></button></div>{incoming.map((p,i)=><article key={p.id} className={`patient-card ${i===0?'priority-card':''}`}><div className="patient-card-top"><span className={`severity-pill ${p.severity.toLowerCase()}`}><i/> {p.severity}</span><span>{i===0?'ETA 04:18':'ETA 06:42'}</span></div><div className="patient-card-title"><div><span>{p.id} · {p.unit}</span><h3>{i===0?'Road collision':'Medical emergency'}</h3></div><span className="patient-count">{p.patients} <small>PT</small></span></div><p className="patient-route"><MapPin size={14}/>{p.location}</p><div className="capacity-row"><span>REPORTED NEED</span><b>{i===0?'Trauma team · 2 patients':'Emergency bay · 1 patient'}</b></div><div className="patient-actions"><button className="button-primary small">Prepare arrival <ArrowRight size={14}/></button><button className="icon-button"><Phone size={16}/></button></div></article>)}<div className="capacity-summary"><div className="capacity-summary-head"><span>DEPARTMENT READINESS</span><span>SAMPLE SNAPSHOT</span></div><div className="readiness-grid"><div><span>TRAUMA BAYS</span><b>03 <i>/ 05</i></b></div><div><span>EMERGENCY BEDS</span><b>08 <i>/ 14</i></b></div><div><span>ON-CALL TEAM</span><b className="ready"><i/> READY</b></div></div></div></section><section className="hospital-map-column"><div className="hospital-map-head"><div><span className="eyebrow">DEMO AMBULANCE MONITORING</span><h2>Units en route</h2></div><button className="map-expand"><ArrowUpRight size={16}/></button></div><div className="hospital-map"><LiveMap role="hospital"/><div className="unit-map-card"><div className="unit-icon"><Truck size={18}/></div><div><span>AMB–07 · RG–2048</span><b>Arriving in 04:18</b></div><span className="live-pulse"/></div></div><div className="hospital-unit-list"><div><span className="unit-indicator moving"/><b>AMB–07</b><span>Road collision</span><strong>04:18</strong></div><div><span className="unit-indicator moving"/><b>AMB–12</b><span>Medical emergency</span><strong>06:42</strong></div><div><span className="unit-indicator scene"/><b>AMB–03</b><span>At scene · rollover</span><strong>—</strong></div></div></section></div></main></div>}

function App(){const [view,setView]=useState('home');useEffect(()=>{document.body.dataset.view=view;window.scrollTo(0,0)},[view]);return <>{view==='home'&&<Header view={view} setView={setView}/ >}{view==='home'?<Landing setView={setView}/>:view==='command'?<CommandPortal setView={setView}/>:view==='ambulance'?<AmbulancePortal setView={setView}/>:<HospitalPortal setView={setView}/>}</>}

createRoot(document.getElementById('root')).render(<App/>);
