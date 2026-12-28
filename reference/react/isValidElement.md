---
title: isValidElement
---

<Intro>

تتحقق `isValidElement` مما إذا كانت القيمة عنصر React.

```js
const isElement = isValidElement(value)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `isValidElement(value)` {/*isvalidelement*/}

استدعِ `isValidElement(value)` للتحقق مما إذا كانت `value` عنصر React.

```js
import { isValidElement, createElement } from 'react';

// ✅ React elements
console.log(isValidElement(<p />)); // true
console.log(isValidElement(createElement('p'))); // true

// ❌ Not React elements
console.log(isValidElement(25)); // false
console.log(isValidElement('Hello')); // false
console.log(isValidElement({ age: 42 })); // false
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `value`: القيمة `value` التي تريد التحقق منها. يمكن أن تكون قيمة من أي نوع.

#### القيمة المُرجعة {/*returns*/}

تُرجع `isValidElement` القيمة `true` إذا كانت `value` عنصر React، وتُرجع `false` فيما عدا ذلك.

#### محاذير {/*caveats*/}

* **لا يُعدّ من عناصر React إلا [وسوم JSX](/learn/writing-markup-with-jsx) والكائنات التي تُرجعها [`createElement`](/reference/react/createElement).** فمثلًا، رغم أن رقمًا مثل `42` *عقدة* React صالحة (ويمكن إرجاعه من مكوّن)، فإنه ليس عنصر React صالحًا. كما أن المصفوفات والبوابات (portals) المنشأة عبر [`createPortal`](/reference/react-dom/createPortal) *لا* تُعدّ عناصر React أيضًا.

---

## الاستخدام {/*usage*/}

### التحقق مما إذا كان شيء ما عنصر React {/*checking-if-something-is-a-react-element*/}

استدعِ `isValidElement` للتحقق مما إذا كانت قيمة ما *عنصر React.*

عناصر React هي:

- القيم الناتجة عن كتابة [وسم JSX](/learn/writing-markup-with-jsx)
- القيم الناتجة عن استدعاء [`createElement`](/reference/react/createElement)

بالنسبة إلى عناصر React، تُرجع `isValidElement` القيمة `true`:

```js
import { isValidElement, createElement } from 'react';

// ✅ JSX tags are React elements
console.log(isValidElement(<p />)); // true
console.log(isValidElement(<MyComponent />)); // true

// ✅ Values returned by createElement are React elements
console.log(isValidElement(createElement('p'))); // true
console.log(isValidElement(createElement(MyComponent))); // true
```

أما أي قيم أخرى، مثل السلاسل النصية أو الأرقام أو أي كائنات ومصفوفات أخرى، فليست عناصر React.

وبالنسبة إليها، تُرجع `isValidElement` القيمة `false`:

```js
// ❌ These are *not* React elements
console.log(isValidElement(null)); // false
console.log(isValidElement(25)); // false
console.log(isValidElement('Hello')); // false
console.log(isValidElement({ age: 42 })); // false
console.log(isValidElement([<div />, <div />])); // false
console.log(isValidElement(MyComponent)); // false
```

نادرًا جدًا ما تحتاج إلى `isValidElement`. وتفيد غالبًا عندما تستدعي واجهة برمجية أخرى تقبل العناصر *فقط* (مثل [`cloneElement`](/reference/react/cloneElement)) وتريد تجنّب الخطأ حين لا يكون الوسيط الذي تمرّره عنصر React.

وما لم يكن لديك سبب محدد جدًا لإضافة التحقق بـ `isValidElement`، فالأرجح أنك لا تحتاج إليه.

<DeepDive>

#### عناصر React مقابل عُقد React {/*react-elements-vs-react-nodes*/}

عند كتابة مكوّن، يمكنك أن تُرجع منه أي نوع من *عُقد React*:

```js
function MyComponent() {
  // ... you can return any React node ...
}
```

يمكن أن تكون عقدة React:

- عنصر React منشأ مثل `<div />` أو `createElement('div')`
- بوابة (portal) منشأة عبر [`createPortal`](/reference/react-dom/createPortal)
- سلسلة نصية
- رقم
- `true` أو `false` أو `null` أو `undefined` (ولا تُعرض)
- مصفوفة من عُقد React أخرى

**لاحظ أن `isValidElement` تتحقق مما إذا كان الوسيط *عنصر React،* لا مما إذا كان عقدة React.** فمثلًا، `42` ليس عنصر React صالحًا، لكنه عقدة React صالحة تمامًا:

```js
function MyComponent() {
  return 42; // It's ok to return a number from component
}
```

ولهذا لا ينبغي استخدام `isValidElement` للتحقق مما إذا كان شيء ما قابلًا للتصيير.

</DeepDive>
