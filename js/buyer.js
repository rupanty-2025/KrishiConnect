/* =========================================================
   KrishiConnect — Buyer dashboard (js/buyer.js)
   ---------------------------------------------------------
   Runs on buyer.html only. Needs data.js, i18n.js and
   script.js first.

   The buyer works with the SAME shared data as the farmer:
   - Marketplace shows every Active product with stock left
     (including products the farmer just added).
   - Placing an order uses placeOrder() from data.js, which
     takes the quantity out of the product's stock and adds
     ONE order record that the farmer also sees.
   - My Orders and Order Tracking read that same record, so
     the farmer's status updates show up here.

   All text shown to the user goes through t() (js/i18n.js),
   so it appears in English or Bangla.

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

// What the buyer is told at each order status (English; t() translates).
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
  return farmer ? farmer.name + " · " + farmer.farm : t("Unknown farmer");
}

function statusMessage(order) {
  return t(BUYER_STATUS_MESSAGES[order.status]);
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
  byId("stat-available-note").textContent = farmerCount === 1
    ? t("From 1 farmer")
    : t("From {n} farmers", { n: farmerCount });
  byId("stat-active").textContent = active.length;
  byId("stat-active-note").textContent = t("{n} waiting for farmer confirmation", { n: pending });
  byId("stat-delivered").textContent = delivered;
  byId("stat-value").textContent = formatTaka(totalValue);

  byId("qa-market-note").textContent = t("{n} products available now", { n: products.length });
  byId("qa-orders-note").textContent = active.length === 1
    ? t("1 order in progress")
    : t("{n} orders in progress", { n: active.length });

  const badge = byId("nav-active-badge");
  badge.textContent = active.length;
  badge.hidden = active.length === 0;
}

function renderRecentLists() {
  const recentProducts = marketplaceProducts().slice(0, 4);
  byId("recent-products").innerHTML = recentProducts.length === 0
    ? `<li class="mini-empty">${t("No products are available right now.")}</li>`
    : recentProducts.map((product) => {
        const farmer = findFarmer(product.farmerId);
        return `
        <li>
          <span class="mini-icon">${productVisualHTML(product, "")}</span>
          <span class="mini-main">
            <strong>${escapeHTML(product.name)}</strong>
            <small>${escapeHTML(farmer ? farmer.name : t("Unknown farmer"))} · ${escapeHTML(product.location)}</small>
          </span>
          <span class="mini-side">
            ${formatTaka(product.price)}/${unitLabel(product.unit)}
            <button type="button" class="link-btn" data-action="order" data-id="${product.id}">${t("Order")}</button>
          </span>
        </li>`;
      }).join("");

  const recentOrders = myOrders().slice(0, 4);
  byId("recent-orders").innerHTML = recentOrders.length === 0
    ? `<li class="mini-empty">${t("No orders yet.")} <a href="#marketplace" class="link-btn">${t("Browse the marketplace")}</a></li>`
    : recentOrders.map((order) => `
        <li>
          <span class="mini-main">
            <strong>${escapeHTML(order.product)}</strong>
            <small>${order.id} · ${formatQuantity(order.quantity, order.unit)} · ${formatTaka(orderTotal(order))}</small>
          </span>
          <span class="mini-side">
            ${statusBadgeHTML(order.status)}
            <button type="button" class="link-btn" data-action="track" data-id="${order.id}">${t("Track")}</button>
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
  byId("market-count").textContent = t("Showing {shown} of {total} products", { shown: visible.length, total: products.length });

  const empty = byId("market-empty");
  if (products.length === 0) {
    empty.innerHTML = `
      <div class="empty-icon" aria-hidden="true">🌱</div>
      <h3>${t("No produce available right now")}</h3>
      <p>${t("When farmers list new produce, it will appear here.")}</p>`;
    empty.hidden = false;
  } else if (visible.length === 0) {
    empty.innerHTML = `
      <div class="empty-icon" aria-hidden="true">🔍</div>
      <h3>${t("No matching products")}</h3>
      <p>${t("Try a different search word or category.")}</p>
      <button type="button" class="btn btn-outline btn-sm" data-action="clear-market-filters">${t("Clear filters")}</button>`;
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
        <p class="tile-category">${escapeHTML(t(product.category))}</p>
        <h3>${escapeHTML(product.name)}</h3>
        <p class="tile-farmer">👨‍🌾 ${escapeHTML(farmerLabel(product.farmerId))}</p>
        <p class="tile-price">${formatTaka(product.price)} <span>/ ${unitLabel(product.unit)}</span></p>
        <dl class="facts">
          <div><dt>${t("Available")}</dt><dd>${formatQuantity(product.quantity, product.unit)}</dd></div>
          <div><dt>${t("Location")}</dt><dd>${escapeHTML(product.location)}</dd></div>
          <div><dt>${t("Harvested")}</dt><dd>${formatDate(product.harvestDate)}</dd></div>
        </dl>
      </div>
      <div class="tile-actions">
        <button type="button" class="btn btn-ghost btn-sm" data-action="view" data-id="${product.id}">${t("View Details")}</button>
        <button type="button" class="btn btn-primary btn-sm" data-action="order" data-id="${product.id}">${t("Order")}</button>
      </div>
    </article>`;
}

function renderOrders() {
  const orders = myOrders();

  const chips = ["All"].concat(ORDER_STATUSES).map((status) => {
    const count = status === "All" ? orders.length : orders.filter((order) => order.status === status).length;
    const pressed = status === orderStatusFilter;
    return `<button type="button" class="chip" data-filter="${status}" aria-pressed="${pressed}">
              ${t(status)}<span class="chip-count">(${count})</span>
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
  byId("order-count").textContent = t("Showing {shown} of {total} orders", { shown: visible.length, total: orders.length });

  const empty = byId("orders-empty");
  empty.hidden = visible.length > 0;
  empty.innerHTML = orders.length === 0
    ? `<div class="empty-icon" aria-hidden="true">🧾</div>
       <h3>${t("No orders yet")}</h3>
       <p>${t("Find produce in the marketplace and place your first demo order.")}</p>
       <a href="#marketplace" class="btn btn-primary btn-sm">${t("Browse Marketplace")}</a>`
    : `<div class="empty-icon" aria-hidden="true">🧾</div>
       <h3>${t("No orders found")}</h3>
       <p>${t("No orders match this status or search.")}</p>
       <button type="button" class="btn btn-outline btn-sm" data-action="clear-order-filters">${t("Show all orders")}</button>`;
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
        <div><dt>${t("Farmer")}</dt><dd>${escapeHTML(farmerLabel(order.farmerId))}</dd></div>
        <div><dt>${t("Quantity")}</dt><dd>${formatQuantity(order.quantity, order.unit)}</dd></div>
        <div><dt>${t("Agreed price")}</dt><dd>${formatTaka(order.price)} / ${unitLabel(order.unit)}</dd></div>
        <div class="order-total"><dt>${t("Total price")}</dt><dd>${formatTaka(orderTotal(order))}</dd></div>
        <div><dt>${t("Order date")}</dt><dd>${formatDate(order.date)}</dd></div>
        <div><dt>${t("Deliver to")}</dt><dd>${escapeHTML(order.location)}</dd></div>
      </dl>
      <div class="order-actions">
        <span class="status-message">${statusMessage(order)}</span>
        ${order.status !== "Rejected"
          ? `<button type="button" class="btn btn-ghost btn-sm push-right" data-action="track" data-id="${order.id}">${t("🚚 Track order")}</button>`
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
    `<option value="${order.id}">${order.id} · ${escapeHTML(order.product)} (${escapeHTML(t(order.status))})</option>`
  ).join("");
  select.value = trackedOrderId;

  const order = findMyOrder(trackedOrderId);
  if (!order) {
    byId("track-summary").innerHTML = `
      <p class="mini-empty">${t("You have no orders to track yet.")}</p>
      <a href="#marketplace" class="btn btn-primary btn-sm">${t("Browse Marketplace")}</a>`;
    byId("track-timeline").innerHTML = "";
    return;
  }

  const farmer = findFarmer(order.farmerId);
  byId("track-summary").innerHTML = `
    <dl class="facts">
      <div><dt>${t("Order ID")}</dt><dd>${order.id}</dd></div>
      <div><dt>${t("Product")}</dt><dd>${escapeHTML(order.product)}</dd></div>
      <div><dt>${t("Farmer")}</dt><dd>${escapeHTML(farmer ? farmer.name : t("Unknown"))}</dd></div>
      <div><dt>${t("Farm")}</dt><dd>${escapeHTML(farmer ? farmer.farm : "—")}</dd></div>
      <div><dt>${t("Quantity")}</dt><dd>${formatQuantity(order.quantity, order.unit)}</dd></div>
      <div><dt>${t("Total price")}</dt><dd>${formatTaka(orderTotal(order))}</dd></div>
      <div><dt>${t("Order date")}</dt><dd>${formatDate(order.date)}</dd></div>
      <div><dt>${t("Delivery location")}</dt><dd>${escapeHTML(order.location)}</dd></div>
      <div><dt>${t("Current status")}</dt><dd>${statusBadgeHTML(order.status)}</dd></div>
    </dl>
    <div class="track-next">
      <p>${statusMessage(order)}</p>
    </div>`;

  // The same shared timeline the farmer sees (script.js)
  byId("track-timeline").innerHTML = trackingTimelineHTML(order);
}


/* ---------- B4. Product details ---------- */

