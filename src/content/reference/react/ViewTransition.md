---
title: <ViewTransition>
---

<Intro>

يتيح لك `<ViewTransition>` تحريك شجرة (tree) الـ components باستخدام الـ Transitions وSuspense.

```js
import {ViewTransition} from 'react';

<ViewTransition>
  <div>...</div>
</ViewTransition>
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<ViewTransition>` {/*viewtransition*/}

غلّف شجرة (tree) الـ components بـ `<ViewTransition>` لتحريكها:

```js
<ViewTransition>
  <Page />
</ViewTransition>
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

<DeepDive>

#### كيف يعمل `<ViewTransition>`؟ {/*how-does-viewtransition-work*/}

في الخلفية، يطبّق React الخاصية `view-transition-name` على الأنماط المضمّنة (inline) لأقرب عقدة DOM (DOM node) متداخلة داخل الـ component `<ViewTransition>`. وإذا وُجدت عدة عقد DOM شقيقة مثل `<ViewTransition><div /><div /></ViewTransition>` فسيضيف React لاحقة إلى الاسم لجعل كل واحدة فريدة، لكنها مفاهيميًا جزء من الانتقال نفسه. ولا يطبّق React هذه الأسماء مبكرًا، بل فقط في الوقت الذي ينبغي فيه أن تشارك تلك الحدود في حركة.

يستدعي React الدالة `startViewTransition` تلقائيًا في الخلفية، لذا ينبغي ألا تفعل ذلك بنفسك أبدًا. بل إذا كان هناك شيء آخر في الصفحة يشغّل ViewTransition فسيقاطعه React. لذلك يُنصح باستخدام React نفسه للتنسيق بينها. وإذا كانت لديك في الماضي طرق أخرى لتشغيل ViewTransitions فنوصي بالانتقال إلى الطريقة المدمجة.

إذا كانت هناك ViewTransitions أخرى في React تعمل بالفعل، فسينتظر React انتهاءها قبل بدء الانتقال التالي. لكن الأهم أنه إذا حدثت تحديثات متعددة أثناء عمل الأول، فستُجمَّع كلها في تحديث واحد. فإذا بدأت الانتقال A->B، ثم وصل في الأثناء تحديث للانتقال إلى C ثم D، فعندما تنتهي حركة A->B الأولى ستنتقل الحركة التالية من B->D.

ستُستدعى دالة دورة الحياة (lifecycle) `getSnapshotBeforeUpdate` قبل `startViewTransition`، وستتحدّث بعض قيم `view-transition-name` في الوقت نفسه.

ثم يستدعي React الدالة `startViewTransition`. وداخل `updateCallback`، سيقوم React بما يلي:

- تطبيق تعديلاته على الـ DOM واستدعاء `useInsertionEffect`.
- انتظار تحميل الخطوط.
- استدعاء `componentDidMount` و`componentDidUpdate` و`useLayoutEffect` والـ refs.
- انتظار انتهاء أي تنقّل (Navigation) معلّق.
- ثم يقيس React أي تغييرات في التخطيط ليعرف أي الحدود تحتاج إلى حركة.

بعد حلّ الـ Promise `ready` الخاص بـ `startViewTransition`، يعيد React قيمة `view-transition-name` إلى ما كانت عليه. ثم يستدعي React الـ callbacks `onEnter` و`onExit` و`onUpdate` و`onShare` للسماح بتحكم برمجي يدوي في الحركات. ويكون ذلك بعد أن تكون الحركات الافتراضية المدمجة قد حُسبت بالفعل.

إذا صادف أن وقع `flushSync` في منتصف هذا التسلسل، فسيتخطى React الـ Transition لأنه يعتمد على إمكانية الاكتمال بشكل متزامن.

بعد حلّ الـ Promise `finished` الخاص بـ `startViewTransition`، يستدعي React الدالة `useEffect`. وهذا يمنع التأثيرات من الإضرار بأداء الحركة. لكن هذا ليس مضمونًا، فإذا حدث `setState` آخر أثناء عمل الحركة فسيضطر إلى استدعاء `useEffect` مبكرًا للحفاظ على ضمانات التسلسل.

</DeepDive>

#### الـ props {/*props*/}

- `name` **اختياري**: سلسلة نصية (string) أو كائن (object). اسم الـ View Transition المستخدم في انتقالات العناصر (element) المشتركة (transition). وإذا لم يُوفَّر، فسيستخدم React اسمًا فريدًا لكل View Transition لمنع الحركات غير المتوقعة.
- الـ props الخاصة بـ [صنف (class) الـ View Transition](#view-transition-class).
- الـ props الخاصة بـ [أحداث (event) الـ View Transition](#view-transition-event).

#### محاذير {/*caveats*/}

- لا تستخدم `name` إلا في [انتقالات العناصر (element) المشتركة](#animating-a-shared-element). أما في كل الحركات الأخرى، فيولّد React اسمًا فريدًا تلقائيًا لمنع الحركات غير المتوقعة.
- افتراضيًا، يحدّث `setState` فورًا ولا يفعّل `<ViewTransition>`؛ فالتحديثات المغلّفة بـ[Transition](/reference/react/useTransition) أو [`<Suspense>`](/reference/react/Suspense) أو `useDeferredValue` وحدها هي التي تفعّل ViewTransition.
- ينشئ `<ViewTransition>` صورة يمكن تحريكها وتكبيرها وتصغيرها وإجراء تلاشٍ متقاطع بينها. وعلى عكس حركات التخطيط (Layout Animations) التي ربما رأيتها في React Native أو Motion، فهذا يعني أن موضع كل عنصر داخلي لا يتحرك على حدة. وقد يعطي هذا أداءً أفضل وإحساسًا أكثر استمرارية وسلاسة مقارنةً بتحريك كل جزء على حدة. لكنه قد يفقد الاستمرارية في أشياء ينبغي أن تتحرك من تلقاء نفسها. لذا قد تضطر إلى إضافة حدود `<ViewTransition>` أخرى يدويًا.
- حاليًا، يعمل `<ViewTransition>` في الـ DOM فقط. ونعمل على إضافة دعم لـ React Native ومنصات أخرى.

#### مُحفِّزات الحركة {/*animation-triggers*/}

يقرر React تلقائيًا نوع حركة الـ View Transition التي ستُفعَّل:

- `enter`: إذا كان `ViewTransition` هو أول component يُدرَج في هذا الـ Transition، فستُفعَّل هذه الحركة.
- `exit`: إذا كان `ViewTransition` هو أول component يُحذَف في هذا الـ Transition، فستُفعَّل هذه الحركة.
- `update`: إذا كان في `ViewTransition` أي تعديلات على الـ DOM يجريها React (مثل تغيّر prop)، أو إذا تغيّر حجم حدود `ViewTransition` نفسها أو موضعها بسبب شقيق مجاور مباشرةً. وإذا وُجدت `ViewTransition` متداخلة فإن التعديل ينطبق عليها لا على الأب (parent).
- `share`: إذا كان `ViewTransition` مسمّى داخل شجرة فرعية محذوفة، وكان `ViewTransition` آخر يحمل الاسم نفسه جزءًا من شجرة فرعية مُدرَجة في الـ Transition نفسه، فإنهما يشكّلان انتقال عنصر (element) مشترك (transition)، وتنتقل الحركة من المحذوف إلى المُدرَج.

افتراضيًا، يتحرك `<ViewTransition>` بتلاشٍ متقاطع سلس (الـ View Transition الافتراضي في المتصفح).

يمكنك تخصيص الحركة بتوفير [صنف (class) الـ View Transition](#view-transition-class) للـ component `<ViewTransition>` لكل نوع من المحفِّزات (انظر [تنسيق الـ View Transitions](#styling-view-transitions))، أو باستخدام [أحداث (event) ViewTransition](#view-transition-events) للتحكم في الحركة بواسطة JavaScript عبر [الـ Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API).

<Note>

#### تحقق دائمًا من `prefers-reduced-motion` {/*always-check-prefers-reduced-motion*/}

قد يفضّل كثير من المستخدمين ألا تكون هناك حركات في الصفحة. ولا يعطّل React الحركات تلقائيًا في هذه الحالة.

نوصي دائمًا باستخدام استعلام الوسائط `@media (prefers-reduced-motion)` لتعطيل الحركات أو تخفيفها بحسب تفضيل المستخدم.

وفي المستقبل، قد تضمّن مكتبات CSS ذلك في إعداداتها المسبقة.

</Note>

### صنف الـ View Transition {/*view-transition-class*/}

يوفّر `<ViewTransition>` props لتحديد الحركات التي تُفعَّل:

```js
<ViewTransition
  default="none"
  enter="slide-up"
  exit="slide-down"
