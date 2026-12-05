/* =========================================================
   KrishiConnect — Farmer dashboard (js/farmer.js)
   ---------------------------------------------------------
   Runs on farmer.html only. Needs data.js, i18n.js,
   script.js and ai-demo.js first.

   The farmer sees only their OWN products and orders from the
   shared data (state.products and state.orders, filtered by
   farmerId). Orders placed on buyer.html appear here
   automatically because both pages use the same data.

   All text shown to the user goes through t() (js/i18n.js),
   so it appears in English or Bangla.

   Sections:
   F1. Settings and page state
   F2. The farmer's own data
   F3. Drawing the page
   F4. Order actions
   F5. Product actions (view, edit, remove)
   F6. Add / Edit Produce form
   F7. Edit profile (demo)
   F8. Connecting buttons to actions
   ========================================================= */

"use strict";


/* ---------- F1. Settings and page state ---------- */

// Dashboard sections: the part after "#" in the URL → page title.
const FARMER_SECTIONS = {
  "dashboard": "Dashboard",
  "add-produce": "Add Produce",
  "products": "My Products",
  "orders": "Orders",
  "tracking": "Order Tracking"
};

// The Add Produce form fields that are checked on submit.
const PRODUCT_FIELDS = [
  "product-name", "product-category", "product-quantity", "product-unit",
  "product-price", "product-location", "product-harvest", "product-description",
  "product-image"
];

let editingProductId = null;   // id of the product being edited, or null
let formImage = null;          // image currently shown in the form preview
let trackedOrderId = null;     // order selected in Order Tracking
let orderStatusFilter = "All"; // status chip selected in Orders
let detailsProductId = null;   // product shown in the details pop-up


/* ---------- F2. The farmer's own data ---------- */

function myProducts() {
  return state.products.filter((product) => product.farmerId === CURRENT_FARMER_ID);
}

function myOrders() {
  return state.orders.filter((order) => order.farmerId === CURRENT_FARMER_ID);
}

function findMyProduct(id) {
  return myProducts().find((product) => product.id === id);
}

function findMyOrder(id) {
  return myOrders().find((order) => order.id === id);
}


/* ---------- F3. Drawing the page from the data ---------- */

// Redraws every part of the dashboard so everything stays in sync.
// (Use commitChanges() after a change: it saves, then calls this.)
function renderAll() {
  renderProfile();
  renderStats();
  renderRecentLists();
  renderProducts();
  renderOrders();
  renderTracking();
}

function renderProfile() {
  const farmer = currentFarmer();
  document.querySelectorAll("[data-profile]").forEach((element) => {
    element.textContent = farmer[element.dataset.profile];
  });
  document.querySelectorAll("[data-profile-initials]").forEach((element) => {
    element.textContent = initials(farmer.name);
  });
  byId("welcome-name").textContent = farmer.name.split(" ")[0];
}

function renderStats() {
  const products = myProducts();
  const orders = myOrders();
  const pending = orders.filter((order) => order.status === "Pending").length;
  const active = orders.filter((order) => ["Pending", "Confirmed", "In Transit"].includes(order.status)).length;
  const completed = orders.filter((order) => order.status === "Delivered").length;
  const activeProducts = products.filter((product) => product.status === "Active");

  // Convert every active listing to kg, then add them up.
  const totalKg = activeProducts.reduce((sum, product) => sum + product.quantity * UNIT_IN_KG[product.unit], 0);

  byId("stat-products").textContent = products.length;
  byId("stat-products-note").textContent = t("{active} active · {paused} paused", {
    active: activeProducts.length,
    paused: products.length - activeProducts.length
  });
  byId("stat-active").textContent = active;
  byId("stat-active-note").textContent = t("{n} waiting for your response", { n: pending });
  byId("stat-completed").textContent = completed;
  byId("stat-quantity").textContent = formatQuantity(totalKg, "kg");

  if (pending === 0) byId("qa-orders-note").textContent = t("No new orders to review");
  else if (pending === 1) byId("qa-orders-note").textContent = t("1 new order to review");
  else byId("qa-orders-note").textContent = t("{n} new orders to review", { n: pending });

  const badge = byId("nav-pending-badge");
  badge.textContent = pending;
  badge.hidden = pending === 0;
}

