---
title: flushSync
---

<Pitfall>

استخدام `flushSync` غير شائع، وقد يضرّ بأداء تطبيقك.

</Pitfall>

<Intro>

تتيح لك `flushSync` إجبار React على تنفيذ أي تحديثات داخل الـ callback الممرَّر بشكل متزامن (synchronous). وهذا يضمن تحديث الـ DOM فورًا.

```js
flushSync(callback)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `flushSync(callback)` {/*flushsync*/}

استدعِ `flushSync` لإجبار React على تنفيذ أي عمل معلّق وتحديث الـ DOM بشكل متزامن (synchronous).

```js
import { flushSync } from 'react-dom';

flushSync(() => {
  setSomething(123);
});
```

في معظم الأحيان يمكن تجنّب `flushSync`. استخدم `flushSync` كحل أخير.

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}


* `callback`: دالة (function). سيستدعيها React فورًا وينفّذ أي تحديثات تحتويها بشكل متزامن (synchronous). وقد ينفّذ أيضًا أي تحديثات معلّقة، أو Effects، أو تحديثات داخل الـ Effects. وإذا حدث suspend لأحد التحديثات نتيجة هذا الاستدعاء لـ `flushSync`، فقد يُعاد عرض الـ fallbacks.

#### القيمة المُرجعة {/*returns*/}

تُرجع `flushSync` القيمة `undefined`.

#### محاذير {/*caveats*/}

* قد تضرّ `flushSync` بالأداء ضررًا كبيرًا. استخدمها باعتدال.
* قد تجبر `flushSync` حدود Suspense المعلّقة على عرض حالة `fallback`.
* قد تشغّل `flushSync` الـ Effects المعلّقة وتطبّق أي تحديثات تحتويها بشكل متزامن (synchronous) قبل أن تنتهي.
* قد تنفّذ `flushSync` تحديثات من خارج الـ callback عند الحاجة لتنفيذ التحديثات التي بداخلها. فمثلًا، إذا كانت هناك تحديثات معلّقة ناتجة عن نقرة، فقد ينفّذها React قبل تنفيذ التحديثات داخل الـ callback.

---

## الاستخدام {/*usage*/}

### تنفيذ التحديثات للتكامل مع المكتبات الخارجية {/*flushing-updates-for-third-party-integrations*/}

عند التكامل مع شيفرة خارجية مثل الـ APIs الخاصة بالمتصفح أو مكتبات واجهة المستخدم، قد يلزم إجبار React على تنفيذ التحديثات. استخدم `flushSync` لإجبار React على تنفيذ أي <CodeStep step={1}>تحديثات للحالة (state)</CodeStep> داخل الـ callback بشكل متزامن (synchronous):

```js [[1, 2, "setSomething(123)"]]
flushSync(() => {
  setSomething(123);
});
// By this line, the DOM is updated.
```

وهذا يضمن أنه عند تنفيذ السطر التالي من الشيفرة، يكون React قد حدّث الـ DOM بالفعل.

**استخدام `flushSync` غير شائع، والإكثار منه قد يضرّ بأداء تطبيقك ضررًا كبيرًا.** إذا كان تطبيقك يستخدم الـ APIs في React فقط ولا يتكامل مع مكتبات خارجية، فلا حاجة إلى `flushSync`.

ومع ذلك، قد تكون مفيدة للتكامل مع شيفرة خارجية مثل الـ APIs الخاصة بالمتصفح.

تتوقع بعض الـ APIs الخاصة بالمتصفح أن تُكتب النتائج داخل الـ callbacks في الـ DOM بشكل متزامن، مع نهاية الـ callback، ليتمكن المتصفح من فعل شيء بالـ DOM الذي عمل React render له. وفي معظم الحالات يتولى React ذلك تلقائيًا. لكن في بعض الحالات قد يلزم فرض تحديث متزامن.

فمثلًا، يتيح لك الـ API الخاص بالمتصفح `onbeforeprint` تغيير الصفحة قبل فتح نافذة الطباعة مباشرةً. وهذا مفيد لتطبيق أنماط طباعة مخصصة تجعل المستند يظهر بشكل أفضل عند الطباعة. في المثال التالي، تستخدم `flushSync` داخل الـ callback `onbeforeprint` لـ"دفع" حالة React إلى الـ DOM فورًا. وبذلك، عند فتح نافذة الطباعة، تعرض `isPrinting` القيمة "yes":

<Sandpack>

```js src/App.js active
import { useState, useEffect } from 'react';
import { flushSync } from 'react-dom';