/>
```

#### الـ props {/*view-transition-class-props*/}

- `enter` **اختياري**: `"auto"` أو `"none"` أو سلسلة نصية (string) أو كائن (object).
- `exit` **اختياري**: `"auto"` أو `"none"` أو سلسلة نصية أو كائن.
- `update` **اختياري**: `"auto"` أو `"none"` أو سلسلة نصية أو كائن.
- `share` **اختياري**: `"auto"` أو `"none"` أو سلسلة نصية أو كائن.
- `default` **اختياري**: `"auto"` أو `"none"` أو سلسلة نصية أو كائن.

#### محاذير {/*view-transition-class-caveats*/}

- إذا كانت `default` تساوي `"none"` فستُعطَّل كل المحفِّزات الأخرى ما لم تُذكر صراحةً.

#### القيم {/*view-transition-values*/}

يمكن أن تكون قيم صنف (class) الـ View Transition:
- `auto`: الافتراضي. يستخدم حركة المتصفح الافتراضية.
- `none`: يعطّل الحركات لهذا النوع.
- `<classname>`: اسم صنف CSS مخصص يُستخدم لـ[تخصيص الـ View Transitions](#styling-view-transitions).

ويمكن أن تكون القيمة كائنًا (object) مفاتيحه (key) سلاسل نصية (string) وقيمه `auto` أو `none` أو اسم صنف مخصص:
- `{[type]: value}`: تطبّق `value` إذا طابقت الحركةُ [نوع الـ Transition](/reference/react/addTransitionType).
- `{default: value}`: القيمة الافتراضية التي تُطبَّق إذا لم يُطابَق أي [نوع الـ Transition](/reference/react/addTransitionType).

فمثلًا، يمكنك تعريف ViewTransition هكذا:

```js
<ViewTransition
  /* turn off any animation not defined below */
  default="none"
  enter={{
    /* apply slide-in for Transition Type `forward` */
    "forward": 'slide-in',
    /* otherwise use the browser default animation */
    "default": 'auto'
  }}
  /* use the browser default for exit animations*/
  exit="auto"
  /* apply a custom `cross-fade` class for updates */
  update="cross-fade"
>
```

انظر [تنسيق الـ View Transitions](#styling-view-transitions) لمعرفة كيفية تعريف أصناف CSS للحركات المخصصة.

---

### أحداث الـ View Transition {/*view-transition-event*/}

تتيح لك أحداث (event) الـ View Transition التحكم في الحركة بواسطة JavaScript عبر [الـ Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API):

```js
<ViewTransition
  onEnter={instance => {/* ... */}}
  onExit={instance => {/* ... */}}
/>
```

#### الـ props {/*view-transition-event-props*/}

- `onEnter` **اختياري**: تُستدعى عند تفعيل حركة "enter".
- `onExit` **اختياري**: تُستدعى عند تفعيل حركة "exit".
- `onShare` **اختياري**: تُستدعى عند تفعيل حركة "share".
- `onUpdate` **اختياري**: تُستدعى عند تفعيل حركة "update".


#### محاذير {/*view-transition-event-caveats*/}
- يُطلَق حدث (event) واحد فقط لكل `<ViewTransition>` في كل Transition. وللحدث `onShare` الأولوية على `onEnter` و`onExit`.
- ينبغي أن يُرجع كل حدث **دالة تنظيف (cleanup function)**. تُستدعى دالة التنظيف عند انتهاء الـ View Transition، مما يتيح لك إلغاء أي حركات أو تنظيفها.

#### الوسائط {/*view-transition-event-arguments*/}

يستلم كل حدث (event) وسيطين (argument):

- `instance`: نسخة من الـ View Transition توفّر الوصول إلى [العناصر الزائفة (pseudo-element)](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using#the_view_transition_process) الخاصة بالـ View Transition
  - `old`: العنصر الزائف `::view-transition-old`.
  - `new`: العنصر الزائف `::view-transition-new`.
  - `name`: سلسلة `view-transition-name` النصية لهذه الحدود.
  - `group`: العنصر الزائف `::view-transition-group`.
  - `imagePair`: العنصر الزائف `::view-transition-image-pair`.
- `types`: مصفوفة (array) `Array<string>` من [أنواع الـ Transition](/reference/react/addTransitionType) المضمّنة في الحركة. وهي مصفوفة فارغة إذا لم تُحدَّد أي أنواع.

فمثلًا، يمكنك تعريف حدث `onEnter` يقود الحركة بواسطة JavaScript:

```js
<ViewTransition
  onEnter={(instance, types) => {
    const anim = instance.new.animate([{opacity: 0}, {opacity: 1}], {
      duration: 500,
    });
    return () => anim.cancel();
  }}>
  <div>...</div>
