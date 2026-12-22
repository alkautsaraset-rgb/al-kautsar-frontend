/**
 * Al-Kautsar Web App
 * Entry point frontend.
 *
 * API integration will be added in a dedicated service/configuration layer
 * after the browser cross-origin POST behavior has been verified.
 */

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

    <section class="surface-card" aria-live="polite">
      <p class="loading">
        Fondasi frontend berhasil dimuat. Koneksi ke backend GAS akan
        diintegrasikan setelah pengujian komunikasi lintas domain.
      </p>
    </section>
  `;

  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="site-footer__inner">
      © ${new Date().getFullYear()} Masjid Al-Kautsar
    </div>
  `;
}

document.addEventListener("DOMContentLoaded", renderApplicationShell);
