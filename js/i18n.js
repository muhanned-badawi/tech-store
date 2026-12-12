// Interface translations. Shop content (product names etc.) is stored per language in the data itself.

const dict = {
  en: {
    // general
    home: 'Home', shop: 'Shop', cart: 'Cart', checkout: 'Checkout', myOrders: 'My orders', admin: 'Admin',
    search: 'Search', searchPlaceholder: 'Search phones, laptops, accessories…', all: 'All',
    save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', add: 'Add', close: 'Close', back: 'Back',
    yes: 'Yes', no: 'No', loading: 'Loading…', retry: 'Try again', copy: 'Copy', copied: 'Copied',
    optional: 'optional', required: 'Required', saved: 'Saved', deleted: 'Deleted', refresh: 'Refresh',
    language: 'Language', theme: 'Theme', light: 'Light', dark: 'Dark', switchLang: 'العربية',
    errorGeneric: 'Something went wrong. Please try again.', notFound: 'Page not found',
    demoBanner: 'Demo mode: data is saved only in this browser. Add your Firebase settings to go live.',
    // storefront
    heroTitle: 'Upgrade your tech today', heroCta: 'Shop now', featured: 'Featured',
    categories: 'Categories', allProducts: 'All products', results: '{n} products', noResults: 'No products match your search.',
    sortBy: 'Sort by', sortFeatured: 'Featured', sortPriceAsc: 'Price: low to high', sortPriceDesc: 'Price: high to low', sortName: 'Name',
    in_stock: 'In stock', low_stock: 'Only a few left', out_of_stock: 'Out of stock',
    addToCart: 'Add to cart', added: 'Added to cart', buyNow: 'Buy now', quantity: 'Quantity',
    description: 'Description', category: 'Category', related: 'You may also like', productNotFound: 'This product is not available.',
    trustPay: 'Pay with Bankak, Fawry or O Cash', trustVerify: 'Every payment is verified by our team', trustDelivery: 'Delivery to your area',
    // cart
    cartEmpty: 'Your cart is empty', cartEmptyHint: 'Browse our products and add what you like.', continueShopping: 'Continue shopping',
    remove: 'Remove', subtotal: 'Subtotal', deliveryFee: 'Delivery fee', total: 'Total', proceedCheckout: 'Proceed to checkout',
    itemUnavailable: 'No longer available — please remove it', items: 'Items', free: 'Free', chooseLocationForFee: 'Choose a location',
    // checkout
    contactDetails: 'Your details', fullName: 'Full name', phone: 'Phone number', email: 'Email',
    deliveryLocation: 'Delivery location', address: 'Address details', addressHint: 'Neighborhood, street, nearby landmark',
    notes: 'Delivery notes', notesHint: 'Best time to call, special instructions…',
    paymentMethod: 'Payment method', payInstructions: 'How to pay', accountDetails: 'Payment details', amountToPay: 'Amount to pay',
    uploadReceipt: 'Upload payment receipt', receiptHint: 'Photo (JPG, PNG, WEBP) or PDF. PDF max 700 KB.',
    dropFile: 'Tap to choose a file, or drag it here', changeFile: 'Change file',
    confirmPaid: 'I have sent the payment and uploaded the correct receipt.',
    placeOrder: 'Place order', placing: 'Submitting your order…', orderSummary: 'Order summary',
    verifyNotice: 'Your order will be marked "Awaiting payment verification" until our team reviews your receipt.',
    noPaymentMethods: 'No payment methods are available right now.', noLocations: 'No delivery locations are available right now.',
    // validation
    errName: 'Please enter your full name.', errPhone: 'Please enter a valid phone number.', errEmail: 'Please enter a valid email or leave it empty.',
    errAddress: 'Please enter your address details.', errLocation: 'Please choose a delivery location.', errPayment: 'Please choose a payment method.',
    errReceipt: 'Please upload your payment receipt.', errReceiptType: 'Only images (JPG, PNG, WEBP) or PDF files are allowed.',
    errReceiptSize: 'The file is too large.', errPdfSize: 'PDF files must be 700 KB or smaller. Try a screenshot instead.',
    errConfirm: 'Please confirm that you have sent the payment.', errCartChanged: 'Some items in your cart are no longer available. Please review your cart.',
    errFixFields: 'Please fix the highlighted fields.',
    // order status
    orderPlaced: 'Thank you! Your order has been received.', orderNumber: 'Order number', orderDate: 'Order date',
    awaitingTitle: 'Awaiting payment verification', awaitingText: 'We will review your payment receipt shortly. Keep your order number to check the status anytime.',
    status: 'Status', paymentStatus: 'Payment proof',
    awaiting_payment: 'Awaiting payment', payment_confirmed: 'Payment confirmed', preparing: 'Preparing',
    out_for_delivery: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled',
    pending: 'Under review', accepted: 'Accepted', rejected: 'Rejected',
    rejectedHelp: 'Your payment proof was not accepted. Please contact us.', noteFromShop: 'Note from the shop',
    trackOrder: 'Track an order', trackHint: 'Enter the order number you received after checkout.', track: 'Track',
    orderNotFound: 'We could not find an order with this number.', noSavedOrders: 'Orders you place on this device will appear here.',
    viewOrder: 'View order', contactUs: 'Contact us',
    // admin
    adminLogin: 'Admin sign in', password: 'Password', signIn: 'Sign in', signOut: 'Sign out', signingIn: 'Signing in…',
    loginError: 'Incorrect email or password.', notAdmin: 'This account does not have admin access.',
    demoLoginHint: 'Demo mode: use any email with password admin123',
    dashboard: 'Overview', orders: 'Orders', products: 'Products', deliveryLocations: 'Delivery locations', paymentMethods: 'Payment methods', settings: 'Shop settings',
    newOrders: 'Awaiting review', totalOrders: 'Total orders', revenueConfirmed: 'Confirmed sales', productsCount: 'Products',
    starterTitle: 'Your shop is empty', starterText: 'Install sample categories, products, delivery locations and payment methods (Bankak, Fawry, O Cash). You can edit or delete everything afterwards.',
    installStarter: 'Install starter data', installed: 'Starter data installed',
    filterStatus: 'Filter by status', allStatuses: 'All statuses', searchOrders: 'Search name, phone or order number',
    customer: 'Customer', date: 'Date', noOrders: 'No orders yet.', orderDetails: 'Order details',
    paymentProof: 'Payment proof', openPdf: 'Open PDF', openImage: 'Open full size', receiptLoadError: 'Could not load the receipt.',
    reviewProof: 'Review payment proof', acceptProof: 'Accept proof', rejectProof: 'Reject proof', reviewNote: 'Note to the customer (optional)',
    reviewedBy: 'Reviewed by', updateStatus: 'Order status', saveChanges: 'Save changes',
    priceCheckOk: 'Item prices match current product prices.', priceCheckWarn: 'Warning: the subtotal differs from current product prices ({amount}). Check before confirming.',
    callCustomer: 'Call', whatsappCustomer: 'WhatsApp',
    addProduct: 'Add product', editProduct: 'Edit product', nameAr: 'Name (Arabic)', nameEn: 'Name (English)',
    descAr: 'Description (Arabic)', descEn: 'Description (English)', price: 'Price', comparePrice: 'Old price (shows a discount)',
    stockStatus: 'Stock status', photo: 'Photo', uploadPhoto: 'Upload photo', removePhoto: 'Remove photo', photoUrl: 'or paste an image link',
    visible: 'Visible', hidden: 'Hidden', hide: 'Hide', show: 'Show', featuredProduct: 'Show in featured',
    confirmDelete: 'Delete "{name}"? This cannot be undone.', noProducts: 'No products yet.', noCategory: 'No category',
    addCategory: 'Add category', categoryName: 'Category', manageCategories: 'Categories',
    addLocation: 'Add location', editLocation: 'Edit location', fee: 'Delivery fee', enabled: 'Enabled', disabled: 'Disabled',
    enable: 'Enable', disable: 'Disable', noItems: 'Nothing here yet.',
    addPaymentMethod: 'Add payment method', editPaymentMethod: 'Edit payment method', displayNameAr: 'Display name (Arabic)', displayNameEn: 'Display name (English)',
    instructionsAr: 'Instructions (Arabic)', instructionsEn: 'Instructions (English)', detailsLabel: 'Account / payment details', detailsHint: 'Account name, number, wallet number… shown to customers at checkout.',
    shopNameAr: 'Shop name (Arabic)', shopNameEn: 'Shop name (English)', taglineAr: 'Tagline (Arabic)', taglineEn: 'Tagline (English)',
    currencyAr: 'Currency (Arabic)', currencyEn: 'Currency (English)', whatsapp: 'WhatsApp number', shopAddressAr: 'Shop address (Arabic)', shopAddressEn: 'Shop address (English)',
    sortOrder: 'Display order', icon: 'Icon', fillBothNames: 'Please enter the name in Arabic and English.', invalidPrice: 'Please enter a valid price.',
    imageTooLarge: 'Image is too large. Please choose a smaller one.'
  },
  ar: {
    home: 'الرئيسية', shop: 'المتجر', cart: 'السلة', checkout: 'إتمام الطلب', myOrders: 'طلباتي', admin: 'الإدارة',
    search: 'بحث', searchPlaceholder: 'ابحث عن هواتف، لابتوبات، إكسسوارات…', all: 'الكل',
    save: 'حفظ', cancel: 'إلغاء', delete: 'حذف', edit: 'تعديل', add: 'إضافة', close: 'إغلاق', back: 'رجوع',
    yes: 'نعم', no: 'لا', loading: 'جارٍ التحميل…', retry: 'حاول مجددًا', copy: 'نسخ', copied: 'تم النسخ',
    optional: 'اختياري', required: 'مطلوب', saved: 'تم الحفظ', deleted: 'تم الحذف', refresh: 'تحديث',
    language: 'اللغة', theme: 'المظهر', light: 'فاتح', dark: 'داكن', switchLang: 'English',
    errorGeneric: 'حدث خطأ ما. يرجى المحاولة مرة أخرى.', notFound: 'الصفحة غير موجودة',
    demoBanner: 'وضع تجريبي: البيانات محفوظة في هذا المتصفح فقط. أضف إعدادات Firebase لتشغيل المتجر فعليًا.',
    heroTitle: 'جدّد أجهزتك اليوم', heroCta: 'تسوّق الآن', featured: 'منتجات مميزة',
    categories: 'الأقسام', allProducts: 'كل المنتجات', results: '{n} منتج', noResults: 'لا توجد منتجات مطابقة لبحثك.',
    sortBy: 'ترتيب حسب', sortFeatured: 'المميزة', sortPriceAsc: 'السعر: من الأقل للأعلى', sortPriceDesc: 'السعر: من الأعلى للأقل', sortName: 'الاسم',
    in_stock: 'متوفر', low_stock: 'كمية محدودة', out_of_stock: 'غير متوفر',
    addToCart: 'أضف إلى السلة', added: 'تمت الإضافة إلى السلة', buyNow: 'اشترِ الآن', quantity: 'الكمية',
    description: 'الوصف', category: 'القسم', related: 'قد يعجبك أيضًا', productNotFound: 'هذا المنتج غير متاح.',
    trustPay: 'ادفع عبر بنكك أو فوري أو أوكاش', trustVerify: 'نراجع كل عملية دفع بعناية', trustDelivery: 'توصيل إلى منطقتك',
    cartEmpty: 'سلتك فارغة', cartEmptyHint: 'تصفّح منتجاتنا وأضف ما يعجبك.', continueShopping: 'متابعة التسوق',
    remove: 'إزالة', subtotal: 'المجموع الفرعي', deliveryFee: 'رسوم التوصيل', total: 'الإجمالي', proceedCheckout: 'المتابعة لإتمام الطلب',
    itemUnavailable: 'لم يعد متوفرًا — يرجى إزالته', items: 'المنتجات', free: 'مجانًا', chooseLocationForFee: 'اختر المنطقة',
    contactDetails: 'بياناتك', fullName: 'الاسم الكامل', phone: 'رقم الهاتف', email: 'البريد الإلكتروني',
    deliveryLocation: 'منطقة التوصيل', address: 'تفاصيل العنوان', addressHint: 'الحي، الشارع، أقرب معلم',
    notes: 'ملاحظات التوصيل', notesHint: 'أفضل وقت للاتصال، تعليمات خاصة…',
    paymentMethod: 'طريقة الدفع', payInstructions: 'طريقة الدفع خطوة بخطوة', accountDetails: 'بيانات الدفع', amountToPay: 'المبلغ المطلوب',
    uploadReceipt: 'ارفع إشعار الدفع', receiptHint: 'صورة (JPG أو PNG أو WEBP) أو ملف PDF بحد أقصى 700 كيلوبايت.',
    dropFile: 'اضغط لاختيار ملف أو اسحبه إلى هنا', changeFile: 'تغيير الملف',
    confirmPaid: 'أؤكد أنني حوّلت المبلغ ورفعت الإشعار الصحيح.',
    placeOrder: 'تأكيد الطلب', placing: 'جارٍ إرسال طلبك…', orderSummary: 'ملخص الطلب',
    verifyNotice: 'ستظهر حالة طلبك «بانتظار التحقق من الدفع» حتى يراجع فريقنا إشعار الدفع.',
    noPaymentMethods: 'لا توجد طرق دفع متاحة حاليًا.', noLocations: 'لا توجد مناطق توصيل متاحة حاليًا.',
    errName: 'يرجى إدخال الاسم الكامل.', errPhone: 'يرجى إدخال رقم هاتف صحيح.', errEmail: 'يرجى إدخال بريد صحيح أو تركه فارغًا.',
    errAddress: 'يرجى إدخال تفاصيل العنوان.', errLocation: 'يرجى اختيار منطقة التوصيل.', errPayment: 'يرجى اختيار طريقة الدفع.',
    errReceipt: 'يرجى رفع إشعار الدفع.', errReceiptType: 'يُسمح فقط بالصور (JPG أو PNG أو WEBP) أو ملفات PDF.',
    errReceiptSize: 'حجم الملف كبير جدًا.', errPdfSize: 'يجب ألا يتجاوز ملف PDF ‏700 كيلوبايت. جرّب رفع لقطة شاشة بدلًا منه.',
    errConfirm: 'يرجى تأكيد أنك حوّلت المبلغ.', errCartChanged: 'بعض المنتجات في سلتك لم تعد متوفرة. يرجى مراجعة السلة.',
    errFixFields: 'يرجى تصحيح الحقول المحددة.',
    orderPlaced: 'شكرًا لك! تم استلام طلبك.', orderNumber: 'رقم الطلب', orderDate: 'تاريخ الطلب',
    awaitingTitle: 'بانتظار التحقق من الدفع', awaitingText: 'سنراجع إشعار الدفع قريبًا. احتفظ برقم الطلب لمتابعة الحالة في أي وقت.',
    status: 'الحالة', paymentStatus: 'إشعار الدفع',
    awaiting_payment: 'بانتظار الدفع', payment_confirmed: 'تم تأكيد الدفع', preparing: 'قيد التجهيز',
    out_for_delivery: 'في الطريق إليك', delivered: 'تم التوصيل', cancelled: 'ملغي',
    pending: 'قيد المراجعة', accepted: 'مقبول', rejected: 'مرفوض',
    rejectedHelp: 'لم يتم قبول إشعار الدفع. يرجى التواصل معنا.', noteFromShop: 'ملاحظة من المتجر',
    trackOrder: 'تتبّع طلب', trackHint: 'أدخل رقم الطلب الذي ظهر لك بعد إتمام الطلب.', track: 'تتبّع',
    orderNotFound: 'لم نعثر على طلب بهذا الرقم.', noSavedOrders: 'ستظهر هنا الطلبات التي تقدمها من هذا الجهاز.',
    viewOrder: 'عرض الطلب', contactUs: 'تواصل معنا',
    adminLogin: 'تسجيل دخول الإدارة', password: 'كلمة المرور', signIn: 'دخول', signOut: 'تسجيل الخروج', signingIn: 'جارٍ الدخول…',
    loginError: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.', notAdmin: 'هذا الحساب لا يملك صلاحية الإدارة.',
    demoLoginHint: 'وضع تجريبي: استخدم أي بريد مع كلمة المرور admin123',
    dashboard: 'نظرة عامة', orders: 'الطلبات', products: 'المنتجات', deliveryLocations: 'مناطق التوصيل', paymentMethods: 'طرق الدفع', settings: 'إعدادات المتجر',
    newOrders: 'بانتظار المراجعة', totalOrders: 'إجمالي الطلبات', revenueConfirmed: 'المبيعات المؤكدة', productsCount: 'المنتجات',
    starterTitle: 'متجرك فارغ', starterText: 'ثبّت أقسامًا ومنتجات ومناطق توصيل وطرق دفع (بنكك، فوري، أوكاش) كبداية. يمكنك تعديل أو حذف كل شيء لاحقًا.',
    installStarter: 'تثبيت البيانات المبدئية', installed: 'تم تثبيت البيانات المبدئية',
    filterStatus: 'تصفية حسب الحالة', allStatuses: 'كل الحالات', searchOrders: 'ابحث بالاسم أو الهاتف أو رقم الطلب',
    customer: 'العميل', date: 'التاريخ', noOrders: 'لا توجد طلبات بعد.', orderDetails: 'تفاصيل الطلب',
    paymentProof: 'إشعار الدفع', openPdf: 'فتح ملف PDF', openImage: 'فتح بالحجم الكامل', receiptLoadError: 'تعذّر تحميل الإشعار.',
    reviewProof: 'مراجعة إشعار الدفع', acceptProof: 'قبول الإشعار', rejectProof: 'رفض الإشعار', reviewNote: 'ملاحظة للعميل (اختياري)',
    reviewedBy: 'راجعه', updateStatus: 'حالة الطلب', saveChanges: 'حفظ التغييرات',
    priceCheckOk: 'أسعار المنتجات مطابقة للأسعار الحالية.', priceCheckWarn: 'تنبيه: المجموع الفرعي يختلف عن الأسعار الحالية ({amount}). تحقّق قبل التأكيد.',
    callCustomer: 'اتصال', whatsappCustomer: 'واتساب',
    addProduct: 'إضافة منتج', editProduct: 'تعديل المنتج', nameAr: 'الاسم (عربي)', nameEn: 'الاسم (إنجليزي)',
    descAr: 'الوصف (عربي)', descEn: 'الوصف (إنجليزي)', price: 'السعر', comparePrice: 'السعر القديم (لإظهار الخصم)',
    stockStatus: 'حالة المخزون', photo: 'الصورة', uploadPhoto: 'رفع صورة', removePhoto: 'إزالة الصورة', photoUrl: 'أو الصق رابط صورة',
    visible: 'ظاهر', hidden: 'مخفي', hide: 'إخفاء', show: 'إظهار', featuredProduct: 'عرض ضمن المميزة',
    confirmDelete: 'حذف «{name}»؟ لا يمكن التراجع عن ذلك.', noProducts: 'لا توجد منتجات بعد.', noCategory: 'بدون قسم',
    addCategory: 'إضافة قسم', categoryName: 'القسم', manageCategories: 'الأقسام',
    addLocation: 'إضافة منطقة', editLocation: 'تعديل المنطقة', fee: 'رسوم التوصيل', enabled: 'مفعّل', disabled: 'معطّل',
    enable: 'تفعيل', disable: 'تعطيل', noItems: 'لا يوجد شيء هنا بعد.',
    addPaymentMethod: 'إضافة طريقة دفع', editPaymentMethod: 'تعديل طريقة الدفع', displayNameAr: 'الاسم الظاهر (عربي)', displayNameEn: 'الاسم الظاهر (إنجليزي)',
    instructionsAr: 'التعليمات (عربي)', instructionsEn: 'التعليمات (إنجليزي)', detailsLabel: 'بيانات الحساب / الدفع', detailsHint: 'اسم الحساب، الرقم، رقم المحفظة… تظهر للعميل عند الدفع.',
    shopNameAr: 'اسم المتجر (عربي)', shopNameEn: 'اسم المتجر (إنجليزي)', taglineAr: 'الشعار (عربي)', taglineEn: 'الشعار (إنجليزي)',
    currencyAr: 'العملة (عربي)', currencyEn: 'العملة (إنجليزي)', whatsapp: 'رقم واتساب', shopAddressAr: 'عنوان المتجر (عربي)', shopAddressEn: 'عنوان المتجر (إنجليزي)',
    sortOrder: 'ترتيب العرض', icon: 'الأيقونة', fillBothNames: 'يرجى إدخال الاسم بالعربية والإنجليزية.', invalidPrice: 'يرجى إدخال سعر صحيح.',
    imageTooLarge: 'الصورة كبيرة جدًا. يرجى اختيار صورة أصغر.'
  }
};

function readPref(key, fallback) {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
}
function writePref(key, value) {
  try { localStorage.setItem(key, value); } catch { /* storage unavailable */ }
}

export let lang = readPref('lang', 'ar') === 'en' ? 'en' : 'ar';

export function t(key, vars) {
  let s = dict[lang][key] ?? dict.en[key] ?? key;
  if (vars) for (const k in vars) s = s.replace(`{${k}}`, vars[k]);
  return s;
}

// Pick the current-language value from a {ar, en} object.
export function L(obj) {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  return obj[lang] || obj.en || obj.ar || '';
}

export function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
}

export function setLang(l) {
  lang = l === 'en' ? 'en' : 'ar';
  writePref('lang', lang);
  applyLang();
}

export function getTheme() {
  const saved = readPref('theme', '');
  if (saved === 'light' || saved === 'dark') return saved;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function setTheme(theme) {
  writePref('theme', theme);
  document.documentElement.dataset.theme = theme;
}
