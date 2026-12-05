/* =========================================================
   KrishiConnect — Shared page helpers (js/script.js)
   ---------------------------------------------------------
   Used by every page:
     index.html  → i18n.js, then this file, then ai-demo.js
     farmer.html → data.js, i18n.js, this file, ai-demo.js, farmer.js
     buyer.html  → data.js, i18n.js, this file, then buyer.js

   PART A: General helpers (toast messages, safe HTML, images)
   PART B: Formatting and shared display pieces
           (status badges, product icons, tracking timeline)
   PART C: Dashboard shell (section navigation, mobile
           sidebar, pop-up dialogs, "Reset demo data")
   PART D: Start-up
   ========================================================= */

"use strict";


/* =========================================================
   PART A: GENERAL HELPERS
   ========================================================= */

function byId(id) {
  return document.getElementById(id);
}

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
  const toast = byId("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.className = "toast toast-" + type + " show";

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3500);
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
  const toggle = byId("nav-toggle");
  if (!toggle) return;

  document.querySelectorAll(".nav-menu a").forEach((link) => {
    link.addEventListener("click", () => {
      toggle.checked = false;
    });
  });
}


/* =========================================================
   PART B: FORMATTING AND SHARED DISPLAY PIECES
   ========================================================= */

function formatNumber(number) {
  // "en-IN" uses lakh-style grouping (1,00,000), as is common in Bangladesh.
  return Number(number).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function formatTaka(amount) {
  return "৳" + formatNumber(amount);
}

// The unit word in the chosen language ("kg" or "কেজি").
function unitLabel(unit) {
  return t(unit);
}

function formatQuantity(quantity, unit) {
  return formatNumber(quantity) + " " + unitLabel(unit);
}

function formatDate(isoDate) {
  if (!isoDate) return "—";
  return new Date(isoDate + "T00:00:00").toLocaleDateString(dateLocale(), {
    day: "numeric", month: "short", year: "numeric"
  });
}

// Today's date written out in full, e.g. "Saturday, 5 December 2026".
function formatToday() {
  return new Date().toLocaleDateString(dateLocale(), {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
}

function initials(name) {
  return name.trim().split(/\s+/).map((word) => word[0]).slice(0, 2).join("").toUpperCase();
}

// Emoji shown when a product has no photo. The first keyword that
// matches the product name wins; otherwise the category icon is used.
const NAME_ICONS = [
  ["tomato", "🍅"], ["potato", "🥔"], ["eggplant", "🍆"], ["brinjal", "🍆"],
  ["chilli", "🌶️"], ["chili", "🌶️"], ["onion", "🧅"], ["garlic", "🧄"],
  ["carrot", "🥕"], ["cucumber", "🥒"], ["corn", "🌽"], ["maize", "🌽"],
  ["cauliflower", "🥦"], ["broccoli", "🥦"], ["cabbage", "🥬"], ["spinach", "🥬"],
  ["mango", "🥭"], ["banana", "🍌"], ["guava", "🍐"], ["pineapple", "🍍"],
  ["watermelon", "🍉"], ["lemon", "🍋"], ["apple", "🍎"], ["coconut", "🥥"],
  ["rice", "🌾"], ["wheat", "🌾"], ["lentil", "🫘"], ["dal", "🫘"],
  // Bangla names (rice comes before "আম" so that "আমন চাল" is not read as mango)
  ["চাল", "🌾"], ["ধান", "🌾"], ["গম", "🌾"], ["ডাল", "🫘"], ["মসুর", "🫘"],
  ["টমেটো", "🍅"], ["আলু", "🥔"], ["বেগুন", "🍆"], ["মরিচ", "🌶️"], ["পেঁয়াজ", "🧅"],
  ["রসুন", "🧄"], ["গাজর", "🥕"], ["শসা", "🥒"], ["ভুট্টা", "🌽"], ["ফুলকপি", "🥦"],
  ["বাঁধাকপি", "🥬"], ["শাক", "🥬"], ["আম", "🥭"], ["কলা", "🍌"], ["পেয়ারা", "🍐"],
  ["আনারস", "🍍"], ["তরমুজ", "🍉"], ["লেবু", "🍋"], ["নারকেল", "🥥"]
];

const CATEGORY_ICONS = {
  "Vegetables": "🥬",
  "Fruits": "🍎",
  "Grains": "🌾",
  "Other Agricultural Products": "🧺"
};

function productIcon(product) {
  const name = product.name.toLowerCase();
  const match = NAME_ICONS.find(([keyword]) => name.includes(keyword));
  return match ? match[1] : (CATEGORY_ICONS[product.category] || "🧺");
}

// Photo if there is one, otherwise the emoji icon.
function productVisualHTML(product, iconClass) {
  if (product.image) {
    return `<img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}">`;
  }
  return `<span class="${iconClass}" aria-hidden="true">${productIcon(product)}</span>`;
}

function statusBadgeHTML(status) {
  const cssClass = "status-" + status.toLowerCase().replace(/\s+/g, "-");
  return `<span class="status-badge ${cssClass}">${escapeHTML(t(status))}</span>`;
}

// The order tracking timeline. Farmer AND buyer dashboards both use this
// one function, so they always show the same progress for the same order.
function trackingTimelineHTML(order) {
  if (order.status === "Rejected") {
    return `
      <div class="empty-state">
        <div class="empty-icon" aria-hidden="true">✕</div>
        <h3>${t("This order was rejected")}</h3>
        <p>${t("Rejected orders are not delivered, so there is nothing to track.")}</p>
      </div>`;
  }

  const reached = STATUS_TO_STEP[order.status];
  const isDelivered = order.status === "Delivered";
  const percent = ((reached - 1) / (TRACKING_STEPS.length - 1)) * 100;

  const stepsHTML = TRACKING_STEPS.map((step, index) => {
    const stepNumber = index + 1;
    let stepState = "upcoming";
    if (stepNumber < reached || isDelivered) stepState = "complete";
    else if (stepNumber === reached) stepState = "current";

    const label = t({ complete: "Completed", current: "Current stage", upcoming: "Upcoming" }[stepState]);
    const dot = stepState === "complete" ? "✓" : stepNumber;

    return `
      <li class="timeline-step is-${stepState}">
        <span class="step-dot" aria-hidden="true">${dot}</span>
        <div class="step-text">
          <p class="step-state">${label}</p>
          <h3>${t(step.title)}</h3>
          <p>${t(step.text)}</p>
        </div>
      </li>`;
  }).join("");

  return `
    <p class="progress-label">
      <span>${t("Progress for {id}", { id: order.id })}</span>
      <span>${t("Stage {n} of {total}", { n: reached, total: TRACKING_STEPS.length })}</span>
    </p>
    <div class="progress" role="progressbar" aria-label="${t("Order progress")}"
         aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(percent)}">
      <div class="progress-bar" style="width: ${percent}%"></div>
    </div>
    <ol class="timeline">${stepsHTML}</ol>`;
}


/* =========================================================
   PART C: DASHBOARD SHELL (farmer.html and buyer.html)
   ========================================================= */

// Settings given by the page, e.g.
// { titles: { dashboard: "Dashboard", ... }, pageLabel: "Buyer",
//   beforeShow(name) {...}, titleFor(name) {...}, onReset() {...} }
let dashboardOptions = null;
let confirmCallback = null; // what to do if the user clicks "Confirm"

// The URL hash (e.g. buyer.html#orders) decides which section is shown.
// This means the browser's Back button and direct links also work.
function currentSectionName() {
  const name = window.location.hash.replace("#", "");
  return dashboardOptions.titles[name] ? name : "dashboard";
}

function showSection(moveFocus) {
  const name = currentSectionName();
  if (dashboardOptions.beforeShow) dashboardOptions.beforeShow(name);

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

  updatePageTitle(name);

  closeSidebar();
  window.scrollTo(0, 0);

  // Move keyboard/screen-reader focus to the new section's heading.
  if (moveFocus) {
    const heading = document.querySelector("#section-" + name + " h2");
    if (heading) heading.focus({ preventScroll: true });
  }
}

// Page heading and browser tab title, in the chosen language.
function updatePageTitle(name) {
  const english = dashboardOptions.titleFor ? dashboardOptions.titleFor(name) : dashboardOptions.titles[name];
  const title = t(english);
  byId("page-title").textContent = title;
  document.title = title + " | KrishiConnect " + t(dashboardOptions.pageLabel);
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

// Generic "Are you sure?" pop-up. onConfirm runs only if the user confirms.
function askConfirm(options, onConfirm) {
  byId("confirm-title").textContent = options.title;
  byId("confirm-message").textContent = options.message;
  byId("confirm-ok-btn").textContent = options.confirmLabel;
  confirmCallback = onConfirm;
  byId("confirm-dialog").showModal();
}

// Saves the shared data, then redraws the page.
// Call this after ANY change to products, orders or profiles.
function commitChanges() {
  if (!saveState()) {
    showToast(t("This change could not be kept for the session (browser storage is full). Try a smaller image."), "error");
  }
  if (typeof window.onSharedDataChange === "function") window.onSharedDataChange();
}

function initDashboardShell(options) {
  dashboardOptions = options;

  // Section navigation
  window.addEventListener("hashchange", () => showSection(true));

  // EN | BN switch: update the page heading (the page redraws its own lists).
  document.addEventListener("languagechange", () => updatePageTitle(currentSectionName()));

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

  // Dialogs: close buttons, and clicking the dark area outside a dialog.
  document.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", () => button.closest("dialog").close());
  });
  document.querySelectorAll("dialog").forEach((dialog) => {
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

  // "Reset demo data" puts every product and order back to the start.
  byId("reset-demo-btn").addEventListener("click", () => {
    askConfirm({
      title: t("Reset demo data?"),
      message: t("All products and orders on both the farmer and buyer dashboards will go back to the original demo data."),
      confirmLabel: t("Reset Demo Data")
    }, () => {
      resetDemoData();
      if (options.onReset) options.onReset();
      if (typeof window.onSharedDataChange === "function") window.onSharedDataChange();
      showToast(t("Demo data reset."), "success");
    });
  });
}


/* =========================================================
   PART D: START-UP (runs on every page)
   ========================================================= */

setupImageFallbacks();
setupLandingMenu();
