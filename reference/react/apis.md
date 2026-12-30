---
title: "الـ APIs المدمجة في React"
---

<Intro>

إضافةً إلى [الـ Hooks](/reference/react/hooks) و[الـ components](/reference/react/components)، تصدّر الـ package `react` بعض الـ APIs الأخرى المفيدة لتعريف الـ components. تسرد هذه الصفحة جميع الـ APIs الحديثة المتبقية في React.

</Intro>

---

* [`createContext`](/reference/react/createContext) تتيح لك تعريف الـ context وتوفيره للـ components الأبناء (child). تُستخدم مع [`useContext`.](/reference/react/useContext)
* [`lazy`](/reference/react/lazy) تتيح لك تأجيل تحميل شيفرة الـ component حتى يعمل React render له للمرة الأولى.
* [`memo`](/reference/react/memo) تتيح للـ component تخطي الـ re-render عندما تبقى الـ props نفسها. تُستخدم مع [`useMemo`](/reference/react/useMemo) و[`useCallback`.](/reference/react/useCallback)
* [`startTransition`](/reference/react/startTransition) تتيح لك وسم تحديث الحالة (state) بأنه غير عاجل. وهي مشابهة لـ [`useTransition`.](/reference/react/useTransition)
* [`addTransitionType`](/reference/react/addTransitionType) تتيح لك تحديد سبب الـ Transition. تُستخدم مع [`startTransition`](/reference/react/startTransition) و[`<ViewTransition>`.](/reference/react/ViewTransition)
* [`act`](/reference/react/act) تتيح لك تغليف عمليات الـ render والتفاعلات في الاختبارات لضمان معالجة التحديثات قبل إجراء التحققات.
* [`cache`](/reference/react/cache) تتيح لك عمل cache لنتيجة جلب بيانات أو عملية حسابية.
* [`cacheSignal`](/reference/react/cacheSignal) تتيح لك معرفة متى تنتهي مدة حياة `cache()`.
* [`captureOwnerStack`](/reference/react/captureOwnerStack) تقرأ الـ owner stack الحالي أثناء التطوير، وتُرجعه سلسلة نصية (string) إن كان متاحًا.

---

## الـ APIs الخاصة بالموارد {/*resource-apis*/}

يمكن للـ component الوصول إلى *الموارد* دون أن تكون جزءًا من حالته (state). على سبيل المثال، يمكن للـ component قراءة رسالة من Promise أو قراءة معلومات التنسيق من context.

يمكنك تمرير هذه الأنواع من الموارد إلى [`use`](/reference/react/use):

* [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) لقراءة القيمة التي تحقق بها.
* [context](/learn/passing-data-deeply-with-context) لقراءة قيمته.
* القيمة التي تُرجعها [`browser`](/reference/react-dom/browser) لوسم الـ component بأنه خاص بالمتصفح فقط أثناء الـ server rendering.

```js
function MessageComponent({ messagePromise }) {
  const message = use(messagePromise);
  const theme = use(ThemeContext);
  use(browser());
  // ...
}
```
