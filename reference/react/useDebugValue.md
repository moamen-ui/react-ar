---
title: useDebugValue
---

<Intro>

`useDebugValue` خطّاف (Hook) في React يتيح لك إضافة تسمية إلى خطّاف مخصص في [أدوات مطوري React.](/learn/react-developer-tools)

```js
useDebugValue(value, format?)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useDebugValue(value, format?)` {/*usedebugvalue*/}

استدعِ `useDebugValue` في المستوى الأعلى من [خطّافك المخصص](/learn/reusing-logic-with-custom-hooks) لعرض قيمة تصحيح أخطاء سهلة القراءة:

```js
import { useDebugValue } from 'react';

function useOnlineStatus() {
  // ...
  useDebugValue(isOnline ? 'Online' : 'Offline');
  // ...
}
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `value`: القيمة التي تريد عرضها في أدوات مطوري React. يمكن أن تكون من أي نوع.
* **اختياري** `format`: دالة تنسيق. عند فحص المكوّن (component)، ستستدعي أدوات مطوري React دالة التنسيق وتمرّر إليها `value` وسيطًا، ثم تعرض القيمة المنسَّقة التي تُرجعها (والتي قد تكون من أي نوع). وإذا لم تحدّد دالة التنسيق، فستُعرض القيمة الأصلية `value` نفسها.

#### القيمة المُرجعة {/*returns*/}

لا يُرجع `useDebugValue` أي شيء.

## الاستخدام {/*usage*/}

### إضافة تسمية إلى خطّاف مخصص {/*adding-a-label-to-a-custom-hook*/}

استدعِ `useDebugValue` في المستوى الأعلى من [خطّافك المخصص](/learn/reusing-logic-with-custom-hooks) لعرض <CodeStep step={1}>قيمة تصحيح أخطاء</CodeStep> سهلة القراءة في [أدوات مطوري React.](/learn/react-developer-tools)

```js [[1, 5, "isOnline ? 'Online' : 'Offline'"]]
import { useDebugValue } from 'react';

function useOnlineStatus() {
  // ...
  useDebugValue(isOnline ? 'Online' : 'Offline');
  // ...
}
```

يمنح هذا المكوّنات التي تستدعي `useOnlineStatus` تسمية مثل `OnlineStatus: "Online"` عندما تفحصها:

![لقطة شاشة لأدوات مطوري React تعرض قيمة تصحيح الأخطاء](/images/docs/react-devtools-usedebugvalue.png)

من دون استدعاء `useDebugValue`، لن تُعرض سوى البيانات الأساسية (وهي `true` في هذا المثال).

<Sandpack>

```js
import { useOnlineStatus } from './useOnlineStatus.js';

function StatusBar() {
  const isOnline = useOnlineStatus();
  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}

export default function App() {
  return <StatusBar />;
}
```

```js src/useOnlineStatus.js active
import { useSyncExternalStore, useDebugValue } from 'react';

export function useOnlineStatus() {
  const isOnline = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  useDebugValue(isOnline ? 'Online' : 'Offline');
  return isOnline;
}

function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}
```

</Sandpack>

<Note>

لا تضف قيم تصحيح الأخطاء إلى كل خطّاف مخصص. فهي أكثر فائدة للخطّافات المخصصة التي تشكّل جزءًا من مكتبات مشتركة، ولها بنية بيانات داخلية معقدة يصعب فحصها.

</Note>

---

### تأجيل تنسيق قيمة تصحيح الأخطاء {/*deferring-formatting-of-a-debug-value*/}

يمكنك أيضًا تمرير دالة تنسيق وسيطًا ثانيًا إلى `useDebugValue`:

```js [[1, 1, "date", 18], [2, 1, "date.toDateString()"]]
useDebugValue(date, date => date.toDateString());
```

ستتلقى دالة التنسيق <CodeStep step={1}>قيمة تصحيح الأخطاء</CodeStep> معاملًا، وينبغي أن تُرجع <CodeStep step={2}>قيمة عرض منسَّقة</CodeStep>. وعند فحص مكوّنك، ستستدعي أدوات مطوري React هذه الدالة وتعرض نتيجتها.

يتيح لك هذا تجنّب تشغيل منطق تنسيق قد يكون مكلفًا ما لم يُفحص المكوّن فعلًا. على سبيل المثال، إذا كانت `date` قيمة من النوع Date، فإن هذا يجنّبك استدعاء `toDateString()` عليها في كل تصيير.
