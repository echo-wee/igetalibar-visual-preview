const products = [
  { id: "iget-one-12000", brand: "iget", brandLabel: "IGET", name: "IGET ONE 12000 Puffs", image: "assets/iget-one.webp", price: 59.99, comparePrice: 79, flavours: 20, flavourNames: ["Black Forest", "Tropical Orange Monster", "Chupa Chups Strawberry"] },
  { id: "iget-bar-pro-10000", brand: "iget", brandLabel: "IGET", name: "IGET BAR PRO 10000 Puffs", image: "assets/iget-bar-pro.webp", price: 42.99, comparePrice: 75, flavours: 26, flavourNames: ["Blackberry Ice", "Banana Buzz", "Blueberry Blast"] },
  { id: "alibarbar-9000", brand: "alibarbar", brandLabel: "ALIBARBAR", name: "ALIBARBAR 9000 Puffs", image: "assets/alibarbar-9000.jpg", price: 42.99, comparePrice: 79, flavours: 30, flavourNames: ["Black Forest", "Grape Grapefruit", "Yellow Starburst"] },
  { id: "alibarbar-12000", brand: "alibarbar", brandLabel: "ALIBARBAR", name: "ICE ADJUST 12000 Puffs", image: "assets/alibarbar-12000.png", price: 42.99, comparePrice: 79, flavours: 18, flavourNames: ["Black Dragon", "Lady Killer", "Watermelon"] },
  { id: "alibarbar-13000", brand: "alibarbar", brandLabel: "ALIBARBAR", name: "SWIRL 13000 Puffs", image: "assets/alibarbar-13000.png", price: 46.99, comparePrice: 79, flavours: 16, flavourNames: ["Miami Mint", "Apple Blackcurrant", "White Swirl"] },
  { id: "swix-9000", brand: "swix", brandLabel: "SWIX", name: "SWIX 9000 Puffs", image: "assets/swix-9000.png", price: 39.99, comparePrice: 75, flavours: 12, flavourNames: ["Sour Mango Pineapple", "Kiwi Mulberry", "Cool Mint"] },
  { id: "teq-12000", brand: "teq", brandLabel: "TEQ", name: "TEQ 12000 Puffs", image: "assets/teq-12000.jpg", price: 41.99, comparePrice: 69, flavours: 14, flavourNames: ["Banana Buzz", "Blackberry Dragonfruit", "Peach Ice"] },
];

const productGrid = document.querySelector("#product-grid");
const emptyState = document.querySelector("#empty-state");
const quickView = document.querySelector("#quick-view");
const quickViewImage = document.querySelector("#quick-view-image");
const quickViewBrand = document.querySelector("#quick-view-brand");
const quickViewTitle = document.querySelector("#quick-view-title");
const quickViewPrice = document.querySelector("#quick-view-price");
const flavourOptions = document.querySelector("#flavour-options");
const cartCount = document.querySelector(".cart-count");
const toast = document.querySelector(".toast");
const searchDialog = document.querySelector("#search-dialog");
const searchInput = document.querySelector("#site-search");
const searchResults = document.querySelector("#search-results");

let activeProduct = null;
let activeFlavour = null;
let prototypeCartCount = 0;
let toastTimer = null;

const money = (value) => `A$${value.toFixed(2)}`;

function productCard(product) {
  const saving = product.comparePrice - product.price;
  return `
    <article class="product-card reveal" data-brand="${product.brand}" data-product-handle="${product.id}">
      <div class="product-image-wrap"><img src="${product.image}" alt="${product.name}" width="900" height="900" loading="lazy" /></div>
      <div class="product-meta">
        <p class="product-brand">${product.brandLabel} / AU local stock</p>
        <h3>${product.name}</h3>
        <p class="product-flavours">${product.flavours} available flavours</p>
        <div class="price-row"><span class="price">${money(product.price)}</span><span class="compare-price">${money(product.comparePrice)}</span><span class="saving">Save ${money(saving)}</span></div>
        <button class="quick-view-button" type="button" data-product-id="${product.id}">Choose flavour</button>
      </div>
    </article>`;
}

function renderProducts(filter = "all") {
  const filtered = filter === "all" ? products : products.filter((product) => product.brand === filter);
  productGrid.innerHTML = filtered.map(productCard).join("");
  emptyState.hidden = filtered.length > 0;
  activateReveals(productGrid);
}

