/* =========================================================
   KrishiConnect — Shared demo data (js/data.js)
   ---------------------------------------------------------
   Loaded FIRST on farmer.html and buyer.html.

   Both dashboards read and change ONE shared "state" object:
     state.farmers   – farmer profiles
     state.buyer     – the demo buyer (FreshMart Grocery)
     state.products  – every product listed by any farmer
     state.orders    – every order. Each order is ONE record that
                       both the farmer and the buyer look at.

   How the two pages share it:
   1. sessionStorage keeps the state while this browser tab is
      open, so going from farmer.html to buyer.html (and back)
      keeps every change. It is cleared when the tab is closed.
   2. BroadcastChannel passes each change to any other open
      KrishiConnect tab, so side-by-side tabs stay in sync.

   This is a demo: no server, database, login, payment or
   permanent storage is used. All people and businesses are
   fictional.
   ========================================================= */

"use strict";

const STORAGE_KEY = "krishiconnect-demo-v2";

// The farmer who is "using" farmer.html in this demo.
const CURRENT_FARMER_ID = "F-001";

// Used to add up quantities that are in different units.
const UNIT_IN_KG = { kg: 1, quintal: 100, ton: 1000 };

const ORDER_STATUSES = ["Pending", "Confirmed", "In Transit", "Delivered", "Rejected"];

// Which status can follow which. Used by both dashboards.
const NEXT_STATUSES = {
  "Pending": ["Confirmed", "Rejected"],
  "Confirmed": ["In Transit"],
  "In Transit": ["Delivered"]
};

// The four stages shown in every order tracking timeline.
const TRACKING_STEPS = [
  { title: "Order Placed",       text: "The buyer placed this order." },
  { title: "Order Confirmed",    text: "The farmer accepted the order and its price." },
  { title: "Produce Dispatched", text: "The produce left the farm for delivery." },
  { title: "Delivered",          text: "The buyer received the produce." }
];

// How many tracking stages each status has reached.
const STATUS_TO_STEP = { "Pending": 1, "Confirmed": 2, "In Transit": 3, "Delivered": 4 };


/* ---------- 1. Starting demo data (fictional) ---------- */

