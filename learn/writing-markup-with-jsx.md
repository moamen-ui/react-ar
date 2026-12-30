---
title: كتابة الترميز باستخدام JSX
---

<Intro>

*JSX* هو امتداد لصياغة (syntax) JavaScript يتيح لك كتابة ترميز (markup) شبيه بـ HTML داخل ملف JavaScript. وعلى الرغم من وجود طرق أخرى لكتابة الـ components، فإن معظم مطوري React يفضلون إيجاز JSX، وتستخدمه معظم قواعد الشيفرة.

</Intro>

<YouWillLearn>

* لماذا يمزج React الترميز مع منطق الـ render
* كيف يختلف JSX عن HTML
* كيفية عرض المعلومات باستخدام JSX

</YouWillLearn>

## JSX: وضع الترميز داخل JavaScript {/*jsx-putting-markup-into-javascript*/}

بُني الويب على HTML وCSS وJavaScript. ولسنوات عديدة، وضع مطورو الويب المحتوى في HTML، والتصميم في CSS، والمنطق في JavaScript، وغالبًا في ملفات منفصلة! كان المحتوى يُرمَّز داخل HTML بينما يعيش منطق الصفحة منفصلًا في JavaScript:

<DiagramGroup>

<Diagram name="writing_jsx_html" height={237} width={325} alt="ترميز (markup) HTML بخلفية بنفسجية وعنصر (element) div يحتوي على وسمين ابنين (child): p وform. ">

HTML

</Diagram>

<Diagram name="writing_jsx_js" height={237} width={325} alt="ثلاثة معالجات JavaScript بخلفية صفراء: onSubmit وonLogin وonClick.">

JavaScript

</Diagram>

</DiagramGroup>

ولكن مع ازدياد تفاعلية الويب، أصبح المنطق يحدد المحتوى أكثر فأكثر. وصارت JavaScript هي المسؤولة عن HTML! ولهذا السبب، **في React، يعيش منطق الـ render والترميز معًا في المكان نفسه: الـ components.**

<DiagramGroup>

<Diagram name="writing_jsx_sidebar" height={330} width={325} alt="الـ component في React يمزج HTML وJavaScript من الأمثلة السابقة. اسم الدالة (function) Sidebar وهي تستدعي الدالة isLoggedIn المميزة باللون الأصفر. وداخل الدالة، بتمييز بنفسجي، يوجد الوسم p من المثال السابق، ووسم Form يشير إلى الـ component المعروض في الرسم التوضيحي التالي.">

الـ component `Sidebar.js` في React

</Diagram>

<Diagram name="writing_jsx_form" height={330} width={325} alt="الـ component في React يمزج HTML وJavaScript من الأمثلة السابقة. اسم الدالة Form وتحتوي على معالجين onClick وonSubmit مميزين باللون الأصفر. وبعد المعالجين تأتي شيفرة HTML المميزة باللون البنفسجي. تحتوي شيفرة HTML على عنصر form بداخله عنصر input، ولكل منهما الـ prop onClick.">

الـ component `Form.js` في React

</Diagram>

</DiagramGroup>

إبقاء منطق الـ render الخاص بالزر وترميزه معًا يضمن بقاءهما متزامنين مع بعضهما عند كل تعديل. وعلى العكس، فإن التفاصيل التي لا علاقة بينها، مثل ترميز الزر وترميز الشريط الجانبي، معزولة عن بعضها، مما يجعل تغيير أي منها على حدة أكثر أمانًا.

كل component في React هو دالة JavaScript قد تحتوي على بعض الترميز الذي يعمل React render له في المتصفح. تستخدم الـ components في React امتدادًا للصياغة (syntax) يُسمّى JSX لتمثيل ذلك الترميز. يشبه JSX لغة HTML كثيرًا، لكنه أكثر صرامة قليلًا ويمكنه عرض معلومات ديناميكية. وأفضل طريقة لفهم ذلك هي تحويل بعض ترميز HTML إلى ترميز JSX.

<Note>

