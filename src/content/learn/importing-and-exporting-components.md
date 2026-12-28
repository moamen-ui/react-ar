---
title: استيراد المكوّنات وتصديرها
---

<Intro>

يكمن سحر المكوّنات (components) في قابليتها لإعادة الاستخدام: يمكنك إنشاء مكوّنات تتألف من مكوّنات أخرى. لكن كلما ازداد عدد المكوّنات المتداخلة، صار من المنطقي غالبًا أن تبدأ بتقسيمها إلى ملفات مختلفة. يتيح لك هذا إبقاء ملفاتك سهلة التصفح وإعادة استخدام المكوّنات في أماكن أكثر.

</Intro>

<YouWillLearn>

* ما هو ملف المكوّن الجذر
* كيفية استيراد مكوّن وتصديره
* متى تستخدم الاستيراد والتصدير الافتراضيين والمسمَّيين
* كيفية استيراد عدة مكوّنات من ملف واحد وتصديرها
* كيفية تقسيم المكوّنات إلى ملفات متعددة

</YouWillLearn>

## ملف المكوّن الجذر {/*the-root-component-file*/}

في [مكوّنك الأول](/learn/your-first-component)، أنشأت مكوّن `Profile` ومكوّن `Gallery` الذي يصيّره:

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

يوجد هذان المكوّنان حاليًا في **ملف المكوّن الجذر (root component)،** واسمه `App.js` في هذا المثال. لكن قد يكون مكوّنك الجذر في ملف آخر، بحسب إعدادك. وإذا كنت تستخدم إطار عمل يعتمد التوجيه المبني على الملفات (file-based routing)، مثل Next.js، فسيختلف مكوّنك الجذر من صفحة إلى أخرى.

## تصدير مكوّن واستيراده {/*exporting-and-importing-a-component*/}

ماذا لو أردت تغيير الصفحة الرئيسية مستقبلًا ووضع قائمة بكتب العلوم فيها؟ أو وضع جميع الملفات الشخصية في مكان آخر؟ من المنطقي نقل `Gallery` و`Profile` خارج ملف المكوّن الجذر. سيجعلهما هذا أكثر استقلالية وقابلية لإعادة الاستخدام في ملفات أخرى. يمكنك نقل مكوّن في ثلاث خطوات:

1. **أنشئ** ملف JS جديدًا لتضع المكوّنات فيه.
2. **صدّر** دالة المكوّن من ذلك الملف (باستخدام التصدير [الافتراضي](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/export#using_the_default_export) أو [المسمّى](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/export#using_named_exports)).
3. **استورده** في الملف الذي ستستخدم فيه المكوّن (باستخدام الأسلوب المقابل لاستيراد التصدير [الافتراضي](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/import#importing_defaults) أو [المسمّى](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/import#import_a_single_export_from_a_module)).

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

لاحظ أن هذا المثال مقسّم الآن إلى ملفي مكوّنات:

1. `Gallery.js`:
     - يعرّف مكوّن `Profile` الذي يُستخدم داخل الملف نفسه فقط ولا يُصدَّر.
     - يصدّر مكوّن `Gallery` بوصفه **تصديرًا افتراضيًا.**
2. `App.js`:
     - يستورد `Gallery` بوصفه **استيرادًا افتراضيًا** من `Gallery.js`.
     - يصدّر المكوّن الجذر `App` بوصفه **تصديرًا افتراضيًا.**


<Note>

قد تصادف ملفات تحذف امتداد الملف `.js` هكذا:

```js
import Gallery from './Gallery';
```

سيعمل كل من `'./Gallery.js'` و`'./Gallery'` مع React، لكن الأول أقرب إلى طريقة عمل [وحدات ES الأصلية](https://developer.mozilla.org/docs/Web/JavaScript/Guide/Modules).

</Note>

<DeepDive>

#### التصدير الافتراضي مقابل التصدير المسمّى {/*default-vs-named-exports*/}

هناك طريقتان أساسيتان لتصدير القيم في JavaScript: التصدير الافتراضي والتصدير المسمّى. استخدمت أمثلتنا حتى الآن التصدير الافتراضي فقط. لكن يمكنك استخدام إحدى الطريقتين أو كلتيهما في الملف نفسه. **لا يمكن أن يحتوي الملف على أكثر من تصدير _افتراضي_ واحد، لكن يمكن أن يحتوي على أي عدد تريده من التصديرات _المسمّاة_.**

![التصدير الافتراضي والتصدير المسمّى](/images/docs/illustrations/i_import-export.svg)

تحدّد طريقة تصدير مكوّنك الطريقة التي يجب أن تستورده بها. ستحصل على خطأ إذا حاولت استيراد تصدير افتراضي بالطريقة التي تستورد بها تصديرًا مسمّى! يمكن أن يساعدك هذا الجدول على تذكّر ذلك:

| الصياغة           | عبارة التصدير                           | عبارة الاستيراد                          |
| -----------      | -----------                                | -----------                               |
| الافتراضي  | `export default function Button() {}` | `import Button from './Button.js';`     |
| المسمّى    | `export function Button() {}`         | `import { Button } from './Button.js';` |

عندما تكتب استيرادًا _افتراضيًا_، يمكنك وضع أي اسم تريده بعد `import`. على سبيل المثال، يمكنك كتابة `import Banana from './Button.js'` بدلًا من ذلك، وستحصل على التصدير الافتراضي نفسه. في المقابل، يجب أن يتطابق الاسم على الجانبين في الاستيراد المسمّى. ولهذا يُسمى استيرادًا _مسمّى_!

**كثيرًا ما يستخدم المطورون التصدير الافتراضي إذا كان الملف يصدّر مكوّنًا واحدًا فقط، والتصدير المسمّى إذا كان يصدّر عدة مكوّنات وقيم.** وأيًا كان أسلوب البرمجة الذي تفضله، أعطِ دائمًا أسماء ذات معنى لدوال مكوّناتك وللملفات التي تحتويها. ولا يُنصح بالمكوّنات التي لا اسم لها، مثل `export default () => {}`، لأنها تصعّب تصحيح الأخطاء.

</DeepDive>

## تصدير عدة مكوّنات من الملف نفسه واستيرادها {/*exporting-and-importing-multiple-components-from-the-same-file*/}

ماذا لو أردت عرض مكوّن `Profile` واحد فقط بدلًا من المعرض؟ يمكنك تصدير مكوّن `Profile` أيضًا. لكن `Gallery.js` يحتوي بالفعل على تصدير *افتراضي*، ولا يمكن أن يكون لديك تصديران افتراضيان _اثنان_. يمكنك إنشاء ملف جديد فيه تصدير افتراضي، أو إضافة تصدير *مسمّى* لـ `Profile`. **لا يمكن أن يحتوي الملف إلا على تصدير افتراضي واحد، لكن يمكن أن يحتوي على العديد من التصديرات المسمّاة!**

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

وأخيرًا، **صيّر** `<Profile />` من مكوّن `App`:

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
  - يصدّر مكوّن `Profile` بوصفه **تصديرًا مسمّى اسمه `Profile`.**
  - يصدّر مكوّن `Gallery` بوصفه **تصديرًا افتراضيًا.**
* `App.js`:
  - يستورد `Profile` بوصفه **استيرادًا مسمّى اسمه `Profile`** من `Gallery.js`.
  - يستورد `Gallery` بوصفه **استيرادًا افتراضيًا** من `Gallery.js`.
  - يصدّر المكوّن الجذر `App` بوصفه **تصديرًا افتراضيًا.**

<Recap>

تعلمت في هذه الصفحة:

* ما هو ملف المكوّن الجذر
* كيفية استيراد مكوّن وتصديره
* متى وكيف تستخدم الاستيراد والتصدير الافتراضيين والمسمَّيين
* كيفية تصدير عدة مكوّنات من الملف نفسه

</Recap>



<Challenges>

#### قسّم المكوّنات أكثر {/*split-the-components-further*/}

يصدّر `Gallery.js` حاليًا كلًا من `Profile` و`Gallery`، وهذا مربك قليلًا.

انقل مكوّن `Profile` إلى ملف خاص به اسمه `Profile.js`، ثم غيّر مكوّن `App` ليصيّر `<Profile />` و`<Gallery />` أحدهما بعد الآخر.

يمكنك استخدام تصدير افتراضي أو مسمّى لـ `Profile`، لكن تأكد من استخدام صياغة الاستيراد المقابلة في كل من `App.js` و`Gallery.js`! يمكنك الرجوع إلى الجدول الوارد في النظرة الأعمق أعلاه:

| الصياغة           | عبارة التصدير                           | عبارة الاستيراد                          |
| -----------      | -----------                                | -----------                               |
| الافتراضي  | `export default function Button() {}` | `import Button from './Button.js';`     |
| المسمّى    | `export function Button() {}`         | `import { Button } from './Button.js';` |

<Hint>

لا تنسَ استيراد مكوّناتك في الأماكن التي تُستدعى فيها. ألا يستخدم `Gallery` المكوّن `Profile` أيضًا؟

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
