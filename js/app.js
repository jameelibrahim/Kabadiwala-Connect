(() => {
const { DB_KEY, SESSION_KEY, DRAFT_KEY, UPI_KEY, money, escapeHtml, loadDatabase, saveDatabase,
  getSession, requireRole, logout, makeMapsLink, dateLabel, completionStatus, appendHistory, safeParseJson,
} = window.KabadiwalaShared;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const readDraft = () => safeParseJson(localStorage.getItem(DRAFT_KEY));
const writeDraft = (draft) => localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
const toast = (message, kind = '') => {
  const target = $('#loginError') || $('#pageMessage');
  if (!target) return;
  target.textContent = message;
  target.className = kind ? `form-message ${kind}` : 'form-message';
};
const setSessionHeader = (session) => {
  const label = $('#signedInAs');
  if (label) {
    label.textContent = `Signed in: ${session.name}`;
    label.classList.add('role-badge', session.role === 'collector' ? 'collector-badge' : 'recycler-badge');
  }
  $$('[data-logout]').forEach((button) => button.addEventListener('click', logout));
};
const statusPill = (status) => {
  const normalized = String(status || '').toLowerCase().replaceAll(' ', '-');
  return `<span class="status ${escapeHtml(normalized)}">${escapeHtml(status || '—')}</span>`;
};
const locationText = (tx) => `${Number(tx.latitude).toFixed(4)}, ${Number(tx.longitude).toFixed(4)}`;
const photoMarkup = (tx, className = 'photo') => tx.photoData
  ? `<img class="${className}" src="${escapeHtml(tx.photoData)}" alt="Photo for ${escapeHtml(tx.lotId)}">`
  : '<span class="muted">No photo</span>';

function updateTraceability(db, tx) {
  db.traceability ||= [];
  const record = {
    lotId: tx.lotId, latitude: tx.latitude, longitude: tx.longitude, collectionAt: tx.collectionAt,
    handoverAt: tx.handoverAt, handoverStatus: tx.handoverStatus,
  };
  const index = db.traceability.findIndex((item) => item.lotId === tx.lotId);
  if (index < 0) db.traceability.push(record); else db.traceability[index] = record;
}

function setTransactionStatus(db, tx) {
  tx.transactionStatus = completionStatus(tx);
  updateTraceability(db, tx);
}

async function initLogin() {
  const db = await loadDatabase();
  const message = new URLSearchParams(location.search).get('message');
  if (message) {
    $('#loginNotice').textContent = message;
    $('#loginNotice').classList.remove('hidden');
  }
  $('#loginForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const username = $('#username').value.trim();
    const password = $('#password').value;
    const collector = db.collectors.find((item) => item.username === username && item.password === password);
    const recycler = db.recyclers.find((item) => item.username === username && item.password === password);
    const account = collector || recycler;
    if (!account) {
      $('#loginError').textContent = 'Incorrect username or password. Please check the demo account list.';
      return;
    }
    const session = collector
      ? { role: 'collector', collectorId: collector.id, name: collector.name, username: collector.username }
      : { role: 'recycler', recyclerId: recycler.id, name: recycler.company, username: recycler.username };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    location.href = collector ? 'kabadiwala_module1.html' : 'recycler_module.html';
  });
}

function fillMaterialOptions(db, select) {
  select.innerHTML = '<option value="">Choose material</option>' + db.materials
    .map((material) => `<option value="${escapeHtml(material.name)}">${escapeHtml(material.name)}</option>`).join('');
}

function renderEstimate(db) {
  const material = $('#material').value;
  const weight = Number($('#weight').value);
  const rate = db.prices.ratesPerKg[material];
  const estimated = weight * rate;
  const item = db.materials.find((entry) => entry.name === material);
  const compatible = db.recyclers.filter((recycler) => recycler.materials.includes(material));
  const photo = readDraft()?.photoData || '';
  const payment = $('#paymentCheck').value === '' ? null : Number($('#paymentCheck').value);
  const abnormal = payment !== null && payment * 2 < estimated;
  $('#estimateResult').innerHTML = `
    <h2>Estimate</h2><div class="cards">
      <div class="metric"><span>Sample rate</span><strong>${money(rate)} / kg</strong></div>
      <div class="metric"><span>Estimated total</span><strong>${money(estimated)}</strong></div>
      <div class="metric"><span>Basic classification</span><strong>${escapeHtml(item?.classification || material)}</strong></div>
    </div>
    <p>Sample recycler recommendations: <b>${compatible.map((r) => escapeHtml(r.company)).join(', ') || 'No listed match'}</b></p>
    ${photo ? photoMarkup({ photoData: photo, lotId: 'material' }) : '<p class="muted">No photograph selected.</p>'}
    ${payment === null ? '' : `<div class="notice ${abnormal ? 'error' : 'success'}">Rule-based payment check: <b>${abnormal ? 'Abnormal payment!' : 'Payment normal'}</b> (payment × 2 ${abnormal ? '<' : '≥'} estimated value). This is not a trained AI model.</div>`}
    <p class="footer-note">Illustrative sample prices only · historical samples loaded from prices.json.</p>`;
  renderPriceHistory(db, material);
  return { material, weight, rate, estimated, item };
}

function renderPriceHistory(db, material) {
  const values = db.prices.history[material] || [];
  $('#priceHistory').innerHTML = values.length
    ? `<table><thead><tr><th>Sample date</th><th>Price per kg</th></tr></thead><tbody>${values.map((row) => `<tr><td>${escapeHtml(row.date)}</td><td>${money(row.rate)}</td></tr>`).join('')}</tbody></table>`
    : '<p class="muted">Choose a material to see sample history.</p>';
}

async function initModule1(session) {
  const db = await loadDatabase();
  setSessionHeader(session);
  fillMaterialOptions(db, $('#material'));
  const previous = readDraft();
  if (previous) {
    $('#material').value = previous.material;
    $('#weight').value = previous.weight;
    $('#paymentCheck').value = previous.paymentCheck ?? '';
    renderEstimate(db);
  }
  $('#estimateForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const result = renderEstimate(db);
    if (!result.material || !Number.isFinite(result.weight) || result.weight <= 0) return toast('Choose a material and enter a valid weight.');
    const file = $('#photo').files[0];
    const currentDraft = readDraft();
    const save = (photoData = currentDraft?.photoData || '', photoReference = currentDraft?.photoReference || '') => {
      writeDraft({ ...result, photoData, photoReference, paymentCheck: $('#paymentCheck').value === '' ? null : Number($('#paymentCheck').value) });
    };
    if (!file) save();
    else if (!file.type.startsWith('image/') || file.size > 1500000) toast('Choose an image under 1.5 MB.');
    else {
      const reader = new FileReader();
      reader.onload = () => { save(reader.result, file.name); renderEstimate(db); };
      reader.onerror = () => toast('Could not read the image. Try another file.');
      reader.readAsDataURL(file);
    }
    if (!file || (file.type.startsWith('image/') && file.size <= 1500000)) toast('Estimate saved. Continue to Recycler & Request Management when ready.', 'success');
  });
  $('#clearPhoto').addEventListener('click', () => {
    $('#photo').value = '';
    const current = readDraft();
    if (current) { current.photoData = ''; current.photoReference = ''; writeDraft(current); }
    renderEstimate(db);
  });
  $('#continueToRequest').addEventListener('click', (event) => {
    const draft = readDraft();
    if (!draft?.material || !draft?.weight) {
      event.preventDefault();
      toast('Estimate and save material details before continuing.');
    }
  });
  $('#material').addEventListener('change', () => renderPriceHistory(db, $('#material').value));
}

