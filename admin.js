// ДОЛЖЕН СОВПАДАТЬ С ADMIN_TOKEN на сервере
const ADMIN_TOKEN = "CHANGE_ME_TOKEN"; // поменяй на свой и в app.py / переменной окружения

const API_BASE = ""; // тот же домен; если backend на другом – впиши URL, как в main.js
const NEWS_KEY = "reality_news"; // только для события storage, не основное

const loginSection = document.getElementById("loginSection");
const panelSection = document.getElementById("panelSection");
const adminPasswordInput = document.getElementById("adminPassword");
const loginBtn = document.getElementById("loginBtn");
const loginError = document.getElementById("loginError");

const titleEnInput = document.getElementById("titleEn");
const titleRuInput = document.getElementById("titleRu");
const bodyEnInput = document.getElementById("bodyEn");
const bodyRuInput = document.getElementById("bodyRu");
const dateInput = document.getElementById("newsDate");
const imageUrlInput = document.getElementById("imageUrl");
const imagePreview = document.getElementById("imagePreview");

const saveNewsBtn = document.getElementById("saveNewsBtn");
const resetDefaultsBtn = document.getElementById("resetDefaultsBtn");
const statusText = document.getElementById("statusText");
const adminNewsList = document.getElementById("adminNewsList");

let editingId = null;
let isLoggedIn = false;

/* API helpers */

async function apiGetNews() {
  const res = await fetch(`${API_BASE}/api/news`);
  if (!res.ok) throw new Error("HTTP " + res.status);
  return await res.json();
}

async function apiCreateNews(item) {
  const res = await fetch(`${API_BASE}/api/news`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Admin-Token": ADMIN_TOKEN
    },
    body: JSON.stringify(item)
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return await res.json();
}

