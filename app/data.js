// RumahKu — data contoh Keluarga Santoso (Jakarta), November 2026.
// Semua angka dalam rupiah. Data disimpan di localStorage; file ini hanya
// berisi nilai awal yang dipakai saat pertama kali situs dibuka.

export const CATEGORIES = [
  { id: 'belanja', name: 'Belanja Harian', color: '#2e9e6b' },
  { id: 'makan', name: 'Makan di Luar', color: '#e07840' },
  { id: 'transport', name: 'Transportasi', color: '#3a7bd5' },
  { id: 'listrik', name: 'Listrik & Air', color: '#d9a400' },
  { id: 'internet', name: 'Internet & HP', color: '#7c5cbf' },
  { id: 'pendidikan', name: 'Pendidikan', color: '#d6456b' },
  { id: 'kesehatan', name: 'Kesehatan', color: '#26a6a0' },
  { id: 'hiburan', name: 'Hiburan', color: '#8d6e63' },
  { id: 'rumah', name: 'Rumah Tangga', color: '#5b8c5a' },
  { id: 'pakaian', name: 'Pakaian', color: '#b565a7' },
  { id: 'lainnya', name: 'Lainnya', color: '#94a3b8' },
];

export const MONTHS = [
  { key: '2026-06', label: 'Juni 2026', income: 21500000, expense: 13200000 },
  { key: '2026-07', label: 'Juli 2026', income: 22000000, expense: 14100000 },
  { key: '2026-08', label: 'Agustus 2026', income: 22000000, expense: 12800000 },
  { key: '2026-09', label: 'September 2026', income: 21800000, expense: 13900000 },
  { key: '2026-10', label: 'Oktober 2026', income: 22000000, expense: 13400000 },
  { key: '2026-11', label: 'November 2026', income: 22000000, expense: null },
];

