/* =========================================================
   KrishiConnect — Front-end script (plain JavaScript)
   ---------------------------------------------------------
   PART A: Shared helpers (used on every page)
   PART B: Farmer dashboard (runs only on farmer.html)
   PART C: Start-up

   IMPORTANT: this is a prototype. There is no server,
   database, login or payment system. All data below is
   fictional demo data kept in JavaScript variables, so
   every change resets when the page is reloaded.
   ========================================================= */

"use strict";


/* =========================================================
   PART A: SHARED HELPERS
   ========================================================= */

// Makes typed text safe to put inside HTML
// (stops something like "<b>" from being treated as real HTML).
function escapeHTML(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Shows a short message at the bottom of the screen.
// type can be "info", "success" or "error".
let toastTimer = null;

function showToast(message, type = "info") {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.className = "toast toast-" + type + " show";

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3500);
}

// Any element with data-coming-soon="Feature name" shows a
// "coming soon" message instead of navigating.
function setupComingSoonLinks() {
  document.querySelectorAll("[data-coming-soon]").forEach((element) => {
    element.addEventListener("click", (event) => {
      event.preventDefault();
      showToast(element.dataset.comingSoon + " is coming soon. In the meantime, try the farmer dashboard!");
    });
  });
}

// If an image with data-fallback fails to load (for example, no
// internet), replace it with a coloured box showing the fallback text.
function setupImageFallbacks() {
  document.querySelectorAll("img[data-fallback]").forEach((img) => {
    const showFallback = () => {
      const box = img.parentElement;
      box.dataset.fallbackText = img.dataset.fallback;
      box.classList.add("img-failed");
    };

    img.addEventListener("error", showFallback);

    // The image may already have failed before this script ran.
    if (img.complete && img.naturalWidth === 0) {
      showFallback();
    }
  });
}

// Landing page: close the mobile menu after a menu link is tapped.
function setupLandingMenu() {
  const toggle = document.getElementById("nav-toggle");
  if (!toggle) return;

  document.querySelectorAll(".nav-menu a").forEach((link) => {
    link.addEventListener("click", () => {
      toggle.checked = false;
    });
  });
}


/* =========================================================
   PART B: FARMER DASHBOARD
   ========================================================= */

/* ---------- B1. Demo data (fictional) ---------- */

const farmerProfile = {
  name: "Rahim Uddin",
  farm: "Rahim Agro Farm",
  location: "Bogura, Bangladesh"
};

// Newest products first.
let products = [
  {
    id: 5,
    name: "Eggplant (Brinjal)",
    category: "Vegetables",
    quantity: 350,
    unit: "kg",
    price: 40,
    location: "Bogura Sadar, Bogura",
    harvestDate: "2026-12-01",
    description: "Long purple eggplant, freshly picked and sorted. Packed in 20 kg plastic crates.",
    status: "Active",
    image: null
  },
  {
    id: 4,
    name: "Tomato",
    category: "Vegetables",
    quantity: 800,
    unit: "kg",
    price: 45,
    location: "Bogura Sadar, Bogura",
    harvestDate: "2026-11-28",
    description: "Firm, bright red tomatoes, grade A. Suitable for retail shelves and restaurants.",
    status: "Active",
    image: null
  },
  {
    id: 3,
    name: "Potato (Diamond)",
    category: "Vegetables",
    quantity: 25,
    unit: "quintal",
    price: 2800,
    location: "Shibganj, Bogura",
    harvestDate: "2026-11-20",
    description: "Medium-sized Diamond potatoes, cleaned and packed in 50 kg jute sacks.",
    status: "Active",
    image: null
  },
  {
    id: 2,
    name: "Aman Rice",
    category: "Grains",
    quantity: 3,
    unit: "ton",
    price: 52000,
    location: "Sherpur, Bogura",
    harvestDate: "2026-11-15",
    description: "Newly harvested Aman season rice, sun-dried and milled. Low broken-grain percentage.",
    status: "Active",
    image: null
  },
  {
    id: 1,
    name: "Green Chilli",
    category: "Vegetables",
    quantity: 120,
    unit: "kg",
    price: 90,
    location: "Gabtali, Bogura",
    harvestDate: "2026-11-30",
    description: "Hot green chillies, hand-picked. Currently reserved for a regular buyer.",
    status: "Paused",
    image: null
  }
];