async function apiUpdateNews(id, item) {
  const res = await fetch(`${API_BASE}/api/news/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Admin-Token": ADMIN_TOKEN
    },
    body: JSON.stringify(item)
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return await res.json();
}

async function apiDeleteNews(id) {
  const res = await fetch(`${API_BASE}/api/news/${id}`, {
    method: "DELETE",
    headers: {
      "X-Admin-Token": ADMIN_TOKEN
    }
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return await res.json();
}

/* Render list */

async function renderNewsList() {
  adminNewsList.innerHTML = "";
  let news;
  try {
    news = await apiGetNews();
  } catch (e) {
    console.error(e);
    const p = document.createElement("p");
    p.style.fontSize = "12px";
    p.style.color = "#b91c1c";
    p.textContent = "Failed to load news from server.";
    adminNewsList.appendChild(p);
    return;
  }

  if (!news.length) {
    const p = document.createElement("p");
    p.style.fontSize = "12px";
    p.style.color = "#6b7280";
    p.textContent = "No news yet. Add the first one above.";
    adminNewsList.appendChild(p);
    return;
  }

  news.forEach(item => {
    const wrap = document.createElement("div");
    wrap.className = "admin-news-item";

    const top = document.createElement("div");
    top.className = "admin-news-top";

    const title = document.createElement("div");
    title.className = "admin-news-title";
    title.textContent = item.title_en || item.title_ru || "(no title)";

    const date = document.createElement("div");
    date.className = "admin-news-date";
    date.textContent = item.date || "";

    top.appendChild(title);
    top.appendChild(date);

    const body = document.createElement("div");
    body.className = "admin-news-body";
    body.textContent = item.body_en || item.body_ru || "";

    const imgInfo = document.createElement("div");
    imgInfo.style.fontSize = "11px";
    imgInfo.style.color = "#9ca3af";
    imgInfo.textContent = item.image_url ? `Image: ${item.image_url}` : "No image";

    const btnRow = document.createElement("div");
    btnRow.className = "admin-news-buttons";

    const editBtn = document.createElement("button");
    editBtn.className = "admin-mini-btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => {
      editingId = item.id;
      titleEnInput.value = item.title_en || "";
      titleRuInput.value = item.title_ru || "";
      bodyEnInput.value = item.body_en || "";
      bodyRuInput.value = item.body_ru || "";
      dateInput.value = item.date || "";
      imageUrlInput.value = item.image_url || "";
      updateImagePreview();
      statusText.textContent = "Editing existing news...";
    });

    const delBtn = document.createElement("button");
    delBtn.className = "admin-mini-btn danger";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", async () => {
      if (!confirm("Delete this news?")) return;
      try {
        await apiDeleteNews(item.id);
        statusText.textContent = "News deleted.";
        renderNewsList();
      } catch (e) {
        statusText.textContent = "Failed to delete.";
      }
    });

    btnRow.appendChild(editBtn);
    btnRow.appendChild(delBtn);

    wrap.appendChild(top);
    wrap.appendChild(body);
    wrap.appendChild(imgInfo);
    wrap.appendChild(btnRow);

    adminNewsList.appendChild(wrap);
  });
}

/* Form helpers */

function clearForm() {
  editingId = null;
  titleEnInput.value = "";
  titleRuInput.value = "";
  bodyEnInput.value = "";
  bodyRuInput.value = "";
  dateInput.value = "";
  imageUrlInput.value = "";
  updateImagePreview();
}

function updateImagePreview() {
  const url = imageUrlInput.value.trim();
  imagePreview.textContent = url ? `Preview URL: ${url}` : "";
}

async function handleSave() {
  const title_en = titleEnInput.value.trim();
  const title_ru = titleRuInput.value.trim();
  const body_en = bodyEnInput.value.trim();
  const body_ru = bodyRuInput.value.trim();
  const date = (dateInput.value.trim() || new Date().toISOString().slice(0, 10));
  const image_url = imageUrlInput.value.trim();

  if (!title_en && !title_ru) {
    statusText.textContent = "Enter at least one title (EN or RU).";
    return;
  }
  if (!body_en && !body_ru) {
    statusText.textContent = "Enter at least one body text (EN or RU).";
    return;
  }

  const payload = { title_en, title_ru, body_en, body_ru, date, image_url };

  try {
    if (editingId) {
      await apiUpdateNews(editingId, payload);
      statusText.textContent = "News updated.";
    } else {
      await apiCreateNews(payload);
      statusText.textContent = "News added.";
    }
    clearForm();
    renderNewsList();
  } catch (e) {
    console.error(e);
    statusText.textContent = "Failed to save news (check server / token).";
  }
}

async function handleResetDefaults() {
  if (!confirm("Reset news to default demo?")) return;

  // просто переписываем news.json локально через API? —
  // так как отдельного эндпоинта нет, сделаем вручную:
  const defaults = [
    {
      title_en: "Season 1 launch",
      title_ru: "Запуск первого сезона",
      body_en: "Reality opens its doors! Join the first wave of players and claim unique cosmetics.",
      body_ru: "Reality открывает двери! Заходи в первую волну игроков и забирай уникальную косметику.",
      date: "2025-11-14",
      image_url: ""
    },
    {
      title_en: "Weekend tournament",
      title_ru: "Турнир выходного дня",
      body_en: "Register in our Discord to join the weekend PvP tournament with prizes.",
      body_ru: "Регистрируйся в Discord и участвуй в PvP-турнире выходного дня с призами.",
      date: "2025-11-16",
      image_url: ""
    }
  ];

  try {
    // сперва очистим все новости: грузим, удаляем по очереди
    const existing = await apiGetNews();
    for (const n of existing) {
      await apiDeleteNews(n.id);
    }
    // добавляем дефолтные
    for (const d of defaults) {
      await apiCreateNews(d);
    }
    statusText.textContent = "News reset to default demo.";
    renderNewsList();
  } catch (e) {
    console.error(e);
    statusText.textContent = "Failed to reset demo news.";
  }
}

/* Login – простой, по паролю, который ты задашь */

loginBtn.addEventListener("click", () => {
  const value = adminPasswordInput.value;
  // тут можно сделать нормальную проверку с сервером,
  // но чтобы не городить лишний эндпоинт:
  if (value === ADMIN_TOKEN) {
    isLoggedIn = true;
    loginSection.style.display = "none";
    panelSection.style.display = "block";
    loginError.style.display = "none";
    renderNewsList();
  } else {
    loginError.style.display = "block";
    loginError.textContent = "Wrong password.";
  }
});

adminPasswordInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") loginBtn.click();
});

saveNewsBtn.addEventListener("click", handleSave);
resetDefaultsBtn.addEventListener("click", handleResetDefaults);
imageUrlInput.addEventListener("input", updateImagePreview);
