---
title: unsupported-syntax
---

<Intro>

تتحقق من عدم استخدام صياغة (syntax) لا يدعمها React Compiler. وإذا احتجت إلى هذه الصياغة فلا يزال بإمكانك استخدامها خارج React، كما في دالة (function) مساعدة مستقلة.

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

يحتاج React Compiler إلى تحليل شيفرتك تحليلًا ثابتًا ليطبّق التحسينات. وميزات مثل `eval` و`with` تجعل من المستحيل فهم ما تفعله الشيفرة بالتحليل الثابت وقت التصريف، ولذلك لا يستطيع المصرّف (compiler) تحسين الـ components التي تستخدمها.

### غير صالح {/*invalid*/}

أمثلة على شيفرة غير صحيحة لهذه القاعدة:

```js
// ❌ Using eval in component
function Component({ code }) {
  const result = eval(code); // Can't be analyzed
  return <div>{result}</div>;
}

// ❌ Using with statement
function Component() {
  with (Math) { // Changes scope dynamically
    return <div>{sin(PI / 2)}</div>;
  }
}

// ❌ Dynamic property access with eval
function Component({propName}) {
  const value = eval(`props.${propName}`);
  return <div>{value}</div>;
}
```

### صالح {/*valid*/}

أمثلة على شيفرة صحيحة لهذه القاعدة:

```js
// ✅ Use normal property access
function Component({propName, props}) {
  const value = props[propName]; // Analyzable
  return <div>{value}</div>;
}

// ✅ Use standard Math methods
function Component() {
  return <div>{Math.sin(Math.PI / 2)}</div>;
}
```

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### أحتاج إلى تقييم شيفرة ديناميكية {/*evaluate-dynamic-code*/}

قد تحتاج إلى تقييم شيفرة يقدّمها المستخدم:

```js {expectedErrors: {'react-compiler': [3]}}
// ❌ Wrong: eval in component
function Calculator({expression}) {
  const result = eval(expression); // Unsafe and unoptimizable
  return <div>Result: {result}</div>;
}
```

استخدم بدلًا من ذلك أداة آمنة لتحليل التعبيرات:

```js
// ✅ Better: Use a safe parser
import {evaluate} from 'mathjs'; // or similar library

function Calculator({expression}) {
  const [result, setResult] = useState(null);

  const calculate = () => {
    try {
      // Safe mathematical expression evaluation
      setResult(evaluate(expression));
    } catch (error) {
      setResult('Invalid expression');
    }
  };

  return (
    <div>
      <button onClick={calculate}>Calculate</button>
      {result && <div>Result: {result}</div>}
    </div>
  );
}
```

<Note>

لا تستخدم `eval` أبدًا مع مدخلات المستخدم، فهي تمثّل خطرًا أمنيًا. استخدم مكتبات تحليل مخصصة لحالات محددة مثل التعبيرات الرياضية أو تحليل JSON أو تقييم القوالب.

</Note>
