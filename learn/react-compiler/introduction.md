---
title: مقدمة
---

<Intro>
React Compiler أداة جديدة تعمل وقت البناء (build time) وتحسّن تطبيق React تلقائيًا. وهي تعمل مع JavaScript العادية وتفهم [قواعد React](/reference/rules)، لذلك لا تحتاج إلى إعادة كتابة أي شيفرة لاستخدامها.
</Intro>

<YouWillLearn>

* ماذا يفعل React Compiler
* كيف تبدأ باستخدام المصرّف (compiler)
* استراتيجيات التبنّي التدريجي
* تصحيح الأخطاء واستكشافها وإصلاحها عند حدوث مشكلات
* استخدام المصرّف في مكتبة React الخاصة بك

</YouWillLearn>

## ماذا يفعل React Compiler؟ {/*what-does-react-compiler-do*/}

يحسّن React Compiler تطبيق React الخاص بك تلقائيًا وقت البناء. غالبًا ما يكون React سريعًا بما يكفي دون تحسين، لكنك تحتاج أحيانًا إلى عمل memoize للـ components والقيم يدويًا للحفاظ على استجابة تطبيقك. وهذا الـ memoization اليدوي مرهق وسهل الخطأ ويضيف شيفرة إضافية يجب صيانتها. أما React Compiler فيجري هذا التحسين نيابةً عنك تلقائيًا، فيعفيك من هذا العبء الذهني لتركّز على بناء الميزات.

### قبل React Compiler {/*before-react-compiler*/}

من دون المصرّف (compiler)، تحتاج إلى عمل memoize للـ components والقيم يدويًا لتحسين عمليات الـ re-render:

```js
import { useMemo, useCallback, memo } from 'react';

const ExpensiveComponent = memo(function ExpensiveComponent({ data, onClick }) {
  const processedData = useMemo(() => {
    return expensiveProcessing(data);
  }, [data]);

  const handleClick = useCallback((item) => {
    onClick(item.id);
  }, [onClick]);

  return (
    <div>
      {processedData.map(item => (
        <Item key={item.id} onClick={() => handleClick(item)} />
      ))}
    </div>
  );
});
```


<Note>

في هذا الـ memoization اليدوي خطأ خفي يُبطل الـ memoization:

```js [[2, 1, "() => handleClick(item)"]]
<Item key={item.id} onClick={() => handleClick(item)} />
```

مع أن `handleClick` مغلَّفة بـ `useCallback`، فإن الدالة السهمية (arrow function) `() => handleClick(item)` تنشئ دالة جديدة في كل مرة يعمل فيها React render للـ component. وهذا يعني أن `Item` ستتلقى دائمًا prop `onClick` جديدًا، مما يُبطل الـ memoization.

يستطيع React Compiler تحسين هذا بشكل صحيح مع الدالة السهمية أو بدونها، ويضمن ألا يعمل React re-render للـ component `Item` إلا عندما تتغير `props.onClick`.

</Note>

### بعد React Compiler {/*after-react-compiler*/}

مع React Compiler، تكتب الشيفرة نفسها دون memoization يدوي:

```js
function ExpensiveComponent({ data, onClick }) {
  const processedData = expensiveProcessing(data);

  const handleClick = (item) => {
    onClick(item.id);
  };

  return (
    <div>
      {processedData.map(item => (
        <Item key={item.id} onClick={() => handleClick(item)} />
      ))}
    </div>
  );
}
```

