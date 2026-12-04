(() => {
const STARTER_DATABASE = {
  "materials": [
    {
      "id": "pcb",
      "name": "PCB",
      "classification": "Electronic circuit boards"
    },
    {
      "id": "cable",
      "name": "Cable",
      "classification": "Insulated wires and cables"
    },
    {
      "id": "aluminium",
      "name": "Aluminium",
      "classification": "Non-ferrous metal"
    },
    {
      "id": "battery",
      "name": "Battery",
      "classification": "Energy storage item"
    }
  ],
  "prices": {
    "currency": "INR",
    "ratesPerKg": {
      "PCB": 600,
      "Cable": 450,
      "Aluminium": 150,
      "Battery": 100
    },
    "history": {
      "PCB": [
        {
          "date": "2026-09-01",
          "rate": 570
        },
        {
          "date": "2026-10-01",
          "rate": 585
        },
        {
          "date": "2026-11-01",
          "rate": 600
        }
      ],
      "Cable": [
        {
          "date": "2026-09-01",
          "rate": 430
        },
        {
          "date": "2026-10-01",
          "rate": 440
        },
        {
          "date": "2026-11-01",
          "rate": 450
        }
      ],
      "Aluminium": [
        {
          "date": "2026-09-01",
          "rate": 140
        },
        {
          "date": "2026-10-01",
          "rate": 145
        },
        {
          "date": "2026-11-01",
          "rate": 150
        }
      ],
      "Battery": [
        {
          "date": "2026-09-01",
          "rate": 90
        },
        {
          "date": "2026-10-01",
          "rate": 95
        },
        {
          "date": "2026-11-01",
          "rate": 100
        }
      ]
    },
    "notice": "Illustrative sample prices. These are not live market rates."
  },
  "recyclers": [
    {
      "id": "GREEN-01",
      "company": "GreenCycle Recycling",
      "username": "greencycle",
      "password": "123456",
      "materials": [
        "PCB",
        "Cable",
        "Aluminium"
      ],
      "sampleRates": {
        "PCB": 600,
        "Cable": 450,
        "Aluminium": 150
      },
      "serviceAreas": [
        "Pune",
        "Pimpri-Chinchwad"
      ],
      "authorization": "Sample listing · not independently verified"
    },
    {
      "id": "ECO-01",
      "company": "EcoScrap Solutions",
      "username": "ecoscrap",
      "password": "123456",
      "materials": [
        "PCB",
        "Cable",
        "Battery"
      ],
      "sampleRates": {
        "PCB": 590,
        "Cable": 440,
        "Battery": 100
      },
      "serviceAreas": [
        "Nagpur",
        "Wardha"
      ],
      "authorization": "Sample listing · not independently verified"
    },
    {
      "id": "METRO-01",
      "company": "Metro Recyclers",
      "username": "metrorecyclers",
      "password": "123456",
      "materials": [
        "PCB",
        "Cable",
        "Aluminium",
        "Battery"
      ],
      "sampleRates": {
        "PCB": 580,
        "Cable": 430,
        "Aluminium": 145,
        "Battery": 95
      },
      "serviceAreas": [
        "Mumbai",
        "Thane"
      ],
      "authorization": "Sample listing · not independently verified"
    }
  ],
  "collectors": [{
    "id": "COL-001",
    "name": "Kabadiwala Demonstration Account",
    "username": "kabadiwala01",
    "password": "123456",
    "upiId": "kabadiwala@upi",
    "upiMobile": ""}],"transactions": [
    {
      "lotId": "KC-DEMO-1001",
      "collectorId": "COL-001",
      "collectorName": "Kabadiwala Demonstration Account",
      "recyclerId": "GREEN-01",
      "recyclerCompany": "GreenCycle Recycling",
      "material": "Cable",
      "weight": 3,
      "photoReference": "",
      "photoData": "",
      "requestedPrice": 1350,
      "acceptedPrice": 1200,
      "requestStatus": "Accepted",
      "handoverStatus": "Handover Confirmed",
      "paymentStatus": "Paid",
      "transactionStatus": "Completed",
      "latitude": 18.5204,
      "longitude": 73.8567,
      "submittedAt": "2026-11-05T10:15:00+05:30",
      "collectionAt": "2026-11-05T10:15:00+05:30",
      "handoverAt": "2026-11-06T11:00:00+05:30",
      "paymentAt": "2026-11-06T11:20:00+05:30",
      "upiId": "kabadiwala@upi",
      "upiMobile": "",
      "requestHistory": [
        {
          "status": "Submitted",
          "price": 1350,
          "at": "2026-11-05T10:15:00+05:30",
          "note": "Initial request"
        },
        {
          "status": "Accepted",
          "price": 1200,
          "at": "2026-11-05T15:10:00+05:30",
          "note": "Accepted price"
        },
        {
          "status": "Handover Confirmed",
          "price": 1200,
          "at": "2026-11-06T11:00:00+05:30",
          "note": "Sample handover"
        },
        {
          "status": "Paid",
          "price": 1200,
          "at": "2026-11-06T11:20:00+05:30",
          "note": "Manually marked in demonstration"
        }
      ]
    },
    {
      "lotId": "KC-DEMO-1002",
      "collectorId": "COL-001",
      "collectorName": "Kabadiwala Demonstration Account",
      "recyclerId": "ECO-01",
      "recyclerCompany": "EcoScrap Solutions",
      "material": "PCB",
      "weight": 2.5,
      "photoReference": "",
      "photoData": "",
      "requestedPrice": 1800,
      "acceptedPrice": null,
      "requestStatus": "Declined",
      "handoverStatus": "Handover Pending",
      "paymentStatus": "Not Paid",
      "transactionStatus": "Open",
      "latitude": 21.1458,
      "longitude": 79.0882,
      "submittedAt": "2026-11-12T09:30:00+05:30",
      "collectionAt": "2026-11-12T09:30:00+05:30",
      "handoverAt": "",
      "paymentAt": "",
      "upiId": "",
      "upiMobile": "",
      "requestHistory": [
        {
          "status": "Submitted",
          "price": 1800,
          "at": "2026-11-12T09:30:00+05:30",
          "note": "Initial request"
        },
        {
          "status": "Declined",
          "price": 1800,
          "at": "2026-11-12T10:20:00+05:30",
          "note": "Sample declined; price can be revised"
        }
      ]
    },
    {
      "lotId": "KC-DEMO-1003",
      "collectorId": "COL-001",
      "collectorName": "Kabadiwala Demonstration Account",
      "recyclerId": "METRO-01",
      "recyclerCompany": "Metro Recyclers",
      "material": "Battery",
      "weight": 4,
      "photoReference": "",
      "photoData": "",
      "requestedPrice": 400,
      "acceptedPrice": null,
      "requestStatus": "Submitted",
      "handoverStatus": "Handover Pending",
      "paymentStatus": "Not Paid",
      "transactionStatus": "Open",
      "latitude": 19.076,
      "longitude": 72.8777,
      "submittedAt": "2026-11-18T13:45:00+05:30",
      "collectionAt": "2026-11-18T13:45:00+05:30",
      "handoverAt": "",
      "paymentAt": "",
      "upiId": "",
      "upiMobile": "",
      "requestHistory": [
        {
          "status": "Submitted",
          "price": 400,
          "at": "2026-11-18T13:45:00+05:30",
          "note": "Initial request"
        }
      ]
    }
  ],
  "traceability": [
    {
      "lotId": "KC-DEMO-1001",
      "latitude": 18.5204,
      "longitude": 73.8567,
      "collectionAt": "2026-11-05T10:15:00+05:30",
      "handoverAt": "2026-11-06T11:00:00+05:30",
      "handoverStatus": "Handover Confirmed"
    },
    {
      "lotId": "KC-DEMO-1002",
      "latitude": 21.1458,
      "longitude": 79.0882,
      "collectionAt": "2026-11-12T09:30:00+05:30",
      "handoverAt": "",
      "handoverStatus": "Handover Pending"
    },
    {
      "lotId": "KC-DEMO-1003",
      "latitude": 19.076,
      "longitude": 72.8777,
      "collectionAt": "2026-11-18T13:45:00+05:30",
      "handoverAt": "",
      "handoverStatus": "Handover Pending"
    }
  ]
};
const DB_KEY = 'kabadiwala-connect-portal-v1';
const SESSION_KEY = 'kabadiwala-connect-session-v1';
const DRAFT_KEY = 'kabadiwala-connect-draft-v1';
const UPI_KEY = 'kabadiwala-connect-upi-v1';

const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

async function loadJsonDatasets() {
  const files = ['materials', 'prices', 'recyclers', 'collectors', 'transactions', 'traceability'];
  const values = await Promise.all(files.map(async (name) => {
    const response = await fetch(`data/${name}.json`);
    if (!response.ok) throw new Error(`Could not load data/${name}.json.`);
    return response.json();
  }));
  return Object.fromEntries(files.map((name, index) => [name, values[index]]));
}

async function loadDatabase() {
  let db = null;
  const saved = localStorage.getItem(DB_KEY);
  if (saved) {
    try { db = JSON.parse(saved); } catch { localStorage.removeItem(DB_KEY); }
  }
  if (!db) db = location.protocol === 'file:' ? STARTER_DATABASE : await loadJsonDatasets();

  // Repair arrays collapsed to a single object in earlier direct-file builds.
  for (const key of ['materials', 'recyclers', 'collectors', 'transactions', 'traceability']) {
    if (!Array.isArray(db[key])) db[key] = db[key] == null ? [] : [db[key]];
  }
  saveDatabase(db);
  return db;
}

function saveDatabase(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}

function requireRole(role) {
  const session = getSession();
  if (!session || session.role !== role) {
    location.replace('index.html?message=Please%20log%20in%20with%20the%20correct%20account.');
    return null;
  }
  return session;
}

function logout() {
  localStorage.removeItem(SESSION_KEY);
  location.href = 'index.html?message=You%20have%20logged%20out.';
}

function makeMapsLink(tx) {
  if (!Number.isFinite(Number(tx.latitude)) || !Number.isFinite(Number(tx.longitude))) return '';
  return `https://www.google.com/maps?q=${encodeURIComponent(tx.latitude)},${encodeURIComponent(tx.longitude)}`;
}

function dateLabel(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('en-IN');
}

function completionStatus(tx) {
  return tx.requestStatus === 'Accepted' && tx.handoverStatus === 'Handover Confirmed' && tx.paymentStatus === 'Paid'
    ? 'Completed'
    : 'Open';
}

function appendHistory(tx, status, note = '') {
  tx.requestHistory ||= [];
  tx.requestHistory.push({ status, price: tx.acceptedPrice ?? tx.requestedPrice, at: new Date().toISOString(), note });
}

function safeParseJson(text) {
  try { return JSON.parse(text); } catch { return null; }
}


window.KabadiwalaShared = { DB_KEY, SESSION_KEY, DRAFT_KEY, UPI_KEY, money, escapeHtml, loadDatabase, saveDatabase, getSession, requireRole, logout, makeMapsLink, dateLabel, completionStatus, appendHistory, safeParseJson };
})();



