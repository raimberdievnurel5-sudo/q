
"use strict";

/* ======================================
   NOVA PLATFORM — COMPLETE SCRIPT
====================================== */

const WHATSAPP_NUMBER = "996504553304";

const $ = id => document.getElementById(id);

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function showToast(message) {
  const toast = $("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function openWhatsApp(message) {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank");
}

/* ======================================
   PAGE NAVIGATION
====================================== */

function showPage(pageId) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("active", page.id === pageId);
  });

  $("mainNav")?.classList.remove("open");

  window.scrollTo({ top: 0, behavior: "smooth" });

  if (pageId === "cars") renderCars();
  if (pageId === "orders") renderOrders();
}

/* MOBILE MENU */

$("menuBtn")?.addEventListener("click", () => {
  $("mainNav")?.classList.toggle("open");
});

/* ======================================
   DARK / LIGHT THEME
====================================== */

if (localStorage.getItem("nova_theme") === "dark") {
  document.body.classList.add("dark");
}

function updateThemeButton() {
  if ($("themeBtn")) {
    $("themeBtn").textContent =
      document.body.classList.contains("dark") ? "☀️" : "🌙";
  }
}

updateThemeButton();

$("themeBtn")?.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  localStorage.setItem(
    "nova_theme",
    document.body.classList.contains("dark") ? "dark" : "light"
  );

  updateThemeButton();
});

/* ======================================
   TAXI / DELIVERY TABS
====================================== */

document.querySelectorAll(".tab-btn").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(tab =>
      tab.classList.remove("active")
    );

    document.querySelectorAll(".panel").forEach(panel =>
      panel.classList.add("hidden")
    );

    button.classList.add("active");
    $(button.dataset.tab)?.classList.remove("hidden");
  });
});

/* ======================================
   ORDERS
====================================== */

let orders = readStorage("nova_orders", []);

function saveOrder(type, details) {
  const order = {
    id: Date.now(),
    type,
    details,
    date: new Date().toLocaleString("ky-KG"),
    status: "Жаңы заказ"
  };

  orders.unshift(order);
  writeStorage("nova_orders", orders);
  renderOrders();

  return order;
}

function renderOrders() {
  const container = $("ordersList");
  if (!container) return;

  if (!orders.length) {
    container.innerHTML =
      '<p class="empty-state">Азырынча заказ жок.</p>';
    return;
  }

  container.innerHTML = orders.map(order => `
    <article class="order-card">
      <h3>${escapeHTML(order.type)}</h3>
      <p>${escapeHTML(order.details)}</p>
      <p>📅 ${escapeHTML(order.date)}</p>
      <p>Статус: ${escapeHTML(order.status)}</p>
    </article>
  `).join("");
}

/* ======================================
   GPS LOCATION
====================================== */

$("locationBtn")?.addEventListener("click", () => {
  const status = $("locationStatus");

  if (!navigator.geolocation) {
    status.textContent = "GPS браузерде жеткиликтүү эмес.";
    return;
  }

  status.textContent = "📍 Жайгашкан жер аныкталууда...";

  navigator.geolocation.getCurrentPosition(
    position => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      $("taxiFrom").value =
        `GPS: ${lat.toFixed(5)}, ${lon.toFixed(5)}`;

      $("taxiMap").innerHTML = `
        <iframe
          title="Карта"
          loading="lazy"
          src="https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.01}%2C${lat - 0.01}%2C${lon + 0.01}%2C${lat + 0.01}&layer=mapnik&marker=${lat}%2C${lon}">
        </iframe>
      `;

      $("openMapLink").href =
        `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`;

      status.textContent = "✅ Жайгашкан жер аныкталды.";
    },
    error => {
      status.textContent =
        error.code === 1
          ? "GPS колдонууга уруксат бер."
          : "Жайгашкан жерди аныктоо ишке ашкан жок.";
    },
    { enableHighAccuracy: true, timeout: 15000 }
  );
});

