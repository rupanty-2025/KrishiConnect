/* =========================================================
   KrishiConnect — Buyer dashboard (js/buyer.js)
   ---------------------------------------------------------
   Runs on buyer.html only. Needs data.js and script.js first.

   The buyer works with the SAME shared data as the farmer:
   - Marketplace shows every Active product with stock left
     (including products the farmer just added).
   - Placing an order uses placeOrder() from data.js, which
     takes the quantity out of the product's stock and adds
     ONE order record that the farmer also sees.
   - My Orders and Order Tracking read that same record, so
     the farmer's status updates show up here.

   Sections:
   B1. Settings and page state
   B2. The buyer's view of the data
   B3. Drawing the page
   B4. Product details
   B5. Placing an order
   B6. Connecting buttons to actions
   ========================================================= */

"use strict";


/* ---------- B1. Settings and page state ---------- */

const BUYER_SECTIONS = {
  "dashboard": "Dashboard",
  "marketplace": "Marketplace",
  "orders": "My Orders",
  "tracking": "Order Tracking"
};

// What the buyer is told at each order status.
const BUYER_STATUS_MESSAGES = {
  "Pending": "Waiting for the farmer to accept your order.",
  "Confirmed": "The farmer confirmed your order and is preparing the produce.",
  "In Transit": "Your produce has been dispatched and is on the way.",
  "Delivered": "Delivered. This order is complete.",
  "Rejected": "The farmer could not accept this order. The quantity was returned to the marketplace."
};

let trackedOrderId = null;     // order selected in Order Tracking
let orderStatusFilter = "All"; // status chip selected in My Orders
let detailsProductId = null;   // product shown in the details pop-up
let orderingProductId = null;  // product in the "Place an order" pop-up
let lastPlacedOrderId = null;  // order shown in the "Order placed" pop-up


/* ---------- B2. The buyer's view of the data ---------- */

// Products a buyer can order: listed as Active and with stock left.
function marketplaceProducts() {
  return state.products.filter((product) => product.status === "Active" && product.quantity > 0);
}

function isAvailable(product) {
  return Boolean(product) && product.status === "Active" && product.quantity > 0;
}

function myOrders() {
  return state.orders.filter((order) => order.buyerId === state.buyer.id);
}

function findMyOrder(id) {
  return myOrders().find((order) => order.id === id);
}

function farmerLabel(farmerId) {
  const farmer = findFarmer(farmerId);
  return farmer ? farmer.name + " · " + farmer.farm : "Unknown farmer";
}


/* ---------- B3. Drawing the page from the data ---------- */

// Redraws every part of the dashboard so everything stays in sync.
// (Use commitChanges() after a change: it saves, then calls this.)
function renderAll() {
  renderProfile();
  renderStats();
  renderRecentLists();
  renderMarketplace();
  renderOrders();
  renderTracking();
}

function renderProfile() {
  document.querySelectorAll("[data-buyer]").forEach((element) => {
    element.textContent = state.buyer[element.dataset.buyer];
  });
  document.querySelectorAll("[data-buyer-initials]").forEach((element) => {
    element.textContent = initials(state.buyer.name);
  });
}

function renderStats() {
  const products = marketplaceProducts();
  const farmerCount = new Set(products.map((product) => product.farmerId)).size;
  const orders = myOrders();
  const active = orders.filter((order) => ["Pending", "Confirmed", "In Transit"].includes(order.status));
  const pending = orders.filter((order) => order.status === "Pending").length;
  const delivered = orders.filter((order) => order.status === "Delivered").length;
  const totalValue = orders
    .filter((order) => order.status !== "Rejected")
    .reduce((sum, order) => sum + orderTotal(order), 0);

  byId("stat-available").textContent = products.length;
  byId("stat-available-note").textContent = "From " + farmerCount + " farmer" + (farmerCount === 1 ? "" : "s");
  byId("stat-active").textContent = active.length;
  byId("stat-active-note").textContent = pending + " waiting for farmer confirmation";
  byId("stat-delivered").textContent = delivered;
  byId("stat-value").textContent = formatTaka(totalValue);

  byId("qa-market-note").textContent = products.length + " products available now";
  byId("qa-orders-note").textContent = active.length + " order" + (active.length === 1 ? "" : "s") + " in progress";

  const badge = byId("nav-active-badge");
  badge.textContent = active.length;
  badge.hidden = active.length === 0;
}

