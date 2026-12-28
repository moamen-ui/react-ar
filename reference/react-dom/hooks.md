---
title: "خطّافات React DOM المدمجة"
---

<Intro>

تحتوي الحزمة `react-dom` على خطّافات مدعومة فقط في تطبيقات الويب (التي تعمل في بيئة DOM الخاصة بالمتصفح). هذه الخطّافات غير مدعومة في البيئات غير المتصفحية مثل تطبيقات iOS وAndroid وWindows. إذا كنت تبحث عن الخطّافات المدعومة في المتصفحات *وفي البيئات الأخرى*، فراجع [صفحة خطّافات React](/reference/react/hooks). تسرد هذه الصفحة جميع الخطّافات في الحزمة `react-dom`.

</Intro>

---

## خطّافات النماذج {/*form-hooks*/}

تتيح لك *النماذج* إنشاء عناصر تحكم تفاعلية لإرسال المعلومات. لإدارة النماذج في مكوّناتك، استخدم أحد هذه الخطّافات:

* [`useFormStatus`](/reference/react-dom/hooks/useFormStatus) يتيح لك تحديث واجهة المستخدم بحسب حالة النموذج.

```js
function Form({ action }) {
  async function increment(n) {
    return n + 1;
  }
  const [count, incrementFormAction] = useActionState(increment, 0);
  return (
    <form action={action}>
      <button formAction={incrementFormAction}>Count: {count}</button>
      <Button />
    </form>
  );
}

function Button() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} type="submit">
      Submit
    </button>
  );
}
```
