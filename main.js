const LANG_KEY = "reality_lang";
let currentLang = localStorage.getItem(LANG_KEY) || "en";

// если backend на том же домене:
const API_BASE = ""; // будет работать как fetch("/api/news")
// если на другом домене, например https://api.reality-mc.net, то:
// const API_BASE = "https://api.reality-mc.net";

function applyLanguage() {
  document.documentElement.lang = currentLang === "ru" ? "ru" : "en";

  document.querySelectorAll("[data-lang-en]").forEach(el => {
    const txt = el.getAttribute(`data-lang-${currentLang}`);
    if (txt !== null) el.textContent = txt;
  });

  document.querySelectorAll(".lang-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.lang === currentLang);
  });

  if (document.getElementById("newsList")) {
    loadAndRenderNews();
  }
}

function switchLanguage(lang) {
  currentLang = lang;
  localStorage.setItem(LANG_KEY, lang);
  applyLanguage();
}

/* Nav (mobile) */
function setupNav() {
  const btn = document.getElementById("navToggle");
  const nav = document.getElementById("siteNav");
  const overlay = document.getElementById("mobileNavOverlay");
  if (!btn || !nav || !overlay) return;

  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("mobile-open");
    overlay.classList.toggle("show", open);
  });

  overlay.addEventListener("click", () => {
    nav.classList.remove("mobile-open");
    overlay.classList.remove("show");
  });

  nav.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", () => {
      nav.classList.remove("mobile-open");
      overlay.classList.remove("show");
    });
  });
}

/* Copy IP */
function setupCopyIp() {
  const btn = document.getElementById("copyIpBtn");
  const ipEl = document.getElementById("serverIp");
  if (!btn || !ipEl) return;

  btn.addEventListener("click", async () => {
    const ip = ipEl.textContent.trim();
    try {
      await navigator.clipboard.writeText(ip);
      const original = btn.textContent;
      btn.textContent = currentLang === "ru" ? "Скопировано" : "Copied";
      setTimeout(() => {
        btn.textContent = original;
      }, 1200);
    } catch (e) {
      alert(currentLang === "ru" ? "Не удалось скопировать IP" : "Failed to copy IP");
    }
  });
}

/* News via API */

async function fetchNews() {
  try {
    const res = await fetch(`${API_BASE}/api/news`);
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.json();
  } catch (e) {
    console.error("Failed to load news:", e);
    return null;
  }
}

async function loadAndRenderNews() {
  const container = document.getElementById("newsList");
  if (!container) return;

  container.innerHTML = "";

  const loading = document.createElement("p");
  loading.className = "page-subtitle";
  loading.textContent = currentLang === "ru" ? "Загрузка новостей..." : "Loading news...";
  container.appendChild(loading);

  const news = await fetchNews();

  container.innerHTML = "";

  if (!news || !news.length) {
    const p = document.createElement("p");
    p.className = "page-subtitle";
    p.textContent = currentLang === "ru"
      ? "Новостей пока нет."
      : "No news yet.";
    container.appendChild(p);
    return;
  }

  news.forEach(item => {
    const card = document.createElement("article");
    card.className = "news-card";

    const imgWrap = document.createElement("div");
    imgWrap.className = "news-image-wrapper";

    if (item.image_url) {
      const img = document.createElement("img");
      img.className = "news-image";
      img.src = item.image_url;
      img.alt = item.title_en || "News image";
      imgWrap.appendChild(img);
    } else {
      const ph = document.createElement("div");
      ph.className = "news-placeholder";
      ph.textContent = currentLang === "ru" ? "Без изображения" : "No image";
      imgWrap.appendChild(ph);
    }

    const content = document.createElement("div");
    content.className = "news-content";

    const titleRow = document.createElement("div");
    titleRow.className = "news-title-row";

    const title = document.createElement("div");
    title.className = "news-title";
    title.textContent = currentLang === "ru"
      ? item.title_ru || item.title_en
      : item.title_en || item.title_ru;

    const date = document.createElement("div");
    date.className = "news-date";
    date.textContent = item.date || "";

    titleRow.appendChild(title);
    titleRow.appendChild(date);

    const body = document.createElement("div");
    body.className = "news-body";
    body.textContent = currentLang === "ru"
      ? item.body_ru || item.body_en
      : item.body_en || item.body_ru;

    const tag = document.createElement("div");
    tag.className = "news-tag";
    tag.textContent = currentLang === "ru" ? "Обновление сервера" : "Server update";

    content.appendChild(titleRow);
    content.appendChild(body);
    content.appendChild(tag);

    card.appendChild(imgWrap);
    card.appendChild(content);

    container.appendChild(card);
  });
}

/* Init */

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".lang-btn").forEach(btn => {
    btn.addEventListener("click", () => switchLanguage(btn.dataset.lang));
  });

  setupNav();
  setupCopyIp();
  applyLanguage();
});
