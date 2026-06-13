const form = document.querySelector('#trackForm');
const input = document.querySelector('#trackingInput');
const result = document.querySelector('#result');
const loader = document.querySelector('#loader');

function esc(v) {
  return String(v ?? 'N/A').replace(/[&<>'"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[c]));
}

function isNA(value) {
  const v = String(value ?? '').trim().toLowerCase();
  return !v || v === 'n/a' || v === '-' || v === 'null' || v === 'undefined';
}

function cleanInput(value) {
  return String(value || '').trim().replace(/[^a-zA-Z0-9-]/g, '').toUpperCase();
}

function detailCard(label, value) {
  const display = isNA(value) ? 'Not available' : value;
  return `<div class="mini"><b>${label}</b><span>${esc(display)}</span></div>`;
}

function statusClass(status = '') {
  const s = status.toLowerCase();
  if (s.includes('deliver')) return 'delivered';
  if (s.includes('dispatch') || s.includes('transit') || s.includes('route')) return 'moving';
  if (s.includes('pick') || s.includes('book')) return 'booked';
  return 'found';
}

function render(data) {
  const d = data.shipment_detail || {};
  const history = Array.isArray(data.history) ? data.history : [];
  const currentStatus = data.current_status || 'Tracking Found';

  result.classList.add('show');
  result.innerHTML = `
    <div class="resultCard">
      <div class="resultTop">
        <div>
          <span class="statusPill ${statusClass(currentStatus)}">${esc(currentStatus)}</span>
          <h2>Tracking Result</h2>
          <p>Consignment Number: <strong>${esc(data.tracking_number)}</strong></p>
        </div>
        <div class="checkedBox">
          <small>Last checked</small>
          <strong>${new Date().toLocaleString()}</strong>
        </div>
      </div>

      <div class="summary">
        ${detailCard('Origin', d.origin)}
        ${detailCard('Destination', d.destination)}
        ${detailCard('Booking Date', d.booking_date)}
        ${detailCard('Pieces', d.pieces)}
        ${detailCard('Shipper', d.shipper)}
        ${detailCard('Consignee', d.consignee)}
        ${detailCard('Reference No', d.reference_no)}
        ${detailCard('Tracking Source', 'API 1')}
      </div>

      <div class="historyHead">
        <h3>Shipment History</h3>
        <span>${history.length} update${history.length === 1 ? '' : 's'}</span>
      </div>
      <div class="timeline">
        ${history.length ? history.map((x, index) => `
          <div class="titem ${index === 0 ? 'latest' : ''}">
            <strong>${esc(x.date)}</strong>
            <p>${esc(x.detail)}</p>
          </div>
        `).join('') : '<div class="emptyState">No shipment history found yet.</div>'}
      </div>
    </div>`;
}

function renderError(msg) {
  result.classList.add('show');
  result.innerHTML = `
    <div class="resultCard errorCard">
      <h2>No record found</h2>
      <p>${esc(msg || 'Please check your tracking number and try again.')}</p>
      <div class="hintBox">Make sure there are no spaces or extra symbols in the consignment number.</div>
    </div>`;
}

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const tracking = cleanInput(input.value);
    input.value = tracking;

    if (tracking.length < 5) return renderError('Please enter a valid consignment number.');

    loader.classList.add('show');
    result.classList.remove('show');
    result.innerHTML = '';

    try {
      const res = await fetch(`/api/track?tracking=${encodeURIComponent(tracking)}`);
      const data = await res.json();
      if (!res.ok || data.status !== 'success') renderError(data.message);
      else render(data);
    } catch (err) {
      renderError('Tracking service is not responding. Please try again.');
    } finally {
      loader.classList.remove('show');
    }
  });
}
