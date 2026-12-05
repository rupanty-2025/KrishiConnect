/* =========================================================
   KrishiConnect — Round 2 feature previews (js/ai-demo.js)
   ---------------------------------------------------------
   Loaded on index.html and farmer.html, after script.js.

   IMPORTANT: these are SIMULATIONS for the hackathon demo.
   - The Fair-Price Advisor uses a small hard-coded table of
     SAMPLE prices. They are not official DAM (Department of
     Agricultural Marketing) prices and no AI is involved.
   - Voice-to-Listing does not use the microphone or any
     speech recognition. It plays a short "listening"
     animation, then fills the form with a sample Bangla
     listing.

   Sections:
   A1. Sample data
   A2. Fair-Price Advisor (shared logic)
   A3. Landing page preview card
   A4. Advisor inside the Add Produce form
   A5. Voice-to-Listing simulation
   A6. Start-up
   ========================================================= */

"use strict";


/* ---------- A1. Sample data ---------- */

// SAMPLE prices in BDT per kg (made up for this demo, not official DAM data).
// keywords are used to recognise the crop from a typed product name
// (English or Bangla). Order matters: "আমন চাল" must match rice before "আম" (mango).
const SAMPLE_PRICES = [
  { id: "tomato",       en: "Tomato",               bn: "টমেটো",     keywords: ["tomato", "টমেটো"],                    reference: 45,  min: 40, max: 50 },
  { id: "potato",       en: "Potato",               bn: "আলু",       keywords: ["potato", "আলু"],                       reference: 28,  min: 25, max: 32 },
  { id: "aman-rice",    en: "Aman Rice",            bn: "আমন চাল",   keywords: ["rice", "চাল", "ধান"],                  reference: 54,  min: 50, max: 58 },
  { id: "eggplant",     en: "Eggplant (Brinjal)",   bn: "বেগুন",      keywords: ["eggplant", "brinjal", "বেগুন"],         reference: 40,  min: 35, max: 45 },
  { id: "green-chilli", en: "Green Chilli",         bn: "কাঁচা মরিচ", keywords: ["chilli", "chili", "মরিচ"],             reference: 90,  min: 80, max: 100 },
  { id: "cauliflower",  en: "Cauliflower",          bn: "ফুলকপি",    keywords: ["cauliflower", "ফুলকপি"],               reference: 35,  min: 30, max: 40 },
  { id: "guava",        en: "Guava",                bn: "পেয়ারা",    keywords: ["guava", "পেয়ারা"],                    reference: 70,  min: 60, max: 80 },
  { id: "banana",       en: "Banana",               bn: "কলা",       keywords: ["banana", "কলা"],                        reference: 55,  min: 45, max: 60 },
  { id: "red-lentils",  en: "Red Lentils (Masoor)", bn: "মসুর ডাল",  keywords: ["lentil", "masoor", "মসুর", "ডাল"],      reference: 105, min: 95, max: 115 },
  { id: "mango",        en: "Mango",                bn: "আম",        keywords: ["mango", "আম"],                          reference: 120, min: 100, max: 140 }
];

// Sample Bangla listings used by the voice simulation (one per click, in turn).
const VOICE_SAMPLES = [
  {
    sentence: "আমার কাছে ৫০০ কেজি টমেটো আছে। প্রতি কেজি ৪৫ টাকা। বগুড়া সদর থেকে।",
    fields: { name: "টমেটো", category: "Vegetables", quantity: 500, unit: "kg", price: 45,
              location: "বগুড়া সদর, বগুড়া", description: "তাজা লাল টমেটো, গ্রেড এ। ২০ কেজির ক্রেটে প্যাক করা।" }
  },
  {
    sentence: "৩ টন আমন চাল বিক্রি করব। প্রতি টন ৫২,০০০ টাকা। শেরপুর, বগুড়া।",
    fields: { name: "আমন চাল", category: "Grains", quantity: 3, unit: "ton", price: 52000,
              location: "শেরপুর, বগুড়া", description: "নতুন আমন মৌসুমের চাল, রোদে শুকানো ও ভাঙানো।" }
  },
  {
    sentence: "২ কুইন্টাল বেগুন আছে। প্রতি কুইন্টাল ৩,৮০০ টাকা। গাবতলী, বগুড়া।",
    fields: { name: "বেগুন", category: "Vegetables", quantity: 2, unit: "quintal", price: 3800,
              location: "গাবতলী, বগুড়া", description: "লম্বা বেগুন, আজ সকালে তোলা। ১০ কেজির বস্তায় প্যাক করা।" }
  }
];


