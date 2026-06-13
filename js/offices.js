const offices = [
  {city:'Karachi', zone:'Sindh', name:'Head Office', address:'Office No. 19-F, Block-6, P.E.C.H.S, Karachi, Pakistan', phone:'021-111-300-786'},
  {city:'Lahore', zone:'Punjab', name:'Lahore Office', address:'Main Lahore service area. Replace with verified branch address.', phone:'042-111-300-786'},
  {city:'Islamabad', zone:'Islamabad', name:'Islamabad Office', address:'Islamabad service area. Replace with verified branch address.', phone:'051-111-300-786'},
  {city:'Rawalpindi', zone:'Punjab', name:'Rawalpindi Office', address:'Rawalpindi service area. Replace with verified branch address.', phone:'111-300-786'},
  {city:'Faisalabad', zone:'Punjab', name:'Faisalabad Office', address:'Faisalabad service area. Replace with verified branch address.', phone:'111-300-786'},
  {city:'Multan', zone:'Punjab', name:'Multan Office', address:'Multan service area. Replace with verified branch address.', phone:'111-300-786'},
  {city:'Peshawar', zone:'KPK', name:'Peshawar Office', address:'Peshawar service area. Replace with verified branch address.', phone:'111-300-786'},
  {city:'Quetta', zone:'Balochistan', name:'Quetta Zonal Office', address:'Opposite Arbab CNG Pump, Spini Road, Quetta', phone:'021-111-300-786'},
  {city:'Sukkur', zone:'Sindh', name:'Sukkur Zonal Office', address:'100 Feet Road, Near IBA University, Sukkur', phone:'021-111-300-786'},
  {city:'Gujranwala', zone:'Punjab', name:'Gujranwala Office', address:'Gujranwala service area. Replace with verified branch address.', phone:'111-300-786'},
  {city:'Sialkot', zone:'Punjab', name:'Sialkot Office', address:'Sialkot service area. Replace with verified branch address.', phone:'111-300-786'},
  {city:'Hyderabad', zone:'Sindh', name:'Hyderabad Office', address:'Hyderabad service area. Replace with verified branch address.', phone:'111-300-786'}
];
const grid = document.querySelector('#officeGrid');
const q = document.querySelector('#officeSearch');
const z = document.querySelector('#zoneFilter');
function renderOffices(){
  const text = (q.value || '').toLowerCase();
  const zone = z.value;
  const filtered = offices.filter(o => (!zone || o.zone === zone) && [o.city,o.zone,o.name,o.address].join(' ').toLowerCase().includes(text));
  grid.innerHTML = filtered.map(o => `<div class="card"><h3>${o.city} - ${o.name}</h3><p><strong>Address:</strong> ${o.address}</p><p><strong>Phone:</strong> ${o.phone}</p><p><strong>Region:</strong> ${o.zone}</p></div>`).join('') || '<div class="card"><h3>No office found</h3><p>Try another city name.</p></div>';
}
if(grid){q.addEventListener('input',renderOffices);z.addEventListener('change',renderOffices);renderOffices();}
