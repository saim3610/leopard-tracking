const API_1 = 'https://wordpress-1566035-6455822.cloudwaysapps.com/api/lcs-track.php?tracking=';
const API_2 = 'https://wordpress-1566035-6455822.cloudwaysapps.com/api/lcs-track2.php?tracking=';

function cleanTracking(value = '') {
  return String(value).trim().replace(/[^a-zA-Z0-9-]/g, '').slice(0, 40);
}

async function fetchWithTimeout(url, ms = 9000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { 'accept': 'application/json' } });
    const text = await res.text();
    try { return JSON.parse(text); } catch { return { status: 'error', raw: text }; }
  } catch (error) {
    return { status: 'error', error: error.name === 'AbortError' ? 'timeout' : error.message };
  } finally {
    clearTimeout(timer);
  }
}

function normalizeHistory(history = []) {
  if (!Array.isArray(history)) return [];
  return history
    .map(item => ({
      date: item.date || item.datetime || item.time || item.Date || 'N/A',
      detail: item.detail || item.status || item.message || item.Detail || 'Tracking update'
    }))
    .filter(item => item.detail && item.detail !== 'N/A');
}

function uniqueHistory(items) {
  const seen = new Set();
  return items.filter(item => {
    const key = `${item.date}|${item.detail}`.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function mergeResponses(a, b, tracking) {
  const shipmentA = a?.shipment_detail || {};
  const shipmentB = b?.shipment_detail || {};
  const pick = (...vals) => vals.find(v => v && v !== 'N/A' && v !== '-' && v !== 'null') || 'N/A';

  return {
    status: (a?.status === 'success' || b?.status === 'success') ? 'success' : 'error',
    tracking_number: pick(a?.tracking_number, b?.tracking_number, tracking),
    current_status: pick(a?.current_status, b?.current_status, a?.status_text, b?.status_text),
    shipment_detail: {
      origin: pick(shipmentA.origin, shipmentB.origin),
      destination: pick(shipmentA.destination, shipmentB.destination),
      shipper: pick(shipmentA.shipper, shipmentB.shipper),
      consignee: pick(shipmentA.consignee, shipmentB.consignee),
      reference_no: pick(shipmentA.reference_no, shipmentB.reference_no),
      booking_date: pick(shipmentA.booking_date, shipmentB.booking_date),
      pieces: pick(shipmentA.pieces, shipmentB.pieces)
    },
    history: uniqueHistory([...normalizeHistory(a?.history), ...normalizeHistory(b?.history)]),
    sources: {
      api1: a?.status || 'unknown',
      api2: b?.status || 'unknown'
    }
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  const tracking = cleanTracking(req.query.tracking || '');
  if (!tracking || tracking.length < 5) {
    return res.status(400).json({ status: 'error', message: 'Please enter a valid Leopard tracking number.' });
  }

  const [api1, api2] = await Promise.all([
    fetchWithTimeout(API_1 + encodeURIComponent(tracking)),
    fetchWithTimeout(API_2 + encodeURIComponent(tracking))
  ]);

  const merged = mergeResponses(api1, api2, tracking);
  if (merged.status !== 'success') {
    return res.status(404).json({ ...merged, message: 'No record found or tracking service is not responding.' });
  }

  return res.status(200).json(merged);
}
