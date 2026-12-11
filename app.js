const STORAGE_KEY = "parkir_offline_records_v1";
const TARIF_PER_JAM = {
  Motor: 2000,
  Mobil: 5000,
};

const formMasuk = document.getElementById("formMasuk");
const inputPlat = document.getElementById("platNomor");
const selectJenis = document.getElementById("jenisKendaraan");
const inputCatatan = document.getElementById("catatan");
const formAlert = document.getElementById("formAlert");

const searchInput = document.getElementById("searchPlat");
const filterStatus = document.getElementById("filterStatus");
const btnResetAll = document.getElementById("btnResetAll");
const tableBody = document.getElementById("parkirTableBody");

const statAktif = document.getElementById("statAktif");
const statSelesai = document.getElementById("statSelesai");
const statPendapatan = document.getElementById("statPendapatan");

function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function formatRupiah(nominal) {
  return "Rp " + Number(nominal || 0).toLocaleString("id-ID");
}

function formatDateTime(isoString) {
  if (!isoString) return "-";
  const date = new Date(isoString);
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function hitungDurasiJam(masukIso, keluarIso) {
  const diffMs = Math.max(0, new Date(keluarIso) - new Date(masukIso));
  return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60)));
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showAlert(message, type) {
  formAlert.textContent = message;
  formAlert.className = `alert-msg ${type}`;
  clearTimeout(showAlert.timer);
  showAlert.timer = setTimeout(() => {
    formAlert.className = "alert-msg";
    formAlert.textContent = "";
  }, 3000);
}

function updateStats(records) {
  const aktif = records.filter((r) => !r.waktuKeluar).length;
  const selesai = records.filter((r) => Boolean(r.waktuKeluar)).length;
  const pendapatan = records.reduce((sum, r) => sum + (r.biaya || 0), 0);

  statAktif.textContent = aktif;
  statSelesai.textContent = selesai;
  statPendapatan.textContent = formatRupiah(pendapatan);
}

function renderTable() {
  const records = loadRecords();
  updateStats(records);

  const keyword = searchInput.value.trim().toUpperCase();
  const statusFilter = filterStatus.value;

  const filtered = records.filter((item) => {
    const matchPlat =
      !keyword ||
      item.plat.includes(keyword) ||
      (item.catatan && item.catatan.toUpperCase().includes(keyword));
    const isSelesai = Boolean(item.waktuKeluar);
    const matchStatus =
      statusFilter === "semua" ||
      (statusFilter === "aktif" && !isSelesai) ||
      (statusFilter === "selesai" && isSelesai);
    return matchPlat && matchStatus;
  });

  if (filtered.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="9" class="empty-state">Belum ada data parkir yang sesuai.</td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = filtered
    .map((item, idx) => {
      const isSelesai = Boolean(item.waktuKeluar);
      const durasiTeks = isSelesai ? `${item.durasiJam} jam` : "Berjalan";
      const statusBadge = isSelesai
        ? '<span class="badge badge-done">Sudah Keluar</span>'
        : '<span class="badge badge-active">Sedang Parkir</span>';
      const catatanHtml = item.catatan
        ? `<div style="font-size:0.78rem;color:#6b7b82;">${escapeHtml(item.catatan)}</div>`
        : "";

      return `
        <tr>
          <td>${idx + 1}</td>
          <td>
            <div class="plat-code">${escapeHtml(item.plat)}</div>
            ${catatanHtml}
          </td>
          <td>${escapeHtml(item.jenis)}</td>
          <td>${formatDateTime(item.waktuMasuk)}</td>
          <td>${formatDateTime(item.waktuKeluar)}</td>
          <td>${durasiTeks}</td>
          <td>${isSelesai ? formatRupiah(item.biaya) : "-"}</td>
          <td>${statusBadge}</td>
          <td>
            <div class="actions-cell">
              ${
                !isSelesai
                  ? `<button type="button" class="btn btn-sand btn-sm" data-action="keluar" data-id="${item.id}">Keluar</button>`
                  : ""
              }
              <button type="button" class="btn btn-rose btn-sm" data-action="hapus" data-id="${item.id}">Hapus</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

formMasuk.addEventListener("submit", (event) => {
  event.preventDefault();
  const plat = inputPlat.value.trim().toUpperCase().replace(/\s+/g, " ");
  const jenis = selectJenis.value;
  const catatan = inputCatatan.value.trim();

  if (!plat) {
    showAlert("Plat nomor wajib diisi.", "error");
    inputPlat.focus();
    return;
  }

  const records = loadRecords();
  const masihParkir = records.some((r) => r.plat === plat && !r.waktuKeluar);
  if (masihParkir) {
    showAlert(`Kendaraan ${plat} masih tercatat sedang parkir.`, "error");
    return;
  }

  const newRecord = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    plat,
    jenis,
    catatan,
    waktuMasuk: new Date().toISOString(),
    waktuKeluar: null,
    durasiJam: 0,
    biaya: 0,
  };

  records.unshift(newRecord);
  saveRecords(records);
  formMasuk.reset();
  inputPlat.focus();
  showAlert(`Kendaraan ${plat} (${jenis}) berhasil dicatat masuk.`, "success");
  renderTable();
});

tableBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const { action, id } = button.dataset;
  const records = loadRecords();
  const index = records.findIndex((r) => r.id === id);
  if (index === -1) return;

  if (action === "keluar") {
    const item = records[index];
    const waktuKeluar = new Date().toISOString();
    const durasiJam = hitungDurasiJam(item.waktuMasuk, waktuKeluar);
    const tarif = TARIF_PER_JAM[item.jenis] || 2000;
    const biaya = durasiJam * tarif;

    records[index] = {
      ...item,
      waktuKeluar,
      durasiJam,
      biaya,
    };
    saveRecords(records);
    renderTable();
    showAlert(
      `${item.plat} keluar (${durasiJam} jam) — Biaya ${formatRupiah(biaya)}.`,
      "success"
    );
  } else if (action === "hapus") {
    const plat = records[index].plat;
    records.splice(index, 1);
    saveRecords(records);
    renderTable();
    showAlert(`Data ${plat} dihapus.`, "success");
  }
});

searchInput.addEventListener("input", renderTable);
filterStatus.addEventListener("change", renderTable);

btnResetAll.addEventListener("click", () => {
  const records = loadRecords();
  if (records.length === 0) return;
  if (confirm("Hapus semua data parkir yang tersimpan di browser ini?")) {
    localStorage.removeItem(STORAGE_KEY);
    renderTable();
    showAlert("Semua data parkir telah dibersihkan.", "success");
  }
});

renderTable();