function renderDirectory(db) {
  $('#recyclerDirectory').innerHTML = db.recyclers.map((r) => `
    <article class="company"><h3>${escapeHtml(r.company)}</h3><p><b>Materials:</b> ${r.materials.map(escapeHtml).join(', ')}</p>
    <p><b>Service areas:</b> ${r.serviceAreas.map(escapeHtml).join(', ')}</p><p><b>Authorization:</b> ${escapeHtml(r.authorization)}</p>
    <p class="price">Sample rates: ${Object.entries(r.sampleRates).map(([material, rate]) => `${escapeHtml(material)} ${money(rate)}/kg`).join(' · ')}</p></article>`).join('');
}

function renderRequestList(db, session) {
  const transactions = db.transactions.filter((tx) => tx.collectorId === session.collectorId)
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  if (!transactions.length) { $('#myRequests').innerHTML = '<p class="muted">No requests yet.</p>'; return; }
  $('#myRequests').innerHTML = transactions.map((tx) => {
    const map = makeMapsLink(tx);
    const history = (tx.requestHistory || []).map((row) => `<li>${escapeHtml(row.status)} · ${money(row.price)} · ${dateLabel(row.at)}</li>`).join('');
    const revise = tx.requestStatus === 'Declined' ? `<div class="resubmit-form"><div class="field"><label>Reduced price (₹)</label><input name="price" type="number" min="0.01" max="${(Number(tx.requestedPrice) - 0.01).toFixed(2)}" step="0.01" placeholder="Enter a lower price" required><small>Previous price: ${money(tx.requestedPrice)}. Enter a lower amount to resubmit.</small></div><button class="btn small" type="button" data-resubmit="${escapeHtml(tx.lotId)}">Resubmit with same Lot ID</button><p class="resubmit-feedback" role="status"></p></div>` : '';
    const cancel = !['Completed', 'Paid', 'Cancelled'].includes(tx.transactionStatus) && tx.requestStatus !== 'Cancelled'
      ? `<button class="btn small danger" data-cancel="${escapeHtml(tx.lotId)}">Not Wanted · Cancel</button>` : '';
    const deleteButton = tx.requestStatus === 'Cancelled' && tx.paymentStatus !== 'Paid'
      ? `<button class="btn small danger" data-delete="${escapeHtml(tx.lotId)}">Delete cancelled request</button>` : '';
    return `<article class="card"><div class="grid"><div><h3>${escapeHtml(tx.lotId)} · ${escapeHtml(tx.material)} (${tx.weight} kg)</h3><p>${escapeHtml(tx.recyclerCompany)} · Requested ${money(tx.requestedPrice)} · Accepted ${tx.acceptedPrice == null ? '—' : money(tx.acceptedPrice)}</p><p>Request ${statusPill(tx.requestStatus)} Handover ${statusPill(tx.handoverStatus)} Payment ${statusPill(tx.paymentStatus)} ${completionStatus(tx) === 'Completed' ? statusPill('Completed') : ''}</p><p>Location ${escapeHtml(locationText(tx))} · ${map ? `<a class="map-link" href="${map}" target="_blank" rel="noopener">Open Google Maps</a>` : ''}</p></div><div>${photoMarkup(tx)}</div></div><details><summary>Request history and previous prices</summary><ol class="history-list">${history}</ol></details><div class="actions">${revise}${cancel}${deleteButton}</div></article>`;
  }).join('');
}

