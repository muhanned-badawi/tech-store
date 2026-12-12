# متجر تِك — Tech Store

**المتجر / Live shop:** <https://muhanned-badawi.github.io/tech-store/>
**لوحة الإدارة / Admin:** <https://muhanned-badawi.github.io/tech-store/#/admin>

متجر إلكتروني للهواتف والإلكترونيات بالعربية والإنجليزية، مع وضع فاتح/داكن، ودفع يدوي (بنكك، فوري، أوكاش) برفع إشعار الدفع، ولوحة إدارة كاملة.
يعمل على **Firebase (Firestore + Authentication)** ويمكن نشره مجانًا على **GitHub Pages** أو **Firebase Hosting**.

An Arabic/English phone & electronics shop with light/dark mode, manual payment with receipt upload (Bankak, Fawry, O Cash) and a full admin panel.
Runs on **Firebase (Firestore + Authentication)** and can be hosted free on **GitHub Pages** or **Firebase Hosting**.

---

## العربية — خطوات التشغيل

### 0) جرّبه الآن (وضع تجريبي)
بدون أي إعداد، يعمل المتجر في **وضع تجريبي** وتُحفظ البيانات في متصفحك فقط.
شغّل `serve.ps1` (انقر بزر الماوس الأيمن ← Run with PowerShell) ثم افتح `http://localhost:8080`.
لوحة الإدارة: `http://localhost:8080/#/admin` — أي بريد مع كلمة المرور `admin123` (في الوضع التجريبي فقط).

### 1) أنشئ مشروع Firebase (مجاني)
1. ادخل إلى <https://console.firebase.google.com> وأنشئ مشروعًا جديدًا (الخطة المجانية Spark تكفي).
2. من **Project settings ← Your apps** اضغط أيقونة الويب `</>` وسجّل تطبيقًا.
3. انسخ قيم `firebaseConfig` والصقها في الملف `js/config.js` بدل `YOUR_...`.

### 2) قاعدة البيانات وقواعد الحماية
1. **Build ← Firestore Database ← Create database** (اختر Production mode وأقرب منطقة).
2. افتح تبويب **Rules**، احذف المحتوى والصق محتوى الملف `firestore.rules` كاملًا، ثم **Publish**.

### 3) حساب المالك (المدير)
1. **Build ← Authentication ← Get started**، ثم فعّل **Email/Password**.
2. من تبويب **Users ← Add user** أضف بريدك وكلمة مرور قوية.
3. انسخ **User UID** الخاص بالحساب.
4. في Firestore اضغط **Start collection**، اسم المجموعة `admins`، ومعرّف المستند (Document ID) = الـ UID الذي نسخته، وأضف أي حقل مثل `role` = `owner`.

### 4) جهّز المتجر
افتح المتجر ثم `#/admin`، سجّل الدخول، واضغط **«تثبيت البيانات المبدئية»**.
بعدها من لوحة الإدارة:
- **طرق الدفع**: ضع أرقام حساباتك الحقيقية في بنكك وفوري وأوكاش.
- **مناطق التوصيل**: عدّل المناطق والرسوم.
- **المنتجات**: احذف الأمثلة وأضف منتجاتك وصورها.
- **إعدادات المتجر**: الاسم، العملة، رقم الهاتف وواتساب.

### 5) النشر على GitHub Pages
1. أنشئ مستودعًا (Repository) جديدًا على GitHub وارفع كل ملفات المجلد.
2. **Settings ← Pages ← Deploy from a branch** واختر `main` والمجلد `/ (root)`.
3. سيصبح الموقع على `https://اسم-المستخدم.github.io/اسم-المستودع/`.
4. في Firebase: **Authentication ← Settings ← Authorized domains ← Add domain** وأضف `اسم-المستخدم.github.io`.

> بديل: Firebase Hosting — ثبّت Firebase CLI ثم `firebase login` و`firebase init hosting` و`firebase deploy`.

---

## English — Setup

### 0) Try it now (demo mode)
With no setup the shop runs in **demo mode**; data is stored only in your browser.
Run `serve.ps1` (right-click → Run with PowerShell) and open `http://localhost:8080`.
Admin: `http://localhost:8080/#/admin` — any email with password `admin123` (demo mode only).

### 1) Create a Firebase project (free)
1. Go to <https://console.firebase.google.com> and create a project (the free Spark plan is enough).
2. In **Project settings → Your apps**, click the web icon `</>` and register an app.
3. Copy the `firebaseConfig` values into `js/config.js`, replacing the `YOUR_...` placeholders.

### 2) Database and security rules
1. **Build → Firestore Database → Create database** (Production mode, nearest region).
2. Open the **Rules** tab, replace everything with the contents of `firestore.rules`, and click **Publish**.

### 3) Owner (admin) account
1. **Build → Authentication → Get started**, enable **Email/Password**.
2. **Users → Add user** with your email and a strong password.
3. Copy that user's **User UID**.
4. In Firestore, **Start collection** named `admins`; set **Document ID** to the UID, and add any field, e.g. `role` = `owner`.

### 4) Set up the shop
Open the site at `#/admin`, sign in and click **Install starter data**. Then:
- **Payment methods**: enter your real Bankak / Fawry / O Cash account details.
- **Delivery locations**: edit areas and fees.
- **Products**: delete the samples and add your own with photos.
- **Shop settings**: name, currency, phone and WhatsApp.

### 5) Publish on GitHub Pages
1. Create a GitHub repository and upload all files in this folder.
2. **Settings → Pages → Deploy from a branch**, choose `main` and `/ (root)`.
3. Your site will be at `https://USERNAME.github.io/REPO/`.
4. In Firebase: **Authentication → Settings → Authorized domains → Add domain** → `USERNAME.github.io`.

> Alternative: Firebase Hosting — install the Firebase CLI, then `firebase login`, `firebase init hosting`, `firebase deploy`.

---

## How it works / كيف يعمل

| | |
|---|---|
| **Privacy** | Customer contact details (`orders`) and payment receipts (`receipts`) can only be read by accounts listed in `admins`. Customers see their order through `orderStatus`, which holds no contact details and is only readable by its unguessable order number. |
| **Totals** | The cart always uses live prices from Firestore, never prices saved in the browser. The security rules reject an order whose delivery fee doesn't match the owner's fee for that location, or whose total ≠ subtotal + delivery. The admin order page also flags any subtotal that differs from current product prices. |
| **Receipts** | Images are compressed in the browser; PDFs up to 700 KB. They are stored in Firestore, so the free Spark plan is enough (Firebase Storage would need the paid Blaze plan). |
| **Preferences** | Language and theme are remembered in the browser. |
| **Payments** | No online payment processing. The customer pays manually, uploads proof, and the owner accepts or rejects it in the admin panel. |

**Files**: `index.html` · `css/styles.css` · `js/app.js` (storefront) · `js/admin.js` (admin) · `js/i18n.js` (translations) · `js/data-firebase.js` / `js/data-demo.js` (backends) · `js/seed.js` (starter data) · `firestore.rules` · `firebase.json` · `serve.ps1` (local preview).