function renderRecentLists() {
  // Three newest products
  const recentProducts = myProducts().slice(0, 3);
  byId("recent-products").innerHTML = recentProducts.length === 0
    ? `<li class="mini-empty">${t("No products yet.")} <a href="#add-produce" class="link-btn">${t("Add your first product")}</a></li>`
    : recentProducts.map((product) => `
        <li>
          <span class="mini-icon">${productVisualHTML(product, "")}</span>
          <span class="mini-main">
            <strong>${escapeHTML(product.name)}</strong>
            <small>${formatQuantity(product.quantity, product.unit)} · ${escapeHTML(product.location)}</small>
          </span>
          <span class="mini-side">${formatTaka(product.price)}/${unitLabel(product.unit)}</span>
        </li>`).join("");

  // Four newest orders
  const recentOrders = myOrders().slice(0, 4);
  byId("recent-orders").innerHTML = recentOrders.length === 0
    ? `<li class="mini-empty">${t("No orders yet.")}</li>`
    : recentOrders.map((order) => `
        <li>
          <span class="mini-main">
            <strong>${escapeHTML(order.buyer)}</strong>
            <small>${order.id} · ${escapeHTML(order.product)} · ${formatQuantity(order.quantity, order.unit)}</small>
          </span>
          <span class="mini-side">
            ${statusBadgeHTML(order.status)}
            <button type="button" class="link-btn" data-action="track" data-id="${order.id}">${t("Track")}</button>
          </span>
        </li>`).join("");
}

