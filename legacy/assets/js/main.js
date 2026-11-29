const products = [
  { id: 1, name: "Conjunto deportivo urbano", category: "Ropa y calzado", price: 3200, oldPrice: 3800, badge: "-15%", image: "https://images.unsplash.com/photo-1552374196-c4e7ffc6e126?auto=format&fit=crop&w=700&q=85", description: "Conjunto comodo y versatil, ideal para actividades deportivas y uso diario." },
  { id: 2, name: "Lampara decorativa moderna", category: "Hogar", price: 2100, oldPrice: null, badge: "Nuevo", image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=85", description: "Iluminacion decorativa de estilo contemporaneo para crear ambientes acogedores." },
  { id: 3, name: "Set de utensilios premium", category: "Cocina", price: 2450, oldPrice: 2800, badge: "-12%", image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=700&q=85", description: "Set funcional pensado para facilitar la preparacion diaria de tus recetas." },
  { id: 4, name: "Set de cuidado facial", category: "Belleza", price: 1850, oldPrice: null, badge: "Popular", image: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=700&q=85", description: "Rutina basica de cuidado facial presentada en un set elegante y practico." },
  { id: 5, name: "Audifonos Bluetooth", category: "Electronica", price: 4500, oldPrice: 5200, badge: "-14%", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85", description: "Audifonos inalambricos para musica, llamadas y entretenimiento durante el dia." },
  { id: 6, name: "Zapatillas casual blancas", category: "Ropa y calzado", price: 3900, oldPrice: null, badge: "Nuevo", image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=700&q=85", description: "Zapatillas casuales de diseno limpio para combinar con diferentes estilos." },
  { id: 7, name: "Organizador decorativo", category: "Hogar", price: 1600, oldPrice: null, badge: null, image: "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=700&q=85", description: "Pieza decorativa y funcional para mantener espacios organizados y armoniosos." },
  { id: 8, name: "Taza artesanal de ceramica", category: "Cocina", price: 980, oldPrice: 1200, badge: "-18%", image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=700&q=85", description: "Taza de ceramica con acabado artesanal, ideal para bebidas calientes." }
];

const state = {
  category: "Todos",
  query: "",
  maxPrice: 10000,
  sort: "featured",
  cart: []
};

const productGrid = document.querySelector("#productGrid");
const catalogEmpty = document.querySelector("#catalogEmpty");
const cartDrawer = document.querySelector("#cartDrawer");
const cartItems = document.querySelector("#cartItems");
const toast = document.querySelector("#toast");
const productModal = document.querySelector("#productModal");
const checkoutModal = document.querySelector("#checkoutModal");
const checkoutForm = document.querySelector("#checkoutForm");
let selectedProductId = null;
let detailQuantity = 1;
const revealObserver = !window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window
  ? new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in-view");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -24px" })
  : null;

function observeRevealItems(root = document) {
  if (!revealObserver) return;
  root.querySelectorAll(
    ".section-heading, .benefits article, .category-card, .product-card, .promo-card, .newsletter, .footer__grid"
  ).forEach((item) => {
    if (item.classList.contains("reveal-on-scroll")) return;
    item.classList.add("reveal-on-scroll");
    revealObserver.observe(item);
  });
}

function formatPrice(value) {
  return new Intl.NumberFormat("es-CU", { style: "currency", currency: "CUP", maximumFractionDigits: 0 }).format(value);
}

function renderProducts() {
  let items = products.filter((product) => {
    const categoryMatch = state.category === "Todos" || product.category === state.category;
    const priceMatch = product.price <= state.maxPrice;
    const queryMatch = !state.query || `${product.name} ${product.category}`.toLowerCase().includes(state.query);
    return categoryMatch && priceMatch && queryMatch;
  });

  if (state.sort === "low") items = [...items].sort((a, b) => a.price - b.price);
  if (state.sort === "high") items = [...items].sort((a, b) => b.price - a.price);

  productGrid.innerHTML = items.map((product) => `
    <article class="product-card" data-product-card="${product.id}">
      <div class="product-card__image" role="button" tabindex="0" aria-label="Ver ${product.name}" data-open-product="${product.id}">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
        <button class="favorite-button" type="button" aria-label="Agregar ${product.name} a favoritos" data-favorite="${product.id}">
          <i data-lucide="heart"></i>
        </button>
        <img src="${product.image}" alt="${product.name}" loading="lazy">
      </div>
      <div class="product-card__body">
        <span class="product-category">${product.category}</span>
        <h3 role="button" tabindex="0" data-open-product="${product.id}">${product.name}</h3>
        <div class="product-card__bottom">
          <div class="product-price">
            <strong>${formatPrice(product.price)}</strong>
            ${product.oldPrice ? `<del>${formatPrice(product.oldPrice)}</del>` : ""}
          </div>
          <button class="add-button" type="button" aria-label="Agregar ${product.name} al carrito" data-add="${product.id}">
            <i data-lucide="shopping-bag"></i>
          </button>
        </div>
      </div>
    </article>
  `).join("");

  catalogEmpty.hidden = items.length !== 0;
  lucide.createIcons();
  observeRevealItems(productGrid);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  const existing = state.cart.find((item) => item.id === id);
  if (existing) existing.quantity += 1;
  else state.cart.push({ ...product, quantity: 1 });
  renderCart();
  showToast(`${product.name} agregado al carrito`);
}

function updateCartQuantity(id, delta) {
  const item = state.cart.find((product) => product.id === id);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) state.cart = state.cart.filter((product) => product.id !== id);
  renderCart();
}

function renderCart() {
  const count = state.cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = state.cart.reduce((total, item) => total + item.price * item.quantity, 0);
  document.querySelector("#cartCount").textContent = count;
  document.querySelector("#cartTotal").textContent = formatPrice(subtotal);
  document.querySelector("#cartSubtotal").textContent = formatPrice(subtotal);

  if (!state.cart.length) {
    cartItems.innerHTML = `<div class="cart-empty"><i data-lucide="shopping-bag"></i><h3>Tu carrito esta vacio</h3><p>Agrega productos para comenzar.</p></div>`;
  } else {
    cartItems.innerHTML = state.cart.map((item) => `
      <article class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div>
          <h3>${item.name}</h3>
          <strong>${formatPrice(item.price)}</strong>
          <div class="quantity">
            <button type="button" aria-label="Reducir cantidad" data-cart-change="${item.id}" data-delta="-1">-</button>
            <span>${item.quantity}</span>
            <button type="button" aria-label="Aumentar cantidad" data-cart-change="${item.id}" data-delta="1">+</button>
          </div>
        </div>
        <button class="cart-item__remove" type="button" aria-label="Eliminar ${item.name}" data-cart-remove="${item.id}"><i data-lucide="trash-2"></i></button>
      </article>
    `).join("");
  }
  lucide.createIcons();
}

function openProductModal(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  selectedProductId = id;
  detailQuantity = 1;
  document.querySelector("#detailQuantity").textContent = detailQuantity;
  document.querySelector("#productModalImage").src = product.image;
  document.querySelector("#productModalImage").alt = product.name;
  document.querySelector("#productModalBadge").textContent = product.badge || "";
  document.querySelector("#productModalCategory").textContent = product.category;
  document.querySelector("#productModalTitle").textContent = product.name;
  document.querySelector("#productModalPrice").textContent = formatPrice(product.price);
  document.querySelector("#productModalOldPrice").textContent = product.oldPrice ? formatPrice(product.oldPrice) : "";
  document.querySelector("#productModalDescription").textContent = product.description;
  productModal.classList.add("open");
  productModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  lucide.createIcons();
}

function closeProductModal() {
  productModal.classList.remove("open");
  productModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function openCheckout() {
  const subtotal = state.cart.reduce((total, item) => total + item.price * item.quantity, 0);
  document.querySelector("#checkoutSubtotal").textContent = formatPrice(subtotal);
  document.querySelector("#checkoutSummaryItems").innerHTML = state.cart.map((item) => `
    <div class="checkout-summary-item">
      <img src="${item.image}" alt="${item.name}">
      <div><h4>${item.name}</h4><span>Cantidad: ${item.quantity}</span></div>
      <strong>${formatPrice(item.price * item.quantity)}</strong>
    </div>
  `).join("");
  checkoutForm.hidden = false;
  document.querySelector("#orderConfirmation").hidden = true;
  checkoutModal.classList.add("open");
  checkoutModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  lucide.createIcons();
}

function closeCheckout() {
  checkoutModal.classList.remove("open");
  checkoutModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.querySelectorAll("[data-open-cart]").forEach((button) => button.addEventListener("click", openCart));
document.querySelectorAll("[data-close-cart]").forEach((button) => button.addEventListener("click", closeCart));
document.querySelectorAll("[data-close-product-modal]").forEach((element) => element.addEventListener("click", closeProductModal));

document.querySelector("#detailQuantityMinus").addEventListener("click", () => {
  detailQuantity = Math.max(1, detailQuantity - 1);
  document.querySelector("#detailQuantity").textContent = detailQuantity;
});

document.querySelector("#detailQuantityPlus").addEventListener("click", () => {
  detailQuantity = Math.min(99, detailQuantity + 1);
  document.querySelector("#detailQuantity").textContent = detailQuantity;
});

document.querySelector("#productModalAdd").addEventListener("click", () => {
  if (!selectedProductId) return;
  const product = products.find((item) => item.id === selectedProductId);
  const existing = state.cart.find((item) => item.id === selectedProductId);
  if (existing) existing.quantity += detailQuantity;
  else state.cart.push({ ...product, quantity: detailQuantity });
  renderCart();
  closeProductModal();
  showToast(`${detailQuantity} unidad(es) agregada(s) al carrito`);
});

productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  const favoriteButton = event.target.closest("[data-favorite]");
  const productButton = event.target.closest("[data-open-product]");
  if (addButton) addToCart(Number(addButton.dataset.add));
  if (favoriteButton) {
    favoriteButton.classList.toggle("active");
    showToast(favoriteButton.classList.contains("active") ? "Agregado a favoritos" : "Eliminado de favoritos");
  }
  if (productButton) openProductModal(Number(productButton.dataset.openProduct));
});

productGrid.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const productButton = event.target.closest("[data-open-product]");
  if (productButton) {
    event.preventDefault();
    openProductModal(Number(productButton.dataset.openProduct));
  }
});

cartItems.addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-cart-change]");
  const removeButton = event.target.closest("[data-cart-remove]");
  if (quantityButton) updateCartQuantity(Number(quantityButton.dataset.cartChange), Number(quantityButton.dataset.delta));
  if (removeButton) {
    state.cart = state.cart.filter((item) => item.id !== Number(removeButton.dataset.cartRemove));
    renderCart();
  }
});