// Sample incoming orders, newest first. Buyers are fictional businesses.
let orders = [
  {
    id: "KC-1024",
    buyer: "Green Basket Grocery",
    product: "Tomato",
    quantity: 150,
    unit: "kg",
    price: 45,
    date: "2026-12-04",
    location: "Mirpur, Dhaka",
    status: "Pending"
  },
  {
    id: "KC-1023",
    buyer: "Spice Route Restaurant",
    product: "Eggplant (Brinjal)",
    quantity: 60,
    unit: "kg",
    price: 40,
    date: "2026-12-03",
    location: "Gulshan, Dhaka",
    status: "Pending"
  },
  {
    id: "KC-1021",
    buyer: "Padma Traders (Wholesale)",
    product: "Potato (Diamond)",
    quantity: 10,
    unit: "quintal",
    price: 2800,
    date: "2026-12-01",
    location: "Shaheb Bazar, Rajshahi",
    status: "Confirmed"
  },
  {
    id: "KC-1019",
    buyer: "FreshCity Supermarket",
    product: "Aman Rice",
    quantity: 1,
    unit: "ton",
    price: 52000,
    date: "2026-11-28",
    location: "Agrabad, Chattogram",
    status: "In Transit"
  },
  {
    id: "KC-1016",
    buyer: "Sunrise Hotel Kitchen",
    product: "Tomato",
    quantity: 80,
    unit: "kg",
    price: 44,
    date: "2026-11-22",
    location: "Bogura Sadar, Bogura",
    status: "Delivered"
  },
  {
    id: "KC-1012",
    buyer: "Dhaka Fresh Wholesale",
    product: "Potato (Diamond)",
    quantity: 15,
    unit: "quintal",
    price: 2750,
    date: "2026-11-18",
    location: "Kawran Bazar, Dhaka",
    status: "Delivered"
  }
];


/* ---------- B2. Fixed settings ---------- */

// Used to add up quantities that are in different units.
const UNIT_IN_KG = { kg: 1, quintal: 100, ton: 1000 };

// Dashboard sections: the part after "#" in the URL → page title.
const SECTION_TITLES = {
  "dashboard": "Dashboard",
  "add-produce": "Add Produce",
  "products": "My Products",
  "orders": "Orders",
  "tracking": "Order Tracking"
};

const ORDER_STATUSES = ["Pending", "Confirmed", "In Transit", "Delivered", "Rejected"];

// The four stages shown in the tracking timeline.
const TRACKING_STEPS = [
  { title: "Order Placed",       text: "The buyer placed this order." },
  { title: "Order Confirmed",    text: "You accepted the order and its price." },
  { title: "Produce Dispatched", text: "The produce left your farm for delivery." },
  { title: "Delivered",          text: "The buyer received the produce." }
];

// How many tracking stages each status has reached.
const STATUS_TO_STEP = { "Pending": 1, "Confirmed": 2, "In Transit": 3, "Delivered": 4 };

// Emoji shown when a product has no photo. The first keyword that
// matches the product name wins; otherwise the category icon is used.
const NAME_ICONS = [
  ["tomato", "🍅"], ["potato", "🥔"], ["eggplant", "🍆"], ["brinjal", "🍆"],
  ["chilli", "🌶️"], ["chili", "🌶️"], ["onion", "🧅"], ["garlic", "🧄"],
  ["carrot", "🥕"], ["cucumber", "🥒"], ["corn", "🌽"], ["maize", "🌽"],
  ["cabbage", "🥬"], ["spinach", "🥬"], ["mango", "🥭"], ["banana", "🍌"],
  ["pineapple", "🍍"], ["watermelon", "🍉"], ["lemon", "🍋"], ["apple", "🍎"],
  ["coconut", "🥥"], ["rice", "🌾"], ["wheat", "🌾"], ["lentil", "🫘"], ["dal", "🫘"]
];

const CATEGORY_ICONS = {
  "Vegetables": "🥬",
  "Fruits": "🍎",
  "Grains": "🌾",
  "Other Agricultural Products": "🧺"
};

// The Add Produce form fields that are checked on submit.
const PRODUCT_FIELDS = [
  "product-name", "product-category", "product-quantity", "product-unit",
  "product-price", "product-location", "product-harvest", "product-description",
  "product-image"
];


/* ---------- B3. Page state (what is happening right now) ---------- */

let nextProductId = 100;       // id for the next new product
let editingProductId = null;   // id of the product being edited, or null
let formImage = null;          // image currently shown in the form preview
let trackedOrderId = null;     // order selected in Order Tracking
let orderStatusFilter = "All"; // status chip selected in Orders
let confirmCallback = null;    // what to do if the user clicks "Confirm"


/* ---------- B4. Small helper functions ---------- */

function byId(id) {
  return document.getElementById(id);
}

function formatNumber(number) {
  // "en-IN" uses lakh-style grouping (1,00,000), as is common in Bangladesh.
  return Number(number).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function formatTaka(amount) {
  return "৳" + formatNumber(amount);
}

function formatQuantity(quantity, unit) {
  return formatNumber(quantity) + " " + unit;
}

function formatDate(isoDate) {
  if (!isoDate) return "—";
  return new Date(isoDate + "T00:00:00").toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric"
  });
}

function findProduct(id) {
  return products.find((product) => product.id === id);
}

function findOrder(id) {
  return orders.find((order) => order.id === id);
}

function orderTotal(order) {
  return order.quantity * order.price;
}

function initials(name) {
  return name.trim().split(/\s+/).map((word) => word[0]).slice(0, 2).join("").toUpperCase();
}