async function initModule2(session) {
  const db = await loadDatabase();
  setSessionHeader(session);
  renderDirectory(db);
  const draft = readDraft();
  const form = $('#requestForm');
  if (draft?.material) {
    $('#draftSummary').classList.add('notice');
    $('#draftSummary').innerHTML = `<b>${escapeHtml(draft.material)} · ${draft.weight} kg · estimated ${money(draft.estimated)}</b><br>${draft.photoData ? photoMarkup({ photoData: draft.photoData, lotId: 'draft' }) : 'No photo attached.'}`;
    form.classList.remove('hidden');
    const compatibleRecyclers = db.recyclers.filter((recycler) => recycler.materials.includes(draft.material));
    $('#requestRecycler').innerHTML = compatibleRecyclers.map((r) => `<option value="${escapeHtml(r.id)}">${escapeHtml(r.company)}</option>`).join('');
    $('#requestedPrice').value = Number(draft.estimated).toFixed(2);
    $('#requestRecycler').addEventListener('change', () => {
      const company = db.recyclers.find((item) => item.id === $('#requestRecycler').value);
      $('#requestedPrice').value = company?.sampleRates[draft.material]
        ? Number(company.sampleRates[draft.material] * draft.weight).toFixed(2)
        : Number(draft.estimated).toFixed(2);
    });
  }
  $('#getLocation').addEventListener('click', () => {
    if (!navigator.geolocation) return toast('Location is not available here. Enter coordinates manually.');
    navigator.geolocation.getCurrentPosition((position) => {
      $('#latitude').value = position.coords.latitude.toFixed(6);
      $('#longitude').value = position.coords.longitude.toFixed(6);
    }, () => toast('Location was not shared. You can enter coordinates manually.'), { enableHighAccuracy: true, timeout: 10000 });
  });
  $('#clearDraft').addEventListener('click', () => {
    if (!readDraft()) return toast('There is no unsent draft to delete.');
    if (!confirm('Delete the unsent material draft? Submitted requests and history will stay saved.')) return;
    localStorage.removeItem(DRAFT_KEY);
    form.classList.add('hidden');
    $('#draftSummary').textContent = 'Unsent draft deleted. Start again in Material & Price Estimation to prepare a request.';
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const material = db.materials.find((item) => item.name === draft?.material);
    const recycler = db.recyclers.find((item) => item.id === $('#requestRecycler').value);
    const price = Number($('#requestedPrice').value);
    const latitude = Number($('#latitude').value);
    const longitude = Number($('#longitude').value);
    if (!draft || !material || !recycler || !Number.isFinite(price) || price <= 0
      || !Number.isFinite(latitude) || Math.abs(latitude) > 90 || !Number.isFinite(longitude) || Math.abs(longitude) > 180) {
      return toast('Check the selected Recycler, requested price and valid coordinates.');
    }
    const now = new Date().toISOString();
    const lotId = makeLotId(db);
    const tx = {
      lotId, collectorId: session.collectorId, collectorName: session.name, recyclerId: recycler.id, recyclerCompany: recycler.company,
      material: material.name, weight: Number(draft.weight), photoReference: draft.photoReference || '', photoData: draft.photoData || '',
      requestedPrice: price, acceptedPrice: null, requestStatus: 'Submitted', handoverStatus: 'Handover Pending',
      paymentStatus: 'Not Paid', transactionStatus: 'Open', latitude, longitude, submittedAt: now, collectionAt: now,
      handoverAt: '', paymentAt: '', upiId: '', upiMobile: '', requestHistory: [],
    };
    appendHistory(tx, 'Submitted', 'Initial collection request');
    db.transactions.push(tx);
    updateTraceability(db, tx);
    saveDatabase(db);
    localStorage.removeItem(DRAFT_KEY);
    form.classList.add('hidden');
    $('#draftSummary').innerHTML = `<div class="notice success">Request submitted. Your Lot ID is <b>${escapeHtml(lotId)}</b>. Track the Recycler reply below.</div>`;
    renderRequestList(db, session);
  });
  $('#myRequests').addEventListener('input', (event) => {
    if (event.target.matches('.resubmit-form [name="price"]')) event.target.closest('.resubmit-form').querySelector('.resubmit-feedback').textContent = '';
  });  $('#myRequests').addEventListener('click', (event) => {
    const resubmitButton = event.target.closest('[data-resubmit]');
    if (resubmitButton) {
      const lotId = resubmitButton.dataset.resubmit;
      const tx = db.transactions.find((item) => item.lotId === lotId && item.collectorId === session.collectorId);
      const price = Number(resubmitButton.closest('.resubmit-form')?.querySelector('[name="price"]')?.value);
      const form = resubmitButton.closest('.resubmit-form');
      const feedback = form?.querySelector('.resubmit-feedback');
      if (!tx || tx.requestStatus !== 'Declined') {
        if (feedback) feedback.textContent = 'This request is no longer available for resubmission.';
        return;
      }
      if (!Number.isFinite(price) || price <= 0 || price >= Number(tx.requestedPrice)) {
        if (feedback) feedback.textContent = `Enter a price lower than ${money(tx.requestedPrice)}.`;
        form?.querySelector('[name="price"]')?.focus();
        return;
      }
      tx.requestStatus = 'Resubmitted'; tx.requestedPrice = price; tx.acceptedPrice = null;
      tx.handoverStatus = 'Handover Pending'; tx.handoverAt = ''; tx.paymentStatus = 'Not Paid'; tx.paymentAt = '';
      appendHistory(tx, 'Resubmitted', 'Kabadiwala reduced the price');
      setTransactionStatus(db, tx); saveDatabase(db); renderRequestList(db, session);
      return toast(`Request ${lotId} resubmitted to ${tx.recyclerCompany}.`, 'success');
    }
    const cancelId = event.target.dataset.cancel;
    const deleteId = event.target.dataset.delete;
    if (cancelId) {
      const tx = db.transactions.find((item) => item.lotId === cancelId && item.collectorId === session.collectorId);
      if (!tx || tx.paymentStatus === 'Paid' || completionStatus(tx) === 'Completed') return toast('Paid or completed records cannot be cancelled.');
      tx.requestStatus = 'Cancelled'; appendHistory(tx, 'Cancelled', 'Kabadiwala selected Not Wanted');
      setTransactionStatus(db, tx); saveDatabase(db); renderRequestList(db, session);
    }
    if (deleteId) {
      const tx = db.transactions.find((item) => item.lotId === deleteId && item.collectorId === session.collectorId);
      if (!tx || tx.requestStatus !== 'Cancelled' || tx.paymentStatus === 'Paid' || completionStatus(tx) === 'Completed') return;
      if (!confirm(`Delete cancelled request ${deleteId}? This action removes that eligible cancelled record.`)) return;
      db.transactions = db.transactions.filter((item) => item.lotId !== deleteId);
      db.traceability = db.traceability.filter((item) => item.lotId !== deleteId);
      saveDatabase(db); renderRequestList(db, session);
    }
  });
  renderRequestList(db, session);
}

