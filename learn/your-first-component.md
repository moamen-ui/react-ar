---
title: الـ component الأول
---

<Intro>

*الـ components* من المفاهيم الأساسية في React. فهي الأساس الذي تبني عليه واجهات المستخدم (UI)، مما يجعلها المكان المثالي لبدء رحلتك مع React!

</Intro>

<YouWillLearn>

* ما هو الـ component
* ما الدور الذي تلعبه الـ components في تطبيق React
* كيف تكتب أول component لك في React

</YouWillLearn>

## الـ components: لبنات بناء واجهة المستخدم {/*components-ui-building-blocks*/}

في الويب، تتيح لنا HTML إنشاء مستندات غنية ذات بنية واضحة بمجموعة وسومها المدمجة مثل `<h1>` و`<li>`:

```html
<article>
  <h1>My First Component</h1>
  <ol>
    <li>Components: UI Building Blocks</li>
    <li>Defining a Component</li>
    <li>Using a Component</li>
  </ol>
</article>
```

يمثل هذا الترميز (markup) هذه المقالة `<article>`، وعنوانها `<h1>`، وفهرس محتويات (مختصرًا) في شكل قائمة مرتبة `<ol>`. ترميز كهذا، مع CSS للأنماط وJavaScript للتفاعلية، يكمن وراء كل شريط جانبي، وصورة رمزية، ونافذة منبثقة، وقائمة منسدلة، أي وراء كل جزء من واجهة المستخدم تراه على الويب.

يتيح لك React دمج الترميز وCSS وJavaScript في "components" مخصصة، وهي **عناصر (element) واجهة مستخدم قابلة لإعادة الاستخدام في تطبيقك.** يمكن تحويل شيفرة فهرس المحتويات التي رأيتها أعلاه إلى component `<TableOfContents />` يمكنك عمل render له في كل صفحة. وخلف الكواليس، لا يزال يستخدم وسوم HTML نفسها مثل `<article>` و`<h1>` وغيرها.

تمامًا كما هو الحال مع وسوم HTML، يمكنك تركيب الـ components وترتيبها وتضمينها لتصميم صفحات كاملة. على سبيل المثال، صفحة التوثيق التي تقرؤها الآن مصنوعة من React components:

```js
<PageLayout>
  <NavigationHeader>
    <SearchBar />
    <Link to="/docs">Docs</Link>
  </NavigationHeader>
  <Sidebar />
  <PageContent>
    <TableOfContents />
    <DocumentationText />
  </PageContent>
</PageLayout>
```

