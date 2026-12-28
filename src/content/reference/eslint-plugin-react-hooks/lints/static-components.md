---
title: static-components
---

<Intro>

يتحقق من أن المكوّنات (components) ثابتة ولا يُعاد إنشاؤها في كل تصيير (render). المكوّنات التي يُعاد إنشاؤها ديناميكيًا قد تفقد حالتها (state) وتتسبب في إعادة تصيير مفرطة.

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

المكوّنات المعرَّفة داخل مكوّنات أخرى يُعاد إنشاؤها في كل تصيير. يرى React كلًّا منها نوع مكوّن جديدًا تمامًا، فيزيل (unmount) القديم ويركّب (mount) الجديد، وبذلك تُدمَّر كل الحالة وكل عقد DOM.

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

### أحتاج إلى تصيير مكوّنات مختلفة بشكل شرطي {/*conditional-components*/}

قد تعرّف مكوّنات في الداخل للوصول إلى الحالة المحلية:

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

مرّر البيانات كخصائص (props) بدلًا من ذلك:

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

إذا وجدت نفسك تريد تعريف مكوّنات داخل مكوّنات أخرى للوصول إلى المتغيرات المحلية، فهذه علامة على أنه ينبغي لك تمرير الخصائص بدلًا من ذلك. هذا يجعل المكوّنات أكثر قابلية لإعادة الاستخدام والاختبار.

</Note>