document.querySelectorAll(".category-card").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category-card").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    state.category = button.dataset.category;
    document.querySelector("#categoryFilter").value = state.category;
    renderProducts();
  });
});

document.querySelector("#categoryFilter").addEventListener("change", (event) => {
  state.category = event.target.value;
  renderProducts();
});

document.querySelector("#priceFilter").addEventListener("input", (event) => {
  state.maxPrice = Number(event.target.value);
  document.querySelector("#priceOutput").value = formatPrice(state.maxPrice);
  renderProducts();
});

document.querySelector("#sortSelect").addEventListener("change", (event) => {
  state.sort = event.target.value;
  renderProducts();
});

document.querySelector("#filterButton").addEventListener("click", () => {
  const panel = document.querySelector("#filterPanel");
  panel.classList.toggle("open");
  panel.setAttribute("aria-hidden", String(!panel.classList.contains("open")));
});

document.querySelector("#searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.query = document.querySelector("#searchInput").value.trim().toLowerCase();
  document.querySelector("#catalog").scrollIntoView({ behavior: "smooth" });
  renderProducts();
});

document.querySelector("#searchInput").addEventListener("input", (event) => {
  state.query = event.target.value.trim().toLowerCase();
  renderProducts();
});

const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector("#mobileMenu");
const themeToggle = document.querySelector("#themeToggle");

