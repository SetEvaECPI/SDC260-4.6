/*
    Author: Seth Evans
    Date: 25 August 2026
    Purpose: Displays craft products and manages the shopping cart, product stock,
             local storage, session storage, cookies, and checkout behavior.
*/

/* =========================================
     PRODUCT DATA
========================================= */

const products = [
    {
        id: 1,
        name: "Hand-Poured Candle",
        description: "A cozy handmade candle poured in small batches.",
        price: 18.99,
        stock: 5,
        image: "images/candle.png",
        alt: "Hand-poured craft candle"
    },
    {
        id: 2,
        name: "Macrame Wall Hanging",
        description: "A hand-knotted macrame decoration for a warm, natural look.",
        price: 32.99,
        stock: 4,
        image: "images/macrame.png",
        alt: "Handmade macrame wall hanging"
    },
    {
        id: 3,
        name: "Ceramic Mug",
        description: "A handcrafted ceramic mug for coffee, tea, or cocoa.",
        price: 21.99,
        stock: 6,
        image: "images/mug.png",
        alt: "Handmade ceramic mug"
    },
    {
        id: 4,
        name: "Knitted Scarf",
        description: "A soft handmade scarf designed for cool-weather comfort.",
        price: 27.99,
        stock: 3,
        image: "images/scarf.png",
        alt: "Hand-knitted scarf"
    },
    {
        id: 5,
        name: "Wooden Bookmark",
        description: "A lightweight handmade bookmark with a natural wood finish.",
        price: 9.99,
        stock: 8,
        image: "images/bookmark.png",
        alt: "Handmade wooden bookmark"
    },
    {
        id: 6,
        name: "Craft Coaster Set",
        description: "A coordinated set of handmade coasters for tables and desks.",
        price: 16.99,
        stock: 5,
        image: "images/coasters.png",
        alt: "Set of handmade coasters"
    }
];

/* =========================================
     DOM REFERENCES
========================================= */

const productGrid = document.getElementById("product-grid");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const headerCartCount = document.getElementById("header-cart-count");
const cartTotal = document.getElementById("cart-total");
const clearCartBtn = document.getElementById("clear-cart-btn");
const checkoutBtn = document.getElementById("checkout-btn");
const sessionCount = document.getElementById("session-count");
const lastPurchased = document.getElementById("last-purchased");
const tooltip = document.getElementById("mouse-tooltip");
const successMessage = document.getElementById("success-message");

/* =========================================
     BROWSER STORAGE
========================================= */

let cart = JSON.parse(localStorage.getItem("craftCart")) || [];
let itemsAddedThisSession = Number(sessionStorage.getItem("itemsAddedThisSession")) || 0;

function saveCart() {
    localStorage.setItem("craftCart", JSON.stringify(cart));
}

function saveSessionCount() {
    sessionStorage.setItem("itemsAddedThisSession", itemsAddedThisSession);
}

/* =========================================
     HELPERS
========================================= */

function getCartQuantity(productId) {
    const item = cart.find((cartItem) => cartItem.id === productId);
    return item ? item.quantity : 0;
}

function getAvailableStock(product) {
    return Math.max(0, product.stock - getCartQuantity(product.id));
}

function getCookie(name) {
    const cookies = document.cookie.split(";");

    for (const cookie of cookies) {
        const [cookieName, ...valueParts] = cookie.trim().split("=");
        if (cookieName === name) {
            return decodeURIComponent(valueParts.join("="));
        }
    }

    return "";
}

function setLastPurchaseCookie(productNames) {
    const value = encodeURIComponent(productNames.join(", "));
    document.cookie = `lastPurchased=${value}; max-age=2592000; path=/; SameSite=Lax`;
}

function displayLastPurchase() {
    const previousPurchase = getCookie("lastPurchased");
    lastPurchased.textContent = previousPurchase
        ? `Last purchased: ${previousPurchase}`
        : "No previous purchase recorded.";
}

function showSuccessMessage(productName) {
    successMessage.textContent = `${productName} added to cart.`;
    successMessage.classList.add("show");

    // Visual indication: the cart count briefly bounces and a success message appears.
    headerCartCount.classList.remove("cart-flash");
    void headerCartCount.offsetWidth;
    headerCartCount.classList.add("cart-flash");

    setTimeout(() => {
        successMessage.classList.remove("show");
    }, 1200);
}

/* =========================================
     RENDER PRODUCTS
========================================= */