/* ---------- A2. Fair-Price Advisor (shared logic) ---------- */

function findSampleCrop(id) {
  return SAMPLE_PRICES.find((crop) => crop.id === id) || null;
}

// Recognise a crop from a product name like "Tomato" or "টমেটো".
function matchSampleCrop(productName) {
  const name = productName.toLowerCase();
  if (!name.trim()) return null;
  return SAMPLE_PRICES.find((crop) => crop.keywords.some((keyword) => name.includes(keyword))) || null;
}

function cropLabel(crop) {
  return currentLang === "bn" ? crop.bn : crop.en;
}

// Fills a <select> with "Choose a crop" + every sample crop, keeping the current choice.
function fillCropSelect(select) {
  const chosen = select.value;
  select.innerHTML = `<option value="">${escapeHTML(t("Choose a crop"))}</option>` +
    SAMPLE_PRICES.map((crop) => `<option value="${crop.id}">${escapeHTML(cropLabel(crop))}</option>`).join("");
  select.value = chosen;
}

// Reference price and suggested range for one crop.
function priceFiguresHTML(crop) {
  return `
    <div class="advice-figures">
      <div>
        <span>${t("Reference price")}</span>
        <strong>${formatTaka(crop.reference)}</strong>
        <small>${t("per kg")}</small>
      </div>
      <div>
        <span>${t("Suggested range")}</span>
        <strong>${formatTaka(crop.min)} – ${formatTaka(crop.max)}</strong>
        <small>${t("per kg")}</small>
      </div>
    </div>`;
}

// Compares the farmer's price (per kg) with the range.
// "Far outside" means more than 20% below the minimum or above the maximum.
function priceHint(crop, pricePerKg) {
  if (!pricePerKg || pricePerKg <= 0) {
    return { type: "none", text: t("Enter a price to compare it with the suggested range.") };
  }
  const price = formatTaka(roundQuantity(pricePerKg));
  if (pricePerKg >= crop.min && pricePerKg <= crop.max) {
    return { type: "good", text: t("✓ Your price ({price} per kg) is within the suggested range.", { price: price }) };
  }
  if (pricePerKg < crop.min * 0.8) {
    return { type: "low", text: t("Your price ({price} per kg) is well below the suggested range. You may be able to ask for more.", { price: price }) };
  }
  if (pricePerKg > crop.max * 1.2) {
    return { type: "high", text: t("Your price ({price} per kg) is well above the suggested range. Buyers may find it hard to accept.", { price: price }) };
  }
  return { type: "near", text: t("Your price ({price} per kg) is a little outside the suggested range.", { price: price }) };
}


/* ---------- A3. Landing page preview card ---------- */

function renderPricePreview() {
  const select = byId("preview-crop");
  fillCropSelect(select);
  const crop = findSampleCrop(select.value);
  byId("preview-advice").innerHTML = crop
    ? priceFiguresHTML(crop)
    : `<p class="advice-empty">${t("Pick a crop or type a product name to see sample price advice.")}</p>`;
}

function initPricePreview() {
  const select = byId("preview-crop");
  fillCropSelect(select);
  select.value = "tomato";
  select.addEventListener("change", renderPricePreview);
  document.addEventListener("languagechange", renderPricePreview);
  renderPricePreview();
}


/* ---------- A4. Advisor inside the Add Produce form ---------- */

// The farmer's price converted to "per kg" (the form may use quintal or ton).
function formPricePerKg() {
  const price = Number(byId("product-price").value);
  const unit = byId("product-unit").value;
  if (!Number.isFinite(price) || price <= 0 || !UNIT_IN_KG[unit]) return 0;
  return price / UNIT_IN_KG[unit];
}

