---
title: useId
---

<Intro>

`useId` خطّاف (Hook) في React لتوليد معرّفات فريدة يمكن تمريرها إلى سمات إمكانية الوصول (accessibility attributes).

```js
const id = useId()
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useId()` {/*useid*/}

استدعِ `useId` في المستوى الأعلى من مكوّنك لتوليد معرّف فريد:

```js
import { useId } from 'react';

function PasswordField() {
  const passwordHintId = useId();
  // ...
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

لا يقبل `useId` أي معاملات.

#### القيمة المُرجعة {/*returns*/}

يُرجع `useId` سلسلة نصية لمعرّف فريد مرتبط باستدعاء `useId` هذا تحديدًا في هذا المكوّن تحديدًا.

#### محاذير {/*caveats*/}

* `useId` خطّاف، لذا لا يمكنك استدعاؤه إلا **في المستوى الأعلى من مكوّنك** أو من خطّافاتك الخاصة. لا يمكنك استدعاؤه داخل الحلقات أو الشروط. إذا احتجت إلى ذلك، فاستخرج مكوّنًا جديدًا وانقل الحالة إليه.

* **لا ينبغي استخدام `useId` لتوليد مفاتيح ذاكرة التخزين المؤقت (cache keys)** من أجل [use()](/reference/react/use). يكون المعرّف ثابتًا ما دام المكوّن مركّبًا، لكنه قد يتغير أثناء التصيير. ينبغي توليد مفاتيح ذاكرة التخزين المؤقت من بياناتك.

* **لا ينبغي استخدام `useId` لتوليد المفاتيح (keys)** في قائمة. [ينبغي توليد المفاتيح من بياناتك.](/learn/rendering-lists#where-to-get-your-key)

* لا يمكن حاليًا استخدام `useId` في [مكوّنات الخادم غير المتزامنة](/reference/rsc/server-components#async-components-with-server-components).

---

## الاستخدام {/*usage*/}

<Pitfall>

**لا تستدعِ `useId` لتوليد المفاتيح في قائمة.** [ينبغي توليد المفاتيح من بياناتك.](/learn/rendering-lists#where-to-get-your-key)

</Pitfall>

### توليد معرّفات فريدة لسمات إمكانية الوصول {/*generating-unique-ids-for-accessibility-attributes*/}

استدعِ `useId` في المستوى الأعلى من مكوّنك لتوليد معرّف فريد:

```js [[1, 4, "passwordHintId"]]
import { useId } from 'react';

