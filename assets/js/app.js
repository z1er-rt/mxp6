// حالة التطبيق
let cart = [];
let selectedPayment = '';
let currentCategory = 'all';
let discountRate = 0;

// عرض المنتجات (الشبكة + البحث يستخدمان نفس الأدوات المشتركة)
function refreshProducts() {
    const term = byId('searchInput') ? byId('searchInput').value : '';
    renderProductGrid(filterProducts({ category: currentCategory, term }));
}

function filterCategory(category, button) {
    currentCategory = category;
    setActive('.category-btn', button);
    refreshProducts();
}

function searchProducts() {
    refreshProducts();
}

// السلة
function addToCart(productId) {
    const product = products.find((p) => p.id === productId);
    if (!product) {
        return;
    }
    const existingItem = cart.find((item) => item.id === productId);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    updateCart();
    showToast('تم إضافة المنتج للسلة بنجاح');
}

function changeQuantity(productId, delta) {
    const item = cart.find((entry) => entry.id === productId);
    if (!item) {
        return;
    }
    item.quantity += delta;
    if (item.quantity < 1) {
        removeFromCart(productId);
        return;
    }
    updateCart();
}

function increaseQuantity(productId) {
    changeQuantity(productId, 1);
}

function decreaseQuantity(productId) {
    changeQuantity(productId, -1);
}

function removeFromCart(productId) {
    cart = cart.filter((item) => item.id !== productId);
    updateCart();
    showToast('تم حذف المنتج من السلة', '🗑️');
}

function clearCart() {
    cart = [];
    discountRate = 0;
    updateCart();
    showToast('تم مسح السلة', '🧺');
}

function updateCart() {
    byId('cartCount').textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
    displayCart();
}

function renderCartItem(item) {
    return `
        <div class="cart-item">
            <div class="item-info">
                <div class="item-image">${item.emoji}</div>
                <div class="item-details">
                    <h3>${item.name}</h3>
                    <p>${item.description}</p>
                </div>
            </div>
            <div style="display: flex; gap: 25px; align-items: center;">
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="decreaseQuantity(${item.id})">−</button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button class="quantity-btn" onclick="increaseQuantity(${item.id})">+</button>
                </div>
                <div class="item-price">${formatPrice(item.price * item.quantity)}</div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">🗑️</button>
            </div>
        </div>`;
}

function renderSummaryRow(label, value, valueClass = '') {
    return `
        <div class="summary-row">
            <span class="summary-label">${label}</span>
            <span class="summary-value ${valueClass}">${value}</span>
        </div>`;
}

function displayCart() {
    if (cart.length === 0) {
        renderInto(
            'cartItems',
            `<div class="empty-cart">
                <div class="empty-cart-icon">🛒</div>
                <h2>سلة التسوق فارغة</h2>
                <p>ابدأ بإضافة منتجات رائعة إلى سلتك الآن</p>
                <button class="btn" onclick="showPage('products')" style="margin-top: 25px;">
                    تصفح المنتجات 🚀
                </button>
            </div>`
        );
        toggleDisplay('checkoutForm', false);
        return;
    }

    const { subtotal, shipping, discount, total } = calculateTotals(cart, discountRate);

    renderInto(
        'cartItems',
        `<div class="cart-header">
            <h2 style="font-size: 28px;">🛍️ المنتجات (${cart.length})</h2>
            <button class="remove-btn" onclick="clearCart()">مسح السلة</button>
        </div>
        ${cart.map(renderCartItem).join('')}
        <div class="cart-summary">
            <div class="promo-code">
                <input type="text" placeholder="أدخل كود الخصم (SAVE20)" id="promoInput">
                <button onclick="applyPromo()">تطبيق</button>
            </div>
            ${renderSummaryRow('المجموع الفرعي:', formatPrice(subtotal))}
            ${renderSummaryRow('الشحن:', shipping === 0 ? 'مجاني 🎉' : formatPrice(shipping))}
            ${discount > 0 ? renderSummaryRow('الخصم:', `- ${formatPrice(discount)}`, 'discount-value') : ''}
            ${renderSummaryRow('المجموع الكلي:', formatPrice(total), 'total-price')}
            ${
                subtotal < FREE_SHIPPING_THRESHOLD
                    ? `<p style="text-align: center; margin-top: 15px; opacity: 0.9;">💡 أضف ${formatPrice(
                          FREE_SHIPPING_THRESHOLD - subtotal
                      )} للحصول على شحن مجاني</p>`
                    : ''
            }
        </div>`
    );
    toggleDisplay('checkoutForm', true);
}

function applyPromo() {
    const input = byId('promoInput');
    const code = input ? input.value.trim().toUpperCase() : '';
    const rate = PROMO_CODES[code];
    if (!rate) {
        showToast('كود الخصم غير صالح', '⚠️');
        return;
    }
    discountRate = rate;
    displayCart();
    showToast(`تم تطبيق خصم ${rate * 100}%`, '🎁');
}

// المفضلة والعرض السريع
function toggleWishlist(button, productId) {
    const product = products.find((p) => p.id === productId);
    const isActive = button.classList.toggle('active');
    button.textContent = isActive ? '❤️' : '🤍';
    showToast(
        isActive ? `تم إضافة ${product.name} للمفضلة` : `تم حذف ${product.name} من المفضلة`,
        isActive ? '❤️' : '🤍'
    );
}

function quickView(productId) {
    const product = products.find((p) => p.id === productId);
    if (!product) {
        return;
    }
    renderInto(
        'modalContent',
        `<div class="product-image" style="cursor: default;">${product.emoji}</div>
        <h2 style="margin-bottom: 15px;">${product.name}</h2>
        ${renderRating(product)}
        <p style="color: #666; line-height: 1.7; margin-bottom: 25px;">${product.description}</p>
        <div class="product-footer">
            ${renderPrice(product)}
            <button class="add-to-cart" onclick="addToCart(${product.id}); closeModal();">
                أضف للسلة 🛒
            </button>
        </div>`
    );
    byId('quickViewModal').classList.add('active');
}

function closeModal() {
    byId('quickViewModal').classList.remove('active');
}

// التنقل بين الصفحات
function showPage(pageId) {
    setActive('.page', byId(pageId));
    setActive('.nav-link', document.querySelector(`.nav-link[data-page="${pageId}"]`));
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// النماذج
function selectPayment(element, method) {
    selectedPayment = method;
    setActive('.payment-method', element, 'selected');
}

function submitOrder(event) {
    event.preventDefault();
    if (!selectedPayment) {
        showToast('اختر طريقة الدفع أولاً', '⚠️');
        return;
    }
    const { total } = calculateTotals(cart, discountRate);
    showSuccessMessage(
        'successMessage',
        `🎉 تم إرسال طلبك بنجاح! الإجمالي: ${formatPrice(total)} — سنتواصل معك قريباً`
    );
    event.target.reset();
    setActive('.payment-method', null, 'selected');
    selectedPayment = '';
    cart = [];
    discountRate = 0;
    updateCart();
}

function submitContact(event) {
    event.preventDefault();
    showSuccessMessage('contactSuccess', '✅ تم إرسال رسالتك بنجاح! سنرد عليك خلال 24 ساعة');
    event.target.reset();
}

// التهيئة
document.addEventListener('DOMContentLoaded', () => {
    queryAll('.nav-link').forEach((link) => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            showPage(link.dataset.page);
        });
    });

    byId('quickViewModal').addEventListener('click', (event) => {
        if (event.target.id === 'quickViewModal') {
            closeModal();
        }
    });

    refreshProducts();
    updateCart();
});
