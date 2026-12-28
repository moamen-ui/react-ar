---
title: useInsertionEffect
---

<Pitfall>

`useInsertionEffect` مخصص لمؤلفي مكتبات CSS-in-JS. ما لم تكن تعمل على مكتبة CSS-in-JS وتحتاج إلى مكان لحقن الأنماط، فالأرجح أنك تريد استخدام [`useEffect`](/reference/react/useEffect) أو [`useLayoutEffect`](/reference/react/useLayoutEffect) بدلًا منه.

</Pitfall>

<Intro>

يتيح `useInsertionEffect` إدراج عناصر في DOM قبل تشغيل أي تأثيرات تخطيط (layout Effects).

```js
useInsertionEffect(setup, dependencies?)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useInsertionEffect(setup, dependencies?)` {/*useinsertioneffect*/}

استدعِ `useInsertionEffect` لإدراج الأنماط قبل تشغيل أي تأثيرات (Effects) قد تحتاج إلى قراءة التخطيط:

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

* `setup`: الدالة التي تحتوي على منطق التأثير (Effect). يمكن لدالة الإعداد أن تُرجع اختياريًا دالة *تنظيف*. عندما يُضاف مكوّنك إلى DOM، وقبل تشغيل أي تأثيرات تخطيط، يشغّل React دالة الإعداد. وبعد كل إعادة تصيير تتغير فيها التبعيات، يشغّل React أولًا دالة التنظيف (إن وفّرتها) بالقيم القديمة، ثم يشغّل دالة الإعداد بالقيم الجديدة. وعندما يُزال مكوّنك من DOM، يشغّل React دالة التنظيف.

* `dependencies` **اختياري**: قائمة بجميع القيم التفاعلية (reactive values) المُشار إليها داخل شيفرة `setup`. تشمل القيم التفاعلية الخصائص (props) والحالة (state) وجميع المتغيرات والدوال المعرّفة مباشرةً داخل جسم مكوّنك. إذا كان المدقق (linter) لديك [مهيّأً لـ React](/learn/editor-setup#linting)، فسيتحقق من أن كل قيمة تفاعلية محددة بشكل صحيح كتبعية. يجب أن يكون عدد عناصر قائمة التبعيات ثابتًا وأن تُكتب مباشرةً بالصيغة `[dep1, dep2, dep3]`. يقارن React كل تبعية بقيمتها السابقة باستخدام خوارزمية المقارنة [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is). وإذا لم تحدد التبعيات إطلاقًا، فسيُعاد تشغيل التأثير بعد كل إعادة تصيير للمكوّن.

#### القيمة المُرجعة {/*returns*/}

يُرجع `useInsertionEffect` القيمة `undefined`.

#### محاذير {/*caveats*/}

* تعمل التأثيرات (Effects) على العميل فقط. ولا تعمل أثناء التصيير على الخادم.
* لا يمكنك تحديث الحالة من داخل `useInsertionEffect`.
* عند تشغيل `useInsertionEffect`، لا تكون المراجع (refs) قد رُبطت بعد.
* قد يعمل `useInsertionEffect` قبل تحديث DOM أو بعده. يجب ألا تعتمد على كون DOM محدَّثًا في وقت معيّن.
* بخلاف أنواع التأثيرات الأخرى، التي تشغّل دالة التنظيف لكل تأثير ثم دالة الإعداد لكل تأثير، يشغّل `useInsertionEffect` دالتي التنظيف والإعداد معًا، مكوّنًا واحدًا في كل مرة. ينتج عن ذلك "تداخل" بين دوال التنظيف ودوال الإعداد.
---

## الاستخدام {/*usage*/}

### حقن الأنماط الديناميكية من مكتبات CSS-in-JS {/*injecting-dynamic-styles-from-css-in-js-libraries*/}

تقليديًا، تُنسَّق مكوّنات React باستخدام CSS العادي.

```js
// In your JS file:
<button className="success" />

// In your CSS file:
.success { color: green; }
```

يفضّل بعض الفرق كتابة الأنماط مباشرةً في شيفرة JavaScript بدلًا من كتابة ملفات CSS. يتطلب ذلك عادةً استخدام مكتبة أو أداة CSS-in-JS. وهناك ثلاث طرق شائعة لـ CSS-in-JS:

1. الاستخراج الثابت إلى ملفات CSS بواسطة مصرِّف
2. الأنماط المضمّنة، مثل `<div style={{ opacity: 1 }}>`
3. حقن وسوم `<style>` وقت التشغيل

إذا كنت تستخدم CSS-in-JS، فننصحك بالجمع بين الطريقتين الأوليين (ملفات CSS للأنماط الثابتة، والأنماط المضمّنة للأنماط الديناميكية). **لا ننصح بحقن وسوم `<style>` وقت التشغيل لسببين:**

1. يجبر الحقن وقت التشغيل المتصفح على إعادة حساب الأنماط بوتيرة أكبر بكثير.
2. قد يكون الحقن وقت التشغيل بطيئًا جدًا إذا حدث في توقيت خاطئ من دورة حياة React.

المشكلة الأولى لا يمكن حلها، لكن `useInsertionEffect` يساعدك على حل المشكلة الثانية.

استدعِ `useInsertionEffect` لإدراج الأنماط قبل تشغيل أي تأثيرات تخطيط:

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

وكما هو الحال مع `useEffect`، لا يعمل `useInsertionEffect` على الخادم. وإذا احتجت إلى جمع قواعد CSS التي استُخدمت على الخادم، فيمكنك فعل ذلك أثناء التصيير:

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

#### كيف يكون هذا أفضل من حقن الأنماط أثناء التصيير أو في useLayoutEffect؟ {/*how-is-this-better-than-injecting-styles-during-rendering-or-uselayouteffect*/}

إذا أدرجت الأنماط أثناء التصيير وكان React يعالج [تحديثًا غير حاجب،](/reference/react/useTransition#perform-non-blocking-updates-with-actions) فسيعيد المتصفح حساب الأنماط في كل إطار أثناء تصيير شجرة المكوّنات، وقد يكون ذلك **بطيئًا للغاية.**

`useInsertionEffect` أفضل من إدراج الأنماط أثناء [`useLayoutEffect`](/reference/react/useLayoutEffect) أو [`useEffect`](/reference/react/useEffect) لأنه يضمن أنه عند تشغيل التأثيرات الأخرى في مكوّناتك تكون وسوم `<style>` قد أُدرجت بالفعل. وإلا فستكون حسابات التخطيط في التأثيرات العادية خاطئة بسبب الأنماط القديمة.

</DeepDive>