function productIcon(product) {
  const name = product.name.toLowerCase();
  const match = NAME_ICONS.find(([keyword]) => name.includes(keyword));
  return match ? match[1] : (CATEGORY_ICONS[product.category] || "🧺");
}

// Photo if there is one, otherwise the emoji icon.
function productVisualHTML(product, iconClass) {
  if (product.image) {
    return `<img src="${product.image}" alt="${escapeHTML(product.name)}">`;
  }
  return `<span class="${iconClass}" aria-hidden="true">${productIcon(product)}</span>`;
}

function statusBadgeHTML(status) {
  const cssClass = "status-" + status.toLowerCase().replace(/\s+/g, "-");
  return `<span class="status-badge ${cssClass}">${escapeHTML(status)}</span>`;
}


/* ---------- B5. Moving between dashboard sections ---------- */

// The URL hash (e.g. farmer.html#orders) decides which section is shown.
// This means the browser's Back button and direct links also work.
function currentSectionName() {
  const name = window.location.hash.replace("#", "");
  return SECTION_TITLES[name] ? name : "dashboard";
}

function showSection(moveFocus) {
  const name = currentSectionName();

  // Leaving the form while editing cancels the edit.
  if (name !== "add-produce" && editingProductId !== null) {
    exitEditMode();
  }

  document.querySelectorAll(".dash-section").forEach((section) => {
    section.hidden = section.id !== "section-" + name;
  });

  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (link.dataset.nav === name) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  const title = (name === "add-produce" && editingProductId !== null) ? "Edit Product" : SECTION_TITLES[name];
  byId("page-title").textContent = title;
  document.title = title + " | KrishiConnect Farmer";

  closeSidebar();
  window.scrollTo(0, 0);

  // Move keyboard/screen-reader focus to the new section's heading.
  if (moveFocus) {
    const heading = document.querySelector("#section-" + name + " h2");
    if (heading) heading.focus({ preventScroll: true });
  }
}

function goToSection(name) {
  if (window.location.hash === "#" + name) {
    showSection(true); // already there: no "hashchange" event, so update directly
  } else {
    window.location.hash = name;
  }
}

function openSidebar() {
  byId("sidebar").classList.add("open");
  byId("sidebar-backdrop").classList.add("show");
  byId("menu-btn").setAttribute("aria-expanded", "true");
  byId("sidebar-close").focus();
}

function closeSidebar() {
  byId("sidebar").classList.remove("open");
  byId("sidebar-backdrop").classList.remove("show");
  byId("menu-btn").setAttribute("aria-expanded", "false");
}


/* ---------- B6. Drawing the page from the data ---------- */

// Call this after ANY change to products, orders or the profile.
// It redraws every part of the dashboard so everything stays in sync.
function renderAll() {
  renderProfile();
  renderStats();
  renderRecentLists();
  renderProducts();
  renderOrders();
  renderTracking();
}

function renderProfile() {
  document.querySelectorAll("[data-profile]").forEach((element) => {
    element.textContent = farmerProfile[element.dataset.profile];
  });
  document.querySelectorAll("[data-profile-initials]").forEach((element) => {
    element.textContent = initials(farmerProfile.name);
  });
  byId("welcome-name").textContent = farmerProfile.name.split(" ")[0];
}

function renderStats() {
  const pending = orders.filter((order) => order.status === "Pending").length;
  const active = orders.filter((order) => ["Pending", "Confirmed", "In Transit"].includes(order.status)).length;
  const completed = orders.filter((order) => order.status === "Delivered").length;
  const activeProducts = products.filter((product) => product.status === "Active");

  // Convert every active listing to kg, then add them up.
  const totalKg = activeProducts.reduce((sum, product) => sum + product.quantity * UNIT_IN_KG[product.unit], 0);

  byId("stat-products").textContent = products.length;
  byId("stat-products-note").textContent = activeProducts.length + " active · " + (products.length - activeProducts.length) + " paused";
  byId("stat-active").textContent = active;
  byId("stat-active-note").textContent = pending + " waiting for your response";
  byId("stat-completed").textContent = completed;
  byId("stat-quantity").textContent = formatNumber(totalKg) + " kg";

  byId("qa-orders-note").textContent = pending > 0
    ? pending + " new order" + (pending === 1 ? "" : "s") + " to review"
    : "No new orders to review";

  const badge = byId("nav-pending-badge");
  badge.textContent = pending;
  badge.hidden = pending === 0;
}

function renderRecentLists() {
  // Three newest products
  const recentProducts = products.slice(0, 3);
  byId("recent-products").innerHTML = recentProducts.length === 0
    ? `<li class="mini-empty">No products yet. <a href="#add-produce" class="link-btn">Add your first product</a></li>`
    : recentProducts.map((product) => `
        <li>
          <span class="mini-icon">${productVisualHTML(product, "")}</span>
          <span class="mini-main">
            <strong>${escapeHTML(product.name)}</strong>
            <small>${formatQuantity(product.quantity, product.unit)} · ${escapeHTML(product.location)}</small>
          </span>
          <span class="mini-side">${formatTaka(product.price)}/${product.unit}</span>
        </li>`).join("");

  // Four newest orders
  byId("recent-orders").innerHTML = orders.slice(0, 4).map((order) => `
    <li>
      <span class="mini-main">
        <strong>${escapeHTML(order.buyer)}</strong>
        <small>${order.id} · ${escapeHTML(order.product)} · ${formatQuantity(order.quantity, order.unit)}</small>
      </span>
      <span class="mini-side">
        ${statusBadgeHTML(order.status)}
        <button type="button" class="link-btn" data-action="track" data-id="${order.id}">Track</button>
      </span>
    </li>`).join("");
}

