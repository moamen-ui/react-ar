---
title: "واجهات React البرمجية (APIs) المدمجة"
---

<Intro>

إضافةً إلى [الخطّافات (Hooks)](/reference/react/hooks) و[المكوّنات (components)](/reference/react/components)، تصدّر حزمة `react` بعض الواجهات البرمجية الأخرى المفيدة لتعريف المكوّنات. تسرد هذه الصفحة جميع واجهات React البرمجية الحديثة المتبقية.

</Intro>

---

* [`createContext`](/reference/react/createContext) تتيح لك تعريف السياق (context) وتوفيره للمكوّنات الأبناء. تُستخدم مع [`useContext`.](/reference/react/useContext)
* [`lazy`](/reference/react/lazy) تتيح لك تأجيل تحميل شيفرة المكوّن حتى تصييره للمرة الأولى.
* [`memo`](/reference/react/memo) تتيح لمكوّنك تخطي إعادة التصيير عندما تبقى الخصائص (props) نفسها. تُستخدم مع [`useMemo`](/reference/react/useMemo) و[`useCallback`.](/reference/react/useCallback)
* [`startTransition`](/reference/react/startTransition) تتيح لك وسم تحديث الحالة (state) بأنه غير عاجل. وهي مشابهة لـ [`useTransition`.](/reference/react/useTransition)
* [`addTransitionType`](/reference/react/addTransitionType) تتيح لك تحديد سبب الانتقال (Transition). تُستخدم مع [`startTransition`](/reference/react/startTransition) و[`<ViewTransition>`.](/reference/react/ViewTransition)
* [`act`](/reference/react/act) تتيح لك تغليف عمليات التصيير والتفاعلات في الاختبارات لضمان معالجة التحديثات قبل إجراء التحققات.
* [`cache`](/reference/react/cache) تتيح لك حفظ نتيجة جلب بيانات أو عملية حسابية في ذاكرة التخزين المؤقت.
* [`cacheSignal`](/reference/react/cacheSignal) تتيح لك معرفة متى تنتهي مدة حياة `cache()`.
* [`captureOwnerStack`](/reference/react/captureOwnerStack) تقرأ مكدّس المالك (Owner Stack) الحالي أثناء التطوير، وتُرجعه نصًا إن كان متاحًا.

---

## واجهات الموارد البرمجية {/*resource-apis*/}

يمكن للمكوّن الوصول إلى *الموارد* دون أن تكون جزءًا من حالته. على سبيل المثال، يمكن للمكوّن قراءة رسالة من Promise أو قراءة معلومات التنسيق من سياق.

يمكنك تمرير هذه الأنواع من الموارد إلى [`use`](/reference/react/use):

* [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) لقراءة القيمة التي تحقق بها.
* [سياق](/learn/passing-data-deeply-with-context) لقراءة قيمته.
* القيمة التي تُرجعها [`browser`](/reference/react-dom/browser) لوسم مكوّن بأنه خاص بالمتصفح فقط أثناء التصيير على الخادم.

```js
function MessageComponent({ messagePromise }) {
  const message = use(messagePromise);
  const theme = use(ThemeContext);
  use(browser());
  // ...
}
```
