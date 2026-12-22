import { getPublicBootstrap, listAssets } from "./api.js";

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function renderApplicationShell() {
  const header = document.getElementById("app-header");
  const content = document.getElementById("app-content");
  const footer = document.getElementById("app-footer");

  if (!header || !content || !footer) {
    console.error("Struktur elemen aplikasi tidak lengkap.");
    return;
  }

  header.className = "site-header";
  header.innerHTML = `
    <div class="site-header__inner">
      <div class="site-brand">
        <div class="site-brand__mark" aria-hidden="true">AK</div>
        <div>
          <p class="site-brand__name">Al-Kautsar</p>
          <p class="site-brand__caption">Manajemen Aset Masjid</p>
        </div>
      </div>
    </div>
  `;

  content.className = "site-main";
  content.innerHTML = `
    <section class="page-heading">
      <h1>Inventaris Aset</h1>
      <p>Sistem Informasi Manajemen Aset Masjid Al-Kautsar.</p>
    </section>
    <section class="surface-card" aria-live="polite" id="dashboard-content">
      <p class="loading">Menghubungkan ke database aset...</p>
    </section>
  `;

  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="site-footer__inner">
      © ${new Date().getFullYear()} Masjid Al-Kautsar
    </div>
  `;

  loadPublicData();
}

async function loadPublicData() {
  const panel = document.getElementById("dashboard-content");
  if (!panel) return;

  try {
    const [bootstrap, assets] = await Promise.all([
      getPublicBootstrap(),
      listAssets()
    ]);

    const categories = Array.isArray(bootstrap?.categories)
      ? bootstrap.categories
      : [];

    const assetList = Array.isArray(assets) ? assets : [];

    const categoryMarkup = categories.length
      ? categories.map((category) => `
          <span style="display:inline-block;margin:4px 6px 4px 0;padding:7px 11px;border:1px solid var(--color-border);border-radius:999px;color:var(--color-muted);font-size:.85rem">
            ${escapeHtml(category.category_name || category.name || "Kategori")}
          </span>
        `).join("")
      : "<p class='loading'>Belum ada kategori yang tersedia.</p>";

    const assetMarkup = assetList.length
      ? `
          <div style="display:grid;gap:12px;margin-top:16px">
            ${assetList.map((asset) => `
              <article style="padding:14px;border:1px solid var(--color-border);border-radius:10px">
                <strong>${escapeHtml(asset.asset_name || asset.name || "Aset tanpa nama")}</strong>
                <p style="margin:6px 0 0;color:var(--color-muted);font-size:.9rem">
                  ${escapeHtml(asset.asset_code || "")}
                  ${asset.location ? " · " + escapeHtml(asset.location) : ""}
                </p>
              </article>
            `).join("")}
          </div>
        `
      : `
          <p style="margin:14px 0 0;color:var(--color-muted)">
            Belum ada data aset yang ditampilkan.
          </p>
        `;

    panel.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:22px">
        <div style="flex:1;min-width:150px;padding:16px;border-radius:12px;background:#f0f7f1">
          <p style="margin:0;color:var(--color-muted);font-size:.85rem">Total aset</p>
          <p style="margin:6px 0 0;color:var(--color-primary);font-size:1.7rem;font-weight:750">${assetList.length}</p>
        </div>
        <div style="flex:1;min-width:150px;padding:16px;border-radius:12px;background:#f8f5e9">
          <p style="margin:0;color:var(--color-muted);font-size:.85rem">Kategori</p>
          <p style="margin:6px 0 0;color:var(--color-primary);font-size:1.7rem;font-weight:750">${categories.length}</p>
        </div>
      </div>
      <h2 style="margin:0 0 10px;font-size:1.05rem">Kategori Aset</h2>
      <div>${categoryMarkup}</div>
      <h2 style="margin:24px 0 10px;font-size:1.05rem">Daftar Aset</h2>
      ${assetMarkup}
    `;
  } catch (error) {
    console.error("Gagal memuat data publik:", error);
    panel.innerHTML = `
      <p style="margin:0;color:#b42318;font-weight:650">Data belum dapat dimuat.</p>
      <p style="margin:8px 0 0;color:var(--color-muted)">
        ${escapeHtml(error.message || "Terjadi kesalahan koneksi.")}
      </p>
      <button id="retry-load" type="button" style="margin-top:16px;padding:10px 16px;border:0;border-radius:8px;background:var(--color-primary);color:white">
        Coba lagi
      </button>
    `;

    document.getElementById("retry-load")?.addEventListener("click", loadPublicData);
  }
}

document.addEventListener("DOMContentLoaded", renderApplicationShell);