function renderProducts() {
  const search = byId("product-search").value.trim().toLowerCase();
  const category = byId("product-filter").value;

  const visible = products.filter((product) => {
    const matchesCategory = category === "All" || product.category === category;
    const matchesSearch = product.name.toLowerCase().includes(search) ||
                          product.location.toLowerCase().includes(search);
    return matchesCategory && matchesSearch;
  });

  byId("product-grid").innerHTML = visible.map(productCardHTML).join("");
  byId("product-count").textContent = "Showing " + visible.length + " of " + products.length + " products";

  // Empty states: no products at all, or none matching the search.
  const empty = byId("products-empty");
  if (products.length === 0) {
    empty.innerHTML = `
      <div class="empty-icon" aria-hidden="true">🌱</div>
      <h3>No products listed yet</h3>
      <p>Add your first product so buyers can find it.</p>
      <a href="#add-produce" class="btn btn-primary btn-sm">+ Add Produce</a>`;
    empty.hidden = false;
  } else if (visible.length === 0) {
    empty.innerHTML = `
      <div class="empty-icon" aria-hidden="true">🔍</div>
      <h3>No matching products</h3>
      <p>Try a different search word or category.</p>
      <button type="button" class="btn btn-outline btn-sm" data-action="clear-product-filters">Clear filters</button>`;
    empty.hidden = false;
  } else {
    empty.hidden = true;
  }
}

function productCardHTML(product) {
  return `
    <article class="product-tile">
      <div class="tile-media">
        ${productVisualHTML(product, "tile-icon")}
        ${statusBadgeHTML(product.status)}
      </div>
      <div class="tile-body">
        <p class="tile-category">${escapeHTML(product.category)}</p>
        <h3>${escapeHTML(product.name)}</h3>
        <p class="tile-price">${formatTaka(product.price)} <span>/ ${product.unit}</span></p>
        <dl class="facts">
          <div><dt>Available</dt><dd>${formatQuantity(product.quantity, product.unit)}</dd></div>
          <div><dt>Location</dt><dd>${escapeHTML(product.location)}</dd></div>
          <div><dt>Harvested</dt><dd>${formatDate(product.harvestDate)}</dd></div>
        </dl>
      </div>
      <div class="tile-actions">
        <button type="button" class="btn btn-ghost btn-sm" data-action="view" data-id="${product.id}">View</button>
        <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${product.id}">Edit</button>
        <button type="button" class="btn btn-danger-outline btn-sm" data-action="remove" data-id="${product.id}">Remove</button>
      </div>
    </article>`;
}

function renderOrders() {
  // Status filter chips, each with a count
  const chips = ["All"].concat(ORDER_STATUSES).map((status) => {
    const count = status === "All" ? orders.length : orders.filter((order) => order.status === status).length;
    const pressed = status === orderStatusFilter;
    return `<button type="button" class="chip" data-filter="${status}" aria-pressed="${pressed}">
              ${status}<span class="chip-count">(${count})</span>
            </button>`;
  });
  byId("order-filters").innerHTML = chips.join("");

  const search = byId("order-search").value.trim().toLowerCase();
  const visible = orders.filter((order) => {
    const matchesStatus = orderStatusFilter === "All" || order.status === orderStatusFilter;
    const text = (order.id + " " + order.buyer + " " + order.product).toLowerCase();
    return matchesStatus && text.includes(search);
  });

  byId("order-list").innerHTML = visible.map(orderCardHTML).join("");
  byId("order-count").textContent = "Showing " + visible.length + " of " + orders.length + " orders";

  const empty = byId("orders-empty");
  empty.hidden = visible.length > 0;
  empty.innerHTML = `
    <div class="empty-icon" aria-hidden="true">🧾</div>
    <h3>No orders found</h3>
    <p>No orders match this status or search.</p>
    <button type="button" class="btn btn-outline btn-sm" data-action="clear-order-filters">Show all orders</button>`;
}

