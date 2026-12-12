// Starter data used by demo mode and by the admin "Install starter data" button.

export const seedSettings = {
  shopName: { ar: 'متجر تِك', en: 'Tech Store' },
  tagline: { ar: 'أحدث الهواتف والإلكترونيات بأفضل الأسعار', en: 'The latest phones and electronics at great prices' },
  currency: { ar: 'ج.س', en: 'SDG' },
  phone: '',
  whatsapp: '',
  address: { ar: '', en: '' }
};

export const seedCategories = [
  { id: 'phones', name: { ar: 'هواتف ذكية', en: 'Smartphones' }, icon: 'phone', order: 1 },
  { id: 'tablets', name: { ar: 'أجهزة لوحية', en: 'Tablets' }, icon: 'tablet', order: 2 },
  { id: 'laptops', name: { ar: 'لابتوبات', en: 'Laptops' }, icon: 'laptop', order: 3 },
  { id: 'audio', name: { ar: 'سماعات وصوتيات', en: 'Audio' }, icon: 'headphones', order: 4 },
  { id: 'watches', name: { ar: 'ساعات ذكية', en: 'Smartwatches' }, icon: 'watch', order: 5 },
  { id: 'accessories', name: { ar: 'إكسسوارات', en: 'Accessories' }, icon: 'plug', order: 6 }
];

const p = (id, category, ar, en, dar, den, price, stock, extra = {}) => ({
  id, category, name: { ar, en }, description: { ar: dar, en: den },
  price, comparePrice: 0, stock, image: '', hidden: false, featured: false, ...extra
});

export const seedProducts = [
  p('phone-pro-256', 'phones', 'هاتف برو ماكس 256 جيجا', 'Pro Max Phone 256GB',
    'شاشة 6.7 بوصة بدقة عالية، كاميرا ثلاثية 48 ميجابكسل، بطارية تدوم طوال اليوم، وشحن سريع 45 واط.',
    '6.7-inch high-resolution display, triple 48MP camera, all-day battery and 45W fast charging.',
    1450000, 'in_stock', { featured: true, comparePrice: 1600000 }),
  p('phone-lite-128', 'phones', 'هاتف لايت 128 جيجا', 'Lite Phone 128GB',
    'هاتف عملي بسعر مناسب، شاشة 6.5 بوصة وبطارية 5000 مللي أمبير.',
    'A practical, affordable phone with a 6.5-inch screen and a 5000 mAh battery.',
    420000, 'in_stock'),
  p('phone-fold', 'phones', 'هاتف قابل للطي', 'Foldable Phone',
    'تصميم قابل للطي بشاشة داخلية 7.6 بوصة، مثالي للعمل والترفيه.',
    'Foldable design with a 7.6-inch inner display, ideal for work and entertainment.',
    2350000, 'low_stock', { featured: true }),
  p('tab-11', 'tablets', 'تابلت 11 بوصة', '11-inch Tablet',
    'شاشة 11 بوصة، معالج سريع، ودعم للقلم الذكي. مناسب للدراسة والرسم.',
    '11-inch display, fast processor and stylus support. Great for study and drawing.',
    780000, 'in_stock'),
  p('laptop-air-14', 'laptops', 'لابتوب خفيف 14 بوصة', 'Ultralight Laptop 14"',
    'وزن 1.2 كجم، ذاكرة 16 جيجا، تخزين SSD سعة 512 جيجا وبطارية حتى 15 ساعة.',
    '1.2 kg, 16GB RAM, 512GB SSD and up to 15 hours of battery life.',
    1890000, 'in_stock', { featured: true }),
  p('laptop-gaming', 'laptops', 'لابتوب ألعاب 16 بوصة', 'Gaming Laptop 16"',
    'كرت شاشة قوي، شاشة 165 هرتز، وتبريد متطور للألعاب الثقيلة.',
    'Powerful graphics, 165Hz display and advanced cooling for demanding games.',
    3200000, 'out_of_stock'),
  p('buds-anc', 'audio', 'سماعات لاسلكية بعزل الضوضاء', 'Wireless ANC Earbuds',
    'عزل نشط للضوضاء، صوت نقي، وعلبة شحن تمنحك 30 ساعة تشغيل.',
    'Active noise cancellation, clear sound and a charging case with 30 hours of playback.',
    185000, 'in_stock', { comparePrice: 220000 }),
  p('headphones-over', 'audio', 'سماعة رأس احترافية', 'Over-ear Headphones',
    'سماعة رأس مريحة بصوت عميق وبطارية 40 ساعة.',
    'Comfortable over-ear headphones with deep bass and 40-hour battery.',
    260000, 'low_stock'),
  p('watch-fit', 'watches', 'ساعة ذكية رياضية', 'Smart Fitness Watch',
    'تتبع النبض والنوم والخطوات، مقاومة للماء، وبطارية تدوم 10 أيام.',
    'Heart-rate, sleep and step tracking, water resistant, 10-day battery.',
    210000, 'in_stock'),
  p('charger-65', 'accessories', 'شاحن سريع 65 واط', '65W Fast Charger',
    'شاحن GaN صغير الحجم بمنفذين USB-C ومنفذ USB-A.',
    'Compact GaN charger with two USB-C ports and one USB-A port.',
    45000, 'in_stock'),
  p('powerbank-20k', 'accessories', 'باور بانك 20000 مللي أمبير', '20,000 mAh Power Bank',
    'يشحن هاتفك حتى 4 مرات، مع شحن سريع ومؤشر رقمي للبطارية.',
    'Charges your phone up to 4 times, with fast charging and a digital battery display.',
    60000, 'in_stock'),
  p('case-clear', 'accessories', 'جراب شفاف مقاوم للصدمات', 'Clear Shockproof Case',
    'حماية قوية للزوايا مع تصميم شفاف لا يصفرّ.',
    'Strong corner protection with a clear design that does not yellow.',
    12000, 'in_stock')
];