themeToggle.addEventListener("click", () => {
  const darkModeEnabled = document.documentElement.dataset.theme !== "dark";
  document.documentElement.dataset.theme = darkModeEnabled ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(darkModeEnabled));
  themeToggle.setAttribute("aria-label", darkModeEnabled ? "Activar modo claro" : "Activar modo oscuro");
  themeToggle.title = darkModeEnabled ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
  themeToggle.innerHTML = `<i data-lucide="${darkModeEnabled ? "sun" : "moon"}"></i>`;
  lucide.createIcons();
});

function setMobileMenu(open) {
  mobileMenu.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Cerrar menu" : "Abrir menu");
}

menuToggle.addEventListener("click", () => {
  setMobileMenu(!mobileMenu.classList.contains("open"));
});

mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMobileMenu(false));
});

document.querySelector("#checkoutButton").addEventListener("click", () => {
  if (!state.cart.length) {
    showToast("Agrega al menos un producto");
    return;
  }
  closeCart();
  openCheckout();
});

document.querySelectorAll("[data-close-checkout]").forEach((element) => element.addEventListener("click", closeCheckout));

document.querySelector("#validateCouponCode").addEventListener("click", () => {
  const input = checkoutForm.elements.couponCode;
  const message = document.querySelector("#couponCodeMessage");
  const code = input.value.trim().toUpperCase();
  if (!code) {
    message.textContent = "No se aplicara ningun descuento.";
    message.style.color = "var(--muted)";
    return;
  }
  if (/^[A-Z0-9]{4,16}$/.test(code)) {
    input.value = code;
    message.textContent = "Formato de cupon valido.";
    message.style.color = "#34825a";
  } else {
    message.textContent = "Cupon invalido. Usa entre 4 y 16 caracteres.";
    message.style.color = "#c83d64";
  }
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  let valid = true;
  checkoutForm.querySelectorAll("[required]").forEach((field) => {
    const empty = !field.value.trim();
    field.classList.toggle("invalid", empty);
    const error = field.closest("label")?.querySelector(".field-error");
    if (error) error.textContent = empty ? "Este dato es obligatorio." : "";
    if (empty) valid = false;
  });
  if (!valid) {
    checkoutForm.querySelector(".invalid")?.focus();
    showToast("Completa los datos obligatorios");
    return;
  }

  const number = `HLG-${Date.now().toString().slice(-8)}`;
  document.querySelector("#orderNumber").textContent = number;
  checkoutForm.hidden = true;
  document.querySelector("#orderConfirmation").hidden = false;
  state.cart = [];
  renderCart();
});