function renderProductDetails() {
  const product = findProduct(detailsProductId);
  if (!product) return;
  const farmer = findFarmer(product.farmerId);

  byId("details-body").innerHTML = `
    <div class="detail-media">${productVisualHTML(product, "tile-icon")}</div>
    <p class="tile-category">${escapeHTML(t(product.category))}</p>
    <div class="detail-title">
      <h3>${escapeHTML(product.name)}</h3>
      <span class="demo-tag-inline">${t("Demo listing")}</span>
    </div>
    <p class="detail-desc">${escapeHTML(product.description)}</p>
    <dl class="facts">
      <div><dt>${t("Farmer")}</dt><dd>${escapeHTML(farmer ? farmer.name : t("Unknown"))}</dd></div>
      <div><dt>${t("Farm")}</dt><dd>${escapeHTML(farmer ? farmer.farm : "—")}</dd></div>
      <div><dt>${t("Location")}</dt><dd>${escapeHTML(product.location)}</dd></div>
      <div><dt>${t("Available quantity")}</dt><dd>${formatQuantity(product.quantity, product.unit)}</dd></div>
      <div><dt>${t("Price per unit")}</dt><dd>${formatTaka(product.price)} / ${unitLabel(product.unit)}</dd></div>
      <div><dt>${t("Harvest date")}</dt><dd>${formatDate(product.harvestDate)}</dd></div>
    </dl>`;
}

