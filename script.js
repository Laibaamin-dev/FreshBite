const menu = [
  { id: 1, name: "Classic Smash Burger", price: 1250, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=160&q=75" },
  { id: 2, name: "Italian Pepperoni Pizza", price: 1850, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=160&q=75" },
  { id: 3, name: "Crispy Chicken Burger", price: 1050, image: "https://images.unsplash.com/photo-1553979459-d2229ba7433a?auto=format&fit=crop&w=160&q=75" },
  { id: 4, name: "Loaded Golden Fries", price: 650, image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=160&q=75" },
  { id: 5, name: "Garden Veggie Pizza", price: 1650, image: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=160&q=75" },
  { id: 6, name: "Fresh Berry Cooler", price: 550, image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=160&q=75" }
];

const cart = new Map();
const cartOverlay = document.getElementById("cartOverlay");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const money = amount => `Rs. ${amount.toLocaleString("en-PK")}`;

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function addToCart(id) {
  cart.set(id, (cart.get(id) || 0) + 1);
  renderCart();
  const item = menu.find(food => food.id === id);
  showToast(`${item.name} added to your cart`);
}

function changeQuantity(id, change) {
  const next = (cart.get(id) || 0) + change;
  if (next <= 0) cart.delete(id);
  else cart.set(id, next);
  renderCart();
}

function renderCart() {
  const totalItems = [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
  const subtotal = [...cart.entries()].reduce((sum, [id, quantity]) => {
    const item = menu.find(food => food.id === id);
    return sum + item.price * quantity;
  }, 0);
  const delivery = subtotal === 0 || subtotal >= 2500 ? 0 : 150;
  cartCount.textContent = totalItems;
  document.getElementById("cartSubtotal").textContent = money(subtotal);
  document.getElementById("deliveryFee").textContent = delivery ? money(delivery) : "Free";
  document.getElementById("cartTotal").textContent = money(subtotal + delivery);

  if (cart.size === 0) {
    cartItems.innerHTML = `<div class="empty-cart">🛍️<strong>Your cart is empty</strong><span>Add something delicious from our menu.</span></div>`;
    return;
  }

  cartItems.innerHTML = [...cart.entries()].map(([id, quantity]) => {
    const item = menu.find(food => food.id === id);
    return `<div class="cart-item">
      <img src="${item.image}" alt="">
      <div><h4>${item.name}</h4><small>${money(item.price)} each</small>
        <div class="quantity-controls">
          <button type="button" data-change="-1" data-id="${id}" aria-label="Decrease ${item.name} quantity">−</button>
          <span>${quantity}</span>
          <button type="button" data-change="1" data-id="${id}" aria-label="Increase ${item.name} quantity">+</button>
        </div>
      </div>
      <span class="cart-item-price">${money(item.price * quantity)}</span>
    </div>`;
  }).join("");
}

function openCart() {
  cartOverlay.classList.add("open");
  cartOverlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeCart() {
  cartOverlay.classList.remove("open");
  cartOverlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.querySelectorAll(".add-button").forEach(button => {
  button.addEventListener("click", () => addToCart(Number(button.dataset.id)));
});
document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
document.getElementById("cartBackdrop").addEventListener("click", closeCart);
cartItems.addEventListener("click", event => {
  const button = event.target.closest("button[data-change]");
  if (button) changeQuantity(Number(button.dataset.id), Number(button.dataset.change));
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeCart();
});

document.querySelectorAll(".filter-chip").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter-chip").forEach(chip => chip.classList.remove("selected"));
    button.classList.add("selected");
    const filter = button.dataset.filter;
    document.querySelectorAll(".food-card").forEach(card => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    });
  });
});

document.getElementById("contactForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();
  const feedback = document.getElementById("formFeedback");
  const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!name || !email || !message) {
    feedback.style.color = "#c34e32";
    feedback.textContent = "Please complete all fields before sending.";
    return;
  }
  if (!emailIsValid) {
    feedback.style.color = "#c34e32";
    feedback.textContent = "Please enter a valid email address.";
    return;
  }
  feedback.style.color = "#52664d";
  feedback.textContent = "Thanks! Your message has been checked. This demo form does not send messages yet.";
  event.target.reset();
});

document.getElementById("checkoutButton").addEventListener("click", () => {
  if (cart.size === 0) showToast("Your cart is empty. Add an item first.");
  else showToast("Demo checkout: connect a backend to accept orders.");
});
document.getElementById("menuToggle").addEventListener("click", () => {
  const links = document.getElementById("navLinks");
  const isOpen = links.classList.toggle("open");
  document.getElementById("menuToggle").setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", () => {
    document.getElementById("navLinks").classList.remove("open");
    document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
  });
});
document.getElementById("year").textContent = new Date().getFullYear();
renderCart();