function makeLotId(db) {
  let id;
  do { id = `KC-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`; }
  while (db.transactions.some((tx) => tx.lotId === id));
  return id;
}

function transactionDetails(tx) {
  const map = makeMapsLink(tx);
  const history = (tx.requestHistory || []).map((row) => `<li>${escapeHtml(row.status)} · ${money(row.price)} · ${dateLabel(row.at)} — ${escapeHtml(row.note)}</li>`).join('');
  return `<div class="grid"><div><p><b>Lot ID:</b> ${escapeHtml(tx.lotId)}</p><p><b>Material:</b> ${escapeHtml(tx.material)}</p><p><b>Weight:</b> ${tx.weight} kg</p><p><b>Photograph:</b> ${photoMarkup(tx)}</p></div><div><p><b>Collection location:</b> ${escapeHtml(locationText(tx))} ${map ? `<a href="${map}" target="_blank" rel="noopener">Google Maps</a>` : ''}</p><p><b>Collection date/time:</b> ${dateLabel(tx.collectionAt)}</p><p><b>Recycler:</b> ${escapeHtml(tx.recyclerCompany)}</p><p><b>Handover date/time:</b> ${dateLabel(tx.handoverAt)}</p><p><b>Handover confirmation:</b> ${escapeHtml(tx.handoverStatus)}</p><p><b>Request:</b> ${statusPill(tx.requestStatus)} <b>Payment:</b> ${statusPill(tx.paymentStatus)}</p><p><b>Requested:</b> ${money(tx.requestedPrice)} · <b>Accepted:</b> ${tx.acceptedPrice == null ? '—' : money(tx.acceptedPrice)}</p><p><b>Payment date/time:</b> ${dateLabel(tx.paymentAt)}</p></div></div><details><summary>Request history</summary><ol class="history-list">${history || '<li>No changes yet.</li>'}</ol></details>`;
}