مع نمو مشروعك، ستلاحظ أنه يمكن تركيب كثير من تصاميمك بإعادة استخدام components كتبتها بالفعل، مما يسرّع التطوير. يمكن إضافة فهرس المحتويات أعلاه إلى أي شاشة باستخدام `<TableOfContents />`! يمكنك حتى أن تبدأ مشروعك بسرعة باستخدام آلاف الـ components التي يشاركها مجتمع React مفتوح المصدر مثل [Chakra UI](https://chakra-ui.com/) و[Material UI.](https://material-ui.com/)

## تعريف component {/*defining-a-component*/}

في الماضي، عند إنشاء صفحات الويب، كان مطورو الويب يكتبون ترميز (markup) المحتوى ثم يضيفون التفاعل برشّ بعض JavaScript عليه. كان هذا ممتازًا عندما كان التفاعل ميزة إضافية لطيفة على الويب. أما الآن فهو متوقع في كثير من المواقع وفي جميع التطبيقات. يضع React التفاعلية أولًا مع الاستمرار في استخدام التقنية نفسها: **الـ React component هو دالة (function) JavaScript يمكنك أن _ترشّ عليها الترميز_.** إليك كيف يبدو ذلك (يمكنك تعديل المثال أدناه):

<Sandpack>

```js
export default function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/MK3eW3Am.jpg"
      alt="Katherine Johnson"
    />
  )
}
```

```css
img { height: 200px; }
```

</Sandpack>

وإليك كيفية بناء component:

### الخطوة 1: تصدير الـ component {/*step-1-export-the-component*/}

البادئة `export default` هي [صياغة (syntax) JavaScript قياسية](https://developer.mozilla.org/docs/web/javascript/reference/statements/export) (ليست خاصة بـ React). تتيح لك تحديد الدالة (function) الرئيسية في ملف حتى تتمكن لاحقًا من استيرادها من ملفات أخرى. (للمزيد عن الاستيراد، راجع [استيراد وتصدير الـ components](/learn/importing-and-exporting-components)!)

### الخطوة 2: تعريف الدالة {/*step-2-define-the-function*/}

باستخدام `function Profile() { }` تعرّف دالة (function) JavaScript بالاسم `Profile`.

<Pitfall>

الـ React components هي دوال JavaScript عادية، لكن **يجب أن تبدأ أسماؤها بحرف كبير** وإلا فلن تعمل!

</Pitfall>

### الخطوة 3: إضافة الترميز {/*step-3-add-markup*/}

يُرجع الـ component وسم `<img />` مع السمتين `src` و`alt`. يُكتب `<img />` مثل HTML، لكنه في الواقع JavaScript خلف الكواليس! تسمى هذه الصياغة (syntax) [JSX](/learn/writing-markup-with-jsx)، وتتيح لك تضمين الترميز (markup) داخل JavaScript.

يمكن كتابة عبارات الإرجاع كلها في سطر واحد، كما في هذا الـ component:

```js
return <img src="https://react.dev/images/docs/scientists/MK3eW3As.jpg" alt="Katherine Johnson" />;
```

لكن إذا لم يكن الترميز كله في السطر نفسه مع الكلمة المفتاحية `return`، فيجب عليك وضعه بين قوسين:

```js
return (
  <div>
    <img src="https://react.dev/images/docs/scientists/MK3eW3As.jpg" alt="Katherine Johnson" />
  </div>
);
```

<Pitfall>

دون القوسين، [سيتم تجاهل](https://stackoverflow.com/questions/2846283/what-are-the-rules-for-javascripts-automatic-semicolon-insertion-asi) أي شيفرة في الأسطر التي تلي `return`!

</Pitfall>

## استخدام component {/*using-a-component*/}

الآن بعد أن عرّفت الـ component `Profile`، يمكنك تضمينه داخل components أخرى. على سبيل المثال، يمكنك تصدير component `Gallery` يستخدم عدة components `Profile`:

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

### ما يراه المتصفح {/*what-the-browser-sees*/}

لاحظ الفرق في حالة الأحرف:

* `<section>` بأحرف صغيرة، لذا يعرف React أننا نشير إلى وسم HTML.
* `<Profile />` يبدأ بحرف `P` كبير، لذا يعرف React أننا نريد استخدام الـ component المسمى `Profile`.

ويحتوي `Profile` على المزيد من HTML: `<img />`. في النهاية، هذا ما يراه المتصفح:

```html
<section>
  <h1>Amazing scientists</h1>
  <img src="https://react.dev/images/docs/scientists/MK3eW3As.jpg" alt="Katherine Johnson" />
  <img src="https://react.dev/images/docs/scientists/MK3eW3As.jpg" alt="Katherine Johnson" />
  <img src="https://react.dev/images/docs/scientists/MK3eW3As.jpg" alt="Katherine Johnson" />
</section>
```

### تضمين الـ components وتنظيمها {/*nesting-and-organizing-components*/}

الـ components دوال (function) JavaScript عادية، لذا يمكنك الاحتفاظ بعدة components في الملف نفسه. هذا مناسب عندما تكون الـ components صغيرة نسبيًا أو مرتبطة ببعضها ارتباطًا وثيقًا. إذا ازدحم هذا الملف، فيمكنك دائمًا نقل `Profile` إلى ملف منفصل. ستتعلم كيفية فعل ذلك بعد قليل في [صفحة الاستيراد.](/learn/importing-and-exporting-components)

بما أن React يعمل render للـ components `Profile` داخل `Gallery`، بل عدة مرات، يمكننا القول إن `Gallery` هو **component أب (parent)** يعمل render لكل `Profile` بوصفه "ابنًا (child)". هذا جزء من سحر React: يمكنك تعريف component مرة واحدة، ثم استخدامه في أي عدد تريده من الأماكن والمرات.

<Pitfall>

يمكن للـ components أن تعمل render لـ components أخرى، لكن **يجب ألا تضمّن تعريفاتها داخل بعضها أبدًا:**

```js {2-5}
export default function Gallery() {
  // 🔴 Never define a component inside another component!
  function Profile() {
    // ...
  }
  // ...
}
```

المقتطف أعلاه [بطيء جدًا ويسبب أخطاء.](/learn/preserving-and-resetting-state#different-components-at-the-same-position-reset-state) بدلًا من ذلك، عرّف كل component في المستوى الأعلى:

```js {5-8}
export default function Gallery() {
  // ...
}

// ✅ Declare components at the top level
function Profile() {
  // ...
}
```

عندما يحتاج component ابن إلى بعض البيانات من component أب، [مرّرها عبر الـ props](/learn/passing-props-to-a-component) بدلًا من تضمين التعريفات.

</Pitfall>

<DeepDive>

#### الـ components في كل المستويات {/*components-all-the-way-down*/}

يبدأ تطبيق React لديك من الـ root component. عادةً ما يُنشأ هذا الـ component تلقائيًا عند بدء مشروع جديد. على سبيل المثال، إذا كنت تستخدم [CodeSandbox](https://codesandbox.io/) أو إطار العمل (framework) [Next.js](https://nextjs.org/)، فإن الـ root component معرّف في `pages/index.js`. في هذه الأمثلة، كنت تصدّر root components.

تستخدم معظم تطبيقات React الـ components في كل المستويات. هذا يعني أنك لن تستخدم الـ components للأجزاء القابلة لإعادة الاستخدام مثل الأزرار فحسب، بل أيضًا للأجزاء الأكبر مثل الأشرطة الجانبية والقوائم، وفي النهاية الصفحات الكاملة! الـ components طريقة عملية لتنظيم شيفرة واجهة المستخدم وترميزها (markup)، حتى لو كان بعضها يُستخدم مرة واحدة فقط.

تمضي [أطر العمل المبنية على React](/learn/creating-a-react-app) خطوة أبعد. فبدلًا من استخدام ملف HTML فارغ وترك React "يتولى" إدارة الصفحة باستخدام JavaScript، فإنها تولّد HTML *أيضًا* تلقائيًا من React components لديك. يسمح هذا لتطبيقك بعرض بعض المحتوى قبل تحميل شيفرة JavaScript.

ومع ذلك، لا تستخدم كثير من المواقع React إلا [لإضافة التفاعلية إلى صفحات HTML الموجودة.](/learn/add-react-to-an-existing-project#using-react-for-a-part-of-your-existing-page) ولديها عدة root components بدلًا من component واحد للصفحة بأكملها. يمكنك استخدام React بالقدر الذي تحتاجه، كثيرًا كان أم قليلًا.

</DeepDive>

<Recap>

لقد أخذت للتو لمحتك الأولى عن React! لنلخّص بعض النقاط الرئيسية.

* يتيح لك React إنشاء components، وهي **عناصر (element) واجهة مستخدم قابلة لإعادة الاستخدام في تطبيقك.**
* في تطبيق React، كل جزء من واجهة المستخدم هو component.
* الـ React components هي دوال (function) JavaScript عادية، باستثناء أن:

  1. أسماءها تبدأ دائمًا بحرف كبير.
  2. تُرجع ترميز JSX.

</Recap>



<Challenges>

#### تصدير الـ component {/*export-the-component*/}

لا يعمل هذا المثال لأن الـ root component غير مُصدَّر:

<Sandpack>

```js
function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/lICfvbD.jpg"
      alt="Aklilu Lemma"
    />
  );
}
```

```css
img { height: 181px; }
```

</Sandpack>

حاول إصلاحه بنفسك قبل النظر إلى الحل!

<Solution>

أضف `export default` قبل تعريف الدالة (function) هكذا:

<Sandpack>

```js
export default function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/lICfvbD.jpg"
      alt="Aklilu Lemma"
    />
  );
}
```

```css
img { height: 181px; }
```

</Sandpack>

قد تتساءل لماذا لا تكفي كتابة `export` وحدها لإصلاح هذا المثال. يمكنك معرفة الفرق بين `export` و`export default` في [استيراد وتصدير الـ components.](/learn/importing-and-exporting-components)

</Solution>

#### إصلاح عبارة الإرجاع {/*fix-the-return-statement*/}

هناك شيء غير صحيح في عبارة `return` هذه. هل يمكنك إصلاحها؟

<Hint>

قد يظهر لك الخطأ "Unexpected token" أثناء محاولة إصلاح هذا. في هذه الحالة، تحقق من أن الفاصلة المنقوطة تظهر *بعد* قوس الإغلاق. سيؤدي ترك فاصلة منقوطة داخل `return ( )` إلى حدوث خطأ.

</Hint>


<Sandpack>

```js
export default function Profile() {
  return
    <img src="https://react.dev/images/docs/scientists/jA8hHMpm.jpg" alt="Katsuko Saruhashi" />;
}
```

```css
img { height: 180px; }
```

</Sandpack>

<Solution>

يمكنك إصلاح هذا الـ component بنقل عبارة الإرجاع إلى سطر واحد هكذا:

<Sandpack>

```js
export default function Profile() {
  return <img src="https://react.dev/images/docs/scientists/jA8hHMpm.jpg" alt="Katsuko Saruhashi" />;
}
```

```css
img { height: 180px; }
```

</Sandpack>

أو بوضع ترميز (markup) JSX المُرجَع بين قوسين يُفتحان مباشرةً بعد `return`:

<Sandpack>

```js
export default function Profile() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/jA8hHMpm.jpg"
      alt="Katsuko Saruhashi"
    />
  );
}
```

```css
img { height: 180px; }
```

</Sandpack>

</Solution>

#### اكتشف الخطأ {/*spot-the-mistake*/}

هناك خطأ في كيفية تعريف component `Profile` واستخدامه. هل يمكنك اكتشاف الخطأ؟ (حاول أن تتذكر كيف يميّز React الـ components عن وسوم HTML العادية!)

<Sandpack>

```js
function profile() {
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
      <profile />
      <profile />
      <profile />
    </section>
  );
}
```

```css
img { margin: 0 10px 10px 0; height: 90px; }
```

</Sandpack>

<Solution>

يجب أن تبدأ أسماء الـ React components بحرف كبير.

غيّر `function profile()` إلى `function Profile()`، ثم غيّر كل `<profile />` إلى `<Profile />`:

<Sandpack>

```js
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
img { margin: 0 10px 10px 0; }
```

</Sandpack>

</Solution>

#### الـ component الخاص بك {/*your-own-component*/}

اكتب component من الصفر. يمكنك إعطاؤه أي اسم صالح وإرجاع أي ترميز (markup). إذا لم تكن لديك أفكار، فيمكنك كتابة component `Congratulations` يعرض `<h1>Good job!</h1>`. لا تنسَ تصديره!

<Sandpack>

```js
// Write your component below!

```

</Sandpack>

<Solution>

<Sandpack>

```js
export default function Congratulations() {
  return (
    <h1>Good job!</h1>
  );
}
```

</Sandpack>

</Solution>

</Challenges>