// A function, so "Reset demo data" can create a fresh copy.
function createDemoData() {
  return {
    farmers: [
      { id: "F-001", name: "Rahim Uddin",  farm: "Rahim Agro Farm",     location: "Bogura, Bangladesh" },
      { id: "F-002", name: "Salma Begum",  farm: "Salma Fruit Garden",  location: "Rajshahi, Bangladesh" },
      { id: "F-003", name: "Abdul Karim",  farm: "Karim Krishi Khamar", location: "Dinajpur, Bangladesh" }
    ],

    buyer: {
      id: "B-001",
      name: "FreshMart Grocery",
      type: "Grocery shop",
      location: "Bogura, Bangladesh"
    },

    // Newest products first. farmerId says who listed each product.
    products: [
      { id: 8, farmerId: "F-003", name: "Cauliflower", category: "Vegetables", quantity: 500, unit: "kg", price: 35,
        location: "Birganj, Dinajpur", harvestDate: "2026-12-03", status: "Active", image: null,
        description: "White, tightly packed winter cauliflower. Leaves trimmed, packed in net bags." },
      { id: 6, farmerId: "F-002", name: "Guava", category: "Fruits", quantity: 400, unit: "kg", price: 70,
        location: "Godagari, Rajshahi", harvestDate: "2026-12-02", status: "Active", image: null,
        description: "Crunchy Thai guava, hand-picked and sorted by size. Packed in 10 kg cartons." },
      { id: 7, farmerId: "F-002", name: "Banana (Sabri)", category: "Fruits", quantity: 600, unit: "kg", price: 55,
        location: "Puthia, Rajshahi", harvestDate: "2026-11-29", status: "Active", image: null,
        description: "Sweet Sabri bananas, harvested green and naturally ripened." },
      { id: 9, farmerId: "F-003", name: "Red Lentils (Masoor)", category: "Grains", quantity: 8, unit: "quintal", price: 10500,
        location: "Birol, Dinajpur", harvestDate: "2026-11-10", status: "Active", image: null,
        description: "Cleaned and sun-dried local masoor dal, sold in 50 kg sacks." },
      { id: 5, farmerId: "F-001", name: "Eggplant (Brinjal)", category: "Vegetables", quantity: 350, unit: "kg", price: 40,
        location: "Bogura Sadar, Bogura", harvestDate: "2026-12-01", status: "Active", image: null,
        description: "Long purple eggplant, freshly picked and sorted. Packed in 20 kg plastic crates." },
      { id: 4, farmerId: "F-001", name: "Tomato", category: "Vegetables", quantity: 800, unit: "kg", price: 45,
        location: "Bogura Sadar, Bogura", harvestDate: "2026-11-28", status: "Active", image: null,
        description: "Firm, bright red tomatoes, grade A. Suitable for retail shelves and restaurants." },
      { id: 3, farmerId: "F-001", name: "Potato (Diamond)", category: "Vegetables", quantity: 25, unit: "quintal", price: 2800,
        location: "Shibganj, Bogura", harvestDate: "2026-11-20", status: "Active", image: null,
        description: "Medium-sized Diamond potatoes, cleaned and packed in 50 kg jute sacks." },
      { id: 2, farmerId: "F-001", name: "Aman Rice", category: "Grains", quantity: 3, unit: "ton", price: 52000,
        location: "Sherpur, Bogura", harvestDate: "2026-11-15", status: "Active", image: null,
        description: "Newly harvested Aman season rice, sun-dried and milled. Low broken-grain percentage." },
      { id: 1, farmerId: "F-001", name: "Green Chilli", category: "Vegetables", quantity: 120, unit: "kg", price: 90,
        location: "Gabtali, Bogura", harvestDate: "2026-11-30", status: "Paused", image: null,
        description: "Hot green chillies, hand-picked. Currently reserved for a regular buyer." }
    ],

    // Newest orders first. Each order links a product, its farmer and a buyer.
    // "product", "unit" and "price" are copied when the order is placed, so the
    // order keeps the agreed terms even if the farmer edits the product later.
    // "stockReserved" is true when the order's quantity was taken from the
    // product's stock (so it can be returned if the farmer rejects it).
    orders: [
      { id: "KC-1024", productId: 4, farmerId: "F-001", buyerId: "B-101", buyer: "Green Basket Grocery",
        product: "Tomato", quantity: 150, unit: "kg", price: 45, date: "2026-12-04",
        location: "Mirpur, Dhaka", status: "Pending", stockReserved: false },
      { id: "KC-1023", productId: 5, farmerId: "F-001", buyerId: "B-102", buyer: "Spice Route Restaurant",
        product: "Eggplant (Brinjal)", quantity: 60, unit: "kg", price: 40, date: "2026-12-03",
        location: "Gulshan, Dhaka", status: "Pending", stockReserved: false },
      { id: "KC-1022", productId: 6, farmerId: "F-002", buyerId: "B-001", buyer: "FreshMart Grocery",
        product: "Guava", quantity: 50, unit: "kg", price: 70, date: "2026-12-02",
        location: "Bogura Sadar, Bogura", status: "Confirmed", stockReserved: false },
      { id: "KC-1021", productId: 3, farmerId: "F-001", buyerId: "B-103", buyer: "Padma Traders (Wholesale)",
        product: "Potato (Diamond)", quantity: 10, unit: "quintal", price: 2800, date: "2026-12-01",
        location: "Shaheb Bazar, Rajshahi", status: "Confirmed", stockReserved: false },
      { id: "KC-1019", productId: 2, farmerId: "F-001", buyerId: "B-001", buyer: "FreshMart Grocery",
        product: "Aman Rice", quantity: 1, unit: "ton", price: 52000, date: "2026-11-28",
        location: "Bogura Sadar, Bogura", status: "In Transit", stockReserved: false },
      { id: "KC-1016", productId: 4, farmerId: "F-001", buyerId: "B-001", buyer: "FreshMart Grocery",
        product: "Tomato", quantity: 80, unit: "kg", price: 44, date: "2026-11-22",
        location: "Bogura Sadar, Bogura", status: "Delivered", stockReserved: false },
      { id: "KC-1012", productId: 3, farmerId: "F-001", buyerId: "B-104", buyer: "Dhaka Fresh Wholesale",
        product: "Potato (Diamond)", quantity: 15, unit: "quintal", price: 2750, date: "2026-11-18",
        location: "Kawran Bazar, Dhaka", status: "Delivered", stockReserved: false }
    ],

    nextProductId: 100,   // id for the next new product
    nextOrderNumber: 1025 // next order becomes "KC-1025"
  };
}


