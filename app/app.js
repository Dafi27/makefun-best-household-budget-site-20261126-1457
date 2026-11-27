// RumahKu — router hash + semua halaman: Beranda, Transaksi, Anggaran,
// Tujuan, Tagihan, Laporan. Data dari data.js, grafik dari charts.js,
// tersimpan di localStorage lewat loadStore/saveStore.
import {
  CATEGORIES, MONTHS, categoryById, monthLabel, formatIDR, formatDate,
  monthTotals, spendingByCategory, budgetStatus, loadStore, saveStore, resetStore,
} from './data.js';
import { donutChart, barChart, pairedBars } from './charts.js';

const view = document.getElementById('view');
const monthSelect = document.getElementById('monthSelect');
let store = loadStore();
let month = store.month || '2026-11';

MONTHS.forEach((m) => {
  const opt = document.createElement('option');
  opt.value = m.key;
  opt.textContent = m.label;
  monthSelect.appendChild(opt);
});
monthSelect.value = month;
monthSelect.addEventListener('change', () => {
  month = monthSelect.value;
  store.month = month;
  saveStore(store);
  render();
});

document.getElementById('resetData').addEventListener('click', () => {
  resetStore();
  store = loadStore();
  month = store.month;
  monthSelect.value = month;
  render();
  window.scrollTo(0, 0);
});

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  return hash.split('/')[0] || '';
}

function setActiveNav(current) {
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', (a.dataset.route || '') === current);
  });
}

function render() {
  const r = route();
  setActiveNav(r);
  if (r === 'transaksi') renderTransactions();
  else if (r === 'anggaran') renderBudgets();
  else if (r === 'tujuan') renderGoals();
  else if (r === 'tagihan') renderBills();
  else if (r === 'laporan') renderReports();
  else renderDashboard();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);