document.querySelector("#finishCheckout").addEventListener("click", () => {
  closeCheckout();
  checkoutForm.reset();
  checkoutForm.querySelectorAll(".invalid").forEach((field) => field.classList.remove("invalid"));
  checkoutForm.querySelectorAll(".field-error").forEach((error) => error.textContent = "");
  document.querySelector("#couponCodeMessage").textContent = "";
});

const modal = document.querySelector("#infoModal");
const modalContent = document.querySelector("#modalContent");
const modalTitle = document.querySelector("#modalTitle");
const modalTexts = {
  delivery: ["Informacion de entrega", "Actualmente realizamos entregas unicamente dentro del municipio de Holguín. El costo y el plazo se confirman al realizar el pedido."],
  contact: ["Contacto", "Puedes escribirnos al +53 5000 0000 o a hola@yulishop.cu para recibir ayuda con tu compra."],
  account: ["Mi cuenta", "El acceso a cuentas esta reservado para gestores y administradores. Los clientes pueden comprar sin iniciar sesion."],
  orders: ["Mis pedidos", "En la siguiente etapa podras consultar el estado de tu encargo con tu numero de pedido."]
};

document.querySelectorAll("[data-open-modal]").forEach((button) => {
  button.addEventListener("click", () => {
    const [title, content] = modalTexts[button.dataset.openModal];
    modalTitle.textContent = title;
    modalContent.textContent = content;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  });
});

document.querySelectorAll("[data-close-modal]").forEach((element) => {
  element.addEventListener("click", () => {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  });
});

document.querySelector("#newsletterForm").addEventListener("submit", (event) => {
  event.preventDefault();
  showToast("Numero registrado correctamente");
  event.target.reset();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
    closeProductModal();
    closeCheckout();
    setMobileMenu(false);
    modal.classList.remove("open");
  }
});

renderProducts();
renderCart();
lucide.createIcons();
observeRevealItems();
