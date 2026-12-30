---
title: act
---

<Intro>

`act` أداة مساعدة للاختبار تطبّق تحديثات React المعلّقة قبل إجراء التحقق (assertions).

```js
await act(async actFn)
```

</Intro>

لتهيئة component للتحقق، ضع الشيفرة التي تعمل render له وتجري التحديثات داخل استدعاء `await act()`. يجعل هذا اختبارك أقرب إلى طريقة عمل React في المتصفح.

<Note>
قد تجد استخدام `act()` مباشرةً مطوّلًا بعض الشيء. ولتقليل جزء من الشيفرة المتكررة، يمكنك استخدام مكتبة مثل [React Testing Library](https://testing-library.com/docs/react-testing-library/intro) التي تأتي دوالها المساعدة ملفوفة بـ `act()`.
</Note>


<InlineToc />

---

## المرجع {/*reference*/}

### `await act(async actFn)` {/*await-act-async-actfn*/}

عند كتابة اختبارات واجهة المستخدم، يمكن اعتبار مهام مثل الـ render وأحداث المستخدم (event) وجلب البيانات «وحدات» تفاعل مع الواجهة. يوفر React أداة مساعدة تسمى `act()` تتأكد من معالجة جميع التحديثات المتعلقة بهذه «الوحدات» وتطبيقها على الـ DOM قبل إجراء أي تحقق.

يأتي الاسم `act` من نمط [Arrange-Act-Assert](https://wiki.c2.com/?ArrangeActAssert).

```js {2,4}
it ('renders with button disabled', async () => {
  await act(async () => {
    root.render(<TestComponent />)
  });
  expect(container.querySelector('button')).toBeDisabled();
});
```

<Note>

نوصي باستخدام `act` مع `await` ودالة `async`. فرغم أن النسخة المتزامنة تعمل في حالات كثيرة، فإنها لا تعمل في كلها، وبسبب الطريقة التي يجدول بها React التحديثات داخليًا يصعب التنبؤ بالحالات التي يمكنك فيها استخدام النسخة المتزامنة.

سنُهمل النسخة المتزامنة ونزيلها في المستقبل.

</Note>

#### المعاملات {/*parameters*/}

* `async actFn`: دالة (function) غير متزامنة تلفّ عمليات الـ render أو التفاعلات للـ components قيد الاختبار. تُضاف أي تحديثات تُطلق داخل `actFn` إلى قائمة انتظار (queue) داخلية خاصة بـ act، ثم تُفرَّغ معًا لمعالجة التغييرات وتطبيقها على الـ DOM. ولأن الدالة غير متزامنة، سيشغّل React أيضًا أي شيفرة تعبر حدًّا غير متزامن، ويفرّغ أي تحديثات مجدولة.

#### القيمة المُرجعة {/*returns*/}

لا تُرجع `act` أي شيء.

## الاستخدام {/*usage*/}

عند اختبار component، يمكنك استخدام `act` للتحقق من مخرجاته.

فعلى سبيل المثال، لنفترض أن لدينا هذا الـ component `Counter`، توضح أمثلة الاستخدام أدناه كيفية اختباره:

```js
function Counter() {
  const [count, setCount] = useState(0);
  const handleClick = () => {
    setCount(prev => prev + 1);
  }

  useEffect(() => {
    document.title = `You clicked ${count} times`;
  }, [count]);

  return (
    <div>
      <p>You clicked {count} times</p>
      <button onClick={handleClick}>
        Click me
      </button>
    </div>
  )
}
```

### عمل render للـ components في الاختبارات {/*rendering-components-in-tests*/}

لاختبار مخرجات الـ render لأي component، ضع الـ render داخل `act()`:

```js  {10,12}
import {act} from 'react';
import ReactDOMClient from 'react-dom/client';
import Counter from './Counter';

it('can render and update a counter', async () => {
  container = document.createElement('div');
  document.body.appendChild(container);

  // ✅ Render the component inside act().
  await act(() => {
    ReactDOMClient.createRoot(container).render(<Counter />);
  });

  const button = container.querySelector('button');
  const label = container.querySelector('p');
  expect(label.textContent).toBe('You clicked 0 times');
  expect(document.title).toBe('You clicked 0 times');
});
```

هنا ننشئ حاوية، ونضيفها إلى المستند، ثم نعمل render للـ component `Counter` داخل `act()`. يضمن هذا عمل render للـ component وتطبيق الـ Effects الخاصة به قبل إجراء التحقق.

يضمن استخدام `act` تطبيق جميع التحديثات قبل أن نجري التحقق.

### إرسال الأحداث في الاختبارات {/*dispatching-events-in-tests*/}

لاختبار الأحداث (event)، ضع إرسال الحدث داخل `act()`:

```js {17-19}
import {act} from 'react';
import ReactDOMClient from 'react-dom/client';
import Counter from './Counter';

it('can render and update a counter', async () => {
  const container = document.createElement('div');
  document.body.appendChild(container);

  await act(async () => {
    ReactDOMClient.createRoot(container).render(<Counter />);
  });

  const button = container.querySelector('button');
  const label = container.querySelector('p');

  // ✅ Dispatch the event inside act().
  await act(async () => {
    button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });

  expect(label.textContent).toBe('You clicked 1 times');
  expect(document.title).toBe('You clicked 1 times');
});
```

هنا نعمل render للـ component باستخدام `act`، ثم نرسل الحدث داخل `act()` أخرى. يضمن هذا تطبيق جميع التحديثات الناتجة عن الحدث قبل إجراء التحقق.

<Pitfall>

لا تنسَ أن إرسال أحداث DOM لا يعمل إلا إذا أُضيفت حاوية DOM إلى المستند. يمكنك استخدام مكتبة مثل [React Testing Library](https://testing-library.com/docs/react-testing-library/intro) لتقليل الشيفرة المتكررة.

</Pitfall>

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### تظهر لي رسالة الخطأ: "The current testing environment is not configured to support act(...)" {/*error-the-current-testing-environment-is-not-configured-to-support-act*/}

يتطلب استخدام `act` ضبط `global.IS_REACT_ACT_ENVIRONMENT=true` في بيئة الاختبار. والغرض من ذلك ضمان استخدام `act` في البيئة الصحيحة فقط.

إذا لم تضبط هذا المتغير العام، فسترى خطأً كهذا:

<ConsoleBlock level="error">

Warning: The current testing environment is not configured to support act(...)

</ConsoleBlock>

للإصلاح، أضف هذا إلى ملف الإعداد العام لاختبارات React:

```js
global.IS_REACT_ACT_ENVIRONMENT=true
```

<Note>

في أطر الاختبار مثل [React Testing Library](https://testing-library.com/docs/react-testing-library/intro) يكون `IS_REACT_ACT_ENVIRONMENT` مضبوطًا لك مسبقًا.

</Note>
