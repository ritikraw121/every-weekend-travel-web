/* Shared destination helpers: used by the home, destinations and admin pages */
const CUR = typeof CURRENCY !== "undefined" ? CURRENCY : "$"; // set  const CURRENCY = "₹";  in config.js to change

// name, country, rating, cost per person per day, description, attractions, activities, food
const STARTER = [
 ["Jaipur","India",4.5,1800,"The Pink City of palaces, forts and bustling bazaars in Rajasthan.",["Amber Fort","Hawa Mahal","City Palace"],["Elephant village visit","Bazaar walk","Palace tour"],["Dal baati churma","Laal maas","Ghewar"]],
 ["Goa","India",4.4,1600,"Beaches, Portuguese churches and a relaxed coastal nightlife.",["Baga Beach","Basilica of Bom Jesus","Fort Aguada"],["Beach hopping","Scooter ride","Sunset cruise"],["Fish curry rice","Bebinca","Prawn balchao"]],
 ["Munnar","India",4.3,1400,"Rolling tea gardens and misty hills in the Kerala highlands.",["Eravikulam National Park","Tea Museum","Mattupetty Dam"],["Tea estate walk","Trekking","Boating"],["Appam with stew","Kerala parotta","Filter coffee"]],
 ["Varanasi","India",4.2,1200,"One of the world's oldest living cities, on the banks of the Ganga.",["Dashashwamedh Ghat","Kashi Vishwanath Temple","Sarnath"],["Ganga aarti","Dawn boat ride","Temple trail"],["Kachori sabzi","Banarasi paan","Malaiyo"]],
 ["Manali","India",4.4,1500,"A Himalayan hill town for snow, adventure and mountain cafes.",["Solang Valley","Rohtang Pass","Hadimba Temple"],["Paragliding","River rafting","Snow trek"],["Siddu","Trout fish","Himachali dham"]],
 ["Udaipur","India",4.6,2000,"The City of Lakes, with royal palaces and sunset views.",["City Palace","Lake Pichola","Sajjangarh Fort"],["Lake boat ride","Palace tour","Puppet show"],["Dal baati","Mirchi vada","Laal maas"]],
 ["Paris","France",4.8,6800,"Art, cafes and boulevards, with the Eiffel Tower on the horizon.",["Eiffel Tower","Louvre Museum","Montmartre"],["Seine cruise","Museum day","Picnic at Champ de Mars"],["Croissant","Crepes","Macarons"]],
 ["London","United Kingdom",4.6,7200,"Royal history, world-class museums and lively markets.",["Tower of London","British Museum","London Eye"],["Thames cruise","Museum visit","West End show"],["Fish and chips","Sunday roast","Afternoon tea"]],
 ["Rome","Italy",4.7,5600,"Ancient ruins, piazzas and some of the best food in Europe.",["Colosseum","Vatican Museums","Trevi Fountain"],["Ancient Rome tour","Food walk","Vespa ride"],["Carbonara","Gelato","Supplì"]],
 ["Amsterdam","Netherlands",4.5,5200,"Canals, bikes and great museums in a compact, walkable city.",["Rijksmuseum","Anne Frank House","Vondelpark"],["Canal cruise","Cycling tour","Flower market visit"],["Stroopwafel","Herring","Bitterballen"]],
 ["Istanbul","Turkey",4.5,3800,"Where Europe meets Asia: bazaars, mosques and Bosphorus sunsets.",["Hagia Sophia","Grand Bazaar","Blue Mosque"],["Bosphorus ferry","Turkish bath","Spice market walk"],["Simit","Kebab","Baklava"]],
 ["Dubai","United Arab Emirates",4.5,6200,"Record-breaking skyscrapers, desert safaris and luxury shopping.",["Burj Khalifa","Dubai Mall","Palm Jumeirah"],["Desert safari","Marina dhow cruise","Gold souk visit"],["Shawarma","Luqaimat","Machboos"]],
 ["Bangkok","Thailand",4.3,2600,"Street food, golden temples and river markets.",["Grand Palace","Wat Arun","Chatuchak Market"],["Tuk-tuk ride","Floating market","Thai cooking class"],["Pad thai","Mango sticky rice","Tom yum"]],
 ["Bali","Indonesia",4.6,3200,"Rice terraces, surf beaches and temples by the sea.",["Uluwatu Temple","Tegallalang Rice Terraces","Ubud Monkey Forest"],["Surf lesson","Temple sunset","Waterfall trek"],["Nasi goreng","Satay","Babi guling"]],
 ["Singapore","Singapore",4.7,5800,"A spotless, green city with hawker food and futuristic gardens.",["Gardens by the Bay","Marina Bay Sands","Sentosa"],["Night safari","Hawker centre crawl","Skyline walk"],["Chilli crab","Hainanese chicken rice","Kaya toast"]],
 ["Tokyo","Japan",4.8,7800,"Neon streets, quiet shrines and superb food at every price.",["Senso-ji","Shibuya Crossing","Meiji Shrine"],["Sushi class","Day trip to Mount Fuji","Anime district walk"],["Ramen","Sushi","Okonomiyaki"]],
 ["New York","United States",4.6,8200,"The city that never sleeps: skyline views, Broadway and every cuisine.",["Statue of Liberty","Central Park","Times Square"],["Broadway show","Brooklyn Bridge walk","Museum Mile"],["Bagel with lox","Pizza slice","Cheesecake"]],
 ["Toronto","Canada",4.3,4500,"A multicultural lakeside city with day trips to Niagara Falls.",["CN Tower","Distillery District","Toronto Islands"],["Niagara day trip","Harbourfront walk","Food market tour"],["Poutine","Peameal bacon","Butter tarts"]]
].map(r => ({ name:r[0], country:r[1], rating:String(r[2]), estimatedCost:String(r[3]), description:r[4], attractions:r[5], activity:r[6], food:r[7], img:"" }));

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const fold = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const toArr = (v) => (Array.isArray(v) ? v : String(v ?? "").split(/[,;\n]/)).map((s) => String(s).trim()).filter(Boolean);
const money = (n) => CUR + Math.round(n).toLocaleString();

