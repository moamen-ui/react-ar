---
title: فهم واجهتك كشجرة
---

<Intro>

يتشكّل تطبيق React الخاص بك مع تداخل كثير من المكوّنات (components) بعضها داخل بعض. فكيف يتتبع React بنية مكوّنات تطبيقك؟

يمثّل React، ومعه مكتبات واجهات كثيرة أخرى، الواجهة على هيئة شجرة. والنظر إلى تطبيقك كشجرة مفيد لفهم العلاقة بين المكوّنات. وسيساعدك هذا الفهم على تصحيح الأخطاء في مفاهيم قادمة مثل الأداء وإدارة الحالة (state).

</Intro>

<YouWillLearn>

* كيف «يرى» React بنية المكوّنات
* ما شجرة التصيير (render tree) وفيمَ تفيد
* ما شجرة تبعيات الوحدات (module dependency tree) وفيمَ تفيد

</YouWillLearn>

## واجهتك كشجرة {/*your-ui-as-a-tree*/}

الأشجار نموذج لتمثيل العلاقات بين العناصر. وكثيرًا ما تُمثَّل الواجهة ببُنى شجرية. فالمتصفحات مثلًا تستخدم الأشجار لنمذجة HTML ([DOM](https://developer.mozilla.org/docs/Web/API/Document_Object_Model/Introduction)) وCSS ([CSSOM](https://developer.mozilla.org/docs/Web/API/CSS_Object_Model)). وتستخدم منصات الهاتف المحمول الأشجار أيضًا لتمثيل التسلسل الهرمي للعروض فيها.

<Diagram name="preserving_state_dom_tree" height={193} width={864} alt="رسم تخطيطي من ثلاثة أقسام مرتبة أفقيًا. في القسم الأول ثلاثة مستطيلات مكدّسة عموديًا، عليها التسميات 'Component A' و'Component B' و'Component C'. وينتقل إلى القسم التالي سهم فوقه شعار React ومكتوب عليه 'React'. يحتوي القسم الأوسط على شجرة مكوّنات، جذرها 'A' وله ابنان هما 'B' و'C'. ثم يوجد سهم آخر فوقه شعار React ومكتوب عليه 'React DOM' ينقل إلى القسم الثالث والأخير، وهو هيكل سلكي لمتصفح يحتوي على شجرة من 8 عقد، تظهر منها مجموعة فرعية فقط مميَّزة (للدلالة على الشجرة الفرعية في القسم الأوسط).">

ينشئ React شجرة واجهة من مكوّناتك. وفي هذا المثال تُستخدم شجرة الواجهة بعد ذلك للتصيير (render) إلى DOM.
</Diagram>

وكما تفعل المتصفحات ومنصات الهاتف المحمول، يستخدم React أيضًا البُنى الشجرية لإدارة العلاقة بين المكوّنات في تطبيق React ونمذجتها. وهذه الأشجار أدوات مفيدة لفهم كيفية تدفق البيانات عبر تطبيق React، وكيفية تحسين التصيير وحجم التطبيق.

## شجرة التصيير {/*the-render-tree*/}

من الميزات الرئيسية للمكوّنات القدرة على تكوين مكوّنات من مكوّنات أخرى. وعندما [نضمّن المكوّنات بعضها في بعض](/learn/your-first-component#nesting-and-organizing-components)، ينشأ مفهوم المكوّن الأب (parent) والمكوّن الابن (child)، حيث قد يكون كل مكوّن أب بدوره ابنًا لمكوّن آخر.

وعندما نصيّر تطبيق React، يمكننا نمذجة هذه العلاقة في شجرة تُعرف باسم شجرة التصيير.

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

<Diagram name="render_tree" height={250} width={500} alt="رسم بياني شجري من خمس عقد. تمثّل كل عقدة مكوّنًا. جذر الشجرة هو App، ويخرج منه سهمان إلى 'InspirationGenerator' و'FancyText'. وعلى السهمين كلمة 'renders'. ويخرج من عقدة 'InspirationGenerator' أيضًا سهمان يشيران إلى العقدتين 'FancyText' و'Copyright'.">

ينشئ React *شجرة تصيير* (render tree)، وهي شجرة واجهة تتكوّن من المكوّنات التي جرى تصييرها.


</Diagram>

انطلاقًا من تطبيق المثال، يمكننا بناء شجرة التصيير أعلاه.

تتكوّن الشجرة من عقد، وتمثّل كل عقدة منها مكوّنًا. و`App` و`FancyText` و`Copyright`، على سبيل المثال لا الحصر، كلها عقد في شجرتنا.

العقدة الجذرية في شجرة تصيير React هي [المكوّن الجذري](/learn/importing-and-exporting-components#the-root-component-file) للتطبيق. وفي هذه الحالة المكوّن الجذري هو `App`، وهو أول مكوّن يصيّره React. ويشير كل سهم في الشجرة من مكوّن أب إلى مكوّن ابن.

<DeepDive>

#### أين وسوم HTML في شجرة التصيير؟ {/*where-are-the-html-elements-in-the-render-tree*/}

ستلاحظ في شجرة التصيير أعلاه أنه لا يوجد أي ذكر لوسوم HTML التي يصيّرها كل مكوّن. والسبب أن شجرة التصيير لا تتكوّن إلا من [مكوّنات](/learn/your-first-component#components-ui-building-blocks) React.

React، بوصفه إطار عمل للواجهات، لا يرتبط بمنصة معينة. وفي react.dev نعرض أمثلة تُصيَّر إلى الويب، الذي يستخدم ترميز HTML عناصرَ أساسية لواجهته. لكن من الوارد بالقدر نفسه أن يُصيَّر تطبيق React إلى منصة هاتف محمول أو حاسوب مكتبي، وقد تستخدم هذه المنصات عناصر أساسية مختلفة للواجهة مثل [UIView](https://developer.apple.com/documentation/uikit/uiview) أو [FrameworkElement](https://learn.microsoft.com/en-us/dotnet/api/system.windows.frameworkelement?view=windowsdesktop-7.0).

هذه العناصر الأساسية الخاصة بالمنصات ليست جزءًا من React. ويمكن لأشجار تصيير React أن تمنحنا فهمًا لتطبيقنا أيًّا كانت المنصة التي يُصيَّر إليها.

</DeepDive>

تمثّل شجرة التصيير مرور تصيير واحدًا لتطبيق React. ومع [التصيير الشرطي](/learn/conditional-rendering)، قد يصيّر المكوّن الأب أبناءً مختلفين بحسب البيانات الممرَّرة إليه.

يمكننا تحديث التطبيق ليصيّر شرطيًا إما اقتباسًا مُلهمًا وإما لونًا.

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

<Diagram name="conditional_render_tree" height={250} width={561} alt="رسم بياني شجري من ست عقد. العقدة العليا في الشجرة تحمل التسمية 'App' ويخرج منها سهمان إلى عقدتين تحملان 'InspirationGenerator' و'FancyText'. السهمان خطّان متصلان وعليهما كلمة 'renders'. وتخرج من عقدة 'InspirationGenerator' أيضًا ثلاثة أسهم. السهمان المتجهان إلى العقدتين 'FancyText' و'Color' متقطّعان وعليهما 'renders?'. أما السهم الأخير فيشير إلى العقدة 'Copyright' وهو متصل وعليه 'renders'.">

مع التصيير الشرطي، قد تصيّر شجرة التصيير مكوّنات مختلفة عبر عمليات تصيير مختلفة.

</Diagram>

في هذا المثال، بحسب قيمة `inspiration.type`، قد نصيّر `<FancyText>` أو `<Color>`. وقد تختلف شجرة التصيير في كل مرور تصيير.

ورغم أن أشجار التصيير قد تختلف من مرور إلى آخر، فإنها مفيدة عمومًا لتحديد المكوّنات *العليا* و*الطرفية* (leaf) في تطبيق React. المكوّنات العليا هي الأقرب إلى المكوّن الجذري، وتؤثر في أداء تصيير جميع المكوّنات الموجودة تحتها، وغالبًا ما تحتوي على أكبر قدر من التعقيد. أما المكوّنات الطرفية فهي قرب أسفل الشجرة، وليس لها مكوّنات أبناء، وغالبًا ما يُعاد تصييرها كثيرًا.

ومعرفة هذه الفئات من المكوّنات مفيدة لفهم تدفق البيانات وأداء تطبيقك.

## شجرة تبعيات الوحدات {/*the-module-dependency-tree*/}

من العلاقات الأخرى في تطبيق React التي يمكن نمذجتها بشجرة تبعيات الوحدات في التطبيق. فعندما [نقسّم مكوّناتنا](/learn/importing-and-exporting-components#exporting-and-importing-a-component) ومنطقنا إلى ملفات منفصلة، ننشئ [وحدات JS](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) يمكننا أن نصدّر منها مكوّنات أو دوال أو ثوابت.

كل عقدة في شجرة تبعيات الوحدات هي وحدة، ويمثّل كل فرع عبارة `import` في تلك الوحدة.

وإذا أخذنا تطبيق Inspirations السابق، يمكننا بناء شجرة تبعيات للوحدات، أو شجرة التبعيات اختصارًا.

<Diagram name="module_dependency_tree" height={250} width={658} alt="رسم بياني شجري من سبع عقد. تحمل كل عقدة اسم وحدة. العقدة العليا في الشجرة تحمل 'App.js'. وتوجد ثلاثة أسهم تشير إلى الوحدات 'InspirationGenerator.js' و'FancyText.js' و'Copyright.js'، وعلى الأسهم كلمة 'imports'. ومن عقدة 'InspirationGenerator.js' تخرج ثلاثة أسهم إلى ثلاث وحدات هي: 'FancyText.js' و'Color.js' و'inspirations.js'. وعلى الأسهم كلمة 'imports'.">

شجرة تبعيات الوحدات لتطبيق Inspirations.

</Diagram>

العقدة الجذرية في الشجرة هي الوحدة الجذرية، وتُعرف أيضًا بملف نقطة الدخول (entrypoint). وهي غالبًا الوحدة التي تحتوي على المكوّن الجذري.

وبمقارنتها بشجرة التصيير للتطبيق نفسه، نجد بُنى متشابهة لكن مع فروق ملحوظة:

* العقد التي تكوّن الشجرة تمثّل وحدات، لا مكوّنات.
* الوحدات التي ليست مكوّنات، مثل `inspirations.js`، تظهر أيضًا في هذه الشجرة، بينما لا تشمل شجرة التصيير إلا المكوّنات.
* يظهر `Copyright.js` تحت `App.js`، لكن في شجرة التصيير يظهر المكوّن `Copyright` ابنًا للمكوّن `InspirationGenerator`. والسبب أن `InspirationGenerator` يقبل JSX بوصفه [الخاصية children](/learn/passing-props-to-a-component#passing-jsx-as-children)، فهو يصيّر `Copyright` مكوّنًا ابنًا لكنه لا يستورد الوحدة.

شجرة التبعيات مفيدة لتحديد الوحدات اللازمة لتشغيل تطبيق React. وعند بناء تطبيق React للإنتاج، تكون هناك عادةً خطوة بناء تجمّع كل شيفرة JavaScript اللازمة لشحنها إلى العميل. والأداة المسؤولة عن ذلك تسمى [أداة التحزيم](https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing/Understanding_client-side_tools/Overview#the_modern_tooling_ecosystem) (bundler)، وتستخدم أدوات التحزيم شجرة التبعيات لتحديد الوحدات التي ينبغي تضمينها.

ومع نمو تطبيقك، يزداد حجم الحزمة (bundle) غالبًا. والحزم الكبيرة مكلفة على العميل في تنزيلها وتشغيلها، وقد تؤخر الوقت اللازم لرسم واجهتك. وقد يساعدك تكوين تصوّر عن شجرة تبعيات تطبيقك على تصحيح هذه المشكلات.

[comment]: <> (perhaps we should also deep dive on conditional imports)

<Recap>

* الأشجار طريقة شائعة لتمثيل العلاقة بين الكيانات، وكثيرًا ما تُستخدم لنمذجة الواجهات.
* تمثّل أشجار التصيير العلاقة المتداخلة بين مكوّنات React عبر تصيير واحد.
* مع التصيير الشرطي، قد تتغير شجرة التصيير بين عمليات التصيير المختلفة. فمع قيم مختلفة للخصائص (props)، قد تصيّر المكوّنات مكوّنات أبناء مختلفة.
* تساعد أشجار التصيير على تحديد المكوّنات العليا والطرفية. تؤثر المكوّنات العليا في أداء تصيير جميع المكوّنات تحتها، ويُعاد تصيير المكوّنات الطرفية كثيرًا. ومعرفتها مفيدة لفهم أداء التصيير وتصحيح أخطائه.
* تمثّل أشجار التبعيات تبعيات الوحدات في تطبيق React.
* تستخدم أدوات البناء أشجار التبعيات لتجميع الشيفرة اللازمة لشحن التطبيق.
* أشجار التبعيات مفيدة لتصحيح مشكلات الحزم الكبيرة التي تبطئ وقت الرسم، ولاكتشاف فرص تحسين ما يُضمَّن من شيفرة في الحزمة.

</Recap>

[TODO]: <> (Add challenges)