function renderProducts() {
  const products = myProducts();
  const search = byId("product-search").value.trim().toLowerCase();
  const category = byId("product-filter").value;

  const visible = products.filter((product) => {
    const matchesCategory = category === "All" || product.category === category;
    const matchesSearch = product.name.toLowerCase().includes(search) ||
                          product.location.toLowerCase().includes(search);
    return matchesCategory && matchesSearch;
  });

  byId("product-grid").innerHTML = visible.map(productCardHTML).join("");
  byId("product-count").textContent = t("Showing {shown} of {total} products", { shown: visible.length, total: products.length });

  // Empty states: no products at all, or none matching the search.
  const empty = byId("products-empty");
  if (products.length === 0) {
    empty.innerHTML = `
      <div class="empty-icon" aria-hidden="true">🌱</div>
      <h3>${t("No products listed yet")}</h3>
      <p>${t("Add your first product so buyers can find it.")}</p>
      <a href="#add-produce" class="btn btn-primary btn-sm">${t("+ Add Produce")}</a>`;
    empty.hidden = false;
  } else if (visible.length === 0) {
    empty.innerHTML = `
      <div class="empty-icon" aria-hidden="true">🔍</div>
      <h3>${t("No matching products")}</h3>
      <p>${t("Try a different search word or category.")}</p>
      <button type="button" class="btn btn-outline btn-sm" data-action="clear-product-filters">${t("Clear filters")}</button>`;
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
        <p class="tile-category">${escapeHTML(t(product.category))}</p>
        <h3>${escapeHTML(product.name)}</h3>
        <p class="tile-price">${formatTaka(product.price)} <span>/ ${unitLabel(product.unit)}</span></p>
        <dl class="facts">
          <div><dt>${t("Available")}</dt><dd>${formatQuantity(product.quantity, product.unit)}</dd></div>
          <div><dt>${t("Location")}</dt><dd>${escapeHTML(product.location)}</dd></div>
          <div><dt>${t("Harvested")}</dt><dd>${formatDate(product.harvestDate)}</dd></div>
        </dl>
      </div>
      <div class="tile-actions">
        <button type="button" class="btn btn-ghost btn-sm" data-action="view" data-id="${product.id}">${t("View")}</button>
        <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${product.id}">${t("Edit")}</button>
        <button type="button" class="btn btn-danger-outline btn-sm" data-action="remove" data-id="${product.id}">${t("Remove")}</button>
      </div>
    </article>`;
}

function renderOrders() {
  const orders = myOrders();

  // Status filter chips, each with a count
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
    const text = (order.id + " " + order.buyer + " " + order.product).toLowerCase();
    return matchesStatus && text.includes(search);
  });

  byId("order-list").innerHTML = visible.map(orderCardHTML).join("");
  byId("order-count").textContent = t("Showing {shown} of {total} orders", { shown: visible.length, total: orders.length });

  const empty = byId("orders-empty");
  empty.hidden = visible.length > 0;
  empty.innerHTML = `
    <div class="empty-icon" aria-hidden="true">🧾</div>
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
          <h3>${escapeHTML(order.buyer)}</h3>
        </div>
        ${statusBadgeHTML(order.status)}
      </div>
      <dl class="order-grid">
        <div><dt>${t("Product")}</dt><dd>${escapeHTML(order.product)}</dd></div>
        <div><dt>${t("Quantity")}</dt><dd>${formatQuantity(order.quantity, order.unit)}</dd></div>
        <div><dt>${t("Agreed price")}</dt><dd>${formatTaka(order.price)} / ${unitLabel(order.unit)}</dd></div>
        <div class="order-total"><dt>${t("Total value")}</dt><dd>${formatTaka(orderTotal(order))}</dd></div>
        <div><dt>${t("Order date")}</dt><dd>${formatDate(order.date)}</dd></div>
        <div><dt>${t("Deliver to")}</dt><dd>${escapeHTML(order.location)}</dd></div>
      </dl>
      <div class="order-actions">
        ${orderActionsHTML(order)}
        ${order.status !== "Rejected"
          ? `<button type="button" class="btn btn-ghost btn-sm push-right" data-action="track" data-id="${order.id}">${t("🚚 Track order")}</button>`
          : ""}
      </div>
    </article>`;
}

// The buttons a farmer can use depend on the order's current status.
function orderActionsHTML(order) {
  const id = order.id;
  switch (order.status) {
    case "Pending":
      return `<button type="button" class="btn btn-primary btn-sm" data-action="accept" data-id="${id}">${t("✓ Accept")}</button>
              <button type="button" class="btn btn-danger-outline btn-sm" data-action="reject" data-id="${id}">${t("✕ Reject")}</button>`;
    case "Confirmed":
      return `<button type="button" class="btn btn-primary btn-sm" data-action="dispatch" data-id="${id}">${t("Mark as In Transit")}</button>`;
    case "In Transit":
      return `<button type="button" class="btn btn-primary btn-sm" data-action="deliver" data-id="${id}">${t("Mark as Delivered")}</button>`;
    case "Delivered":
      return `<span class="completed-note">${t("✓ Completed")}</span>`;
    default:
      return `<span class="rejected-note">${t("✕ Order rejected")}</span>`;
  }
}

function renderTracking() {
  const orders = myOrders();

  // If the tracked order no longer exists, pick the first order that isn't rejected.
  if (!findMyOrder(trackedOrderId)) {
    const first = orders.find((order) => order.status !== "Rejected") || orders[0];
    trackedOrderId = first ? first.id : null;
  }

  const select = byId("track-select");
  select.innerHTML = orders.map((order) =>
    `<option value="${order.id}">${order.id} · ${escapeHTML(order.buyer)} (${escapeHTML(t(order.status))})</option>`
  ).join("");
  select.value = trackedOrderId;

  const order = findMyOrder(trackedOrderId);
  if (!order) {
    byId("track-summary").innerHTML = `<p class="mini-empty">${t("There are no orders to track.")}</p>`;
    byId("track-timeline").innerHTML = "";
    return;
  }

  // Left panel: order details + next action
  byId("track-summary").innerHTML = `
    <dl class="facts">
      <div><dt>${t("Order ID")}</dt><dd>${order.id}</dd></div>
      <div><dt>${t("Buyer")}</dt><dd>${escapeHTML(order.buyer)}</dd></div>
      <div><dt>${t("Product")}</dt><dd>${escapeHTML(order.product)}</dd></div>
      <div><dt>${t("Quantity")}</dt><dd>${formatQuantity(order.quantity, order.unit)}</dd></div>
      <div><dt>${t("Total value")}</dt><dd>${formatTaka(orderTotal(order))}</dd></div>
      <div><dt>${t("Order date")}</dt><dd>${formatDate(order.date)}</dd></div>
      <div><dt>${t("Delivery location")}</dt><dd>${escapeHTML(order.location)}</dd></div>
      <div><dt>${t("Current status")}</dt><dd>${statusBadgeHTML(order.status)}</dd></div>
    </dl>
    <div class="track-next">
      <p>${t("Next step for this order:")}</p>
      ${orderActionsHTML(order)}
    </div>`;

  // Right panel: the shared timeline (same one the buyer sees)
  byId("track-timeline").innerHTML = trackingTimelineHTML(order);
}


/* ---------- F4. Order actions ---------- */

function changeStatus(orderId, newStatus, message) {
  const order = updateOrderStatus(orderId, newStatus); // shared rule in data.js
  if (!order) {
    // Usually means the order was already updated in another tab.
    showToast(t("This order has already been updated. Showing the latest status."), "error");
    if (typeof window.onSharedDataChange === "function") window.onSharedDataChange();
    return;
  }
  commitChanges();
  showToast(message, "success");
}

function handleOrderAction(action, orderId) {
  const order = findMyOrder(orderId);
  if (!order) return;

  if (action === "accept") {
    changeStatus(orderId, "Confirmed", t("Order {id} accepted and marked as Confirmed.", { id: orderId }));
  } else if (action === "reject") {
    askConfirm({
      title: t("Reject this order?"),
      message: t("Order {id} from {buyer} ({quantity} of {product}) will be marked as rejected.", {
        id: order.id,
        buyer: order.buyer,
        quantity: formatQuantity(order.quantity, order.unit),
        product: order.product
      }),
      confirmLabel: t("Reject Order")
    }, () => {
      changeStatus(orderId, "Rejected", t("Order {id} was rejected.", { id: orderId }));
    });
  } else if (action === "dispatch") {
    changeStatus(orderId, "In Transit", t("Order {id} marked as In Transit.", { id: orderId }));
  } else if (action === "deliver") {
    changeStatus(orderId, "Delivered", t("Order {id} marked as Delivered. Order complete!", { id: orderId }));
  } else if (action === "track") {
    trackedOrderId = orderId;
    renderTracking();
    goToSection("tracking");
  }
}


/* ---------- F5. Product actions (view, edit, remove) ---------- */

function renderProductDetails() {
  const product = findMyProduct(detailsProductId);
  if (!product) return;

  byId("details-body").innerHTML = `
    <div class="detail-media">${productVisualHTML(product, "tile-icon")}</div>
    <p class="tile-category">${escapeHTML(t(product.category))}</p>
    <div class="detail-title">
      <h3>${escapeHTML(product.name)}</h3>
      ${statusBadgeHTML(product.status)}
    </div>
    <p class="detail-desc">${escapeHTML(product.description)}</p>
    <dl class="facts">
      <div><dt>${t("Available quantity")}</dt><dd>${formatQuantity(product.quantity, product.unit)}</dd></div>
      <div><dt>${t("Price per unit")}</dt><dd>${formatTaka(product.price)} / ${unitLabel(product.unit)}</dd></div>
      <div><dt>${t("Estimated stock value")}</dt><dd>${formatTaka(product.quantity * product.price)}</dd></div>
      <div><dt>${t("Location")}</dt><dd>${escapeHTML(product.location)}</dd></div>
      <div><dt>${t("Harvest date")}</dt><dd>${formatDate(product.harvestDate)}</dd></div>
    </dl>`;
}

function openProductDetails(productId) {
  if (!findMyProduct(productId)) return;
  detailsProductId = productId;
  renderProductDetails();
  byId("details-dialog").showModal();
}

function removeProduct(productId) {
  const product = findMyProduct(productId);
  if (!product) return;

  askConfirm({
    title: t("Remove this product?"),
    message: t("“{name}” will be removed from My Products and buyers will no longer see it in the Marketplace.", { name: product.name }),
    confirmLabel: t("Remove Product")
  }, () => {
    state.products = state.products.filter((item) => item.id !== productId);
    commitChanges();
    showToast(t("“{name}” was removed.", { name: product.name }), "success");
  });
}


/* ---------- F6. Add / Edit Produce form ---------- */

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
function checkPositiveNumber(fieldId, text, emptyMessage, notPositiveMessage) {
  if (byId(fieldId).validity.badInput) return t("Please enter a valid number.");
  if (text === "") return t(emptyMessage);
  const number = Number(text);
  if (!Number.isFinite(number) || number <= 0) return t(notPositiveMessage);
  return "";
}

// Returns an object like { "product-name": "error message", ... }
function validateProductForm(values) {
  const errors = {};

  if (values.name.length < 2) errors["product-name"] = t("Please enter a product name (at least 2 characters).");
  if (!values.category) errors["product-category"] = t("Please choose a category.");

  const quantityError = checkPositiveNumber("product-quantity", values.quantity,
    "Please enter the available quantity.", "Available quantity must be a number greater than 0.");
  if (quantityError) errors["product-quantity"] = quantityError;

  if (!UNIT_IN_KG[values.unit]) errors["product-unit"] = t("Please choose a unit.");

  const priceError = checkPositiveNumber("product-price", values.price,
    "Please enter the price per unit.", "Price per unit must be a number greater than 0.");
  if (priceError) errors["product-price"] = priceError;

  if (values.location.length < 2) errors["product-location"] = t("Please enter where the produce is located.");
  if (!values.harvestDate) errors["product-harvest"] = t("Please choose the harvest date.");
  if (values.description.length < 10) errors["product-description"] = t("Please add a short description (at least 10 characters).");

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
  resetPriceAdvisor(); // ai-demo.js
  resetVoiceDemo();    // ai-demo.js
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
  refreshPriceAdvisor(true); // ai-demo.js: show price advice for this crop
}

// Heading, subtitle and button text for "Add" or "Edit" mode.
function renderFormMode() {
  const product = editingProductId !== null ? findMyProduct(editingProductId) : null;
  if (product) {
    byId("form-title").textContent = t("Edit Product");
    byId("form-subtitle").textContent = t("Update the details of “{name}”, then save your changes.", { name: product.name });
    byId("form-submit-btn").textContent = t("Save Changes");
  } else {
    byId("form-title").textContent = t("Add Produce");
    // The "*" is shown in red, like the required-field markers.
    byId("form-subtitle").innerHTML = escapeHTML(t("List a new product so buyers can find it. Fields marked * are required."))
      .replace("*", '<span class="required">*</span>');
    byId("form-submit-btn").textContent = t("Add Product");
  }
}

function startEdit(productId) {
  const product = findMyProduct(productId);
  if (!product) return;

  editingProductId = productId;
  clearProductForm();
  fillProductForm(product);
  renderFormMode();
  goToSection("add-produce");
}

function exitEditMode() {
  editingProductId = null;
  clearProductForm();
  renderFormMode();
}

function handleProductSubmit(event) {
  event.preventDefault(); // stop the browser from reloading the page

  const values = readProductForm();
  const errors = validateProductForm(values);
  showFieldErrors(errors);

  const errorIds = Object.keys(errors);
  if (errorIds.length > 0) {
    showFormAlert("error", errorIds.length === 1
      ? t("Please fix 1 highlighted field before saving.")
      : t("Please fix {n} highlighted fields before saving.", { n: errorIds.length }));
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
    const product = findMyProduct(editingProductId);
    if (!product) {
      // The product was removed (for example, after "Reset demo data" in another tab).
      exitEditMode();
      showToast(t("This product no longer exists."), "error");
      goToSection("products");
      return;
    }
    Object.assign(product, productData);
    exitEditMode();
    commitChanges();
    showToast(t("“{name}” was updated.", { name: productData.name }), "success");
    goToSection("products");
  } else {
    // Add a new product (owned by this farmer) to the top of the list.
    // It appears in the buyer's Marketplace straight away if it is Active.
    productData.id = state.nextProductId;
    productData.farmerId = CURRENT_FARMER_ID;
    state.nextProductId += 1;
    state.products.unshift(productData);

    clearProductForm();
    commitChanges();
    const message = productData.status === "Active"
      ? "✓ “{name}” was added to your products and is now visible in the buyer Marketplace."
      : "✓ “{name}” was added to your products.";
    showFormAlert("success",
      t(message, { name: escapeHTML(productData.name) }) +
      ` <a href="#products">${t("View My Products")}</a>`);
    showToast(t("New product added: {name}", { name: productData.name }), "success");
    window.scrollTo(0, 0);
  }
}

// Turns the chosen photo into a small JPEG "data URL" (text), so it can be
// kept with the shared demo data and shown on the buyer page too.
// Nothing is uploaded: the image never leaves the browser.
function resizeImage(file, maxSize, callback) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      callback(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => callback(null);
    img.src = reader.result;
  };
  reader.onerror = () => callback(null);
  reader.readAsDataURL(file);
}

function handleImageChange() {
  const input = byId("product-image");
  const file = input.files[0];
  clearFieldError("product-image");
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    byId("product-image-error").textContent = t("Please choose an image file (JPG, PNG or WebP).");
    input.value = "";
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    byId("product-image-error").textContent = t("This image is larger than 5 MB. Please choose a smaller one.");
    input.value = "";
    return;
  }

  resizeImage(file, 640, (dataURL) => {
    if (!dataURL) {
      byId("product-image-error").textContent = t("This image could not be read. Please try another one.");
      input.value = "";
      return;
    }
    formImage = dataURL;
    renderImagePreview();
  });
}


/* ---------- F7. Edit profile (demo) ---------- */

function openProfileDialog() {
  const farmer = currentFarmer();
  byId("profile-name").value = farmer.name;
  byId("profile-farm").value = farmer.farm;
  byId("profile-location").value = farmer.location;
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
    byId(id + "-error").textContent = isEmpty ? t(fields[id]) : "";
    byId(id).setAttribute("aria-invalid", isEmpty ? "true" : "false");
    if (isEmpty && !firstInvalid) firstInvalid = byId(id);
  });

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  // The buyer Marketplace shows this name too, because it reads the same farmer record.
  const farmer = currentFarmer();
  farmer.name = byId("profile-name").value.trim();
  farmer.farm = byId("profile-farm").value.trim();
  farmer.location = byId("profile-location").value.trim();

  byId("profile-dialog").close();
  commitChanges();
  showToast(t("Profile updated for this demo session."), "success");
}


/* ---------- F8. Connecting buttons to actions ---------- */

function initFarmerDashboard() {
  byId("today-date").textContent = formatToday();

  // Navigation, sidebar, dialogs and "Reset demo data" (shared, in script.js)
  initDashboardShell({
    titles: FARMER_SECTIONS,
    pageLabel: "Farmer",
    // Leaving the form while editing cancels the edit.
    beforeShow(name) {
      if (name !== "add-produce" && editingProductId !== null) exitEditMode();
    },
    titleFor(name) {
      return (name === "add-produce" && editingProductId !== null) ? "Edit Product" : FARMER_SECTIONS[name];
    },
    onReset() {
      if (editingProductId !== null) {
        exitEditMode();
        showSection(false);
      }
    }
  });

  // Redraw whenever the shared data changes (here or in another tab).
  window.onSharedDataChange = renderAll;

  // EN | BN switch: redraw everything made by JavaScript.
  document.addEventListener("languagechange", () => {
    byId("today-date").textContent = formatToday();
    renderAll();
    renderFormMode();
    if (byId("details-dialog").open) renderProductDetails();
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
    const product = editingProductId !== null ? findMyProduct(editingProductId) : null;
    clearProductForm();
    if (product) {
      // While editing, "Reset" brings back the saved values.
      fillProductForm(product);
      showToast(t("Form reset to the saved product details."));
    } else {
      showToast(t("Form cleared."));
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

  byId("details-edit-btn").addEventListener("click", () => {
    byId("details-dialog").close();
    startEdit(detailsProductId);
  });

  byId("edit-profile-btn").addEventListener("click", openProfileDialog);
  byId("profile-form").addEventListener("submit", handleProfileSubmit);

  // First draw
  renderFormMode();
  renderAll();
  showSection(false);
}

initFarmerDashboard();
