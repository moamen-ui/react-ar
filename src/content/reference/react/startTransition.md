---
title: startTransition
---

<Intro>

تتيح لك `startTransition` تصيير جزء من واجهة المستخدم في الخلفية.

```js
startTransition(action)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `startTransition(action)` {/*starttransition*/}

تتيح لك الدالة `startTransition` وسم تحديث للحالة (state) على أنه انتقال (Transition).

```js {7,9}
import { startTransition } from 'react';

function TabContainer() {
  const [tab, setTab] = useState('about');

  function selectTab(nextTab) {
    startTransition(() => {
      setTab(nextTab);
    });
  }
  // ...
}
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `action`: دالة تحدّث بعض الحالة عبر استدعاء واحدة أو أكثر من [دوال `set`](/reference/react/useState#setstate). يستدعي React الدالة `action` فورًا دون أي وسائط، ويَسِم جميع تحديثات الحالة المجدولة بشكل متزامن أثناء استدعاء الدالة `action` على أنها انتقالات. وتُدرج في الانتقال أي استدعاءات غير متزامنة تنتظرها (await) داخل `action`، لكنها تتطلب حاليًا تغليف أي دوال `set` تأتي بعد `await` داخل `startTransition` إضافية (راجع [استكشاف الأخطاء وإصلاحها](/reference/react/useTransition#react-doesnt-treat-my-state-update-after-await-as-a-transition)). وتحديثات الحالة الموسومة بأنها انتقالات ستكون [غير حاجبة](#marking-a-state-update-as-a-non-blocking-transition) و[لن تعرض مؤشرات تحميل غير مرغوب فيها.](/reference/react/useTransition#preventing-unwanted-loading-indicators).

#### القيمة المُرجعة {/*returns*/}

لا تُرجع `startTransition` أي شيء.

#### محاذير {/*caveats*/}

* لا توفر `startTransition` طريقة لمعرفة ما إذا كان الانتقال قيد التنفيذ. ولعرض مؤشر انتظار أثناء سير الانتقال، تحتاج إلى استخدام [`useTransition`](/reference/react/useTransition) بدلًا منها.

* لا يمكنك تغليف تحديث داخل انتقال إلا إذا كانت دالة `set` الخاصة بتلك الحالة متاحة لك. وإذا أردت بدء انتقال استجابةً لخاصية (prop) ما أو لقيمة مُرجعة من خطّاف مخصص، فجرّب [`useDeferredValue`](/reference/react/useDeferredValue) بدلًا من ذلك.

* تُستدعى الدالة التي تمررها إلى `startTransition` فورًا، وتُوسم جميع تحديثات الحالة التي تحدث أثناء تنفيذها على أنها انتقالات. وإذا حاولت إجراء تحديثات للحالة داخل `setTimeout`، على سبيل المثال، فلن تُوسم على أنها انتقالات.

* يجب تغليف أي تحديثات للحالة تأتي بعد أي طلبات غير متزامنة داخل `startTransition` أخرى لوسمها على أنها انتقالات. وهذا قيد معروف نخطط لإصلاحه في المستقبل (راجع [استكشاف الأخطاء وإصلاحها](/reference/react/useTransition#react-doesnt-treat-my-state-update-after-await-as-a-transition)).

* تقاطع تحديثات الحالة الأخرى تحديث الحالة الموسوم بأنه انتقال. فعلى سبيل المثال، إذا حدّثت مكوّن مخطط بياني داخل انتقال، ثم بدأت الكتابة في حقل إدخال بينما المخطط في منتصف إعادة التصيير، فسيعيد React بدء عمل التصيير على مكوّن المخطط بعد معالجة تحديث حالة حقل الإدخال.

* لا يمكن استخدام تحديثات الانتقال للتحكم في حقول إدخال النصوص.

* إذا كانت هناك عدة انتقالات جارية، فإن React يجمعها (batching) معًا حاليًا. وهذا قيد قد يُزال في إصدار مستقبلي.

---

## الاستخدام {/*usage*/}

### وسم تحديث للحالة على أنه انتقال غير حاجب {/*marking-a-state-update-as-a-non-blocking-transition*/}

يمكنك وسم تحديث للحالة على أنه *انتقال* (Transition) بتغليفه في استدعاء `startTransition`:

```js {7,9}
import { startTransition } from 'react';

function TabContainer() {
  const [tab, setTab] = useState('about');

  function selectTab(nextTab) {
    startTransition(() => {
      setTab(nextTab);
    });
  }
  // ...
}
```

تتيح لك الانتقالات إبقاء تحديثات واجهة المستخدم سريعة الاستجابة حتى على الأجهزة البطيئة.

مع الانتقال، تبقى واجهتك سريعة الاستجابة في منتصف إعادة التصيير. فعلى سبيل المثال، إذا نقر المستخدم على تبويب ثم غيّر رأيه ونقر على تبويب آخر، فيمكنه ذلك دون انتظار انتهاء إعادة التصيير الأولى.

<Note>

تشبه `startTransition` الخطّاف [`useTransition`](/reference/react/useTransition) كثيرًا، إلا أنها لا توفر العلم `isPending` لمعرفة ما إذا كان الانتقال جاريًا. كما أن هذه الدالة المستقلة غير مرتبطة بأي مكوّن، فإذا رمت الدالة الممررة إليها خطأً أو أرجعت وعدًا (Promise) مرفوضًا، فإن React يبلّغ عن الخطأ عبر [`reportError`](https://developer.mozilla.org/en-US/docs/Web/API/Window/reportError). يمكنك استدعاء `startTransition` عندما لا يكون `useTransition` متاحًا. فعلى سبيل المثال، تعمل `startTransition` خارج المكوّنات، كما في الاستدعاء من مكتبة بيانات.

[تعرّف على الانتقالات وشاهد الأمثلة في صفحة `useTransition`.](/reference/react/useTransition)

</Note>