// Turns an API record into a clean object (copes with missing fields and a few alternate field names)
function normalize(d) {
  const g = (...k) => { for (const x of k) if (d[x] != null && d[x] !== "") return d[x]; return ""; };
  const n = {
    id: d.id, name: String(g("name", "city", "title")).trim(), country: String(g("country", "nation")).trim(),
    rating: Math.min(5, parseFloat(g("rating")) || 0),
    cost: parseFloat(String(g("estimatedCost", "price", "cost")).replace(/[^0-9.]/g, "")) || 0,
    description: String(g("description", "about")), attractions: toArr(d.attractions),
    activity: toArr(d.activity || d.activities), food: toArr(d.food), img: String(g("img", "image", "imageUrl", "photo")).trim()
  };
  n.nameF = fold(n.name); n.countryF = fold(n.country);
  n.hay = fold([n.name, n.country, n.description, ...n.attractions, ...n.activity, ...n.food].join(" "));
  return n;
}

let _dest;
async function loadDestinations() {
  if (_dest) return _dest;
  try {
    const r = await fetch(API_BASE + "/destinations");
    if (!r.ok) throw new Error("HTTP " + r.status);
    const a = await r.json();
    if (Array.isArray(a) && a.length) return (_dest = { list: a.map(normalize).filter((d) => d.name), live: true });
  } catch (e) { console.log(e); }
  return (_dest = { list: STARTER.map(normalize), live: false });
}

// Search: every word must match something. Name and country matches rank highest.
function searchScore(d, q) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  let s = 0;
  for (const w of words) {
    let p = 0;
    if (d.nameF === w) p = 100; else if (d.nameF.startsWith(w)) p = 70; else if (d.nameF.includes(w)) p = 50;
    else if (d.countryF === w) p = 40; else if (d.countryF.includes(w)) p = 25; else if (d.hay.includes(w)) p = 10;
    if (!p) return 0;
    s += p;
  }
  return s;
}
function lev(a, b) {
  const m = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { let p = m[0]; m[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = m[j]; m[j] = Math.min(m[j] + 1, m[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } }
  return m[b.length];
}
// "Did you mean ...?" for typos
function closestName(q, list) {
  const w = fold(q).trim(); let best = null, bd = 99;
  if (w.length < 3) return null;
  list.forEach((d) => { const x = lev(w, d.nameF); if (x < bd) { bd = x; best = d; } });
  return bd <= Math.max(1, Math.floor(w.length / 3)) ? best : null;
}

// Pictures: use the destination's own image, otherwise look one up on Wikipedia (cached), otherwise a coloured tile
function placeholder(n) {
  const c = (v, f) => getComputedStyle(document.body).getPropertyValue(v).trim() || f;
  return "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${c("--background-light", "#2a8c80")}'/><stop offset='1' stop-color='${c("--background-dark", "#06302e")}'/></linearGradient></defs><rect width='600' height='400' fill='url(#g)'/><text x='300' y='235' font-size='130' text-anchor='middle' fill='${c("--highlight", "#ffe9a8")}' font-family='sans-serif'>${esc((n || "?")[0]).toUpperCase()}</text></svg>`);
}
async function wikiThumb(name) {
  const k = "wk2:" + name; const hit = localStorage.getItem(k);
  if (hit !== null) return hit;
  let v = "";
  try {
    const r = await fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(name.replace(/ /g, "_")));
    if (r.ok) { const j = await r.json(); v = j.type === "standard" && j.thumbnail ? j.thumbnail.source : ""; } else if (r.status !== 404) return "";
  } catch (e) { return ""; }
  try { localStorage.setItem(k, v); } catch (e) {}
  return v;
}
const sized = (u, w) => u.replace(/\/\d+px-/, "/" + w + "px-");
function setImage(img, d, w = 500) {
  const own = /^(https?:|data:|\.\/|assets\/)/.test(d.img) ? d.img : "";
  const tile = () => { img.onerror = null; img.src = placeholder(d.name); };
  const wiki = async () => { const t = await wikiThumb(d.name); img.onerror = tile; if (t) img.src = sized(t, w); else tile(); };
  if (own) { img.onerror = () => { img.onerror = null; wiki(); }; img.src = own; } else { img.src = placeholder(d.name); wiki(); }
}
