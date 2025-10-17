
const productList = document.getElementById("product-list");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotalPrice = document.getElementById("cart-total-price");
const emptyCartMsg = document.getElementById("empty-cart");
const cartTotal = document.querySelector(".cart-total");

let cart = {};

async function loadProducts() {
  const res = await fetch("data.json");
  const data = await res.json();
  renderProducts(data);
}

// Render products to page
//one card per dessert with:image,category,name,price,“Add to Cart” button
function renderProducts(products) {
  productList.innerHTML = "";
  products.forEach((item) => {
    const card = document.createElement("div");
    card.classList.add("product-card");
    card.innerHTML = `
      <picture>
        <source media="(max-width: 600px)" srcset="${item.image.mobile}">
        <source media="(max-width: 900px)" srcset="${item.image.tablet}">
        <img src="${item.image.desktop}" alt="${item.name}">
      </picture>
      <div class="product-info">
        <p class="category">${item.category}</p>
        <h3 class="name">${item.name}</h3>
        <p class="price">$${item.price.toFixed(2)}</p>
        <button class="add-btn" data-name="${item.name}" data-price="${item.price}" data-thumb="${item.image.thumbnail}">
          Add to Cart
        </button>
      </div>
    `;
    productList.appendChild(card);
  });
}

function updateCartDisplay() {
  cartItems.innerHTML = "";
  const entries = Object.entries(cart);
  if (entries.length === 0) {
    emptyCartMsg.classList.remove("hidden");
    cartTotal.classList.add("hidden");
  } else {
    emptyCartMsg.classList.add("hidden");
    cartTotal.classList.remove("hidden");
    let total = 0;
    entries.forEach(([name, { price, qty }]) => {
      const li = document.createElement("li");
      li.innerHTML = `
        ${qty}x ${name}
        <span>$${(price * qty).toFixed(2)}</span>
      `;
      cartItems.appendChild(li);
      total += price * qty;
    });
    cartCount.textContent = entries.reduce((sum, [, { qty }]) => sum + qty, 0);
    cartTotalPrice.textContent = `$${total.toFixed(2)}`;
  }
}
productList.addEventListener("click", (e) => {
  if (e.target.classList.contains("add-btn")) {
    const name = e.target.dataset.name;
    const price = parseFloat(e.target.dataset.price);
    const thumb = e.target.dataset.thumb;
    if (!cart[name]) cart[name] = { price, qty: 1, thumb };
    else cart[name].qty++;
    updateCartDisplay();
  }
});
document.getElementById("confirm-order").addEventListener("click", () => {
  const modal = document.getElementById("order-modal");
  const summaryList = document.getElementById("order-summary");
  const orderTotalEl = document.getElementById("order-total");

  summaryList.innerHTML = "";
  let total = 0;

  Object.entries(cart).forEach(([name, { price, qty, thumb }]) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div class="item-info">
        <img src="${thumb}" alt="${name}">
        <div>
          <p><strong>${name}</strong></p>
          <small>${qty}x @ $${price.toFixed(2)}</small>
        </div>
      </div>
      <strong>$${(price * qty).toFixed(2)}</strong>
    `;
    summaryList.appendChild(li);
    total += price * qty;
  });

  orderTotalEl.textContent = `$${total.toFixed(2)}`;
  modal.classList.remove("hidden");
});


document.getElementById("new-order-btn").addEventListener("click", () => {
  document.getElementById("order-modal").classList.add("hidden");
  cart = {};
  updateCartDisplay();
});

loadProducts();
