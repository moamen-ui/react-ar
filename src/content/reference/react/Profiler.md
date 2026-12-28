---
title: <Profiler>
---

<Intro>

يتيح لك `<Profiler>` قياس أداء تصيير شجرة React برمجيًا.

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

غلّف شجرة مكوّنات داخل `<Profiler>` لقياس أداء تصييرها.

```js
<Profiler id="App" onRender={onRender}>
  <App />
</Profiler>
```

#### الخصائص {/*props*/}

* `id`: سلسلة نصية تحدد الجزء من واجهة المستخدم الذي تقيس أداءه.
* `onRender`: [دالة الاستدعاء `onRender`](#onrender-callback) التي يستدعيها React في كل مرة تتحدّث فيها المكوّنات داخل الشجرة المقيسة. وتستقبل معلومات عمّا صُيّر وعن الوقت الذي استغرقه.

#### محاذير {/*caveats*/}

* يضيف القياس بعض الكلفة الإضافية، لذلك **هو معطَّل افتراضيًا في نسخة الإنتاج.** ولإجراء القياس في الإنتاج، عليك تفعيل [نسخة إنتاج خاصة مفعَّل فيها القياس.](/reference/dev-tools/react-performance-tracks#using-profiling-builds)

---

### دالة الاستدعاء `onRender` {/*onrender-callback*/}

يستدعي React دالة الاستدعاء `onRender` الخاصة بك ويمرر إليها معلومات عمّا صُيّر.

```js
function onRender(id, phase, actualDuration, baseDuration, startTime, commitTime) {
  // Aggregate or log render timings...
}
```

#### المعاملات {/*onrender-parameters*/}

* `id`: السلسلة النصية للخاصية `id` الخاصة بشجرة `<Profiler>` التي حدث لها الالتزام (commit) للتو. يتيح لك ذلك معرفة أي جزء من الشجرة حدث له الالتزام إذا كنت تستخدم عدة مكوّنات Profiler.
* `phase`: إما `"mount"` أو `"update"` أو `"nested-update"`. يتيح لك ذلك معرفة ما إذا كانت الشجرة قد رُكّبت للتو لأول مرة، أم أُعيد تصييرها بسبب تغيّر في الخصائص (props) أو الحالة أو الخطّافات.
* `actualDuration`: عدد الميلي ثانية التي استُغرقت في تصيير `<Profiler>` وكل ما تحته في الشجرة للتحديث الحالي. يدل ذلك على مدى استفادة الشجرة الفرعية من حفظ النتائج (memoization) (مثل [`memo`](/reference/react/memo) و[`useMemo`](/reference/react/useMemo)). والمثالي أن تنخفض هذه القيمة انخفاضًا كبيرًا بعد التركيب الأول، لأن كثيرًا من المكوّنات التي تحته لن تحتاج إلى إعادة التصيير إلا إذا تغيّرت خصائصها.
* `baseDuration`: عدد الميلي ثانية التي تقدّر الوقت اللازم لإعادة تصيير شجرة `<Profiler>` الفرعية كاملةً دون أي تحسينات. تُحسب بجمع أحدث مدد التصيير لكل مكوّن في الشجرة. وتقدّر هذه القيمة كلفة التصيير في أسوأ الحالات (مثل التركيب الأول أو شجرة بلا حفظ للنتائج). قارن `actualDuration` بها لمعرفة ما إذا كان حفظ النتائج يعمل.
* `startTime`: طابع زمني رقمي لوقت بدء React تصيير التحديث الحالي.
* `commitTime`: طابع زمني رقمي لوقت التزام React بالتحديث الحالي. تُشارَك هذه القيمة بين جميع مكوّنات Profiler في الالتزام نفسه، مما يتيح تجميعها إذا رغبت.

---

## الاستخدام {/*usage*/}

### قياس أداء التصيير برمجيًا {/*measuring-rendering-performance-programmatically*/}

غلّف شجرة React بالمكوّن `<Profiler>` لقياس أداء تصييرها.

```js {2,4}
<App>
  <Profiler id="Sidebar" onRender={onRender}>
    <Sidebar />
  </Profiler>
  <PageContent />
</App>
```

يتطلب خاصيتين: `id` (سلسلة نصية) ودالة الاستدعاء `onRender` (دالة) التي يستدعيها React كلما حدث "التزام" (commit) بتحديث لمكوّن داخل الشجرة.

<Pitfall>

يضيف القياس بعض الكلفة الإضافية، لذلك **هو معطَّل افتراضيًا في نسخة الإنتاج.** ولإجراء القياس في الإنتاج، عليك تفعيل [نسخة إنتاج خاصة مفعَّل فيها القياس.](/reference/dev-tools/react-performance-tracks#using-profiling-builds)

</Pitfall>

<Note>

يتيح لك `<Profiler>` جمع القياسات برمجيًا. وإذا كنت تبحث عن أداة قياس تفاعلية، فجرّب تبويب Profiler في [React Developer Tools](/learn/react-developer-tools). فهو يوفر وظائف مشابهة على هيئة إضافة للمتصفح.

وستُوسَم المكوّنات المغلّفة بـ `<Profiler>` أيضًا في [مسارات المكوّنات (Component tracks)](/reference/dev-tools/react-performance-tracks#components) ضمن مسارات أداء React (React Performance tracks) حتى في نسخ القياس.
وفي نسخ التطوير، تُوسَم جميع المكوّنات في مسار Components سواء غُلّفت بـ `<Profiler>` أم لا.

</Note>

---

### قياس أجزاء مختلفة من التطبيق {/*measuring-different-parts-of-the-application*/}

يمكنك استخدام عدة مكوّنات `<Profiler>` لقياس أجزاء مختلفة من تطبيقك:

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

ويمكنك أيضًا تضمين مكوّنات `<Profiler>` بعضها داخل بعض:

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

مع أن `<Profiler>` مكوّن خفيف، فينبغي استخدامه عند الضرورة فقط. فكل استخدام يضيف بعض الكلفة على المعالج والذاكرة في التطبيق.

---