function PasswordField() {
  const passwordHintId = useId();
  // ...
```

يمكنك بعد ذلك تمرير <CodeStep step={1}>المعرّف المولَّد</CodeStep> إلى سمات مختلفة:

```js [[1, 2, "passwordHintId"], [1, 3, "passwordHintId"]]
<>
  <input type="password" aria-describedby={passwordHintId} />
  <p id={passwordHintId}>
</>
```

**لنستعرض مثالًا لنرى متى يكون ذلك مفيدًا.**

تتيح لك [سمات إمكانية الوصول في HTML](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA) مثل [`aria-describedby`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-describedby) تحديد أن وسمين مرتبطان ببعضهما. على سبيل المثال، يمكنك تحديد أن عنصرًا (مثل حقل إدخال) يصفه عنصر آخر (مثل فقرة).

في HTML العادية، ستكتب ذلك هكذا:

```html {5,8}
<label>
  Password:
  <input
    type="password"
    aria-describedby="password-hint"
  />
</label>
<p id="password-hint">
  The password should contain at least 18 characters
</p>
```

لكن كتابة المعرّفات مباشرةً في الشيفرة بهذا الشكل ليست ممارسة جيدة في React. فقد يُصيَّر المكوّن أكثر من مرة في الصفحة، بينما يجب أن تكون المعرّفات فريدة! بدلًا من كتابة المعرّف مباشرةً في الشيفرة، ولّد معرّفًا فريدًا باستخدام `useId`:

```js {4,11,14}
import { useId } from 'react';

function PasswordField() {
  const passwordHintId = useId();
  return (
    <>
      <label>
        Password:
        <input
          type="password"
          aria-describedby={passwordHintId}
        />
      </label>
      <p id={passwordHintId}>
        The password should contain at least 18 characters
      </p>
    </>
  );
}
```

الآن، حتى إذا ظهر `PasswordField` عدة مرات على الشاشة، فلن تتعارض المعرّفات المولَّدة.

<Sandpack>

```js
import { useId } from 'react';

function PasswordField() {
  const passwordHintId = useId();
  return (
    <>
      <label>
        Password:
        <input
          type="password"
          aria-describedby={passwordHintId}
        />
      </label>
      <p id={passwordHintId}>
        The password should contain at least 18 characters
      </p>
    </>
  );
}

export default function App() {
  return (
    <>
      <h2>Choose password</h2>
      <PasswordField />
      <h2>Confirm password</h2>
      <PasswordField />
    </>
  );
}
```

```css
input { margin: 5px; }
```

</Sandpack>

[شاهد هذا الفيديو](https://www.youtube.com/watch?v=0dNzNcuEuOo) لترى الفرق في تجربة المستخدم مع التقنيات المساعِدة.

<Pitfall>

عند استخدام [التصيير على الخادم](/reference/react-dom/server)، **يتطلب `useId` أن تكون شجرة المكوّنات متطابقة على الخادم والعميل**. إذا لم تتطابق تمامًا الشجرتان اللتان تصيّرهما على الخادم والعميل، فلن تتطابق المعرّفات المولَّدة.

</Pitfall>

<DeepDive>

#### لماذا يُعد useId أفضل من عدّاد متزايد؟ {/*why-is-useid-better-than-an-incrementing-counter*/}

قد تتساءل لماذا يُعد `useId` أفضل من زيادة متغير عام مثل `nextId++`.

الفائدة الأساسية لـ `useId` هي أن React يضمن عمله مع [التصيير على الخادم.](/reference/react-dom/server) أثناء التصيير على الخادم، تولّد مكوّناتك مخرجات HTML. ولاحقًا على العميل، يربط [الترطيب (hydration)](/reference/react-dom/client/hydrateRoot) معالجات الأحداث الخاصة بك بشيفرة HTML المولَّدة. ولكي ينجح الترطيب، يجب أن تتطابق مخرجات العميل مع شيفرة HTML الواردة من الخادم.

من الصعب جدًا ضمان ذلك باستخدام عدّاد متزايد، لأن ترتيب ترطيب مكوّنات العميل قد لا يطابق الترتيب الذي أُرسلت به شيفرة HTML من الخادم. باستدعاء `useId`، تضمن أن الترطيب سينجح، وأن المخرجات ستتطابق بين الخادم والعميل.

داخل React، يُولَّد `useId` من "مسار الأب" للمكوّن الذي يستدعيه. ولهذا السبب، إذا كانت شجرة العميل وشجرة الخادم متماثلتين، فسيتطابق "مسار الأب" بغض النظر عن ترتيب التصيير.

</DeepDive>

---

### توليد معرّفات لعدة عناصر مترابطة {/*generating-ids-for-several-related-elements*/}

إذا احتجت إلى إعطاء معرّفات لعدة عناصر مترابطة، فيمكنك استدعاء `useId` لتوليد بادئة مشتركة لها:

<Sandpack>

```js
import { useId } from 'react';

export default function Form() {
  const id = useId();
  return (
    <form>
      <label htmlFor={id + '-firstName'}>First Name:</label>
      <input id={id + '-firstName'} type="text" />
      <hr />
      <label htmlFor={id + '-lastName'}>Last Name:</label>
      <input id={id + '-lastName'} type="text" />
    </form>
  );
}
```

```css
input { margin: 5px; }
```

</Sandpack>

يتيح لك هذا تجنب استدعاء `useId` لكل عنصر يحتاج إلى معرّف فريد.

---

### تحديد بادئة مشتركة لجميع المعرّفات المولَّدة {/*specifying-a-shared-prefix-for-all-generated-ids*/}

إذا كنت تصيّر عدة تطبيقات React مستقلة في صفحة واحدة، فمرّر `identifierPrefix` كخيار إلى استدعاءات [`createRoot`](/reference/react-dom/client/createRoot#parameters) أو [`hydrateRoot`](/reference/react-dom/client/hydrateRoot). يضمن ذلك ألا تتعارض أبدًا المعرّفات التي يولّدها التطبيقان المختلفان، لأن كل معرّف مولَّد باستخدام `useId` سيبدأ بالبادئة المميزة التي حددتها.

<Sandpack>

```html public/index.html
<!DOCTYPE html>
<html>
  <head><title>My app</title></head>
  <body>
    <div id="root1"></div>
    <div id="root2"></div>
  </body>
</html>
```

```js
import { useId } from 'react';

function PasswordField() {
  const passwordHintId = useId();
  console.log('Generated identifier:', passwordHintId)
  return (
    <>
      <label>
        Password:
        <input
          type="password"
          aria-describedby={passwordHintId}
        />
      </label>
      <p id={passwordHintId}>
        The password should contain at least 18 characters
      </p>
    </>
  );
}

export default function App() {
  return (
    <>
      <h2>Choose password</h2>
      <PasswordField />
    </>
  );
}
```

```js src/index.js active
import { createRoot } from 'react-dom/client';
import App from './App.js';
import './styles.css';

const root1 = createRoot(document.getElementById('root1'), {
  identifierPrefix: 'my-first-app-'
});
root1.render(<App />);

const root2 = createRoot(document.getElementById('root2'), {
  identifierPrefix: 'my-second-app-'
});
root2.render(<App />);
```

```css
#root1 {
  border: 5px solid blue;
  padding: 10px;
  margin: 5px;
}

#root2 {
  border: 5px solid green;
  padding: 10px;
  margin: 5px;
}

input { margin: 5px; }
```

</Sandpack>

---

### استخدام بادئة المعرّفات نفسها على العميل والخادم {/*using-the-same-id-prefix-on-the-client-and-the-server*/}

إذا كنت [تصيّر عدة تطبيقات React مستقلة في الصفحة نفسها](#specifying-a-shared-prefix-for-all-generated-ids)، وكان بعض هذه التطبيقات مصيَّرًا على الخادم، فتأكد من أن `identifierPrefix` الذي تمرّره إلى استدعاء [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) على جانب العميل هو نفسه `identifierPrefix` الذي تمرّره إلى [واجهات الخادم البرمجية](/reference/react-dom/server) مثل [`renderToPipeableStream`.](/reference/react-dom/server/renderToPipeableStream)

```js
// Server
import { renderToPipeableStream } from 'react-dom/server';

const { pipe } = renderToPipeableStream(
  <App />,
  { identifierPrefix: 'react-app1' }
);
```

```js
// Client
import { hydrateRoot } from 'react-dom/client';

const domNode = document.getElementById('root');
const root = hydrateRoot(
  domNode,
  reactNode,
  { identifierPrefix: 'react-app1' }
);
```

لا تحتاج إلى تمرير `identifierPrefix` إذا كان لديك تطبيق React واحد فقط في الصفحة.
