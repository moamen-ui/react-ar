---
title: useId
---

<Intro>

`useId` هو Hook في React لتوليد معرّفات فريدة يمكن تمريرها إلى سمات إمكانية الوصول (attribute).

```js
const id = useId()
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useId()` {/*useid*/}

استدعِ `useId` في المستوى الأعلى من الـ component لتوليد معرّف فريد:

```js
import { useId } from 'react';

function PasswordField() {
  const passwordHintId = useId();
  // ...
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

لا يقبل `useId` أي معاملات (parameter).

#### القيمة المُرجعة {/*returns*/}

يُرجع `useId` سلسلة نصية (string) لمعرّف فريد مرتبط باستدعاء `useId` هذا تحديدًا في هذا الـ component تحديدًا.

#### محاذير {/*caveats*/}

* `useId` هو Hook، لذا لا يمكنك استدعاؤه إلا **في المستوى الأعلى من الـ component** أو من الـ Hooks الخاصة بك. لا يمكنك استدعاؤه داخل الحلقات أو الشروط. إذا احتجت إلى ذلك، فاستخرج component جديدًا وانقل الحالة (state) إليه.

* **لا ينبغي استخدام `useId` لتوليد مفاتيح (key) الـ cache** من أجل [use()](/reference/react/use). يكون المعرّف ثابتًا ما دام الـ component في حالة mount، لكنه قد يتغير أثناء الـ render. ينبغي توليد مفاتيح الـ cache من بياناتك.

* **لا ينبغي استخدام `useId` لتوليد المفاتيح** في قائمة. [ينبغي توليد المفاتيح من بياناتك.](/learn/rendering-lists#where-to-get-your-key)

* لا يمكن حاليًا استخدام `useId` في [الـ Server Components غير المتزامنة](/reference/rsc/server-components#async-components-with-server-components).

---

## الاستخدام {/*usage*/}

<Pitfall>

**لا تستدعِ `useId` لتوليد المفاتيح (key) في قائمة.** [ينبغي توليد المفاتيح من بياناتك.](/learn/rendering-lists#where-to-get-your-key)

</Pitfall>

### توليد معرّفات فريدة لسمات إمكانية الوصول {/*generating-unique-ids-for-accessibility-attributes*/}

استدعِ `useId` في المستوى الأعلى من الـ component لتوليد معرّف فريد:

```js [[1, 4, "passwordHintId"]]
import { useId } from 'react';

function PasswordField() {
  const passwordHintId = useId();
  // ...
```

يمكنك بعد ذلك تمرير <CodeStep step={1}>المعرّف المولَّد</CodeStep> إلى سمات (attribute) مختلفة:

```js [[1, 2, "passwordHintId"], [1, 3, "passwordHintId"]]
<>
  <input type="password" aria-describedby={passwordHintId} />
  <p id={passwordHintId}>
</>
```

**لنستعرض مثالًا لنرى متى يكون ذلك مفيدًا.**

تتيح لك [سمات إمكانية الوصول في HTML](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA) مثل [`aria-describedby`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-describedby) تحديد أن وسمين مرتبطان ببعضهما. على سبيل المثال، يمكنك تحديد أن عنصرًا (element)، مثل حقل إدخال، يصفه عنصر آخر، مثل فقرة.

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

لكن كتابة المعرّفات مباشرةً في الشيفرة بهذا الشكل ليست ممارسة جيدة في React. فقد يعمل React render للـ component أكثر من مرة في الصفحة، بينما يجب أن تكون المعرّفات فريدة! بدلًا من كتابة المعرّف مباشرةً في الشيفرة، ولّد معرّفًا فريدًا باستخدام `useId`:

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

عند استخدام [الـ server rendering](/reference/react-dom/server)، **يتطلب `useId` أن تكون شجرة (tree) الـ components متطابقة على الخادم (server) والعميل (client)**. إذا لم تتطابق تمامًا الشجرتان اللتان تعمل لهما render على الخادم والعميل، فلن تتطابق المعرّفات المولَّدة.

</Pitfall>

<DeepDive>

#### لماذا يُعد useId أفضل من عدّاد متزايد؟ {/*why-is-useid-better-than-an-incrementing-counter*/}

قد تتساءل لماذا يُعد `useId` أفضل من زيادة متغير (variable) عام مثل `nextId++`.

الفائدة الأساسية لـ `useId` هي أن React يضمن عمله مع [الـ server rendering.](/reference/react-dom/server) أثناء الـ server rendering، تولّد الـ components مخرجات HTML. ولاحقًا على العميل (client)، يربط [الـ hydration](/reference/react-dom/client/hydrateRoot) معالجات الأحداث (event handler) الخاصة بك بشيفرة HTML المولَّدة. ولكي ينجح الـ hydration، يجب أن تتطابق مخرجات العميل مع شيفرة HTML الواردة من الخادم (server).

من الصعب جدًا ضمان ذلك باستخدام عدّاد متزايد، لأن ترتيب عمل hydrate للـ Client Components قد لا يطابق الترتيب الذي أُرسلت به شيفرة HTML من الخادم. باستدعاء `useId`، تضمن أن الـ hydration سينجح، وأن المخرجات ستتطابق بين الخادم والعميل.

داخل React، يُولَّد `useId` من "مسار الأب (parent)" للـ component الذي يستدعيه. ولهذا السبب، إذا كانت شجرة (tree) العميل وشجرة الخادم متماثلتين، فسيتطابق "مسار الأب" بغض النظر عن ترتيب الـ render.

</DeepDive>

---

### توليد معرّفات لعدة عناصر مترابطة {/*generating-ids-for-several-related-elements*/}

إذا احتجت إلى إعطاء معرّفات لعدة عناصر (element) مترابطة، فيمكنك استدعاء `useId` لتوليد بادئة مشتركة لها:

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

إذا كنت تعمل render لعدة تطبيقات React مستقلة في صفحة واحدة، فمرّر `identifierPrefix` كخيار إلى استدعاءات [`createRoot`](/reference/react-dom/client/createRoot#parameters) أو [`hydrateRoot`](/reference/react-dom/client/hydrateRoot). يضمن ذلك ألا تتعارض أبدًا المعرّفات التي يولّدها التطبيقان المختلفان، لأن كل معرّف مولَّد باستخدام `useId` سيبدأ بالبادئة المميزة التي حددتها.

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

إذا كنت [تعمل render لعدة تطبيقات React مستقلة في الصفحة نفسها](#specifying-a-shared-prefix-for-all-generated-ids)، وكان بعض هذه التطبيقات يستخدم الـ server rendering، فتأكد من أن `identifierPrefix` الذي تمرّره إلى استدعاء [`hydrateRoot`](/reference/react-dom/client/hydrateRoot) على جانب العميل (client) هو نفسه `identifierPrefix` الذي تمرّره إلى [الـ APIs الخاصة بالخادم (server)](/reference/react-dom/server) مثل [`renderToPipeableStream`.](/reference/react-dom/server/renderToPipeableStream)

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
