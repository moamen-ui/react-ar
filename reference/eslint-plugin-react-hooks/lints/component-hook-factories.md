---
title: component-hook-factories
---

<Intro>

تتحقق من عدم وجود دوال من الرتبة العليا (higher order functions) تعرّف مكوّنات أو خطّافات متداخلة. يجب تعريف المكوّنات والخطّافات على مستوى الوحدة (module).

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

يؤدي تعريف المكوّنات أو الخطّافات داخل دوال أخرى إلى إنشاء نسخ جديدة عند كل استدعاء. يتعامل React مع كل نسخة على أنها مكوّن مختلف تمامًا، فيدمّر شجرة المكوّنات كلها ويعيد إنشاءها، وتضيع كل الحالة، وتظهر مشكلات في الأداء.

### غير صالح {/*invalid*/}

أمثلة على شيفرة غير صحيحة لهذه القاعدة:

```js {expectedErrors: {'react-compiler': [14]}}
// ❌ Factory function creating components
function createComponent(defaultValue) {
  return function Component() {
    // ...
  };
}

// ❌ Component defined inside component
function Parent() {
  function Child() {
    // ...
  }

  return <Child />;
}

// ❌ Hook factory function
function createCustomHook(endpoint) {
  return function useData() {
    // ...
  };
}
```

### صالح {/*valid*/}

أمثلة على شيفرة صحيحة لهذه القاعدة:

```js
// ✅ Component defined at module level
function Component({ defaultValue }) {
  // ...
}

// ✅ Custom hook at module level
function useData(endpoint) {
  // ...
}
```

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### أحتاج إلى سلوك ديناميكي للمكوّن {/*dynamic-behavior*/}

قد تظن أنك تحتاج إلى مصنع (factory) لإنشاء مكوّنات مخصصة:

```js
// ❌ Wrong: Factory pattern
function makeButton(color) {
  return function Button({children}) {
    return (
      <button style={{backgroundColor: color}}>
        {children}
      </button>
    );
  };
}

const RedButton = makeButton('red');
const BlueButton = makeButton('blue');
```

مرّر [JSX كأبناء (children)](/learn/passing-props-to-a-component#passing-jsx-as-children) بدلًا من ذلك:

```js
// ✅ Better: Pass JSX as children
function Button({color, children}) {
  return (
    <button style={{backgroundColor: color}}>
      {children}
    </button>
  );
}

function App() {
  return (
    <>
      <Button color="red">Red</Button>
      <Button color="blue">Blue</Button>
    </>
  );
}
```
