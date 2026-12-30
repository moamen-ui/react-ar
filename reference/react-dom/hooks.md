---
title: "الـ Hooks المدمجة في React DOM"
---

<Intro>

تحتوي الـ package `react-dom` على Hooks مدعومة فقط في تطبيقات الويب (التي تعمل في بيئة DOM الخاصة بالمتصفح). هذه الـ Hooks غير مدعومة في البيئات غير المتصفحية مثل تطبيقات iOS وAndroid وWindows. إذا كنت تبحث عن الـ Hooks المدعومة في المتصفحات *وفي البيئات الأخرى*، فراجع [صفحة الـ Hooks في React](/reference/react/hooks). تسرد هذه الصفحة جميع الـ Hooks في الـ package `react-dom`.

</Intro>

---

## الـ Hooks الخاصة بالنماذج {/*form-hooks*/}

تتيح لك *النماذج* إنشاء عناصر تحكم تفاعلية لإرسال المعلومات. لإدارة النماذج في الـ components، استخدم أحد هذه الـ Hooks:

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