/* ---------- 2. Loading, saving and syncing ---------- */

function loadState() {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (error) {
    // Storage blocked or data unreadable: start from the demo data.
  }
  return createDemoData();
}

// The shared data used by every function on the page.
let state = loadState();

// Sends changes to other open KrishiConnect tabs (if the browser supports it).
let syncChannel = null;
try {
  if ("BroadcastChannel" in window) syncChannel = new BroadcastChannel("krishiconnect-demo");
} catch (error) {
  syncChannel = null;
}

// Save after every change. Returns false if the browser refused
// (for example, if a very large image filled the session storage).
function saveState() {
  let saved = true;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    saved = false;
  }
  if (syncChannel) syncChannel.postMessage({ type: "state", state: state });
  return saved;
}

function resetDemoData() {
  state = createDemoData();
  saveState();
}

// Each dashboard sets window.onSharedDataChange to its redraw function.
function notifySharedDataChange() {
  if (typeof window.onSharedDataChange === "function") window.onSharedDataChange();
}

// Messages from other KrishiConnect tabs:
// - "state":   another tab changed the data, so use its copy and redraw.
// - "request": a newly opened tab asks for the latest data, so send it.
if (syncChannel) {
  syncChannel.addEventListener("message", (event) => {
    const message = event.data;
    if (message.type === "request") {
      syncChannel.postMessage({ type: "state", state: state });
      return;
    }
    if (message.type !== "state") return;

    state = message.state;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      // Not critical: this tab still shows the latest data.
    }
    notifySharedDataChange();
  });
}

// Coming back with the browser's Back button can show an old, cached
// copy of the page. Reload the latest data when that happens.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    state = loadState();
    notifySharedDataChange();
  }
});


/* ---------- 3. Looking things up ---------- */

function findFarmer(id) {
  return state.farmers.find((farmer) => farmer.id === id);
}

function currentFarmer() {
  return findFarmer(CURRENT_FARMER_ID);
}

function findProduct(id) {
  return state.products.find((product) => product.id === id);
}

function findOrder(id) {
  return state.orders.find((order) => order.id === id);
}

function orderTotal(order) {
  return order.quantity * order.price;
}

// Avoids results like 0.30000000000000004 when subtracting decimals.
function roundQuantity(number) {
  return Math.round(number * 100) / 100;
}

// Today's date as "YYYY-MM-DD" in the user's own time zone.
function todayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + month + "-" + day;
}


/* ---------- 4. Shared order actions (used by both dashboards) ---------- */

// Buyer places an order. The quantity must already be validated.
// The ordered quantity is taken out of the product's available stock.
function placeOrder(productId, quantity, deliveryLocation) {
  const product = findProduct(productId);
  product.quantity = roundQuantity(product.quantity - quantity);

  const order = {
    id: "KC-" + state.nextOrderNumber,
    productId: product.id,
    farmerId: product.farmerId,
    buyerId: state.buyer.id,
    buyer: state.buyer.name,
    product: product.name,
    quantity: quantity,
    unit: product.unit,
    price: product.price,
    date: todayISO(),
    location: deliveryLocation,
    status: "Pending",
    stockReserved: true
  };

  state.nextOrderNumber += 1;
  state.orders.unshift(order);
  return order;
}

// Farmer moves an order forward (or rejects it).
// Returns the updated order, or null if that change isn't allowed
// (for example, the order was already updated in another tab).
function updateOrderStatus(orderId, newStatus) {
  const order = findOrder(orderId);
  if (!order) return null;

  const allowed = NEXT_STATUSES[order.status] || [];
  if (!allowed.includes(newStatus)) return null;

  // A rejected order gives its reserved quantity back to the product.
  if (newStatus === "Rejected" && order.stockReserved) {
    const product = findProduct(order.productId);
    if (product) product.quantity = roundQuantity(product.quantity + order.quantity);
    order.stockReserved = false;
  }

  order.status = newStatus;
  return order;
}

// A newly opened page asks other open tabs for their latest data
// (they answer with a "state" message, handled above).
if (syncChannel) syncChannel.postMessage({ type: "request" });
