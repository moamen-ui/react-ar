---
title: فهم واجهتك كشجرة
---

<Intro>

يتشكّل تطبيق React الخاص بك مع تداخل كثير من الـ components بعضها داخل بعض. فكيف يتتبع React بنية الـ components في تطبيقك؟

يمثّل React، ومعه مكتبات واجهات كثيرة أخرى، الواجهة على هيئة شجرة (tree). والنظر إلى تطبيقك كشجرة مفيد لفهم العلاقة بين الـ components. وسيساعدك هذا الفهم على تصحيح الأخطاء في مفاهيم قادمة مثل الأداء وإدارة الحالة (state).

</Intro>

<YouWillLearn>

* كيف «يرى» React بنية الـ components
* ما شجرة الـ render وفيمَ تفيد
* ما شجرة الـ dependencies الخاصة بالـ modules وفيمَ تفيد

</YouWillLearn>

## واجهتك كشجرة {/*your-ui-as-a-tree*/}

الأشجار (tree) نموذج لتمثيل العلاقات بين العناصر. وكثيرًا ما تُمثَّل الواجهة ببُنى شجرية. فالمتصفحات مثلًا تستخدم الأشجار لنمذجة HTML ([DOM](https://developer.mozilla.org/docs/Web/API/Document_Object_Model/Introduction)) وCSS ([CSSOM](https://developer.mozilla.org/docs/Web/API/CSS_Object_Model)). وتستخدم منصات الهاتف المحمول الأشجار أيضًا لتمثيل التسلسل الهرمي للعروض فيها.

<Diagram name="preserving_state_dom_tree" height={193} width={864} alt="رسم تخطيطي من ثلاثة أقسام مرتبة أفقيًا. في القسم الأول ثلاثة مستطيلات مكدّسة عموديًا، عليها التسميات 'Component A' و'Component B' و'Component C'. وينتقل إلى القسم التالي سهم فوقه شعار React ومكتوب عليه 'React'. يحتوي القسم الأوسط على شجرة الـ components، جذرها 'A' وله ابنان (child) هما 'B' و'C'. ثم يوجد سهم آخر فوقه شعار React ومكتوب عليه 'React DOM' ينقل إلى القسم الثالث والأخير، وهو هيكل سلكي لمتصفح يحتوي على شجرة من 8 عقد (node)، تظهر منها مجموعة فرعية فقط مميَّزة (للدلالة على الشجرة الفرعية في القسم الأوسط).">

ينشئ React شجرة واجهة من الـ components. وفي هذا المثال تُستخدم شجرة الواجهة بعد ذلك لعمل render إلى الـ DOM.
</Diagram>

وكما تفعل المتصفحات ومنصات الهاتف المحمول، يستخدم React أيضًا البُنى الشجرية لإدارة العلاقة بين الـ components في تطبيق React ونمذجتها. وهذه الأشجار أدوات مفيدة لفهم كيفية تدفق البيانات عبر تطبيق React، وكيفية تحسين الـ render وحجم التطبيق.

## شجرة الـ render {/*the-render-tree*/}

من الميزات الرئيسية للـ components القدرة على تكوين components من components أخرى. وعندما [نضمّن الـ components بعضها في بعض](/learn/your-first-component#nesting-and-organizing-components)، ينشأ مفهوم الـ component الأب (parent) والـ component الابن (child)، حيث قد يكون كل component أب بدوره ابنًا لـ component آخر.

وعندما نعمل render لتطبيق React، يمكننا نمذجة هذه العلاقة في شجرة (tree) تُعرف باسم شجرة الـ render.

هذا تطبيق React يعرض اقتباسات مُلهمة.

<Sandpack>

```js src/App.js
import FancyText from './FancyText';
import InspirationGenerator from './InspirationGenerator';
import Copyright from './Copyright';

export default function App() {
  return (
    <>
      <FancyText title text="Get Inspired App" />
      <InspirationGenerator>
        <Copyright year={2004} />
      </InspirationGenerator>
    </>
  );
}

```

```js src/FancyText.js
export default function FancyText({title, text}) {
  return title
    ? <h1 className='fancy title'>{text}</h1>
    : <h3 className='fancy cursive'>{text}</h3>
}
```

```js src/InspirationGenerator.js
import * as React from 'react';
import quotes from './quotes';
import FancyText from './FancyText';

export default function InspirationGenerator({children}) {
  const [index, setIndex] = React.useState(0);
  const quote = quotes[index];
  const next = () => setIndex((index + 1) % quotes.length);

  return (
    <>
      <p>Your inspirational quote is:</p>
      <FancyText text={quote} />
      <button onClick={next}>Inspire me again</button>
      {children}
    </>
  );
}
```

```js src/Copyright.js
export default function Copyright({year}) {
  return <p className='small'>©️ {year}</p>;
}
```

```js src/quotes.js
export default [
  "Don’t let yesterday take up too much of today.” — Will Rogers",
  "Ambition is putting a ladder against the sky.",
  "A joy that's shared is a joy made double.",
  ];
```

```css
.fancy {
  font-family: 'Georgia';
}
.title {
  color: #007AA3;
  text-decoration: underline;
}
.cursive {
  font-style: italic;
}
.small {
  font-size: 10px;
}
```

</Sandpack>

<Diagram name="render_tree" height={250} width={500} alt="رسم بياني شجري من خمس عقد (node). تمثّل كل عقدة component. جذر الشجرة هو App، ويخرج منه سهمان إلى 'InspirationGenerator' و'FancyText'. وعلى السهمين كلمة 'renders'. ويخرج من عقدة 'InspirationGenerator' أيضًا سهمان يشيران إلى العقدتين 'FancyText' و'Copyright'.">

ينشئ React *شجرة الـ render*، وهي شجرة واجهة تتكوّن من الـ components التي يعمل React render لها.


</Diagram>

انطلاقًا من تطبيق المثال، يمكننا بناء شجرة الـ render أعلاه.

تتكوّن الشجرة من عقد، وتمثّل كل عقدة منها component. و`App` و`FancyText` و`Copyright`، على سبيل المثال لا الحصر، كلها عقد في شجرتنا.

العقدة الجذرية في شجرة الـ render الخاصة بـ React هي [الـ root component](/learn/importing-and-exporting-components#the-root-component-file) للتطبيق. وفي هذه الحالة الـ root component هو `App`، وهو أول component يعمل React render له. ويشير كل سهم في الشجرة من component أب إلى component ابن.

<DeepDive>

#### أين وسوم HTML في شجرة الـ render؟ {/*where-are-the-html-elements-in-the-render-tree*/}

ستلاحظ في شجرة الـ render أعلاه أنه لا يوجد أي ذكر لوسوم HTML التي يعرضها كل component. والسبب أن شجرة الـ render لا تتكوّن إلا من [الـ components](/learn/your-first-component#components-ui-building-blocks) في React.

React، بوصفه إطار عمل (framework) للواجهات، لا يرتبط بمنصة معينة. وفي react.dev نعرض أمثلة يعمل React render لها على الويب، الذي يستخدم ترميز (markup) HTML عناصرَ أساسية لواجهته. لكن من الوارد بالقدر نفسه أن يعمل React render لتطبيق React على منصة هاتف محمول أو حاسوب مكتبي، وقد تستخدم هذه المنصات عناصر أساسية مختلفة للواجهة مثل [UIView](https://developer.apple.com/documentation/uikit/uiview) أو [FrameworkElement](https://learn.microsoft.com/en-us/dotnet/api/system.windows.frameworkelement?view=windowsdesktop-7.0).

هذه العناصر الأساسية الخاصة بالمنصات ليست جزءًا من React. ويمكن لأشجار الـ render في React أن تمنحنا فهمًا لتطبيقنا أيًّا كانت المنصة التي يعمل React render لتطبيقنا عليها.

</DeepDive>

تمثّل شجرة الـ render مرور render واحدًا لتطبيق React. ومع [العرض الشرطي (conditional rendering)](/learn/conditional-rendering)، قد يعرض الـ component الأب (parent) children مختلفة بحسب البيانات الممرَّرة إليه.

يمكننا تحديث التطبيق ليعرض شرطيًا إما اقتباسًا مُلهمًا وإما لونًا.

<Sandpack>

```js src/App.js
import FancyText from './FancyText';
import InspirationGenerator from './InspirationGenerator';
import Copyright from './Copyright';

export default function App() {
  return (
    <>
      <FancyText title text="Get Inspired App" />
      <InspirationGenerator>
        <Copyright year={2004} />
      </InspirationGenerator>
    </>
  );
}

```

```js src/FancyText.js
export default function FancyText({title, text}) {
  return title
    ? <h1 className='fancy title'>{text}</h1>
    : <h3 className='fancy cursive'>{text}</h3>
}
```

```js src/Color.js
export default function Color({value}) {
  return <div className="colorbox" style={{backgroundColor: value}} />
}
```

```js src/InspirationGenerator.js
import * as React from 'react';
import inspirations from './inspirations';
import FancyText from './FancyText';
import Color from './Color';

export default function InspirationGenerator({children}) {
  const [index, setIndex] = React.useState(0);
  const inspiration = inspirations[index];
  const next = () => setIndex((index + 1) % inspirations.length);

  return (
    <>
      <p>Your inspirational {inspiration.type} is:</p>
      {inspiration.type === 'quote'
      ? <FancyText text={inspiration.value} />
      : <Color value={inspiration.value} />}

      <button onClick={next}>Inspire me again</button>
      {children}
    </>
  );
}
```

```js src/Copyright.js
export default function Copyright({year}) {
  return <p className='small'>©️ {year}</p>;
}
```

```js src/inspirations.js
export default [
  {type: 'quote', value: "Don’t let yesterday take up too much of today.” — Will Rogers"},
  {type: 'color', value: "#B73636"},
  {type: 'quote', value: "Ambition is putting a ladder against the sky."},
  {type: 'color', value: "#256266"},
  {type: 'quote', value: "A joy that's shared is a joy made double."},
  {type: 'color', value: "#F9F2B4"},
];
```

```css
.fancy {
  font-family: 'Georgia';
}
.title {
  color: #007AA3;
  text-decoration: underline;
}
.cursive {
  font-style: italic;
}
.small {
  font-size: 10px;
}
.colorbox {
  height: 100px;
  width: 100px;
  margin: 8px;
}
```
</Sandpack>

<Diagram name="conditional_render_tree" height={250} width={561} alt="رسم بياني شجري من ست عقد (node). العقدة العليا في الشجرة تحمل التسمية 'App' ويخرج منها سهمان إلى عقدتين تحملان 'InspirationGenerator' و'FancyText'. السهمان خطّان متصلان وعليهما كلمة 'renders'. وتخرج من عقدة 'InspirationGenerator' أيضًا ثلاثة أسهم. السهمان المتجهان إلى العقدتين 'FancyText' و'Color' متقطّعان وعليهما 'renders?'. أما السهم الأخير فيشير إلى العقدة 'Copyright' وهو متصل وعليه 'renders'.">

مع العرض الشرطي، قد تعرض شجرة الـ render components مختلفة عبر عمليات render مختلفة.

</Diagram>

في هذا المثال، بحسب قيمة `inspiration.type`، قد نعرض `<FancyText>` أو `<Color>`. وقد تختلف شجرة الـ render في كل مرور render.

ورغم أن أشجار الـ render قد تختلف من مرور إلى آخر، فإنها مفيدة عمومًا لتحديد الـ components *العليا* و*الطرفية* (leaf) في تطبيق React. الـ components العليا هي الأقرب إلى الـ root component، وتؤثر في أداء الـ render لجميع الـ components الموجودة تحتها، وغالبًا ما تحتوي على أكبر قدر من التعقيد. أما الـ components الطرفية فهي قرب أسفل الشجرة، وليس لها components أبناء (child)، وغالبًا ما يحدث re-render لها كثيرًا.

ومعرفة هذه الفئات من الـ components مفيدة لفهم تدفق البيانات وأداء تطبيقك.

## شجرة الـ dependencies الخاصة بالـ modules {/*the-module-dependency-tree*/}

من العلاقات الأخرى في تطبيق React التي يمكن نمذجتها بشجرة الـ dependencies الخاصة بالـ modules في التطبيق. فعندما [نقسّم الـ components الخاصة بنا](/learn/importing-and-exporting-components#exporting-and-importing-a-component) ومنطقنا إلى ملفات منفصلة، ننشئ [JS modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) يمكننا أن نصدّر منها components أو دوال (function) أو ثوابت (constant).

كل عقدة (node) في شجرة الـ dependencies الخاصة بالـ modules هي module، ويمثّل كل فرع عبارة `import` في ذلك الـ module.

وإذا أخذنا تطبيق Inspirations السابق، يمكننا بناء شجرة الـ dependencies الخاصة بالـ modules، أو شجرة الـ dependencies اختصارًا.

<Diagram name="module_dependency_tree" height={250} width={658} alt="رسم بياني شجري من سبع عقد. تحمل كل عقدة اسم module. العقدة العليا في الشجرة تحمل 'App.js'. وتوجد ثلاثة أسهم تشير إلى الـ modules 'InspirationGenerator.js' و'FancyText.js' و'Copyright.js'، وعلى الأسهم كلمة 'imports'. ومن عقدة 'InspirationGenerator.js' تخرج ثلاثة أسهم إلى ثلاثة modules هي: 'FancyText.js' و'Color.js' و'inspirations.js'. وعلى الأسهم كلمة 'imports'.">

شجرة الـ dependencies الخاصة بالـ modules لتطبيق Inspirations.

</Diagram>

العقدة الجذرية في الشجرة هي الـ root module، وتُعرف أيضًا بملف نقطة الدخول (entrypoint). وهو غالبًا الـ module الذي يحتوي على الـ root component.

وبمقارنتها بشجرة الـ render للتطبيق نفسه، نجد بُنى متشابهة لكن مع فروق ملحوظة:

* العقد التي تكوّن الشجرة تمثّل modules، لا components.
* الـ modules التي ليست components، مثل `inspirations.js`، تظهر أيضًا في هذه الشجرة، بينما لا تشمل شجرة الـ render إلا الـ components.
* يظهر `Copyright.js` تحت `App.js`، لكن في شجرة الـ render يظهر الـ component `Copyright` ابنًا (child) للـ component `InspirationGenerator`. والسبب أن `InspirationGenerator` يقبل JSX بوصفه [الـ prop children](/learn/passing-props-to-a-component#passing-jsx-as-children)، فهو يعرض `Copyright` بوصفه component ابنًا لكنه لا يستورد الـ module.

شجرة الـ dependencies مفيدة لتحديد الـ modules اللازمة لتشغيل تطبيق React. وعند بناء تطبيق React للإنتاج، تكون هناك عادةً خطوة بناء تعمل bundle لكل شيفرة JavaScript اللازمة لشحنها إلى العميل (client). والأداة المسؤولة عن ذلك تسمى [الـ bundler](https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing/Understanding_client-side_tools/Overview#the_modern_tooling_ecosystem)، وتستخدم الـ bundlers شجرة الـ dependencies لتحديد الـ modules التي ينبغي تضمينها.

ومع نمو تطبيقك، يزداد حجم الـ bundle غالبًا. والـ bundles الكبيرة مكلفة على العميل في تنزيلها وتشغيلها، وقد تؤخر الوقت اللازم لرسم واجهتك. وقد يساعدك تكوين تصوّر عن شجرة الـ dependencies الخاصة بتطبيقك على تصحيح هذه المشكلات.

[comment]: <> (perhaps we should also deep dive on conditional imports)

<Recap>

* الأشجار طريقة شائعة لتمثيل العلاقة بين الكيانات، وكثيرًا ما تُستخدم لنمذجة الواجهات.
* تمثّل أشجار الـ render العلاقة المتداخلة بين الـ components في React عبر render واحد.
* مع العرض الشرطي (conditional rendering)، قد تتغير شجرة الـ render بين عمليات الـ render المختلفة. فمع قيم مختلفة للـ props، قد تعرض الـ components أبناءً مختلفين.
* تساعد أشجار الـ render على تحديد الـ components العليا والطرفية. تؤثر الـ components العليا في أداء الـ render لجميع الـ components تحتها، ويحدث re-render للـ components الطرفية كثيرًا. ومعرفتها مفيدة لفهم أداء الـ render وتصحيح أخطائه.
* تمثّل أشجار الـ dependencies ما تعتمد عليه الـ modules في تطبيق React.
* تستخدم أدوات البناء أشجار الـ dependencies لعمل bundle للشيفرة اللازمة لشحن التطبيق.
* أشجار الـ dependencies مفيدة لتصحيح مشكلات الـ bundles الكبيرة التي تبطئ وقت الرسم، ولاكتشاف فرص تحسين ما يُضمَّن من شيفرة في الـ bundle.

</Recap>

[TODO]: <> (Add challenges)