function orderCardHTML(order) {
  return `
    <article class="panel order-card">
      <div class="order-head">
        <div>
          <p class="order-id">${order.id}</p>
          <h3>${escapeHTML(order.buyer)}</h3>
        </div>
        ${statusBadgeHTML(order.status)}
      </div>
      <dl class="order-grid">
        <div><dt>Product</dt><dd>${escapeHTML(order.product)}</dd></div>
        <div><dt>Quantity</dt><dd>${formatQuantity(order.quantity, order.unit)}</dd></div>
        <div><dt>Agreed price</dt><dd>${formatTaka(order.price)} / ${order.unit}</dd></div>
        <div class="order-total"><dt>Total value</dt><dd>${formatTaka(orderTotal(order))}</dd></div>
        <div><dt>Order date</dt><dd>${formatDate(order.date)}</dd></div>
        <div><dt>Deliver to</dt><dd>${escapeHTML(order.location)}</dd></div>
      </dl>
      <div class="order-actions">
        ${orderActionsHTML(order)}
        ${order.status !== "Rejected"
          ? `<button type="button" class="btn btn-ghost btn-sm push-right" data-action="track" data-id="${order.id}">🚚 Track order</button>`
          : ""}
      </div>
    </article>`;
}

// The buttons a farmer can use depend on the order's current status.
function orderActionsHTML(order) {
  const id = order.id;
  switch (order.status) {
    case "Pending":
      return `<button type="button" class="btn btn-primary btn-sm" data-action="accept" data-id="${id}">✓ Accept</button>
              <button type="button" class="btn btn-danger-outline btn-sm" data-action="reject" data-id="${id}">✕ Reject</button>`;
    case "Confirmed":
      return `<button type="button" class="btn btn-primary btn-sm" data-action="dispatch" data-id="${id}">Mark as In Transit</button>`;
    case "In Transit":
      return `<button type="button" class="btn btn-primary btn-sm" data-action="deliver" data-id="${id}">Mark as Delivered</button>`;
    case "Delivered":
      return `<span class="completed-note">✓ Completed</span>`;
    default:
      return `<span class="rejected-note">✕ Order rejected</span>`;
  }
}

function renderTracking() {
  // If the tracked order no longer exists, pick the first order that isn't rejected.
  if (!findOrder(trackedOrderId)) {
    const first = orders.find((order) => order.status !== "Rejected") || orders[0];
    trackedOrderId = first ? first.id : null;
  }

  const select = byId("track-select");
  select.innerHTML = orders.map((order) =>
    `<option value="${order.id}">${order.id} · ${escapeHTML(order.buyer)} (${order.status})</option>`
  ).join("");
  select.value = trackedOrderId;

  const order = findOrder(trackedOrderId);
  if (!order) {
    byId("track-summary").innerHTML = `<p class="mini-empty">There are no orders to track.</p>`;
    byId("track-timeline").innerHTML = "";
    return;
  }

  // Left panel: order details + next action
  byId("track-summary").innerHTML = `
    <dl class="facts">
      <div><dt>Order ID</dt><dd>${order.id}</dd></div>
      <div><dt>Buyer</dt><dd>${escapeHTML(order.buyer)}</dd></div>
      <div><dt>Product</dt><dd>${escapeHTML(order.product)}</dd></div>
      <div><dt>Quantity</dt><dd>${formatQuantity(order.quantity, order.unit)}</dd></div>
      <div><dt>Total value</dt><dd>${formatTaka(orderTotal(order))}</dd></div>
      <div><dt>Order date</dt><dd>${formatDate(order.date)}</dd></div>
      <div><dt>Delivery location</dt><dd>${escapeHTML(order.location)}</dd></div>
      <div><dt>Current status</dt><dd>${statusBadgeHTML(order.status)}</dd></div>
    </dl>
    <div class="track-next">
      <p>Next step for this order:</p>
      ${orderActionsHTML(order)}
    </div>`;

  // Right panel: timeline
  if (order.status === "Rejected") {
    byId("track-timeline").innerHTML = `
      <div class="empty-state">
        <div class="empty-icon" aria-hidden="true">✕</div>
        <h3>This order was rejected</h3>
        <p>Rejected orders are not delivered, so there is nothing to track.</p>
      </div>`;
    return;
  }

  const reached = STATUS_TO_STEP[order.status];
  const isDelivered = order.status === "Delivered";
  const percent = ((reached - 1) / (TRACKING_STEPS.length - 1)) * 100;

  const stepsHTML = TRACKING_STEPS.map((step, index) => {
    const stepNumber = index + 1;
    let state = "upcoming";
    if (stepNumber < reached || isDelivered) state = "complete";
    else if (stepNumber === reached) state = "current";

    const label = { complete: "Completed", current: "Current stage", upcoming: "Upcoming" }[state];
    const dot = state === "complete" ? "✓" : stepNumber;

    return `
      <li class="timeline-step is-${state}">
        <span class="step-dot" aria-hidden="true">${dot}</span>
        <div class="step-text">
          <p class="step-state">${label}</p>
          <h3>${step.title}</h3>
          <p>${step.text}</p>
        </div>
      </li>`;
  }).join("");

  byId("track-timeline").innerHTML = `
    <p class="progress-label">
      <span>Progress for ${order.id}</span>
      <span>Stage ${reached} of ${TRACKING_STEPS.length}</span>
    </p>
    <div class="progress" role="progressbar" aria-label="Order progress"
         aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(percent)}">
      <div class="progress-bar" style="width: ${percent}%"></div>
    </div>
    <ol class="timeline">${stepsHTML}</ol>`;
}


