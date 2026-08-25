// أدوات مشتركة يستخدمها كل الصفحات

const CURRENCY = 'ريال';
const FREE_SHIPPING_THRESHOLD = 200;
const SHIPPING_COST = 30;
const PROMO_CODES = { SAVE20: 0.2 };

const byId = (id) => document.getElementById(id);
const queryAll = (selector) => Array.from(document.querySelectorAll(selector));

function formatPrice(amount) {
    return `${amount} ${CURRENCY}`;
}

// تفعيل عنصر واحد فقط داخل مجموعة (الفئات، طرق الدفع، روابط التنقل)
function setActive(selector, element, className = 'active') {
    queryAll(selector).forEach((item) => item.classList.remove(className));
    if (element) {
        element.classList.add(className);
    }
}

function renderInto(id, html) {
    const container = byId(id);
    if (container) {
        container.innerHTML = html;
    }
}

function toggleDisplay(id, visible) {
    const element = byId(id);
    if (element) {
        element.style.display = visible ? '' : 'none';
    }
}

function showToast(message, icon = '✅', duration = 2500) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${message}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), duration);
}

function showSuccessMessage(id, message, duration = 5000) {
    const element = byId(id);
    if (!element) {
        return;
    }
    element.innerHTML = message;
    element.classList.add('show');
    setTimeout(() => element.classList.remove('show'), duration);
}

function filterProducts({ category = 'all', term = '' } = {}) {
    const search = term.trim().toLowerCase();
    return products.filter((product) => {
        const matchesCategory = category === 'all' || product.category === category;
        const matchesSearch =
            !search ||
            product.name.toLowerCase().includes(search) ||
            product.description.toLowerCase().includes(search);
        return matchesCategory && matchesSearch;
    });
}

function renderRating(product) {
    return `
        <div class="product-rating">
            <span class="stars">${'⭐'.repeat(product.rating)}</span>
            <span class="rating-count">(${product.reviews} تقييم)</span>
        </div>`;
}

function renderBadge(product) {
    if (!product.badge) {
        return '';
    }
    const variant = product.badge === 'جديد' ? 'new' : 'sale';
    return `<div class="product-badge ${variant}">${product.badge}</div>`;
}

function renderPrice(product) {
    const oldPrice = product.oldPrice ? `<div class="price-old">${formatPrice(product.oldPrice)}</div>` : '';
    return `
        <div class="product-price">
            <div class="price-current">${formatPrice(product.price)}</div>
            ${oldPrice}
        </div>`;
}

// بطاقة المنتج المشتركة بين شبكة المنتجات ونتائج البحث
function renderProductCard(product) {
    return `
        <div class="product-card" data-category="${product.category}">
            <button class="wishlist-btn" onclick="toggleWishlist(this, ${product.id})">🤍</button>
            ${renderBadge(product)}
            <div class="product-image" onclick="quickView(${product.id})">${product.emoji}</div>
            <div class="product-title">${product.name}</div>
            ${renderRating(product)}
            <div class="product-description">${product.description}</div>
            <div class="product-footer">
                ${renderPrice(product)}
                <button class="add-to-cart" onclick="addToCart(${product.id})">
                    أضف 🛒
                </button>
            </div>
        </div>`;
}

function renderProductGrid(list) {
    if (!list.length) {
        renderInto(
            'productsGrid',
            `<div class="empty-cart">
                <div class="empty-cart-icon">🔍</div>
                <h2>لا توجد نتائج</h2>
                <p>جرّب كلمة بحث أخرى أو فئة مختلفة</p>
            </div>`
        );
        return;
    }
    renderInto('productsGrid', list.map(renderProductCard).join(''));
}

function calculateTotals(items, discountRate = 0) {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal > FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_COST;
    const discount = Math.round(subtotal * discountRate);
    return { subtotal, shipping, discount, total: subtotal + shipping - discount };
}