function openProductDetails(productId) {
  const product = findProduct(productId);
  if (!isAvailable(product)) {
    showToast(t("Sorry, this product is no longer available."), "error");
    renderAll();
    return;
  }
  detailsProductId = productId;
  renderProductDetails();
  byId("details-dialog").showModal();
}


/* ---------- B5. Placing an order ---------- */

// Product summary, unit and "available" hint inside the order pop-up.
function renderOrderProduct() {
  const product = findProduct(orderingProductId);
  if (!product) return;
  const farmer = findFarmer(product.farmerId);

  byId("order-product").innerHTML = `
    <span class="mini-icon">${productVisualHTML(product, "")}</span>
    <div>
      <strong>${escapeHTML(product.name)}</strong>
      <small>👨‍🌾 ${escapeHTML(farmer ? farmer.name + " · " + farmer.farm : t("Unknown farmer"))}</small>
      <small>📍 ${escapeHTML(product.location)} · ${formatTaka(product.price)} / ${unitLabel(product.unit)}</small>
    </div>`;

  byId("order-unit").textContent = unitLabel(product.unit);
  byId("order-quantity-hint").textContent = isAvailable(product)
    ? t("Available: {quantity}", { quantity: formatQuantity(product.quantity, product.unit) })
    : t("This product is no longer available.");
  updateOrderTotal();
}

function openOrderDialog(productId) {
  const product = findProduct(productId);
  if (!isAvailable(product)) {
    showToast(t("Sorry, this product is no longer available."), "error");
    renderAll();
    return;
  }
  orderingProductId = productId;

  byId("order-quantity").value = "";
  byId("order-quantity").max = product.quantity;
  byId("order-location").value = state.buyer.location;
  ["order-quantity", "order-location"].forEach((id) => {
    byId(id + "-error").textContent = "";
    byId(id).setAttribute("aria-invalid", "false");
  });
  byId("order-alert").hidden = true;
  renderOrderProduct();

  byId("order-dialog").showModal();
  byId("order-quantity").focus();
}

