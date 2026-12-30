---
title: useInsertionEffect
---

<Pitfall>

`useInsertionEffect` مخصص لمؤلفي مكتبات CSS-in-JS. ما لم تكن تعمل على مكتبة CSS-in-JS وتحتاج إلى مكان لحقن الأنماط، فالأرجح أنك تريد استخدام [`useEffect`](/reference/react/useEffect) أو [`useLayoutEffect`](/reference/react/useLayoutEffect) بدلًا منه.

</Pitfall>

<Intro>

يتيح `useInsertionEffect` إدراج عناصر (element) في الـ DOM قبل تشغيل أي layout Effects.

```js
useInsertionEffect(setup, dependencies?)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useInsertionEffect(setup, dependencies?)` {/*useinsertioneffect*/}

استدعِ `useInsertionEffect` لإدراج الأنماط قبل تشغيل أي Effects قد تحتاج إلى قراءة التخطيط:

```js
import { useInsertionEffect } from 'react';

// Inside your CSS-in-JS library
function useCSS(rule) {
  useInsertionEffect(() => {
    // ... inject <style> tags here ...
  });
  return rule;
}
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `setup`: الدالة (function) التي تحتوي على منطق الـ Effect. يمكن لدالة الإعداد (setup) أن تُرجع اختياريًا دالة *تنظيف* (cleanup). عندما يُضاف الـ component إلى الـ DOM، وقبل تشغيل أي layout Effects، يشغّل React دالة الإعداد. وبعد كل re-render تتغير فيه الـ dependencies، يشغّل React أولًا دالة التنظيف (إن وفّرتها) بالقيم القديمة، ثم يشغّل دالة الإعداد بالقيم الجديدة. وعندما يُزال الـ component من الـ DOM، يشغّل React دالة التنظيف.

* `dependencies` **اختياري**: قائمة بجميع القيم التفاعلية (reactive) المُشار إليها داخل شيفرة `setup`. تشمل القيم التفاعلية الـ props والحالة (state) وجميع المتغيرات (variable) والدوال المعرّفة مباشرةً داخل جسم الـ component. إذا كان الـ linter لديك [مهيّأً لـ React](/learn/editor-setup#linting)، فسيتحقق من أن كل قيمة تفاعلية محددة بشكل صحيح كـ dependency. يجب أن يكون عدد عناصر قائمة الـ dependencies ثابتًا وأن تُكتب بشكل مضمّن (inline) بالصيغة `[dep1, dep2, dep3]`. يقارن React كل dependency بقيمتها السابقة باستخدام خوارزمية المقارنة [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is). وإذا لم تحدد الـ dependencies إطلاقًا، فسيُعاد تشغيل الـ Effect بعد كل re-render للـ component.

#### القيمة المُرجعة {/*returns*/}

يُرجع `useInsertionEffect` القيمة `undefined`.

#### محاذير {/*caveats*/}

* تعمل الـ Effects على العميل (client) فقط. ولا تعمل أثناء الـ server rendering.
* لا يمكنك تحديث الحالة (state) من داخل `useInsertionEffect`.
* عند تشغيل `useInsertionEffect`، لا تكون الـ refs قد رُبطت بعد.
* قد يعمل `useInsertionEffect` قبل تحديث الـ DOM أو بعده. يجب ألا تعتمد على كون الـ DOM محدَّثًا في وقت معيّن.
* بخلاف أنواع الـ Effects الأخرى، التي تشغّل دالة التنظيف (cleanup) لكل Effect ثم دالة الإعداد (setup) لكل Effect، يشغّل `useInsertionEffect` دالتي التنظيف والإعداد معًا، component واحدًا في كل مرة. ينتج عن ذلك "تداخل" بين دوال التنظيف ودوال الإعداد.
---

## الاستخدام {/*usage*/}

### حقن الأنماط الديناميكية من مكتبات CSS-in-JS {/*injecting-dynamic-styles-from-css-in-js-libraries*/}

تقليديًا، تُنسَّق الـ components في React باستخدام CSS العادي.

```js
// In your JS file:
<button className="success" />

