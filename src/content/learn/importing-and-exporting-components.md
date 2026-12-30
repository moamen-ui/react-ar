---
title: استيراد الـ components وتصديرها
---

<Intro>

يكمن سحر الـ components في قابليتها لإعادة الاستخدام: يمكنك إنشاء components تتألف من components أخرى. لكن كلما ازداد عدد الـ components المتداخلة (nested)، صار من المنطقي غالبًا أن تبدأ بتقسيمها إلى ملفات مختلفة. يتيح لك هذا إبقاء ملفاتك سهلة التصفح وإعادة استخدام الـ components في أماكن أكثر.

</Intro>

<YouWillLearn>

* ما هو ملف الـ root component
* كيفية استيراد component وتصديره
* متى تستخدم الاستيراد والتصدير الافتراضيين والمسمَّيين
* كيفية استيراد عدة components من ملف واحد وتصديرها
* كيفية تقسيم الـ components إلى ملفات متعددة

</YouWillLearn>

## ملف الـ root component {/*the-root-component-file*/}

في [الـ component الأول](/learn/your-first-component)، أنشأت الـ component `Profile` والـ component `Gallery` الذي يعرضه:

<Sandpack>

```js
function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/MK3eW3As.jpg"
      alt="Katherine Johnson"
    />
  );
}

export default function Gallery() {
  return (
    <section>
      <h1>Amazing scientists</h1>
      <Profile />
      <Profile />
      <Profile />
    </section>
  );
}
```

```css
img { margin: 0 10px 10px 0; height: 90px; }
```

</Sandpack>

يوجد كلاهما حاليًا في **ملف الـ root component،** واسمه `App.js` في هذا المثال. لكن قد يكون الـ root component في ملف آخر، بحسب إعدادك. وإذا كنت تستخدم إطار عمل (framework) يعتمد file-based routing، مثل Next.js، فسيختلف الـ root component من صفحة إلى أخرى.

## تصدير component واستيراده {/*exporting-and-importing-a-component*/}

ماذا لو أردت تغيير الصفحة الرئيسية مستقبلًا ووضع قائمة بكتب العلوم فيها؟ أو وضع جميع الملفات الشخصية في مكان آخر؟ من المنطقي نقل `Gallery` و`Profile` خارج ملف الـ root component. سيجعلهما هذا أكثر استقلالية وقابلية لإعادة الاستخدام في ملفات أخرى. يمكنك نقل component في ثلاث خطوات:

1. **أنشئ** ملف JS جديدًا لتضع الـ components فيه.
2. **صدّر** الـ function component من ذلك الملف (باستخدام التصدير [الافتراضي](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/export#using_the_default_export) أو [المسمّى](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/export#using_named_exports)).
3. **استورده** في الملف الذي ستستخدم فيه الـ component (باستخدام الأسلوب المقابل لاستيراد التصدير [الافتراضي](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/import#importing_defaults) أو [المسمّى](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/import#import_a_single_export_from_a_module)).

هنا نُقل كل من `Profile` و`Gallery` من `App.js` إلى ملف جديد اسمه `Gallery.js`. يمكنك الآن تغيير `App.js` ليستورد `Gallery` من `Gallery.js`:

<Sandpack>

```js src/App.js
import Gallery from './Gallery.js';

export default function App() {
  return (
    <Gallery />
  );
}
```

```js src/Gallery.js
function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/QIrZWGIs.jpg"
      alt="Alan L. Hart"
    />
  );
}

export default function Gallery() {
  return (
    <section>
      <h1>Amazing scientists</h1>
      <Profile />
      <Profile />
      <Profile />
    </section>
  );
}
```

```css
img { margin: 0 10px 10px 0; height: 90px; }
```

</Sandpack>

لاحظ أن هذا المثال مقسّم الآن إلى ملفين للـ components:

1. `Gallery.js`:
     - يعرّف الـ component `Profile` الذي يُستخدم داخل الملف نفسه فقط ولا يُصدَّر.
     - يصدّر الـ component `Gallery` بوصفه **تصديرًا افتراضيًا.**
2. `App.js`:
     - يستورد `Gallery` بوصفه **استيرادًا افتراضيًا** من `Gallery.js`.
     - يصدّر الـ root component `App` بوصفه **تصديرًا افتراضيًا.**


<Note>

قد تصادف ملفات تحذف امتداد الملف `.js` هكذا:

```js
import Gallery from './Gallery';
```

سيعمل كل من `'./Gallery.js'` و`'./Gallery'` مع React، لكن الأول أقرب إلى طريقة عمل [ES Modules الأصلية](https://developer.mozilla.org/docs/Web/JavaScript/Guide/Modules).

</Note>

<DeepDive>

#### التصدير الافتراضي مقابل التصدير المسمّى {/*default-vs-named-exports*/}

هناك طريقتان أساسيتان لتصدير القيم في JavaScript: التصدير الافتراضي والتصدير المسمّى. استخدمت أمثلتنا حتى الآن التصدير الافتراضي فقط. لكن يمكنك استخدام إحدى الطريقتين أو كلتيهما في الملف نفسه. **لا يمكن أن يحتوي الملف على أكثر من تصدير _افتراضي_ واحد، لكن يمكن أن يحتوي على أي عدد تريده من التصديرات _المسمّاة_.**

![التصدير الافتراضي والتصدير المسمّى](/images/docs/illustrations/i_import-export.svg)

تحدّد طريقة تصدير الـ component الطريقة التي يجب أن تستورده بها. ستحصل على خطأ إذا حاولت استيراد تصدير افتراضي بالطريقة التي تستورد بها تصديرًا مسمّى! يمكن أن يساعدك هذا الجدول على تذكّر ذلك:

| الصياغة           | عبارة التصدير                           | عبارة الاستيراد                          |
| -----------      | -----------                                | -----------                               |
| الافتراضي  | `export default function Button() {}` | `import Button from './Button.js';`     |
| المسمّى    | `export function Button() {}`         | `import { Button } from './Button.js';` |

عندما تكتب استيرادًا _افتراضيًا_، يمكنك وضع أي اسم تريده بعد `import`. على سبيل المثال، يمكنك كتابة `import Banana from './Button.js'` بدلًا من ذلك، وستحصل على التصدير الافتراضي نفسه. في المقابل، يجب أن يتطابق الاسم على الجانبين في الاستيراد المسمّى. ولهذا يُسمى استيرادًا _مسمّى_!

**كثيرًا ما يستخدم المطورون التصدير الافتراضي إذا كان الملف يصدّر component واحدًا فقط، والتصدير المسمّى إذا كان يصدّر عدة components وقيم.** وأيًا كان أسلوب البرمجة الذي تفضله، أعطِ دائمًا أسماء ذات معنى لدوال (function) الـ components وللملفات التي تحتويها. ولا يُنصح بالـ components التي لا اسم لها، مثل `export default () => {}`، لأنها تصعّب تصحيح الأخطاء.

</DeepDive>

## تصدير عدة components من الملف نفسه واستيرادها {/*exporting-and-importing-multiple-components-from-the-same-file*/}

ماذا لو أردت عرض `Profile` واحد فقط بدلًا من المعرض؟ يمكنك تصدير الـ component `Profile` أيضًا. لكن `Gallery.js` يحتوي بالفعل على تصدير *افتراضي*، ولا يمكن أن يكون لديك تصديران افتراضيان _اثنان_. يمكنك إنشاء ملف جديد فيه تصدير افتراضي، أو إضافة تصدير *مسمّى* لـ `Profile`. **لا يمكن أن يحتوي الملف إلا على تصدير افتراضي واحد، لكن يمكن أن يحتوي على العديد من التصديرات المسمّاة!**

<Note>

لتقليل الالتباس المحتمل بين التصدير الافتراضي والمسمّى، تختار بعض الفرق الالتزام بأسلوب واحد فقط (الافتراضي أو المسمّى)، أو تجنّب الجمع بينهما في ملف واحد. افعل ما يناسبك!

</Note>

أولًا، **صدّر** `Profile` من `Gallery.js` باستخدام تصدير مسمّى (دون الكلمة المفتاحية `default`):

```js
export function Profile() {
  // ...
}
```

ثم **استورد** `Profile` من `Gallery.js` إلى `App.js` باستخدام استيراد مسمّى (مع الأقواس المعقوفة):

```js
import { Profile } from './Gallery.js';
```

وأخيرًا، **اعرض** `<Profile />` من الـ component `App`:

```js
export default function App() {
  return <Profile />;
}
```

يحتوي `Gallery.js` الآن على تصديرين: تصدير افتراضي هو `Gallery`، وتصدير مسمّى هو `Profile`. ويستورد `App.js` كليهما. جرّب تغيير `<Profile />` إلى `<Gallery />` ثم إعادته في هذا المثال:

<Sandpack>

```js src/App.js
import Gallery from './Gallery.js';
import { Profile } from './Gallery.js';

export default function App() {
  return (
    <Profile />
  );
}
```

```js src/Gallery.js
export function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/QIrZWGIs.jpg"
      alt="Alan L. Hart"
    />
  );
}

export default function Gallery() {
  return (
    <section>
      <h1>Amazing scientists</h1>
      <Profile />
      <Profile />
      <Profile />
    </section>
  );
}
```

```css
img { margin: 0 10px 10px 0; height: 90px; }
```

</Sandpack>

أنت تستخدم الآن مزيجًا من التصدير الافتراضي والمسمّى:

* `Gallery.js`:
  - يصدّر الـ component `Profile` بوصفه **تصديرًا مسمّى اسمه `Profile`.**
  - يصدّر الـ component `Gallery` بوصفه **تصديرًا افتراضيًا.**
* `App.js`:
  - يستورد `Profile` بوصفه **استيرادًا مسمّى اسمه `Profile`** من `Gallery.js`.
  - يستورد `Gallery` بوصفه **استيرادًا افتراضيًا** من `Gallery.js`.
  - يصدّر الـ root component `App` بوصفه **تصديرًا افتراضيًا.**

<Recap>

تعلمت في هذه الصفحة:

* ما هو ملف الـ root component
* كيفية استيراد component وتصديره
* متى وكيف تستخدم الاستيراد والتصدير الافتراضيين والمسمَّيين
* كيفية تصدير عدة components من الملف نفسه

</Recap>



<Challenges>

#### قسّم الـ components أكثر {/*split-the-components-further*/}

يصدّر `Gallery.js` حاليًا كلًا من `Profile` و`Gallery`، وهذا مربك قليلًا.

انقل الـ component `Profile` إلى ملف خاص به اسمه `Profile.js`، ثم غيّر الـ component `App` ليعرض `<Profile />` و`<Gallery />` أحدهما بعد الآخر.

يمكنك استخدام تصدير افتراضي أو مسمّى لـ `Profile`، لكن تأكد من استخدام صياغة (syntax) الاستيراد المقابلة في كل من `App.js` و`Gallery.js`! يمكنك الرجوع إلى الجدول الوارد في النظرة الأعمق أعلاه:

| الصياغة           | عبارة التصدير                           | عبارة الاستيراد                          |
| -----------      | -----------                                | -----------                               |
| الافتراضي  | `export default function Button() {}` | `import Button from './Button.js';`     |
| المسمّى    | `export function Button() {}`         | `import { Button } from './Button.js';` |

<Hint>

لا تنسَ استيراد الـ components في الأماكن التي تُستدعى فيها. ألا يستخدم `Gallery` الـ component `Profile` أيضًا؟

</Hint>

<Sandpack>

```js src/App.js
import Gallery from './Gallery.js';
import { Profile } from './Gallery.js';

export default function App() {
  return (
    <div>
      <Profile />
    </div>
  );
}
```

```js src/Gallery.js active
// Move me to Profile.js!
export function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/QIrZWGIs.jpg"
      alt="Alan L. Hart"
    />
  );
}

export default function Gallery() {
  return (
    <section>
      <h1>Amazing scientists</h1>
      <Profile />
      <Profile />
      <Profile />
    </section>
  );
}
```

```js src/Profile.js
```

```css
img { margin: 0 10px 10px 0; height: 90px; }
```

</Sandpack>

بعد أن ينجح الأمر بأحد نوعي التصدير، اجعله يعمل بالنوع الآخر.

<Solution>

هذا هو الحل باستخدام التصدير المسمّى:

<Sandpack>

```js src/App.js
import Gallery from './Gallery.js';
import { Profile } from './Profile.js';

export default function App() {
  return (
    <div>
      <Profile />
      <Gallery />
    </div>
  );
}
```

```js src/Gallery.js
import { Profile } from './Profile.js';

export default function Gallery() {
  return (
    <section>
      <h1>Amazing scientists</h1>
      <Profile />
      <Profile />
      <Profile />
    </section>
  );
}
```

```js src/Profile.js
export function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/QIrZWGIs.jpg"
      alt="Alan L. Hart"
    />
  );
}
```

```css
img { margin: 0 10px 10px 0; height: 90px; }
```

</Sandpack>

هذا هو الحل باستخدام التصدير الافتراضي:

<Sandpack>

```js src/App.js
import Gallery from './Gallery.js';
import Profile from './Profile.js';

export default function App() {
  return (
    <div>
      <Profile />
      <Gallery />
    </div>
  );
}
```

```js src/Gallery.js
import Profile from './Profile.js';

export default function Gallery() {
  return (
    <section>
      <h1>Amazing scientists</h1>
      <Profile />
      <Profile />
      <Profile />
    </section>
  );
}
```

```js src/Profile.js
export default function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/QIrZWGIs.jpg"
      alt="Alan L. Hart"
    />
  );
}
```

```css
img { margin: 0 10px 10px 0; height: 90px; }
```

</Sandpack>

</Solution>

</Challenges>
