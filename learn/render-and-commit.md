---
title: الـ render والـ commit
---

<Intro>

قبل أن تظهر الـ components على الشاشة، يجب أن يعمل React render لها. سيساعدك فهم خطوات هذه العملية على التفكير في كيفية تنفيذ شيفرتك وعلى تفسير سلوكها.

</Intro>

<YouWillLearn>

* ماذا يعني الـ render في React
* متى ولماذا يعمل React render للـ component
* الخطوات التي يتضمنها عرض الـ component على الشاشة
* لماذا لا ينتج عن الـ render دائمًا تحديث للـ DOM

</YouWillLearn>

تخيّل أن الـ components طهاة في المطبخ يُعدّون أطباقًا لذيذة من المقادير. في هذا السيناريو، React هو النادل الذي ينقل طلبات الزبائن ويحضر لهم ما طلبوه. وتمر عملية طلب واجهة المستخدم وتقديمها بثلاث خطوات:

1. **إطلاق** الـ render (توصيل طلب الزبون إلى المطبخ)
2. **عمل render** للـ component (تحضير الطلب في المطبخ)
3. **عمل commit** في الـ DOM (وضع الطلب على الطاولة)

<IllustrationBlock sequential>
  <Illustration caption="الإطلاق" alt="React في دور نادل في مطعم، يأخذ الطلبات من المستخدمين ويوصلها إلى مطبخ الـ components." src="/images/docs/illustrations/i_render-and-commit1.png" />
  <Illustration caption="الـ render" alt="طاهي البطاقات (Card) يعطي React component Card جديدًا." src="/images/docs/illustrations/i_render-and-commit2.png" />
  <Illustration caption="الـ commit" alt="React يوصل البطاقة إلى المستخدم على طاولته." src="/images/docs/illustrations/i_render-and-commit3.png" />
</IllustrationBlock>

## الخطوة 1: إطلاق الـ render {/*step-1-trigger-a-render*/}

هناك سببان لعمل render للـ component:

1. أن يكون هذا هو **الـ render الأول** للـ component.
2. أن تكون **حالة (state)** الـ component (أو أحد أسلافه) **قد حُدِّثت.**

### الـ render الأول {/*initial-render*/}

عندما يبدأ تطبيقك، تحتاج إلى إطلاق الـ render الأول. تخفي الـ sandboxes وأطر العمل (framework) هذه الشيفرة أحيانًا، لكن ذلك يتم باستدعاء [`createRoot`](/reference/react-dom/client/createRoot) مع عقدة DOM المستهدفة (DOM node)، ثم استدعاء `render` الخاصة بها مع الـ component:

<Sandpack>

```js src/index.js active
import Image from './Image.js';
import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root'))
root.render(<Image />);
```

```js src/Image.js
export default function Image() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/ZF6s192.jpg"
      alt="'Floralis Genérica' by Eduardo Catalano: a gigantic metallic flower sculpture with reflective petals"
    />
  );
}
```

</Sandpack>

جرّب تحويل استدعاء `root.render()` إلى تعليق، وسترى الـ component يختفي!

### الـ re-render عند تحديث الحالة {/*re-renders-when-state-updates*/}

