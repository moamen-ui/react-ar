---
title: الـ APIs في React DOM
---

<Intro>

تحتوي الـ package `react-dom` على دوال مدعومة فقط في تطبيقات الويب (التي تعمل في بيئة DOM الخاصة بالمتصفح). وهي غير مدعومة في React Native.

</Intro>

---

## الـ APIs {/*apis*/}

يمكنك استيراد هذه الـ APIs من الـ components. وهي نادرة الاستخدام:

* تتيح لك [`createPortal`](/reference/react-dom/createPortal) عمل render للـ components الأبناء (child) في جزء مختلف من شجرة (tree) DOM.
* تتيح لك [`flushSync`](/reference/react-dom/flushSync) إجبار React على تنفيذ تحديث الحالة (state) وتحديث الـ DOM بشكل متزامن (synchronous).
* تتيح لك [`requestFormReset`](/reference/react-dom/requestFormReset) طلب (request) إعادة ضبط النموذج عند معالجة عمليات الإرسال باستخدام Actions أو Transitions مخصصة.

## الـ APIs الخاصة بعمل preload للموارد {/*resource-preloading-apis*/}

يمكن استخدام هذه الـ APIs لجعل التطبيقات أسرع عبر عمل preload للموارد، مثل السكربتات وأوراق الأنماط والخطوط، بمجرد أن تعرف أنك ستحتاج إليها، مثلًا قبل الانتقال إلى صفحة أخرى ستُستخدم فيها هذه الموارد.

كثيرًا ما تتولى [أطر العمل (framework) المبنية على React](/learn/creating-a-react-app) تحميل الموارد نيابةً عنك، لذا قد لا تحتاج إلى استدعاء هذه الـ APIs بنفسك. راجع وثائق إطار العمل الذي تستخدمه لمعرفة التفاصيل.

* تتيح لك [`prefetchDNS`](/reference/react-dom/prefetchDNS) عمل prefetch لعنوان IP لاسم نطاق DNS تتوقع الاتصال به.
* تتيح لك [`preconnect`](/reference/react-dom/preconnect) الاتصال بخادم (server) تتوقع طلب (request) موارد منه، حتى لو لم تكن تعرف بعد ما الموارد التي ستحتاج إليها.
* تتيح لك [`preload`](/reference/react-dom/preload) جلب ورقة أنماط أو خط أو صورة أو سكربت خارجي تتوقع استخدامه.
* تتيح لك [`preloadModule`](/reference/react-dom/preloadModule) جلب ESM module تتوقع استخدامه.
* تتيح لك [`preinit`](/reference/react-dom/preinit) جلب سكربت خارجي وتنفيذه، أو جلب ورقة أنماط وإدراجها.
* تتيح لك [`preinitModule`](/reference/react-dom/preinitModule) جلب ESM module وتنفيذه.

## الـ APIs الخاصة بالـ server rendering {/*server-rendering-apis*/}

يتحكم هذا الـ API في كيفية عمل render للـ components على الخادم (server):

* تتيح لك [`browser`](/reference/react-dom/browser) وسم component على أنه خاص بالمتصفح فقط أثناء الـ server rendering.

---

## نقاط الدخول {/*entry-points*/}

توفّر الـ package `react-dom` نقطتي دخول إضافيتين:

* تحتوي [`react-dom/client`](/reference/react-dom/client) على الـ APIs الخاصة بعمل render للـ components في React على العميل (client) (في المتصفح).
* تحتوي [`react-dom/server`](/reference/react-dom/server) على الـ APIs الخاصة بعمل render للـ components في React على الخادم (server).

---

## الـ APIs المحذوفة {/*removed-apis*/}

حُذفت هذه الـ APIs في React 19:

* [`findDOMNode`](https://18.react.dev/reference/react-dom/findDOMNode): راجع [البدائل](https://18.react.dev/reference/react-dom/findDOMNode#alternatives).
* [`hydrate`](https://18.react.dev/reference/react-dom/hydrate): استخدم [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) بدلًا منها.
* [`render`](https://18.react.dev/reference/react-dom/render): استخدم [`createRoot`](/reference/react-dom/client/createRoot) بدلًا منها.
* [`unmountComponentAtNode`](https://18.react.dev/reference/react-dom/unmountComponentAtNode): استخدم [`root.unmount()`](/reference/react-dom/client/createRoot#root-unmount) بدلًا منها.
* [`renderToNodeStream`](https://18.react.dev/reference/react-dom/server/renderToNodeStream): استخدم الـ APIs الخاصة بـ [`react-dom/server`](/reference/react-dom/server) بدلًا منها.
* [`renderToStaticNodeStream`](https://18.react.dev/reference/react-dom/server/renderToStaticNodeStream): استخدم الـ APIs الخاصة بـ [`react-dom/server`](/reference/react-dom/server) بدلًا منها.