export default function PrintApp() {
  const [isPrinting, setIsPrinting] = useState(false);

  useEffect(() => {
    function handleBeforePrint() {
      flushSync(() => {
        setIsPrinting(true);
      })
    }

    function handleAfterPrint() {
      setIsPrinting(false);
    }

    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    }
  }, []);

  return (
    <>
      <h1>isPrinting: {isPrinting ? 'yes' : 'no'}</h1>
      <button onClick={() => window.print()}>
        Print
      </button>
    </>
  );
}
```

</Sandpack>

بدون `flushSync`، ستعرض نافذة الطباعة القيمة "no" للمتغير `isPrinting`. والسبب أن React يجمّع التحديثات (batching) بشكل غير متزامن (asynchronous)، فتظهر نافذة الطباعة قبل تحديث الحالة.

<Pitfall>

قد تضرّ `flushSync` بالأداء ضررًا كبيرًا، وقد تجبر حدود Suspense المعلّقة على عرض حالة الـ fallback الخاصة بها على نحو غير متوقع.

في معظم الأحيان يمكن تجنّب `flushSync`، لذا استخدم `flushSync` كحل أخير.

</Pitfall>

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### تظهر لي رسالة خطأ: "flushSync was called from inside a lifecycle method" {/*im-getting-an-error-flushsync-was-called-from-inside-a-lifecycle-method*/}


لا يمكن لـ React تنفيذ `flushSync` في منتصف الـ render. فإذا استدعيتها حينها، فلن تفعل شيئًا (noop) وسيعرض React تحذيرًا:

<ConsoleBlock level="error">

Warning: flushSync was called from inside a lifecycle method. React cannot flush when React is already rendering. Consider moving this call to a scheduler task or micro task.

</ConsoleBlock>

ويشمل ذلك استدعاء `flushSync` داخل:

- عمل render للـ component.
- الـ Hooks `useLayoutEffect` أو `useEffect`.
- دوال دورة الحياة (lifecycle) في الـ class components.

فمثلًا، استدعاء `flushSync` داخل Effect لن يفعل شيئًا وسيعرض React تحذيرًا:

```js
import { useEffect } from 'react';
import { flushSync } from 'react-dom';

function MyComponent() {
  useEffect(() => {
    // 🚩 Wrong: calling flushSync inside an effect
    flushSync(() => {
      setSomething(newValue);
    });
  }, []);

  return <div>{/* ... */}</div>;
}
```

ولحل ذلك، ستحتاج عادةً إلى نقل استدعاء `flushSync` إلى حدث (event):

```js
function handleClick() {
  // ✅ Correct: flushSync in event handlers is safe
  flushSync(() => {
    setSomething(newValue);
  });
}
```


وإذا كان نقله إلى حدث صعبًا، فيمكنك تأجيل `flushSync` داخل microtask:

```js {3,7}
useEffect(() => {
  // ✅ Correct: defer flushSync to a microtask
  queueMicrotask(() => {
    flushSync(() => {
      setSomething(newValue);
    });
  });
}, []);
```

وهذا يتيح للـ render الحالي أن ينتهي، ثم يجدول render متزامنًا (synchronous) آخر لتنفيذ التحديثات.

<Pitfall>

قد تضرّ `flushSync` بالأداء ضررًا كبيرًا، لكن هذا النمط تحديدًا أسوأ على الأداء. جرّب كل الخيارات الأخرى قبل استدعاء `flushSync` داخل microtask كمخرج طوارئ (escape hatch).

</Pitfall>