JSX وReact شيئان منفصلان. غالبًا ما يُستخدمان معًا، ولكن *يمكنك* [استخدام كل منهما بشكل مستقل](https://reactjs.org/blog/2020/09/22/introducing-the-new-jsx-transform.html#whats-a-jsx-transform) عن الآخر. JSX امتداد للصياغة، بينما React مكتبة JavaScript.

</Note>

## تحويل HTML إلى JSX {/*converting-html-to-jsx*/}

لنفترض أن لديك بعض شيفرة HTML (الصالحة تمامًا):

```html
<h1>Hedy Lamarr's Todos</h1>
<img
  src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
  alt="Hedy Lamarr"
  class="photo"
>
<ul>
    <li>Invent new traffic lights
    <li>Rehearse a movie scene
    <li>Improve the spectrum technology
</ul>
```

وتريد وضعها في الـ component:

```js
export default function TodoList() {
  return (
    // ???
  )
}
```

إذا نسختها ولصقتها كما هي، فلن تعمل:


<Sandpack>

```js
export default function TodoList() {
  return (
    // This doesn't quite work!
    <h1>Hedy Lamarr's Todos</h1>
    <img
      src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
      alt="Hedy Lamarr"
      class="photo"
    >
    <ul>
      <li>Invent new traffic lights
      <li>Rehearse a movie scene
      <li>Improve the spectrum technology
    </ul>
  );
}
```

```css
img { height: 90px }
```

</Sandpack>

هذا لأن JSX أكثر صرامة ولديه بعض القواعد الإضافية مقارنةً بـ HTML! إذا قرأت رسائل الخطأ أعلاه، فسترشدك إلى إصلاح الترميز (markup)، أو يمكنك اتباع الدليل أدناه.

<Note>

في أغلب الأحيان، ستساعدك رسائل الخطأ التي يعرضها React على الشاشة على إيجاد مكان المشكلة. اقرأها إذا واجهتك صعوبة!

</Note>

## قواعد JSX {/*the-rules-of-jsx*/}

### 1. أرجِع عنصرًا جذرًا واحدًا {/*1-return-a-single-root-element*/}

لإرجاع عدة عناصر (element) من component، **غلّفها بوسم أب (parent) واحد.**

على سبيل المثال، يمكنك استخدام `<div>`:

```js {1,11}
<div>
  <h1>Hedy Lamarr's Todos</h1>
  <img
    src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
    alt="Hedy Lamarr"
    class="photo"
  >
  <ul>
    ...
  </ul>
</div>
```


إذا كنت لا تريد إضافة `<div>` زائد إلى ترميزك (markup)، فيمكنك كتابة `<>` و`</>` بدلًا منه:

```js {1,11}
<>
  <h1>Hedy Lamarr's Todos</h1>
  <img
    src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
    alt="Hedy Lamarr"
    class="photo"
  >
  <ul>
    ...
  </ul>
</>
```

يُسمّى هذا الوسم الفارغ *[Fragment.](/reference/react/Fragment)* تتيح لك عناصر Fragment تجميع الأشياء دون ترك أي أثر في شجرة (tree) HTML في المتصفح.

<DeepDive>

#### لماذا يجب تغليف وسوم JSX المتعددة؟ {/*why-do-multiple-jsx-tags-need-to-be-wrapped*/}

يبدو JSX مثل HTML، لكنه في الخفاء يُحوَّل إلى كائنات (object) JavaScript عادية. لا يمكنك إرجاع كائنين من دالة (function) دون تغليفهما في مصفوفة (array). وهذا يفسر لماذا لا يمكنك أيضًا إرجاع وسمي JSX دون تغليفهما في وسم آخر أو في Fragment.

</DeepDive>

### 2. أغلق كل الوسوم {/*2-close-all-the-tags*/}

يتطلب JSX إغلاق الوسوم بشكل صريح: يجب أن تصبح الوسوم ذاتية الإغلاق مثل `<img>` على الشكل `<img />`، ويجب أن تُكتب الوسوم المغلِّفة مثل `<li>oranges` على الشكل `<li>oranges</li>`.

هكذا تبدو صورة Hedy Lamarr وعناصر القائمة بعد إغلاقها:

```js {2-6,8-10}
<>
  <img
    src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
    alt="Hedy Lamarr"
    class="photo"
   />
  <ul>
    <li>Invent new traffic lights</li>
    <li>Rehearse a movie scene</li>
    <li>Improve the spectrum technology</li>
  </ul>
</>
```

### 3. استخدم camelCase <s>لكل</s> لمعظم الأشياء! {/*3-camelcase-salls-most-of-the-things*/}

يتحول JSX إلى JavaScript، وتصبح السمات (attributes) المكتوبة في JSX مفاتيح (key) لكائنات (object) JavaScript. وفي الـ components، سترغب كثيرًا في قراءة تلك السمات في متغيرات (variable). لكن لدى JavaScript قيودًا على أسماء المتغيرات. على سبيل المثال، لا يمكن أن تحتوي أسماؤها على شرطات أو أن تكون كلمات محجوزة مثل `class`.

ولهذا السبب، تُكتب في React العديد من سمات HTML وSVG بصيغة camelCase. على سبيل المثال، تستخدم `strokeWidth` بدلًا من `stroke-width`. وبما أن `class` كلمة محجوزة، فإنك تكتب في React `className` بدلًا منها، تبعًا لاسم [خاصية (property) DOM المقابلة](https://developer.mozilla.org/en-US/docs/Web/API/Element/className):

```js {4}
<img
  src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
  alt="Hedy Lamarr"
  className="photo"
/>
```

يمكنك [العثور على كل هذه السمات في قائمة الـ props الخاصة بالـ DOM components.](/reference/react-dom/components/common) وإذا أخطأت في إحداها، فلا تقلق، إذ سيطبع React رسالة تتضمن تصحيحًا محتملًا في [وحدة التحكم في المتصفح (console).](https://developer.mozilla.org/docs/Tools/Browser_Console)

<Pitfall>

لأسباب تاريخية، تُكتب سمات [`aria-*`](https://developer.mozilla.org/docs/Web/Accessibility/ARIA) و[`data-*`](https://developer.mozilla.org/docs/Learn/HTML/Howto/Use_data_attributes) كما في HTML باستخدام الشرطات.

</Pitfall>

### نصيحة احترافية: استخدم محوّل JSX {/*pro-tip-use-a-jsx-converter*/}

قد يكون تحويل كل هذه السمات (attribute) في ترميز (markup) موجود أمرًا مملًا! نوصي باستخدام [محوّل](https://transform.tools/html-to-jsx) لترجمة شيفرة HTML وSVG الموجودة لديك إلى JSX. المحوّلات مفيدة جدًا عمليًا، لكن يظل من المفيد أن تفهم ما يجري حتى تتمكن من كتابة JSX بنفسك بسهولة.

إليك النتيجة النهائية:

<Sandpack>

```js
export default function TodoList() {
  return (
    <>
      <h1>Hedy Lamarr's Todos</h1>
      <img
        src="https://react.dev/images/docs/scientists/yXOvdOSs.jpg"
        alt="Hedy Lamarr"
        className="photo"
      />
      <ul>
        <li>Invent new traffic lights</li>
        <li>Rehearse a movie scene</li>
        <li>Improve the spectrum technology</li>
      </ul>
    </>
  );
}
```

```css
img { height: 90px }
```

</Sandpack>

<Recap>

الآن تعرف لماذا يوجد JSX وكيف تستخدمه في الـ components:

* تجمع الـ components في React منطق الـ render مع الترميز لأنهما مرتبطان.
* JSX مشابه لـ HTML، مع بعض الاختلافات. يمكنك استخدام [محوّل](https://transform.tools/html-to-jsx) إذا احتجت إلى ذلك.
* غالبًا ما ترشدك رسائل الخطأ إلى الاتجاه الصحيح لإصلاح ترميزك.

</Recap>



<Challenges>

#### حوّل بعض HTML إلى JSX {/*convert-some-html-to-jsx*/}

لُصقت شيفرة HTML هذه في component، لكنها ليست JSX صالحًا. أصلحها:

<Sandpack>

```js
export default function Bio() {
  return (
    <div class="intro">
      <h1>Welcome to my website!</h1>
    </div>
    <p class="summary">
      You can find my thoughts here.
      <br><br>
      <b>And <i>pictures</b></i> of scientists!
    </p>
  );
}
```

```css
.intro {
  background-image: linear-gradient(to left, violet, indigo, blue, green, yellow, orange, red);
  background-clip: text;
  color: transparent;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.summary {
  padding: 20px;
  border: 10px solid gold;
}
```

</Sandpack>

لك أن تختار بين فعل ذلك يدويًا أو باستخدام المحوّل!

<Solution>

<Sandpack>

```js
export default function Bio() {
  return (
    <div>
      <div className="intro">
        <h1>Welcome to my website!</h1>
      </div>
      <p className="summary">
        You can find my thoughts here.
        <br /><br />
        <b>And <i>pictures</i></b> of scientists!
      </p>
    </div>
  );
}
```

```css
.intro {
  background-image: linear-gradient(to left, violet, indigo, blue, green, yellow, orange, red);
  background-clip: text;
  color: transparent;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.summary {
  padding: 20px;
  border: 10px solid gold;
}
```

</Sandpack>

</Solution>

</Challenges>