function setFilter(filter) {
  document.querySelectorAll(".filter-button").forEach((button) => button.classList.toggle("is-active", button.dataset.filter === filter));
  renderProducts(filter);
}

function openQuickView(product) {
  activeProduct = product;
  activeFlavour = product.flavourNames[0];
  quickViewImage.src = product.image;
  quickViewImage.alt = product.name;
  quickViewBrand.textContent = `${product.brandLabel} / AU local stock`;
  quickViewTitle.textContent = product.name;
  quickViewPrice.textContent = money(product.price);
  flavourOptions.innerHTML = product.flavourNames.map((flavour, index) => `<button class="flavour-option${index === 0 ? " is-selected" : ""}" type="button" data-flavour="${flavour}">${flavour}</button>`).join("");
  quickView.showModal();
}

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { toast.hidden = true; }, 2600);
}

function renderSearch(query = "") {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    searchResults.innerHTML = "<p class=\"product-flavours\">Type a product or brand name.</p>";
    return;
  }
  const matches = products.filter((product) => `${product.name} ${product.brandLabel}`.toLowerCase().includes(normalized));
  searchResults.innerHTML = matches.length
    ? matches.map((product) => `<button class="search-result quick-view-button" type="button" data-product-id="${product.id}"><span>${product.name}</span><span>${money(product.price)}</span></button>`).join("")
    : "<p class=\"product-flavours\">No matching products.</p>";
}

function activateReveals(root = document) {
  const items = root.querySelectorAll(".reveal:not([data-observed])");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16 });
  items.forEach((item) => {
    item.dataset.observed = "true";
    observer.observe(item);
  });
}

document.addEventListener("click", (event) => {
  const filterLink = event.target.closest("[data-filter-link]");
  if (filterLink) setFilter(filterLink.dataset.filterLink);

  const quickViewButton = event.target.closest("[data-product-id]");
  if (quickViewButton) {
    const product = products.find((item) => item.id === quickViewButton.dataset.productId);
    if (product) {
      if (searchDialog.open) searchDialog.close();
      openQuickView(product);
    }
  }

  const flavourButton = event.target.closest("[data-flavour]");
  if (flavourButton) {
    activeFlavour = flavourButton.dataset.flavour;
    flavourOptions.querySelectorAll(".flavour-option").forEach((button) => button.classList.toggle("is-selected", button === flavourButton));
  }

  const wholesaleButton = event.target.closest("[data-wholesale-product]");
  if (wholesaleButton) {
    showToast(`${wholesaleButton.dataset.wholesaleProduct} wholesale bundle selected. Minimum 30 units.`);
  }
});

document.querySelectorAll(".filter-button").forEach((button) => button.addEventListener("click", () => setFilter(button.dataset.filter)));

document.querySelector(".quick-add-confirm").addEventListener("click", () => {
  if (!activeProduct || !activeFlavour) return;
  prototypeCartCount += 1;
  cartCount.textContent = prototypeCartCount;
  quickView.close();
  showToast(`${activeProduct.name}, ${activeFlavour}, added to the prototype cart.`);
});

document.querySelector(".menu-button").addEventListener("click", (event) => {
  const menu = document.querySelector("#mobile-menu");
  const expanded = event.currentTarget.getAttribute("aria-expanded") === "true";
  event.currentTarget.setAttribute("aria-expanded", String(!expanded));
  menu.hidden = expanded;
});

document.querySelectorAll(".mobile-nav a").forEach((link) => link.addEventListener("click", () => {
  document.querySelector("#mobile-menu").hidden = true;
  document.querySelector(".menu-button").setAttribute("aria-expanded", "false");
}));

document.querySelector("[data-open-search]").addEventListener("click", () => {
  renderSearch();
  searchDialog.showModal();
  searchInput.focus();
});

document.querySelector("[data-open-cart]").addEventListener("click", () => {
  const suffix = prototypeCartCount === 1 ? "" : "s";
  showToast(prototypeCartCount ? `${prototypeCartCount} item${suffix} in the prototype cart.` : "The prototype cart is empty.");
});

searchInput.addEventListener("input", () => renderSearch(searchInput.value));
renderProducts();
activateReveals();
