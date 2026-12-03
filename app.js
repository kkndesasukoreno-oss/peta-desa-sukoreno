// PETA ADMINISTRASI DESA SUKORENO
// Koordinat marker berikut masih berupa titik awal perkiraan. Verifikasi GPS diperlukan.
const villageCenter=[-8.247449,113.3883084];
const places=[
{id:"goa",name:"Goa Maria",type:"Gereja",icon:"⛪",coords:[-8.2510,113.3850],image:"assets/goa-maria.jpg",desc:"Goa Maria, lokasi ziarah sebagaimana ditunjukkan pada foto."},
{id:"baitur",name:"Masjid Baitur Rohman",type:"Masjid",icon:"🕌",coords:[-8.2510,113.3890],image:"assets/masjid-baitur-rohman.jpg",desc:"Masjid Baitur Rohman Desa Sukoreno."},
{id:"sanggar",name:"Sanggar Candi Budaya",type:"Sanggar",icon:"🏛️",coords:[-8.2448,113.3890],image:"assets/sanggar-candi-budaya.jpg",desc:"Sanggar Candi Budaya Desa Sukoreno."},
{id:"swasty",name:"Pura Swasty Dharma",type:"Pura",icon:"🛕",coords:[-8.2492,113.3845],image:"assets/pura-swasty-dharma.jpg",desc:"Pura Swasty Dharma Desa Sukoreno."},
{id:"balai",name:"Balai Desa Sukoreno",type:"Balai desa",icon:"🏢",coords:[-8.2464,113.3920],image:"assets/balai-desa.jpg",desc:"Pusat pelayanan dan pemerintahan Desa Sukoreno."},
{id:"attaqwa",name:"Masjid At-Taqwa",type:"Masjid",icon:"🕌",coords:[-8.2480,113.3921],image:"assets/masjid-at-taqwa.jpg",desc:"Masjid At-Taqwa Desa Sukoreno."},
{id:"reco",name:"Reco",type:"Tempat penting",icon:"📍",coords:[-8.2458,113.3857],image:"assets/reco.jpg",desc:"Penanda lokasi Reco sebagaimana ditampilkan pada foto."},
{id:"perwitosari",name:"Pura Perwitosari",type:"Pura",icon:"🛕",coords:[-8.2512,113.3922],image:"assets/pura-perwitosari.jpg",desc:"Pura Perwitosari Desa Sukoreno."}
];
const map=L.map("map",{zoomControl:true,scrollWheelZoom:true}).setView(villageCenter,15);
L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:"Tiles &copy; Esri"}).addTo(map);
const markerById={};
function routeUrl(p){const destination=`${p.name}, Desa Sukoreno, Kecamatan Umbulsari, Kabupaten Jember, Jawa Timur`;return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}&travelmode=driving`;}
function markerIcon(p){return L.divIcon({className:"",html:`<div class="custom-marker"><span>${p.icon}</span></div>`,iconSize:[38,38],iconAnchor:[19,36],popupAnchor:[0,-34]});}
function popupHtml(p){return `<div class="popup-card"><img src="${p.image}" alt="${p.name}"><div class="popup-copy"><h3>${p.name}</h3><p>${p.desc}</p><span class="popup-tag">${p.type}</span><a class="route-button" href="${routeUrl(p)}" target="_blank" rel="noopener noreferrer">↗ Buka Rute di Google Maps</a></div></div>`;}
places.forEach(p=>{const m=L.marker(p.coords,{icon:markerIcon(p),title:p.name}).addTo(map);m.bindPopup(popupHtml(p),{maxWidth:270});markerById[p.id]=m;});
document.getElementById("placeCount").textContent=`${places.length} lokasi`;
const list=document.getElementById("placeList");
list.innerHTML=places.map(p=>`<div class="place-item"><button class="place-row" data-id="${p.id}" type="button"><span class="place-emoji">${p.icon}</span><span><strong>${p.name}</strong><small>${p.type}</small></span></button><a class="route-link" href="${routeUrl(p)}" target="_blank" rel="noopener noreferrer" aria-label="Buka rute ke ${p.name}" title="Buka rute di Google Maps">↗</a></div>`).join("");
list.addEventListener("click",e=>{const row=e.target.closest("[data-id]");if(!row)return;const p=places.find(x=>x.id===row.dataset.id);map.flyTo(p.coords,17,{duration:1.1});markerById[p.id].openPopup();});
document.getElementById("homeBtn").addEventListener("click",()=>map.flyTo(villageCenter,15,{duration:1}));
function showToast(s){const t=document.getElementById("toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),3200);}
async function loadVillageBoundary(){
 const status=document.getElementById("boundaryStatus"),bbox=[113.34,-8.29,113.43,-8.20].join(",");
 const params=new URLSearchParams({where:"namobj='Sukoreno'",geometry:bbox,geometryType:"esriGeometryEnvelope",inSR:"4326",spatialRel:"esriSpatialRelIntersects",outFields:"*",returnGeometry:"true",outSR:"4326",f:"geojson"});
 const url="https://kspservices.big.go.id/satupeta/rest/services/PUBLIK/BATAS_WILAYAH/MapServer/4/query?"+params.toString();
 try{const r=await fetch(url);if(!r.ok)throw Error("Layanan BIG tidak merespons");const geo=await r.json();if(!geo.features?.length)throw Error("Polygon tidak ditemukan");
  const ranked=geo.features.map(f=>({f,d:L.geoJSON(f).getBounds().getCenter().distanceTo(L.latLng(villageCenter))})).sort((a,b)=>a.d-b.d);
  const boundary=L.geoJSON(ranked[0].f,{style:{color:"#e32929",weight:5,dashArray:"10 8",lineCap:"butt",opacity:1,fillColor:"#e7a19a",fillOpacity:.12}}).addTo(map);
  boundary.bindPopup("<b>Batas administrasi</b>");map.fitBounds(boundary.getBounds(),{padding:[28,28]});status.textContent="Batas Desa Sukoreno dimuat dari layanan BIG";
 }catch(err){console.warn(err);status.textContent="Data polygon batas belum tersedia";showToast("Garis batas belum termuat. Periksa koneksi atau masukkan GeoJSON resmi desa.");}
}
loadVillageBoundary();