function renderRecentLists() {
  const recentProducts = marketplaceProducts().slice(0, 4);
  byId("recent-products").innerHTML = recentProducts.length === 0
    ? `<li class="mini-empty">No products are available right now.</li>`
    : recentProducts.map((product) => `
        <li>
          <span class="mini-icon">${productVisualHTML(product, "")}</span>
          <span class="mini-main">
            <strong>${escapeHTML(product.name)}</strong>
            <small>${escapeHTML(findFarmer(product.farmerId) ? findFarmer(product.farmerId).name : "")} · ${escapeHTML(product.location)}</small>
          </span>
          <span class="mini-side">
            ${formatTaka(product.price)}/${product.unit}
            <button type="button" class="link-btn" data-action="order" data-id="${product.id}">Order</button>
          </span>
        </li>`).join("");

  const recentOrders = myOrders().slice(0, 4);
  byId("recent-orders").innerHTML = recentOrders.length === 0
    ? `<li class="mini-empty">No orders yet. <a href="#marketplace" class="link-btn">Browse the marketplace</a></li>`
    : recentOrders.map((order) => `
        <li>
          <span class="mini-main">
            <strong>${escapeHTML(order.product)}</strong>
            <small>${order.id} · ${formatQuantity(order.quantity, order.unit)} · ${formatTaka(orderTotal(order))}</small>
          </span>
          <span class="mini-side">
            ${statusBadgeHTML(order.status)}
            <button type="button" class="link-btn" data-action="track" data-id="${order.id}">Track</button>
          </span>
        </li>`).join("");
}

function renderMarketplace() {
  const products = marketplaceProducts();
  const search = byId("market-search").value.trim().toLowerCase();
  const category = byId("market-filter").value;

  const visible = products.filter((product) => {
    const farmer = findFarmer(product.farmerId);
    const text = (product.name + " " + product.location + " " + (farmer ? farmer.name + " " + farmer.farm : "")).toLowerCase();
    const matchesCategory = category === "All" || product.category === category;
    return matchesCategory && text.includes(search);
  });

  byId("market-grid").innerHTML = visible.map(marketCardHTML).join("");
  byId("market-count").textContent = "Showing " + visible.length + " of " + products.length + " products";

  const empty = byId("market-empty");
  if (products.length === 0) {
    empty.innerHTML = `
      <div class="empty-icon" aria-hidden="true">🌱</div>
      <h3>No produce available right now</h3>
      <p>When farmers list new produce, it will appear here.</p>`;
    empty.hidden = false;
  } else if (visible.length === 0) {
    empty.innerHTML = `
      <div class="empty-icon" aria-hidden="true">🔍</div>
      <h3>No matching products</h3>
      <p>Try a different search word or category.</p>
      <button type="button" class="btn btn-outline btn-sm" data-action="clear-market-filters">Clear filters</button>`;
    empty.hidden = false;
  } else {
    empty.hidden = true;
  }
}

function marketCardHTML(product) {
  return `
    <article class="product-tile">
      <div class="tile-media">
        ${productVisualHTML(product, "tile-icon")}
      </div>
      <div class="tile-body">
        <p class="tile-category">${escapeHTML(product.category)}</p>
        <h3>${escapeHTML(product.name)}</h3>
        <p class="tile-farmer">👨‍🌾 ${escapeHTML(farmerLabel(product.farmerId))}</p>
        <p class="tile-price">${formatTaka(product.price)} <span>/ ${product.unit}</span></p>
        <dl class="facts">
          <div><dt>Available</dt><dd>${formatQuantity(product.quantity, product.unit)}</dd></div>
          <div><dt>Location</dt><dd>${escapeHTML(product.location)}</dd></div>
          <div><dt>Harvested</dt><dd>${formatDate(product.harvestDate)}</dd></div>
        </dl>
      </div>
      <div class="tile-actions">
        <button type="button" class="btn btn-ghost btn-sm" data-action="view" data-id="${product.id}">View Details</button>
        <button type="button" class="btn btn-primary btn-sm" data-action="order" data-id="${product.id}">Order</button>
      </div>
    </article>`;
}

