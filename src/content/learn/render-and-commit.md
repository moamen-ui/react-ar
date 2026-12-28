---
title: التصيير والالتزام (commit)
---

<Intro>

قبل أن تظهر مكوّناتك (components) على الشاشة، يجب أن يصيّرها React. سيساعدك فهم خطوات هذه العملية على التفكير في كيفية تنفيذ شيفرتك وعلى تفسير سلوكها.

</Intro>

<YouWillLearn>

* ماذا يعني التصيير (rendering) في React
* متى يصيّر React مكوّنًا ولماذا
* الخطوات التي يتضمنها عرض مكوّن على الشاشة
* لماذا لا ينتج عن التصيير دائمًا تحديث لـ DOM

</YouWillLearn>

تخيّل أن مكوّناتك طهاة في المطبخ يُعدّون أطباقًا لذيذة من المكونات الغذائية. في هذا السيناريو، React هو النادل الذي ينقل طلبات الزبائن ويحضر لهم ما طلبوه. وتمر عملية طلب واجهة المستخدم وتقديمها بثلاث خطوات:

1. **إطلاق** التصيير (توصيل طلب الزبون إلى المطبخ)
2. **تصيير** المكوّن (تحضير الطلب في المطبخ)
3. **الالتزام (commit)** في DOM (وضع الطلب على الطاولة)

<IllustrationBlock sequential>
  <Illustration caption="الإطلاق" alt="React في دور نادل في مطعم، يأخذ الطلبات من المستخدمين ويوصلها إلى مطبخ المكوّنات." src="/images/docs/illustrations/i_render-and-commit1.png" />
  <Illustration caption="التصيير" alt="طاهي البطاقات (Card) يعطي React مكوّن Card جديدًا." src="/images/docs/illustrations/i_render-and-commit2.png" />
  <Illustration caption="الالتزام" alt="React يوصل البطاقة (Card) إلى المستخدم على طاولته." src="/images/docs/illustrations/i_render-and-commit3.png" />
</IllustrationBlock>

## الخطوة 1: إطلاق التصيير {/*step-1-trigger-a-render*/}

هناك سببان لتصيير المكوّن:

1. أن يكون هذا هو **التصيير الأول** للمكوّن.
2. أن تكون **حالة (state)** المكوّن (أو أحد أسلافه) **قد حُدِّثت.**

### التصيير الأول {/*initial-render*/}

عندما يبدأ تطبيقك، تحتاج إلى إطلاق التصيير الأول. تخفي أطر العمل وبيئات التجربة (sandboxes) هذه الشيفرة أحيانًا، لكن ذلك يتم باستدعاء [`createRoot`](/reference/react-dom/client/createRoot) مع عقدة DOM المستهدفة، ثم استدعاء تابعها `render` مع مكوّنك:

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

جرّب تحويل استدعاء `root.render()` إلى تعليق، وسترى المكوّن يختفي!

### إعادة التصيير عند تحديث الحالة {/*re-renders-when-state-updates*/}

