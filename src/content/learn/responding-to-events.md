---
title: الاستجابة للأحداث
---

<Intro>

يتيح لك React إضافة *معالجات أحداث* (event handler) إلى JSX. معالجات الأحداث هي دوالك (function) الخاصة التي تُشغَّل استجابةً لتفاعلات مثل النقر، والمرور بالمؤشر، والتركيز على حقول النماذج، وغيرها.

</Intro>

<YouWillLearn>

* الطرق المختلفة لكتابة معالج حدث
* كيف تمرر منطق معالجة الحدث من الـ component الأب (parent)
* كيف تنتشر الأحداث (event) وكيف توقفها

</YouWillLearn>

## إضافة معالجات الأحداث {/*adding-event-handlers*/}

لإضافة معالج حدث (event handler)، ستعرّف أولًا دالة (function) ثم [تمررها كـ prop](/learn/passing-props-to-a-component) إلى وسم JSX المناسب. فمثلًا، هذا زر لا يفعل شيئًا بعد:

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

1. صرّح بدالة اسمها `handleClick` *داخل* الـ component `Button`.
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

لقد عرّفت الدالة `handleClick` ثم [مررتها كـ prop](/learn/passing-props-to-a-component) إلى `<button>`. والدالة `handleClick` هي **معالج حدث.** ودوال معالجات الأحداث:

* تُعرَّف عادةً *داخل* الـ components.
* تبدأ أسماؤها بـ `handle` يليها اسم الحدث.

من المتعارف عليه تسمية معالجات الأحداث بـ `handle` متبوعةً باسم الحدث. وستراها كثيرًا هكذا: `onClick={handleClick}` و`onMouseEnter={handleMouseEnter}` وهكذا.

وبدلًا من ذلك، يمكنك تعريف معالج الحدث مضمّنًا (inline) داخل JSX:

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

كل هذه الأساليب متكافئة. المعالجات المضمّنة مريحة للدوال القصيرة.

<Pitfall>

يجب تمرير الدوال المعطاة لمعالجات الأحداث، لا استدعاؤها. فمثلًا:

| تمرير دالة (صحيح)     | استدعاء دالة (خطأ)     |
| -------------------------------- | ---------------------------------- |
| `<button onClick={handleClick}>` | `<button onClick={handleClick()}>` |

الفرق دقيق. في المثال الأول، تُمرَّر الدالة `handleClick` كمعالج لحدث `onClick`. وهذا يخبر React أن يتذكرها وألا يستدعي دالتك إلا عندما ينقر المستخدم على الزر.

أما في المثال الثاني، فإن `()` في نهاية `handleClick()` تشغّل الدالة *فورًا* أثناء [الـ render](/learn/render-and-commit) دون أي نقرة. والسبب أن JavaScript داخل [`{` و`}` في JSX](/learn/javascript-in-jsx-with-curly-braces) تُنفَّذ على الفور.

وعندما تكتب الشيفرة مضمّنةً داخل JSX، يظهر المأزق نفسه بشكل مختلف:

| تمرير دالة (صحيح)            | استدعاء دالة (خطأ)    |
| --------------------------------------- | --------------------------------- |
| `<button onClick={() => alert('...')}>` | `<button onClick={alert('...')}>` |


تمرير شيفرة مضمّنة بهذا الشكل لن يعمل عند النقر، بل سيعمل في كل مرة يعمل فيها React render للـ component:

```jsx
// This alert fires when the component renders, not when clicked!
<button onClick={alert('You clicked me!')}>
```

إذا أردت تعريف معالج الحدث مضمّنًا داخل JSX، فغلّفه بدالة مجهولة (anonymous function) هكذا:

```jsx
<button onClick={() => alert('You clicked me!')}>
```

فبدلًا من تنفيذ الشيفرة الداخلية مع كل render، يُنشئ هذا دالة تُستدعى لاحقًا.

وفي الحالتين، ما تريد تمريره هو دالة:

* `<button onClick={handleClick}>` تمرر الدالة `handleClick`.
* `<button onClick={() => alert('...')}>` تمرر الدالة `() => alert('...')`.

