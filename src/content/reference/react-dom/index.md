---
title: واجهات React DOM البرمجية
---

<Intro>

تحتوي الحزمة `react-dom` على دوال مدعومة فقط في تطبيقات الويب (التي تعمل في بيئة DOM الخاصة بالمتصفح). وهي غير مدعومة في React Native.

</Intro>

---

## الواجهات البرمجية {/*apis*/}

يمكنك استيراد هذه الواجهات من مكوّناتك (components). وهي نادرة الاستخدام:

* تتيح لك [`createPortal`](/reference/react-dom/createPortal) تصيير المكوّنات الأبناء في جزء مختلف من شجرة DOM.
* تتيح لك [`flushSync`](/reference/react-dom/flushSync) إجبار React على تنفيذ تحديث الحالة (state) وتحديث DOM بشكل متزامن.
* تتيح لك [`requestFormReset`](/reference/react-dom/requestFormReset) طلب إعادة ضبط النموذج عند معالجة عمليات الإرسال باستخدام Actions أو انتقالات (Transitions) مخصصة.

## واجهات التحميل المسبق للموارد {/*resource-preloading-apis*/}

يمكن استخدام هذه الواجهات لجعل التطبيقات أسرع عبر تحميل الموارد مسبقًا، مثل السكربتات وأوراق الأنماط والخطوط، بمجرد أن تعرف أنك ستحتاج إليها، مثلًا قبل الانتقال إلى صفحة أخرى ستُستخدم فيها هذه الموارد.

كثيرًا ما تتولى [أطر العمل المبنية على React](/learn/creating-a-react-app) تحميل الموارد نيابةً عنك، لذا قد لا تحتاج إلى استدعاء هذه الواجهات بنفسك. راجع وثائق إطار العمل الذي تستخدمه لمعرفة التفاصيل.

* تتيح لك [`prefetchDNS`](/reference/react-dom/prefetchDNS) جلب عنوان IP مسبقًا لاسم نطاق DNS تتوقع الاتصال به.
* تتيح لك [`preconnect`](/reference/react-dom/preconnect) الاتصال بخادم تتوقع طلب موارد منه، حتى لو لم تكن تعرف بعد ما الموارد التي ستحتاج إليها.
* تتيح لك [`preload`](/reference/react-dom/preload) جلب ورقة أنماط أو خط أو صورة أو سكربت خارجي تتوقع استخدامه.
* تتيح لك [`preloadModule`](/reference/react-dom/preloadModule) جلب وحدة ESM تتوقع استخدامها.
* تتيح لك [`preinit`](/reference/react-dom/preinit) جلب سكربت خارجي وتنفيذه، أو جلب ورقة أنماط وإدراجها.
* تتيح لك [`preinitModule`](/reference/react-dom/preinitModule) جلب وحدة ESM وتنفيذها.

## واجهات التصيير على الخادم {/*server-rendering-apis*/}

تتحكم هذه الواجهة في كيفية تصيير المكوّنات على الخادم:

* تتيح لك [`browser`](/reference/react-dom/browser) وسم مكوّن على أنه خاص بالمتصفح فقط أثناء التصيير على الخادم.

---

## نقاط الدخول {/*entry-points*/}

توفّر الحزمة `react-dom` نقطتي دخول إضافيتين:

* تحتوي [`react-dom/client`](/reference/react-dom/client) على واجهات لتصيير مكوّنات React على العميل (في المتصفح).
* تحتوي [`react-dom/server`](/reference/react-dom/server) على واجهات لتصيير مكوّنات React على الخادم.

---

## الواجهات المحذوفة {/*removed-apis*/}

حُذفت هذه الواجهات في React 19:

* [`findDOMNode`](https://18.react.dev/reference/react-dom/findDOMNode): راجع [البدائل](https://18.react.dev/reference/react-dom/findDOMNode#alternatives).
* [`hydrate`](https://18.react.dev/reference/react-dom/hydrate): استخدم [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) بدلًا منها.
* [`render`](https://18.react.dev/reference/react-dom/render): استخدم [`createRoot`](/reference/react-dom/client/createRoot) بدلًا منها.
* [`unmountComponentAtNode`](https://18.react.dev/reference/react-dom/unmountComponentAtNode): استخدم [`root.unmount()`](/reference/react-dom/client/createRoot#root-unmount) بدلًا منها.
* [`renderToNodeStream`](https://18.react.dev/reference/react-dom/server/renderToNodeStream): استخدم واجهات [`react-dom/server`](/reference/react-dom/server) بدلًا منها.
* [`renderToStaticNodeStream`](https://18.react.dev/reference/react-dom/server/renderToStaticNodeStream): استخدم واجهات [`react-dom/server`](/reference/react-dom/server) بدلًا منها.