/* ---------- B7. Order actions ---------- */

function setOrderStatus(order, newStatus, message) {
  order.status = newStatus;
  renderAll();
  showToast(message, "success");
}

function handleOrderAction(action, orderId) {
  const order = findOrder(orderId);
  if (!order) return;

  if (action === "accept") {
    setOrderStatus(order, "Confirmed", "Order " + order.id + " accepted and marked as Confirmed.");
  } else if (action === "reject") {
    askConfirm({
      title: "Reject this order?",
      message: "Order " + order.id + " from " + order.buyer + " (" + formatQuantity(order.quantity, order.unit) +
               " of " + order.product + ") will be marked as rejected.",
      confirmLabel: "Reject Order"
    }, () => {
      setOrderStatus(order, "Rejected", "Order " + order.id + " was rejected.");
    });
  } else if (action === "dispatch") {
    setOrderStatus(order, "In Transit", "Order " + order.id + " marked as In Transit.");
  } else if (action === "deliver") {
    setOrderStatus(order, "Delivered", "Order " + order.id + " marked as Delivered. Order complete!");
  } else if (action === "track") {
    trackedOrderId = order.id;
    renderTracking();
    goToSection("tracking");
  }
}


/* ---------- B8. Product actions (view, edit, remove) ---------- */

let detailsProductId = null;

function openProductDetails(productId) {
  const product = findProduct(productId);
  if (!product) return;
  detailsProductId = productId;

  byId("details-body").innerHTML = `
    <div class="detail-media">${productVisualHTML(product, "tile-icon")}</div>
    <p class="tile-category">${escapeHTML(product.category)}</p>
    <div class="detail-title">
      <h3>${escapeHTML(product.name)}</h3>
      ${statusBadgeHTML(product.status)}
    </div>
    <p class="detail-desc">${escapeHTML(product.description)}</p>
    <dl class="facts">
      <div><dt>Available quantity</dt><dd>${formatQuantity(product.quantity, product.unit)}</dd></div>
      <div><dt>Price per unit</dt><dd>${formatTaka(product.price)} / ${product.unit}</dd></div>
      <div><dt>Estimated stock value</dt><dd>${formatTaka(product.quantity * product.price)}</dd></div>
      <div><dt>Location</dt><dd>${escapeHTML(product.location)}</dd></div>
      <div><dt>Harvest date</dt><dd>${formatDate(product.harvestDate)}</dd></div>
    </dl>`;

  byId("details-dialog").showModal();
}

function removeProduct(productId) {
  const product = findProduct(productId);
  if (!product) return;

  askConfirm({
    title: "Remove this product?",
    message: "“" + product.name + "” will be removed from My Products and buyers will no longer see it.",
    confirmLabel: "Remove Product"
  }, () => {
    products = products.filter((item) => item.id !== productId);
    renderAll();
    showToast("“" + product.name + "” was removed.", "success");
  });
}

// Generic "Are you sure?" pop-up. onConfirm runs only if the user confirms.
function askConfirm(options, onConfirm) {
  byId("confirm-title").textContent = options.title;
  byId("confirm-message").textContent = options.message;
  byId("confirm-ok-btn").textContent = options.confirmLabel;
  confirmCallback = onConfirm;
  byId("confirm-dialog").showModal();
}


/* ---------- B9. Add / Edit Produce form ---------- */

function readProductForm() {
  return {
    name: byId("product-name").value.trim(),
    category: byId("product-category").value,
    quantity: byId("product-quantity").value.trim(),
    unit: byId("product-unit").value,
    price: byId("product-price").value.trim(),
    location: byId("product-location").value.trim(),
    harvestDate: byId("product-harvest").value,
    description: byId("product-description").value.trim(),
    status: byId("product-status").value
  };
}

// Checks one positive number field. Returns an error message or "".
function checkPositiveNumber(fieldId, text, label) {
  if (byId(fieldId).validity.badInput) return "Please enter a valid number.";
  if (text === "") return "Please enter the " + label + ".";
  const number = Number(text);
  if (!Number.isFinite(number) || number <= 0) return label.charAt(0).toUpperCase() + label.slice(1) + " must be a number greater than 0.";
  return "";
}

// Returns an object like { "product-name": "error message", ... }
function validateProductForm(values) {
  const errors = {};

  if (values.name.length < 2) errors["product-name"] = "Please enter a product name (at least 2 characters).";
  if (!values.category) errors["product-category"] = "Please choose a category.";

  const quantityError = checkPositiveNumber("product-quantity", values.quantity, "available quantity");
  if (quantityError) errors["product-quantity"] = quantityError;

  if (!UNIT_IN_KG[values.unit]) errors["product-unit"] = "Please choose a unit.";

  const priceError = checkPositiveNumber("product-price", values.price, "price per unit");
  if (priceError) errors["product-price"] = priceError;

  if (values.location.length < 2) errors["product-location"] = "Please enter where the produce is located.";
  if (!values.harvestDate) errors["product-harvest"] = "Please choose the harvest date.";
  if (values.description.length < 10) errors["product-description"] = "Please add a short description (at least 10 characters).";

  return errors;
}

