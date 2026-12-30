---
title: static-components
---

<Intro>

يتحقق من أن الـ components ثابتة ولا يُعاد إنشاؤها في كل render. الـ components التي يُعاد إنشاؤها ديناميكيًا قد تفقد حالتها (state) وتتسبب في re-render مفرط.

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

الـ components المعرَّفة داخل components أخرى يُعاد إنشاؤها في كل render. يرى React كلًّا منها نوع (type) component جديدًا تمامًا، فيعمل unmount للقديم ويعمل mount للجديد، وبذلك تُدمَّر كل الحالة (state) وكل عقد DOM (DOM node).

### غير صالح {/*invalid*/}

أمثلة على شيفرة غير صحيحة لهذه القاعدة:

```js
// ❌ Component defined inside component
function Parent() {
  const ChildComponent = () => { // New component every render!
    const [count, setCount] = useState(0);
    return <button onClick={() => setCount(count + 1)}>{count}</button>;
  };

  return <ChildComponent />; // State resets every render
}

// ❌ Dynamic component creation
function Parent({type}) {
  const Component = type === 'button'
    ? () => <button>Click</button>
    : () => <div>Text</div>;

  return <Component />;
}
```

### صالح {/*valid*/}

أمثلة على شيفرة صحيحة لهذه القاعدة:

```js
// ✅ Components at module level
const ButtonComponent = () => <button>Click</button>;
const TextComponent = () => <div>Text</div>;

function Parent({type}) {
  const Component = type === 'button'
    ? ButtonComponent  // Reference existing component
    : TextComponent;

  return <Component />;
}
```

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### أحتاج إلى عرض components مختلفة بشكل شرطي {/*conditional-components*/}

قد تعرّف components في الداخل للوصول إلى الحالة (state) المحلية:

```js {expectedErrors: {'react-compiler': [13]}}
// ❌ Wrong: Inner component to access parent state
function Parent() {
  const [theme, setTheme] = useState('light');

  function ThemedButton() { // Recreated every render!
    return (
      <button className={theme}>
        Click me
      </button>
    );
  }

  return <ThemedButton />;
}
```

مرّر البيانات كـ props بدلًا من ذلك:

```js
// ✅ Better: Pass props to static component
function ThemedButton({theme}) {
  return (
    <button className={theme}>
      Click me
    </button>
  );
}

function Parent() {
  const [theme, setTheme] = useState('light');
  return <ThemedButton theme={theme} />;
}
```

<Note>

إذا وجدت نفسك تريد تعريف components داخل components أخرى للوصول إلى المتغيرات (variable) المحلية، فهذه علامة على أنه ينبغي لك تمرير الـ props بدلًا من ذلك. هذا يجعل الـ components أكثر قابلية لإعادة الاستخدام والاختبار.

</Note>