</ViewTransition>
```

انظر [التحريك باستخدام JavaScript](#animating-with-javascript) لمزيد من الأمثلة.

---

## تنسيق الـ View Transitions {/*styling-view-transitions*/}

<Note>

في كثير من الأمثلة المبكرة للـ View Transitions على الويب، ستكون قد رأيت استخدام [`view-transition-name`](https://developer.mozilla.org/en-US/docs/Web/CSS/view-transition-name) ثم تنسيقه بمحددات `::view-transition-...(my-name)`. لا نوصي بذلك للتنسيق. وبدلًا من ذلك، نوصي عادةً باستخدام صنف (class) الـ View Transition.

</Note>

لتخصيص حركة `<ViewTransition>` يمكنك توفير صنف الـ View Transition لإحدى الـ props الخاصة بالتفعيل. صنف الـ View Transition هو اسم صنف CSS يطبّقه React على العناصر (element) الابنة (child) عند تفعيل ViewTransition.

فمثلًا، لتخصيص حركة "enter" وفّر اسم صنف للـ prop `enter`:

```js
<ViewTransition enter="slide-in">
```

عندما يفعّل `<ViewTransition>` حركة "enter"، سيضيف React اسم الصنف `slide-in`. بعدها يمكنك الإشارة إلى هذا الصنف باستخدام [محددات الـ View Transition الزائفة](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API#pseudo-elements) لبناء حركات قابلة لإعادة الاستخدام:

```css
::view-transition-group(.slide-in) {
}
::view-transition-old(.slide-in) {
}
::view-transition-new(.slide-in) {
}
```

وفي المستقبل، قد تضيف مكتبات CSS حركات مدمجة تستخدم أصناف الـ View Transition لتسهيل الاستخدام.

---

## الاستخدام {/*usage*/}

### تحريك عنصر عند الدخول/الخروج {/*animating-an-element-on-enter*/}

تُفعَّل الـ Transitions الخاصة بالدخول/الخروج عندما يضيف component ما `<ViewTransition>` أو يزيله داخل Transition:

```js {3}
function Child() {
  return (
    <ViewTransition enter="auto" exit="auto" default="none">
      <div>Hi</div>
    </ViewTransition>
  );
}

function Parent() {
  const [show, setShow] = useState();
  if (show) {
    return <Child />;
  }
  return null;
}
```

عند استدعاء `setShow`، تتحول `show` إلى `true` ويعمل React render للـ component `Child`. وعندما يُستدعى `setShow` داخل `startTransition`، ويعرض `Child` عنصر `ViewTransition` قبل أي عقد DOM (DOM node) أخرى، تُفعَّل حركة `enter`.

وعندما تعود `show` إلى `false`، تُفعَّل حركة `exit`.

<Sandpack>

```js src/Video.js hidden
function Thumbnail({video, children}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>
        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}
```

```js
import {ViewTransition, useState, startTransition} from 'react';
import {Video} from './Video';
import videos from './data';

function Item() {
  return (
    <ViewTransition enter="auto" exit="auto" default="none">
      <Video video={videos[0]} />
    </ViewTransition>
  );
}

export default function Component() {
  const [showItem, setShowItem] = useState(false);
  return (
    <>
      <button
        onClick={() => {
          startTransition(() => {
            setShowItem((prev) => !prev);
          });
        }}>
        {showItem ? '➖' : '➕'}
      </button>

      {showItem ? <Item /> : null}
    </>
  );
}
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
];
```

```css
#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 200px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
  cursor: pointer;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

</Sandpack>

<Pitfall>

#### لا تتحرك عند الخروج/الدخول إلا ViewTransitions التي في المستوى الأعلى {/*only-top-level-viewtransition-animates-on-exit-enter*/}

لا يفعّل `<ViewTransition>` حركة الخروج/الدخول إلا إذا وُضع _قبل_ أي عقد DOM (DOM node).

إذا وُجد `<div>` فوق `<ViewTransition>` فلن تُفعَّل أي حركات خروج/دخول:

```js [3, 5]
function Item() {
  return (
    <div> {/* 🚩<div> above <ViewTransition> breaks exit/enter */}
      <ViewTransition enter="auto" exit="auto" default="none">
        <Video video={videos[0]} />
      </ViewTransition>
    </div>
  );
}
```

يمنع هذا القيد أخطاءً خفية تتحرك فيها أشياء أكثر أو أقل من اللازم.

</Pitfall>

---

### تحريك الدخول/الخروج باستخدام Activity {/*animating-enter-exit-with-activity*/}

إذا أردت تحريك component عند دخوله وخروجه مع الحفاظ على حالته (state)، أو عمل render مسبق للمحتوى من أجل حركة، فيمكنك استخدام [`<Activity>`](/reference/react/Activity). عندما يصبح `<ViewTransition>` داخل `<Activity>` مرئيًا تُفعَّل حركة `enter`. وعندما يصبح مخفيًا تُفعَّل حركة `exit`:

```js
<Activity mode={isVisible ? 'visible' : 'hidden'}>
  <ViewTransition enter="auto" exit="auto">
    <Counter />
  </ViewTransition>
</Activity>

```

في هذا المثال، يحتوي `Counter` على عدّاد له حالة داخلية. جرّب زيادة العدّاد، ثم إخفاءه، ثم إظهاره مرة أخرى. ستبقى قيمة العدّاد محفوظة بينما يتحرك الشريط الجانبي داخلًا وخارجًا:

<Sandpack>

```js
import { Activity, ViewTransition, useState, startTransition } from 'react';

export default function App() {
  const [show, setShow] = useState(true);
  return (
    <div className="layout">
      <Toggle show={show} setShow={setShow} />
      <Activity mode={show ? 'visible' : 'hidden'}>
        <ViewTransition enter="auto" exit="auto" default="none">
          <Counter />
        </ViewTransition>
      </Activity>
    </div>
  );
}
function Toggle({show, setShow}) {
  return (
    <button
      className="toggle"
      onClick={() => {
        startTransition(() => {
          setShow(s => !s);
        });
      }}>
      {show ? 'Hide' : 'Show'}
    </button>
  )
}
function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div className="counter">
      <h2>Counter</h2>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
}

```

```css
.layout {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  min-height: 200px;
}
.counter {
  padding: 15px;
  background: #f0f4f8;
  border-radius: 8px;
  width: 200px;
}
.counter h2 {
  margin: 0 0 10px 0;
  font-size: 16px;
}
.counter p {
  margin: 0 0 10px 0;
}
.toggle {
  padding: 8px 16px;
  border: 1px solid #ccc;
  border-radius: 6px;
  background: #f0f8ff;
  cursor: pointer;
  font-size: 14px;
}
.toggle:hover {
  background: #e0e8ff;
}
.counter button {
  padding: 4px 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background: white;
  cursor: pointer;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

</Sandpack>

بدون `<Activity>`، سيعود العدّاد إلى `0` في كل مرة يظهر فيها الشريط الجانبي من جديد.

---

### تحريك عنصر مشترك {/*animating-a-shared-element*/}

عادةً لا نوصي بإعطاء `<ViewTransition>` اسمًا، بل نترك React يعيّن له اسمًا تلقائيًا. والسبب الذي قد يدفعك إلى تعيين اسم هو التحريك بين components مختلفة تمامًا عندما يحدث unmount لشجرة (tree) ويحدث mount لأخرى في الوقت نفسه، للحفاظ على الاستمرارية.

```js
<ViewTransition name={UNIQUE_NAME}>
  <Child />
