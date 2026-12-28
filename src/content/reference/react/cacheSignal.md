---
title: cacheSignal
---

<RSC>

يُستخدم `cacheSignal` حاليًا مع [مكوّنات الخادم في React (React Server Components)](/blog/2023/03/22/react-labs-what-we-have-been-working-on-march-2023#react-server-components) فقط.

</RSC>

<Intro>

يتيح لك `cacheSignal` معرفة متى تنتهي مدة حياة `cache()`.

```js
const signal = cacheSignal();
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `cacheSignal` {/*cachesignal*/}

استدعِ `cacheSignal` للحصول على `AbortSignal`.

```js {3,7}
import {cacheSignal} from 'react';
async function Component() {
  await fetch(url, { signal: cacheSignal() });
}
```

عندما ينتهي React من التصيير، يُلغى `AbortSignal`. وهذا يتيح لك إلغاء أي عمل جارٍ لم تعد بحاجة إليه.
يُعدّ التصيير منتهيًا في الحالات الآتية:
- أكمل React التصيير بنجاح
- أُلغي التصيير
- فشل التصيير

#### المعاملات {/*parameters*/}

لا تقبل هذه الدالة أي معاملات.

#### القيمة المُرجعة {/*returns*/}

يُرجع `cacheSignal` كائن `AbortSignal` إذا استُدعي أثناء التصيير. وفيما عدا ذلك يُرجع `cacheSignal()` القيمة `null`.

#### محاذير {/*caveats*/}

- يُستخدم `cacheSignal` حاليًا في [مكوّنات الخادم في React](/reference/rsc/server-components) فقط. وفي مكوّنات العميل يُرجع دائمًا `null`. وفي المستقبل سيُستخدم أيضًا مع مكوّنات العميل عندما تُحدَّث ذاكرة التخزين المؤقت في العميل أو تُبطَل. لذلك لا تفترض أن قيمته ستكون `null` دائمًا في العميل.
- إذا استُدعي `cacheSignal` خارج التصيير، فسيُرجع `null` ليتضح أن النطاق الحالي ليس مخزَّنًا مؤقتًا إلى الأبد.

---

## الاستخدام {/*usage*/}

### إلغاء الطلبات الجارية {/*cancel-in-flight-requests*/}

استدعِ <CodeStep step={1}>`cacheSignal`</CodeStep> لإلغاء الطلبات الجارية.

```js [[1, 4, "cacheSignal()"]]
import {cache, cacheSignal} from 'react';
const dedupedFetch = cache(fetch);
async function Component() {
  await dedupedFetch(url, { signal: cacheSignal() });
}
```

<Pitfall>
لا يمكنك استخدام `cacheSignal` لإلغاء عمل غير متزامن بدأ خارج التصيير، مثل:

```js
import {cacheSignal} from 'react';
// 🚩 Pitfall: The request will not actually be aborted if the rendering of `Component` is finished.
const response = fetch(url, { signal: cacheSignal() });
async function Component() {
  await response;
}
```
</Pitfall>

### تجاهل الأخطاء بعد أن ينتهي React من التصيير {/*ignore-errors-after-react-has-finished-rendering*/}

إذا رمت دالة خطأً، فقد يكون السبب هو الإلغاء (مثلًا لأن <CodeStep step={1}>اتصال قاعدة البيانات</CodeStep> أُغلق). يمكنك استخدام <CodeStep step={2}>الخاصية `aborted`</CodeStep> لمعرفة هل كان الخطأ بسبب الإلغاء أم أنه خطأ حقيقي. وقد ترغب في <CodeStep step={3}>تجاهل الأخطاء</CodeStep> الناتجة عن الإلغاء.

```js [[1, 2, "./database"], [2, 8, "cacheSignal()?.aborted"], [3, 12, "return null"]]
import {cacheSignal} from "react";
import {queryDatabase, logError} from "./database";

async function getData(id) {
  try {
     return await queryDatabase(id);
  } catch (x) {
     if (!cacheSignal()?.aborted) {
        // only log if it's a real error and not due to cancellation
       logError(x);
     }
     return null;
  }
}

async function Component({id}) {
  const data = await getData(id);
  if (data === null) {
    return <div>No data available</div>;
  }
  return <div>{data.name}</div>;
}
```