بعد التصيير الأول للمكوّن، يمكنك إطلاق عمليات تصيير أخرى بتحديث حالته باستخدام [دالة الضبط `set`.](/reference/react/useState#setstate) تحديث حالة المكوّن يضيف تلقائيًا عملية تصيير إلى قائمة الانتظار. (يمكنك أن تتخيل ذلك كزبون في مطعم يطلب الشاي والحلوى وأشياء أخرى كثيرة بعد طلبه الأول، بحسب حالة عطشه أو جوعه.)

<IllustrationBlock sequential>
  <Illustration caption="تحديث الحالة..." alt="React في دور نادل في مطعم، يقدّم واجهة بطاقة (Card) إلى المستخدم، الممثَّل بزبون رأسه مؤشر فأرة. يوضح الزبون أنه يريد بطاقة وردية، لا سوداء!" src="/images/docs/illustrations/i_rerender1.png" />
  <Illustration caption="...يطلق..." alt="يعود React إلى مطبخ المكوّنات ويخبر طاهي البطاقات أنه يحتاج إلى بطاقة وردية." src="/images/docs/illustrations/i_rerender2.png" />
  <Illustration caption="...التصيير!" alt="طاهي البطاقات يعطي React البطاقة الوردية." src="/images/docs/illustrations/i_rerender3.png" />
</IllustrationBlock>

## الخطوة 2: React يصيّر مكوّناتك {/*step-2-react-renders-your-components*/}

بعد أن تطلق عملية تصيير، يستدعي React مكوّناتك ليعرف ما الذي سيعرضه على الشاشة. **"التصيير" هو استدعاء React لمكوّناتك.**

* **في التصيير الأول،** يستدعي React المكوّن الجذر.
* **في عمليات التصيير اللاحقة،** يستدعي React المكوّن الدالي الذي أطلق تحديثُ حالته عمليةَ التصيير.

هذه العملية تعاودية (recursive): إذا أرجع المكوّن المحدَّث مكوّنًا آخر، فسيصيّر React _ذلك_ المكوّن بعده، وإذا أرجع ذلك المكوّن شيئًا أيضًا، فسيصيّر _ذلك_ المكوّن بعده، وهكذا. وتستمر العملية حتى لا تبقى مكوّنات متداخلة أخرى ويعرف React بالضبط ما ينبغي عرضه على الشاشة.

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

* **أثناء التصيير الأول،** [ينشئ React عقد DOM](https://developer.mozilla.org/docs/Web/API/Document/createElement) لوسوم `<section>` و`<h1>` وثلاثة وسوم `<img>`.
* **أثناء إعادة التصيير،** سيحسب React أي خصائصها تغيّر منذ التصيير السابق، إن تغيّر شيء منها. ولن يفعل شيئًا بهذه المعلومات حتى الخطوة التالية، وهي مرحلة الالتزام.

<Pitfall>

يجب أن يكون التصيير دائمًا [حسابًا نقيًا](/learn/keeping-components-pure):

* **المدخلات نفسها، المخرجات نفسها.** عند تلقّي المدخلات نفسها، ينبغي أن يُرجع المكوّن دائمًا شيفرة JSX نفسها. (عندما يطلب شخص سلطة بالطماطم، لا ينبغي أن تصله سلطة بالبصل!)
* **يهتم بشأنه فقط.** لا ينبغي أن يغيّر أي كائنات أو متغيرات كانت موجودة قبل التصيير. (لا ينبغي أن يغيّر طلبٌ ما طلبَ أي شخص آخر.)

وإلا فقد تواجه أخطاء محيّرة وسلوكًا غير متوقع مع ازدياد تعقيد قاعدة شيفرتك. عند التطوير في "الوضع الصارم" (Strict Mode)، يستدعي React دالة كل مكوّن مرتين، مما قد يساعد على كشف الأخطاء التي تسببها الدوال غير النقية.

</Pitfall>

<DeepDive>

#### تحسين الأداء {/*optimizing-performance*/}

السلوك الافتراضي المتمثل في تصيير كل المكوّنات المتداخلة داخل المكوّن المحدَّث ليس الأمثل للأداء إذا كان المكوّن المحدَّث في موضع عالٍ جدًا من الشجرة. وإذا واجهت مشكلة في الأداء، فهناك عدة طرق اختيارية لحلها، موضحة في قسم [الأداء](https://reactjs.org/docs/optimizing-performance.html). **لا تحسّن الأداء قبل الأوان!**

</DeepDive>

## الخطوة 3: React يلتزم بالتغييرات في DOM {/*step-3-react-commits-changes-to-the-dom*/}

بعد تصيير مكوّناتك (أي استدعائها)، يعدّل React شجرة DOM.

* **في التصيير الأول،** يستخدم React واجهة DOM البرمجية [`appendChild()`](https://developer.mozilla.org/docs/Web/API/Node/appendChild) لوضع كل عقد DOM التي أنشأها على الشاشة.
* **في إعادة التصيير،** يطبّق React الحد الأدنى من العمليات اللازمة (التي حسبها أثناء التصيير!) ليجعل DOM مطابقًا لأحدث ناتج للتصيير.

**لا يغيّر React عقد DOM إلا إذا كان هناك فرق بين عمليتي تصيير.** على سبيل المثال، إليك مكوّنًا يُعاد تصييره كل ثانية بخصائص (props) مختلفة يمرّرها أبوه. لاحظ أنه يمكنك إضافة نص إلى `<input>`، فتتحدث قيمته `value`، لكن النص لا يختفي عند إعادة تصيير المكوّن:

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

بعد انتهاء التصيير وتحديث React لـ DOM، يعيد المتصفح رسم الشاشة. ومع أن هذه العملية تُعرف باسم "تصيير المتصفح" (browser rendering)، فسنسميها "الرسم" (painting) في كل صفحات التوثيق لتجنب الالتباس.

<Illustration alt="متصفح يرسم لوحة 'طبيعة صامتة مع عنصر بطاقة'." src="/images/docs/illustrations/i_browser-paint.png" />

<Recap>

* يحدث أي تحديث للشاشة في تطبيق React في ثلاث خطوات:
  1. الإطلاق
  2. التصيير
  3. الالتزام
* يمكنك استخدام الوضع الصارم للعثور على الأخطاء في مكوّناتك
* لا يمس React شجرة DOM إذا كان ناتج التصيير مطابقًا للمرة السابقة

</Recap>