export const seedLocations = [
  { id: 'pickup', name: { ar: 'استلام من المتجر', en: 'Store pickup' }, fee: 0, enabled: true, order: 0 },
  { id: 'khartoum', name: { ar: 'الخرطوم', en: 'Khartoum' }, fee: 5000, enabled: true, order: 1 },
  { id: 'omdurman', name: { ar: 'أم درمان', en: 'Omdurman' }, fee: 6000, enabled: true, order: 2 },
  { id: 'bahri', name: { ar: 'بحري', en: 'Bahri' }, fee: 6000, enabled: true, order: 3 },
  { id: 'portsudan', name: { ar: 'بورتسودان', en: 'Port Sudan' }, fee: 15000, enabled: true, order: 4 }
];

export const seedPaymentMethods = [
  {
    id: 'bankak', order: 1, enabled: true,
    name: { ar: 'بنكك', en: 'Bankak' },
    instructions: {
      ar: 'افتح تطبيق بنكك وحوّل المبلغ الإجمالي إلى الحساب أدناه، ثم التقط صورة لإشعار التحويل وارفعها هنا.',
      en: 'Open the Bankak app, transfer the order total to the account below, then take a screenshot of the transfer notice and upload it here.'
    },
    details: 'اسم الحساب / Account name: —\nرقم الحساب / Account number: 0000000'
  },
  {
    id: 'fawry', order: 2, enabled: true,
    name: { ar: 'فوري', en: 'Fawry' },
    instructions: {
      ar: 'ادفع المبلغ عبر فوري باستخدام الرقم أدناه، واحتفظ بالإيصال ثم ارفع صورته.',
      en: 'Pay the amount through Fawry using the number below, keep the receipt and upload a photo of it.'
    },
    details: 'رقم فوري / Fawry number: 0000000'
  },
  {
    id: 'ocash', order: 3, enabled: true,
    name: { ar: 'أوكاش', en: 'O Cash' },
    instructions: {
      ar: 'حوّل المبلغ عبر أوكاش إلى الرقم أدناه، ثم ارفع صورة إشعار العملية.',
      en: 'Send the amount via O Cash to the number below, then upload a screenshot of the transaction.'
    },
    details: 'رقم المحفظة / Wallet number: 0000000'
  }
];