// In your CSS file:
.success { color: green; }
```

يفضّل بعض الفرق كتابة الأنماط مباشرةً في شيفرة JavaScript بدلًا من كتابة ملفات CSS. يتطلب ذلك عادةً استخدام مكتبة أو أداة CSS-in-JS. وهناك ثلاث طرق شائعة لـ CSS-in-JS:

1. الاستخراج الثابت إلى ملفات CSS بواسطة مصرّف (compiler)
2. الأنماط المضمّنة (inline)، مثل `<div style={{ opacity: 1 }}>`
3. حقن وسوم `<style>` وقت التشغيل (runtime)

إذا كنت تستخدم CSS-in-JS، فننصحك بالجمع بين الطريقتين الأوليين (ملفات CSS للأنماط الثابتة، والأنماط المضمّنة للأنماط الديناميكية). **لا ننصح بحقن وسوم `<style>` وقت التشغيل لسببين:**

1. يجبر الحقن وقت التشغيل المتصفح على إعادة حساب الأنماط بوتيرة أكبر بكثير.
2. قد يكون الحقن وقت التشغيل بطيئًا جدًا إذا حدث في توقيت خاطئ من دورة حياة (lifecycle) React.

المشكلة الأولى لا يمكن حلها، لكن `useInsertionEffect` يساعدك على حل المشكلة الثانية.

استدعِ `useInsertionEffect` لإدراج الأنماط قبل تشغيل أي layout Effects:

```js {4-11}
// Inside your CSS-in-JS library
let isInserted = new Set();
function useCSS(rule) {
  useInsertionEffect(() => {
    // As explained earlier, we don't recommend runtime injection of <style> tags.
    // But if you have to do it, then it's important to do in useInsertionEffect.
    if (!isInserted.has(rule)) {
      isInserted.add(rule);
      document.head.appendChild(getStyleForRule(rule));
    }
  });
  return rule;
}

function Button() {
  const className = useCSS('...');
  return <div className={className} />;
}
```

وكما هو الحال مع `useEffect`، لا يعمل `useInsertionEffect` على الخادم (server). وإذا احتجت إلى جمع قواعد CSS التي استُخدمت على الخادم، فيمكنك فعل ذلك أثناء الـ render:

```js {1,4-6}
let collectedRulesSet = new Set();

function useCSS(rule) {
  if (typeof window === 'undefined') {
    collectedRulesSet.add(rule);
  }
  useInsertionEffect(() => {
    // ...
  });
  return rule;
}
```

[اقرأ المزيد عن ترقية مكتبات CSS-in-JS التي تستخدم الحقن وقت التشغيل إلى `useInsertionEffect`.](https://github.com/reactwg/react-18/discussions/110)

<DeepDive>

#### كيف يكون هذا أفضل من حقن الأنماط أثناء الـ render أو في useLayoutEffect؟ {/*how-is-this-better-than-injecting-styles-during-rendering-or-uselayouteffect*/}

إذا أدرجت الأنماط أثناء الـ render وكان React يعالج [تحديثًا غير حاجب،](/reference/react/useTransition#perform-non-blocking-updates-with-actions) فسيعيد المتصفح حساب الأنماط في كل إطار أثناء عمل render لشجرة (tree) الـ components، وقد يكون ذلك **بطيئًا للغاية.**

`useInsertionEffect` أفضل من إدراج الأنماط أثناء [`useLayoutEffect`](/reference/react/useLayoutEffect) أو [`useEffect`](/reference/react/useEffect) لأنه يضمن أنه عند تشغيل الـ Effects الأخرى في الـ components تكون وسوم `<style>` قد أُدرجت بالفعل. وإلا فستكون حسابات التخطيط في الـ Effects العادية خاطئة بسبب الأنماط القديمة.

</DeepDive>
