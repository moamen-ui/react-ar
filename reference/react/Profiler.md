---
title: <Profiler>
---

<Intro>

يتيح لك `<Profiler>` قياس أداء الـ render لشجرة (tree) React برمجيًا.

```js
<Profiler id="App" onRender={onRender}>
  <App />
</Profiler>
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<Profiler>` {/*profiler*/}

غلّف شجرة (tree) من الـ components داخل `<Profiler>` لقياس أداء الـ render الخاص بها.

```js
<Profiler id="App" onRender={onRender}>
  <App />
</Profiler>
```

#### الـ props {/*props*/}

* `id`: سلسلة نصية (string) تحدد الجزء من واجهة المستخدم الذي تقيس أداءه.
* `onRender`: [الـ callback `onRender`](#onrender-callback) الذي يستدعيه React في كل مرة تتحدّث فيها الـ components داخل الشجرة (tree) المقيسة. ويستقبل معلومات عمّا عمل له React render وعن الوقت الذي استغرقه.

#### محاذير {/*caveats*/}

* يضيف القياس بعض الكلفة الإضافية، لذلك **هو معطَّل افتراضيًا في نسخة الإنتاج.** ولإجراء القياس في الإنتاج، عليك تفعيل [نسخة إنتاج خاصة مفعَّل فيها القياس.](/reference/dev-tools/react-performance-tracks#using-profiling-builds)

---

### الـ callback `onRender` {/*onrender-callback*/}

يستدعي React الـ callback `onRender` ويمرر إليه معلومات عمّا عمل له render.

```js
function onRender(id, phase, actualDuration, baseDuration, startTime, commitTime) {
  // Aggregate or log render timings...
}
```

#### المعاملات {/*onrender-parameters*/}

* `id`: السلسلة النصية (string) الموجودة في الـ prop `id` لشجرة (tree) `<Profiler>` التي عمل لها React commit للتو. يتيح لك ذلك معرفة أي جزء من الشجرة عمل له commit إذا كنت تستخدم عدة Profilers.
* `phase`: إما `"mount"` أو `"update"` أو `"nested-update"`. يتيح لك ذلك معرفة ما إذا كان React قد عمل mount للشجرة للتو لأول مرة، أم عمل لها re-render بسبب تغيّر في الـ props أو الحالة (state) أو الـ Hooks.
* `actualDuration`: عدد الميلي ثانية التي استُغرقت في عمل render لـ `<Profiler>` وكل ما تحته في الشجرة للتحديث الحالي. يدل ذلك على مدى استفادة الشجرة الفرعية من الـ memoization (مثل [`memo`](/reference/react/memo) و[`useMemo`](/reference/react/useMemo)). والمثالي أن تنخفض هذه القيمة انخفاضًا كبيرًا بعد الـ mount الأول، لأن كثيرًا من الـ components التي تحته لن تحتاج إلى re-render إلا إذا تغيّرت الـ props الخاصة بها.
* `baseDuration`: عدد الميلي ثانية التي تقدّر الوقت اللازم لعمل re-render لشجرة `<Profiler>` الفرعية كاملةً دون أي تحسينات. تُحسب بجمع أحدث مدد الـ render لكل component في الشجرة. وتقدّر هذه القيمة كلفة الـ render في أسوأ الحالات (مثل الـ mount الأول أو شجرة بلا memoization). قارن `actualDuration` بها لمعرفة ما إذا كان الـ memoization يعمل.
* `startTime`: طابع زمني رقمي لوقت بدء React عمل render للتحديث الحالي.
* `commitTime`: طابع زمني رقمي لوقت عمل React commit للتحديث الحالي. تُشارَك هذه القيمة بين جميع الـ Profilers في الـ commit نفسه، مما يتيح تجميعها إذا رغبت.

---

## الاستخدام {/*usage*/}

### قياس أداء الـ render برمجيًا {/*measuring-rendering-performance-programmatically*/}

غلّف شجرة (tree) React بالـ component `<Profiler>` لقياس أداء الـ render الخاص بها.

```js {2,4}
<App>
  <Profiler id="Sidebar" onRender={onRender}>
    <Sidebar />
  </Profiler>
  <PageContent />
</App>
```

يتطلب اثنين من الـ props: الـ prop `id` وهو سلسلة نصية (string)، والـ callback `onRender` وهو دالة (function) يستدعيها React كلما عمل commit لتحديث في component داخل الشجرة.

<Pitfall>

يضيف القياس بعض الكلفة الإضافية، لذلك **هو معطَّل افتراضيًا في نسخة الإنتاج.** ولإجراء القياس في الإنتاج، عليك تفعيل [نسخة إنتاج خاصة مفعَّل فيها القياس.](/reference/dev-tools/react-performance-tracks#using-profiling-builds)

</Pitfall>

<Note>

يتيح لك `<Profiler>` جمع القياسات برمجيًا. وإذا كنت تبحث عن أداة قياس تفاعلية، فجرّب تبويب Profiler في [React Developer Tools](/learn/react-developer-tools). فهو يوفر وظائف مشابهة على هيئة إضافة للمتصفح.

وستُوسَم الـ components المغلّفة بـ `<Profiler>` أيضًا في [مسارات الـ components (Component tracks)](/reference/dev-tools/react-performance-tracks#components) ضمن مسارات أداء React (React Performance tracks) حتى في نسخ القياس.
وفي نسخ التطوير، تُوسَم جميع الـ components في مسار Components سواء غُلّفت بـ `<Profiler>` أم لا.

</Note>

---

### قياس أجزاء مختلفة من التطبيق {/*measuring-different-parts-of-the-application*/}

يمكنك استخدام عدة components من `<Profiler>` لقياس أجزاء مختلفة من تطبيقك:

```js {5,7}
<App>
  <Profiler id="Sidebar" onRender={onRender}>
    <Sidebar />
  </Profiler>
  <Profiler id="Content" onRender={onRender}>
    <Content />
  </Profiler>
</App>
```

ويمكنك أيضًا تضمين components من `<Profiler>` بعضها داخل بعض:

```js {5,7,9,12}
<App>
  <Profiler id="Sidebar" onRender={onRender}>
    <Sidebar />
  </Profiler>
  <Profiler id="Content" onRender={onRender}>
    <Content>
      <Profiler id="Editor" onRender={onRender}>
        <Editor />
      </Profiler>
      <Preview />
    </Content>
  </Profiler>
</App>
```

مع أن `<Profiler>` component خفيف، فينبغي استخدامه عند الضرورة فقط. فكل استخدام يضيف بعض الكلفة على المعالج والذاكرة في التطبيق.

---
