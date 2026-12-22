import { getInventoryData } from "../services/AssetService.js";
import { createAdminAsset } from "../services/AdminAssetService.js";
import { getAdminSession } from "../services/AuthService.js";

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function renderForm(categories) {
  return \`
    <section class="page-heading">
      <p class="eyebrow">Area administrasi</p>
      <h1>Tambah Aset</h1>
      <p>Catat aset baru milik Masjid Al-Kautsar ke dalam inventaris.</p>
    </section>
    <section class="admin-form-card">
      <form id="admin-asset-form" novalidate>
        <div class="admin-form-grid">
          <div class="admin-form-field admin-form-field--full">
            <label for="asset_name">Nama aset <span aria-hidden="true">*</span></label>
            <input id="asset_name" name="asset_name" type="text" maxlength="200" required placeholder="Contoh: Speaker aktif">
          </div>

          <div class="admin-form-field">
            <label for="category_id">Kategori <span aria-hidden="true">*</span></label>
            <select id="category_id" name="category_id" required>
              <option value="">Pilih kategori</option>
              \${categories.map((category) => \`
                <option value="\${escapeHtml(category.category_id)}">\${escapeHtml(category.category_name || category.name || "Kategori")}</option>
              \`).join("")}
            </select>
          </div>

          <div class="admin-form-field">
            <label for="asset_code">Kode aset <span class="admin-form-optional">(opsional)</span></label>
            <input id="asset_code" name="asset_code" type="text" maxlength="100" placeholder="Kosongkan untuk dibuat otomatis">
            <small>Kode akan dibuat otomatis jika kolom ini dikosongkan.</small>
          </div>

          <div class="admin-form-field">
            <label for="location">Lokasi <span aria-hidden="true">*</span></label>
            <input id="location" name="location" type="text" maxlength="200" required placeholder="Contoh: Ruang utama">
          </div>

          <div class="admin-form-field">
            <label for="condition">Kondisi aset <span aria-hidden="true">*</span></label>
            <select id="condition" name="condition" required>
              <option value="">Pilih kondisi</option>
              <option value="Baik">Baik</option>
              <option value="Perlu Perbaikan">Perlu Perbaikan</option>
              <option value="Rusak Ringan">Rusak Ringan</option>
              <option value="Rusak Berat">Rusak Berat</option>
            </select>
          </div>

          <div class="admin-form-field">
            <label for="acquisition_date_status">Informasi tanggal perolehan <span aria-hidden="true">*</span></label>
            <select id="acquisition_date_status" name="acquisition_date_status" required>
              <option value="Unknown">Tidak diketahui</option>
              <option value="Known">Diketahui</option>
            </select>
          </div>

          <div class="admin-form-field" id="acquisition-date-field" hidden>
            <label for="acquisition_date">Tanggal perolehan <span aria-hidden="true">*</span></label>
            <input id="acquisition_date" name="acquisition_date" type="date" disabled>
          </div>

          <div class="admin-form-field">
            <label for="current_value">Nilai saat ini (Rp) <span aria-hidden="true">*</span></label>
            <input id="current_value" name="current_value" type="number" min="0" step="1" inputmode="numeric" required placeholder="Contoh: 1500000">
          </div>

          <div class="admin-form-field admin-form-field--full">
            <label for="description">Keterangan <span class="admin-form-optional">(opsional)</span></label>
            <textarea id="description" name="description" rows="4" maxlength="2000" placeholder="Informasi tambahan mengenai aset..."></textarea>
          </div>
        </div>

        <p class="admin-form-required-note"><span aria-hidden="true">*</span> Wajib diisi.</p>
        <p class="admin-form-message" id="admin-asset-message" role="alert" aria-live="polite"></p>
        <div class="admin-form-actions">
          <button class="button button--outline" type="button" id="cancel-add-asset">Batal</button>
          <button class="button button--primary" type="submit" id="save-add-asset">Simpan aset</button>
        </div>
      </form>
    </section>
  \`;
}

export async function renderAdminAssetFormPage() {
  const content = document.getElementById("app-content");
  if (!content) return;

  if (!getAdminSession()) {
    content.className = "site-main";
    content.innerHTML = \`
      <section class="surface-card error-state" role="alert">
        <h2>Sesi Admin diperlukan</h2>
        <p>Silakan login kembali untuk menambahkan aset.</p>
      </section>
    \`;
    return;
  }

  content.className = "site-main";
  content.innerHTML = \`
    <section class="page-heading">
      <p class="eyebrow">Area administrasi</p>
      <h1>Tambah Aset</h1>
      <p>Memuat kategori...</p>
    </section>
    <section class="loading-panel" aria-live="polite">Menyiapkan formulir aset...</section>
  \`;

  try {
    const { categories } = await getInventoryData();
    if (!getAdminSession()) {
      content.innerHTML = '<section class="surface-card error-state"><h2>Sesi Admin berakhir</h2><p>Silakan login kembali.</p></section>';
      return;
    }
    content.innerHTML = renderForm(categories);

    const form = content.querySelector("#admin-asset-form");
    const message = content.querySelector("#admin-asset-message");
    const submit = content.querySelector("#save-add-asset");
    const dateStatus = form.elements.acquisition_date_status;
    const dateField = content.querySelector("#acquisition-date-field");
    const dateInput = form.elements.acquisition_date;

    const syncDateField = () => {
      const known = dateStatus.value === "Known";
      dateField.hidden = !known;
      dateInput.disabled = !known;
      dateInput.required = known;
      if (!known) dateInput.value = "";
    };
    dateStatus.addEventListener("change", syncDateField);
    syncDateField();

    content.querySelector("#cancel-add-asset").addEventListener("click", () => {
      window.dispatchEvent(new CustomEvent("alkautsar:show-dashboard"));
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      message.textContent = "";
      message.className = "admin-form-message";

      if (!form.reportValidity()) return;
      const formData = new FormData(form);
      const value = Number(formData.get("current_value"));

      if (!Number.isFinite(value) || value < 0) {
        message.textContent = "Nilai saat ini harus berupa angka nol atau lebih.";
        message.classList.add("is-error");
        form.elements.current_value.focus();
        return;
      }

      const asset = {
        asset_code: String(formData.get("asset_code") || "").trim(),
        asset_name: String(formData.get("asset_name") || "").trim(),
        category_id: String(formData.get("category_id") || ""),
        location: String(formData.get("location") || "").trim(),
        acquisition_date: dateStatus.value === "Known" ? String(formData.get("acquisition_date") || "") : "",
        acquisition_date_status: dateStatus.value,
        condition: String(formData.get("condition") || ""),
        current_value: value,
        description: String(formData.get("description") || "").trim()
      };

      if (!asset.asset_name || !asset.category_id || !asset.location || !asset.condition) {
        message.textContent = "Lengkapi semua kolom wajib.";
        message.classList.add("is-error");
        return;
      }
      if (asset.acquisition_date_status === "Known" && !asset.acquisition_date) {
        message.textContent = "Tanggal perolehan wajib diisi jika statusnya diketahui.";
        message.classList.add("is-error");
        dateInput.focus();
        return;
      }

      submit.disabled = true;
      submit.textContent = "Menyimpan...";
      try {
        const result = await createAdminAsset(asset);
        message.className = "admin-form-message is-success";
        message.textContent = \`Aset berhasil disimpan. Kode aset: \${result?.asset_code || "dibuat oleh sistem"}.\`;
        form.reset();
        syncDateField();
        content.querySelector("#admin-asset-success-actions")?.remove();
        form.insertAdjacentHTML("afterend", \`
          <div class="admin-form-success-actions" id="admin-asset-success-actions">
            <button class="button button--outline" type="button" id="add-another-asset">Tambah aset lagi</button>
            <button class="button button--primary" type="button" id="view-new-asset-dashboard">Kembali ke Dashboard</button>
          </div>
        \`);
        content.querySelector("#add-another-asset").addEventListener("click", () => {
          content.querySelector("#admin-asset-success-actions")?.remove();
          message.textContent = "";
          form.elements.asset_name.focus();
        });
        content.querySelector("#view-new-asset-dashboard").addEventListener("click", () => {
          window.dispatchEvent(new CustomEvent("alkautsar:show-dashboard"));
        });
      } catch (error) {
        message.className = "admin-form-message is-error";
        message.textContent = error.message || "Aset gagal disimpan. Silakan coba kembali.";
      } finally {
        submit.disabled = false;
        submit.textContent = "Simpan aset";
      }
    });
  } catch (error) {
    console.error("Gagal menyiapkan formulir aset:", error);
    content.innerHTML = \`
      <section class="surface-card error-state" role="alert">
        <h2>Formulir belum dapat dimuat</h2>
        <p>\${escapeHtml(error.message || "Terjadi kesalahan koneksi.")}</p>
        <button class="button button--primary" id="retry-admin-asset-form" type="button">Coba lagi</button>
      </section>
    \`;
    content.querySelector("#retry-admin-asset-form")?.addEventListener("click", renderAdminAssetFormPage);
  }
}
