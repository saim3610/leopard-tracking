const form = document.querySelector('#trackForm');
const input = document.querySelector('#trackingInput');
const result = document.querySelector('#result');
const loader = document.querySelector('#loader');

function esc(v){return String(v ?? 'N/A').replace(/[&<>'"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));}
function detailCard(label, value){return `<div class="mini"><b>${label}</b><span>${esc(value)}</span></div>`;}
function render(data){
  const d = data.shipment_detail || {};
  const history = Array.isArray(data.history) ? data.history : [];
  result.classList.add('show');
  result.innerHTML = `
    <div class="card">
      <span class="statusPill">${esc(data.current_status || 'Tracking Found')}</span>
      <h2 style="margin:14px 0 6px">Tracking Result: ${esc(data.tracking_number)}</h2>
      <p style="color:#667085;margin-top:0">Merged result from available tracking APIs. If one source is slow, the page still returns available data.</p>
      <div class="summary">
        ${detailCard('Origin', d.origin)}
        ${detailCard('Destination', d.destination)}
        ${detailCard('Booking Date', d.booking_date)}
        ${detailCard('Pieces', d.pieces)}
        ${detailCard('Shipper', d.shipper)}
        ${detailCard('Consignee', d.consignee)}
        ${detailCard('Reference No', d.reference_no)}
        ${detailCard('API Sources', `API1: ${data.sources?.api1 || 'N/A'} | API2: ${data.sources?.api2 || 'N/A'}`)}
      </div>
      <h3>Shipment History</h3>
      <div class="timeline">
        ${history.length ? history.map(x=>`<div class="titem"><strong>${esc(x.date)}</strong><p>${esc(x.detail)}</p></div>`).join('') : '<p>No history found yet.</p>'}
      </div>
    </div>`;
}
function renderError(msg){result.classList.add('show');result.innerHTML=`<div class="card"><h2>No record found</h2><p>${esc(msg || 'Please check your tracking number and try again.')}</p></div>`;}
if(form){
  form.addEventListener('submit', async e=>{
    e.preventDefault();
    const tracking = input.value.trim();
    if(tracking.length < 5) return renderError('Please enter a valid consignment number.');
    loader.classList.add('show'); result.classList.remove('show');
    try{
      const res = await fetch(`/api/track?tracking=${encodeURIComponent(tracking)}`);
      const data = await res.json();
      if(!res.ok || data.status !== 'success') renderError(data.message);
      else render(data);
    }catch(err){renderError('Tracking service is not responding. Please try again.');}
    finally{loader.classList.remove('show');}
  });
}