function renderOrders() {
  const orders = myOrders();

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
    const text = (order.id + " " + order.product + " " + farmerLabel(order.farmerId)).toLowerCase();
    return matchesStatus && text.includes(search);
  });

  byId("order-list").innerHTML = visible.map(orderCardHTML).join("");
  byId("order-count").textContent = "Showing " + visible.length + " of " + orders.length + " orders";

  const empty = byId("orders-empty");
  empty.hidden = visible.length > 0;
  empty.innerHTML = orders.length === 0
    ? `<div class="empty-icon" aria-hidden="true">🧾</div>
       <h3>No orders yet</h3>
       <p>Find produce in the marketplace and place your first demo order.</p>
       <a href="#marketplace" class="btn btn-primary btn-sm">Browse Marketplace</a>`
    : `<div class="empty-icon" aria-hidden="true">🧾</div>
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
          <h3>${escapeHTML(order.product)}</h3>
        </div>
        ${statusBadgeHTML(order.status)}
      </div>
      <dl class="order-grid">
        <div><dt>Farmer</dt><dd>${escapeHTML(farmerLabel(order.farmerId))}</dd></div>
        <div><dt>Quantity</dt><dd>${formatQuantity(order.quantity, order.unit)}</dd></div>
        <div><dt>Agreed price</dt><dd>${formatTaka(order.price)} / ${order.unit}</dd></div>
        <div class="order-total"><dt>Total price</dt><dd>${formatTaka(orderTotal(order))}</dd></div>
        <div><dt>Order date</dt><dd>${formatDate(order.date)}</dd></div>
        <div><dt>Deliver to</dt><dd>${escapeHTML(order.location)}</dd></div>
      </dl>
      <div class="order-actions">
        <span class="status-message">${BUYER_STATUS_MESSAGES[order.status]}</span>
        ${order.status !== "Rejected"
          ? `<button type="button" class="btn btn-ghost btn-sm push-right" data-action="track" data-id="${order.id}">🚚 Track order</button>`
          : ""}
      </div>
    </article>`;
}

function renderTracking() {
  const orders = myOrders();

  if (!findMyOrder(trackedOrderId)) {
    const first = orders.find((order) => order.status !== "Rejected") || orders[0];
    trackedOrderId = first ? first.id : null;
  }

  const select = byId("track-select");
  select.innerHTML = orders.map((order) =>
    `<option value="${order.id}">${order.id} · ${escapeHTML(order.product)} (${order.status})</option>`
  ).join("");
  select.value = trackedOrderId;

  const order = findMyOrder(trackedOrderId);
  if (!order) {
    byId("track-summary").innerHTML = `
      <p class="mini-empty">You have no orders to track yet.</p>
      <a href="#marketplace" class="btn btn-primary btn-sm">Browse Marketplace</a>`;
    byId("track-timeline").innerHTML = "";
    return;
  }

  const farmer = findFarmer(order.farmerId);
  byId("track-summary").innerHTML = `
    <dl class="facts">
      <div><dt>Order ID</dt><dd>${order.id}</dd></div>
      <div><dt>Product</dt><dd>${escapeHTML(order.product)}</dd></div>
      <div><dt>Farmer</dt><dd>${escapeHTML(farmer ? farmer.name : "Unknown")}</dd></div>
      <div><dt>Farm</dt><dd>${escapeHTML(farmer ? farmer.farm : "—")}</dd></div>
      <div><dt>Quantity</dt><dd>${formatQuantity(order.quantity, order.unit)}</dd></div>
      <div><dt>Total price</dt><dd>${formatTaka(orderTotal(order))}</dd></div>
      <div><dt>Order date</dt><dd>${formatDate(order.date)}</dd></div>
      <div><dt>Delivery location</dt><dd>${escapeHTML(order.location)}</dd></div>
      <div><dt>Current status</dt><dd>${statusBadgeHTML(order.status)}</dd></div>
    </dl>
    <div class="track-next">
      <p>${BUYER_STATUS_MESSAGES[order.status]}</p>
    </div>`;

  // The same shared timeline the farmer sees (script.js)
  byId("track-timeline").innerHTML = trackingTimelineHTML(order);
}


/* ---------- B4. Product details ---------- */

function openProductDetails(productId) {
  const product = findProduct(productId);
  if (!isAvailable(product)) {
    showToast("Sorry, this product is no longer available.", "error");
    renderAll();
    return;
  }
  detailsProductId = productId;
  const farmer = findFarmer(product.farmerId);

  byId("details-body").innerHTML = `
    <div class="detail-media">${productVisualHTML(product, "tile-icon")}</div>
    <p class="tile-category">${escapeHTML(product.category)}</p>
    <div class="detail-title">
      <h3>${escapeHTML(product.name)}</h3>
      <span class="demo-tag-inline">Demo listing</span>
    </div>
    <p class="detail-desc">${escapeHTML(product.description)}</p>
    <dl class="facts">
      <div><dt>Farmer</dt><dd>${escapeHTML(farmer ? farmer.name : "Unknown")}</dd></div>
      <div><dt>Farm</dt><dd>${escapeHTML(farmer ? farmer.farm : "—")}</dd></div>
      <div><dt>Location</dt><dd>${escapeHTML(product.location)}</dd></div>
      <div><dt>Available quantity</dt><dd>${formatQuantity(product.quantity, product.unit)}</dd></div>
      <div><dt>Price per unit</dt><dd>${formatTaka(product.price)} / ${product.unit}</dd></div>
      <div><dt>Harvest date</dt><dd>${formatDate(product.harvestDate)}</dd></div>
    </dl>`;

  byId("details-dialog").showModal();
}


