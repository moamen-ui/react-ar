---
title: createContext
---

<Intro>

تتيح لك `createContext` إنشاء [context](/learn/passing-data-deeply-with-context) يمكن للـ components توفيره أو قراءته.

```js
const SomeContext = createContext(defaultValue)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `createContext(defaultValue)` {/*createcontext*/}

استدعِ `createContext` خارج أي component لإنشاء context.

```js
import { createContext } from 'react';

const ThemeContext = createContext('light');
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `defaultValue`: القيمة التي تريد أن تكون للـ context عندما لا يوجد provider مطابق للـ context في الشجرة (tree) فوق الـ component الذي يقرأ الـ context. وإذا لم تكن لديك قيمة افتراضية ذات معنى، فحدّد `null`. والقيمة الافتراضية مقصود بها أن تكون fallback يُستخدم "ملاذًا أخيرًا". وهي ثابتة ولا تتغير مع الوقت.

#### القيمة المُرجعة {/*returns*/}

تُرجع `createContext` كائن (object) context.

**كائن الـ context نفسه لا يحمل أي معلومات.** إنه يمثّل _أيّ_ context تقرأه الـ components الأخرى أو توفّره. وعادةً ستستخدم [`SomeContext`](#provider) في الـ components الأعلى لتحديد قيمة الـ context، وتستدعي [`useContext(SomeContext)`](/reference/react/useContext) في الـ components الأدنى لقراءتها. ولكائن الـ context بعض الخصائص (property):

* تتيح لك `SomeContext` توفير قيمة الـ context للـ components.
* `SomeContext.Consumer` طريقة بديلة نادرة الاستخدام لقراءة قيمة الـ context.
* `SomeContext.Provider` طريقة قديمة لتوفير قيمة الـ context قبل React 19.

---

### الـ provider `SomeContext` {/*provider*/}

غلّف الـ components بـ provider للـ context لتحديد قيمة هذا الـ context لجميع الـ components بداخله:

```js
function App() {
  const [theme, setTheme] = useState('light');
  // ...
  return (
    <ThemeContext value={theme}>
      <Page />
    </ThemeContext>
  );
}
```

<Note>

بدءًا من React 19، يمكنك عمل render لـ `<SomeContext>` بوصفه provider.

في الإصدارات الأقدم من React، استخدم `<SomeContext.Provider>`.

</Note>

#### الـ props {/*provider-props*/}

* `value`: القيمة التي تريد تمريرها إلى جميع الـ components التي تقرأ هذا الـ context داخل هذا الـ provider، مهما كان عمقها. ويمكن أن تكون قيمة الـ context من أي نوع (type). والـ component الذي يستدعي [`useContext(SomeContext)`](/reference/react/useContext) داخل الـ provider يتلقى `value` الخاصة بأقرب provider مطابق للـ context فوقه.

---

### `SomeContext.Consumer` {/*consumer*/}

قبل وجود `useContext`، كانت هناك طريقة أقدم لقراءة الـ context:

```js
function Button() {
  // 🟡 Legacy way (not recommended)
  return (
    <ThemeContext.Consumer>
      {theme => (
        <button className={theme} />
      )}
    </ThemeContext.Consumer>
  );
}
```

ومع أن هذه الطريقة الأقدم لا تزال تعمل، فإن **الشيفرة المكتوبة حديثًا ينبغي أن تقرأ الـ context باستخدام [`useContext()`](/reference/react/useContext) بدلًا منها:**

```js
function Button() {
  // ✅ Recommended way
  const theme = useContext(ThemeContext);
  return <button className={theme} />;
}
```

#### الـ props {/*consumer-props*/}

* `children`: دالة (function). سيستدعي React الدالة التي تمررها بقيمة الـ context الحالية التي تُحدَّد بالخوارزمية نفسها التي تستخدمها [`useContext()`](/reference/react/useContext)، ويعرض النتيجة التي تُرجعها هذه الدالة. وسيعيد React أيضًا تشغيل هذه الدالة وتحديث واجهة المستخدم كلما تغيّر الـ context القادم من الـ components الأب (parent).

---

## الاستخدام {/*usage*/}

### إنشاء context {/*creating-context*/}

يتيح الـ context للـ components [تمرير المعلومات إلى مستويات عميقة](/learn/passing-data-deeply-with-context) دون تمرير الـ props صراحةً.

استدعِ `createContext` خارج أي component لإنشاء context واحد أو أكثر.

```js [[1, 3, "ThemeContext"], [1, 4, "AuthContext"], [3, 3, "'light'"], [3, 4, "null"]]
import { createContext } from 'react';

const ThemeContext = createContext('light');
const AuthContext = createContext(null);
```

تُرجع `createContext` <CodeStep step={1}>كائن (object) context</CodeStep>. ويمكن للـ components قراءة الـ context بتمريره إلى [`useContext()`](/reference/react/useContext):

```js [[1, 2, "ThemeContext"], [1, 7, "AuthContext"]]
function Button() {
  const theme = useContext(ThemeContext);
  // ...
}

function Profile() {
  const currentUser = useContext(AuthContext);
  // ...
}
```

افتراضيًا، ستكون القيم التي تتلقاها هي <CodeStep step={3}>القيم الافتراضية</CodeStep> التي حددتها عند إنشاء الـ contexts. لكن هذا وحده غير مفيد لأن القيم الافتراضية لا تتغير أبدًا.

الـ context مفيد لأنك تستطيع **توفير قيم أخرى ديناميكية من الـ components:**

```js {8-9,11-12}
function App() {
  const [theme, setTheme] = useState('dark');
  const [currentUser, setCurrentUser] = useState({ name: 'Taylor' });

  // ...

  return (
    <ThemeContext value={theme}>
      <AuthContext value={currentUser}>
        <Page />
      </AuthContext>
    </ThemeContext>
  );
}
```

الآن "يرى" الـ component `Page` وأي components بداخله، مهما كان عمقها، قيم الـ context الممرَّرة. وإذا تغيّرت قيم الـ context الممرَّرة، فسيعمل React re-render للـ components التي تقرأ الـ context أيضًا.

[اقرأ المزيد عن قراءة الـ context وتوفيره، واطّلع على أمثلة.](/reference/react/useContext)

---

### استيراد الـ context وتصديره من ملف {/*importing-and-exporting-context-from-a-file*/}

كثيرًا ما تحتاج الـ components في ملفات مختلفة إلى الوصول إلى الـ context نفسه. ولهذا من الشائع تعريف الـ contexts في ملف منفصل. ثم يمكنك استخدام [عبارة `export`](https://developer.mozilla.org/en-US/docs/web/javascript/reference/statements/export) لإتاحة الـ context للملفات الأخرى:

```js {4-5}
// Contexts.js
import { createContext } from 'react';

export const ThemeContext = createContext('light');
export const AuthContext = createContext(null);
```

ويمكن عندئذٍ للـ components المعرَّفة في ملفات أخرى استخدام عبارة [`import`](https://developer.mozilla.org/en-US/docs/web/javascript/reference/statements/import) لقراءة هذا الـ context أو توفيره:

```js {2}
// Button.js
import { ThemeContext } from './Contexts.js';

function Button() {
  const theme = useContext(ThemeContext);
  // ...
}
```

```js {2}
// App.js
import { ThemeContext, AuthContext } from './Contexts.js';

function App() {
  // ...
  return (
    <ThemeContext value={theme}>
      <AuthContext value={currentUser}>
        <Page />
      </AuthContext>
    </ThemeContext>
  );
}
```

وهذا يعمل بطريقة مشابهة لـ[استيراد الـ components وتصديرها.](/learn/importing-and-exporting-components)

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### لا أجد طريقة لتغيير قيمة الـ context {/*i-cant-find-a-way-to-change-the-context-value*/}


شيفرة كهذه تحدد القيمة *الافتراضية* للـ context:

```js
const ThemeContext = createContext('light');
```

هذه القيمة لا تتغير أبدًا. ولا يستخدم React هذه القيمة إلا كـ fallback إذا لم يجد provider مطابقًا فوقه.

لجعل الـ context يتغير مع الوقت، [أضف حالة (state) وغلّف الـ components بـ provider للـ context.](/reference/react/useContext#updating-data-passed-via-context)
