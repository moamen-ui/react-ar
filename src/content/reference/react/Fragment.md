---
title: <Fragment> (<>...</>)
---

<Intro>

يتيح لك `<Fragment>`، الذي يُستخدم غالبًا عبر الصياغة `<>...</>`، تجميع العناصر (element) دون عقدة (node) غلاف.

يمكن للـ Fragments أيضًا أن تقبل الـ refs، ما يتيح التعامل مع عقد DOM التي تضمّها دون إضافة عناصر غلاف.

```js
<>
  <OneChild />
  <AnotherChild />
</>
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<Fragment>` {/*fragment*/}

غلّف العناصر (element) بـ `<Fragment>` لتجميعها معًا في المواضع التي تحتاج فيها إلى عنصر واحد. لا يؤثر تجميع العناصر في `Fragment` على الـ DOM الناتج؛ فهو كما لو أن العناصر لم تُجمَّع. وسم JSX الفارغ `<></>` هو اختصار لـ `<Fragment></Fragment>` في معظم الحالات.

#### الـ props {/*props*/}

- **اختياري** `key`: يمكن أن تكون للـ Fragments المعلنة بالصياغة الصريحة `<Fragment>` [مفاتيح (key).](/learn/rendering-lists#keeping-list-items-in-order-with-key)
- **اختياري** `ref`: كائن (object) ref (مثلًا من [`useRef`](/reference/react/useRef)) أو [callback](/reference/react-dom/components/common#ref-callback). يوفر React كائن `FragmentInstance` كقيمة للـ ref، وفيه دوال (function) للتعامل مع عقد DOM (DOM node) التي يغلّفها الـ Fragment.

#### محاذير {/*caveats*/}

* إذا أردت تمرير `key` إلى Fragment، فلا يمكنك استخدام الصياغة `<>...</>`. عليك استيراد `Fragment` صراحةً من `'react'` وعمل render لـ `<Fragment key={yourKey}>...</Fragment>`.

* لا [يعيد React ضبط الحالة (state)](/learn/preserving-and-resetting-state) عندما تنتقل من عمل render لـ `<><Child /></>` إلى `[<Child />]` أو العكس، أو عندما تنتقل من عمل render لـ `<><Child /></>` إلى `<Child />` أو العكس. وهذا يعمل على مستوى واحد فقط من العمق: فمثلًا، الانتقال من `<><><Child /></></>` إلى `<Child />` يعيد ضبط الحالة. اطّلع على الدلالات الدقيقة [هنا.](https://gist.github.com/clemmy/b3ef00f9507909429d8aa0d3ee4f986b)

* إذا أردت تمرير `ref` إلى Fragment، فلا يمكنك استخدام الصياغة `<>...</>`. عليك استيراد `Fragment` صراحةً من `'react'` وعمل render لـ `<Fragment ref={yourRef}>...</Fragment>`.

---

### `FragmentInstance` {/*fragmentinstance*/}

عندما تمرر `ref` إلى Fragment، يوفر React كائن `FragmentInstance`. وهو يوفّر دوالًا للتعامل مع أبناء (child) DOM من المستوى الأول الذين يغلّفهم الـ Fragment.

* [`addEventListener`](#addeventlistener) و [`removeEventListener`](#removeeventlistener) تديران مستمعي الأحداث (event) عبر جميع أبناء DOM من المستوى الأول.
* [`dispatchEvent`](#dispatchevent) ترسل حدثًا على الـ Fragment، ويمكن أن ينتشر (bubble) إلى الأب (parent) في الـ DOM.
* [`focus`](#focus) و [`focusLast`](#focuslast) و [`blur`](#blur) تدير التركيز عبر جميع الأبناء المتداخلين بأسلوب العمق أولًا (depth-first).
* [`observeUsing`](#observeusing) و [`unobserveUsing`](#unobserveusing) تربطان نسخ `IntersectionObserver` أو `ResizeObserver` وتفصلانها.
* [`getClientRects`](#getclientrects) تُرجع المستطيلات المحيطة بجميع أبناء DOM من المستوى الأول.
* [`getRootNode`](#getrootnode) تُرجع العقدة (node) الجذر للأب الخاص بالـ Fragment.
* [`compareDocumentPosition`](#comparedocumentposition) تقارن موضع الـ Fragment بموضع عقدة أخرى.
* [`scrollIntoView`](#scrollintoview) تمرّر أبناء الـ Fragment إلى مجال الرؤية.

---

#### `addEventListener(type, listener, options?)` {/*addeventlistener*/}

تضيف مستمع حدث (event) إلى جميع أبناء (child) DOM من المستوى الأول في الـ Fragment.

```js
fragmentRef.current.addEventListener('click', handleClick);
```

##### المعاملات {/*addeventlistener-parameters*/}

* `type`: سلسلة نصية (string) تمثل نوع الحدث (event) المراد الاستماع إليه (مثل `'click'` و `'focus'`).
* `listener`: دالة (function) معالج الحدث (event handler).
* **اختياري** `options`: كائن (object) خيارات أو قيمة منطقية للالتقاط (capture)، تطابق [الـ API الخاص بـ `addEventListener` في الـ DOM.](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener)

##### القيمة المُرجعة {/*addeventlistener-returns*/}

لا تُرجع `addEventListener` شيئًا (`undefined`).

---

#### `removeEventListener(type, listener, options?)` {/*removeeventlistener*/}

تزيل مستمع حدث (event) من جميع أبناء (child) DOM من المستوى الأول في الـ Fragment.

```js
fragmentRef.current.removeEventListener('click', handleClick);
```

##### المعاملات {/*removeeventlistener-parameters*/}

* `type`: السلسلة النصية (string) لنوع الحدث (event).
* `listener`: دالة (function) معالج الحدث (event handler) المراد إزالتها.
* **اختياري** `options`: كائن (object) خيارات أو قيمة منطقية، تطابق [الـ API الخاص بـ `removeEventListener` في الـ DOM.](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/removeEventListener)

##### القيمة المُرجعة {/*removeeventlistener-returns*/}

لا تُرجع `removeEventListener` شيئًا (`undefined`).

---

#### `dispatchEvent(event)` {/*dispatchevent*/}

ترسل حدثًا (event) على الـ Fragment. يُستدعى مستمعو الأحداث المضافون، ويمكن أن ينتشر الحدث إلى عقدة DOM الأب (parent) للـ Fragment.

```js
fragmentRef.current.dispatchEvent(new Event('custom', { bubbles: true }));
```

##### المعاملات {/*dispatchevent-parameters*/}

* `event`: كائن (object) [`Event`](https://developer.mozilla.org/en-US/docs/Web/API/Event) المراد إرساله. إذا كانت `bubbles` تساوي `true`، فسينتشر الحدث (event) إلى عقدة (node) DOM الأب (parent) للـ Fragment.

##### القيمة المُرجعة {/*dispatchevent-returns*/}

`true` إذا لم يُلغَ الحدث (event)، و `false` إذا استُدعيت `preventDefault()`.

---

#### `focus(options?)` {/*focus*/}

تنقل التركيز إلى أول عقدة (node) DOM قابلة للتركيز في الـ Fragment. وعلى عكس استدعاء `element.focus()` على عنصر (element) DOM، تبحث هذه الدالة في *جميع* الأبناء (child) المتداخلين بأسلوب العمق أولًا حتى تجد عنصرًا قابلًا للتركيز، وليس في العنصر نفسه أو أبنائه المباشرين فقط.

```js
fragmentRef.current.focus();
```

##### المعاملات {/*focus-parameters*/}

* **اختياري** `options`: كائن (object) [`FocusOptions`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#options) (مثل `{ preventScroll: true }`).

##### القيمة المُرجعة {/*focus-returns*/}

لا تُرجع `focus` شيئًا (`undefined`).

---

#### `focusLast(options?)` {/*focuslast*/}

تنقل التركيز إلى آخر عقدة (node) DOM قابلة للتركيز في الـ Fragment. تبحث في الأبناء (child) المتداخلين بأسلوب العمق أولًا، ثم تمرّ عليهم بترتيب عكسي.

```js
fragmentRef.current.focusLast();
```

##### المعاملات {/*focuslast-parameters*/}

* **اختياري** `options`: كائن (object) [`FocusOptions`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#options).

##### القيمة المُرجعة {/*focuslast-returns*/}

لا تُرجع `focusLast` شيئًا (`undefined`).

---

#### `blur()` {/*blur*/}

تزيل التركيز عن العنصر (element) النشط إذا كان داخل الـ Fragment. وإذا لم يكن `document.activeElement` داخل الـ Fragment، فلا تفعل `blur` شيئًا.

```js
fragmentRef.current.blur();
```

##### القيمة المُرجعة {/*blur-returns*/}

لا تُرجع `blur` شيئًا (`undefined`).

---

#### `observeUsing(observer)` {/*observeusing*/}

تبدأ مراقبة جميع أبناء (child) DOM من المستوى الأول في الـ Fragment باستخدام المراقب (observer) المُقدَّم.

```js
const observer = new IntersectionObserver(callback, options);
fragmentRef.current.observeUsing(observer);
```

##### المعاملات {/*observeusing-parameters*/}

* `observer`: نسخة من [`IntersectionObserver`](https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver) أو [`ResizeObserver`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver).

##### القيمة المُرجعة {/*observeusing-returns*/}

لا تُرجع `observeUsing` شيئًا (`undefined`).

---

#### `unobserveUsing(observer)` {/*unobserveusing*/}

تتوقف عن مراقبة أبناء (child) DOM للـ Fragment باستخدام المراقب المحدد.

```js
fragmentRef.current.unobserveUsing(observer);
```

##### المعاملات {/*unobserveusing-parameters*/}

* `observer`: نسخة `IntersectionObserver` أو `ResizeObserver` نفسها التي مُرّرت سابقًا إلى [`observeUsing`](#observeusing).

##### القيمة المُرجعة {/*unobserveusing-returns*/}

لا تُرجع `unobserveUsing` شيئًا (`undefined`).

---

#### `getClientRects()` {/*getclientrects*/}

تُرجع مصفوفة (array) مسطّحة من كائنات (object) [`DOMRect`](https://developer.mozilla.org/en-US/docs/Web/API/DOMRect) تمثل المستطيلات المحيطة بجميع أبناء (child) DOM من المستوى الأول.

```js
const rects = fragmentRef.current.getClientRects();
```

##### القيمة المُرجعة {/*getclientrects-returns*/}

مصفوفة `Array<DOMRect>` تحتوي على المستطيلات المحيطة بجميع الأبناء (child).

---

#### `getRootNode(options?)` {/*getrootnode*/}

تُرجع العقدة (node) الجذر التي تحتوي على عقدة DOM الأب (parent) للـ Fragment، وتطابق سلوك [`Node.getRootNode()`](https://developer.mozilla.org/en-US/docs/Web/API/Node/getRootNode).

```js
const root = fragmentRef.current.getRootNode();
```

##### المعاملات {/*getrootnode-parameters*/}

* **اختياري** `options`: كائن (object) له خاصية (property) منطقية `composed`، يطابق [الـ API الخاص بـ `getRootNode` في الـ DOM.](https://developer.mozilla.org/en-US/docs/Web/API/Node/getRootNode#options)

##### القيمة المُرجعة {/*getrootnode-returns*/}

`Document` أو `ShadowRoot`، أو `FragmentInstance` نفسه إذا لم توجد عقدة (node) DOM أب (parent).

---

#### `compareDocumentPosition(otherNode)` {/*comparedocumentposition*/}

تقارن موضع الـ Fragment في المستند بموضع عقدة (node) أخرى، وتُرجع قناع بتات (bitmask) يطابق سلوك [`Node.compareDocumentPosition()`](https://developer.mozilla.org/en-US/docs/Web/API/Node/compareDocumentPosition).

```js
const position = fragmentRef.current.compareDocumentPosition(otherElement);
```

##### المعاملات {/*comparedocumentposition-parameters*/}

* `otherNode`: عقدة (node) DOM المراد المقارنة بها.

##### القيمة المُرجعة {/*comparedocumentposition-returns*/}

قناع بتات من [أعلام الموضع](https://developer.mozilla.org/en-US/docs/Web/API/Node/compareDocumentPosition#return_value). تتضمن النتيجة `Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC` في حالة الـ Fragments الفارغة والـ Fragments التي يعمل React render لأبنائها عبر [portal](/reference/react-dom/createPortal).

---

#### `scrollIntoView(alignToTop?)` {/*scrollintoview*/}

تمرّر أبناء (child) الـ Fragment إلى مجال الرؤية. عندما تكون `alignToTop` تساوي `true` أو محذوفة، يكون التمرير بمحاذاة أول ابن مع أعلى العنصر الأب (parent) القابل للتمرير. وعندما تكون `alignToTop` تساوي `false`، يكون التمرير بمحاذاة آخر ابن مع الأسفل.

```js
fragmentRef.current.scrollIntoView();
```

##### المعاملات {/*scrollintoview-parameters*/}

* **اختياري** `alignToTop`: قيمة منطقية. إذا كانت `true` (الافتراضي)، فتمرّر أول ابن (child) إلى أعلى المنطقة القابلة للتمرير. وإذا كانت `false`، فتمرّر آخر ابن إلى الأسفل. وعلى عكس [`Element.scrollIntoView()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView)، لا تقبل هذه الدالة كائن `ScrollIntoViewOptions`.

##### القيمة المُرجعة {/*scrollintoview-returns*/}

لا تُرجع `scrollIntoView` شيئًا (`undefined`).

##### محاذير {/*scrollintoview-caveats*/}

* لا تقبل `scrollIntoView` كائن (object) خيارات. وتمريره يرمي خطأً. استخدم القيمة المنطقية `alignToTop` بدلًا منه.
* عندما لا يكون للـ Fragment أبناء (child)، تمرّر `scrollIntoView` أقرب شقيق أو أب (parent) إلى مجال الرؤية كبديل.

---

#### محاذير `FragmentInstance` {/*fragmentinstance-caveats*/}

* الدوال التي تستهدف الأبناء (child) (مثل `addEventListener` و `observeUsing` و `getClientRects`) تعمل على *أبناء المضيف (DOM) من المستوى الأول* للـ Fragment. ولا تستهدف مباشرةً الأبناء المتداخلين داخل عنصر (element) DOM آخر.
* تبحث `focus` و `focusLast` في الأبناء المتداخلين بأسلوب العمق أولًا عن العناصر القابلة للتركيز، بخلاف دوال الأحداث (event) والمراقبين التي تستهدف أبناء المضيف من المستوى الأول فقط.
* لا تعمل `observeUsing` على العقد (node) النصية. يسجّل React تحذيرًا أثناء التطوير إذا كان الـ Fragment لا يحتوي إلا على أبناء نصيين.
* لا يطبّق React مستمعي الأحداث المضافين عبر `addEventListener` على أشجار (tree) [`<Activity>`](/reference/react/Activity) المخفية. وعندما يتحول حدّ `Activity` من الإخفاء إلى الظهور، يُطبَّق المستمعون تلقائيًا.
* يحصل كل ابن DOM من المستوى الأول لـ Fragment له `ref` على الخاصية `reactFragments`، وهي `Set<FragmentInstance>` تحتوي على جميع نسخ Fragment التي تملك العنصر. وهذا يتيح [تخزين مراقب مشترك مؤقتًا](#caching-global-intersection-observer) عبر عدة Fragments.

---

## الاستخدام {/*usage*/}

### إرجاع عدة عناصر {/*returning-multiple-elements*/}

استخدم `Fragment`، أو الصياغة المكافئة `<>...</>`، لتجميع عدة عناصر (element) معًا. يمكنك استخدامه لوضع عدة عناصر في أي مكان يمكن أن يوضع فيه عنصر واحد. فمثلًا، لا يمكن للـ component أن يُرجع إلا عنصرًا واحدًا، لكن باستخدام Fragment يمكنك تجميع عدة عناصر معًا ثم إرجاعها كمجموعة:

```js {3,6}
function Post() {
  return (
    <>
      <PostTitle />
      <PostBody />
    </>
  );
}
```

الـ Fragments مفيدة لأن تجميع العناصر بها لا يؤثر على التخطيط أو الأنماط، بخلاف ما لو غلّفت العناصر بحاوية أخرى مثل عنصر DOM. وإذا فحصت هذا المثال بأدوات المتصفح، فسترى أن جميع عقد (node) DOM من نوع `<h1>` و `<article>` تظهر كأشقاء دون أغلفة حولها:

<Sandpack>

```js
export default function Blog() {
  return (
    <>
      <Post title="An update" body="It's been a while since I posted..." />
      <Post title="My new blog" body="I am starting a new blog!" />
    </>
  )
}

function Post({ title, body }) {
  return (
    <>
      <PostTitle title={title} />
      <PostBody body={body} />
    </>
  );
}

function PostTitle({ title }) {
  return <h1>{title}</h1>
}

function PostBody({ body }) {
  return (
    <article>
      <p>{body}</p>
    </article>
  );
}
```

</Sandpack>

<DeepDive>

#### كيف تكتب Fragment دون الصياغة الخاصة؟ {/*how-to-write-a-fragment-without-the-special-syntax*/}

المثال أعلاه مكافئ لاستيراد `Fragment` من React:

```js {1,5,8}
import { Fragment } from 'react';

function Post() {
  return (
    <Fragment>
      <PostTitle />
      <PostBody />
    </Fragment>
  );
}
```

عادةً لن تحتاج إلى هذا إلا إذا أردت [تمرير `key` إلى `Fragment`.](#rendering-a-list-of-fragments)

</DeepDive>

---

### إسناد عدة عناصر إلى متغير {/*assigning-multiple-elements-to-a-variable*/}

مثل أي عنصر (element) آخر، يمكنك إسناد عناصر Fragment إلى متغيرات (variable) وتمريرها كـ props، وهكذا:

```js
function CloseDialog() {
  const buttons = (
    <>
      <OKButton />
      <CancelButton />
    </>
  );
  return (
    <AlertDialog buttons={buttons}>
      Are you sure you want to leave this page?
    </AlertDialog>
  );
}
```

---

### تجميع العناصر مع النص {/*grouping-elements-with-text*/}

يمكنك استخدام `Fragment` لتجميع النص مع الـ components:

```js
function DateRangePicker({ start, end }) {
  return (
    <>
      From
      <DatePicker date={start} />
      to
      <DatePicker date={end} />
    </>
  );
}
```

---

### عمل render لقائمة من الـ Fragments {/*rendering-a-list-of-fragments*/}

هذه حالة تحتاج فيها إلى كتابة `Fragment` صراحةً بدلًا من الصياغة `<></>`. عندما [تعمل render لعدة عناصر (element) في حلقة](/learn/rendering-lists)، تحتاج إلى إسناد `key` إلى كل عنصر. وإذا كانت العناصر داخل الحلقة Fragments، فعليك استخدام صياغة عنصر JSX العادية لتوفير السمة `key`:

```js {3,6}
function Blog() {
  return posts.map(post =>
    <Fragment key={post.id}>
      <PostTitle title={post.title} />
      <PostBody body={post.body} />
    </Fragment>
  );
}
```

يمكنك فحص الـ DOM للتحقق من عدم وجود عناصر غلاف حول أبناء (child) الـ Fragment:

<Sandpack>

```js
import { Fragment } from 'react';

const posts = [
  { id: 1, title: 'An update', body: "It's been a while since I posted..." },
  { id: 2, title: 'My new blog', body: 'I am starting a new blog!' }
];

export default function Blog() {
  return posts.map(post =>
    <Fragment key={post.id}>
      <PostTitle title={post.title} />
      <PostBody body={post.body} />
    </Fragment>
  );
}

function PostTitle({ title }) {
  return <h1>{title}</h1>
}

function PostBody({ body }) {
  return (
    <article>
      <p>{body}</p>
    </article>
  );
}
```

</Sandpack>

---

### إضافة مستمعي الأحداث دون عنصر غلاف {/*adding-event-listeners-without-wrapper*/}

تتيح لك الـ refs الخاصة بالـ Fragment إضافة مستمعي أحداث (event) إلى مجموعة عناصر (element) دون إضافة عقدة (node) DOM غلاف. استخدم [الـ ref callback](/reference/react-dom/components/common#ref-callback) لربط المستمعين وتنظيفهم:

<Sandpack>

```js
import { Fragment, useState, useRef, useEffect } from 'react';

function ClickableFragment({ children, onClick }) {
  const fragmentRef = useRef(null);
  useEffect(() => {
    const fragmentInstance = fragmentRef.current;
    if (fragmentInstance === null) {
      return;
    }
    fragmentInstance.addEventListener('click', onClick);
    return () => {
      fragmentInstance.removeEventListener(
        'click',
        onClick
      );
    };
  }, [onClick])
  return (
    <Fragment ref={fragmentRef}>
      {children}
    </Fragment>
  );
}

export default function App() {
  const [clicks, setClicks] = useState(0);

  return (
    <>
      <p>Total clicks: {clicks}</p>
      <ClickableFragment onClick={() => {
        setClicks(c => c + 1);
      }}>
        <button>Button A</button>
        <button>Button B</button>
        <button>Button C</button>
      </ClickableFragment>
    </>
  );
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

يطبّق استدعاء `addEventListener` المستمع على كل ابن (child) DOM من المستوى الأول في الـ Fragment. وعندما تُضاف الأبناء أو تُزال ديناميكيًا، يضيف `FragmentInstance` المستمع أو يزيله تلقائيًا.

<DeepDive>

#### أي الأبناء يستهدفها الـ ref الخاص بالـ Fragment؟ {/*which-children-does-a-fragment-ref-target*/}

يستهدف `FragmentInstance` **أبناء (child) المضيف (DOM) من المستوى الأول** للـ Fragment. لنأخذ هذه الشجرة (tree):

```js
<Fragment ref={ref}>
  <div id="A" />
  <Wrapper>
    <div id="B">
      <div id="C" />
    </div>
  </Wrapper>
  <div id="D" />
</Fragment>
```

`Wrapper` هو component في React، لذا ينظر `FragmentInstance` عبره للعثور على عقد (node) DOM. الأبناء المستهدفون هم `A` و `B` و `D`. أما `C` فلا يُستهدف لأنه متداخل داخل عنصر (element) DOM `B`.

تعمل دوال مثل `addEventListener` و `observeUsing` و `getClientRects` على أبناء DOM من المستوى الأول هؤلاء. أما `focus` و `focusLast` فتختلفان، إذ تبحثان في *جميع* الأبناء المتداخلين بأسلوب العمق أولًا للعثور على العناصر القابلة للتركيز.

</DeepDive>

---

### إدارة التركيز عبر مجموعة عناصر {/*managing-focus-across-elements*/}

توفر الـ refs الخاصة بالـ Fragment الدوال `focus` و `focusLast` و `blur` التي تعمل عبر جميع عقد (node) DOM داخل الـ Fragment:

<Sandpack>

```js
import { Fragment, useRef } from 'react';

function FormFields({ children }) {
  const fragmentRef = useRef(null);

  return (
    <>
      <div className="buttons">
        <button onClick={() => {
          fragmentRef.current.focus();
        }}>
          Focus first
        </button>
        <button onClick={() => {
          fragmentRef.current.focusLast();
        }}>
          Focus last
        </button>
        <button onClick={() => {
          fragmentRef.current.blur();
        }}>
          Blur
        </button>
      </div>
      <Fragment ref={fragmentRef}>
        {children}
      </Fragment>
    </>
  );
}

// Even though the inputs are deeply nested,
// focus() searches depth-first to find them.
export default function App() {
  return (
    <FormFields>
      <fieldset>
        <legend>Shipping</legend>
        <label>
          Street: <input name="street" />
        </label>
        <label>
          City: <input name="city" />
        </label>
      </fieldset>
    </FormFields>
  );
}
```

```css
.buttons {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

label {
  display: inline-block;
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

ينقل استدعاء `focus()` التركيز إلى حقل الإدخال `street`، رغم أنه متداخل داخل `<fieldset>` و `<label>`. تبحث `focus()` بأسلوب العمق أولًا في جميع الأبناء (child) المتداخلين، وليس في الأبناء المباشرين للـ Fragment فقط. وتفعل `focusLast()` الشيء نفسه بترتيب عكسي، وتزيل `blur()` التركيز إذا كان العنصر (element) الذي عليه التركيز حاليًا داخل الـ Fragment.

---

### تمرير مجموعة عناصر إلى مجال الرؤية {/*scrolling-group-into-view*/}

استخدم `scrollIntoView` لتمرير أبناء (child) Fragment إلى مجال الرؤية دون عنصر (element) غلاف. مرّر `true`، أو احذف الوسيط (argument)، لتمرير أول ابن إلى الأعلى. ومرّر `false` لتمرير آخر ابن إلى الأسفل:

<Sandpack>

```js
import { Fragment, useRef } from 'react';

function ScrollableSection({ children }) {
  const fragmentRef = useRef(null);

  return (
    <>
      <div className="buttons">
        <button onClick={() => {
          fragmentRef.current.scrollIntoView();
        }}>
          Scroll to top
        </button>
        <button onClick={() => {
          fragmentRef.current.scrollIntoView(false);
        }}>
          Scroll to bottom
        </button>
      </div>
      <div className="container">
        <Fragment ref={fragmentRef}>
          {children}
        </Fragment>
      </div>
    </>
  );
}

const items = [];
for (let i = 1; i <= 25; i++) {
  items.push('Item ' + i);
}

export default function App() {
  return (
    <ScrollableSection>
      <h3>Section Start</h3>
      {items.map((item) => (
        <p key={item}>{item}</p>
      ))}
      <h3>Section End</h3>
    </ScrollableSection>
  );
}
```

```css
.buttons {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

.container {
  height: 200px;
  overflow-y: auto;
  border: 2px solid #c4c4c4;
  border-radius: 4px;
  padding: 10px;
}

h3 {
  margin: 4px 0;
  /* Padding to handle offset of global sticky nav when scrolling for example */
  padding-top: 4em;
  color: #1a73e8;
}

p {
  margin: 4px 0;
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

### مراقبة الظهور دون عنصر غلاف {/*observing-visibility-without-wrapper*/}

استخدم `observeUsing` لربط `IntersectionObserver` بجميع أبناء DOM من المستوى الأول في Fragment. وهذا يتيح لك تتبع الظهور دون أن تضطر الـ components الأبناء (child) إلى كشف الـ `ref`s الخاصة بها ودون إضافة عنصر (element) غلاف:

<Sandpack>

```js
import {
  Fragment,
  useRef,
  useLayoutEffect,
  useState,
} from 'react';
import Card from './Card';

function VisibleGroup({ onVisibilityChange, children }) {
  const fragmentRef = useRef(null);

  useLayoutEffect(() => {
    const visibleElements = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            visibleElements.add(e.target);
          } else {
            visibleElements.delete(e.target);
          }
        });
        onVisibilityChange(visibleElements.size > 0);
      }
    );
    const fragmentInstance = fragmentRef.current;
    fragmentInstance.observeUsing(observer);
    return () => {
      fragmentInstance.unobserveUsing(observer);
    };
  }, [onVisibilityChange]);

  return (
    <Fragment ref={fragmentRef}>
      {children}
    </Fragment>
  );
}

export default function App() {
  const [isVisible, setIsVisible] = useState(true);

  return (
    <div className={isVisible ? 'page visible' : 'page'}>
      <div className="filler">Scroll down</div>
      <VisibleGroup onVisibilityChange={setIsVisible}>
        <Card title="First section" />
        <Card title="Second section" />
      </VisibleGroup>
      <div className="filler">Scroll up</div>
    </div>
  );
}
```

```css
.page {
  transition: background 0.3s;
}

.page.visible {
  background: #d4edda;
}

.filler {
  height: 500px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #aaa;
  font-size: 14px;
}

.card {
  padding: 16px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  margin: 8px 16px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
  font-weight: 600;
  font-size: 14px;
}
```

```js src/Card.js hidden
export default function Card({ title }) {
  return <div className="card">{title}</div>;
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

### تخزين IntersectionObserver عام مؤقتًا {/*caching-global-intersection-observer*/}

من تحسينات الأداء الشائعة للمواقع التي فيها مراقبون كثيرون مشاركة IntersectionObserver واحد لكل إعداد، وتوجيه مُدخلاته إلى الـ callbacks الصحيحة بحسب العنصر (element) الذي حدث له التقاطع. وتدعم الـ refs الخاصة بالـ Fragment هذا النمط نفسه عبر الخاصية (property) `reactFragments`.

لكل ابن (child) DOM من المستوى الأول في Fragment له `ref` الخاصية `reactFragments`: وهي `Set` من كائنات `FragmentInstance` التي تحتوي ذلك العنصر. وعندما يُطلَق المراقب المشترك، يمكنك استخدام هذه الخاصية لمعرفة أي `FragmentInstance` يملك العنصر المتقاطع وتشغيل الـ callbacks الصحيحة.

<Sandpack>

```js src/App.js active
import { useState, useCallback } from 'react';
import ObservedGroup from './ObservedGroup';
import Card from './Card';

export default function App() {
  const [bgColor, setBgColor] = useState(null);

  const onGreen = useCallback((entry) => {
    if (entry.isIntersecting) {
      setBgColor('#d4edda');
    }
  }, []);

  const onBlue = useCallback((entry) => {
    if (entry.isIntersecting) {
      setBgColor('#cce5ff');
    }
  }, []);

  return (
    <div className="page" style={{
      background: bgColor || 'white',
    }}>
      <div className="filler">Scroll down</div>
      <ObservedGroup onIntersection={onGreen}>
        <Card title="Green section" className="green" />
      </ObservedGroup>
      <div className="filler" />
      <ObservedGroup onIntersection={onBlue}>
        <Card title="Blue section" className="blue" />
      </ObservedGroup>
      <div className="filler">Scroll up</div>
    </div>
  );
}
```

```js src/ObservedGroup.js
import {
  Fragment,
  useRef,
  useLayoutEffect,
} from 'react';

const callbackMap = new WeakMap();
const observerCache = new Map();

function getOptionsKey(options) {
  const root = options?.root ?? null;
  const rootMargin = options?.rootMargin ?? '0px';
  const threshold = options?.threshold ?? 0;
  return `${rootMargin}|${threshold}`;
}

function getSharedObserver(
  fragmentInstance,
  onIntersection,
  options,
) {
  // Register this callback for the
  // fragment instance.
  const existing =
    callbackMap.get(fragmentInstance);
  callbackMap.set(
    fragmentInstance,
    existing
      ? [...existing, onIntersection]
      : [onIntersection],
  );

  const key = getOptionsKey(options);
  if (observerCache.has(key)) {
    return observerCache.get(key);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        // Look up which FragmentInstances own
        // this element.
        const fragmentInstances =
          entry.target.reactFragments;
        if (fragmentInstances) {
          for (const inst of fragmentInstances) {
            const callbacks =
              callbackMap.get(inst) || [];
            callbacks.forEach(cb => cb(entry));
          }
        }
      }
    },
    options,
  );

  observerCache.set(key, observer);
  return observer;
}

export default function ObservedGroup({
  onIntersection,
  options,
  children,
}) {
  const fragmentRef = useRef(null);

  useLayoutEffect(() => {
    const fragmentInstance = fragmentRef.current;
    const observer = getSharedObserver(
      fragmentInstance,
      onIntersection,
      options,
    );
    fragmentInstance.observeUsing(observer);
    return () => {
      fragmentInstance.unobserveUsing(observer);
      callbackMap.delete(fragmentInstance);
    };
  }, [onIntersection, options]);

  return (
    <Fragment ref={fragmentRef}>
      {children}
    </Fragment>
  );
}
```

```css
.page {
  transition: background 0.3s;
}

.filler {
  height: 500px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #aaa;
  font-size: 14px;
}

.card {
  padding: 16px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  margin: 0 16px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
  font-weight: 600;
  font-size: 14px;
}

.card.green {
  border-left: 3px solid #28a745;
}

.card.blue {
  border-left: 3px solid #007bff;
}
```

```js src/Card.js hidden
export default function Card({ title, className }) {
  return <div className={'card' + (className ? ' ' + className : '')}>{title}</div>;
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

تعيد عدة components من `ObservedGroup` بالخيارات نفسها استخدام `IntersectionObserver` واحد. وعندما يُمرَّر أي من القسمين إلى مجال الرؤية، يُطلَق المراقب المشترك ويستخدم `reactFragments` لتوجيه المُدخل إلى الـ callback الصحيح.