_[اطّلع على هذا المثال في React Compiler Playground](https://playground.react.dev/#N4Igzg9grgTgxgUxALhAMygOzgFwJYSYAEAogB4AOCmYeAbggMIQC2Fh1OAFMEQCYBDHAIA0RQowA2eOAGsiAXwCURYAB1iROITA4iFGBERgwCPgBEhAogF4iCStVoMACoeO1MAcy6DhSgG4NDSItHT0ACwFMPkkmaTlbIi48HAQWFRsAPlUQ0PFMKRlZFLSWADo8PkC8hSDMPJgEHFhiLjzQgB4+eiyO-OADIwQTM0thcpYBClL02xz2zXz8zoBJMqJZBABPG2BU9Mq+BQKiuT2uTJyomLizkoOMk4B6PqX8pSUFfs7nnro3qEapgFCAFEA)_

يطبّق React Compiler الـ memoization الأمثل تلقائيًا، ويضمن ألا يعمل React re-render لتطبيقك إلا عند الضرورة.

<DeepDive>
#### ما نوع الـ memoization الذي يضيفه React Compiler؟ {/*what-kind-of-memoization-does-react-compiler-add*/}

يركّز الـ memoization التلقائي في React Compiler أساسًا على **تحسين أداء التحديث** (عمل re-render للـ components الموجودة)، ولذلك يركّز على حالتَي الاستخدام التاليتين:

1. **تخطّي عمليات الـ re-render المتتالية للـ components**
    * يؤدي عمل re-render لـ `<Parent />` إلى عمل re-render لعدد كبير من الـ components في شجرتها (tree)، مع أن `<Parent />` وحده هو الذي تغيّر
1. **تخطّي الحسابات المكلفة القادمة من خارج React**
    * مثلًا، استدعاء `expensivelyProcessAReallyLargeArrayOfObjects()` داخل الـ component أو الـ Hook الذي يحتاج إلى تلك البيانات

#### تحسين عمليات الـ re-render {/*optimizing-re-renders*/}

يتيح لك React التعبير عن واجهتك بوصفها دالة (function) في حالتها (state) الحالية (وبتحديد أدق: الـ props والحالة والـ context). وفي تنفيذه الحالي، عندما تتغير حالة component، يعمل React re-render لذلك الـ component _وجميع أبنائه (child)_، ما لم تكن قد طبّقت شكلًا من أشكال الـ memoization اليدوي باستخدام `useMemo()` أو `useCallback()` أو `React.memo()`. ففي المثال التالي مثلًا، سيعمل React re-render لـ `<MessageButton>` كلما تغيّرت حالة `<FriendList>`:

```javascript
function FriendList({ friends }) {
  const onlineCount = useFriendOnlineCount();
  if (friends.length === 0) {
    return <NoFriends />;
  }
  return (
    <div>
      <span>{onlineCount} online</span>
      {friends.map((friend) => (
        <FriendListCard key={friend.id} friend={friend} />
      ))}
      <MessageButton />
    </div>
  );
}
```
[_اطّلع على هذا المثال في React Compiler Playground_](https://playground.react.dev/#N4Igzg9grgTgxgUxALhAMygOzgFwJYSYAEAYjHgpgCYAyeYOAFMEWuZVWEQL4CURwADrEicQgyKEANnkwIAwtEw4iAXiJQwCMhWoB5TDLmKsTXgG5hRInjRFGbXZwB0UygHMcACzWr1ABn4hEWsYBBxYYgAeADkIHQ4uAHoAPksRbisiMIiYYkYs6yiqPAA3FMLrIiiwAAcAQ0wU4GlZBSUcbklDNqikusaKkKrgR0TnAFt62sYHdmp+VRT7SqrqhOo6Bnl6mCoiAGsEAE9VUfmqZzwqLrHqM7ubolTVol5eTOGigFkEMDB6u4EAAhKA4HCEZ5DNZ9ErlLIWYTcEDcIA)

يطبّق React Compiler تلقائيًا ما يعادل الـ memoization اليدوي، ويضمن ألا يحدث re-render سوى للأجزاء ذات الصلة من التطبيق عند تغيّر الحالة، وهو ما يُشار إليه أحيانًا بـ"التفاعلية الدقيقة" (fine-grained reactivity). في المثال أعلاه، يحدد React Compiler أن القيمة المُرجعة من `<FriendListCard />` يمكن إعادة استخدامها حتى عندما تتغير `friends`، وأنه يمكنه تفادي إعادة إنشاء JSX هذا _وتفادي_ عمل re-render لـ `<MessageButton>` عندما يتغير العدّاد.

#### يعمل React memoize للحسابات المكلفة أيضًا {/*expensive-calculations-also-get-memoized*/}

يستطيع React Compiler أيضًا عمل memoize للحسابات المكلفة المستخدمة أثناء الـ render تلقائيًا:

```js
// **Not** memoized by React Compiler, since this is not a component or hook
function expensivelyProcessAReallyLargeArrayOfObjects() { /* ... */ }

// Memoized by React Compiler since this is a component
function TableContainer({ items }) {
  // This function call would be memoized:
  const data = expensivelyProcessAReallyLargeArrayOfObjects(items);
  // ...
}
```
[_اطّلع على هذا المثال في React Compiler Playground_](https://playground.react.dev/#N4Igzg9grgTgxgUxALhAejQAgFTYHIQAuumAtgqRAJYBeCAJpgEYCemASggIZyGYDCEUgAcqAGwQwANJjBUAdokyEAFlTCZ1meUUxdMcIcIjyE8vhBiYVECAGsAOvIBmURYSonMCAB7CzcgBuCGIsAAowEIhgYACCnFxioQAyXDAA5gixMDBcLADyzvlMAFYIvGAAFACUmMCYaNiYAHStOFgAvk5OGJgAshTUdIysHNy8AkbikrIKSqpaWvqGIiZmhE6u7p7ymAAqXEwSguZcCpKV9VSEFBodtcBOmAYmYHz0XIT6ALzefgFUYKhCJRBAxeLcJIsVIZLI5PKFYplCqVa63aoAbm6u0wMAQhFguwAPPRAQA+YAfL4dIloUmBMlODogDpAA)

لكن إذا كانت `expensivelyProcessAReallyLargeArrayOfObjects` دالة (function) مكلفة فعلًا، فقد يجدر بك التفكير في تنفيذ memoization خاص بها خارج React، وذلك لأن:

- يعمل React Compiler memoize للـ components والـ Hooks في React فقط، وليس لكل دالة
- الـ memoization في React Compiler غير مشترك بين عدة components أو Hooks

فإذا استُخدمت `expensivelyProcessAReallyLargeArrayOfObjects` في عدة components مختلفة، فسيُعاد تشغيل ذلك الحساب المكلف مرارًا حتى لو مُرّرت العناصر نفسها تمامًا. ونوصي بإجراء [قياس الأداء](/reference/react/useMemo#how-to-tell-if-a-calculation-is-expensive) أولًا لمعرفة ما إذا كانت مكلفة إلى هذا الحد فعلًا قبل جعل الشيفرة أكثر تعقيدًا.
</DeepDive>

## هل أجرّب المصرّف؟ {/*should-i-try-out-the-compiler*/}

نشجّع الجميع على البدء باستخدام React Compiler. ومع أن المصرّف (compiler) لا يزال إضافة اختيارية إلى React اليوم، فقد تتطلب بعض الميزات في المستقبل وجود المصرّف كي تعمل بالكامل.

### هل استخدامه آمن؟ {/*is-it-safe-to-use*/}

React Compiler مستقر الآن، وقد اختُبر على نطاق واسع في بيئة الإنتاج. ومع أنه استُخدم في الإنتاج لدى شركات مثل Meta، فإن إطلاق المصرّف (compiler) في الإنتاج لتطبيقك سيعتمد على سلامة قاعدة شيفرتك ومدى التزامك بـ[قواعد React](/reference/rules).

## ما أدوات البناء المدعومة؟ {/*what-build-tools-are-supported*/}

يمكن تثبيت React Compiler عبر [عدة أدوات بناء](/learn/react-compiler/installation) مثل Babel وVite وMetro وRsbuild.

React Compiler هو في الأساس غلاف خفيف على هيئة plugin لـ Babel حول المصرّف (compiler) الأساسي، الذي صُمّم ليكون منفصلًا عن Babel نفسه. وبينما ستبقى النسخة المستقرة الأولى من المصرّف plugin لـ Babel في الأساس، فإننا نعمل مع فريقَي swc و[oxc](https://github.com/oxc-project/oxc/issues/10048) على بناء دعم من الدرجة الأولى لـ React Compiler، حتى لا تضطر إلى إعادة إضافة Babel إلى مسارات البناء لديك في المستقبل.

يمكن لمستخدمي Next.js تفعيل React Compiler الذي يستدعيه swc باستخدام [الإصدار v15.3.1](https://github.com/vercel/next.js/releases/tag/v15.3.1) وما بعده.

## ماذا أفعل بشأن useMemo وuseCallback وReact.memo؟ {/*what-should-i-do-about-usememo-usecallback-and-reactmemo*/}

افتراضيًا، سيعمل React Compiler memoize لشيفرتك بناءً على تحليله وقواعده الاستدلالية. وفي معظم الحالات سيكون هذا الـ memoization بدقة ما كتبتَه أنت أو أدقّ منه.

لكن في بعض الحالات قد يحتاج المطورون إلى تحكم أكبر في الـ memoization. ويمكن الاستمرار في استخدام الـ Hooks `useMemo` و`useCallback` مع React Compiler بوصفهما مخرج طوارئ (escape hatch) للتحكم في القيم التي يعمل المصرّف (compiler) memoize لها. ومن حالات الاستخدام الشائعة لذلك أن تستخدم قيمة عملت لها memoize بوصفها dependency لـ Effect، لضمان ألا يعمل الـ Effect مرارًا حتى عندما لا تتغير الـ dependencies الخاصة به تغيّرًا ذا معنى.

بالنسبة إلى الشيفرة الجديدة، نوصي بالاعتماد على المصرّف في الـ memoization، واستخدام `useMemo`/`useCallback` عند الحاجة لتحقيق تحكم دقيق.

وبالنسبة إلى الشيفرة الموجودة، نوصي إما بترك الـ memoization الموجود كما هو (فإزالته قد تغيّر ناتج التصريف)، أو بالاختبار بعناية قبل إزالته.

## جرّب React Compiler {/*try-react-compiler*/}

سيساعدك هذا القسم على البدء باستخدام React Compiler وفهم كيفية استخدامه بفعالية في مشاريعك.

* **[التثبيت](/learn/react-compiler/installation)** - ثبّت React Compiler واضبطه لأدوات البناء لديك
* **[توافق إصدارات React](/reference/react-compiler/target)** - دعم React 17 و18 و19
* **[الإعدادات](/reference/react-compiler/configuration)** - خصّص المصرّف (compiler) بما يناسب احتياجاتك
* **[التبنّي التدريجي](/learn/react-compiler/incremental-adoption)** - استراتيجيات لطرح المصرّف تدريجيًا في قواعد الشيفرة الموجودة
* **[تصحيح الأخطاء واستكشافها وإصلاحها](/learn/react-compiler/debugging)** - حدّد المشكلات التي تظهر عند استخدام المصرّف وأصلحها
* **[تصريف المكتبات](/reference/react-compiler/compiling-libraries)** - أفضل الممارسات لنشر الشيفرة المصرَّفة
* **[مرجع الـ API](/reference/react-compiler/configuration)** - توثيق مفصّل لجميع خيارات الإعداد

## موارد إضافية {/*additional-resources*/}

بالإضافة إلى هذا التوثيق، نوصي بالاطّلاع على [مجموعة عمل React Compiler](https://github.com/reactwg/react-compiler) للحصول على معلومات ونقاشات إضافية حول المصرّف (compiler).