// Redraws the advisor. When matchName is true, the crop is chosen
// automatically from the product name (if it is recognised).
function refreshPriceAdvisor(matchName) {
  const select = byId("advisor-crop");
  if (!select) return;

  if (matchName) {
    const match = matchSampleCrop(byId("product-name").value);
    if (match) select.value = match.id;
  }

  const crop = findSampleCrop(select.value);
  byId("advisor-apply").disabled = !crop;

  if (!crop) {
    byId("advisor-result").innerHTML = `<p class="advice-empty">${t("Pick a crop or type a product name to see sample price advice.")}</p>`;
    return;
  }

  const hint = priceHint(crop, formPricePerKg());
  byId("advisor-result").innerHTML = priceFiguresHTML(crop) +
    `<p class="advice-hint advice-${hint.type}">${escapeHTML(hint.text)}</p>`;
}

// Called by farmer.js when the form is cleared.
function resetPriceAdvisor() {
  const select = byId("advisor-crop");
  if (!select) return;
  select.value = "";
  refreshPriceAdvisor(false);
}

function initPriceAdvisor() {
  const select = byId("advisor-crop");
  fillCropSelect(select);

  select.addEventListener("change", () => refreshPriceAdvisor(false));
  byId("product-name").addEventListener("input", () => refreshPriceAdvisor(true));
  byId("product-price").addEventListener("input", () => refreshPriceAdvisor(false));
  byId("product-unit").addEventListener("change", () => refreshPriceAdvisor(false));

  // "Use reference price": fills the price field, converted to the chosen unit.
  byId("advisor-apply").addEventListener("click", () => {
    const crop = findSampleCrop(select.value);
    if (!crop) return;
    const unit = byId("product-unit").value;
    const priceInput = byId("product-price");
    priceInput.value = crop.reference * (UNIT_IN_KG[unit] || 1);
    priceInput.dispatchEvent(new Event("input", { bubbles: true }));
  });

  document.addEventListener("languagechange", () => {
    fillCropSelect(select);
    refreshPriceAdvisor(false);
  });

  refreshPriceAdvisor(false);
}


/* ---------- A5. Voice-to-Listing simulation ---------- */

let voiceSampleIndex = 0;
let isListening = false;

function renderMicButton() {
  byId("mic-label").textContent = isListening ? t("Listening…") : t("Speak in Bangla");
}

// Puts a value into a form field and tells the page it changed
// (so error messages clear and the price advisor updates).
function fillField(id, value) {
  const field = byId(id);
  field.value = value;
  field.dispatchEvent(new Event("input", { bubbles: true }));
  field.dispatchEvent(new Event("change", { bubbles: true }));
}

function startVoiceDemo() {
  if (isListening) return;
  isListening = true;

  const micButton = byId("mic-btn");
  micButton.disabled = true;
  micButton.classList.add("is-listening");
  byId("listening").hidden = false;
  renderMicButton();

  // Pretend to listen for about two seconds, then "transcribe".
  setTimeout(() => {
    const sample = VOICE_SAMPLES[voiceSampleIndex % VOICE_SAMPLES.length];
    voiceSampleIndex += 1;

    byId("transcript-text").textContent = "“" + sample.sentence + "”";
    byId("transcript").hidden = false;

    const fields = sample.fields;
    fillField("product-name", fields.name);
    fillField("product-category", fields.category);
    fillField("product-unit", fields.unit);
    fillField("product-quantity", fields.quantity);
    fillField("product-price", fields.price);
    fillField("product-location", fields.location);
    fillField("product-harvest", todayISO());
    fillField("product-description", fields.description);
    refreshPriceAdvisor(true);

    isListening = false;
    micButton.disabled = false;
    micButton.classList.remove("is-listening");
    byId("listening").hidden = true;
    renderMicButton();
    showToast(t("Form filled from the sample Bangla listing. Check the details before adding."), "success");
  }, 2000);
}

// Called by farmer.js when the form is cleared.
function resetVoiceDemo() {
  const transcript = byId("transcript");
  if (transcript) transcript.hidden = true;
}

function initVoiceDemo() {
  byId("mic-btn").addEventListener("click", startVoiceDemo);
  document.addEventListener("languagechange", renderMicButton);
  renderMicButton();
}


/* ---------- A6. Start-up ---------- */

if (byId("preview-crop")) initPricePreview();
if (byId("advisor-crop")) initPriceAdvisor();
if (byId("mic-btn")) initVoiceDemo();