function renderHistory(db, session) {
  const txs = db.transactions.filter((tx) => tx.collectorId === session.collectorId)
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  const paid = txs.filter((tx) => tx.paymentStatus === 'Paid').reduce((sum, tx) => sum + Number(tx.acceptedPrice || 0), 0);
  const pending = txs.filter((tx) => tx.requestStatus === 'Accepted' && tx.paymentStatus !== 'Paid').reduce((sum, tx) => sum + Number(tx.acceptedPrice || 0), 0);
  $('#historyTotals').innerHTML = `<div class="metric"><span>Total paid earnings</span><strong>${money(paid)}</strong></div><div class="metric"><span>Pending payment</span><strong>${money(pending)}</strong></div><div class="metric"><span>Requests / lots</span><strong>${txs.length}</strong></div>`;
  $('#historyRows').innerHTML = txs.map((tx) => {
    const map = makeMapsLink(tx);
    const displayStatus = completionStatus(tx) === 'Completed' ? 'Completed' : tx.requestStatus;
    const canDelete = tx.requestStatus === 'Cancelled' && tx.paymentStatus !== 'Paid' && completionStatus(tx) !== 'Completed';
    return `<tr><td>${escapeHtml(tx.lotId)}</td><td>${escapeHtml(tx.material)}</td><td>${tx.weight} kg</td><td>${escapeHtml(tx.recyclerCompany)}</td><td>${money(tx.requestedPrice)}</td><td>${tx.acceptedPrice == null ? '—' : money(tx.acceptedPrice)}</td><td>${escapeHtml(locationText(tx))}${map ? `<a class="map-link" href="${map}" target="_blank" rel="noopener">Map</a>` : ''}</td><td>${statusPill(displayStatus)}</td><td>${statusPill(tx.handoverStatus)}</td><td>${statusPill(tx.paymentStatus)}</td><td>${dateLabel(tx.submittedAt)}</td><td class="history-actions"><button class="btn small secondary" type="button" data-history-view="${escapeHtml(tx.lotId)}">View details</button>${canDelete ? `<button class="btn small danger" type="button" data-history-delete="${escapeHtml(tx.lotId)}">Delete</button>` : ''}</td></tr>`;
  }).join('') || '<tr><td colspan="12">No records for this collector yet.</td></tr>';
  const lotSelect = $('#lotSelect');
  const previous = lotSelect.value;
  lotSelect.innerHTML = txs.map((tx) => `<option value="${escapeHtml(tx.lotId)}">${escapeHtml(tx.lotId)} · ${escapeHtml(tx.material)}</option>`).join('');
  if (txs.some((tx) => tx.lotId === previous)) lotSelect.value = previous;
  renderSelectedLot(db, lotSelect.value);
}