/* ---------- B5. Placing an order ---------- */

function openOrderDialog(productId) {
  const product = findProduct(productId);
  if (!isAvailable(product)) {
    showToast("Sorry, this product is no longer available.", "error");
    renderAll();
    return;
  }
  orderingProductId = productId;
  const farmer = findFarmer(product.farmerId);

  byId("order-product").innerHTML = `
    <span class="mini-icon">${productVisualHTML(product, "")}</span>
    <div>
      <strong>${escapeHTML(product.name)}</strong>
      <small>👨‍🌾 ${escapeHTML(farmer ? farmer.name + " · " + farmer.farm : "Unknown farmer")}</small>
      <small>📍 ${escapeHTML(product.location)} · ${formatTaka(product.price)} / ${product.unit}</small>
    </div>`;

  byId("order-unit").textContent = product.unit;
  byId("order-quantity").value = "";
  byId("order-quantity").max = product.quantity;
  byId("order-quantity-hint").textContent = "Available: " + formatQuantity(product.quantity, product.unit);
  byId("order-location").value = state.buyer.location;
  ["order-quantity", "order-location"].forEach((id) => {
    byId(id + "-error").textContent = "";
    byId(id).setAttribute("aria-invalid", "false");
  });
  byId("order-alert").hidden = true;
  updateOrderTotal();

  byId("order-dialog").showModal();
  byId("order-quantity").focus();
}

// Returns an error message for the quantity, or "" if it is fine.
// Always checks against the LATEST stock in the shared data.
function quantityError(product) {
  const input = byId("order-quantity");
  const text = input.value.trim();
  if (input.validity.badInput) return "Please enter a valid number.";
  if (text === "") return "Please enter the quantity you need.";
  const quantity = Number(text);
  if (!Number.isFinite(quantity) || quantity <= 0) return "Quantity must be a number greater than 0.";
  if (quantity > product.quantity) {
    return "Only " + formatQuantity(product.quantity, product.unit) + " is available. Please order less.";
  }
  return "";
}

// Live total: price × quantity, updated as the buyer types.
function updateOrderTotal() {
  const product = findProduct(orderingProductId);
  if (!product) return;
  const quantity = Number(byId("order-quantity").value);
  const valid = byId("order-quantity").value.trim() !== "" && Number.isFinite(quantity) && quantity > 0;

  byId("order-calc").textContent = valid
    ? formatTaka(product.price) + " × " + formatQuantity(quantity, product.unit)
    : "Enter a quantity to see the total";
  byId("order-total").textContent = valid ? formatTaka(roundQuantity(quantity * product.price)) : "৳0";
}

function handleOrderSubmit(event) {
  event.preventDefault();

  const product = findProduct(orderingProductId);
  if (!isAvailable(product)) {
    const alert = byId("order-alert");
    alert.textContent = "Sorry, this product is no longer available. It may have sold out or been removed by the farmer.";
    alert.hidden = false;
    renderAll();
    return;
  }

  const qtyMessage = quantityError(product);
  const location = byId("order-location").value.trim();
  const locationMessage = location.length < 2 ? "Please enter a delivery location." : "";

  byId("order-quantity-error").textContent = qtyMessage;
  byId("order-quantity").setAttribute("aria-invalid", qtyMessage ? "true" : "false");
  byId("order-location-error").textContent = locationMessage;
  byId("order-location").setAttribute("aria-invalid", locationMessage ? "true" : "false");

  // Keep the "available" hint up to date (stock may have changed in another tab).
  byId("order-quantity-hint").textContent = "Available: " + formatQuantity(product.quantity, product.unit);

  if (qtyMessage) {
    byId("order-quantity").focus();
    return;
  }
  if (locationMessage) {
    byId("order-location").focus();
    return;
  }

  // Shared rule in data.js: reduces stock and creates ONE order record.
  const order = placeOrder(product.id, Number(byId("order-quantity").value), location);
  commitChanges();

  byId("order-dialog").close();
  showOrderPlaced(order);
}