// ---------- Beranda ----------
function renderDashboard() {
  const t = monthTotals(store, month);
  const byCat = spendingByCategory(store, month);
  const budgets = budgetStatus(store, month);
  const over = budgets.filter((b) => b.pct >= 1);
  const near = budgets.filter((b) => b.pct >= 0.85 && b.pct < 1);
  const upcoming = store.bills.filter((b) => !b.paid);
  const upcomingTotal = upcoming.reduce((s, b) => s + b.amount, 0);
  const savedTotal = store.goals.reduce((s, g) => s + g.saved, 0);
  const recent = [...store.transactions]
    .filter((x) => x.date.startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    .slice(0, 7);
  const topGoal = [...store.goals].sort((a, b) => b.saved / b.target - a.saved / a.target)[0];
  const savingsRate = t.income ? Math.round((t.remaining / t.income) * 100) : 0;

  view.innerHTML = `
    <h1>Selamat datang, Keluarga Santoso</h1>
    <p class="lede">Ringkasan keuangan ${esc(monthLabel(month))}. Pemasukan ${formatIDR(t.income)}, pengeluaran ${formatIDR(t.expense)} — ${savingsRate}% pemasukan berhasil disisihkan bulan ini.</p>
    ${over.length ? `<div class="notice">⚠ ${over.map((b) => esc(categoryById(b.category).name)).join(', ')} sudah melewati anggaran bulan ini. Lihat <a href="#/anggaran">Anggaran</a> untuk menyesuaikannya.</div>` : ''}
    ${!over.length && near.length ? `<div class="notice ok">✓ Semua anggaran masih aman, tapi ${near.map((b) => esc(categoryById(b.category).name)).join(', ')} sudah di atas 85%. </div>` : ''}
    <div class="grid grid-4">
      <div class="card stat good"><div class="label">Pemasukan</div><div class="value">${formatIDR(t.income)}</div><div class="sub">Gaji + freelance, ${esc(monthLabel(month))}</div></div>
      <div class="card stat warn"><div class="label">Pengeluaran</div><div class="value">${formatIDR(t.expense)}</div><div class="sub">${store.transactions.filter((x) => x.date.startsWith(month) && x.type === 'expense').length} transaksi bulan ini</div></div>
      <div class="card stat"><div class="label">Sisa / Ditabung</div><div class="value">${formatIDR(t.remaining)}</div><div class="sub">${savingsRate}% dari pemasukan</div></div>
      <div class="card stat"><div class="label">Tagihan belum lunas</div><div class="value">${formatIDR(upcomingTotal)}</div><div class="sub">${upcoming.length} tagihan menunggu — jatuh tempo s.d. 30 Nov</div></div>
    </div>
    <div class="grid grid-2">
      <section class="card" aria-labelledby="h-spend">
        <h2 id="h-spend">Pengeluaran per kategori</h2>
        <div class="donut-wrap">
          ${donutChart(byCat.map((s) => ({ ...s, color: categoryById(s.category).color })))}
          <ul class="legend-list">
            ${byCat.slice(0, 6).map((s) => `<li><span><span class="swatch" style="background:${categoryById(s.category).color}"></span> ${esc(categoryById(s.category).name)}</span><strong>${formatIDR(s.amount)}</strong></li>`).join('')}
          </ul>
        </div>
        <p class="muted small">Kategori terbesar: <strong>${esc(categoryById(byCat[0].category).name)}</strong> (${formatIDR(byCat[0].amount)}). <a href="#/laporan">Lihat laporan lengkap →</a></p>
      </section>
      <section class="card" aria-labelledby="h-goal">
        <h2 id="h-goal">Tujuan tabungan</h2>
        <p class="muted">Total terkumpul di semua tujuan: <strong>${formatIDR(savedTotal)}</strong></p>
        ${store.goals.slice(0, 3).map((g) => goalBar(g)).join('')}
        <p><a class="btn btn-ghost btn-small" href="#/tujuan">Kelola semua tujuan →</a></p>
      </section>
    </div>
    <div class="grid grid-2">
      <section class="card" aria-labelledby="h-budget">
        <h2 id="h-budget">Anggaran bulan ini</h2>
        ${budgets.slice(0, 5).map((b) => budgetBar(b)).join('')}
        <p><a class="btn btn-ghost btn-small" href="#/anggaran">Lihat semua anggaran →</a></p>
      </section>
      <section class="card" aria-labelledby="h-recent">
        <h2 id="h-recent">Transaksi terbaru</h2>
        <table><thead><tr><th>Tanggal</th><th>Keterangan</th><th class="num">Jumlah</th></tr></thead><tbody>
          ${recent.map((x) => `<tr><td>${formatDate(x.date)}</td><td>${esc(x.desc)}${x.category ? ` <span class="tag">${esc(categoryById(x.category).name)}</span>` : ''}</td><td class="num ${x.type === 'income' ? 'pos' : 'neg'}">${x.type === 'income' ? '+' : '−'} ${formatIDR(x.amount)}</td></tr>`).join('')}
        </tbody></table>
        <p style="margin-top:12px"><a class="btn btn-small" href="#/transaksi">+ Tambah transaksi</a></p>
      </section>
    </div>
    <section class="card" aria-labelledby="h-tip">
      <h2 id="h-tip">Catatan bulan ini</h2>
      <p class="muted">Tujuan yang paling dekat tercapai adalah <strong>${esc(topGoal.name)}</strong> (${Math.round(topGoal.saved / topGoal.target * 100)}% dari ${formatIDR(topGoal.target)}). Belanja harian menyedot ${Math.round((byCat.find((s) => s.category === 'belanja')?.amount || 0) / Math.max(t.expense, 1) * 100)}% pengeluaran — belanja pasar dua kali seminggu sudah menekan biaya dibanding supermarket harian.</p>
    </section>`;
}

function goalBar(g) {
  const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
  return `<div style="margin-bottom:14px">
    <div class="goal-head"><strong>${esc(g.name)}</strong><span class="small muted">${formatIDR(g.saved)} / ${formatIDR(g.target)}</span></div>
    <div class="progress"><span style="width:${pct}%"></span></div>
    <span class="pct">${pct}% tercapai</span></div>`;
}

function budgetBar(b, showName = true) {
  const pct = Math.min(100, Math.round(b.pct * 100));
  const cls = b.pct >= 1 ? 'over' : b.pct >= 0.85 ? 'near' : '';
  const label = b.pct >= 1 ? 'Lewat anggaran' : b.pct >= 0.85 ? 'Hampir habis' : 'Aman';
  const head = showName
    ? `<div class="goal-head"><strong>${esc(categoryById(b.category).name)}</strong><span class="small muted">${formatIDR(b.used)} / ${formatIDR(b.limit)}</span></div>`
    : `<div class="goal-head"><span class="small muted">${formatIDR(b.used)} / ${formatIDR(b.limit)}</span></div>`;
  return `<div style="margin-bottom:14px">
    ${head}
    <div class="progress ${cls}"><span style="width:${pct}%"></span></div>
    <span class="pct ${cls}">${pct}% · ${label}</span> <span class="small muted">· sisa ${formatIDR(Math.max(0, b.left))}</span></div>`;
}

// ---------- Transaksi ----------
let txFilter = { type: 'all', category: 'all', q: '' };

function renderTransactions() {
  const txs = [...store.transactions]
    .filter((x) => x.date.startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const filtered = txs.filter((x) =>
    (txFilter.type === 'all' || x.type === txFilter.type) &&
    (txFilter.category === 'all' || x.category === txFilter.category) &&
    (!txFilter.q || x.desc.toLowerCase().includes(txFilter.q.toLowerCase())));
  const t = monthTotals(store, month);

  view.innerHTML = `
    <h1>Transaksi — ${esc(monthLabel(month))}</h1>
    <p class="lede">${filtered.length} dari ${txs.length} transaksi ditampilkan. Pemasukan ${formatIDR(t.income)} · pengeluaran ${formatIDR(t.expense)} · sisa ${formatIDR(t.remaining)}.</p>
    <section class="card" aria-labelledby="h-add">
      <h2 id="h-add">Tambah transaksi</h2>
      <form id="txForm" class="inline-form">
        <div><label for="f-date">Tanggal</label><input id="f-date" type="date" value="${month}-27" required></div>
        <div><label for="f-desc">Keterangan</label><input id="f-desc" type="text" placeholder="cth. Belanja sayur pasar" maxlength="80" required></div>
        <div><label for="f-type">Jenis</label><select id="f-type"><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select></div>
        <div><label for="f-cat">Kategori</label><select id="f-cat">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
        <div><label for="f-amount">Jumlah (Rp)</label><input id="f-amount" type="number" min="1000" step="500" placeholder="150000" required></div>
        <div><label>&nbsp;</label><button class="btn" type="submit">Simpan transaksi</button></div>
      </form>
      <p class="small muted" id="txMsg" role="status"></p>
    </section>
    <section class="card" aria-labelledby="h-list">
      <h2 id="h-list">Daftar transaksi</h2>
      <div class="filters">
        <select id="flt-type" aria-label="Saring jenis"><option value="all">Semua jenis</option><option value="income" ${txFilter.type === 'income' ? 'selected' : ''}>Pemasukan</option><option value="expense" ${txFilter.type === 'expense' ? 'selected' : ''}>Pengeluaran</option></select>
        <select id="flt-cat" aria-label="Saring kategori"><option value="all">Semua kategori</option>${CATEGORIES.map((c) => `<option value="${c.id}" ${txFilter.category === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
        <input id="flt-q" type="search" placeholder="Cari keterangan…" value="${esc(txFilter.q)}" aria-label="Cari transaksi">
      </div>
      ${filtered.length ? `<table><thead><tr><th>Tanggal</th><th>Keterangan</th><th class="hide-m">Kategori</th><th class="num">Jumlah</th><th></th></tr></thead><tbody>
        ${filtered.map((x) => `<tr><td>${formatDate(x.date)}</td><td>${esc(x.desc)}</td><td class="hide-m">${x.category ? `<span class="tag">${esc(categoryById(x.category).name)}</span>` : '<span class="muted">Pemasukan</span>'}</td><td class="num ${x.type === 'income' ? 'pos' : 'neg'}">${x.type === 'income' ? '+' : '−'} ${formatIDR(x.amount)}</td><td><button class="btn btn-danger btn-small" data-del="${x.id}">Hapus</button></td></tr>`).join('')}
      </tbody></table>` : `<p class="empty">Tidak ada transaksi yang cocok dengan saringan ini.</p>`}
    </section>`;

  document.getElementById('txForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = Number(document.getElementById('f-amount').value);
    const type = document.getElementById('f-type').value;
    const desc = document.getElementById('f-desc').value.trim();
    const date = document.getElementById('f-date').value;
    if (!desc || !date || !(amount > 0)) return;
    store.transactions.push({
      id: 'u' + Date.now().toString(36),
      date, desc, type,
      category: type === 'income' ? null : document.getElementById('f-cat').value,
      amount,
    });
    saveStore(store);
    renderTransactions();
    document.getElementById('txMsg').textContent = '✓ Transaksi "' + desc + '" (' + formatIDR(amount) + ') tersimpan.';
  });
  document.getElementById('flt-type').addEventListener('change', (e) => { txFilter.type = e.target.value; renderTransactions(); });
  document.getElementById('flt-cat').addEventListener('change', (e) => { txFilter.category = e.target.value; renderTransactions(); });
  document.getElementById('flt-q').addEventListener('input', (e) => {
    txFilter.q = e.target.value;
    const pos = e.target.selectionStart;
    renderTransactions();
    const q = document.getElementById('flt-q');
    q.focus();
    q.setSelectionRange(pos, pos);
  });
  view.querySelectorAll('[data-del]').forEach((btn) => btn.addEventListener('click', () => {
    store.transactions = store.transactions.filter((x) => x.id !== btn.dataset.del);
    saveStore(store);
    renderTransactions();
  }));
}

// ---------- Anggaran ----------
function renderBudgets() {
  const budgets = budgetStatus(store, month);
  const totalLimit = budgets.reduce((s, b) => s + b.limit, 0);
  const totalUsed = budgets.reduce((s, b) => s + b.used, 0);
  const totalPct = Math.round(totalUsed / totalLimit * 100);

  view.innerHTML = `
    <h1>Anggaran — ${esc(monthLabel(month))}</h1>
    <p class="lede">Total anggaran ${formatIDR(totalLimit)}, sudah terpakai ${formatIDR(totalUsed)} (${totalPct}%). Ubah batas tiap kategori di bawah — perubahan langsung tersimpan.</p>
    <div class="card stat"><div class="label">Total anggaran bulan ini</div><div class="value">${formatIDR(totalUsed)} <span class="muted" style="font-size:16px">dari ${formatIDR(totalLimit)}</span></div>
    <div class="progress ${totalPct >= 100 ? 'over' : totalPct >= 85 ? 'near' : ''}"><span style="width:${Math.min(100, totalPct)}%"></span></div>
    <span class="pct ${totalPct >= 100 ? 'over' : ''}">${totalPct}% terpakai · sisa ${formatIDR(Math.max(0, totalLimit - totalUsed))}</span></div>
    ${budgets.map((b) => `
    <section class="card" aria-label="Anggaran ${esc(categoryById(b.category).name)}">
      <div class="goal-head"><h2 style="margin:0">${esc(categoryById(b.category).name)}</h2><span class="tag ${b.pct >= 1 ? 'over' : b.pct >= 0.85 ? 'due' : 'paid'}">${b.pct >= 1 ? 'Lewat anggaran' : b.pct >= 0.85 ? 'Hampir habis' : 'Aman'}</span></div>
      <p class="muted">Terpakai <strong>${formatIDR(b.used)}</strong> dari ${formatIDR(b.limit)} · sisa <strong>${formatIDR(Math.max(0, b.left))}</strong>${b.left < 0 ? ` · kelebihan ${formatIDR(-b.left)}` : ''}</p>
      ${budgetBar(b, false)}
      <form class="inline-form" data-budget="${b.category}" style="margin-top:6px">
        <div><label for="lim-${b.category}">Ubah batas bulanan (Rp)</label><input id="lim-${b.category}" type="number" min="0" step="50000" value="${b.limit}" required></div>
        <div><label>&nbsp;</label><button class="btn btn-ghost" type="submit">Simpan batas</button></div>
      </form>
    </section>`).join('')}
    <section class="card"><h2>Cara keluarga ini menyusun anggaran</h2>
      <p class="muted">Anggaran disusun dari rata-rata tiga bulan terakhir ditambah 5% cadangan. Belanja harian mendapat porsi terbesar karena keluarga empat orang memasak di rumah hampir setiap hari; makan di luar dibatasi dua kali seminggu. Bila satu kategori lewat, selisihnya diambil dari kategori dengan sisa terbesar — bukan dari dana darurat.</p></section>`;

  view.querySelectorAll('[data-budget]').forEach((form) => form.addEventListener('submit', (e) => {
    e.preventDefault();
    const cat = form.dataset.budget;
    const val = Number(form.querySelector('input').value);
    if (!(val >= 0)) return;
    const row = store.budgets.find((b) => b.category === cat);
    if (row) row.limit = val;
    saveStore(store);
    renderBudgets();
  }));
}

// ---------- Tujuan ----------
function renderGoals() {
  const savedTotal = store.goals.reduce((s, g) => s + g.saved, 0);
  const targetTotal = store.goals.reduce((s, g) => s + g.target, 0);

  view.innerHTML = `
    <h1>Tujuan tabungan</h1>
    <p class="lede">Total terkumpul ${formatIDR(savedTotal)} dari target ${formatIDR(targetTotal)} (${Math.round(savedTotal / targetTotal * 100)}%). Tambah dana kapan saja — setiap setoran langsung tercatat.</p>
    <div class="grid grid-2">
    ${store.goals.map((g) => {
      const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      const left = Math.max(0, g.target - g.saved);
      return `<section class="card" aria-label="Tujuan ${esc(g.name)}">
        <div class="goal-head"><h2 style="margin:0">${esc(g.name)}</h2><span class="pct">${pct}%</span></div>
        <p class="goal-amount">${formatIDR(g.saved)} <span class="muted" style="font-size:15px">dari ${formatIDR(g.target)}</span></p>
        <div class="progress"><span style="width:${pct}%"></span></div>
        <p class="muted">${esc(g.note)}</p>
        <p class="small">${left > 0 ? `Kurang ${formatIDR(left)} lagi.` : '✓ Target tercapai!'}</p>
        <form class="inline-form" data-goal="${g.id}">
          <div><label for="add-${g.id}">Tambah dana (Rp)</label><input id="add-${g.id}" type="number" min="10000" step="10000" placeholder="250000" required></div>
          <div><label>&nbsp;</label><button class="btn" type="submit">Tambah dana</button></div>
        </form>
      </section>`;
    }).join('')}
    </div>
    <section class="card" aria-labelledby="h-newgoal">
      <h2 id="h-newgoal">Buat tujuan baru</h2>
      <form id="goalForm" class="inline-form">
        <div><label for="g-name">Nama tujuan</label><input id="g-name" type="text" placeholder="cth. DP rumah" maxlength="60" required></div>
        <div><label for="g-target">Target (Rp)</label><input id="g-target" type="number" min="100000" step="50000" placeholder="10000000" required></div>
        <div class="full"><label for="g-note">Catatan</label><input id="g-note" type="text" placeholder="Untuk apa dan kapan?" maxlength="120"></div>
        <div><button class="btn" type="submit">Buat tujuan</button></div>
      </form>
      <p class="small muted" id="goalMsg" role="status"></p>
    </section>`;

  view.querySelectorAll('[data-goal]').forEach((form) => form.addEventListener('submit', (e) => {
    e.preventDefault();
    const g = store.goals.find((x) => x.id === form.dataset.goal);
    const val = Number(form.querySelector('input').value);
    if (!g || !(val > 0)) return;
    g.saved += val;
    saveStore(store);
    renderGoals();
  }));
  document.getElementById('goalForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('g-name').value.trim();
    const target = Number(document.getElementById('g-target').value);
    if (!name || !(target > 0)) return;
    store.goals.push({ id: 'g' + Date.now().toString(36), name, target, saved: 0, note: document.getElementById('g-note').value.trim() || 'Tujuan baru keluarga.' });
    saveStore(store);
    renderGoals();
    document.getElementById('goalMsg').textContent = '✓ Tujuan "' + name + '" dibuat.';
  });
}

// ---------- Tagihan ----------
function renderBills() {
  const unpaid = store.bills.filter((b) => !b.paid);
  const paid = store.bills.filter((b) => b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  const rows = (list) => list.map((b) => `
    <div class="bill-row">
      <div><div class="bill-name">${esc(b.name)}</div><div class="bill-meta">Jatuh tempo setiap tanggal ${b.dueDay} · ${formatIDR(b.amount)}</div></div>
      <div style="display:flex;gap:8px;align-items:center">
        <span class="tag ${b.paid ? 'paid' : 'due'}">${b.paid ? '✓ Lunas' : 'Belum lunas'}</span>
        <button class="btn btn-ghost btn-small" data-bill="${b.id}">${b.paid ? 'Batalkan lunas' : 'Tandai lunas'}</button>
      </div>
    </div>`).join('');

  view.innerHTML = `
    <h1>Tagihan &amp; pembayaran rutin — ${esc(monthLabel(month))}</h1>
    <p class="lede">${unpaid.length} tagihan belum lunas senilai ${formatIDR(unpaidTotal)}; ${paid.length} sudah lunas senilai ${formatIDR(paidTotal)}.</p>
    ${unpaid.length ? `<div class="notice">⚠ Segera bayar: ${unpaid.map((b) => `${esc(b.name)} (${formatIDR(b.amount)}, jatuh tempo ${b.dueDay} Nov)`).join(' · ')}.</div>` : `<div class="notice ok">✓ Semua tagihan bulan ini sudah lunas.</div>`}
    <section class="card" aria-labelledby="h-unpaid"><h2 id="h-unpaid">Belum lunas (${unpaid.length})</h2>
      ${unpaid.length ? rows(unpaid) : '<p class="empty">Tidak ada tagihan yang menunggu.</p>'}</section>
    <section class="card" aria-labelledby="h-paid"><h2 id="h-paid">Sudah lunas (${paid.length})</h2>${rows(paid)}</section>
    <section class="card" aria-labelledby="h-addbill"><h2 id="h-addbill">Tambah tagihan rutin</h2>
      <form id="billForm" class="inline-form">
        <div><label for="b-name">Nama tagihan</label><input id="b-name" type="text" placeholder="cth. Iuran keamanan" maxlength="60" required></div>
        <div><label for="b-amount">Jumlah (Rp)</label><input id="b-amount" type="number" min="1000" step="1000" placeholder="100000" required></div>
        <div><label for="b-day">Jatuh tempo (tanggal)</label><input id="b-day" type="number" min="1" max="28" value="15" required></div>
        <div><label>&nbsp;</label><button class="btn" type="submit">Tambah tagihan</button></div>
      </form>
      <p class="small muted" id="billMsg" role="status"></p>
    </section>`;

  view.querySelectorAll('[data-bill]').forEach((btn) => btn.addEventListener('click', () => {
    const b = store.bills.find((x) => x.id === btn.dataset.bill);
    if (!b) return;
    b.paid = !b.paid;
    saveStore(store);
    renderBills();
  }));
  document.getElementById('billForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('b-name').value.trim();
    const amount = Number(document.getElementById('b-amount').value);
    const dueDay = Number(document.getElementById('b-day').value);
    if (!name || !(amount > 0) || !(dueDay >= 1 && dueDay <= 28)) return;
    store.bills.push({ id: 'b' + Date.now().toString(36), name, amount, dueDay, paid: false });
    saveStore(store);
    renderBills();
    document.getElementById('billMsg').textContent = '✓ Tagihan "' + name + '" ditambahkan.';
  });
}

// ---------- Laporan ----------
function renderReports() {
  const t = monthTotals(store, month);
  const byCat = spendingByCategory(store, month);
  const history = MONTHS.map((m) => ({
    label: m.label.split(' ')[0],
    income: m.key === month ? t.income : m.income,
    expense: m.key === month ? t.expense : m.expense,
  }));
  const bars = MONTHS.map((m) => ({
    label: m.label.split(' ')[0],
    value: m.key === month ? t.expense : m.expense,
    color: m.key === month ? '#1f7a4d' : '#7fb894',
  }));
  const avgExpense = Math.round(history.reduce((s, h) => s + h.expense, 0) / history.length);
  const top = byCat[0];
  const savingsRate = t.income ? Math.round((t.remaining / t.income) * 100) : 0;
  const bestMonth = [...history].sort((a, b) => (a.income - a.expense) - (b.income - b.expense)).pop();
  const csvRows = [['Tanggal', 'Keterangan', 'Kategori', 'Jenis', 'Jumlah (Rp)'],
    ...[...store.transactions].filter((x) => x.date.startsWith(month)).sort((a, b) => a.date.localeCompare(b.date))
      .map((x) => [x.date, '"' + x.desc.replace(/"/g, '""') + '"', x.category ? categoryById(x.category).name : 'Pemasukan', x.type === 'income' ? 'Pemasukan' : 'Pengeluaran', x.amount])];
  const csv = csvRows.map((r) => r.join(',')).join('\n');
  const csvHref = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);

  view.innerHTML = `
    <h1>Laporan — ${esc(monthLabel(month))}</h1>
    <p class="lede">Enam bulan terakhir: pengeluaran rata-rata ${formatIDR(avgExpense)} per bulan. Bulan ini keluarga menyisihkan ${savingsRate}% pemasukan — di atas target keluarga sebesar 20%.</p>
    <section class="card" aria-labelledby="h-monthly"><h2 id="h-monthly">Pengeluaran 6 bulan terakhir</h2>${barChart(bars)}</section>
    <div class="grid grid-2">
      <section class="card" aria-labelledby="h-cat"><h2 id="h-cat">Pengeluaran per kategori — ${esc(monthLabel(month))}</h2>
        <div class="donut-wrap">${donutChart(byCat.map((s) => ({ ...s, color: categoryById(s.category).color })))}
        <ul class="legend-list">${byCat.map((s) => `<li><span><span class="swatch" style="background:${categoryById(s.category).color}"></span> ${esc(categoryById(s.category).name)}</span><strong>${formatIDR(s.amount)}</strong></li>`).join('')}</ul></div></section>
      <section class="card" aria-labelledby="h-ie"><h2 id="h-ie">Pemasukan vs pengeluaran</h2>${pairedBars(history)}</section>
    </div>
    <section class="card" aria-labelledby="h-insight"><h2 id="h-insight">Yang bisa dipetik bulan ini</h2>
      <p class="insight">Kategori terbesar adalah <strong>${esc(categoryById(top.category).name)}</strong> (${formatIDR(top.amount)}, ${Math.round(top.amount / Math.max(t.expense, 1) * 100)}% dari pengeluaran). Belanja pasar dua kali seminggu menekan biaya satuan dibanding belanja harian di minimarket.</p>
      <p class="insight">Bulan paling hemat adalah <strong>${esc(bestMonth.label)}</strong> dengan sisa ${formatIDR(bestMonth.income - bestMonth.expense)} — pola yang sama (gaji masuk awal bulan, belanja besar di minggu pertama) bisa diulang.</p>
      <p class="insight">Tingkat tabungan ${savingsRate}% berarti ${formatIDR(t.remaining)} bisa masuk ke tujuan — cukup untuk menutup kekurangan Dana Darurat dalam ${Math.ceil((30000000 - 18750000) / Math.max(t.remaining, 1))} bulan bila konsisten.</p>
      <p class="insight">Dua tagihan masih menunggu (${formatIDR(store.bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0))}) — lunasi sebelum tanggal 30 agar tidak ada denda.</p>
    </section>
    <section class="card" aria-labelledby="h-export"><h2 id="h-export">Unduh &amp; bagikan</h2>
      <p class="muted">Unduh seluruh transaksi ${esc(monthLabel(month))} sebagai CSV untuk dibuka di spreadsheet, atau salin ringkasannya untuk dikirim ke pasangan.</p>
      <p><a class="btn" href="${csvHref}" download="rumahku-${month}.csv">Unduh CSV transaksi</a>
      <button class="btn btn-ghost" id="copySummary" type="button">Salin ringkasan</button></p>
      <p class="small muted" id="copyMsg" role="status"></p>
    </section>`;

  document.getElementById('copySummary').addEventListener('click', async () => {
    const text = `Ringkasan RumahKu — ${monthLabel(month)}: pemasukan ${formatIDR(t.income)}, pengeluaran ${formatIDR(t.expense)}, sisa ${formatIDR(t.remaining)} (${savingsRate}%). Kategori terbesar: ${categoryById(top.category).name} ${formatIDR(top.amount)}.`;
    const msg = document.getElementById('copyMsg');
    try {
      await navigator.clipboard.writeText(text);
      msg.textContent = '✓ Ringkasan disalin ke papan klip.';
    } catch {
      msg.textContent = text;
    }
  });
}

render();