function renderSelectedLot(db, lotId) {
  const tx = db.transactions.find((item) => item.lotId === lotId);
  $('#lotDetails').innerHTML = tx ? transactionDetails(tx) : '<p class="muted">No lot is available yet. Submit a request in Recycler & Request Management to create a Lot ID.</p>';
}

function mergeImportedTransactions(db, imported) {
  if (!Array.isArray(imported)) throw new Error('JSON must contain a transactions array.');
  let added = 0; let updated = 0; let protectedCount = 0;
  for (const item of imported) {
    if (!item?.lotId || !item?.collectorId) continue;
    const index = db.transactions.findIndex((tx) => tx.lotId === item.lotId);
    if (index < 0) { db.transactions.push(item); updateTraceability(db, item); added += 1; continue; }
    const existing = db.transactions[index];
    if (existing.paymentStatus === 'Paid' || completionStatus(existing) === 'Completed') { protectedCount += 1; continue; }
    db.transactions[index] = { ...existing, ...item, requestHistory: item.requestHistory || existing.requestHistory };
    updateTraceability(db, db.transactions[index]);
    updated += 1;
  }
  return { added, updated, protectedCount };
}

async function initModule3(session) {
  const db = await loadDatabase();
  setSessionHeader(session);
  const collector = db.collectors.find((item) => item.id === session.collectorId);
  $('#upiId').value = collector?.upiId || '';
  $('#upiMobile').value = collector?.upiMobile || '';
  $('#upiForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const id = $('#upiId').value.trim();
    const mobile = $('#upiMobile').value.trim();
    if (id && !/^[\w.+-]+@[\w.-]+$/.test(id)) return $('#upiMessage').textContent = 'Enter a UPI ID such as kabadiwala@upi.';
    if (mobile && !/^[0-9+() -]{7,20}$/.test(mobile)) return $('#upiMessage').textContent = 'Check the optional mobile number.';
    collector.upiId = id; collector.upiMobile = mobile;
    saveDatabase(db); localStorage.setItem(UPI_KEY, JSON.stringify({ collectorId: collector.id, upiId: id, upiMobile: mobile }));
    $('#upiMessage').textContent = 'UPI details saved. They are shown to the selected Recycler after acceptance.';
  });
  $('#historyRows').addEventListener('click', (event) => {
    const viewButton = event.target.closest('[data-history-view]');
    if (viewButton) {
      const tx = db.transactions.find((item) => item.lotId === viewButton.dataset.historyView && item.collectorId === session.collectorId);
      if (!tx) return;
      $('#historyDialogContent').innerHTML = transactionDetails(tx);
      $('#historyDialog').showModal();
      return;
    }
    const deleteButton = event.target.closest('[data-history-delete]');
    if (!deleteButton) return;
    const lotId = deleteButton.dataset.historyDelete;
    const tx = db.transactions.find((item) => item.lotId === lotId && item.collectorId === session.collectorId);
    if (!tx || tx.requestStatus !== 'Cancelled' || tx.paymentStatus === 'Paid' || completionStatus(tx) === 'Completed') return;
    if (!confirm(`Delete cancelled request ${lotId} from history? This cannot be undone.`)) return;
    db.transactions = db.transactions.filter((item) => item.lotId !== lotId);
    db.traceability = db.traceability.filter((item) => item.lotId !== lotId);
    saveDatabase(db); renderHistory(db, session);
  });
  $('#closeHistoryDialog').addEventListener('click', () => $('#historyDialog').close());
  $('#lotSelect').addEventListener('change', () => renderSelectedLot(db, $('#lotSelect').value));
  $('#exportJson').addEventListener('click', () => {
    const bundle = { schemaVersion: 1, exportedAt: new Date().toISOString(), ...db };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a');
    link.href = url; link.download = 'kabadiwala-transactions-export.json'; link.click(); URL.revokeObjectURL(url);
  });
  $('#importJson').addEventListener('change', async (event) => {
    const file = event.target.files[0]; if (!file) return;
    try {
      const bundle = JSON.parse(await file.text());
      const rows = Array.isArray(bundle) ? bundle : bundle.transactions;
      const result = mergeImportedTransactions(db, rows);
      saveDatabase(db); renderHistory(db, session);
      $('#importMessage').textContent = `Import merged: ${result.added} added, ${result.updated} updated, ${result.protectedCount} paid/completed records protected.`;
    } catch (error) { $('#importMessage').textContent = `Import failed: ${error.message}`; }
    event.target.value = '';
  });
  renderHistory(db, session);
}

