const offices = [
  { city: 'Karachi', province: 'Sindh', type: 'Head Office', address: 'Office No. 19-F, Block-6, P.E.C.H.S, Karachi, Pakistan', phone: '(021) 111-300-786', whatsapp: '0345-5367273', email: 'customerservice@leopardscourier.com' },
  { city: 'Sukkur', province: 'Sindh', type: 'Zonal Office', address: '100 Feet Road, Near IBA University, Sukkur', phone: '(021) 111-300-786', whatsapp: '0345-5367273', email: 'customerservice@leopardscourier.com' },
  { city: 'Hyderabad', province: 'Sindh', type: 'Zonal Office', address: 'Plot A-51/B Auto Bhan Road, Near Mohammadi Mor Badin Stop Road, Hyderabad', phone: '(021) 111-300-786', whatsapp: '0345-5367273', email: 'customerservice@leopardscourier.com' },
  { city: 'Multan', province: 'Punjab', type: 'Zonal Office', address: '516, Railway Road, Near Chowk Aziz Hotel, Multan', phone: '(021) 111-300-786', whatsapp: '0345-5367273', email: 'customerservice@leopardscourier.com' },
  { city: 'Gujranwala', province: 'Punjab', type: 'Zonal Office', address: 'Inside G-Magnolia Town, Main Gate, GT Road, Near Chanda Qila, Gujranwala', phone: '(021) 111-300-786', whatsapp: '0345-5367273', email: 'customerservice@leopardscourier.com' },
  { city: 'Peshawar', province: 'KPK', type: 'Zonal Office', address: 'Near Hino Showroom, Ring Road, Peshawar', phone: '(021) 111-300-786', whatsapp: '0345-5367273', email: 'customerservice@leopardscourier.com' },
  { city: 'Quetta', province: 'Balochistan', type: 'Zonal Office', address: 'Opposite Arbab CNG Pump, Spini Road, Quetta', phone: '(021) 111-300-786', whatsapp: '0345-5367273', email: 'customerservice@leopardscourier.com' },
  { city: 'Lahore', province: 'Punjab', type: 'City Help Card', address: 'Use official Leopards locate page to confirm the nearest Lahore express center before visiting.', phone: '(021) 111-300-786', whatsapp: '0345-5367273', email: 'customerservice@leopardscourier.com' },
  { city: 'Islamabad', province: 'Islamabad', type: 'City Help Card', address: 'Use official Leopards locate page to confirm the nearest Islamabad express center before visiting.', phone: '(021) 111-300-786', whatsapp: '0345-5367273', email: 'customerservice@leopardscourier.com' },
  { city: 'Rawalpindi', province: 'Punjab', type: 'City Help Card', address: 'Use official Leopards locate page to confirm the nearest Rawalpindi express center before visiting.', phone: '(021) 111-300-786', whatsapp: '0345-5367273', email: 'customerservice@leopardscourier.com' },
  { city: 'Faisalabad', province: 'Punjab', type: 'City Help Card', address: 'Use official Leopards locate page to confirm the nearest Faisalabad express center before visiting.', phone: '(021) 111-300-786', whatsapp: '0345-5367273', email: 'customerservice@leopardscourier.com' },
  { city: 'Sialkot', province: 'Punjab', type: 'City Help Card', address: 'Use official Leopards locate page to confirm the nearest Sialkot express center before visiting.', phone: '(021) 111-300-786', whatsapp: '0345-5367273', email: 'customerservice@leopardscourier.com' }
];

const grid = document.querySelector('#officeGrid');
const q = document.querySelector('#officeSearch');
const z = document.querySelector('#zoneFilter');
const count = document.querySelector('#officeCount');

function esc(v) {
  return String(v ?? '').replace(/[&<>'"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[c]));
}

function renderOffices() {
  const text = (q?.value || '').toLowerCase().trim();
  const province = z?.value || '';
  const filtered = offices.filter(o => {
    const haystack = [o.city, o.province, o.type, o.address, o.phone].join(' ').toLowerCase();
    return (!province || o.province === province) && haystack.includes(text);
  });

  if (count) count.textContent = `${filtered.length} office cards found`;

  grid.innerHTML = filtered.map(o => `
    <article class="officeCard">
      <div class="officeIcon">${esc(o.city.slice(0, 1))}</div>
      <div class="officeBody">
        <span class="officeTag">${esc(o.province)} • ${esc(o.type)}</span>
        <h3>${esc(o.city)}</h3>
        <p>${esc(o.address)}</p>
        <div class="officeMeta">
          <a href="tel:${esc(o.phone.replace(/[^0-9+]/g, ''))}">Call: ${esc(o.phone)}</a>
          <a href="https://wa.me/92${esc(o.whatsapp.replace(/^0/, '').replace(/[^0-9]/g, ''))}" target="_blank" rel="noopener">WhatsApp: ${esc(o.whatsapp)}</a>
          <a href="mailto:${esc(o.email)}">${esc(o.email)}</a>
        </div>
      </div>
    </article>
  `).join('') || '<div class="emptyState">No office found. Try another city or province.</div>';
}

if (grid) {
  q?.addEventListener('input', renderOffices);
  z?.addEventListener('change', renderOffices);
  renderOffices();
}