/* ======================================
   TAXI FORM
====================================== */

$("taxiForm")?.addEventListener("submit", event => {
  event.preventDefault();

  const from = $("taxiFrom").value.trim();
  const to = $("taxiTo").value.trim();
  const phone = $("taxiPhone").value.trim();
  const carClass = $("taxiClass").value;

  if (!from || !to || !phone) {
    showToast("Бардык талааларды толтур!");
    return;
  }

  const details =
    `Кайдан: ${from}\nКаякка: ${to}\nТелефон: ${phone}\nКласс: ${carClass}`;

  saveOrder("🚕 NOVA GO — Такси", details);
  openWhatsApp(`🚕 NOVA GO — ТАКСИ ЗАКАЗЫ\n\n${details}`);

  event.target.reset();
  showToast("Такси заказы даярдалды!");
});

/* ======================================
   DELIVERY FORM
====================================== */

$("deliveryForm")?.addEventListener("submit", event => {
  event.preventDefault();

  const details =
    `Алып кетүү: ${$("deliveryFrom").value.trim()}
Жеткирүү: ${$("deliveryTo").value.trim()}
Жүк: ${$("packageType").value}
Алуучу: ${$("receiverName").value.trim()}
Телефон: ${$("receiverPhone").value.trim()}`;

  saveOrder("📦 NOVA GO — Жеткирүү", details);
  openWhatsApp(`📦 ЖЕТКИРҮҮ ЗАКАЗЫ\n\n${details}`);

  event.target.reset();
  showToast("Жеткирүү заказы даярдалды!");
});

/* ======================================
   CARZONE
====================================== */

const defaultCars = [
  {
    id: 1,
    name: "BYD Song Plus EV",
    brand: "BYD",
    year: 2024,
    price: 22000,
    image: "",
    description: "Электр кроссовер."
  },
  {
    id: 2,
    name: "Toyota Camry 70",
    brand: "Toyota",
    year: 2021,
    price: 24500,
    image: "",
    description: "Ыңгайлуу седан."
  },
  {
    id: 3,
    name: "BMW 530i",
    brand: "BMW",
    year: 2020,
    price: 28000,
    image: "",
    description: "Премиум седан."
  },
  {
    id: 4,
    name: "Mercedes-Benz E200",
    brand: "Mercedes",
    year: 2019,
    price: 26000,
    image: "",
    description: "Комфорттуу унаа."
  },
  {
    id: 5,
    name: "Hyundai Sonata",
    brand: "Hyundai",
    year: 2022,
    price: 21000,
    image: "",
    description: "Заманбап седан."
  },
  {
    id: 6,
    name: "GAC AION N60",
    brand: "GAC",
    year: 2026,
    price: 24000,
    image: "",
    description: "Электр кроссовер."
  }
];

let cars = readStorage("nova_cars", null);

if (!Array.isArray(cars) || cars.length === 0) {
  cars = defaultCars;
  writeStorage("nova_cars", cars);
}

let favorites = readStorage("nova_favorites", []);
let onlyFavorites = false;

function money(price) {
  return Number(price).toLocaleString("en-US") + " $";
}

