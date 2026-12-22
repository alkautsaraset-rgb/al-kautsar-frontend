function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

export function renderAssetCard(asset, categoryName = "Tanpa kategori") {
  const name = asset.asset_name || asset.name || "Aset tanpa nama";
  const code = asset.asset_code || "-";
  const location = asset.location || "Lokasi belum diisi";
  const condition = asset.condition || "Belum ditentukan";

  return `
    <article class="asset-card">
      <div class="asset-card__body">
        <div class="asset-card__topline">
          <span class="asset-card__category">${escapeHtml(categoryName)}</span>
          <span class="asset-card__condition">${escapeHtml(condition)}</span>
        </div>
        <h3 class="asset-card__title">${escapeHtml(name)}</h3>
        <p class="asset-card__meta">
          <span>${escapeHtml(code)}</span>
          <span aria-hidden="true">·</span>
          <span>${escapeHtml(location)}</span>
        </p>
      </div>
      <button class="button button--outline asset-card__action" type="button"
        data-asset-detail="${escapeHtml(asset.asset_id || asset.id || code)}">
        Lihat detail
      </button>
    </article>
  `;
}