function renderRecyclerRequests(db, session) {
  const recycler = db.recyclers.find((item) => item.id === session.recyclerId);
  $('#recyclerCompanyName').textContent = recycler?.company || session.name;
  $('#footerCompany').textContent = recycler?.company || session.name;
  $('#companyInfo').innerHTML = `<b>${escapeHtml(recycler.company)}</b> · Incoming requests are filtered to Recycler ID <code>${escapeHtml(recycler.id)}</code>. Supported materials: ${recycler.materials.map(escapeHtml).join(', ')}. Service areas: ${recycler.serviceAreas.map(escapeHtml).join(', ')}. Authorization details are sample/unverified.`;
  const txs = db.transactions.filter((tx) => tx.recyclerId === recycler.id)
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  if (!txs.length) { $('#incomingRequests').innerHTML = '<p class="muted">No requests assigned to this company yet.</p>'; return; }
  $('#incomingRequests').innerHTML = txs.map((tx) => {
    const collector = db.collectors.find((item) => item.id === tx.collectorId);
    const map = makeMapsLink(tx);
    const canRespond = ['Submitted', 'Resubmitted'].includes(tx.requestStatus);
    const canHandover = tx.requestStatus === 'Accepted' && tx.handoverStatus !== 'Handover Confirmed';
    const canPay = tx.requestStatus === 'Accepted' && tx.handoverStatus === 'Handover Confirmed' && tx.paymentStatus !== 'Paid';
    return `<article class="card" data-request="${escapeHtml(tx.lotId)}"><div class="grid"><div><h3>${escapeHtml(tx.lotId)} · ${escapeHtml(tx.material)} · ${tx.weight} kg</h3><p class="collector-identity"><b>Kabadiwala ID:</b> ${escapeHtml(tx.collectorId)} · ${escapeHtml(tx.collectorName)}</p><p><b>Requested price:</b> ${money(tx.requestedPrice)} · <b>Accepted price:</b> ${tx.acceptedPrice == null ? '—' : money(tx.acceptedPrice)}</p><p><b>Location:</b> ${escapeHtml(locationText(tx))} ${map ? `<a class="map-link" href="${map}" target="_blank" rel="noopener">Open Google Maps</a>` : ''}</p><p><b>Status:</b> ${statusPill(completionStatus(tx) === 'Completed' ? 'Completed' : tx.requestStatus)} ${statusPill(tx.handoverStatus)} ${statusPill(tx.paymentStatus)}</p><p><b>Submitted:</b> ${dateLabel(tx.submittedAt)}</p>${tx.photoReference ? `<p>Photo file: ${escapeHtml(tx.photoReference)}</p>` : ''}</div><div>${photoMarkup(tx)}</div></div>
      ${canRespond ? `<div class="grid"><div class="field"><label>Accepted price (₹)</label><input data-accepted-price="${escapeHtml(tx.lotId)}" type="number" min="0.01" step="0.01" value="${escapeHtml(tx.requestedPrice)}"></div><div class="actions"><button class="btn small" data-accept="${escapeHtml(tx.lotId)}">Accept Request</button><button class="btn small danger" data-decline="${escapeHtml(tx.lotId)}">Decline Request</button></div></div>` : ''}
      ${tx.requestStatus === 'Accepted' ? `<div class="notice success"><b>Kabadiwala UPI details:</b> ${escapeHtml(collector?.upiId || 'Not provided')}${collector?.upiMobile ? ` · Mobile ${escapeHtml(collector.upiMobile)}` : ''}${collector?.upiId ? `<div class="actions"><button class="btn small secondary" data-copy-upi="${escapeHtml(collector.upiId)}">Copy UPI ID</button></div>` : ''}<p class="help">Use your preferred UPI application separately, then return and update payment status manually. Payment is not automatically verified.</p></div>` : ''}
      ${canHandover ? `<button class="btn small" data-handover="${escapeHtml(tx.lotId)}">Confirm Handover</button>` : ''}
      ${canPay ? `<div class="actions"><button class="btn small" data-paid="${escapeHtml(tx.lotId)}">Mark as Paid</button><button class="btn small secondary" data-not-paid="${escapeHtml(tx.lotId)}">Mark as Not Paid</button></div>` : ''}
      <details><summary>Request history</summary><ol class="history-list">${(tx.requestHistory || []).map((row) => `<li>${escapeHtml(row.status)} · ${money(row.price)} · ${dateLabel(row.at)} — ${escapeHtml(row.note)}</li>`).join('')}</ol></details>
      </article>`;
  }).join('');
}

