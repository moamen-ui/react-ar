---
title: مقدمة
---

<Intro>
React Compiler أداة جديدة تعمل وقت البناء وتحسّن تطبيق React تلقائيًا. وهي تعمل مع JavaScript العادية وتفهم [قواعد React](/reference/rules)، لذلك لا تحتاج إلى إعادة كتابة أي شيفرة لاستخدامها.
</Intro>

<YouWillLearn>

* ماذا يفعل React Compiler
* كيف تبدأ باستخدام المصرِّف (compiler)
* استراتيجيات التبنّي التدريجي
* تصحيح الأخطاء واستكشافها وإصلاحها عند حدوث مشكلات
* استخدام المصرِّف في مكتبة React الخاصة بك

</YouWillLearn>

## ماذا يفعل React Compiler؟ {/*what-does-react-compiler-do*/}

يحسّن React Compiler تطبيق React الخاص بك تلقائيًا وقت البناء. غالبًا ما يكون React سريعًا بما يكفي دون تحسين، لكنك تحتاج أحيانًا إلى حفظ نتائج المكوّنات والقيم يدويًا (memoization) للحفاظ على استجابة تطبيقك. وهذا الحفظ اليدوي مرهق وسهل الخطأ ويضيف شيفرة إضافية يجب صيانتها. أما React Compiler فيجري هذا التحسين نيابةً عنك تلقائيًا، فيعفيك من هذا العبء الذهني لتركّز على بناء الميزات.

### قبل React Compiler {/*before-react-compiler*/}

من دون المصرِّف، تحتاج إلى حفظ نتائج المكوّنات والقيم يدويًا لتحسين إعادات التصيير (re-render):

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

في هذا الحفظ اليدوي خطأ خفي يُبطل حفظ النتائج:

```js [[2, 1, "() => handleClick(item)"]]
<Item key={item.id} onClick={() => handleClick(item)} />
```

مع أن `handleClick` مغلَّفة بـ `useCallback`، فإن الدالة السهمية `() => handleClick(item)` تنشئ دالة جديدة في كل مرة يُصيَّر فيها المكوّن. وهذا يعني أن `Item` ستتلقى دائمًا خاصية `onClick` جديدة، مما يُبطل حفظ النتائج.

يستطيع React Compiler تحسين هذا بشكل صحيح مع الدالة السهمية أو بدونها، ويضمن ألا يُعاد تصيير `Item` إلا عندما تتغير `props.onClick`.

</Note>

### بعد React Compiler {/*after-react-compiler*/}

مع React Compiler، تكتب الشيفرة نفسها دون حفظ يدوي للنتائج:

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

يطبّق React Compiler الحفظ الأمثل تلقائيًا، ويضمن ألا يُعاد تصيير تطبيقك إلا عند الضرورة.

<DeepDive>
#### ما نوع حفظ النتائج الذي يضيفه React Compiler؟ {/*what-kind-of-memoization-does-react-compiler-add*/}

يركّز الحفظ التلقائي في React Compiler أساسًا على **تحسين أداء التحديث** (إعادة تصيير المكوّنات الموجودة)، ولذلك يركّز على حالتَي الاستخدام التاليتين:

1. **تخطّي إعادة التصيير المتتالية للمكوّنات**
    * تؤدي إعادة تصيير `<Parent />` إلى إعادة تصيير عدد كبير من المكوّنات في شجرتها، مع أن `<Parent />` وحده هو الذي تغيّر
1. **تخطّي الحسابات المكلفة القادمة من خارج React**
    * مثلًا، استدعاء `expensivelyProcessAReallyLargeArrayOfObjects()` داخل المكوّن أو الخطّاف (Hook) الذي يحتاج إلى تلك البيانات

#### تحسين إعادات التصيير {/*optimizing-re-renders*/}

يتيح لك React التعبير عن واجهتك بوصفها دالة في حالتها الحالية (وبتحديد أدق: الخصائص (props) والحالة (state) والسياق (context)). وفي تنفيذه الحالي، عندما تتغير حالة مكوّن، يعيد React تصيير ذلك المكوّن _وجميع أبنائه_، ما لم تكن قد طبّقت شكلًا من أشكال الحفظ اليدوي باستخدام `useMemo()` أو `useCallback()` أو `React.memo()`. ففي المثال التالي مثلًا، سيُعاد تصيير `<MessageButton>` كلما تغيّرت حالة `<FriendList>`:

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

يطبّق React Compiler تلقائيًا ما يعادل الحفظ اليدوي، ويضمن ألا يُعاد تصيير سوى الأجزاء ذات الصلة من التطبيق عند تغيّر الحالة، وهو ما يُشار إليه أحيانًا بـ"التفاعلية الدقيقة" (fine-grained reactivity). في المثال أعلاه، يحدد React Compiler أن القيمة المُرجعة من `<FriendListCard />` يمكن إعادة استخدامها حتى عندما تتغير `friends`، وأنه يمكنه تفادي إعادة إنشاء JSX هذا _وتفادي_ إعادة تصيير `<MessageButton>` عندما يتغير العدّاد.

#### الحسابات المكلفة تُحفَظ نتائجها أيضًا {/*expensive-calculations-also-get-memoized*/}

يستطيع React Compiler أيضًا حفظ نتائج الحسابات المكلفة المستخدمة أثناء التصيير تلقائيًا:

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

لكن إذا كانت `expensivelyProcessAReallyLargeArrayOfObjects` دالة مكلفة فعلًا، فقد يجدر بك التفكير في تنفيذ حفظ خاص بها خارج React، وذلك لأن:

- React Compiler يحفظ نتائج مكوّنات React وخطّافاتها فقط، وليس كل دالة
- الحفظ في React Compiler غير مشترك بين عدة مكوّنات أو خطّافات

فإذا استُخدمت `expensivelyProcessAReallyLargeArrayOfObjects` في عدة مكوّنات مختلفة، فسيُعاد تشغيل ذلك الحساب المكلف مرارًا حتى لو مُرّرت العناصر نفسها تمامًا. ونوصي بإجراء [قياس الأداء](/reference/react/useMemo#how-to-tell-if-a-calculation-is-expensive) أولًا لمعرفة ما إذا كانت مكلفة إلى هذا الحد فعلًا قبل جعل الشيفرة أكثر تعقيدًا.
</DeepDive>

## هل أجرّب المصرِّف؟ {/*should-i-try-out-the-compiler*/}

نشجّع الجميع على البدء باستخدام React Compiler. ومع أن المصرِّف لا يزال إضافة اختيارية إلى React اليوم، فقد تتطلب بعض الميزات في المستقبل وجود المصرِّف كي تعمل بالكامل.

### هل استخدامه آمن؟ {/*is-it-safe-to-use*/}

React Compiler مستقر الآن، وقد اختُبر على نطاق واسع في بيئة الإنتاج. ومع أنه استُخدم في الإنتاج لدى شركات مثل Meta، فإن إطلاق المصرِّف في الإنتاج لتطبيقك سيعتمد على سلامة قاعدة شيفرتك ومدى التزامك بـ[قواعد React](/reference/rules).

## ما أدوات البناء المدعومة؟ {/*what-build-tools-are-supported*/}

يمكن تثبيت React Compiler عبر [عدة أدوات بناء](/learn/react-compiler/installation) مثل Babel وVite وMetro وRsbuild.

React Compiler هو في الأساس غلاف خفيف على هيئة إضافة Babel حول المصرِّف الأساسي، الذي صُمّم ليكون منفصلًا عن Babel نفسه. وبينما ستبقى النسخة المستقرة الأولى من المصرِّف إضافة Babel في الأساس، فإننا نعمل مع فريقَي swc و[oxc](https://github.com/oxc-project/oxc/issues/10048) على بناء دعم من الدرجة الأولى لـ React Compiler، حتى لا تضطر إلى إعادة إضافة Babel إلى مسارات البناء لديك في المستقبل.

يمكن لمستخدمي Next.js تفعيل React Compiler الذي يستدعيه swc باستخدام [الإصدار v15.3.1](https://github.com/vercel/next.js/releases/tag/v15.3.1) وما بعده.

## ماذا أفعل بشأن useMemo وuseCallback وReact.memo؟ {/*what-should-i-do-about-usememo-usecallback-and-reactmemo*/}

افتراضيًا، سيحفظ React Compiler نتائج شيفرتك بناءً على تحليله وقواعده الاستدلالية. وفي معظم الحالات سيكون هذا الحفظ بدقة ما كتبتَه أنت أو أدقّ منه.

لكن في بعض الحالات قد يحتاج المطورون إلى تحكم أكبر في حفظ النتائج. ويمكن الاستمرار في استخدام الخطّافين `useMemo` و`useCallback` مع React Compiler بوصفهما مخرج طوارئ (escape hatch) للتحكم في القيم التي تُحفَظ نتائجها. ومن حالات الاستخدام الشائعة لذلك أن تُستخدم قيمة محفوظة بوصفها تبعية (dependency) لتأثير (Effect)، لضمان ألا يُشغَّل التأثير مرارًا حتى عندما لا تتغير تبعياته تغيّرًا ذا معنى.

بالنسبة إلى الشيفرة الجديدة، نوصي بالاعتماد على المصرِّف في حفظ النتائج، واستخدام `useMemo`/`useCallback` عند الحاجة لتحقيق تحكم دقيق.

وبالنسبة إلى الشيفرة الموجودة، نوصي إما بترك الحفظ الموجود كما هو (فإزالته قد تغيّر ناتج التصريف)، أو بالاختبار بعناية قبل إزالته.

## جرّب React Compiler {/*try-react-compiler*/}

سيساعدك هذا القسم على البدء باستخدام React Compiler وفهم كيفية استخدامه بفعالية في مشاريعك.

* **[التثبيت](/learn/react-compiler/installation)** - ثبّت React Compiler واضبطه لأدوات البناء لديك
* **[توافق إصدارات React](/reference/react-compiler/target)** - دعم React 17 و18 و19
* **[الإعدادات](/reference/react-compiler/configuration)** - خصّص المصرِّف بما يناسب احتياجاتك
* **[التبنّي التدريجي](/learn/react-compiler/incremental-adoption)** - استراتيجيات لطرح المصرِّف تدريجيًا في قواعد الشيفرة الموجودة
* **[تصحيح الأخطاء واستكشافها وإصلاحها](/learn/react-compiler/debugging)** - حدّد المشكلات التي تظهر عند استخدام المصرِّف وأصلحها
* **[تصريف المكتبات](/reference/react-compiler/compiling-libraries)** - أفضل الممارسات لنشر الشيفرة المصرَّفة
* **[مرجع الواجهة البرمجية](/reference/react-compiler/configuration)** - توثيق مفصّل لجميع خيارات الإعداد

## موارد إضافية {/*additional-resources*/}

بالإضافة إلى هذا التوثيق، نوصي بالاطّلاع على [مجموعة عمل React Compiler](https://github.com/reactwg/react-compiler) للحصول على معلومات ونقاشات إضافية حول المصرِّف.