function renderProducts() {
    productGrid.innerHTML = "";

    products.forEach((product) => {
        const availableStock = getAvailableStock(product);
        const isOutOfStock = availableStock === 0;
        const card = document.createElement("article");

        card.className = `product-card${isOutOfStock ? " out-of-stock" : ""}`;
        card.dataset.id = product.id;

        card.innerHTML = `
            <img src="${product.image}" alt="${product.alt}">
            <div class="product-content">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <p class="price">$${product.price.toFixed(2)}</p>
                <p class="stock">Available Stock: <span>${availableStock}</span></p>
                <button class="add-btn" data-id="${product.id}" ${isOutOfStock ? "disabled" : ""}>
                    ${isOutOfStock ? "Out of Stock" : "Add to Cart"}
                </button>
            </div>
        `;

        if (isOutOfStock) {
            card.addEventListener("mouseenter", () => tooltip.classList.add("show"));
            card.addEventListener("mousemove", (event) => {
                tooltip.style.left = `${event.clientX + 14}px`;
                tooltip.style.top = `${event.clientY + 14}px`;
            });
            card.addEventListener("mouseleave", () => tooltip.classList.remove("show"));
        }

        productGrid.appendChild(card);
    });
}

/* =========================================
     RENDER CART
========================================= */

function renderCart() {
    cartItems.innerHTML = "";

    let totalItems = 0;
    let totalCost = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is empty.</p>";
    } else {
        cart.forEach((item) => {
            totalItems += item.quantity;
            totalCost += item.price * item.quantity;

            const product = products.find((entry) => entry.id === item.id);
            const availableStock = product ? getAvailableStock(product) : 0;
            const cartItem = document.createElement("article");
            cartItem.classList.add("cart-item");

            cartItem.innerHTML = `
                <h3>${item.name}</h3>
                <p>$${item.price.toFixed(2)} each</p>
                <div class="quantity-controls">
                    <button class="decrease-btn" data-id="${item.id}" aria-label="Decrease ${item.name} quantity">-</button>
                    <span>${item.quantity}</span>
                    <button class="increase-btn" data-id="${item.id}" aria-label="Increase ${item.name} quantity" ${availableStock === 0 ? "disabled" : ""}>+</button>
                </div>
                <button class="remove-btn" data-id="${item.id}">Remove Item</button>
            `;

            cartItems.appendChild(cartItem);
        });
    }

    cartCount.textContent = totalItems;
    headerCartCount.textContent = totalItems;
    cartTotal.textContent = `Total: $${totalCost.toFixed(2)}`;
    sessionCount.textContent = itemsAddedThisSession;
}

function refreshDisplay() {
    renderProducts();
    renderCart();
}

/* =========================================
     CART ACTIONS
========================================= */

function addToCart(id) {
    const product = products.find((item) => item.id === id);
    if (!product || getAvailableStock(product) <= 0) return;

    const existingItem = cart.find((item) => item.id === id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }

    itemsAddedThisSession += 1;
    saveCart();
    saveSessionCount();
    refreshDisplay();
    showSuccessMessage(product.name);
}

function changeQuantity(id, change) {
    const item = cart.find((entry) => entry.id === id);
    const product = products.find((entry) => entry.id === id);
    if (!item || !product) return;

    if (change > 0) {
        if (getAvailableStock(product) <= 0) return;
        item.quantity += 1;
        itemsAddedThisSession += 1;
        saveSessionCount();
    } else {
        item.quantity -= 1;
        if (item.quantity <= 0) {
            cart = cart.filter((entry) => entry.id !== id);
        }
    }

    saveCart();
    refreshDisplay();
}

function removeItem(id) {
    cart = cart.filter((item) => item.id !== id);
    saveCart();
    refreshDisplay();
}

function clearCart() {
    cart = [];
    saveCart();
    refreshDisplay();
}

/* =========================================
     EVENT HANDLERS
========================================= */

document.addEventListener("click", (event) => {
    const id = Number(event.target.dataset.id);

    if (event.target.classList.contains("add-btn")) {
        addToCart(id);
    }

    if (event.target.classList.contains("increase-btn")) {
        changeQuantity(id, 1);
    }

    if (event.target.classList.contains("decrease-btn")) {
        changeQuantity(id, -1);
    }

    if (event.target.classList.contains("remove-btn")) {
        removeItem(id);
    }
});

clearCartBtn.addEventListener("click", clearCart);

checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) {
        alert("Your cart is empty.");
        return;
    }

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalCost = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const purchasedProducts = cart.map((item) => item.name);

    setLastPurchaseCookie(purchasedProducts);

    alert(`Purchase Complete!\n\nTotal items purchased: ${totalItems}\nTotal cost: $${totalCost.toFixed(2)}`);

    cart = [];
    saveCart();
    displayLastPurchase();
    refreshDisplay();
});

/* =========================================
     INITIALIZE
========================================= */

saveSessionCount();
displayLastPurchase();
refreshDisplay();