</ViewTransition>
```

عندما يحدث unmount لشجرة ويحدث mount لأخرى، إذا وُجد زوج يحمل الاسم نفسه في الشجرة التي يحدث لها unmount والشجرة التي يحدث لها mount، فإنهما يفعّلان حركة "share" على الجانبين. وتتحرك من جانب الـ unmount إلى جانب الـ mount.

وعلى عكس حركة الخروج/الدخول، يمكن أن يكون هذا في عمق الشجرة المحذوفة أو الشجرة التي حدث لها mount. وإذا كان `<ViewTransition>` مؤهلًا أيضًا لحركة خروج/دخول، فإن لحركة "share" الأولوية.

وإذا عمل الـ Transition unmount لأحد الجانبين أولًا، ثم أدى إلى ظهور الـ fallback لـ `<Suspense>` قبل أن يحدث mount للاسم الجديد في النهاية، فلن يحدث انتقال عنصر (element) مشترك.

<Sandpack>

```js
import {ViewTransition, useState, startTransition} from 'react';
import {Video, Thumbnail, FullscreenVideo} from './Video';
import videos from './data';

export default function Component() {
  const [fullscreen, setFullscreen] = useState(false);
  if (fullscreen) {
    return (
      <FullscreenVideo
        video={videos[0]}
        onExit={() => startTransition(() => setFullscreen(false))}
      />
    );
  }
  return (
    <Video
      video={videos[0]}
      onClick={() => startTransition(() => setFullscreen(true))}
    />
  );
}
```

```js src/Video.js
import {ViewTransition} from 'react';

const THUMBNAIL_NAME = 'video-thumbnail';

export function Thumbnail({video, children}) {
  return (
    <ViewTransition name={THUMBNAIL_NAME}>
      <div
        aria-hidden="true"
        tabIndex={-1}
        className={`thumbnail ${video.image}`}
      />
    </ViewTransition>
  );
}

export function Video({video, onClick}) {
  return (
    <div className="video">
      <div className="link" onClick={onClick}>
        <Thumbnail video={video} />
        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}

export function FullscreenVideo({video, onExit}) {
  return (
    <div className="fullscreenLayout">
      <ViewTransition name={THUMBNAIL_NAME}>
        <div
          aria-hidden="true"
          tabIndex={-1}
          className={`thumbnail ${video.image} fullscreen`}
        />
        <button className="close-button" onClick={onExit}>
          ✖
        </button>
      </ViewTransition>
    </div>
  );
}
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
];
```

```css
#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 300px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.thumbnail.red {
  background-image: conic-gradient(at top right, #c76a15, #a6423a, #2b3491);
}
.thumbnail.fullscreen {
  width: 100%;
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
  cursor: pointer;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}
