const $ = (id) => document.getElementById(id);
const shapes = {
  Umbrellas: (c) =>
    `<path fill="${c}" d="M10 100C15 45 55 15 100 15s85 30 90 85q-22-18-45 0-22-18-45 0-23-18-45 0-23-18-45 0"/><path fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" d="M100 15V5M100 92v78q0 20-18 20t-18-18"/>`,
  Raincoats: (c) =>
    `<path fill="${c}" d="M75 20q25-20 50 0l50 40-18 55-20-10v80H63v-80l-20 10-18-55z"/><path stroke="#0006" stroke-width="4" d="M100 45v140"/>`,
  Hats: (c) =>
    `<path fill="${c}" d="M55 120l15-60q30-18 60 0l15 60 35 30q-80 30-160 0z"/><path stroke="#0005" stroke-width="7" d="M55 120q45 14 90 0"/>`,
  Bags: (c) =>
    `<path fill="none" stroke="${c}" stroke-width="12" d="M65 80V55q35-55 70 0v25"/><path fill="${c}" d="M35 70h130l12 115H23z"/>`,
};
const art = (p, c = p.c) =>
  `<svg viewBox="0 0 200 200" aria-hidden="true">${shapes[p.cat](c)}</svg>`;
const products = [
  [
    "Gariahat Classic",
    "Umbrellas",
    899,
    "#f5bd1f",
    "A sturdy full-length umbrella with a curved grip.",
  ],
  [
    "Pocket Cloudburst",
    "Umbrellas",
    699,
    "#c92f56",
    "Folds small enough for a work bag.",
  ],
  [
    "Two-Person Canopy",
    "Umbrellas",
    1299,
    "#178a7a",
    "A wide cover for sharing without wet shoulders.",
  ],
  [
    "Ferry Raincoat",
    "Raincoats",
    2199,
    "#e96a24",
    "Long, hooded and taped at the seams.",
  ],
  [
    "Cycle Poncho",
    "Raincoats",
    1499,
    "#3d6fd1",
    "Roomy enough to cover you and your backpack.",
  ],
  [
    "Drizzle Bucket Hat",
    "Hats",
    599,
    "#7a52b3",
    "A brim that keeps drops off your glasses.",
  ],
  ["Dry Tote", "Bags", 999, "#178a7a", "Water-repellent, with a zipped inner pocket."],
  [
    "Puddle Backpack",
    "Bags",
    1899,
    "#c92f56",
    "Roll-top closure and a padded laptop sleeve.",
  ],
].map(([name, cat, price, c, text], id) => ({ id, name, cat, price, c, text }));
const money = (n) => "₹" + n.toLocaleString("en-IN");
const load = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) || d;
  } catch {
    return d;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};
let cart = load("borshaCart", {}),
  loved = load("borshaLoved", []),
  cat = "All",
  off = false,
  timer;
function toast(t) {
  const el = $("toast");
  el.textContent = t;
  el.classList.add("on");
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove("on"), 2000);
}

const colours = {
  Mustard: "#f5bd1f",
  Hibiscus: "#e8466f",
  Paddy: "#3fbf8f",
  Marigold: "#ff7f32",
};
function paint(n) {
  $("heroArt").innerHTML = art(products[0], colours[n]);
  $("colourName").textContent = "Shown in " + n.toLowerCase();
  [...$("swatches").children].forEach((b) =>
    b.setAttribute("aria-pressed", b.title === n),
  );
}

for (const [n, c] of Object.entries(colours)) {
  const b = document.createElement("button");
  b.title = n;
  b.ariaLabel = n;
  b.style.background = c;
  b.onclick = () => paint(n);
  $("swatches").append(b);
}

paint("Mustard");

function render() {
  const q = $("search").value.toLowerCase(),
    s = +$("sort").value;
  const list = products.filter(
    (p) =>
      (cat === "All" || (cat === "Saved" ? loved.includes(p.id) : p.cat === cat)) &&
      p.name.toLowerCase().includes(q),
  );
  if (s) list.sort((a, b) => (a.price - b.price) * s);
  $("filters").innerHTML = ["All", ...Object.keys(shapes), "Saved"]
    .map((c) => `<button data-cat="${c}" aria-pressed="${c === cat}">${c}</button>`)
    .join("");
  $("grid").innerHTML =
    list
      .map(
        (p) =>
          `<article class="item"><div class="art" style="--c:${p.c}"><button class="view" data-view="${p.id}" aria-label="View ${p.name}">${art(p)}</button><button class="heart" data-love="${p.id}" aria-label="Save ${p.name}" aria-pressed="${loved.includes(p.id)}">${loved.includes(p.id) ? "♥" : "♡"}</button></div><div class="info"><div><h3>${p.name}</h3><p>${money(p.price)}</p></div><button class="add" data-add="${p.id}">Add to cart</button></div></article>`,
      )
      .join("") ||
    `<p class="muted">${cat === "Saved" ? "Nothing saved yet. Tap a heart to keep a product here." : "No products match. Try a shorter search or choose All."}</p>`;
}