بعد الـ render الأول للـ component، يمكنك إطلاق عمليات render أخرى بتحديث حالته (state) باستخدام [دالة الضبط `set`.](/reference/react/useState#setstate) تحديث حالة الـ component يضيف render تلقائيًا إلى قائمة الانتظار (queue). (يمكنك أن تتخيل ذلك كزبون في مطعم يطلب الشاي والحلوى وأشياء أخرى كثيرة بعد طلبه الأول، بحسب حالة عطشه أو جوعه.)

<IllustrationBlock sequential>
  <Illustration caption="تحديث الحالة..." alt="React في دور نادل في مطعم، يقدّم واجهة بطاقة (Card) إلى المستخدم، الممثَّل بزبون رأسه مؤشر فأرة. يوضح الزبون أنه يريد بطاقة وردية، لا سوداء!" src="/images/docs/illustrations/i_rerender1.png" />
  <Illustration caption="...يطلق..." alt="يعود React إلى مطبخ الـ components ويخبر طاهي البطاقات أنه يحتاج إلى بطاقة وردية." src="/images/docs/illustrations/i_rerender2.png" />
  <Illustration caption="...الـ render!" alt="طاهي البطاقات يعطي React البطاقة الوردية." src="/images/docs/illustrations/i_rerender3.png" />
</IllustrationBlock>

## الخطوة 2: يعمل React render للـ components {/*step-2-react-renders-your-components*/}

بعد أن تطلق render، يستدعي React الـ components ليعرف ما الذي سيعرضه على الشاشة. **"الـ render" هو استدعاء React للـ components.**

* **في الـ render الأول،** يستدعي React الـ root component.
* **في الـ renders اللاحقة،** يستدعي React الـ function component الذي أطلق تحديثُ حالته (state) الـ render.

هذه العملية تعاودية (recursive): إذا أرجع الـ component المحدَّث component آخر، فسيعمل React render لـ _ذلك_ الـ component بعده، وإذا أرجع ذلك الـ component شيئًا أيضًا، فسيعمل render لـ _ذلك_ الـ component بعده، وهكذا. وتستمر العملية حتى لا تبقى components متداخلة (nested) أخرى ويعرف React بالضبط ما ينبغي عرضه على الشاشة.

في المثال التالي، سيستدعي React `Gallery()` و`Image()` عدة مرات:

<Sandpack>

```js src/Gallery.js active
export default function Gallery() {
  return (
    <section>
      <h1>Inspiring Sculptures</h1>
      <Image />
      <Image />
      <Image />
    </section>
  );
}

function Image() {
  return (
    <img
      src="https://react.dev/images/docs/scientists/ZF6s192.jpg"
      alt="'Floralis Genérica' by Eduardo Catalano: a gigantic metallic flower sculpture with reflective petals"
    />
  );
}
```

```js src/index.js
import Gallery from './Gallery.js';
import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root'))
root.render(<Gallery />);
```

```css
img { margin: 0 10px 10px 0; }
```

</Sandpack>

* **أثناء الـ render الأول،** [ينشئ React عقد DOM (DOM node)](https://developer.mozilla.org/docs/Web/API/Document/createElement) لوسوم `<section>` و`<h1>` وثلاثة وسوم `<img>`.
* **أثناء الـ re-render،** سيحسب React أي من خصائصها (property) تغيّر منذ الـ render السابق، إن تغيّر شيء منها. ولن يفعل شيئًا بهذه المعلومات حتى الخطوة التالية، وهي مرحلة الـ commit.

<Pitfall>

يجب أن يكون الـ render دائمًا [حسابًا نقيًا (pure)](/learn/keeping-components-pure):

* **المدخلات نفسها، المخرجات نفسها.** عند تلقّي المدخلات نفسها، ينبغي أن يُرجع الـ component دائمًا شيفرة JSX نفسها. (عندما يطلب شخص سلطة بالطماطم، لا ينبغي أن تصله سلطة بالبصل!)
* **يهتم بشأنه فقط.** لا ينبغي أن يغيّر أي كائنات (object) أو متغيرات (variable) كانت موجودة قبل الـ render. (لا ينبغي أن يغيّر طلبٌ ما طلبَ أي شخص آخر.)

وإلا فقد تواجه أخطاء محيّرة وسلوكًا غير متوقع مع ازدياد تعقيد قاعدة شيفرتك. عند التطوير في الـ Strict Mode، يستدعي React دالة (function) كل component مرتين، مما قد يساعد على كشف الأخطاء التي تسببها الدوال غير النقية (impure).

</Pitfall>

<DeepDive>

#### تحسين الأداء {/*optimizing-performance*/}

السلوك الافتراضي المتمثل في عمل render لكل الـ components المتداخلة (nested) داخل الـ component المحدَّث ليس الأمثل للأداء إذا كان الـ component المحدَّث في موضع عالٍ جدًا من الشجرة (tree). وإذا واجهت مشكلة في الأداء، فهناك عدة طرق اختيارية لحلها، موضحة في قسم [الأداء](https://reactjs.org/docs/optimizing-performance.html). **لا تحسّن الأداء قبل الأوان!**

</DeepDive>

## الخطوة 3: يعمل React commit للتغييرات في الـ DOM {/*step-3-react-commits-changes-to-the-dom*/}

بعد عمل render للـ components (أي استدعائها)، يعدّل React الـ DOM.

* **في الـ render الأول،** يستخدم React الـ DOM API [`appendChild()`](https://developer.mozilla.org/docs/Web/API/Node/appendChild) لوضع كل عقد DOM (DOM node) التي أنشأها على الشاشة.
* **عند الـ re-render،** يطبّق React الحد الأدنى من العمليات اللازمة (التي حسبها أثناء الـ render!) ليجعل الـ DOM مطابقًا لأحدث ناتج للـ render.

**لا يغيّر React عقد DOM إلا إذا كان هناك فرق بين عمليتي render.** على سبيل المثال، إليك component يعمل re-render كل ثانية بـ props مختلفة يمرّرها الـ component الأب (parent). لاحظ أنه يمكنك إضافة نص إلى `<input>`، فتتحدث قيمته `value`، لكن النص لا يختفي عند عمل re-render للـ component:

<Sandpack>

```js src/Clock.js active
export default function Clock({ time }) {
  return (
    <>
      <h1>{time}</h1>
      <input />
    </>
  );
}
```

```js src/App.js hidden
import { useState, useEffect } from 'react';
import Clock from './Clock.js';

function useTime() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function App() {
  const time = useTime();
  return (
    <Clock time={time.toLocaleTimeString()} />
  );
}
```

</Sandpack>

ينجح ذلك لأن React في هذه الخطوة الأخيرة لا يحدّث إلا محتوى `<h1>` بقيمة `time` الجديدة. فهو يرى أن `<input>` يظهر في JSX في المكان نفسه كالمرة السابقة، لذلك لا يمس `<input>` ولا قيمته `value`!
## خاتمة: رسم المتصفح {/*epilogue-browser-paint*/}

بعد انتهاء الـ render وتحديث React للـ DOM، يعيد المتصفح رسم الشاشة. ومع أن هذه العملية تُعرف باسم "browser rendering"، فسنسميها "الرسم" (painting) في كل صفحات التوثيق لتجنب الالتباس.

<Illustration alt="متصفح يرسم لوحة 'طبيعة صامتة مع عنصر (element) بطاقة'." src="/images/docs/illustrations/i_browser-paint.png" />

<Recap>

* يحدث أي تحديث للشاشة في تطبيق React في ثلاث خطوات:
  1. الإطلاق
  2. الـ render
  3. الـ commit
* يمكنك استخدام الـ Strict Mode للعثور على الأخطاء في الـ components
* لا يمس React الـ DOM إذا كان ناتج الـ render مطابقًا للمرة السابقة

</Recap>