[اقرأ المزيد عن الدوال السهمية.](https://javascript.info/arrow-functions-basics)

</Pitfall>

### قراءة الـ props في معالجات الأحداث {/*reading-props-in-event-handlers*/}

لأن معالجات الأحداث (event handler) يُصرَّح بها داخل الـ component، فإنها تستطيع الوصول إلى الـ props الخاصة به. هذا زر يعرض عند النقر عليه تنبيهًا بالـ prop `message` الخاص به:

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

### تمرير معالجات الأحداث كـ props {/*passing-event-handlers-as-props*/}

غالبًا ستريد أن يحدد الـ component الأب (parent) معالج الحدث (event handler) الخاص بابنه (child). فكّر في الأزرار: بحسب المكان الذي تستخدم فيه الـ component `Button`، قد ترغب في تنفيذ دالة (function) مختلفة، ربما تشغّل إحداها فيلمًا وترفع أخرى صورة.

ولتحقيق ذلك، مرر الـ prop الذي يستقبله الـ component من أبيه ليكون معالج الحدث، هكذا:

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

هنا، يعرض الـ component `Toolbar` كلًّا من `PlayButton` و`UploadButton`:

- يمرر `PlayButton` الدالة `handlePlayClick` كـ prop `onClick` إلى `Button` بداخله.
- يمرر `UploadButton` الدالة `() => alert('Uploading!')` كـ prop `onClick` إلى `Button` بداخله.

وأخيرًا، يقبل الـ component `Button` prop اسمه `onClick`. ويمرر ذلك الـ prop مباشرةً إلى `<button>` المدمج في المتصفح عبر `onClick={onClick}`. وهذا يخبر React أن يستدعي الدالة الممررة عند النقر.

إذا كنت تستخدم [نظام تصميم](https://uxdesign.cc/everything-you-need-to-know-about-design-systems-54b109851969)، فمن الشائع أن تحتوي الـ components مثل الأزرار على التنسيق دون أن تحدد السلوك. وبدلًا من ذلك، تمرر الـ components مثل `PlayButton` و`UploadButton` معالجات الأحداث إلى الأسفل.

### تسمية الـ props الخاصة بمعالجات الأحداث {/*naming-event-handler-props*/}

تدعم الـ components المدمجة مثل `<button>` و`<div>` فقط [أسماء أحداث المتصفح](/reference/react-dom/components/common#common-props) مثل `onClick`. أما عندما تبني components خاصة بك، فيمكنك تسمية الـ props الخاصة بمعالجات الأحداث (event handler) فيها بأي اسم تريده.

من المتعارف عليه أن تبدأ الـ props الخاصة بمعالجات الأحداث بـ `on` يليها حرف كبير.

فمثلًا، كان يمكن تسمية الـ prop `onClick` في الـ component `Button` باسم `onSmash`:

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

في هذا المثال، يوضح `<button onClick={onSmash}>` أن `<button>` في المتصفح (بحروف صغيرة) ما زال يحتاج إلى prop اسمه `onClick`، أما اسم الـ prop الذي يستقبله الـ component المخصص `Button` فهو متروك لك!

وعندما يدعم الـ component تفاعلات متعددة، يمكنك تسمية الـ props الخاصة بمعالجات الأحداث بحسب مفاهيم خاصة بتطبيقك. فمثلًا، يستقبل الـ component `Toolbar` هذا معالجي الحدث `onPlayMovie` و`onUploadImage`:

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

لاحظ أن الـ component `App` لا يحتاج إلى معرفة *ماذا* سيفعل `Toolbar` بـ `onPlayMovie` أو `onUploadImage`. فهذا من تفاصيل تنفيذ `Toolbar`. هنا يمررهما `Toolbar` إلى الأسفل كمعالجات `onClick` إلى أزراره `Button`، لكنه قد يشغّلهما لاحقًا أيضًا عند استخدام اختصار لوحة مفاتيح. وتسمية الـ props بحسب تفاعلات خاصة بالتطبيق مثل `onPlayMovie` تمنحك المرونة لتغيير طريقة استخدامها لاحقًا.

<Note>

احرص على استخدام وسوم HTML المناسبة لمعالجات أحداثك. فمثلًا، للتعامل مع النقرات استخدم [`<button onClick={handleClick}>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button) بدلًا من `<div onClick={handleClick}>`. فاستخدام `<button>` حقيقي في المتصفح يفعّل سلوكيات المتصفح المدمجة مثل التنقل بلوحة المفاتيح. وإذا لم يعجبك التنسيق الافتراضي للزر في المتصفح وأردت أن يبدو أشبه برابط أو بعنصر (element) واجهة آخر، فيمكنك تحقيق ذلك بـ CSS. [اعرف المزيد عن كتابة ترميز (markup) يسهل الوصول إليه.](https://developer.mozilla.org/en-US/docs/Learn/Accessibility/HTML)

</Note>

## انتشار الأحداث {/*event-propagation*/}

تلتقط معالجات الأحداث (event handler) أيضًا الأحداث (event) الصادرة من أي أبناء (child) قد يحتوي عليهم الـ component. نقول إن الحدث «يتصاعد» (bubbles) أو «ينتشر» (propagates) إلى أعلى الشجرة (tree): يبدأ من حيث وقع الحدث، ثم يصعد في الشجرة.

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

إذا نقرت على أي من الزرين، فسيعمل `onClick` الخاص به أولًا، يليه `onClick` الخاص بالـ `<div>` الأب (parent). وبذلك ستظهر رسالتان. أما إذا نقرت على شريط الأدوات نفسه، فسيعمل فقط `onClick` الخاص بالـ `<div>` الأب.

<Pitfall>

تنتشر جميع الأحداث في React ما عدا `onScroll`، الذي يعمل فقط على وسم JSX الذي تضعه عليه.

</Pitfall>

### إيقاف الانتشار {/*stopping-propagation*/}

تستقبل معالجات الأحداث (event handler) **كائن حدث** (event object) كوسيطها الوحيد (argument). ومن المتعارف عليه أن يسمى `e`، اختصارًا لكلمة "event". يمكنك استخدام هذا الكائن لقراءة معلومات عن الحدث.

ويتيح لك كائن الحدث هذا أيضًا إيقاف الانتشار. فإذا أردت منع حدث من الوصول إلى الـ components الأب (parent)، فعليك استدعاء `e.stopPropagation()` كما يفعل هذا الـ component `Button`:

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
   * يستدعي الدالة `onClick`، وهي prop ممرر من الـ component `Toolbar`.
3. تعرض تلك الدالة، المعرَّفة في الـ component `Toolbar`، تنبيه الزر نفسه.
4. وبما أن الانتشار أُوقف، فإن معالج `onClick` الخاص بالـ `<div>` الأب *لا* يعمل.

ونتيجةً لـ `e.stopPropagation()`، فإن النقر على الأزرار يعرض الآن تنبيهًا واحدًا فقط (من `<button>`) بدلًا من اثنين (من `<button>` ومن `<div>` شريط الأدوات الأب). والنقر على زر ليس هو نفسه النقر على شريط الأدوات المحيط به، لذا فإن إيقاف الانتشار منطقي في هذه الواجهة.

<DeepDive>

#### أحداث مرحلة الالتقاط {/*capture-phase-events*/}

في حالات نادرة، قد تحتاج إلى التقاط جميع الأحداث (event) على العناصر (element) الأبناء (child)، *حتى لو أوقفت الانتشار*. فمثلًا، ربما تريد تسجيل كل نقرة في أدوات التحليلات، بغض النظر عن منطق الانتشار. يمكنك فعل ذلك بإضافة `Capture` إلى نهاية اسم الحدث:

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

أحداث الالتقاط مفيدة لشيفرة مثل الـ routers أو التحليلات، لكنك على الأرجح لن تستخدمها في شيفرة تطبيقك.

</DeepDive>

### تمرير المعالجات بديلًا للانتشار {/*passing-handlers-as-alternative-to-propagation*/}

لاحظ كيف يشغّل معالج النقر هذا سطرًا من الشيفرة _ثم_ يستدعي الـ prop `onClick` الممرر من الأب (parent):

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

يمكنك أيضًا إضافة المزيد من الشيفرة إلى هذا المعالج قبل استدعاء معالج الحدث (event handler) `onClick` الخاص بالأب. يوفر هذا النمط *بديلًا* عن الانتشار. فهو يتيح للـ component الابن (child) معالجة الحدث، ويتيح في الوقت نفسه للـ component الأب تحديد سلوك إضافي. وعلى عكس الانتشار، فهو ليس تلقائيًا. لكن ميزة هذا النمط أنك تستطيع أن تتتبع بوضوح السلسلة الكاملة من الشيفرة التي تُنفَّذ نتيجةً لحدث ما.

إذا كنت تعتمد على الانتشار وكان من الصعب تتبع المعالجات التي تعمل ولماذا، فجرّب هذا الأسلوب بدلًا منه.

### منع السلوك الافتراضي {/*preventing-default-behavior*/}

لبعض أحداث (event) المتصفح سلوك افتراضي مرتبط بها. فمثلًا، حدث إرسال `<form>`، الذي يقع عند النقر على زر بداخله، يعيد تحميل الصفحة كاملةً افتراضيًا:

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

يمكنك استدعاء `e.preventDefault()` على كائن الحدث (event object) لمنع ذلك:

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

* [`e.stopPropagation()`](https://developer.mozilla.org/docs/Web/API/Event/stopPropagation) يمنع معالجات الأحداث (event handler) المرتبطة بالوسوم الأعلى من العمل.
* [`e.preventDefault()` ](https://developer.mozilla.org/docs/Web/API/Event/preventDefault) يمنع سلوك المتصفح الافتراضي للأحداث القليلة التي لها سلوك كهذا.

## هل يمكن أن تكون لمعالجات الأحداث side effects؟ {/*can-event-handlers-have-side-effects*/}

بالتأكيد! معالجات الأحداث (event handler) هي أفضل مكان للـ side effects.

على عكس دوال (function) الـ render، لا يلزم أن تكون معالجات الأحداث [نقية (pure)](/learn/keeping-components-pure)، لذا فهي مكان ممتاز *لتغيير* شيء ما، مثل تغيير قيمة حقل إدخال استجابةً للكتابة، أو تغيير قائمة استجابةً لضغطة زر. لكن لتغيير بعض المعلومات تحتاج أولًا إلى وسيلة لتخزينها. في React يتم ذلك باستخدام [الحالة (state)، ذاكرة الـ component.](/learn/state-a-components-memory) وستتعلم كل شيء عنها في الصفحة التالية.

<Recap>

* يمكنك معالجة الأحداث بتمرير دالة كـ prop إلى عنصر (element) مثل `<button>`.
* يجب تمرير معالجات الأحداث، **لا استدعاؤها!** `onClick={handleClick}` وليس `onClick={handleClick()}`.
* يمكنك تعريف دالة معالج الحدث منفصلةً أو مضمّنةً (inline) داخل JSX.
* تُعرَّف معالجات الأحداث داخل الـ component، لذا يمكنها الوصول إلى الـ props.
* يمكنك التصريح بمعالج حدث في component أب (parent) وتمريره كـ prop إلى ابن (child).
* يمكنك تعريف props خاصة بك لمعالجات الأحداث بأسماء تناسب تطبيقك.
* تنتشر الأحداث إلى الأعلى. استدعِ `e.stopPropagation()` على الوسيط (argument) الأول لمنع ذلك.
* قد يكون لبعض الأحداث سلوك افتراضي غير مرغوب في المتصفح. استدعِ `e.preventDefault()` لمنعه.
* استدعاء الـ prop الخاص بمعالج الحدث صراحةً من معالج في الابن بديل جيد للانتشار.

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

المشكلة أن `<button onClick={handleClick()}>` _تستدعي_ الدالة `handleClick` أثناء الـ render بدلًا من _تمريرها_. إزالة الاستدعاء `()` ليصبح `<button onClick={handleClick}>` يحل المشكلة:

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

وبدلًا من ذلك، يمكنك تغليف الاستدعاء بدالة (function) أخرى، مثل `<button onClick={() => handleClick()}>`:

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

يعرض الـ component `ColorSwitch` هذا زرًا. ويفترض أن يغيّر لون الصفحة. اربطه بالـ prop `onChangeColor`، وهو معالج الحدث (event handler) الذي يستقبله من الأب (parent)، بحيث يغيّر النقر على الزر اللون.

بعد أن تفعل ذلك، لاحظ أن النقر على الزر يزيد أيضًا عدّاد نقرات الصفحة. زميلك الذي كتب الـ component الأب يصرّ على أن `onChangeColor` لا يزيد أي عدّاد. ما الذي قد يحدث غير ذلك؟ أصلحه بحيث يغيّر النقر على الزر اللون *فقط*، و*لا* يزيد العدّاد.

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