.fullscreenLayout {
  position: relative;
  height: 100%;
  width: 100%;
}
.close-button {
  position: absolute;
  top: 10px;
  right: 10px;
  color: black;
}
@keyframes progress-animation {
  from {
    width: 0;
  }
  to {
    width: 100%;
  }
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

</Sandpack>

<Note>

إذا كان أحد جانبي الزوج، جانب الـ mount أو جانب الـ unmount، خارج منفذ العرض (viewport)، فلا يتشكّل زوج. هذا يضمن ألا يطير العنصر داخلًا أو خارجًا من منفذ العرض عند تمرير الصفحة. وبدلًا من ذلك يُعامل كحركة دخول/خروج عادية بمفرده.

ولا يحدث هذا إذا غيّرت نسخة الـ component نفسها موضعها، فهذا يفعّل حركة "update". وتتحرك هذه الحركات سواء أكان أحد الموضعين خارج منفذ العرض أم لا.

وهناك حالة معروفة: إذا وُجد `<ViewTransition>` حدث له unmount ومتداخل بعمق داخل منفذ العرض بينما جانب الـ mount ليس داخله، فسيتحرك جانب الـ unmount بحركة "exit" خاصة به حتى لو كان متداخلًا بعمق، بدلًا من أن يكون جزءًا من حركة الأب (parent).

</Note>

<Pitfall>

من المهم ألا يكون هناك في التطبيق كله أكثر من شيء واحد يحمل الاسم نفسه في حالة mount في الوقت نفسه. لذلك من المهم استخدام مساحات أسماء فريدة للاسم لتجنّب التعارض. ولضمان ذلك قد ترغب في إضافة ثابت (constant) في module منفصل تستورده.

```js
export const MY_NAME = "my-globally-unique-name";
import {MY_NAME} from './shared-name';
...
<ViewTransition name={MY_NAME}>
```

</Pitfall>

---

### تحريك إعادة ترتيب العناصر في قائمة {/*animating-reorder-of-items-in-a-list*/}

```js
items.map((item) => <Component key={item.id} item={item} />);
```

عند إعادة ترتيب قائمة دون تحديث المحتوى، تُفعَّل حركة "update" على كل `<ViewTransition>` في القائمة إذا كانت خارج عقدة DOM (DOM node)، على غرار حركات الدخول/الخروج.

أي إن ما يلي سيفعّل الحركة على `<ViewTransition>` هذا:

```js
function Component() {
  return (
    <ViewTransition>
      <div>...</div>
    </ViewTransition>
  );
}
```

<Sandpack>

```js src/Video.js hidden
function Thumbnail({video}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>
        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}
```

```js
import {ViewTransition, useState, startTransition} from 'react';
import {Video} from './Video';
import videos from './data';

export default function Component() {
  const [orderedVideos, setOrderedVideos] = useState(videos);
  const reorder = () => {
    startTransition(() => {
      setOrderedVideos((prev) => {
        return [...prev.sort(() => Math.random() - 0.5)];
      });
    });
  };
  return (
    <>
      <button onClick={reorder}>🎲</button>
      <div className="listContainer">
        {orderedVideos.map((video, i) => {
          return (
            <ViewTransition key={video.title}>
              <Video video={video} />
            </ViewTransition>
          );
        })}
      </div>
    </>
  );
}
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
  {
    id: '2',
    title: 'Second video',
    description: 'Video description',
    image: 'red',
  },
  {
    id: '3',
    title: 'Third video',
    description: 'Video description',
    image: 'green',
  },
  {
    id: '4',
    title: 'Fourth video',
    description: 'Video description',
    image: 'purple',
  },
];
```

```css
#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 150px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.thumbnail.red {
  background-image: conic-gradient(at top right, #c76a15, #a6423a, #2b3491);
}
.thumbnail.green {
  background-image: conic-gradient(at top right, #c76a15, #388f7f, #2b3491);
}
.thumbnail.purple {
  background-image: conic-gradient(at top right, #c76a15, #575fb7, #2b3491);
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

</Sandpack>

لكن هذا لن يحرّك كل عنصر (element) على حدة:

```js
function Component() {
  return (
    <div>
      <ViewTransition>...</ViewTransition>
    </div>
  );
}
```

بدلًا من ذلك، سيجري أي `<ViewTransition>` أب (parent) تلاشيًا متقاطعًا. وإذا لم يوجد `<ViewTransition>` أب فلا توجد حركة في هذه الحالة.

<Sandpack>

```js src/Video.js hidden
function Thumbnail({video}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>
        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}
```

```js
import {ViewTransition, useState, startTransition} from 'react';
import {Video} from './Video';
import videos from './data';

export default function Component() {
  const [orderedVideos, setOrderedVideos] = useState(videos);
  const reorder = () => {
    startTransition(() => {
      setOrderedVideos((prev) => {
        return [...prev.sort(() => Math.random() - 0.5)];
      });
    });
  };
  return (
    <>
      <button onClick={reorder}>🎲</button>
      <ViewTransition>
        <div className="listContainer">
          {orderedVideos.map((video, i) => {
            return <Video video={video} key={video.title} />;
          })}
        </div>
      </ViewTransition>
    </>
  );
}
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
  {
    id: '2',
    title: 'Second video',
    description: 'Video description',
    image: 'red',
  },
  {
    id: '3',
    title: 'Third video',
    description: 'Video description',
    image: 'green',
  },
  {
    id: '4',
    title: 'Fourth video',
    description: 'Video description',
    image: 'purple',
  },
];
```

```css
#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 150px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.thumbnail.red {
  background-image: conic-gradient(at top right, #c76a15, #a6423a, #2b3491);
}
.thumbnail.green {
  background-image: conic-gradient(at top right, #c76a15, #388f7f, #2b3491);
}
.thumbnail.purple {
  background-image: conic-gradient(at top right, #c76a15, #575fb7, #2b3491);
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

</Sandpack>

هذا يعني أنك قد ترغب في تجنّب عناصر الـ wrapper في القوائم التي تريد فيها أن تتحكم الـ components بحركة إعادة ترتيبها بنفسها:

```
items.map(item => <div><Component key={item.id} item={item} /></div>)
```

وتنطبق القاعدة أعلاه أيضًا إذا تغيّر حجم أحد العناصر عند التحديث، مما يؤدي إلى تغيّر حجم أشقائه؛ فسيحرّك أيضًا `<ViewTransition>` شقيقه، لكن فقط إذا كانا شقيقين متجاورين مباشرةً.

هذا يعني أنه أثناء تحديث يسبب إعادة تخطيط كثيرة، لا يحرّك كل `<ViewTransition>` في الصفحة على حدة. فهذا سيؤدي إلى حركات كثيرة مزعجة تشتت الانتباه عن التغيير الفعلي. لذلك يكون React أكثر تحفظًا بشأن متى تُفعَّل حركة فردية.

<Pitfall>

من المهم استخدام المفاتيح (key) بشكل صحيح للحفاظ على الهوية عند إعادة ترتيب القوائم. قد يبدو أنه يمكنك استخدام "name"، أي انتقالات العناصر المشتركة، لتحريك إعادة الترتيب، لكنها لن تُفعَّل إذا كان أحد الجانبين خارج منفذ العرض. ولتحريك إعادة ترتيب غالبًا ما تريد أن تُظهر أن العنصر انتقل إلى موضع خارج منفذ العرض.

</Pitfall>

---

### التحريك من محتوى Suspense {/*animating-from-suspense-content*/}

مثل أي Transition، ينتظر React البيانات وملفات CSS الجديدة (`<link rel="stylesheet" precedence="...">`) قبل تشغيل الحركة. وينتظر `<ViewTransition>` أيضًا حتى 500 مللي ثانية لتحميل الخطوط والصور المرئية الجديدة كي لا تومض بعد بدء الحركة. شاهد أمثلة على [انتظار خط](/reference/react/Suspense#waiting-for-a-font-to-load) و[انتظار صورة](/reference/react/Suspense#waiting-for-an-image-to-load) في صفحة Suspense.

إذا كان المحتوى داخل حدود Suspense جديدة، فيعرض React الـ fallback أولًا. وبعد انتهاء تحميل الحدود، يحرّك `<ViewTransition>` ظهور المحتوى.

هناك طريقتان لتحريك حدود Suspense بحسب المكان الذي تضع فيه `<ViewTransition>`:

**التحديث:**

```
<ViewTransition>
  <Suspense fallback={<A />}>
    <B />
  </Suspense>
</ViewTransition>
```

في هذا السيناريو، عندما ينتقل المحتوى من A إلى B، سيُعامل كـ"update" ويُطبَّق ذلك الصنف (class) عند الاقتضاء. وسيحصل كل من A وB على قيمة view-transition-name نفسها، ولذلك يعملان افتراضيًا كتلاشٍ متقاطع.

<Sandpack>

```js src/Video.js hidden
function Thumbnail({video, children}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>
        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}

export function VideoPlaceholder() {
  const video = {image: 'loading'};
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>
        <div className="info">
          <div className="video-title loading" />
          <div className="video-description loading" />
        </div>
      </div>
    </div>
  );
}
```

```js
import { ViewTransition, Suspense, useState } from 'react';
import {Video, VideoPlaceholder} from './Video';
import {useLazyVideoData} from './data';

function LazyVideo() {
  const video = useLazyVideoData();
  return <Video video={video} />;
}

export default function Component() {
  const [showItem, setShowItem] = useState(false);
  return (
    <>
      <button onClick={() => setShowItem((prev) => !prev)}>
        {showItem ? '➖' : '➕'}
      </button>
      {showItem ? (
        <ViewTransition>
          <Suspense fallback={<VideoPlaceholder />}>
            <LazyVideo />
          </Suspense>
        </ViewTransition>
      ) : null}
    </>
  );
}
```

```js src/data.js hidden
import {use} from 'react';

let cache = null;

function fetchVideo() {
  if (!cache) {
    cache = new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          id: '1',
          title: 'First video',
          description: 'Video description',
          image: 'blue',
        });
      }, 1000);
    });
  }
  return cache;
}

export function useLazyVideoData() {
  return use(fetchVideo());
}
```

```css
#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 200px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.loading {
  background-image: linear-gradient(
    90deg,
    rgba(173, 216, 230, 0.3) 25%,
    rgba(135, 206, 250, 0.5) 50%,
    rgba(173, 216, 230, 0.3) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
  cursor: pointer;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-title.loading {
  height: 20px;
  width: 80px;
  border-radius: 0.5rem;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
  border-radius: 0.5rem;
}
.video-description.loading {
  height: 15px;
  width: 100px;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0",
    "react-dom": "19.3.0",
    "react-scripts": "latest"
  }
}
```

</Sandpack>

**الدخول/الخروج:**

```
<Suspense fallback={<ViewTransition><A /></ViewTransition>}>
  <ViewTransition><B /></ViewTransition>
</Suspense>
```

في هذا السيناريو، هناك نسختان منفصلتان من ViewTransition لكل منهما `view-transition-name` خاص بها. وسيُعامل هذا كـ"exit" لـ `<A>` و"enter" لـ `<B>`.

يمكنك الحصول على نتائج مختلفة بحسب المكان الذي تختار وضع حدود `<ViewTransition>` فيه.

---

### الانسحاب من حركة {/*opting-out-of-an-animation*/}

أحيانًا تغلّف component كبيرًا موجودًا، مثل صفحة كاملة، وتريد تحريك بعض التحديثات، مثل تغيير السمة (theme). لكنك لا تريد أن تشترك كل التحديثات داخل الصفحة كلها في التلاشي المتقاطع عند تحديثها. خصوصًا إذا كنت تضيف حركات أكثر تدريجيًا.

يمكنك استخدام الصنف (class) "none" للانسحاب من حركة. فبتغليف أبنائك (child) بـ "none" يمكنك تعطيل الحركات لتحديثاتهم بينما يظل الأب (parent) يفعّل حركته.

```js
<ViewTransition>
  <div className={theme}>
    <ViewTransition update="none">{children}</ViewTransition>
  </div>
</ViewTransition>
```

لن تتحرك هذه إلا إذا تغيّرت السمة، لا إذا تحدّث الأبناء فقط. ويمكن للأبناء الاشتراك من جديد بـ `<ViewTransition>` خاص بهم، لكن على الأقل يصبح ذلك يدويًا مرة أخرى.

---

### تخصيص الحركات {/*customizing-animations*/}

افتراضيًا، يتضمن `<ViewTransition>` التلاشي المتقاطع الافتراضي من المتصفح.

لتخصيص الحركات، يمكنك تمرير props إلى الـ component `<ViewTransition>` لتحديد الحركات المستخدمة، بحسب كيفية تفعيل `<ViewTransition>`.

فمثلًا، يمكننا إبطاء حركة التلاشي المتقاطع الافتراضية:

```js
<ViewTransition default="slow-fade">
  <Video />
</ViewTransition>
```

ونعرّف slow-fade في CSS باستخدام أصناف (class) الـ View Transition:

```css
::view-transition-old(.slow-fade) {
  animation-duration: 500ms;
}

::view-transition-new(.slow-fade) {
  animation-duration: 500ms;
}
```

<Sandpack>

```js src/Video.js hidden
function Thumbnail({video, children}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>

        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}
```

```js
import {ViewTransition, useState, startTransition} from 'react';
import {Video} from './Video';
import videos from './data';

function Item() {
  return (
    <ViewTransition default="slow-fade">
      <Video video={videos[0]} />
    </ViewTransition>
  );
}

export default function Component() {
  const [showItem, setShowItem] = useState(false);
  return (
    <>
      <button
        onClick={() => {
          startTransition(() => {
            setShowItem((prev) => !prev);
          });
        }}>
        {showItem ? '➖' : '➕'}
      </button>

      {showItem ? <Item /> : null}
    </>
  );
}
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
];
```

```css
::view-transition-old(.slow-fade) {
  animation-duration: 500ms;
}

::view-transition-new(.slow-fade) {
  animation-duration: 500ms;
}

#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 200px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
  cursor: pointer;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

</Sandpack>

وإضافةً إلى ضبط `default`، يمكنك أيضًا توفير إعدادات لحركات `enter` و`exit` و`update` و`share`.

<Sandpack>

```js src/Video.js hidden
function Thumbnail({video, children}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>

        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}
```

```js
import {ViewTransition, useState, startTransition} from 'react';
import {Video} from './Video';
import videos from './data';

function Item() {
  return (
    <ViewTransition enter="slide-in" exit="slide-out">
      <Video video={videos[0]} />
    </ViewTransition>
  );
}

export default function Component() {
  const [showItem, setShowItem] = useState(false);
  return (
    <>
      <button
        onClick={() => {
          startTransition(() => {
            setShowItem((prev) => !prev);
          });
        }}>
        {showItem ? '➖' : '➕'}
      </button>

      {showItem ? <Item /> : null}
    </>
  );
}
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
];
```

```css
::view-transition-old(.slide-in) {
  animation-name: slideOutRight;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-new(.slide-in) {
  animation-name: slideInRight;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-old(.slide-out) {
  animation-name: slideOutLeft;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-new(.slide-out) {
  animation-name: slideInLeft;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

@keyframes slideOutLeft {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(-100%);
    opacity: 0;
  }
}

@keyframes slideInLeft {
  from {
    transform: translateX(-100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideOutRight {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 200px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
  cursor: pointer;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

</Sandpack>

---

### تخصيص الحركات باستخدام الأنواع {/*customizing-animations-with-types*/}

يمكنك استخدام الـ API [`addTransitionType`](/reference/react/addTransitionType) لإضافة اسم صنف (class) إلى العناصر (element) الابنة (child) عندما يُفعَّل نوع Transition محدد لمحفِّز تفعيل محدد. هذا يتيح لك تخصيص الحركة لكل نوع من الـ Transitions.

فمثلًا، لتخصيص الحركة لكل عمليات التنقل للأمام وللخلف:

```js
<ViewTransition
  default={{
    'navigation-back': 'slide-right',
    'navigation-forward': 'slide-left',
  }}>
  <div>...</div>
</ViewTransition>;

// in your router:
startTransition(() => {
  addTransitionType('navigation-' + navigationType);
});
```

عندما يفعّل ViewTransition حركة "navigation-back"، سيضيف React اسم الصنف "slide-right". وعندما يفعّل ViewTransition حركة "navigation-forward"، سيضيف React اسم الصنف "slide-left".

وفي المستقبل، قد تضيف الـ routers والمكتبات الأخرى دعمًا لأنواع وأنماط الـ View Transition القياسية.

<Sandpack>

```js src/Video.js hidden
function Thumbnail({video, children}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>
        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}
```

```js
import {
  ViewTransition,
  addTransitionType,
  useState,
  startTransition,
} from 'react';
import {Video} from './Video';
import videos from './data';

function Item() {
  return (
    <ViewTransition
      enter={{
        'add-video-back': 'slide-in-back',
        'add-video-forward': 'slide-in-forward',
      }}
      exit={{
        'remove-video-back': 'slide-in-forward',
        'remove-video-forward': 'slide-in-back',
      }}>
      <Video video={videos[0]} />
    </ViewTransition>
  );
}

export default function Component() {
  const [showItem, setShowItem] = useState(false);
  return (
    <>
      <div className="button-container">
        <button
          onClick={() => {
            startTransition(() => {
              if (showItem) {
                addTransitionType('remove-video-back');
              } else {
                addTransitionType('add-video-back');
              }
              setShowItem((prev) => !prev);
            });
          }}>
          ⬅️
        </button>
        <button
          onClick={() => {
            startTransition(() => {
              if (showItem) {
                addTransitionType('remove-video-forward');
              } else {
                addTransitionType('add-video-forward');
              }
              setShowItem((prev) => !prev);
            });
          }}>
          ➡️
        </button>
      </div>
      {showItem ? <Item /> : null}
    </>
  );
}
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
];
```

```css
::view-transition-old(.slide-in-back) {
  animation-name: slideOutRight;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-new(.slide-in-back) {
  animation-name: slideInRight;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-old(.slide-out-back) {
  animation-name: slideOutLeft;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-new(.slide-out-back) {
  animation-name: slideInLeft;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-old(.slide-in-forward) {
  animation-name: slideOutLeft;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-new(.slide-in-forward) {
  animation-name: slideInLeft;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-old(.slide-out-forward) {
  animation-name: slideOutRight;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

::view-transition-new(.slide-out-forward) {
  animation-name: slideInRight;
  animation-duration: 500ms;
  animation-timing-function: ease-in-out;
}

@keyframes slideOutLeft {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(-100%);
    opacity: 0;
  }
}

@keyframes slideInLeft {
  from {
    transform: translateX(-100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideOutRight {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 200px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.button-container {
  display: flex;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
  cursor: pointer;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

</Sandpack>

---

### التحريك باستخدام JavaScript {/*animating-with-javascript*/}

بينما تتيح لك [أصناف (class) الـ View Transition](#view-transition-class) تعريف الحركات بـ CSS، تحتاج أحيانًا إلى تحكم أمري في الحركة. تمنحك الـ callbacks `onEnter` و`onExit` و`onUpdate` و`onShare` وصولًا مباشرًا إلى العناصر الزائفة (pseudo-element) للـ View Transition كي تحرّكها باستخدام [الـ Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API).

يستلم كل callback `instance` فيه الخاصيتان `.old` و`.new` اللتان تمثلان العناصر الزائفة للـ View Transition. ويمكنك استدعاء `.animate()` عليهما كما تفعل مع عنصر DOM:

```js
<ViewTransition
  onEnter={(instance) => {
    const anim = instance.new.animate(
      [
        {transform: 'scale(0.8)'},
        {transform: 'scale(1)'},
      ],
      {duration: 300, easing: 'ease-out'}
    );
    return () => anim.cancel();
  }}>
  <div>...</div>
</ViewTransition>
```

هذا يتيح لك الجمع بين الحركات المدفوعة بـ CSS والحركات المدفوعة بـ JavaScript.

في المثال التالي، يُعالَج التلاشي المتقاطع الافتراضي بواسطة CSS، وتُقاد حركات الانزلاق بواسطة JavaScript في حركتي `onEnter` و`onExit`:

<Sandpack>

```js src/Video.js hidden
function Thumbnail({video, children}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>

        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}
```

```js
import {ViewTransition, useState, startTransition} from 'react';
import {Video} from './Video';
import videos from './data';
import {SLIDE_IN, SLIDE_OUT} from './animations';

function Item() {
  return (
    <ViewTransition
      default="none"
      /* CSS driven cross fade defaults */
      enter="auto"
      exit="auto"
      /* JS driven slide animations */
      onEnter={(instance) => {
        const anim = instance.new.animate(
          SLIDE_IN,
          {duration: 500, easing: 'ease-out'}
        );
        return () => anim.cancel();
      }}
      onExit={(instance) => {
        const anim = instance.old.animate(
          SLIDE_OUT,
          {duration: 300, easing: 'ease-in'}
        );
        return () => anim.cancel();
      }}>
      <Video video={videos[0]} />
    </ViewTransition>
  );
}

export default function Component() {
  const [showItem, setShowItem] = useState(false);
  return (
    <>
      <button
        onClick={() => {
          startTransition(() => {
            setShowItem((prev) => !prev);
          });
        }}>
        {showItem ? '➖' : '➕'}
      </button>

      {showItem ? <Item /> : null}
    </>
  );
}
```

```js src/animations.js
export const SLIDE_IN = [
  {transform: 'translateY(20px)'},
  {transform: 'translateY(0)'},
];

export const SLIDE_OUT = [
  {transform: 'translateY(0)'},
  {transform: 'translateY(-20px)'},
];
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
];
```

```css
#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 200px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
  cursor: pointer;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}

```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

</Sandpack>

<Note>

#### نظّف أحداث الـ View Transition دائمًا {/*always-clean-up-view-transition-events*/}

ينبغي أن تُرجع أحداث (event) الـ View Transition دائمًا دالة تنظيف (cleanup function):

```js {7}
<ViewTransition
  onEnter={(instance) => {
    const anim = instance.new.animate(
      SLIDE_IN,
      {duration: 500, easing: 'ease-out'}
    );
    return () => anim.cancel();
  }}
>
```

هذا يتيح للمتصفح إلغاء الحركة عند مقاطعة الـ View Transition.

</Note>

---

### تحريك أنواع الـ Transition باستخدام JavaScript {/*animating-transition-types-with-javascript*/}

يمكنك استخدام `types` الممرَّرة إلى أحداث `ViewTransition` لتطبيق حركات مختلفة بشكل شرطي بحسب كيفية تفعيل الـ Transition.

```js {3}
 <ViewTransition
  onEnter={(instance, types) => {
    const duration = types.includes('fast') ? 150 : 2000;
    const anim = instance.new.animate(
      SLIDE_IN,
      {duration: duration, easing: 'ease-out'}
    );
    return () => anim.cancel();
  }}
>
```

يستدعي هذا المثال [`addTransitionType`](/reference/react/addTransitionType) ليعلّم Transition بأنه "fast" ثم يضبط مدة الحركة:

<Sandpack>

```js src/Video.js hidden
function Thumbnail({video, children}) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className={`thumbnail ${video.image}`}
    />
  );
}

export function Video({video}) {
  return (
    <div className="video">
      <div className="link">
        <Thumbnail video={video}></Thumbnail>

        <div className="info">
          <div className="video-title">{video.title}</div>
          <div className="video-description">{video.description}</div>
        </div>
      </div>
    </div>
  );
}
```

```js
import {ViewTransition, useState, startTransition, addTransitionType} from 'react';
import {Video} from './Video';
import videos from './data';
import {SLIDE_IN, SLIDE_OUT} from './animations';

function Item() {
  return (
    <ViewTransition
      onEnter={(instance, types) => {
        const duration = types.includes('fast') ? 150 : 2000;
        const anim = instance.new.animate(
          SLIDE_IN,
          {duration: duration, easing: 'ease-out'}
        );
        return () => anim.cancel();
      }}
      onExit={(instance, types) => {
        const duration = types.includes('fast') ? 150 : 500;
        const anim = instance.old.animate(
          SLIDE_OUT,
          {duration: duration, easing: 'ease-in'}
        );
        return () => anim.cancel();
      }}>
      <Video video={videos[0]} />
    </ViewTransition>
  );
}

export default function Component() {
  const [showItem, setShowItem] = useState(false);
  const [isFast, setIsFast] = useState(false);
  return (
    <>
      <div>
        Fast: <input type="checkbox" onChange={() => {setIsFast(f => !f)}} value={isFast}></input>
      </div><br />
      <button
        onClick={() => {
          startTransition(() => {
            if (isFast) {
              addTransitionType('fast');
            }
            setShowItem((prev) => !prev);
          });
        }}>
        {showItem ? '➖' : '➕'}
      </button>

      {showItem ? <Item /> : null}
    </>
  );
}
```

```js src/animations.js
export const SLIDE_IN = [
  {opacity: 0, transform: 'translateY(20px)'},
  {opacity: 1, transform: 'translateY(0)'},
];

export const SLIDE_OUT = [
  {opacity: 1, transform: 'translateY(0)'},
  {opacity: 0, transform: 'translateY(-20px)'},
];
```

```js src/data.js hidden
export default [
  {
    id: '1',
    title: 'First video',
    description: 'Video description',
    image: 'blue',
  },
];
```

```css
#root {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 200px;
}
button {
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f8ff;
  color: white;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.3s, border 0.3s;
}
button:hover {
  border: 2px solid #ccc;
  background-color: #e0e8ff;
}
.thumbnail {
  position: relative;
  aspect-ratio: 16 / 9;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  outline-offset: 2px;
  width: 8rem;
  vertical-align: middle;
  background-color: #ffffff;
  background-size: cover;
  user-select: none;
}
.thumbnail.blue {
  background-image: conic-gradient(at top right, #c76a15, #087ea4, #2b3491);
}
.video {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1em;
}
.video .link {
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  gap: 0.125rem;
  outline-offset: 4px;
  cursor: pointer;
}
.video .info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 8px;
  gap: 0.125rem;
}
.video .info:hover {
  text-decoration: underline;
}
.video-title {
  font-size: 15px;
  line-height: 1.25;
  font-weight: 700;
  color: #23272f;
}
.video-description {
  color: #5e687e;
  font-size: 13px;
}

```

```json package.json hidden
{
  "dependencies": {
    "react": "19.3.0-canary-f1f7ed2a-20260904",
    "react-dom": "19.3.0-canary-f1f7ed2a-20260904",
    "react-scripts": "latest"
  }
}
```

</Sandpack>

---

### بناء routers تدعم الـ View Transitions {/*building-view-transition-enabled-routers*/}

ينتظر React انتهاء أي تنقّل (Navigation) معلّق ليضمن أن استعادة موضع التمرير تحدث داخل الحركة. وإذا كان التنقّل محجوبًا بانتظار React، فيجب أن يفك الـ router الحجب في `useLayoutEffect` لأن `useEffect` سيؤدي إلى توقف تام (deadlock).

وإذا بدأ `startTransition` من حدث (event) popstate القديم، مثل أثناء التنقّل "للخلف"، فيجب أن ينتهي بشكل متزامن لضمان عمل استعادة التمرير والنماذج بشكل صحيح. وهذا يتعارض مع تشغيل حركة View Transition. لذلك سيتخطى React الحركات الناتجة عن popstate ولن تعمل الحركات عند زر الرجوع. ويمكنك إصلاح ذلك بترقية الـ router لاستخدام الـ Navigation API.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### `<ViewTransition>` الخاص بي لا يُفعَّل {/*my-viewtransition-is-not-activating*/}

لا يُفعَّل `<ViewTransition>` إلا إذا وُضع قبل أي عقدة DOM (DOM node):

```js [3, 5]
function Component() {
  return (
    <div>
      <ViewTransition>Hi</ViewTransition>
    </div>
  );
}
```

للإصلاح، تأكد من أن `<ViewTransition>` يأتي قبل أي عقد DOM أخرى:

```js [3, 5]
function Component() {
  return (
    <ViewTransition>
      <div>Hi</div>
    </ViewTransition>
  );
}
```

### تظهر لي رسالة خطأ: "There are two `<ViewTransition name=%s>` components with the same name mounted at the same time." {/*two-viewtransition-with-same-name*/}

يحدث هذا الخطأ عندما يحدث mount لاثنين من الـ components `<ViewTransition>` بالاسم `name` نفسه في الوقت نفسه:

```js [3]
function Item() {
  // 🚩 All items will get the same "name".
  return <ViewTransition name="item">...</ViewTransition>;
}

function ItemList({items}) {
  return (
    <>
      {items.map((item) => (
        <Item key={item.id} />
      ))}
    </>
  );
}
```

سيؤدي هذا إلى فشل الـ View Transition بخطأ. وفي بيئة التطوير، يكتشف React هذه المشكلة ليُظهرها ويسجّل خطأين:

<ConsoleBlockMulti>
<ConsoleLogLine level="error">

There are two `<ViewTransition name=%s>` components with the same name mounted at the same time. This is not supported and will cause View Transitions to error. Try to use a more unique name e.g. by using a namespace prefix and adding the id of an item to the name.
{' '}at Item
{' '}at ItemList

</ConsoleLogLine>

<ConsoleLogLine level="error">

The existing `<ViewTransition name=%s>` duplicate has this stack trace.
{' '}at Item
{' '}at ItemList

</ConsoleLogLine>
</ConsoleBlockMulti>

للإصلاح، تأكد من وجود `<ViewTransition>` واحد فقط بالاسم نفسه في حالة mount في الوقت نفسه في التطبيق كله، بجعل `name` فريدًا أو بإضافة `id` إلى الاسم:

```js [3]
function Item({id}) {
  // ✅ All items will get a unique name.
  return <ViewTransition name={`item-${id}`}>...</ViewTransition>;
}

function ItemList({items}) {
  return (
    <>
      {items.map((item) => (
        <Item key={item.id} item={item} />
      ))}
    </>
  );
}
```
