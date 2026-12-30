---
title: إضافة React إلى مشروع موجود بالفعل
---

<Intro>

إذا أردت إضافة بعض التفاعلية إلى مشروعك الحالي، فليس عليك إعادة كتابته باستخدام React. أضف React إلى مجموعة تقنياتك الحالية، واعمل render للـ components التفاعلية في أي مكان.

</Intro>

<Note>

**تحتاج إلى تثبيت [Node.js](https://nodejs.org/en/) للتطوير المحلي.** ورغم أنه يمكنك [تجربة React](/learn/installation#try-react) عبر الإنترنت أو باستخدام صفحة HTML بسيطة، فإن معظم أدوات JavaScript التي ستحتاج إليها للتطوير تتطلب Node.js في الواقع.

</Note>

## استخدام React لمسار فرعي كامل من موقعك الحالي {/*using-react-for-an-entire-subroute-of-your-existing-website*/}

لنفترض أن لديك تطبيق ويب موجودًا على `example.com` مبنيًا بتقنية خادم (server) أخرى (مثل Rails)، وتريد تنفيذ جميع المسارات التي تبدأ بـ `example.com/some-app/` بالكامل باستخدام React.

إليك طريقة الإعداد التي نوصي بها:

1. **ابنِ جزء React من تطبيقك** باستخدام أحد [أطر العمل (framework) المبنية على React](/learn/creating-a-react-app).
2. **حدّد `/some-app` بوصفه *المسار الأساسي (base path)*** في إعدادات إطار العمل لديك (إليك الطريقة في: [Next.js](https://nextjs.org/docs/app/api-reference/config/next-config-js/basePath)، [Gatsby](https://www.gatsbyjs.com/docs/how-to/previews-deploys-hosting/path-prefix/)).
3. **اضبط خادمك أو وكيلًا (proxy)** بحيث يتولى تطبيق React معالجة جميع الطلبات (request) تحت `/some-app/`.

يضمن هذا أن جزء React من تطبيقك يمكنه [الاستفادة من أفضل الممارسات](/learn/build-a-react-app-from-scratch#consider-using-a-framework) المدمجة في أطر العمل تلك.

العديد من أطر العمل المبنية على React متكاملة (full-stack)، وتتيح لتطبيق React الاستفادة من الخادم. ومع ذلك، يمكنك استخدام النهج نفسه حتى إذا كنت لا تستطيع تشغيل JavaScript على الخادم أو لا تريد ذلك. في هذه الحالة، قدّم ناتج تصدير HTML/CSS/JS (وهو [ناتج `next export`](https://nextjs.org/docs/advanced-features/static-html-export) في Next.js، والوضع الافتراضي في Gatsby) على `/some-app/` بدلًا من ذلك.

## استخدام React لجزء من صفحتك الحالية {/*using-react-for-a-part-of-your-existing-page*/}

لنفترض أن لديك صفحة موجودة مبنية بتقنية أخرى (إما تقنية خادم (server) مثل Rails، أو تقنية عميل (client) مثل Backbone)، وتريد عمل render للـ components التفاعلية في React في مكان ما من تلك الصفحة. هذه طريقة شائعة لدمج React، بل هكذا كان معظم استخدام React في Meta لسنوات عديدة!

يمكنك فعل ذلك في خطوتين:

1. **جهّز بيئة JavaScript** تتيح لك استخدام [صياغة JSX (syntax)](/learn/writing-markup-with-jsx)، وتقسيم شيفرتك إلى modules باستخدام صياغة [`import`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import) / [`export`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export)، واستخدام الـ packages (مثل React) من سجل الـ packages [npm](https://www.npmjs.com/).
2. **اعمل render للـ components** حيث تريد رؤيتها في الصفحة.

يعتمد النهج الدقيق على إعداد صفحتك الحالية، لذا دعنا نستعرض بعض التفاصيل.

### الخطوة 1: جهّز بيئة JavaScript معيارية {/*step-1-set-up-a-modular-javascript-environment*/}

تتيح لك بيئة JavaScript المعيارية (modular) كتابة الـ components في ملفات منفصلة، بدلًا من كتابة كل شيفرتك في ملف واحد. كما تتيح لك استخدام جميع الـ packages الرائعة التي نشرها مطورون آخرون في سجل [npm](https://www.npmjs.com/)، بما فيها React نفسه! وتعتمد طريقة فعل ذلك على إعدادك الحالي:

* **إذا كان تطبيقك مقسّمًا بالفعل إلى ملفات تستخدم عبارات `import`،** فحاول استخدام الإعداد الموجود لديك. تحقق مما إذا كانت كتابة `<div />` في شيفرة JS تسبّب خطأ في الصياغة (syntax). فإن سبّبت خطأ في الصياغة، فقد تحتاج إلى [تحويل شيفرة JavaScript باستخدام Babel](https://babeljs.io/setup)، وتفعيل [إعداد Babel المسبق لـ React](https://babeljs.io/docs/babel-preset-react) لاستخدام JSX.

* **إذا لم يكن في تطبيقك إعداد لتصريف الـ modules في JavaScript،** فجهّزه باستخدام [Vite](https://vite.dev/). يشرف مجتمع Vite على [العديد من عمليات التكامل مع أطر عمل (framework) الـ backend](https://github.com/vitejs/awesome-vite#integrations-with-backends)، ومنها Rails وDjango وLaravel. وإذا لم يكن إطار عمل الـ backend لديك مدرجًا، [فاتبع هذا الدليل](https://vite.dev/guide/backend-integration.html) لدمج عمليات بناء Vite مع الـ backend يدويًا.

للتحقق من أن إعدادك يعمل، شغّل هذا الأمر (command) في مجلد مشروعك:

<TerminalBlock>
npm install react react-dom
</TerminalBlock>

ثم أضف أسطر الشيفرة هذه في أعلى ملف JavaScript الرئيسي (قد يكون اسمه `index.js` أو `main.js`):

<Sandpack>

```html public/index.html hidden
<!DOCTYPE html>
<html>
  <head><title>My app</title></head>
  <body>
    <!-- Your existing page content (in this example, it gets replaced) -->
    <div id="root"></div>
  </body>
</html>
```

```js src/index.js active
import { createRoot } from 'react-dom/client';

// Clear the existing HTML content
document.body.innerHTML = '<div id="app"></div>';

// Render your React component instead
const root = createRoot(document.getElementById('app'));
root.render(<h1>Hello, world</h1>);
```

</Sandpack>

إذا حلّت عبارة "Hello, world!" محل محتوى صفحتك كله، فقد نجح كل شيء! واصل القراءة.

<Note>

قد يبدو دمج بيئة JavaScript معيارية في مشروع موجود للمرة الأولى أمرًا مُربكًا، لكنه يستحق العناء! وإذا واجهتك صعوبة، فجرّب [موارد المجتمع](/community) أو [دردشة Vite](https://chat.vite.dev/).

</Note>

### الخطوة 2: اعمل render للـ components في أي مكان من الصفحة {/*step-2-render-react-components-anywhere-on-the-page*/}

في الخطوة السابقة، وضعت هذه الشيفرة في أعلى ملفك الرئيسي:

```js
import { createRoot } from 'react-dom/client';

// Clear the existing HTML content
document.body.innerHTML = '<div id="app"></div>';

// Render your React component instead
const root = createRoot(document.getElementById('app'));
root.render(<h1>Hello, world</h1>);
```

بالطبع، أنت لا تريد فعلًا مسح محتوى HTML الموجود!

احذف هذه الشيفرة.

بدلًا من ذلك، تريد على الأرجح عمل render للـ components في أماكن محددة من HTML. افتح صفحة HTML أو قوالب الخادم (server) التي تولّدها، وأضف سمة [`id`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/id) فريدة إلى أي وسم، على سبيل المثال:

```html
<!-- ... somewhere in your html ... -->
<nav id="navigation"></nav>
<!-- ... more html ... -->
```

يتيح لك هذا العثور على عنصر (element) HTML ذاك باستخدام [`document.getElementById`](https://developer.mozilla.org/en-US/docs/Web/API/Document/getElementById) وتمريره إلى [`createRoot`](/reference/react-dom/client/createRoot) لتتمكن من عمل render للـ component داخله:

<Sandpack>

```html public/index.html
<!DOCTYPE html>
<html>
  <head><title>My app</title></head>
  <body>
    <p>This paragraph is a part of HTML.</p>
    <nav id="navigation"></nav>
    <p>This paragraph is also a part of HTML.</p>
  </body>
</html>
```

```js src/index.js active
import { createRoot } from 'react-dom/client';

function NavigationBar() {
  // TODO: Actually implement a navigation bar
  return <h1>Hello from React!</h1>;
}

const domNode = document.getElementById('navigation');
const root = createRoot(domNode);
root.render(<NavigationBar />);
```

</Sandpack>

لاحظ أن محتوى HTML الأصلي من `index.html` بقي محفوظًا، لكن الـ component `NavigationBar` يظهر الآن داخل `<nav id="navigation">` من HTML. اقرأ [توثيق استخدام `createRoot`](/reference/react-dom/client/createRoot#rendering-a-page-partially-built-with-react) لمعرفة المزيد عن عمل render للـ components داخل صفحة HTML موجودة.

عندما تعتمد React في مشروع موجود، من الشائع أن تبدأ بـ components تفاعلية صغيرة (مثل الأزرار)، ثم تواصل "الصعود" تدريجيًا حتى تصبح صفحتك كلها مبنية باستخدام React. وإذا وصلت إلى تلك المرحلة، فإننا نوصي بالانتقال بعدها مباشرةً إلى [إطار عمل (framework) React](/learn/creating-a-react-app) لتحقيق أقصى استفادة من React.

## استخدام React Native في تطبيق محمول أصلي موجود {/*using-react-native-in-an-existing-native-mobile-app*/}

يمكن أيضًا دمج [React Native](https://reactnative.dev/) تدريجيًا في التطبيقات الأصلية (native) الموجودة. إذا كان لديك تطبيق أصلي موجود لنظام Android (بلغة Java أو Kotlin) أو iOS (بلغة Objective-C أو Swift)، [فاتبع هذا الدليل](https://reactnative.dev/docs/integration-with-existing-apps) لإضافة شاشة React Native إليه.