function showFieldErrors(errors) {
  PRODUCT_FIELDS.forEach((fieldId) => {
    const message = errors[fieldId] || "";
    byId(fieldId + "-error").textContent = message;
    byId(fieldId).setAttribute("aria-invalid", message ? "true" : "false");
  });
}

function clearFieldError(fieldId) {
  byId(fieldId + "-error").textContent = "";
  byId(fieldId).setAttribute("aria-invalid", "false");
}

// type: "success" or "error". html may contain a link.
function showFormAlert(type, html) {
  const alert = byId("form-alert");
  alert.className = "form-alert alert-" + type;
  alert.innerHTML = html;
  alert.hidden = false;
}

function hideFormAlert() {
  byId("form-alert").hidden = true;
}

function renderImagePreview() {
  byId("image-preview").hidden = !formImage;
  byId("image-preview-img").src = formImage || "";
}

function clearProductForm() {
  byId("produce-form").reset();
  formImage = null;
  renderImagePreview();
  showFieldErrors({});
  hideFormAlert();
}

function fillProductForm(product) {
  byId("product-name").value = product.name;
  byId("product-category").value = product.category;
  byId("product-quantity").value = product.quantity;
  byId("product-unit").value = product.unit;
  byId("product-price").value = product.price;
  byId("product-location").value = product.location;
  byId("product-harvest").value = product.harvestDate;
  byId("product-description").value = product.description;
  byId("product-status").value = product.status;
  formImage = product.image;
  renderImagePreview();
}

function startEdit(productId) {
  const product = findProduct(productId);
  if (!product) return;

  editingProductId = productId;
  clearProductForm();
  fillProductForm(product);

  byId("form-title").textContent = "Edit Product";
  byId("form-subtitle").textContent = "Update the details of “" + product.name + "”, then save your changes.";
  byId("form-submit-btn").textContent = "Save Changes";
  goToSection("add-produce");
}

function exitEditMode() {
  editingProductId = null;
  clearProductForm();
  byId("form-title").textContent = "Add Produce";
  byId("form-subtitle").innerHTML = 'List a new product so buyers can find it. Fields marked <span class="required">*</span> are required.';
  byId("form-submit-btn").textContent = "Add Product";
}

function handleProductSubmit(event) {
  event.preventDefault(); // stop the browser from reloading the page

  const values = readProductForm();
  const errors = validateProductForm(values);
  showFieldErrors(errors);

  const errorIds = Object.keys(errors);
  if (errorIds.length > 0) {
    showFormAlert("error", "Please fix " + errorIds.length + " highlighted field" + (errorIds.length === 1 ? "" : "s") + " before saving.");
    byId(errorIds[0]).focus();
    return;
  }

  const productData = {
    name: values.name,
    category: values.category,
    quantity: Number(values.quantity),
    unit: values.unit,
    price: Number(values.price),
    location: values.location,
    harvestDate: values.harvestDate,
    description: values.description,
    status: values.status,
    image: formImage
  };

  if (editingProductId !== null) {
    // Update the existing product
    Object.assign(findProduct(editingProductId), productData);
    exitEditMode();
    renderAll();
    showToast("“" + productData.name + "” was updated.", "success");
    goToSection("products");
  } else {
    // Add a new product to the top of the list
    productData.id = nextProductId;
    nextProductId += 1;
    products.unshift(productData);

    clearProductForm();
    renderAll();
    showFormAlert("success",
      "✓ “" + escapeHTML(productData.name) + "” was added to your products. " +
      '<a href="#products">View My Products</a>');
    showToast("New product added: " + productData.name, "success");
    window.scrollTo(0, 0);
  }
}

function handleImageChange() {
  const input = byId("product-image");
  const file = input.files[0];
  clearFieldError("product-image");
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    byId("product-image-error").textContent = "Please choose an image file (JPG, PNG or WebP).";
    input.value = "";
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    byId("product-image-error").textContent = "This image is larger than 5 MB. Please choose a smaller one.";
    input.value = "";
    return;
  }

  // Creates a temporary link to the file inside this browser only (nothing is uploaded).
  formImage = URL.createObjectURL(file);
  renderImagePreview();
}


/* ---------- B10. Edit profile (demo) ---------- */

function openProfileDialog() {
  byId("profile-name").value = farmerProfile.name;
  byId("profile-farm").value = farmerProfile.farm;
  byId("profile-location").value = farmerProfile.location;
  ["profile-name", "profile-farm", "profile-location"].forEach((id) => {
    byId(id + "-error").textContent = "";
    byId(id).setAttribute("aria-invalid", "false");
  });
  byId("profile-dialog").showModal();
}

