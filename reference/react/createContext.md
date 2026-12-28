---
title: createContext
---

<Intro>

تتيح لك `createContext` إنشاء [سياق (context)](/learn/passing-data-deeply-with-context) يمكن للمكوّنات (components) توفيره أو قراءته.

```js
const SomeContext = createContext(defaultValue)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `createContext(defaultValue)` {/*createcontext*/}

استدعِ `createContext` خارج أي مكوّن لإنشاء سياق.

```js
import { createContext } from 'react';

const ThemeContext = createContext('light');
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `defaultValue`: القيمة التي تريد أن تكون للسياق عندما لا يوجد مزوّد (provider) مطابق للسياق في الشجرة فوق المكوّن الذي يقرأ السياق. وإذا لم تكن لديك قيمة افتراضية ذات معنى، فحدّد `null`. والقيمة الافتراضية بديل يُستخدم "ملاذًا أخيرًا". وهي ثابتة ولا تتغير مع الوقت.

#### القيمة المُرجعة {/*returns*/}

تُرجع `createContext` كائن سياق.

**كائن السياق نفسه لا يحمل أي معلومات.** إنه يمثّل _أيّ_ سياق تقرأه المكوّنات الأخرى أو توفّره. وعادةً ستستخدم [`SomeContext`](#provider) في المكوّنات الأعلى لتحديد قيمة السياق، وتستدعي [`useContext(SomeContext)`](/reference/react/useContext) في المكوّنات الأدنى لقراءتها. ولكائن السياق بعض الخصائص:

* تتيح لك `SomeContext` توفير قيمة السياق للمكوّنات.
* `SomeContext.Consumer` طريقة بديلة نادرة الاستخدام لقراءة قيمة السياق.
* `SomeContext.Provider` طريقة قديمة لتوفير قيمة السياق قبل React 19.

---

### المزوّد `SomeContext` {/*provider*/}

غلّف مكوّناتك بمزوّد سياق لتحديد قيمة هذا السياق لجميع المكوّنات بداخله:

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

بدءًا من React 19، يمكنك تصيير `<SomeContext>` بوصفه مزوّدًا.

في الإصدارات الأقدم من React، استخدم `<SomeContext.Provider>`.

</Note>

#### الخصائص {/*provider-props*/}

* `value`: القيمة التي تريد تمريرها إلى جميع المكوّنات التي تقرأ هذا السياق داخل هذا المزوّد، مهما كان عمقها. ويمكن أن تكون قيمة السياق من أي نوع. والمكوّن الذي يستدعي [`useContext(SomeContext)`](/reference/react/useContext) داخل المزوّد يتلقى `value` الخاصة بأقرب مزوّد سياق مطابق فوقه.

---

### `SomeContext.Consumer` {/*consumer*/}

قبل وجود `useContext`، كانت هناك طريقة أقدم لقراءة السياق:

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

ومع أن هذه الطريقة الأقدم لا تزال تعمل، فإن **الشيفرة المكتوبة حديثًا ينبغي أن تقرأ السياق باستخدام [`useContext()`](/reference/react/useContext) بدلًا منها:**

```js
function Button() {
  // ✅ Recommended way
  const theme = useContext(ThemeContext);
  return <button className={theme} />;
}
```

#### الخصائص {/*consumer-props*/}

* `children`: دالة. سيستدعي React الدالة التي تمررها بقيمة السياق الحالية التي تُحدَّد بالخوارزمية نفسها التي تستخدمها [`useContext()`](/reference/react/useContext)، ويصيّر النتيجة التي تُرجعها هذه الدالة. وسيعيد React أيضًا تشغيل هذه الدالة وتحديث واجهة المستخدم كلما تغيّر السياق القادم من المكوّنات الأب.

---

## الاستخدام {/*usage*/}

### إنشاء سياق {/*creating-context*/}

يتيح السياق للمكوّنات [تمرير المعلومات إلى مستويات عميقة](/learn/passing-data-deeply-with-context) دون تمرير الخصائص (props) صراحةً.

استدعِ `createContext` خارج أي مكوّن لإنشاء سياق واحد أو أكثر.

```js [[1, 3, "ThemeContext"], [1, 4, "AuthContext"], [3, 3, "'light'"], [3, 4, "null"]]
import { createContext } from 'react';

const ThemeContext = createContext('light');
const AuthContext = createContext(null);
```

تُرجع `createContext` <CodeStep step={1}>كائن سياق</CodeStep>. ويمكن للمكوّنات قراءة السياق بتمريره إلى [`useContext()`](/reference/react/useContext):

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

افتراضيًا، ستكون القيم التي تتلقاها هي <CodeStep step={3}>القيم الافتراضية</CodeStep> التي حددتها عند إنشاء السياقات. لكن هذا وحده غير مفيد لأن القيم الافتراضية لا تتغير أبدًا.

السياق مفيد لأنك تستطيع **توفير قيم أخرى ديناميكية من مكوّناتك:**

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

الآن "يرى" المكوّن `Page` وأي مكوّنات بداخله، مهما كان عمقها، قيم السياق الممرَّرة. وإذا تغيّرت قيم السياق الممرَّرة، فسيعيد React تصيير المكوّنات التي تقرأ السياق أيضًا.

[اقرأ المزيد عن قراءة السياق وتوفيره، واطّلع على أمثلة.](/reference/react/useContext)

---

### استيراد السياق وتصديره من ملف {/*importing-and-exporting-context-from-a-file*/}

كثيرًا ما تحتاج المكوّنات في ملفات مختلفة إلى الوصول إلى السياق نفسه. ولهذا من الشائع تعريف السياقات في ملف منفصل. ثم يمكنك استخدام [عبارة `export`](https://developer.mozilla.org/en-US/docs/web/javascript/reference/statements/export) لإتاحة السياق للملفات الأخرى:

```js {4-5}
// Contexts.js
import { createContext } from 'react';

export const ThemeContext = createContext('light');
export const AuthContext = createContext(null);
```

ويمكن عندئذٍ للمكوّنات المعرَّفة في ملفات أخرى استخدام عبارة [`import`](https://developer.mozilla.org/en-US/docs/web/javascript/reference/statements/import) لقراءة هذا السياق أو توفيره:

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

وهذا يعمل بطريقة مشابهة لـ[استيراد المكوّنات وتصديرها.](/learn/importing-and-exporting-components)

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### لا أجد طريقة لتغيير قيمة السياق {/*i-cant-find-a-way-to-change-the-context-value*/}


شيفرة كهذه تحدد القيمة *الافتراضية* للسياق:

```js
const ThemeContext = createContext('light');
```

هذه القيمة لا تتغير أبدًا. ولا يستخدم React هذه القيمة إلا بديلًا إذا لم يجد مزوّدًا مطابقًا فوقه.

لجعل السياق يتغير مع الوقت، [أضف حالة (state) وغلّف المكوّنات بمزوّد سياق.](/reference/react/useContext#updating-data-passed-via-context)
