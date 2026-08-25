# متجر النخبة (Elite Store)

متجر إلكتروني تجريبي بصفحة واحدة (HTML/CSS/JS بدون أي مكتبات خارجية).

## التشغيل

افتح `index.html` في المتصفح مباشرة، أو شغّل خادماً محلياً:

```bash
python3 -m http.server 8000
# ثم افتح http://localhost:8000
```

## البنية

| الملف | الوصف |
| --- | --- |
| `index.html` | العلامات (Markup) فقط |
| `assets/css/styles.css` | كل التنسيقات |
| `assets/js/products.js` | بيانات المنتجات |
| `assets/js/utils.js` | الأدوات المشتركة (بطاقة المنتج، تنسيق السعر، الفلترة، الحسابات، التنبيهات) |
| `assets/js/app.js` | منطق التطبيق (السلة، البحث، التنقل، النماذج) |

## الأدوات المشتركة

جميع الأجزاء المتكررة موحّدة في `assets/js/utils.js`:

- `renderProductCard` / `renderProductGrid` / `renderBadge` / `renderRating` / `renderPrice`
- `filterProducts({ category, term })` للبحث والتصفية معاً
- `formatPrice` لعرض الأسعار بالريال
- `calculateTotals` لحساب المجموع والشحن والخصم
- `byId` / `queryAll` / `renderInto` / `toggleDisplay` / `setActive`
- `showToast` / `showSuccessMessage`
