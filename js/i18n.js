/* =========================================================
   KrishiConnect — English / Bangla switch (js/i18n.js)
   ---------------------------------------------------------
   Loaded on every page, BEFORE script.js.

   How it works:
   1. The English text is written normally in the HTML.
      Elements that should be translated have a data-i18n
      attribute (data-i18n-placeholder for placeholders,
      data-i18n-aria for aria-labels).
   2. The BN dictionary below maps each English text to Bangla.
   3. Text made by JavaScript uses t("English text"), which
      returns the Bangla version when Bangla is selected.
   4. The chosen language is kept in sessionStorage, so it stays
      the same when moving between pages in this browser tab.

   Product names and other demo data are not translated.
   ========================================================= */

"use strict";

const LANG_KEY = "krishiconnect-lang";

// English text → Bangla text. {name}-style parts are filled in by t().
const BN = {
  /* ---------- Navigation and common ---------- */
  "Home": "হোম",
  "Marketplace": "মার্কেটপ্লেস",
  "For Farmers": "কৃষকদের জন্য",
  "About": "আমাদের সম্পর্কে",
  "Get Started": "শুরু করুন",
  "Language": "ভাষা",
  "Toggle menu": "মেনু খুলুন বা বন্ধ করুন",
  "Open menu": "মেনু খুলুন",
  "Close menu": "মেনু বন্ধ করুন",
  "Fresh from Bangladeshi Farms": "তাজা ফসল, সরাসরি বাংলাদেশের খামার থেকে",
  "A farmer scattering fertiliser by hand in a green rice field in Bangladesh": "বাংলাদেশের সবুজ ধানক্ষেতে একজন কৃষক হাতে সার ছিটাচ্ছেন",
  "Photo:": "ছবি:",
  "Dashboard menu": "ড্যাশবোর্ড মেনু",
  "Farmer dashboard": "কৃষক ড্যাশবোর্ড",
  "Buyer dashboard": "ক্রেতা ড্যাশবোর্ড",
  "Footer navigation": "ফুটারের লিংক",
  "Close": "বন্ধ করুন",
  "Cancel": "বাতিল",
  "Confirm": "নিশ্চিত করুন",
  "Skip to main content": "মূল বিষয়বস্তুতে যান",

  /* ---------- Landing: hero and roles ---------- */
  "Bangladesh's farm-to-business marketplace": "বাংলাদেশের খামার থেকে ব্যবসায় সরাসরি মার্কেটপ্লেস",
  "Connecting Farmers Directly to": "কৃষকদের জন্য সরাসরি",
  "Better Opportunities": "আরও ভালো সুযোগ",
  "KrishiConnect helps farmers across Bangladesh showcase their produce, connect with grocery shops, wholesalers, restaurants and supermarkets, and manage every order transparently, from listing to delivery.":
    "KrishiConnect সারা বাংলাদেশের কৃষকদের তাদের ফসল তুলে ধরতে, মুদি দোকান, পাইকার, রেস্তোরাঁ ও সুপারমার্কেটের সাথে যুক্ত হতে এবং তালিকাভুক্তি থেকে ডেলিভারি পর্যন্ত প্রতিটি অর্ডার স্বচ্ছভাবে পরিচালনা করতে সাহায্য করে।",
  "Continue as Farmer": "কৃষক হিসেবে চালিয়ে যান",
  "Explore as Buyer": "ক্রেতা হিসেবে দেখুন",
  "Direct farmer-to-buyer trade": "কৃষক থেকে ক্রেতার সরাসরি বাণিজ্য",
  "Transparent pricing in BDT": "টাকায় স্বচ্ছ মূল্য",
  "Simple order tracking": "সহজ অর্ডার ট্র্যাকিং",
  "Verified Farmers": "যাচাইকৃত কৃষক",
  "Quality-checked listings": "মান-যাচাই করা তালিকা",
  "Get started": "শুরু করুন",
  "Choose How You Use KrishiConnect": "কীভাবে KrishiConnect ব্যবহার করবেন, বেছে নিন",
  "Farmers and buyers get different interfaces, each designed around their own work.":
    "কৃষক ও ক্রেতারা আলাদা ইন্টারফেস পান, প্রতিটি তাদের নিজস্ব কাজের জন্য তৈরি।",
  "I'm a Farmer": "আমি একজন কৃষক",
  "Manage your farm business from one simple dashboard.": "একটি সহজ ড্যাশবোর্ড থেকে আপনার খামারের ব্যবসা পরিচালনা করুন।",
  "List produce with your own price": "নিজের দামে ফসল তালিকাভুক্ত করুন",
  "Review and accept buyer orders": "ক্রেতার অর্ডার দেখুন ও গ্রহণ করুন",
  "Update and track order progress": "অর্ডারের অগ্রগতি আপডেট ও ট্র্যাক করুন",
  "I'm a Buyer": "আমি একজন ক্রেতা",
  "Grocery shops, wholesalers, restaurants and supermarkets.": "মুদি দোকান, পাইকার, রেস্তোরাঁ ও সুপারমার্কেট।",
  "Browse produce directly from farms": "সরাসরি খামার থেকে ফসল দেখুন",
  "Place bulk orders at agreed prices": "সম্মত দামে বড় অর্ডার দিন",
  "Follow each order to delivery": "প্রতিটি অর্ডার ডেলিভারি পর্যন্ত অনুসরণ করুন",

  /* ---------- Landing: how it works, benefits ---------- */
  "Simple process": "সহজ প্রক্রিয়া",
  "How KrishiConnect Works": "KrishiConnect যেভাবে কাজ করে",
  "Three easy steps take produce from the farm gate to your business.": "তিনটি সহজ ধাপে ফসল খামার থেকে পৌঁছে যায় আপনার ব্যবসায়।",
  "Farmers List Produce": "কৃষক ফসল তালিকাভুক্ত করেন",
  "Farmers add their crops with quantity, quality grade, harvest date and asking price.":
    "কৃষকেরা পরিমাণ, মানের গ্রেড, ফসল তোলার তারিখ ও চাওয়া দামসহ তাদের ফসল যোগ করেন।",
  "Buyers Browse & Order": "ক্রেতা দেখেন ও অর্ডার দেন",
  "Businesses search by crop, district or price, then place orders or send bulk requests.":
    "ব্যবসায়ীরা ফসল, জেলা বা দাম দিয়ে খুঁজে অর্ডার দেন বা বড় চাহিদা পাঠান।",
  "Deliver & Get Paid": "ডেলিভারি ও মূল্য পরিশোধ",
  "Produce is dispatched to the buyer and the farmer receives payment directly.":
    "ফসল ক্রেতার কাছে পাঠানো হয় এবং কৃষক সরাসরি মূল্য পান।",
  "Why KrishiConnect": "কেন KrishiConnect",
  "Built for Both Sides of the Market": "বাজারের দুই পক্ষের জন্যই তৈরি",
  "A fairer, faster and more transparent way to trade agricultural produce.": "কৃষিপণ্য কেনাবেচার আরও ন্যায্য, দ্রুত ও স্বচ্ছ উপায়।",
  "For Buyers": "ক্রেতাদের জন্য",
  "Fairer prices": "ন্যায্য দাম",
  "— sell directly and keep more of what you earn.": "— সরাসরি বিক্রি করুন, আয়ের বেশি অংশ নিজের কাছে রাখুন।",
  "Wider reach": "বিস্তৃত নাগাল",
  "— connect with buyers beyond your local haat.": "— স্থানীয় হাটের বাইরের ক্রেতাদের সাথে যুক্ত হন।",
  "Price visibility": "দামের স্বচ্ছতা",
  "— see market rates before you sell.": "— বিক্রির আগে বাজারদর দেখুন।",
  "Reliable demand": "নির্ভরযোগ্য চাহিদা",
  "— receive bulk and repeat orders.": "— বড় ও নিয়মিত অর্ডার পান।",
  "Fresher produce": "আরও তাজা ফসল",
  "— fewer hands means less time in transit.": "— কম হাত ঘুরলে পরিবহনে সময় কম লাগে।",
  "Known sources": "জানা উৎস",
  "— see who grew your produce and where.": "— কে, কোথায় ফসলটি ফলিয়েছেন তা দেখুন।",
  "Lower costs": "কম খরচ",
  "— cut out layers of commission.": "— কমিশনের স্তরগুলো বাদ দিন।",
  "Bulk sourcing": "একসাথে বেশি সংগ্রহ",
  "— order large volumes from multiple farms.": "— একাধিক খামার থেকে বেশি পরিমাণে অর্ডার করুন।",
  "Start Sourcing": "কেনা শুরু করুন",

  /* ---------- Landing: featured, about, footer ---------- */
  "Marketplace preview": "মার্কেটপ্লেসের ঝলক",
  "Featured Produce": "বাছাই করা ফসল",
  "A preview of what buyers will find on KrishiConnect.": "KrishiConnect-এ ক্রেতারা কী পাবেন, তার একটি ঝলক।",
  "Demo data:": "ডেমো ডেটা:",
  "the products, farmers, prices and locations below are sample listings for prototype purposes only.":
    "নিচের পণ্য, কৃষক, দাম ও স্থান শুধু প্রোটোটাইপের জন্য নমুনা তালিকা।",
  "Sample": "নমুনা",
  "View Full Marketplace": "পুরো মার্কেটপ্লেস দেখুন",
  "About KrishiConnect": "KrishiConnect সম্পর্কে",
  "We believe the people who grow Bangladesh's food deserve a fair share of its value. KrishiConnect is building a direct, transparent marketplace between farmers and businesses.":
    "আমরা বিশ্বাস করি, যারা বাংলাদেশের খাদ্য উৎপাদন করেন, সেই খাদ্যের মূল্যের ন্যায্য অংশ তাদের পাওয়া উচিত। KrishiConnect কৃষক ও ব্যবসায়ীদের মধ্যে একটি সরাসরি, স্বচ্ছ মার্কেটপ্লেস তৈরি করছে।",
  "Connecting Bangladeshi farmers directly with the businesses that buy their produce.":
    "বাংলাদেশের কৃষকদের সরাসরি যুক্ত করছি সেই ব্যবসাগুলোর সাথে, যারা তাদের ফসল কেনে।",
  "Explore": "ঘুরে দেখুন",
  "Choose Your Role": "আপনার ভূমিকা বেছে নিন",
  "Farmer Dashboard": "কৃষক ড্যাশবোর্ড",
  "Buyer Dashboard": "ক্রেতা ড্যাশবোর্ড",
  "How It Works": "যেভাবে কাজ করে",
  "Team": "টিম",
  "Department of Computer Science and Engineering": "কম্পিউটার বিজ্ঞান ও প্রকৌশল বিভাগ",
  "University of Dhaka": "ঢাকা বিশ্ববিদ্যালয়",
  "© 2026 KrishiConnect. Prototype for demonstration purposes.": "© 2026 KrishiConnect। প্রদর্শনের উদ্দেশ্যে তৈরি প্রোটোটাইপ।",

  /* ---------- AI demonstration panels ---------- */
  "Coming next": "শিগগিরই আসছে",
  "Smart Tools for Farmers": "কৃষকদের জন্য স্মার্ট টুল",
  "Previews of two tools we plan to build in Round 2. Both run on sample data in this prototype.":
    "দ্বিতীয় রাউন্ডে আমরা যে দুটি টুল তৈরির পরিকল্পনা করছি, তার ঝলক। এই প্রোটোটাইপে দুটিই নমুনা ডেটায় চলে।",
  "Planned Round 2 Feature": "দ্বিতীয় রাউন্ডের পরিকল্পিত ফিচার",
  "DAM Fair-Price Advisor": "DAM ন্যায্য-দাম পরামর্শদাতা",
  "Suggests a fair price range for a crop, based on reference market prices.":
    "রেফারেন্স বাজারদরের ভিত্তিতে ফসলের ন্যায্য দামের পরিসর সুপারিশ করে।",
  "Choose a crop": "ফসল বেছে নিন",
  "Crop": "ফসল",
  "Reference price": "রেফারেন্স দাম",
  "Suggested range": "প্রস্তাবিত পরিসর",
  "per kg": "প্রতি কেজি",
  "Use reference price": "রেফারেন্স দাম ব্যবহার করুন",
  "Pick a crop or type a product name to see sample price advice.":
    "নমুনা দামের পরামর্শ দেখতে একটি ফসল বেছে নিন বা পণ্যের নাম লিখুন।",
  "Demo with sample data. These are sample prices, not official DAM (Department of Agricultural Marketing) prices.":
    "নমুনা ডেটাসহ ডেমো। এগুলো নমুনা দাম, কৃষি বিপণন অধিদপ্তরের (DAM) সরকারি দাম নয়।",
  "Enter a price to compare it with the suggested range.": "প্রস্তাবিত পরিসরের সাথে তুলনা করতে দাম লিখুন।",
  "✓ Your price ({price} per kg) is within the suggested range.": "✓ আপনার দাম (প্রতি কেজি {price}) প্রস্তাবিত পরিসরের মধ্যে আছে।",
  "Your price ({price} per kg) is a little outside the suggested range.": "আপনার দাম (প্রতি কেজি {price}) প্রস্তাবিত পরিসরের একটু বাইরে।",
  "Your price ({price} per kg) is well below the suggested range. You may be able to ask for more.":
    "আপনার দাম (প্রতি কেজি {price}) প্রস্তাবিত পরিসরের অনেক নিচে। আপনি হয়তো আরও বেশি দাম চাইতে পারেন।",
  "Your price ({price} per kg) is well above the suggested range. Buyers may find it hard to accept.":
    "আপনার দাম (প্রতি কেজি {price}) প্রস্তাবিত পরিসরের অনেক ওপরে। ক্রেতাদের কাছে এটি বেশি মনে হতে পারে।",
  "Bangla Voice-to-Listing": "বাংলা ভয়েস-টু-লিস্টিং",
  "Farmers speak a listing in Bangla and the form fills itself in.": "কৃষক বাংলায় বললেই ফর্ম নিজে থেকে পূরণ হয়ে যায়।",
  "Fills the form automatically:": "ফর্ম নিজে থেকে পূরণ হয়:",
  "Try it in the Farmer Dashboard": "কৃষক ড্যাশবোর্ডে চেষ্টা করুন",
  "Simulated demo: no real microphone or speech recognition is used.":
    "সিমুলেটেড ডেমো: কোনো আসল মাইক্রোফোন বা ভয়েস শনাক্তকরণ ব্যবহার করা হয় না।",
  "Speak in Bangla": "বাংলায় বলুন",
  "Speak your listing in Bangla and the form fills itself in.": "বাংলায় আপনার পণ্যের বিবরণ বলুন, ফর্মটি নিজে থেকেই পূরণ হয়ে যাবে।",
  "Compare with crop": "যে ফসলের সাথে তুলনা করবেন",
  "Listening…": "শুনছি…",
  "Fill the form by speaking a listing in Bangla.": "বাংলায় বলে ফর্ম পূরণ করুন।",
  "Transcribed (sample):": "লিখিত রূপ (নমুনা):",
  "Form filled from the sample Bangla listing. Check the details before adding.":
    "নমুনা বাংলা বর্ণনা থেকে ফর্ম পূরণ হয়েছে। যোগ করার আগে তথ্যগুলো যাচাই করুন।",

  /* ---------- Dashboards: shell ---------- */
  "Dashboard": "ড্যাশবোর্ড",
  "Add Produce": "ফসল যোগ করুন",
  "My Products": "আমার পণ্য",
  "Orders": "অর্ডার",
  "Order Tracking": "অর্ডার ট্র্যাকিং",
  "My Orders": "আমার অর্ডার",
  "Switch to Buyer view": "ক্রেতার ভিউতে যান",
  "Switch to Farmer view": "কৃষকের ভিউতে যান",
  "Reset demo data": "ডেমো ডেটা রিসেট করুন",
  "Back to Home": "হোমে ফিরে যান",
  "Demo mode": "ডেমো মোড",
  "Prototype:": "প্রোটোটাইপ:",
  "all farmers, buyers, products and orders are fictional demo data. Changes are shared with the Buyer view in this browser tab and are cleared when you close the tab.":
    "সব কৃষক, ক্রেতা, পণ্য ও অর্ডার কাল্পনিক ডেমো ডেটা। পরিবর্তনগুলো এই ব্রাউজার ট্যাবে ক্রেতার ভিউয়ের সাথে শেয়ার হয় এবং ট্যাব বন্ধ করলে মুছে যায়।",
  "all farmers, buyers, products and orders are fictional demo data. Orders are demonstrations only: no payment is taken and no real delivery is arranged. Changes are shared with the Farmer view in this browser tab and are cleared when you close the tab.":
    "সব কৃষক, ক্রেতা, পণ্য ও অর্ডার কাল্পনিক ডেমো ডেটা। অর্ডারগুলো শুধু প্রদর্শনের জন্য: কোনো টাকা নেওয়া হয় না এবং আসল ডেলিভারির ব্যবস্থা করা হয় না। পরিবর্তনগুলো এই ব্রাউজার ট্যাবে কৃষকের ভিউয়ের সাথে শেয়ার হয় এবং ট্যাব বন্ধ করলে মুছে যায়।",
  "Reset demo data?": "ডেমো ডেটা রিসেট করবেন?",
  "All products and orders on both the farmer and buyer dashboards will go back to the original demo data.":
    "কৃষক ও ক্রেতা দুই ড্যাশবোর্ডের সব পণ্য ও অর্ডার মূল ডেমো ডেটায় ফিরে যাবে।",
  "Reset Demo Data": "ডেমো ডেটা রিসেট করুন",
  "Demo data reset.": "ডেমো ডেটা রিসেট হয়েছে।",
  "This change could not be kept for the session (browser storage is full). Try a smaller image.":
    "এই পরিবর্তনটি সেশনে রাখা যায়নি (ব্রাউজারের স্টোরেজ পূর্ণ)। ছোট ছবি ব্যবহার করুন।",

  /* ---------- Shared data words ---------- */
  "kg": "কেজি",
  "quintal": "কুইন্টাল",
  "ton": "টন",
  "Vegetables": "সবজি",
  "Fruits": "ফল",
  "Grains": "শস্য",
  "Other Agricultural Products": "অন্যান্য কৃষিপণ্য",
  "All categories": "সব ধরন",
  "All": "সব",
  "Active": "সক্রিয়",
  "Paused": "বিরতিতে",
  "Pending": "অপেক্ষমাণ",
  "Confirmed": "নিশ্চিত",
  "In Transit": "পথে আছে",
  "Delivered": "পৌঁছেছে",
  "Rejected": "বাতিল",
  "Unknown": "অজানা",
  "Unknown farmer": "অজানা কৃষক",
  "the farmer": "কৃষক",

  /* ---------- Farmer dashboard: overview ---------- */
  "Welcome back,": "আবার স্বাগতম,",
  "Here is an overview of your farm business.": "আপনার খামারের ব্যবসার একটি সারসংক্ষেপ।",
  "Demo profile": "ডেমো প্রোফাইল",
  "Farm": "খামার",
  "Location": "অবস্থান",
  "Role": "ভূমিকা",
  "Farmer": "কৃষক",
  "Buyer": "ক্রেতা",
  "Edit Profile": "প্রোফাইল সম্পাদনা",
  "Add New Produce": "নতুন ফসল যোগ করুন",
  "List a new crop for buyers": "ক্রেতাদের জন্য নতুন ফসল তালিকাভুক্ত করুন",
  "View Orders": "অর্ডার দেখুন",
  "Track Orders": "অর্ডার ট্র্যাক করুন",
  "Total Listed Products": "মোট তালিকাভুক্ত পণ্য",
  "Active Orders": "চলমান অর্ডার",
  "Completed Orders": "সম্পন্ন অর্ডার",
  "Total Available Produce": "মোট প্রাপ্য ফসল",
  "Delivered to buyers": "ক্রেতাদের কাছে পৌঁছেছে",
  "In active listings": "সক্রিয় তালিকায়",
  "Recently Added Products": "সম্প্রতি যোগ করা পণ্য",
  "View all": "সব দেখুন",
  "Recent Orders": "সাম্প্রতিক অর্ডার",
  "{active} active · {paused} paused": "{active}টি সক্রিয় · {paused}টি বিরতিতে",
  "{n} waiting for your response": "{n}টি আপনার উত্তরের অপেক্ষায়",
  "1 new order to review": "1টি নতুন অর্ডার দেখার বাকি",
  "{n} new orders to review": "{n}টি নতুন অর্ডার দেখার বাকি",
  "No new orders to review": "দেখার মতো নতুন অর্ডার নেই",
  "No products yet.": "এখনও কোনো পণ্য নেই।",
  "Add your first product": "আপনার প্রথম পণ্য যোগ করুন",
  "No orders yet.": "এখনও কোনো অর্ডার নেই।",
  "Track": "ট্র্যাক",
  "Orders waiting for your response": "আপনার উত্তরের অপেক্ষায় থাকা অর্ডার",

  /* ---------- Farmer dashboard: Add Produce ---------- */
  "Edit Product": "পণ্য সম্পাদনা",
  "List a new product so buyers can find it. Fields marked * are required.":
    "নতুন পণ্য তালিকাভুক্ত করুন, যাতে ক্রেতারা খুঁজে পান। * চিহ্নিত ঘরগুলো পূরণ করা আবশ্যক।",
  "Update the details of “{name}”, then save your changes.": "“{name}”-এর তথ্য হালনাগাদ করে পরিবর্তন সংরক্ষণ করুন।",
  "Product Name": "পণ্যের নাম",
  "Product Category": "পণ্যের ধরন",
  "Available Quantity": "প্রাপ্য পরিমাণ",
  "Quantity Unit": "পরিমাপের একক",
  "Price per Unit (BDT)": "প্রতি এককের দাম (টাকা)",
  "Harvest Date": "ফসল তোলার তারিখ",
  "Listing Status": "তালিকার অবস্থা",
  "Product Description": "পণ্যের বিবরণ",
  "Product Image (optional)": "পণ্যের ছবি (ঐচ্ছিক)",
  "Choose a category": "ধরন বেছে নিন",
  "1 quintal = 100 kg · 1 ton = 1,000 kg": "1 কুইন্টাল = 100 কেজি · 1 টন = 1,000 কেজি",
  "Active: visible to buyers": "সক্রিয়: ক্রেতারা দেখতে পাবেন",
  "Paused: hidden from buyers": "বিরতি: ক্রেতাদের কাছে লুকানো",
  "Pause a listing when stock is reserved.": "মজুত সংরক্ষিত থাকলে তালিকা বিরতিতে রাখুন।",
  "e.g. Tomato": "যেমন: টমেটো",
  "e.g. 500": "যেমন: 500",
  "e.g. 45": "যেমন: 45",
  "e.g. Sherpur, Bogura": "যেমন: শেরপুর, বগুড়া",
  "Variety, quality grade, packaging, storage…": "জাত, মানের গ্রেড, প্যাকেজিং, সংরক্ষণ…",
  "The image stays in your browser (nothing is uploaded) and is shown to buyers in this demo. Max 5 MB.":
    "ছবিটি আপনার ব্রাউজারেই থাকে (কিছু আপলোড হয় না) এবং এই ডেমোতে ক্রেতাদের দেখানো হয়। সর্বোচ্চ 5 MB।",
  "Preview of the selected product image": "বেছে নেওয়া পণ্যের ছবির প্রিভিউ",
  "Remove image": "ছবি সরান",
  "Add Product": "পণ্য যোগ করুন",
  "Save Changes": "পরিবর্তন সংরক্ষণ করুন",
  "Reset Form": "ফর্ম রিসেট",
  "Please enter a product name (at least 2 characters).": "পণ্যের নাম লিখুন (কমপক্ষে 2 অক্ষর)।",
  "Please choose a category.": "একটি ধরন বেছে নিন।",
  "Please enter a valid number.": "সঠিক একটি সংখ্যা লিখুন।",
  "Please enter the available quantity.": "প্রাপ্য পরিমাণ লিখুন।",
  "Available quantity must be a number greater than 0.": "প্রাপ্য পরিমাণ 0-এর চেয়ে বড় সংখ্যা হতে হবে।",
  "Please choose a unit.": "একটি একক বেছে নিন।",
  "Please enter the price per unit.": "প্রতি এককের দাম লিখুন।",
  "Price per unit must be a number greater than 0.": "প্রতি এককের দাম 0-এর চেয়ে বড় সংখ্যা হতে হবে।",
  "Please enter where the produce is located.": "ফসলটি কোথায় আছে তা লিখুন।",
  "Please choose the harvest date.": "ফসল তোলার তারিখ বেছে নিন।",
  "Please add a short description (at least 10 characters).": "একটি ছোট বিবরণ লিখুন (কমপক্ষে 10 অক্ষর)।",
  "Please fix 1 highlighted field before saving.": "সংরক্ষণের আগে চিহ্নিত 1টি ঘর ঠিক করুন।",
  "Please fix {n} highlighted fields before saving.": "সংরক্ষণের আগে চিহ্নিত {n}টি ঘর ঠিক করুন।",
  "Please choose an image file (JPG, PNG or WebP).": "একটি ছবির ফাইল বেছে নিন (JPG, PNG বা WebP)।",
  "This image is larger than 5 MB. Please choose a smaller one.": "ছবিটি 5 MB-এর বেশি। ছোট একটি ছবি বেছে নিন।",
  "This image could not be read. Please try another one.": "ছবিটি পড়া যায়নি। অন্য একটি চেষ্টা করুন।",
  "✓ “{name}” was added to your products and is now visible in the buyer Marketplace.":
    "✓ “{name}” আপনার পণ্যে যোগ হয়েছে এবং এখন ক্রেতাদের মার্কেটপ্লেসে দেখা যাচ্ছে।",
  "✓ “{name}” was added to your products.": "✓ “{name}” আপনার পণ্যে যোগ হয়েছে।",
  "View My Products": "আমার পণ্য দেখুন",
  "New product added: {name}": "নতুন পণ্য যোগ হয়েছে: {name}",
  "“{name}” was updated.": "“{name}” হালনাগাদ হয়েছে।",
  "This product no longer exists.": "এই পণ্যটি আর নেই।",
  "Form reset to the saved product details.": "ফর্মটি সংরক্ষিত তথ্যে ফিরিয়ে আনা হয়েছে।",
  "Form cleared.": "ফর্ম খালি করা হয়েছে।",

  /* ---------- Farmer dashboard: My Products ---------- */
  "All produce you have listed on KrishiConnect.": "KrishiConnect-এ আপনার তালিকাভুক্ত সব ফসল।",
  "+ Add Produce": "+ ফসল যোগ করুন",
  "Search products": "পণ্য খুঁজুন",
  "Search by name or location…": "নাম বা অবস্থান দিয়ে খুঁজুন…",
  "Filter by category": "ধরন অনুযায়ী বাছাই করুন",
  "Showing {shown} of {total} products": "{total}টির মধ্যে {shown}টি পণ্য দেখানো হচ্ছে",
  "Available": "প্রাপ্য",
  "Harvested": "তোলা হয়েছে",
  "View": "দেখুন",
  "Edit": "সম্পাদনা",
  "Remove": "সরান",
  "No products listed yet": "এখনও কোনো পণ্য তালিকাভুক্ত হয়নি",
  "Add your first product so buyers can find it.": "আপনার প্রথম পণ্য যোগ করুন, যাতে ক্রেতারা খুঁজে পান।",
  "No matching products": "মিলে যাওয়া কোনো পণ্য নেই",
  "Try a different search word or category.": "অন্য শব্দ বা ধরন দিয়ে চেষ্টা করুন।",
  "Clear filters": "ফিল্টার মুছুন",
  "Product Details": "পণ্যের বিস্তারিত",
  "Available quantity": "প্রাপ্য পরিমাণ",
  "Price per unit": "প্রতি এককের দাম",
  "Estimated stock value": "আনুমানিক মজুত মূল্য",
  "Harvest date": "ফসল তোলার তারিখ",
  "Remove this product?": "এই পণ্যটি সরাবেন?",
  "“{name}” will be removed from My Products and buyers will no longer see it in the Marketplace.":
    "“{name}” আমার পণ্য থেকে সরানো হবে এবং ক্রেতারা মার্কেটপ্লেসে আর দেখতে পাবেন না।",
  "Remove Product": "পণ্য সরান",
  "“{name}” was removed.": "“{name}” সরানো হয়েছে।",

  /* ---------- Farmer dashboard: Orders and tracking ---------- */
  "Incoming Orders": "আগত অর্ডার",
  "Incoming orders from buyers. Accept, reject and update each order as it moves forward.":
    "ক্রেতাদের কাছ থেকে আসা অর্ডার। প্রতিটি অর্ডার গ্রহণ, বাতিল ও ধাপে ধাপে আপডেট করুন।",
  "Sample orders": "নমুনা অর্ডার",
  "Search orders": "অর্ডার খুঁজুন",
  "Search by order ID, buyer or product…": "অর্ডার আইডি, ক্রেতা বা পণ্য দিয়ে খুঁজুন…",
  "Filter orders by status": "অবস্থা অনুযায়ী অর্ডার বাছাই করুন",
  "Showing {shown} of {total} orders": "{total}টির মধ্যে {shown}টি অর্ডার দেখানো হচ্ছে",
  "Product": "পণ্য",
  "Quantity": "পরিমাণ",
  "Agreed price": "সম্মত দাম",
  "Total value": "মোট মূল্য",
  "Order date": "অর্ডারের তারিখ",
  "Deliver to": "ডেলিভারির ঠিকানা",
  "✓ Accept": "✓ গ্রহণ",
  "✕ Reject": "✕ বাতিল",
  "Mark as In Transit": "পথে আছে চিহ্নিত করুন",
  "Mark as Delivered": "পৌঁছেছে চিহ্নিত করুন",
  "✓ Completed": "✓ সম্পন্ন",
  "✕ Order rejected": "✕ অর্ডার বাতিল হয়েছে",
  "🚚 Track order": "🚚 অর্ডার ট্র্যাক করুন",
  "No orders found": "কোনো অর্ডার পাওয়া যায়নি",
  "No orders match this status or search.": "এই অবস্থা বা খোঁজের সাথে কোনো অর্ডার মেলেনি।",
  "Show all orders": "সব অর্ডার দেখুন",
  "Order {id} accepted and marked as Confirmed.": "অর্ডার {id} গ্রহণ করে নিশ্চিত করা হয়েছে।",
  "Order {id} was rejected.": "অর্ডার {id} বাতিল করা হয়েছে।",
  "Order {id} marked as In Transit.": "অর্ডার {id} পথে আছে হিসেবে চিহ্নিত।",
  "Order {id} marked as Delivered. Order complete!": "অর্ডার {id} পৌঁছেছে হিসেবে চিহ্নিত। অর্ডার সম্পন্ন!",
  "This order has already been updated. Showing the latest status.": "এই অর্ডারটি আগেই আপডেট হয়েছে। সর্বশেষ অবস্থা দেখানো হচ্ছে।",
  "Reject this order?": "এই অর্ডারটি বাতিল করবেন?",
  "Order {id} from {buyer} ({quantity} of {product}) will be marked as rejected.":
    "{buyer}-এর অর্ডার {id} ({product}, {quantity}) বাতিল হিসেবে চিহ্নিত হবে।",
  "Reject Order": "অর্ডার বাতিল করুন",
  "Choose an order to see how far it has progressed.": "অর্ডার কতদূর এগিয়েছে দেখতে একটি অর্ডার বেছে নিন।",
  "Choose an order": "একটি অর্ডার বেছে নিন",
  "Order ID": "অর্ডার আইডি",
  "Delivery location": "ডেলিভারির স্থান",
  "Current status": "বর্তমান অবস্থা",
  "Next step for this order:": "এই অর্ডারের পরবর্তী ধাপ:",
  "There are no orders to track.": "ট্র্যাক করার মতো কোনো অর্ডার নেই।",
  "Demo tracking: Order progress is simulated and does not represent live GPS or real delivery updates.":
    "ডেমো ট্র্যাকিং: অর্ডারের অগ্রগতি সিমুলেটেড; এটি সরাসরি GPS বা আসল ডেলিভারির তথ্য নয়।",

  /* ---------- Tracking timeline (shared) ---------- */
  "Order Placed": "অর্ডার দেওয়া হয়েছে",
  "Order Confirmed": "অর্ডার নিশ্চিত",
  "Produce Dispatched": "ফসল পাঠানো হয়েছে",
  "The buyer placed this order.": "ক্রেতা এই অর্ডারটি দিয়েছেন।",
  "The farmer accepted the order and its price.": "কৃষক অর্ডার ও দাম গ্রহণ করেছেন।",
  "The produce left the farm for delivery.": "ফসল ডেলিভারির জন্য খামার থেকে রওনা হয়েছে।",
  "The buyer received the produce.": "ক্রেতা ফসল বুঝে পেয়েছেন।",
  "Completed": "সম্পন্ন",
  "Current stage": "বর্তমান ধাপ",
  "Upcoming": "আসন্ন",
  "Progress for {id}": "{id}-এর অগ্রগতি",
  "Stage {n} of {total}": "{total}টি ধাপের মধ্যে {n} নম্বর",
  "Order progress": "অর্ডারের অগ্রগতি",
  "This order was rejected": "এই অর্ডারটি বাতিল হয়েছে",
  "Rejected orders are not delivered, so there is nothing to track.": "বাতিল অর্ডার ডেলিভারি হয় না, তাই ট্র্যাক করার কিছু নেই।",

  /* ---------- Farmer dashboard: profile dialog ---------- */
  "Are you sure?": "আপনি কি নিশ্চিত?",
  "Demo only: changes last until you close this tab.": "শুধু ডেমো: ট্যাব বন্ধ না করা পর্যন্ত পরিবর্তন থাকবে।",
  "Farmer Name": "কৃষকের নাম",
  "Farm Name": "খামারের নাম",
  "Save Profile": "প্রোফাইল সংরক্ষণ",
  "Please enter the farmer's name.": "কৃষকের নাম লিখুন।",
  "Please enter the farm name.": "খামারের নাম লিখুন।",
  "Please enter a location.": "একটি অবস্থান লিখুন।",
  "Profile updated for this demo session.": "এই ডেমো সেশনের জন্য প্রোফাইল হালনাগাদ হয়েছে।",

  /* ---------- Buyer dashboard ---------- */
  "Welcome,": "স্বাগতম,",
  "Source fresh produce directly from farmers.": "সরাসরি খামার থেকে তাজা ফসল সংগ্রহ করুন।",
  "Business": "ব্যবসা",
  "Browse Marketplace": "মার্কেটপ্লেস দেখুন",
  "{n} products available now": "এখন {n}টি পণ্য পাওয়া যাচ্ছে",
  "1 order in progress": "1টি অর্ডার চলমান",
  "{n} orders in progress": "{n}টি অর্ডার চলমান",
  "Orders in progress": "চলমান অর্ডার",
  "Products Available": "প্রাপ্য পণ্য",
  "From 1 farmer": "1 জন কৃষকের কাছ থেকে",
  "From {n} farmers": "{n} জন কৃষকের কাছ থেকে",
  "{n} waiting for farmer confirmation": "{n}টি কৃষকের নিশ্চিতকরণের অপেক্ষায়",
  "Delivered Orders": "পৌঁছানো অর্ডার",
  "Received from farmers": "কৃষকদের কাছ থেকে পাওয়া",
  "Total Order Value": "মোট অর্ডার মূল্য",
  "Demo orders · no payment taken": "ডেমো অর্ডার · কোনো টাকা নেওয়া হয়নি",
  "Fresh in the Marketplace": "মার্কেটপ্লেসে নতুন",
  "No products are available right now.": "এই মুহূর্তে কোনো পণ্য পাওয়া যাচ্ছে না।",
  "Order": "অর্ডার করুন",
  "Browse the marketplace": "মার্কেটপ্লেস দেখুন",
  "Produce listed directly by farmers. Prices are set by each farmer, in BDT.":
    "কৃষকদের সরাসরি তালিকাভুক্ত ফসল। প্রতিটি কৃষক নিজে টাকায় দাম ঠিক করেন।",
  "Demo listings": "ডেমো তালিকা",
  "Demo listing": "ডেমো তালিকা",
  "Search the marketplace": "মার্কেটপ্লেসে খুঁজুন",
  "Search by product, farmer or location…": "পণ্য, কৃষক বা অবস্থান দিয়ে খুঁজুন…",
  "No produce available right now": "এই মুহূর্তে কোনো ফসল নেই",
  "When farmers list new produce, it will appear here.": "কৃষকেরা নতুন ফসল তালিকাভুক্ত করলে এখানে দেখা যাবে।",
  "View Details": "বিস্তারিত দেখুন",
  "Every order you placed. The status changes when the farmer updates it.":
    "আপনার দেওয়া সব অর্ডার। কৃষক আপডেট করলে অবস্থা বদলে যায়।",
  "+ New Order": "+ নতুন অর্ডার",
  "Search by order ID, product or farmer…": "অর্ডার আইডি, পণ্য বা কৃষক দিয়ে খুঁজুন…",
  "Total price": "মোট দাম",
  "Waiting for the farmer to accept your order.": "কৃষক আপনার অর্ডার গ্রহণের অপেক্ষায়।",
  "The farmer confirmed your order and is preparing the produce.": "কৃষক আপনার অর্ডার নিশ্চিত করেছেন এবং ফসল প্রস্তুত করছেন।",
  "Your produce has been dispatched and is on the way.": "আপনার ফসল পাঠানো হয়েছে এবং পথে আছে।",
  "Delivered. This order is complete.": "পৌঁছে গেছে। এই অর্ডারটি সম্পন্ন।",
  "The farmer could not accept this order. The quantity was returned to the marketplace.":
    "কৃষক এই অর্ডারটি গ্রহণ করতে পারেননি। পরিমাণটি মার্কেটপ্লেসে ফেরত গেছে।",
  "No orders yet": "এখনও কোনো অর্ডার নেই",
  "Find produce in the marketplace and place your first demo order.": "মার্কেটপ্লেসে ফসল খুঁজে প্রথম ডেমো অর্ডার দিন।",
  "Choose one of your orders to see how far it has progressed.": "আপনার কোনো অর্ডার কতদূর এগিয়েছে দেখতে সেটি বেছে নিন।",
  "You have no orders to track yet.": "ট্র্যাক করার মতো কোনো অর্ডার এখনও নেই।",
  "Order This Product": "এই পণ্যটি অর্ডার করুন",
  "Sorry, this product is no longer available.": "দুঃখিত, এই পণ্যটি আর পাওয়া যাচ্ছে না।",
  "Place a Demo Order": "ডেমো অর্ডার দিন",
  "How much do you need?": "কতটুকু দরকার?",
  "Available: {quantity}": "প্রাপ্য: {quantity}",
  "Enter a quantity to see the total": "মোট দাম দেখতে পরিমাণ লিখুন",
  "Demo order: no payment is taken. The farmer will see this order and can accept or reject it.":
    "ডেমো অর্ডার: কোনো টাকা নেওয়া হয় না। কৃষক অর্ডারটি দেখে গ্রহণ বা বাতিল করতে পারবেন।",
  "Place Demo Order": "ডেমো অর্ডার দিন",
  "Please enter the quantity you need.": "আপনার প্রয়োজনীয় পরিমাণ লিখুন।",
  "Quantity must be a number greater than 0.": "পরিমাণ 0-এর চেয়ে বড় সংখ্যা হতে হবে।",
  "Only {quantity} is available. Please order less.": "মাত্র {quantity} পাওয়া যাচ্ছে। কম পরিমাণে অর্ডার করুন।",
  "Please enter a delivery location.": "ডেলিভারির স্থান লিখুন।",
  "Sorry, this product is no longer available. It may have sold out or been removed by the farmer.":
    "দুঃখিত, এই পণ্যটি আর পাওয়া যাচ্ছে না। হয়তো বিক্রি শেষ হয়েছে বা কৃষক সরিয়ে দিয়েছেন।",
  "This product is no longer available.": "এই পণ্যটি আর পাওয়া যাচ্ছে না।",
  "✓ Order Placed": "✓ অর্ডার দেওয়া হয়েছে",
  "Your demo order {id} was sent to {farmer} ({farm}). It now appears in the farmer's Incoming Orders.":
    "আপনার ডেমো অর্ডার {id} পাঠানো হয়েছে {farmer}-এর কাছে ({farm})। এটি এখন কৃষকের আগত অর্ডারে দেখা যাচ্ছে।",
  "Status": "অবস্থা",
  "Demo only: no payment was taken.": "শুধু ডেমো: কোনো টাকা নেওয়া হয়নি।",
  "Continue Shopping": "কেনাকাটা চালিয়ে যান",
  "Track This Order": "এই অর্ডার ট্র্যাক করুন",
  "Order {id} placed.": "অর্ডার {id} দেওয়া হয়েছে।"
};


