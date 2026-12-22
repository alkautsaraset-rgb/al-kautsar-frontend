import { renderAssetsPage } from "../pages/AssetsPage.js";
function renderApplicationShell() {
  const header = document.getElementById("app-header");
  const content = document.getElementById("app-content");
  const footer = document.getElementById("app-footer");
  if (!header || !content || !footer) return console.error("Struktur elemen aplikasi tidak lengkap.");
  header.className = "site-header";
  header.innerHTML = `<div class="site-header__inner"><a class="site-brand" href="./" aria-label="Al-Kautsar, beranda"><span class="site-brand__mark" aria-hidden="true">AK</span><span><span class="site-brand__name">Al-Kautsar</span><span class="site-brand__caption">Manajemen Aset Masjid</span></span></a><span class="header-tag">Sistem Inventaris</span></div>`;
  footer.className = "site-footer";
  footer.innerHTML = `<div class="site-footer__inner">© ${new Date().getFullYear()} Masjid Al-Kautsar · Sistem Informasi Manajemen Aset</div>`;
  renderAssetsPage();
}
document.addEventListener("DOMContentLoaded", renderApplicationShell);