function renderCars() {
  const grid = $("carsGrid");
  if (!grid) return;

  const search = ($("carSearch")?.value || "").toLowerCase().trim();
  const brand = $("brandFilter")?.value || "all";
  const maxPrice = $("priceFilter")?.value || "all";

  const filtered = cars.filter(car => {
    const matchesSearch =
      `${car.name} ${car.brand} ${car.year}`
        .toLowerCase().includes(search);

    const matchesBrand =
      brand === "all" || car.brand === brand;

    const matchesPrice =
      maxPrice === "all" || car.price <= Number(maxPrice);

    const matchesFavorite =
      !onlyFavorites || favorites.includes(car.id);

    return matchesSearch &&
      matchesBrand &&
      matchesPrice &&
      matchesFavorite;
  });

  $("carCount").textContent = filtered.length;
  $("favoriteCount").textContent = favorites.length;

  if (!filtered.length) {
    grid.innerHTML =
      '<div class="empty-state">Машина табылган жок.</div>';
    return;
  }

  grid.innerHTML = filtered.map(car => {
    const image = car.image
      ? `<img class="car-image" src="${escapeHTML(car.image)}" alt="${escapeHTML(car.name)}" loading="lazy">`
      : `<div class="car-image-placeholder">🚘</div>`;

    return `
      <article class="car-card">
        ${image}
        <div class="car-info">
          <h3>${escapeHTML(car.name)}</h3>
          <p class="car-meta">${escapeHTML(car.brand)} · ${escapeHTML(car.year)}</p>
          <div class="car-price">${money(car.price)}</div>
          <div class="car-actions">
            <button class="primary-btn" data-car-details="${car.id}">
              Толук маалымат
            </button>
            <button class="favorite-btn" data-car-favorite="${car.id}">
              ${favorites.includes(car.id) ? "❤️" : "♡"}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

$("carSearch")?.addEventListener("input", renderCars);
$("brandFilter")?.addEventListener("change", renderCars);
$("priceFilter")?.addEventListener("change", renderCars);

$("favoritesFilter")?.addEventListener("click", () => {
  onlyFavorites = !onlyFavorites;

  $("favoritesFilter").textContent =
    onlyFavorites ? "Бардык машиналар" : "♡ Тандалгандар";

  renderCars();
});

$("carsGrid")?.addEventListener("click", event => {
  const favoriteButton = event.target.closest("[data-car-favorite]");
  const detailsButton = event.target.closest("[data-car-details]");

  if (favoriteButton) {
    const id = Number(favoriteButton.dataset.carFavorite);

    if (favorites.includes(id)) {
      favorites = favorites.filter(item => item !== id);
    } else {
      favorites.push(id);
    }

    writeStorage("nova_favorites", favorites);
    renderCars();
  }

  if (detailsButton) {
    showCarDetails(Number(detailsButton.dataset.carDetails));
  }
});

function showCarDetails(id) {
  const car = cars.find(item => item.id === id);
  if (!car) return;

  const image = car.image
    ? `<img src="${escapeHTML(car.image)}" alt="${escapeHTML(car.name)}">`
    : `<div class="car-image-placeholder">🚘</div>`;

  $("carDetails").innerHTML = `
    ${image}
    <h2>${escapeHTML(car.name)}</h2>
    <p>${escapeHTML(car.brand)} · ${escapeHTML(car.year)}</p>
    <h2 class="car-price">${money(car.price)}</h2>
    <p>${escapeHTML(car.description)}</p>
    <button class="primary-btn full" id="buyCarBtn">
      Сатып алуу боюнча байланышуу →
    </button>
  `;

  $("carModal").classList.remove("hidden");

  $("buyCarBtn").onclick = () => {
    openWhatsApp(
      `🚘 CARZONE\nМашина: ${car.name}\nЖылы: ${car.year}\nБаасы: ${money(car.price)}\nМаалымат бериңизчи.`
    );
  };
}

$("addCarForm")?.addEventListener("submit", event => {
  event.preventDefault();

  const name = $("newCarName").value.trim();
  const price = Number($("newCarPrice").value);
  const year = Number($("newCarYear").value);
  const image = $("newCarImage").value.trim();

  if (!name || price <= 0 || !Number.isInteger(year)) {
    showToast("Маалыматтарды туура толтур!");
    return;
  }

  cars.unshift({
    id: Date.now(),
    name,
    brand: name.split(" ")[0],
    price,
    year,
    image,
    description: "Колдонуучу кошкон автоунаа."
  });

  writeStorage("nova_cars", cars);
  event.target.reset();
  renderCars();

  showToast("Машина кошулду!");
});

/* ======================================
   NOVA SHOP
====================================== */

document.querySelectorAll(".product-order").forEach(button => {
  button.addEventListener("click", () => {
    $("productName").value = button.dataset.product;
    $("productQuantity").value = 1;
    showPage("shop");
    $("productName").focus();
  });
});

$("shoppingForm")?.addEventListener("submit", event => {
  event.preventDefault();

  const details =
    `Товар: ${$("productName").value.trim()}
Саны: ${$("productQuantity").value}
Дүкөн: ${$("shopName").value.trim()}
Дарек: ${$("shoppingAddress").value.trim()}
Телефон: ${$("shoppingPhone").value.trim()}
Кошумча: ${$("shoppingNote").value.trim()}`;

  saveOrder("🛒 NOVA SHOP — Заказ", details);
  openWhatsApp(`🛒 NOVA SHOP — ЗАКАЗ\n\n${details}`);

  event.target.reset();
  showToast("Заказ даярдалды!");
});

/* ======================================
   ACCOUNT — PASSWORD VALIDATION
====================================== */

// Демонстрациялык аккаунт маалыматы
let savedAccount = readStorage("nova_account", null);

function openProfile() {
  if ($("userEmail")) {
    $("userEmail").value = savedAccount?.email || "";
  }

  if ($("userName")) {
    $("userName").value = savedAccount?.name || "";
  }

  if ($("userPhone")) {
    $("userPhone").value = savedAccount?.phone || "";
  }

  if ($("userPassword")) {
    $("userPassword").value = "";
  }

  if ($("profileMessage")) {
    $("profileMessage").textContent = savedAccount
      ? "Маалыматты өзгөртүү үчүн учурдагы паролду киргиз."
      : "Биринчи жолу аккаунт түзүү үчүн пароль орнот.";
    $("profileMessage").style.color = "var(--muted)";
  }

  $("profileModal")?.classList.remove("hidden");
}

$("profileBtn")?.addEventListener("click", openProfile);

$("profileForm")?.addEventListener("submit", event => {
  event.preventDefault();

  const email = $("userEmail")?.value.trim() || "";
  const password = $("userPassword")?.value || "";
  const name = $("userName")?.value.trim() || "";
  const phone = $("userPhone")?.value.trim() || "";
  const message = $("profileMessage");

  function showError(text) {
    if (message) {
      message.textContent = text;
      message.style.color = "red";
    }
  }

  if (!email || !password || !name || !phone) {
    showError("❌ Бардык талааларды толтур!");
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError("❌ Email туура эмес!");
    return;
  }

  if (password.length < 8) {
    showError("❌ Пароль кеминде 8 белгиден турушу керек!");
    return;
  }

  // Биринчи аккаунт түзүү
  if (!savedAccount) {
    savedAccount = {
      email,
      password,
      name,
      phone
    };

    writeStorage("nova_account", savedAccount);

    message.textContent = "✅ Аккаунт ийгиликтүү түзүлдү!";
    message.style.color = "green";
    showToast("Аккаунт түзүлдү!");
    return;
  }

  // Мурунку паролду текшерүү
  if (password !== savedAccount.password) {
    showError("❌ Пароль туура эмес! Маалымат сакталган жок.");
    return;
  }

  // Пароль туура болгондо гана өзгөртүү
  savedAccount = {
    email,
    password: savedAccount.password,
    name,
    phone
  };

  writeStorage("nova_account", savedAccount);

  message.textContent = "✅ Маалымат ийгиликтүү сакталды!";
  message.style.color = "green";

  showToast("Маалымат сакталды!");
});

/* ======================================
   MODAL CLOSE
====================================== */

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => {
    $(button.dataset.close)?.classList.add("hidden");
  });
});

document.querySelectorAll(".modal").forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) {
      modal.classList.add("hidden");
    }
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    document.querySelectorAll(".modal").forEach(modal => {
      modal.classList.add("hidden");
    });
  }
});

/* ======================================
   START
====================================== */

renderCars();
renderOrders();
updateThemeButton();

console.log("NOVA PLATFORM — READY 🚀");