/* ---------- Current language ---------- */

function readSavedLanguage() {
  try {
    return sessionStorage.getItem(LANG_KEY) === "bn" ? "bn" : "en";
  } catch (error) {
    return "en";
  }
}

let currentLang = readSavedLanguage();

// English texts that have no Bangla yet (useful while testing).
const missingTranslations = new Set();

// Translate one English text. values fills in {name}-style parts:
//   t("Order {id} placed.", { id: "KC-1025" })
function t(english, values) {
  let text = english;
  if (currentLang === "bn") {
    if (BN[english] !== undefined) {
      text = BN[english];
    } else {
      missingTranslations.add(english);
    }
  }
  if (values) {
    text = text.replace(/\{(\w+)\}/g, (match, key) => (key in values ? values[key] : match));
  }
  return text;
}

// Locale used for dates (Bangla month names, but the same 0–9 digits as prices).
function dateLocale() {
  return currentLang === "bn" ? "bn-BD-u-nu-latn" : "en-GB";
}

function normaliseText(text) {
  return text.replace(/\s+/g, " ").trim();
}


/* ---------- Translating the page ---------- */

function applyLanguage() {
  document.documentElement.lang = currentLang;

  // Text. The original English is remembered in data-i18n-key the first time.
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    if (element.dataset.i18nKey === undefined) element.dataset.i18nKey = normaliseText(element.textContent);
    element.textContent = t(element.dataset.i18nKey);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    if (element.dataset.i18nPlaceholderKey === undefined) element.dataset.i18nPlaceholderKey = element.placeholder;
    element.placeholder = t(element.dataset.i18nPlaceholderKey);
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
    if (element.dataset.i18nAriaKey === undefined) element.dataset.i18nAriaKey = element.getAttribute("aria-label");
    element.setAttribute("aria-label", t(element.dataset.i18nAriaKey));
  });

  document.querySelectorAll("[data-i18n-title]").forEach((element) => {
    if (element.dataset.i18nTitleKey === undefined) element.dataset.i18nTitleKey = element.title;
    element.title = t(element.dataset.i18nTitleKey);
  });

  // Highlight the active button in every EN | BN switch.
  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.lang === currentLang));
  });
}

function setLanguage(lang) {
  currentLang = lang === "bn" ? "bn" : "en";
  try {
    sessionStorage.setItem(LANG_KEY, currentLang);
  } catch (error) {
    // Storage blocked: the switch still works on this page.
  }
  applyLanguage();
  // Lets the page redraw text made by JavaScript (cards, lists, titles…).
  document.dispatchEvent(new CustomEvent("languagechange"));
}

document.querySelectorAll("[data-lang]").forEach((button) => {
  button.addEventListener("click", () => setLanguage(button.dataset.lang));
});

applyLanguage();