// Returns an error message for the quantity, or "" if it is fine.
// Always checks against the LATEST stock in the shared data.
function quantityError(product) {
  const input = byId("order-quantity");
  const text = input.value.trim();
  if (input.validity.badInput) return t("Please enter a valid number.");
  if (text === "") return t("Please enter the quantity you need.");
  const quantity = Number(text);
  if (!Number.isFinite(quantity) || quantity <= 0) return t("Quantity must be a number greater than 0.");
  if (quantity > product.quantity) {
    return t("Only {quantity} is available. Please order less.", { quantity: formatQuantity(product.quantity, product.unit) });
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
    : t("Enter a quantity to see the total");
  byId("order-total").textContent = valid ? formatTaka(roundQuantity(quantity * product.price)) : "৳0";
}

function handleOrderSubmit(event) {
  event.preventDefault();

  const product = findProduct(orderingProductId);
  if (!isAvailable(product)) {
    const alert = byId("order-alert");
    alert.textContent = t("Sorry, this product is no longer available. It may have sold out or been removed by the farmer.");
    alert.hidden = false;
    renderAll();
    return;
  }

  const qtyMessage = quantityError(product);
  const location = byId("order-location").value.trim();
  const locationMessage = location.length < 2 ? t("Please enter a delivery location.") : "";

  byId("order-quantity-error").textContent = qtyMessage;
  byId("order-quantity").setAttribute("aria-invalid", qtyMessage ? "true" : "false");
  byId("order-location-error").textContent = locationMessage;
  byId("order-location").setAttribute("aria-invalid", locationMessage ? "true" : "false");

  // Keep the "available" hint up to date (stock may have changed in another tab).
  byId("order-quantity-hint").textContent = t("Available: {quantity}", { quantity: formatQuantity(product.quantity, product.unit) });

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
  lastPlacedOrderId = order.id;
  renderOrderPlaced();
  byId("success-dialog").showModal();
  showToast(t("Order {id} placed.", { id: order.id }), "success");
}

function renderOrderPlaced() {
  const order = findOrder(lastPlacedOrderId);
  if (!order) return;
  const farmer = findFarmer(order.farmerId);

  const intro = t("Your demo order {id} was sent to {farmer} ({farm}). It now appears in the farmer's Incoming Orders.", {
    id: `<strong>${order.id}</strong>`,
    farmer: `<strong>${escapeHTML(farmer ? farmer.name : t("the farmer"))}</strong>`,
    farm: escapeHTML(farmer ? farmer.farm : "")
  });

  byId("success-body").innerHTML = `
    <p class="detail-desc">${intro}</p>
    <dl class="facts">
      <div><dt>${t("Product")}</dt><dd>${escapeHTML(order.product)}</dd></div>
      <div><dt>${t("Quantity")}</dt><dd>${formatQuantity(order.quantity, order.unit)}</dd></div>
      <div><dt>${t("Price per unit")}</dt><dd>${formatTaka(order.price)} / ${unitLabel(order.unit)}</dd></div>
      <div><dt>${t("Total price")}</dt><dd>${formatTaka(orderTotal(order))}</dd></div>
      <div><dt>${t("Deliver to")}</dt><dd>${escapeHTML(order.location)}</dd></div>
      <div><dt>${t("Status")}</dt><dd>${statusBadgeHTML(order.status)}</dd></div>
    </dl>
    <p class="field-hint" style="margin-top: 1rem;">${t("Demo only: no payment was taken.")}</p>`;
}

function trackOrder(orderId) {
  trackedOrderId = orderId;
  renderTracking();
  goToSection("tracking");
}


/* ---------- B6. Connecting buttons to actions ---------- */

function initBuyerDashboard() {
  byId("today-date").textContent = formatToday();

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
    if (byId("order-dialog").open) renderOrderProduct();
  };

  // EN | BN switch: redraw everything made by JavaScript, including open pop-ups.
  document.addEventListener("languagechange", () => {
    byId("today-date").textContent = formatToday();
    renderAll();
    if (byId("details-dialog").open) renderProductDetails();
    if (byId("order-dialog").open) renderOrderProduct();
    if (byId("success-dialog").open) renderOrderPlaced();
  });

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