async function initRecycler(session) {
  const db = await loadDatabase();
  setSessionHeader(session);
  renderRecyclerRequests(db, session);
  $('#incomingRequests').addEventListener('click', async (event) => {
    const lotId = Object.entries(event.target.dataset).find(([key]) => ['accept', 'decline', 'handover', 'paid', 'notPaid'].includes(key))?.[1];
    if (event.target.dataset.copyUpi) {
      try { await navigator.clipboard.writeText(event.target.dataset.copyUpi); event.target.textContent = 'Copied'; }
      catch { toast('Copy was blocked by the browser. Select and copy the UPI ID manually.'); }
      return;
    }
    if (!lotId) return;
    const tx = db.transactions.find((item) => item.lotId === lotId && item.recyclerId === session.recyclerId);
    if (!tx) return;
    if (event.target.dataset.accept) {
      const amount = Number($(`[data-accepted-price="${CSS.escape(lotId)}"]`).value);
      if (!Number.isFinite(amount) || amount <= 0) return toast('Enter a valid accepted price.');
      tx.acceptedPrice = amount; tx.requestStatus = 'Accepted'; tx.handoverStatus = 'Handover Pending'; tx.paymentStatus = 'Not Paid';
      appendHistory(tx, 'Accepted', 'Recycler accepted the request');
    } else if (event.target.dataset.decline) {
      tx.requestStatus = 'Declined'; appendHistory(tx, 'Declined', 'Recycler declined; Kabadiwala may reduce and resubmit');
    } else if (event.target.dataset.handover) {
      if (tx.requestStatus !== 'Accepted') return;
      tx.handoverStatus = 'Handover Confirmed'; tx.handoverAt = new Date().toISOString();
      appendHistory(tx, 'Handover Confirmed', 'Recycler manually confirmed handover');
    } else if (event.target.dataset.paid) {
      if (tx.requestStatus !== 'Accepted' || tx.handoverStatus !== 'Handover Confirmed') return toast('Confirm acceptance and handover before marking payment.');
      tx.paymentStatus = 'Paid'; tx.paymentAt = new Date().toISOString();
      appendHistory(tx, 'Paid', 'Recycler manually marked payment as paid');
    } else if (event.target.dataset.notPaid) {
      tx.paymentStatus = 'Not Paid'; tx.paymentAt = '';
      appendHistory(tx, 'Not Paid', 'Recycler marked payment not paid');
    }
    setTransactionStatus(db, tx); saveDatabase(db); renderRecyclerRequests(db, session);
  });
}

async function start() {
  const page = document.body.dataset.page;
  window.addEventListener('storage', (event) => {
    if (event.key === DB_KEY) location.reload();
  });
  try {
    if (page === 'login') return await initLogin();
    if (page === 'kabadiwala-module1' || page === 'kabadiwala-module2' || page === 'kabadiwala-module3') {
      const session = requireRole('collector'); if (!session) return;
      if (page === 'kabadiwala-module1') return await initModule1(session);
      if (page === 'kabadiwala-module2') return await initModule2(session);
      return await initModule3(session);
    }
    if (page === 'recycler') {
      const session = requireRole('recycler'); if (!session) return;
      return await initRecycler(session);
    }
  } catch (error) {
    console.error(error);
    const notice = $('#pageMessage') || $('#loginError');
    if (notice) notice.textContent = error.message || 'The page could not load. Start it with VS Code Live Server and refresh.';
  }
}

document.addEventListener('DOMContentLoaded', start);


})();