export const SEED = {
  household: 'Keluarga Santoso',
  city: 'Jakarta',
  month: '2026-11',
  transactions: [
    { id: 't01', date: '2026-11-01', desc: 'Gaji Budi (ayah)', category: null, type: 'income', amount: 12500000 },
    { id: 't02', date: '2026-11-01', desc: 'Belanja Pasar Minggu', category: 'belanja', type: 'expense', amount: 485000 },
    { id: 't03', date: '2026-11-02', desc: 'Bensin motor & mobil', category: 'transport', type: 'expense', amount: 300000 },
    { id: 't04', date: '2026-11-02', desc: 'Makan siang Warung Padang', category: 'makan', type: 'expense', amount: 125000 },
    { id: 't05', date: '2026-11-03', desc: 'Gaji Sari (ibu)', category: null, type: 'income', amount: 8000000 },
    { id: 't06', date: '2026-11-03', desc: 'Token listrik PLN', category: 'listrik', type: 'expense', amount: 350000 },
    { id: 't07', date: '2026-11-04', desc: 'Paket data keluarga', category: 'internet', type: 'expense', amount: 150000 },
    { id: 't08', date: '2026-11-05', desc: 'Les piano Dimas', category: 'pendidikan', type: 'expense', amount: 600000 },
    { id: 't09', date: '2026-11-05', desc: 'Sayur & buah pasar', category: 'belanja', type: 'expense', amount: 210000 },
    { id: 't10', date: '2026-11-06', desc: 'Nonton bioskop keluarga', category: 'hiburan', type: 'expense', amount: 180000 },
    { id: 't11', date: '2026-11-07', desc: 'Tol & parkir', category: 'transport', type: 'expense', amount: 95000 },
    { id: 't12', date: '2026-11-08', desc: 'Belanja supermarket mingguan', category: 'belanja', type: 'expense', amount: 720000 },
    { id: 't13', date: '2026-11-09', desc: 'Obat & vitamin', category: 'kesehatan', type: 'expense', amount: 275000 },
    { id: 't14', date: '2026-11-10', desc: 'Kafe keluarga akhir pekan', category: 'makan', type: 'expense', amount: 240000 },
    { id: 't15', date: '2026-11-11', desc: 'Sabun, deterjen & tisu', category: 'rumah', type: 'expense', amount: 165000 },
    { id: 't16', date: '2026-11-12', desc: 'Ojek online antar anak', category: 'transport', type: 'expense', amount: 120000 },
    { id: 't17', date: '2026-11-13', desc: 'Buku & alat tulis sekolah', category: 'pendidikan', type: 'expense', amount: 340000 },
    { id: 't18', date: '2026-11-14', desc: 'Honor freelance desain Sari', category: null, type: 'income', amount: 1500000 },
    { id: 't19', date: '2026-11-14', desc: 'Belanja Pasar Minggu', category: 'belanja', type: 'expense', amount: 530000 },
    { id: 't20', date: '2026-11-15', desc: 'Tagihan air PDAM', category: 'listrik', type: 'expense', amount: 185000 },
    { id: 't21', date: '2026-11-16', desc: 'Langganan streaming film', category: 'hiburan', type: 'expense', amount: 149000 },
    { id: 't22', date: '2026-11-17', desc: 'Seragam sekolah Dimas', category: 'pakaian', type: 'expense', amount: 450000 },
    { id: 't23', date: '2026-11-18', desc: 'Makan malam ulang tahun Budi', category: 'makan', type: 'expense', amount: 520000 },
    { id: 't24', date: '2026-11-19', desc: 'Belanja supermarket mingguan', category: 'belanja', type: 'expense', amount: 685000 },
    { id: 't25', date: '2026-11-20', desc: 'Bensin motor & mobil', category: 'transport', type: 'expense', amount: 300000 },
    { id: 't26', date: '2026-11-21', desc: 'Periksa gigi Dimas', category: 'kesehatan', type: 'expense', amount: 400000 },
    { id: 't27', date: '2026-11-22', desc: 'Tagihan internet rumah', category: 'internet', type: 'expense', amount: 399000 },
    { id: 't28', date: '2026-11-23', desc: 'Belanja Pasar Minggu', category: 'belanja', type: 'expense', amount: 495000 },
    { id: 't29', date: '2026-11-24', desc: 'Perbaikan keran dapur', category: 'rumah', type: 'expense', amount: 250000 },
    { id: 't30', date: '2026-11-25', desc: 'SPP sekolah Dimas', category: 'pendidikan', type: 'expense', amount: 1250000 },
    { id: 't31', date: '2026-11-25', desc: 'Jajan anak sepulang sekolah', category: 'makan', type: 'expense', amount: 85000 },
    { id: 't32', date: '2026-11-26', desc: 'Ojek online ke kantor', category: 'transport', type: 'expense', amount: 110000 },
    { id: 't33', date: '2026-11-26', desc: 'Belanja supermarket mingguan', category: 'belanja', type: 'expense', amount: 640000 },
    { id: 't34', date: '2026-11-27', desc: 'Hadiah untuk tetangga', category: 'lainnya', type: 'expense', amount: 200000 },
  ],
  budgets: [
    { category: 'belanja', limit: 4000000 },
    { category: 'makan', limit: 1200000 },
    { category: 'transport', limit: 1000000 },
    { category: 'listrik', limit: 600000 },
    { category: 'internet', limit: 600000 },
    { category: 'pendidikan', limit: 2500000 },
    { category: 'kesehatan', limit: 800000 },
    { category: 'hiburan', limit: 500000 },
    { category: 'rumah', limit: 500000 },
    { category: 'pakaian', limit: 500000 },
    { category: 'lainnya', limit: 300000 },
  ],
  goals: [
    { id: 'g1', name: 'Dana Darurat', target: 30000000, saved: 18750000, note: 'Enam bulan pengeluaran pokok, di rekening terpisah.' },
    { id: 'g2', name: 'Liburan ke Yogyakarta', target: 8000000, saved: 5200000, note: 'Tiket kereta, hotel 3 malam, dan jajan — berangkat Desember.' },
    { id: 'g3', name: 'Laptop baru Dimas', target: 7500000, saved: 2400000, note: 'Untuk tugas sekolah dan belajar coding.' },
    { id: 'g4', name: 'Renovasi dapur', target: 15000000, saved: 6000000, note: 'Ganti kabinet dan kompor, dikerjakan bertahap.' },
  ],
  bills: [
    { id: 'b1', name: 'Listrik PLN', amount: 350000, dueDay: 5, paid: true },
    { id: 'b2', name: 'Air PDAM', amount: 185000, dueDay: 10, paid: true },
    { id: 'b3', name: 'Internet rumah', amount: 399000, dueDay: 15, paid: true },
    { id: 'b4', name: 'Langganan streaming', amount: 149000, dueDay: 16, paid: true },
    { id: 'b5', name: 'Cicilan motor', amount: 1100000, dueDay: 20, paid: true },
    { id: 'b6', name: 'SPP sekolah Dimas', amount: 1250000, dueDay: 25, paid: true },
    { id: 'b7', name: 'Iuran RT', amount: 50000, dueDay: 28, paid: false },
    { id: 'b8', name: 'Asuransi kesehatan', amount: 650000, dueDay: 30, paid: false },
  ],
};

const KEY = 'rumahku-v1';

export function loadStore() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch {
    // rusak: kembali ke data contoh
  }
  return structuredClone(SEED);
}

export function saveStore(store) {
  localStorage.setItem(KEY, JSON.stringify(store));
}

export function resetStore() {
  localStorage.removeItem(KEY);
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, name: 'Lainnya', color: '#94a3b8' };
}

export function monthLabel(key) {
  const found = MONTHS.find((m) => m.key === key);
  return found ? found.label : key;
}

export function formatIDR(n) {
  return 'Rp' + new Intl.NumberFormat('id-ID').format(Math.round(n));
}

export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return d + ' ' + names[m - 1] + ' ' + y;
}

export function monthTotals(store, monthKey) {
  const txs = store.transactions.filter((t) => t.date.startsWith(monthKey));
  const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  return { income, expense, remaining: income - expense };
}

export function spendingByCategory(store, monthKey) {
  const out = {};
  for (const t of store.transactions) {
    if (t.type !== 'expense' || !t.date.startsWith(monthKey)) continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return Object.entries(out)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function budgetStatus(store, monthKey) {
  const spent = spendingByCategory(store, monthKey);
  const map = Object.fromEntries(spent.map((s) => [s.category, s.amount]));
  return store.budgets.map((b) => {
    const used = map[b.category] || 0;
    return { ...b, used, left: b.limit - used, pct: b.limit ? used / b.limit : 0 };
  });
}