function showOrderPlaced(order) {
  lastPlacedOrderId = order.id;
  const farmer = findFarmer(order.farmerId);

  byId("success-body").innerHTML = `
    <p class="detail-desc">
      Your demo order <strong>${order.id}</strong> was sent to
      <strong>${escapeHTML(farmer ? farmer.name : "the farmer")}</strong>
      (${escapeHTML(farmer ? farmer.farm : "")}). It now appears in the farmer's Incoming Orders.
    </p>
    <dl class="facts">
      <div><dt>Product</dt><dd>${escapeHTML(order.product)}</dd></div>
      <div><dt>Quantity</dt><dd>${formatQuantity(order.quantity, order.unit)}</dd></div>
      <div><dt>Price per unit</dt><dd>${formatTaka(order.price)} / ${order.unit}</dd></div>
      <div><dt>Total price</dt><dd>${formatTaka(orderTotal(order))}</dd></div>
      <div><dt>Deliver to</dt><dd>${escapeHTML(order.location)}</dd></div>
      <div><dt>Status</dt><dd>${statusBadgeHTML(order.status)}</dd></div>
    </dl>
    <p class="field-hint" style="margin-top: 1rem;">Demo only: no payment was taken.</p>`;

  byId("success-dialog").showModal();
  showToast("Order " + order.id + " placed.", "success");
}

function trackOrder(orderId) {
  trackedOrderId = orderId;
  renderTracking();
  goToSection("tracking");
}


/* ---------- B6. Connecting buttons to actions ---------- */

function initBuyerDashboard() {
  byId("today-date").textContent = new Date().toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });

  // Navigation, sidebar, dialogs and "Reset demo data" (shared, in script.js)
  initDashboardShell({
    titles: BUYER_SECTIONS,
    pageLabel: "Buyer",
    onReset() {
      ["details-dialog", "order-dialog", "success-dialog"].forEach((id) => {
        if (byId(id).open) byId(id).close();
      });
    }
  });

  // Redraw whenever the shared data changes (here or in another tab).
  window.onSharedDataChange = () => {
    renderAll();
    // If the order pop-up is open, refresh its "available" hint.
    const product = findProduct(orderingProductId);
    if (byId("order-dialog").open && product) {
      byId("order-quantity-hint").textContent = isAvailable(product)
        ? "Available: " + formatQuantity(product.quantity, product.unit)
        : "This product is no longer available.";
    }
  };

  // One click listener for every data-action button in the main area.
  byId("main").addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === "view") openProductDetails(Number(id));
    else if (action === "order") openOrderDialog(Number(id));
    else if (action === "track") trackOrder(id);
    else if (action === "clear-market-filters") {
      byId("market-search").value = "";
      byId("market-filter").value = "All";
      renderMarketplace();
    } else if (action === "clear-order-filters") {
      byId("order-search").value = "";
      orderStatusFilter = "All";
      renderOrders();
    }
  });

  // Search and filters
  byId("market-search").addEventListener("input", renderMarketplace);
  byId("market-filter").addEventListener("change", renderMarketplace);
  byId("order-search").addEventListener("input", renderOrders);
  byId("order-filters").addEventListener("click", (event) => {
    const chip = event.target.closest("[data-filter]");
    if (!chip) return;
    orderStatusFilter = chip.dataset.filter;
    renderOrders();
  });

  byId("track-select").addEventListener("change", (event) => {
    trackedOrderId = event.target.value;
    renderTracking();
  });

  // Order pop-up
  byId("order-form").addEventListener("submit", handleOrderSubmit);
  byId("order-quantity").addEventListener("input", () => {
    byId("order-quantity-error").textContent = "";
    byId("order-quantity").setAttribute("aria-invalid", "false");
    updateOrderTotal();
  });
  byId("order-location").addEventListener("input", () => {
    byId("order-location-error").textContent = "";
    byId("order-location").setAttribute("aria-invalid", "false");
  });

  byId("details-order-btn").addEventListener("click", () => {
    byId("details-dialog").close();
    openOrderDialog(detailsProductId);
  });

  byId("success-track-btn").addEventListener("click", () => {
    byId("success-dialog").close();
    trackOrder(lastPlacedOrderId);
  });

  // First draw
  renderAll();
  showSection(false);
}

initBuyerDashboard();
