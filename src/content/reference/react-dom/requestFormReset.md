---
title: requestFormReset
---

<Intro>

تتيح لك `requestFormReset` إعادة ضبط نموذج يديره React بعد انتهاء Action أو Transition.

```js
requestFormReset(form)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `requestFormReset(form)` {/*requestformreset*/}

استدعِ `requestFormReset` لطلب إعادة ضبط النموذج بعد اكتمال الـ Action أو الـ Transition الحالي.

```js
import { startTransition } from 'react';
import { requestFormReset } from 'react-dom';

function handleSubmit(form) {
  startTransition(async () => {
    const formData = new FormData(form);
    requestFormReset(form);
    await save(formData);
  });
}
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `form`: [عنصر (element) نموذج HTML](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement) يعرضه React.

#### القيمة المُرجعة {/*returns*/}

لا تُرجع `requestFormReset` شيئًا.

#### محاذير {/*caveats*/}

* مرِّر عنصر (element) نموذج يعرضه React. تمرير عنصر ليس نموذجًا، أو نموذج لا يديره React، يرمي خطأً.
* `requestFormReset` مخصصة للـ Actions والـ Transitions. إذا استُدعيت خارج Action أو Transition، يعرض React تحذيرًا في وضع التطوير وينفّذ إعادة ضبط متزامنة (synchronous).
* `requestFormReset` مفيدة عندما تنفّذ منطق إرسال النموذج بنفسك (مثلًا باستخدام `onSubmit` مع `startTransition`) وتريد مع ذلك سلوك إعادة الضبط الذي يوفره React.
* يطلب هذا الـ API إعادة ضبط الحقول غير المتحكَّم بها (uncontrolled). أما الحقول المتحكَّم بها (controlled)، فعالج إعادة ضبطها بتحديث الحالة (state)، كما في `onReset`.

---

## الاستخدام {/*usage*/}

### طلب إعادة الضبط في Action مخصص للنموذج {/*requesting-a-reset-in-a-custom-form-action*/}

يعيد React تلقائيًا [ضبط الحقول غير المتحكَّم بها (uncontrolled) بعد نجاح إرسال `<form action={...}>`](/reference/react-dom/components/form#handle-form-submission-with-an-action-prop). وعندما تنفّذ الإرسال يدويًا، يمكنك الحصول على السلوك نفسه باستدعاء `requestFormReset`.

```js
import { startTransition } from 'react';
import { requestFormReset } from 'react-dom';

function SearchForm() {
  async function onSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      requestFormReset(form);
      await submitSearch(formData);
    });
  }

  return (
    <form onSubmit={onSubmit}>
      <input name="query" defaultValue="react" />
      <button type="submit">Search</button>
    </form>
  );
}
```

إذا كان الإرسال لديك يستخدم السلوك المدمج لـ `<form action={...}>`، فلا حاجة إلى استدعاء `requestFormReset` يدويًا.
