---
title: الاستجابة للأحداث
---

<Intro>

يتيح لك React إضافة *معالجات أحداث* (event handlers) إلى JSX. معالجات الأحداث هي دوالك الخاصة التي تُشغَّل استجابةً لتفاعلات مثل النقر، والمرور بالمؤشر، والتركيز على حقول النماذج، وغيرها.

</Intro>

<YouWillLearn>

* الطرق المختلفة لكتابة معالج حدث
* كيف تمرر منطق معالجة الحدث من مكوّن أب
* كيف تنتشر الأحداث وكيف توقفها

</YouWillLearn>

## إضافة معالجات الأحداث {/*adding-event-handlers*/}

لإضافة معالج حدث، ستعرّف أولًا دالة ثم [تمررها كخاصية (prop)](/learn/passing-props-to-a-component) إلى وسم JSX المناسب. فمثلًا، هذا زر لا يفعل شيئًا بعد:

<Sandpack>

```js
export default function Button() {
  return (
    <button>
      I don't do anything
    </button>
  );
}
```

</Sandpack>

يمكنك جعله يعرض رسالة عندما ينقر المستخدم عليه باتباع هذه الخطوات الثلاث:

1. صرّح بدالة اسمها `handleClick` *داخل* المكوّن `Button`.
2. نفّذ المنطق داخل تلك الدالة (استخدم `alert` لعرض الرسالة).
3. أضف `onClick={handleClick}` إلى JSX الخاص بـ `<button>`.

<Sandpack>

```js
export default function Button() {
  function handleClick() {
    alert('You clicked me!');
  }

  return (
    <button onClick={handleClick}>
      Click me
    </button>
  );
}
```

```css
button { margin-right: 10px; }
```

</Sandpack>

لقد عرّفت الدالة `handleClick` ثم [مررتها كخاصية](/learn/passing-props-to-a-component) إلى `<button>`. والدالة `handleClick` هي **معالج حدث.** ودوال معالجات الأحداث:

* تُعرَّف عادةً *داخل* مكوّناتك.
* تبدأ أسماؤها بـ `handle` يليها اسم الحدث.

من المتعارف عليه تسمية معالجات الأحداث بـ `handle` متبوعةً باسم الحدث. وستراها كثيرًا هكذا: `onClick={handleClick}` و`onMouseEnter={handleMouseEnter}` وهكذا.

وبدلًا من ذلك، يمكنك تعريف معالج الحدث مباشرةً داخل JSX (inline):

```jsx
<button onClick={function handleClick() {
  alert('You clicked me!');
}}>
```

أو بشكل أكثر اختصارًا باستخدام دالة سهمية (arrow function):

```jsx
<button onClick={() => {
  alert('You clicked me!');
}}>
```

كل هذه الأساليب متكافئة. المعالجات المعرَّفة مباشرةً داخل JSX مريحة للدوال القصيرة.

<Pitfall>

يجب تمرير الدوال المعطاة لمعالجات الأحداث، لا استدعاؤها. فمثلًا:

| تمرير دالة (صحيح)     | استدعاء دالة (خطأ)     |
| -------------------------------- | ---------------------------------- |
| `<button onClick={handleClick}>` | `<button onClick={handleClick()}>` |

الفرق دقيق. في المثال الأول، تُمرَّر الدالة `handleClick` كمعالج لحدث `onClick`. وهذا يخبر React أن يتذكرها وألا يستدعي دالتك إلا عندما ينقر المستخدم على الزر.

أما في المثال الثاني، فإن `()` في نهاية `handleClick()` تشغّل الدالة *فورًا* أثناء [التصيير](/learn/render-and-commit) دون أي نقرة. والسبب أن JavaScript داخل [`{` و`}` في JSX](/learn/javascript-in-jsx-with-curly-braces) تُنفَّذ على الفور.

وعندما تكتب الشيفرة مباشرةً داخل JSX، يظهر المأزق نفسه بشكل مختلف:

| تمرير دالة (صحيح)            | استدعاء دالة (خطأ)    |
| --------------------------------------- | --------------------------------- |
| `<button onClick={() => alert('...')}>` | `<button onClick={alert('...')}>` |


تمرير شيفرة مباشرةً بهذا الشكل لن يعمل عند النقر، بل سيعمل في كل مرة يُصيَّر فيها المكوّن:

```jsx
// This alert fires when the component renders, not when clicked!
<button onClick={alert('You clicked me!')}>
```

إذا أردت تعريف معالج الحدث مباشرةً داخل JSX، فغلّفه بدالة مجهولة (anonymous function) هكذا:

```jsx
<button onClick={() => alert('You clicked me!')}>
```

فبدلًا من تنفيذ الشيفرة الداخلية مع كل تصيير، يُنشئ هذا دالة تُستدعى لاحقًا.

وفي الحالتين، ما تريد تمريره هو دالة:

* `<button onClick={handleClick}>` تمرر الدالة `handleClick`.
* `<button onClick={() => alert('...')}>` تمرر الدالة `() => alert('...')`.

[اقرأ المزيد عن الدوال السهمية.](https://javascript.info/arrow-functions-basics)

</Pitfall>

### قراءة الخصائص في معالجات الأحداث {/*reading-props-in-event-handlers*/}

لأن معالجات الأحداث يُصرَّح بها داخل المكوّن، فإنها تستطيع الوصول إلى خصائصه. هذا زر يعرض عند النقر عليه تنبيهًا بالخاصية `message` الخاصة به:

<Sandpack>

```js
function AlertButton({ message, children }) {
  return (
    <button onClick={() => alert(message)}>
      {children}
    </button>
  );
}

export default function Toolbar() {
  return (
    <div>
      <AlertButton message="Playing!">
        Play Movie
      </AlertButton>
      <AlertButton message="Uploading!">
        Upload Image
      </AlertButton>
    </div>
  );
}
```

```css
button { margin-right: 10px; }
```

</Sandpack>

يتيح هذا لهذين الزرين عرض رسالتين مختلفتين. جرّب تغيير الرسائل الممررة إليهما.

### تمرير معالجات الأحداث كخصائص {/*passing-event-handlers-as-props*/}

غالبًا ستريد أن يحدد المكوّن الأب معالج الحدث الخاص بابنه. فكّر في الأزرار: بحسب المكان الذي تستخدم فيه المكوّن `Button`، قد ترغب في تنفيذ دالة مختلفة، ربما تشغّل إحداها فيلمًا وترفع أخرى صورة.

ولتحقيق ذلك، مرر خاصية يستقبلها المكوّن من أبيه لتكون معالج الحدث، هكذا:

<Sandpack>

```js
function Button({ onClick, children }) {
  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}

function PlayButton({ movieName }) {
  function handlePlayClick() {
    alert(`Playing ${movieName}!`);
  }

  return (
    <Button onClick={handlePlayClick}>
      Play "{movieName}"
    </Button>
  );
}

function UploadButton() {
  return (
    <Button onClick={() => alert('Uploading!')}>
      Upload Image
    </Button>
  );
}

export default function Toolbar() {
  return (
    <div>
      <PlayButton movieName="Kiki's Delivery Service" />
      <UploadButton />
    </div>
  );
}
```

```css
button { margin-right: 10px; }
```

</Sandpack>

هنا، يصيّر المكوّن `Toolbar` المكوّنين `PlayButton` و`UploadButton`:

- يمرر `PlayButton` الدالة `handlePlayClick` كخاصية `onClick` إلى `Button` بداخله.
- يمرر `UploadButton` الدالة `() => alert('Uploading!')` كخاصية `onClick` إلى `Button` بداخله.

وأخيرًا، يقبل المكوّن `Button` خاصية اسمها `onClick`. ويمرر تلك الخاصية مباشرةً إلى `<button>` المدمج في المتصفح عبر `onClick={onClick}`. وهذا يخبر React أن يستدعي الدالة الممررة عند النقر.

إذا كنت تستخدم [نظام تصميم](https://uxdesign.cc/everything-you-need-to-know-about-design-systems-54b109851969)، فمن الشائع أن تحتوي مكوّنات مثل الأزرار على التنسيق دون أن تحدد السلوك. وبدلًا من ذلك، تمرر مكوّنات مثل `PlayButton` و`UploadButton` معالجات الأحداث إلى الأسفل.

### تسمية خصائص معالجات الأحداث {/*naming-event-handler-props*/}

المكوّنات المدمجة مثل `<button>` و`<div>` تدعم فقط [أسماء أحداث المتصفح](/reference/react-dom/components/common#common-props) مثل `onClick`. أما عندما تبني مكوّناتك الخاصة، فيمكنك تسمية خصائص معالجات الأحداث فيها بأي اسم تريده.

من المتعارف عليه أن تبدأ خصائص معالجات الأحداث بـ `on` يليها حرف كبير.

فمثلًا، كان يمكن تسمية الخاصية `onClick` في المكوّن `Button` باسم `onSmash`:

<Sandpack>

```js
function Button({ onSmash, children }) {
  return (
    <button onClick={onSmash}>
      {children}
    </button>
  );
}

export default function App() {
  return (
    <div>
      <Button onSmash={() => alert('Playing!')}>
        Play Movie
      </Button>
      <Button onSmash={() => alert('Uploading!')}>
        Upload Image
      </Button>
    </div>
  );
}
```

```css
button { margin-right: 10px; }
```

</Sandpack>

في هذا المثال، يوضح `<button onClick={onSmash}>` أن `<button>` في المتصفح (بحروف صغيرة) ما زال يحتاج إلى خاصية اسمها `onClick`، أما اسم الخاصية التي يستقبلها مكوّنك المخصص `Button` فهو متروك لك!

وعندما يدعم مكوّنك تفاعلات متعددة، يمكنك تسمية خصائص معالجات الأحداث بحسب مفاهيم خاصة بتطبيقك. فمثلًا، يستقبل المكوّن `Toolbar` هذا معالجي الحدث `onPlayMovie` و`onUploadImage`:

<Sandpack>

```js
export default function App() {
  return (
    <Toolbar
      onPlayMovie={() => alert('Playing!')}
      onUploadImage={() => alert('Uploading!')}
    />
  );
}

function Toolbar({ onPlayMovie, onUploadImage }) {
  return (
    <div>
      <Button onClick={onPlayMovie}>
        Play Movie
      </Button>
      <Button onClick={onUploadImage}>
        Upload Image
      </Button>
    </div>
  );
}

function Button({ onClick, children }) {
  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
}
```

```css
button { margin-right: 10px; }
```

</Sandpack>

لاحظ أن المكوّن `App` لا يحتاج إلى معرفة *ماذا* سيفعل `Toolbar` بـ `onPlayMovie` أو `onUploadImage`. فهذا من تفاصيل تنفيذ `Toolbar`. هنا يمررهما `Toolbar` إلى الأسفل كمعالجات `onClick` إلى أزراره `Button`، لكنه قد يشغّلهما لاحقًا أيضًا عند استخدام اختصار لوحة مفاتيح. وتسمية الخصائص بحسب تفاعلات خاصة بالتطبيق مثل `onPlayMovie` تمنحك المرونة لتغيير طريقة استخدامها لاحقًا.

<Note>

احرص على استخدام وسوم HTML المناسبة لمعالجات أحداثك. فمثلًا، للتعامل مع النقرات استخدم [`<button onClick={handleClick}>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button) بدلًا من `<div onClick={handleClick}>`. فاستخدام `<button>` حقيقي في المتصفح يفعّل سلوكيات المتصفح المدمجة مثل التنقل بلوحة المفاتيح. وإذا لم يعجبك التنسيق الافتراضي للزر في المتصفح وأردت أن يبدو أشبه برابط أو بعنصر واجهة آخر، فيمكنك تحقيق ذلك بـ CSS. [اعرف المزيد عن كتابة ترميز يسهل الوصول إليه.](https://developer.mozilla.org/en-US/docs/Learn/Accessibility/HTML)

</Note>

## انتشار الأحداث {/*event-propagation*/}

تلتقط معالجات الأحداث أيضًا الأحداث الصادرة من أي أبناء قد يحتوي عليهم مكوّنك. نقول إن الحدث «يتصاعد» (bubbles) أو «ينتشر» (propagates) إلى أعلى الشجرة: يبدأ من حيث وقع الحدث، ثم يصعد في الشجرة.

يحتوي هذا `<div>` على زرين. وللـ `<div>` *ولكل* زر معالج `onClick` خاص به. أي المعالجات تتوقع أن تعمل عندما تنقر على زر؟

<Sandpack>

```js
export default function Toolbar() {
  return (
    <div className="Toolbar" onClick={() => {
      alert('You clicked on the toolbar!');
    }}>
      <button onClick={() => alert('Playing!')}>
        Play Movie
      </button>
      <button onClick={() => alert('Uploading!')}>
        Upload Image
      </button>
    </div>
  );
}
```

```css
.Toolbar {
  background: #aaa;
  padding: 5px;
}
button { margin: 5px; }
```

</Sandpack>

إذا نقرت على أي من الزرين، فسيعمل `onClick` الخاص به أولًا، يليه `onClick` الخاص بالـ `<div>` الأب. وبذلك ستظهر رسالتان. أما إذا نقرت على شريط الأدوات نفسه، فسيعمل فقط `onClick` الخاص بالـ `<div>` الأب.

<Pitfall>

تنتشر جميع الأحداث في React ما عدا `onScroll`، الذي يعمل فقط على وسم JSX الذي تضعه عليه.

</Pitfall>

### إيقاف الانتشار {/*stopping-propagation*/}

تستقبل معالجات الأحداث **كائن حدث** (event object) كوسيطها الوحيد. ومن المتعارف عليه أن يسمى `e`، اختصارًا لكلمة "event". يمكنك استخدام هذا الكائن لقراءة معلومات عن الحدث.

ويتيح لك كائن الحدث هذا أيضًا إيقاف الانتشار. فإذا أردت منع حدث من الوصول إلى المكوّنات الأب، فعليك استدعاء `e.stopPropagation()` كما يفعل هذا المكوّن `Button`:

<Sandpack>

```js
function Button({ onClick, children }) {
  return (
    <button onClick={e => {
      e.stopPropagation();
      onClick();
    }}>
      {children}
    </button>
  );
}

export default function Toolbar() {
  return (
    <div className="Toolbar" onClick={() => {
      alert('You clicked on the toolbar!');
    }}>
      <Button onClick={() => alert('Playing!')}>
        Play Movie
      </Button>
      <Button onClick={() => alert('Uploading!')}>
        Upload Image
      </Button>
    </div>
  );
}
```

```css
.Toolbar {
  background: #aaa;
  padding: 5px;
}
button { margin: 5px; }
```

</Sandpack>

عندما تنقر على زر:

1. يستدعي React معالج `onClick` الممرر إلى `<button>`.
2. يفعل هذا المعالج، المعرَّف في `Button`، ما يلي:
   * يستدعي `e.stopPropagation()`، فيمنع الحدث من التصاعد أكثر.
   * يستدعي الدالة `onClick`، وهي خاصية ممررة من المكوّن `Toolbar`.
3. تعرض تلك الدالة، المعرَّفة في المكوّن `Toolbar`، تنبيه الزر نفسه.
4. وبما أن الانتشار أُوقف، فإن معالج `onClick` الخاص بالـ `<div>` الأب *لا* يعمل.

ونتيجةً لـ `e.stopPropagation()`، فإن النقر على الأزرار يعرض الآن تنبيهًا واحدًا فقط (من `<button>`) بدلًا من اثنين (من `<button>` ومن `<div>` شريط الأدوات الأب). والنقر على زر ليس هو نفسه النقر على شريط الأدوات المحيط به، لذا فإن إيقاف الانتشار منطقي في هذه الواجهة.

<DeepDive>

#### أحداث مرحلة الالتقاط {/*capture-phase-events*/}

في حالات نادرة، قد تحتاج إلى التقاط جميع الأحداث على العناصر الأبناء، *حتى لو أوقفت الانتشار*. فمثلًا، ربما تريد تسجيل كل نقرة في أدوات التحليلات، بغض النظر عن منطق الانتشار. يمكنك فعل ذلك بإضافة `Capture` إلى نهاية اسم الحدث:

```js
<div onClickCapture={() => { /* this runs first */ }}>
  <button onClick={e => e.stopPropagation()} />
  <button onClick={e => e.stopPropagation()} />
</div>
```

ينتشر كل حدث على ثلاث مراحل:

1. ينتقل إلى الأسفل، مستدعيًا جميع معالجات `onClickCapture`.
2. يشغّل معالج `onClick` الخاص بالعنصر الذي نُقر عليه.
3. ينتقل إلى الأعلى، مستدعيًا جميع معالجات `onClick`.

أحداث الالتقاط مفيدة لشيفرة مثل أدوات التوجيه (routers) أو التحليلات، لكنك على الأرجح لن تستخدمها في شيفرة تطبيقك.

</DeepDive>

### تمرير المعالجات بديلًا للانتشار {/*passing-handlers-as-alternative-to-propagation*/}

لاحظ كيف يشغّل معالج النقر هذا سطرًا من الشيفرة _ثم_ يستدعي الخاصية `onClick` الممررة من الأب:

```js {4,5}
function Button({ onClick, children }) {
  return (
    <button onClick={e => {
      e.stopPropagation();
      onClick();
    }}>
      {children}
    </button>
  );
}
```

يمكنك أيضًا إضافة المزيد من الشيفرة إلى هذا المعالج قبل استدعاء معالج الحدث `onClick` الخاص بالأب. يوفر هذا النمط *بديلًا* عن الانتشار. فهو يتيح للمكوّن الابن معالجة الحدث، ويتيح في الوقت نفسه للمكوّن الأب تحديد سلوك إضافي. وعلى عكس الانتشار، فهو ليس تلقائيًا. لكن ميزة هذا النمط أنك تستطيع أن تتتبع بوضوح السلسلة الكاملة من الشيفرة التي تُنفَّذ نتيجةً لحدث ما.

إذا كنت تعتمد على الانتشار وكان من الصعب تتبع المعالجات التي تعمل ولماذا، فجرّب هذا الأسلوب بدلًا منه.

### منع السلوك الافتراضي {/*preventing-default-behavior*/}

لبعض أحداث المتصفح سلوك افتراضي مرتبط بها. فمثلًا، حدث إرسال `<form>`، الذي يقع عند النقر على زر بداخله، يعيد تحميل الصفحة كاملةً افتراضيًا:

<Sandpack>

```js
export default function Signup() {
  return (
    <form onSubmit={() => alert('Submitting!')}>
      <input />
      <button>Send</button>
    </form>
  );
}
```

```css
button { margin-left: 5px; }
```

</Sandpack>

يمكنك استدعاء `e.preventDefault()` على كائن الحدث لمنع ذلك:

<Sandpack>

```js
export default function Signup() {
  return (
    <form onSubmit={e => {
      e.preventDefault();
      alert('Submitting!');
    }}>
      <input />
      <button>Send</button>
    </form>
  );
}
```

```css
button { margin-left: 5px; }
```

</Sandpack>

لا تخلط بين `e.stopPropagation()` و`e.preventDefault()`. كلاهما مفيد، لكن لا علاقة بينهما:

* [`e.stopPropagation()`](https://developer.mozilla.org/docs/Web/API/Event/stopPropagation) يمنع معالجات الأحداث المرتبطة بالوسوم الأعلى من العمل.
* [`e.preventDefault()` ](https://developer.mozilla.org/docs/Web/API/Event/preventDefault) يمنع سلوك المتصفح الافتراضي للأحداث القليلة التي لها سلوك كهذا.

## هل يمكن أن تكون لمعالجات الأحداث آثار جانبية؟ {/*can-event-handlers-have-side-effects*/}

بالتأكيد! معالجات الأحداث هي أفضل مكان للآثار الجانبية.

على عكس دوال التصيير، لا يلزم أن تكون معالجات الأحداث [نقية](/learn/keeping-components-pure)، لذا فهي مكان ممتاز *لتغيير* شيء ما، مثل تغيير قيمة حقل إدخال استجابةً للكتابة، أو تغيير قائمة استجابةً لضغطة زر. لكن لتغيير بعض المعلومات تحتاج أولًا إلى وسيلة لتخزينها. في React يتم ذلك باستخدام [الحالة، ذاكرة المكوّن.](/learn/state-a-components-memory) وستتعلم كل شيء عنها في الصفحة التالية.

<Recap>

* يمكنك معالجة الأحداث بتمرير دالة كخاصية إلى عنصر مثل `<button>`.
* يجب تمرير معالجات الأحداث، **لا استدعاؤها!** `onClick={handleClick}` وليس `onClick={handleClick()}`.
* يمكنك تعريف دالة معالج الحدث منفصلةً أو مباشرةً داخل JSX.
* تُعرَّف معالجات الأحداث داخل المكوّن، لذا يمكنها الوصول إلى الخصائص.
* يمكنك التصريح بمعالج حدث في مكوّن أب وتمريره كخاصية إلى ابن.
* يمكنك تعريف خصائص معالجات أحداث خاصة بك بأسماء تناسب تطبيقك.
* تنتشر الأحداث إلى الأعلى. استدعِ `e.stopPropagation()` على الوسيط الأول لمنع ذلك.
* قد يكون لبعض الأحداث سلوك افتراضي غير مرغوب في المتصفح. استدعِ `e.preventDefault()` لمنعه.
* استدعاء خاصية معالج الحدث صراحةً من معالج في الابن بديل جيد للانتشار.

</Recap>



<Challenges>

#### أصلح معالج حدث {/*fix-an-event-handler*/}

يفترض أن يبدّل النقر على هذا الزر خلفية الصفحة بين الأبيض والأسود. لكن لا يحدث شيء عند النقر عليه. أصلح المشكلة. (لا تقلق بشأن المنطق داخل `handleClick`، فهذا الجزء سليم.)

<Sandpack>

```js {expectedErrors: {'react-compiler': [5, 7]}}
export default function LightSwitch() {
  function handleClick() {
    let bodyStyle = document.body.style;
    if (bodyStyle.backgroundColor === 'black') {
      bodyStyle.backgroundColor = 'white';
    } else {
      bodyStyle.backgroundColor = 'black';
    }
  }

  return (
    <button onClick={handleClick()}>
      Toggle the lights
    </button>
  );
}
```

</Sandpack>

<Solution>

المشكلة أن `<button onClick={handleClick()}>` _تستدعي_ الدالة `handleClick` أثناء التصيير بدلًا من _تمريرها_. إزالة الاستدعاء `()` ليصبح `<button onClick={handleClick}>` يحل المشكلة:

<Sandpack>

```js
export default function LightSwitch() {
  function handleClick() {
    let bodyStyle = document.body.style;
    if (bodyStyle.backgroundColor === 'black') {
      bodyStyle.backgroundColor = 'white';
    } else {
      bodyStyle.backgroundColor = 'black';
    }
  }

  return (
    <button onClick={handleClick}>
      Toggle the lights
    </button>
  );
}
```

</Sandpack>

وبدلًا من ذلك، يمكنك تغليف الاستدعاء بدالة أخرى، مثل `<button onClick={() => handleClick()}>`:

<Sandpack>

```js
export default function LightSwitch() {
  function handleClick() {
    let bodyStyle = document.body.style;
    if (bodyStyle.backgroundColor === 'black') {
      bodyStyle.backgroundColor = 'white';
    } else {
      bodyStyle.backgroundColor = 'black';
    }
  }

  return (
    <button onClick={() => handleClick()}>
      Toggle the lights
    </button>
  );
}
```

</Sandpack>

</Solution>

#### اربط الأحداث {/*wire-up-the-events*/}

يصيّر المكوّن `ColorSwitch` هذا زرًا. ويفترض أن يغيّر لون الصفحة. اربطه بخاصية معالج الحدث `onChangeColor` التي يستقبلها من الأب بحيث يغيّر النقر على الزر اللون.

بعد أن تفعل ذلك، لاحظ أن النقر على الزر يزيد أيضًا عدّاد نقرات الصفحة. زميلك الذي كتب المكوّن الأب يصرّ على أن `onChangeColor` لا يزيد أي عدّاد. ما الذي قد يحدث غير ذلك؟ أصلحه بحيث يغيّر النقر على الزر اللون *فقط*، و*لا* يزيد العدّاد.

<Sandpack>

```js src/ColorSwitch.js active
export default function ColorSwitch({
  onChangeColor
}) {
  return (
    <button>
      Change color
    </button>
  );
}
```

```js src/App.js hidden
import { useState } from 'react';
import ColorSwitch from './ColorSwitch.js';

export default function App() {
  const [clicks, setClicks] = useState(0);

  function handleClickOutside() {
    setClicks(c => c + 1);
  }

  function getRandomLightColor() {
    let r = 150 + Math.round(100 * Math.random());
    let g = 150 + Math.round(100 * Math.random());
    let b = 150 + Math.round(100 * Math.random());
    return `rgb(${r}, ${g}, ${b})`;
  }

  function handleChangeColor() {
    let bodyStyle = document.body.style;
    bodyStyle.backgroundColor = getRandomLightColor();
  }

  return (
    <div style={{ width: '100%', height: '100%' }} onClick={handleClickOutside}>
      <ColorSwitch onChangeColor={handleChangeColor} />
      <br />
      <br />
      <h2>Clicks on the page: {clicks}</h2>
    </div>
  );
}
```

</Sandpack>

<Solution>

أولًا، عليك إضافة معالج الحدث، مثل `<button onClick={onChangeColor}>`.

لكن هذا يُظهر مشكلة العدّاد المتزايد. فإذا كان `onChangeColor` لا يفعل ذلك، كما يصرّ زميلك، فالمشكلة أن هذا الحدث ينتشر إلى الأعلى، وأن معالجًا في الأعلى هو الذي يفعل ذلك. ولحل هذه المشكلة عليك إيقاف الانتشار. لكن لا تنسَ أنه ما زال عليك استدعاء `onChangeColor`.

<Sandpack>

```js src/ColorSwitch.js active
export default function ColorSwitch({
  onChangeColor
}) {
  return (
    <button onClick={e => {
      e.stopPropagation();
      onChangeColor();
    }}>
      Change color
    </button>
  );
}
```

```js src/App.js hidden
import { useState } from 'react';
import ColorSwitch from './ColorSwitch.js';

export default function App() {
  const [clicks, setClicks] = useState(0);

  function handleClickOutside() {
    setClicks(c => c + 1);
  }

  function getRandomLightColor() {
    let r = 150 + Math.round(100 * Math.random());
    let g = 150 + Math.round(100 * Math.random());
    let b = 150 + Math.round(100 * Math.random());
    return `rgb(${r}, ${g}, ${b})`;
  }

  function handleChangeColor() {
    let bodyStyle = document.body.style;
    bodyStyle.backgroundColor = getRandomLightColor();
  }

  return (
    <div style={{ width: '100%', height: '100%' }} onClick={handleClickOutside}>
      <ColorSwitch onChangeColor={handleChangeColor} />
      <br />
      <br />
      <h2>Clicks on the page: {clicks}</h2>
    </div>
  );
}
```

</Sandpack>

</Solution>

</Challenges>