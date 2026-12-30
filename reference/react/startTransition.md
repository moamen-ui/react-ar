---
title: startTransition
---

<Intro>

تتيح لك `startTransition` عمل render لجزء من واجهة المستخدم في الخلفية.

```js
startTransition(action)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `startTransition(action)` {/*starttransition*/}

تتيح لك الدالة `startTransition` وسم تحديث للحالة (state) على أنه Transition.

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

* `action`: دالة (function) تحدّث بعض الحالة (state) عبر استدعاء واحدة أو أكثر من [دوال الضبط `set`](/reference/react/useState#setstate). يستدعي React الدالة `action` فورًا دون أي معاملات (parameter)، ويَسِم جميع تحديثات الحالة المجدولة بشكل متزامن (synchronous) أثناء استدعاء الدالة `action` على أنها Transitions. وتُدرج في الـ Transition أي استدعاءات غير متزامنة (asynchronous) تنتظرها (await) داخل `action`، لكنها تتطلب حاليًا تغليف أي دوال الضبط `set` تأتي بعد `await` داخل `startTransition` إضافية (راجع [استكشاف الأخطاء وإصلاحها](/reference/react/useTransition#react-doesnt-treat-my-state-update-after-await-as-a-transition)). وتحديثات الحالة الموسومة بأنها Transitions ستكون [غير حاجبة](#marking-a-state-update-as-a-non-blocking-transition) و[لن تعرض مؤشرات تحميل غير مرغوب فيها.](/reference/react/useTransition#preventing-unwanted-loading-indicators).

#### القيمة المُرجعة {/*returns*/}

لا تُرجع `startTransition` أي شيء.

#### محاذير {/*caveats*/}

* لا توفر `startTransition` طريقة لمعرفة ما إذا كان الـ Transition قيد التنفيذ. ولعرض مؤشر انتظار أثناء سير الـ Transition، تحتاج إلى استخدام [`useTransition`](/reference/react/useTransition) بدلًا منها.

* لا يمكنك تغليف تحديث داخل Transition إلا إذا كانت دالة الضبط `set` الخاصة بتلك الحالة (state) متاحة لك. وإذا أردت بدء Transition استجابةً لـ prop ما أو لقيمة مُرجعة من custom Hook، فجرّب [`useDeferredValue`](/reference/react/useDeferredValue) بدلًا من ذلك.

* تُستدعى الدالة التي تمررها إلى `startTransition` فورًا، وتُوسم جميع تحديثات الحالة التي تحدث أثناء تنفيذها على أنها Transitions. وإذا حاولت إجراء تحديثات للحالة داخل `setTimeout`، على سبيل المثال، فلن تُوسم على أنها Transitions.

* يجب تغليف أي تحديثات للحالة تأتي بعد أي طلبات (request) غير متزامنة داخل `startTransition` أخرى لوسمها على أنها Transitions. وهذا قيد معروف نخطط لإصلاحه في المستقبل (راجع [استكشاف الأخطاء وإصلاحها](/reference/react/useTransition#react-doesnt-treat-my-state-update-after-await-as-a-transition)).

* تقاطع تحديثات الحالة الأخرى تحديث الحالة الموسوم بأنه Transition. فعلى سبيل المثال، إذا حدّثت component خاصًا بمخطط بياني داخل Transition، ثم بدأت الكتابة في حقل إدخال بينما المخطط في منتصف عمل re-render، فسيعيد React بدء عمل الـ render على الـ component الخاص بالمخطط بعد معالجة تحديث حالة حقل الإدخال.

* لا يمكن استخدام تحديثات الـ Transition للتحكم في حقول إدخال النصوص.

* إذا كانت هناك عدة Transitions جارية، فإن React يجمعها (batching) معًا حاليًا. وهذا قيد قد يُزال في إصدار مستقبلي.

---

## الاستخدام {/*usage*/}

### وسم تحديث للحالة على أنه Transition غير حاجب {/*marking-a-state-update-as-a-non-blocking-transition*/}

يمكنك وسم تحديث للحالة (state) على أنه *Transition* بتغليفه في استدعاء `startTransition`:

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

تتيح لك الـ Transitions إبقاء تحديثات واجهة المستخدم سريعة الاستجابة حتى على الأجهزة البطيئة.

مع الـ Transition، تبقى واجهتك سريعة الاستجابة في منتصف عمل re-render. فعلى سبيل المثال، إذا نقر المستخدم على تبويب ثم غيّر رأيه ونقر على تبويب آخر، فيمكنه ذلك دون انتظار انتهاء الـ re-render الأول.

<Note>

تشبه `startTransition` الـ Hook [`useTransition`](/reference/react/useTransition) كثيرًا، إلا أنها لا توفر العلم `isPending` لمعرفة ما إذا كان الـ Transition جاريًا. كما أن هذه الدالة (function) المستقلة غير مرتبطة بأي component، فإذا رمت الدالة الممررة إليها خطأً أو أرجعت Promise مرفوضًا، فإن React يبلّغ عن الخطأ عبر [`reportError`](https://developer.mozilla.org/en-US/docs/Web/API/Window/reportError). يمكنك استدعاء `startTransition` عندما لا يكون `useTransition` متاحًا. فعلى سبيل المثال، تعمل `startTransition` خارج الـ components، كما في الاستدعاء من مكتبة بيانات.

[تعرّف على الـ Transitions وشاهد الأمثلة في صفحة `useTransition`.](/reference/react/useTransition)

</Note>