function drawCart() {
  const items = Object.entries(cart),
    sub = items.reduce((t, [i, n]) => t + products[i].price * n, 0);
  const disc = off ? Math.round(sub * 0.1) : 0,
    fee = sub - disc >= 1999 ? 0 : 99;
  $("count").textContent = items.reduce((t, [, n]) => t + n, 0);
  $("lines").innerHTML =
    items
      .map(
        ([i, n]) =>
          `<div class="row"><div><b>${products[i].name}</b><br>${money(products[i].price * n)}</div><div><button data-qty="${i}" data-d="-1" aria-label="Remove one">−</button> ${n} <button data-qty="${i}" data-d="1" aria-label="Add one">+</button></div></div>`,
      )
      .join("") || "<p>Your cart is empty. Close this and pick something bright.</p>";
  $("summary").hidden = !items.length;
  $("bar").value = sub - disc;
  $("ship").textContent = fee
    ? `Add ${money(1999 - sub + disc)} more for free shipping.`
    : "You’ve got free shipping.";
  $("totals").innerHTML =
    `<div class="row"><span>Subtotal</span><span>${money(sub)}</span></div>${off ? `<div class="row"><span>Discount</span><span>−${money(disc)}</span></div>` : ""}<div class="row"><span>Shipping</span><span>${fee ? money(fee) : "Free"}</span></div><div class="row"><b>Total</b><b>${money(sub - disc + fee)}</b></div>`;
  save("borshaCart", cart);
}

function add(i, d = 1) {
  cart[i] = (cart[i] || 0) + d;
  if (cart[i] < 1) delete cart[i];
  drawCart();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("button,nav a");
  if (!b) return;
  const d = b.dataset;
  if (d.cat) {
    cat = d.cat;
    render();
  }
  if (d.add) {
    add(d.add);
    toast("Added to cart");
  }
  if (d.qty) add(d.qty, +d.d);
  if (d.love) {
    const i = +d.love;
    loved = loved.includes(i) ? loved.filter((x) => x !== i) : [...loved, i];
    save("borshaLoved", loved);
    render();
    toast(loved.includes(i) ? "Saved" : "Removed from saved");
  }
  if (d.view) {
    const p = products[d.view];
    $("detail").innerHTML =
      `${art(p)}<h2>${p.name}</h2><p>${p.text}</p><p style="margin:12px 0"><b>${money(p.price)}</b></p><button class="btn" data-add="${p.id}">Add to cart</button>`;
    $("quick").showModal();
  }
  if ("close" in d || (d.add && $("quick").open)) b.closest("dialog").close();
  if (b.closest("nav")) {
    $("nav").classList.remove("open");
    $("menu").setAttribute("aria-expanded", false);
  }
});
$("open").onclick = () => $("cart").showModal();
for (const d of [$("cart"), $("quick")])
  d.addEventListener("click", (e) => {
    if (e.target === d) {
      const r = d.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        d.close();
    }
  });
$("menu").onclick = () =>
  $("menu").setAttribute("aria-expanded", $("nav").classList.toggle("open"));
$("search").oninput = $("sort").onchange = render;
$("apply").onclick = () => {
  off = $("code").value.trim().toUpperCase() === "DRYDAYS10";
  drawCart();
  $("ship").textContent = off
    ? "Code applied: 10% off."
    : "That code isn’t valid. Try DRYDAYS10.";
};
$("checkout").onclick = () => {
  cart = {};
  off = false;
  drawCart();
  $("lines").innerHTML = "<p><b>Demo order placed.</b> No payment was taken.</p>";
};

$("form").onsubmit = (e) => {
  e.preventDefault();
  const ok = /^\S+@\S+\.\S+$/.test($("email").value);
  $("msg").textContent = ok
    ? "You’re signed up. (Demo: your email isn’t sent anywhere.)"
    : "Enter an email like you@example.com.";
  if (ok) $("form").reset();
};
render();
drawCart();
