const API_1 = 'https://wordpress-1566035-6455822.cloudwaysapps.com/api/lcs-track.php?tracking=';

function cleanTracking(value = '') {
  return String(value)
    .trim()
    .replace(/[^a-zA-Z0-9-]/g, '')
    .toUpperCase()
    .slice(0, 40);
}

function isEmpty(value) {
  const v = String(value ?? '').trim();
  return !v || v === '-' || v.toLowerCase() === 'n/a' || v.toLowerCase() === 'null' || v.toLowerCase() === 'undefined';
}

function pick(value, fallback = 'N/A') {
  return isEmpty(value) ? fallback : String(value).trim();
}

async function fetchJsonWithTimeout(url, ms = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        accept: 'application/json,text/plain,*/*',
        'user-agent': 'LeopardTrackPro/1.0'
      }
    });

    const body = await response.text();
    let parsed;
    try {
      parsed = JSON.parse(body);
    } catch {
      parsed = { status: 'error', message: 'Tracking API returned an invalid response.' };
    }

    if (!response.ok) {
      return { status: 'error', message: `Tracking API error ${response.status}.`, raw: parsed };
    }

    return parsed;
  } catch (error) {
    return {
      status: 'error',
      message: error.name === 'AbortError'
        ? 'Tracking service timed out. Please try again.'
        : 'Tracking service is not responding right now.'
    };
  } finally {
    clearTimeout(timer);
  }
}

function normalizeHistory(history = []) {
  if (!Array.isArray(history)) return [];

  const seen = new Set();
  return history
    .map((item) => {
      const date = pick(item?.date || item?.datetime || item?.time || item?.Date, 'N/A');
      const detail = pick(item?.detail || item?.status || item?.message || item?.Detail, 'Tracking update');
      return { date, detail };
    })
    .filter((item) => !isEmpty(item.detail))
    .filter((item) => {
      const key = `${item.date}|${item.detail}`.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function normalizeApiOne(data, tracking) {
  const shipment = data?.shipment_detail || {};
  const history = normalizeHistory(data?.history);
  const status = String(data?.status || '').toLowerCase();
  const hasUsefulData = status === 'success' || history.length > 0 || !isEmpty(data?.current_status);

  if (!hasUsefulData) {
    return {
      status: 'error',
      tracking_number: tracking,
      message: pick(data?.message, 'No record found. Please check your Leopard tracking number.')
    };
  }

  return {
    status: 'success',
    tracking_number: pick(data?.tracking_number, tracking),
    current_status: pick(data?.current_status || data?.status_text, 'Tracking Found'),
    shipment_detail: {
      origin: pick(shipment.origin),
      destination: pick(shipment.destination),
      shipper: pick(shipment.shipper),
      consignee: pick(shipment.consignee),
      reference_no: pick(shipment.reference_no),
      booking_date: pick(shipment.booking_date),
      pieces: pick(shipment.pieces)
    },
    history,
    last_checked: new Date().toISOString()
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 's-maxage=20, stale-while-revalidate=60');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ status: 'error', message: 'Only GET requests are allowed.' });

  const tracking = cleanTracking(req.query.tracking || '');
  if (!tracking || tracking.length < 5) {
    return res.status(400).json({ status: 'error', message: 'Please enter a valid Leopard tracking number.' });
  }

  const apiData = await fetchJsonWithTimeout(API_1 + encodeURIComponent(tracking));
  const normalized = normalizeApiOne(apiData, tracking);

  if (normalized.status !== 'success') {
    return res.status(404).json(normalized);
  }

  return res.status(200).json(normalized);
}