function handleProfileSubmit(event) {
  event.preventDefault();

  const fields = {
    "profile-name": "Please enter the farmer's name.",
    "profile-farm": "Please enter the farm name.",
    "profile-location": "Please enter a location."
  };

  let firstInvalid = null;
  Object.keys(fields).forEach((id) => {
    const isEmpty = byId(id).value.trim().length < 2;
    byId(id + "-error").textContent = isEmpty ? fields[id] : "";
    byId(id).setAttribute("aria-invalid", isEmpty ? "true" : "false");
    if (isEmpty && !firstInvalid) firstInvalid = byId(id);
  });

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  farmerProfile.name = byId("profile-name").value.trim();
  farmerProfile.farm = byId("profile-farm").value.trim();
  farmerProfile.location = byId("profile-location").value.trim();

  byId("profile-dialog").close();
  renderProfile();
  showToast("Profile updated for this demo session.", "success");
}


/* ---------- B11. Connecting buttons to actions ---------- */

function initFarmerDashboard() {
  byId("today-date").textContent = new Date().toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });

  // Section navigation
  window.addEventListener("hashchange", () => showSection(true));

  // "Skip to main content" moves focus without changing the URL hash
  // (changing it would switch the dashboard section).
  byId("skip-link").addEventListener("click", (event) => {
    event.preventDefault();
    byId("main").focus();
  });

  // Mobile sidebar
  byId("menu-btn").addEventListener("click", openSidebar);
  byId("sidebar-close").addEventListener("click", closeSidebar);
  byId("sidebar-backdrop").addEventListener("click", closeSidebar);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && byId("sidebar").classList.contains("open")) {
      closeSidebar();
      byId("menu-btn").focus();
    }
  });

  // One click listener for every data-action button in the main area.
  // (Cards are redrawn often, so listening on the parent is simpler.)
  byId("main").addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === "view") openProductDetails(Number(id));
    else if (action === "edit") startEdit(Number(id));
    else if (action === "remove") removeProduct(Number(id));
    else if (action === "clear-product-filters") {
      byId("product-search").value = "";
      byId("product-filter").value = "All";
      renderProducts();
    } else if (action === "clear-order-filters") {
      byId("order-search").value = "";
      orderStatusFilter = "All";
      renderOrders();
    } else {
      handleOrderAction(action, id); // accept, reject, dispatch, deliver, track
    }
  });

  // Search and filters
  byId("product-search").addEventListener("input", renderProducts);
  byId("product-filter").addEventListener("change", renderProducts);
  byId("order-search").addEventListener("input", renderOrders);
  byId("order-filters").addEventListener("click", (event) => {
    const chip = event.target.closest("[data-filter]");
    if (!chip) return;
    orderStatusFilter = chip.dataset.filter;
    renderOrders();
  });

  // Tracking order picker
  byId("track-select").addEventListener("change", (event) => {
    trackedOrderId = event.target.value;
    renderTracking();
  });

  // Add / edit produce form
  byId("produce-form").addEventListener("submit", handleProductSubmit);
  byId("product-image").addEventListener("change", handleImageChange);
  byId("remove-image-btn").addEventListener("click", () => {
    formImage = null;
    byId("product-image").value = "";
    renderImagePreview();
  });

  byId("form-reset-btn").addEventListener("click", () => {
    if (editingProductId !== null) {
      // While editing, "Reset" brings back the saved values.
      clearProductForm();
      fillProductForm(findProduct(editingProductId));
      showToast("Form reset to the saved product details.");
    } else {
      clearProductForm();
      showToast("Form cleared.");
    }
  });

  byId("form-cancel-btn").addEventListener("click", () => {
    const wasEditing = editingProductId !== null;
    exitEditMode();
    goToSection(wasEditing ? "products" : "dashboard");
  });

  // Remove a field's error as soon as the farmer changes it.
  PRODUCT_FIELDS.forEach((fieldId) => {
    if (fieldId === "product-image") return;
    byId(fieldId).addEventListener("input", () => clearFieldError(fieldId));
  });

  // Dialogs
  document.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", () => button.closest("dialog").close());
  });

  document.querySelectorAll("dialog").forEach((dialog) => {
    // Clicking the dark area outside the dialog closes it.
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  });

  // The saved action only runs when "Confirm" is clicked. Each time the
  // dialog opens, askConfirm() replaces it, so an old action never runs.
  byId("confirm-ok-btn").addEventListener("click", () => {
    const callback = confirmCallback;
    confirmCallback = null;
    byId("confirm-dialog").close();
    if (callback) callback();
  });

  byId("details-edit-btn").addEventListener("click", () => {
    byId("details-dialog").close();
    startEdit(detailsProductId);
  });

  byId("edit-profile-btn").addEventListener("click", openProfileDialog);
  byId("profile-form").addEventListener("submit", handleProfileSubmit);

  // First draw
  renderAll();
  showSection(false);
}


/* =========================================================
   PART C: START-UP
   ========================================================= */

setupComingSoonLinks();
setupImageFallbacks();
setupLandingMenu();

if (document.body.dataset.page === "farmer") {
  initFarmerDashboard();
}
