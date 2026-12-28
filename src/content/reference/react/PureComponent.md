---
title: PureComponent
---

<Pitfall>

نوصي بتعريف المكوّنات (components) على شكل دوال بدلًا من الأصناف (classes). [اطّلع على كيفية الترحيل.](#alternatives)

</Pitfall>

<Intro>

`PureComponent` يشبه [`Component`](/reference/react/Component) لكنه يتخطى إعادة التصيير عندما تبقى الخصائص (props) والحالة كما هي. ما زال React يدعم مكوّنات الأصناف، لكننا لا ننصح باستخدامها في الشيفرة الجديدة.

```js
class Greeting extends PureComponent {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `PureComponent` {/*purecomponent*/}

لتخطي إعادة تصيير مكوّن صنف عندما تبقى الخصائص والحالة كما هي، اجعله يرث من `PureComponent` بدلًا من [`Component`:](/reference/react/Component)

```js
import { PureComponent } from 'react';

class Greeting extends PureComponent {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

`PureComponent` صنف فرعي من `Component` ويدعم [جميع واجهات `Component`.](/reference/react/Component#reference) والوراثة من `PureComponent` تعادل تعريف دالة [`shouldComponentUpdate`](/reference/react/Component#shouldcomponentupdate) مخصصة تقارن الخصائص والحالة مقارنة سطحية.


[شاهد المزيد من الأمثلة أدناه.](#usage)

---

## الاستخدام {/*usage*/}

### تخطي إعادة التصيير غير الضرورية في مكوّنات الأصناف {/*skipping-unnecessary-re-renders-for-class-components*/}

يعيد React عادةً تصيير المكوّن كلما أُعيد تصيير أبيه. وكتحسين للأداء، يمكنك إنشاء مكوّن لا يعيد React تصييره عند إعادة تصيير أبيه ما دامت خصائصه وحالته الجديدة مطابقة للقديمة. يمكن لـ[مكوّنات الأصناف](/reference/react/Component) تفعيل هذا السلوك بالوراثة من `PureComponent`:

```js {1}
class Greeting extends PureComponent {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

ينبغي أن يكون لمكوّن React دائمًا [منطق تصيير نقي.](/learn/keeping-components-pure) أي أنه يجب أن يُرجع المخرجات نفسها إذا لم تتغير خصائصه وحالته وسياقه (context). وباستخدام `PureComponent` فإنك تخبر React بأن مكوّنك يلتزم بهذا الشرط، فلا يحتاج React إلى إعادة التصيير ما دامت خصائصه وحالته لم تتغير. لكن مكوّنك سيُعاد تصييره مع ذلك إذا تغيّر سياق يستخدمه.

في هذا المثال، لاحظ أن المكوّن `Greeting` يُعاد تصييره كلما تغيّر `name` (لأنه إحدى خصائصه)، لكن ليس عند تغيّر `address` (لأنه لا يُمرَّر إلى `Greeting` خاصيةً):

<Sandpack>

```js
import { PureComponent, useState } from 'react';

class Greeting extends PureComponent {
  render() {
    console.log("Greeting was rendered at", new Date().toLocaleTimeString());
    return <h3>Hello{this.props.name && ', '}{this.props.name}!</h3>;
  }
}

export default function MyApp() {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  return (
    <>
      <label>
        Name{': '}
        <input value={name} onChange={e => setName(e.target.value)} />
      </label>
      <label>
        Address{': '}
        <input value={address} onChange={e => setAddress(e.target.value)} />
      </label>
      <Greeting name={name} />
    </>
  );
}
```

```css
label {
  display: block;
  margin-bottom: 16px;
}
```

</Sandpack>

<Pitfall>

نوصي بتعريف المكوّنات على شكل دوال بدلًا من الأصناف. [اطّلع على كيفية الترحيل.](#alternatives)

</Pitfall>

---

## البدائل {/*alternatives*/}

### الترحيل من مكوّن صنف يستخدم `PureComponent` إلى دالة {/*migrating-from-a-purecomponent-class-component-to-a-function*/}

نوصي باستخدام مكوّنات الدوال بدلًا من [مكوّنات الأصناف](/reference/react/Component) في الشيفرة الجديدة. إذا كانت لديك مكوّنات أصناف حالية تستخدم `PureComponent`، فإليك طريقة تحويلها. هذه هي الشيفرة الأصلية:

<Sandpack>

```js
import { PureComponent, useState } from 'react';

class Greeting extends PureComponent {
  render() {
    console.log("Greeting was rendered at", new Date().toLocaleTimeString());
    return <h3>Hello{this.props.name && ', '}{this.props.name}!</h3>;
  }
}

export default function MyApp() {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  return (
    <>
      <label>
        Name{': '}
        <input value={name} onChange={e => setName(e.target.value)} />
      </label>
      <label>
        Address{': '}
        <input value={address} onChange={e => setAddress(e.target.value)} />
      </label>
      <Greeting name={name} />
    </>
  );
}
```

```css
label {
  display: block;
  margin-bottom: 16px;
}
```

</Sandpack>

عندما [تحوّل هذا المكوّن من صنف إلى دالة،](/reference/react/Component#alternatives) غلِّفه بـ[`memo`:](/reference/react/memo)

<Sandpack>

```js
import { memo, useState } from 'react';

const Greeting = memo(function Greeting({ name }) {
  console.log("Greeting was rendered at", new Date().toLocaleTimeString());
  return <h3>Hello{name && ', '}{name}!</h3>;
});

export default function MyApp() {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  return (
    <>
      <label>
        Name{': '}
        <input value={name} onChange={e => setName(e.target.value)} />
      </label>
      <label>
        Address{': '}
        <input value={address} onChange={e => setAddress(e.target.value)} />
      </label>
      <Greeting name={name} />
    </>
  );
}
```

```css
label {
  display: block;
  margin-bottom: 16px;
}
```

</Sandpack>

<Note>

على عكس `PureComponent`، لا يقارن [`memo`](/reference/react/memo) بين الحالة الجديدة والقديمة. في مكوّنات الدوال، استدعاء [دالة `set`](/reference/react/useState#setstate) بالحالة نفسها [يمنع إعادة التصيير افتراضيًا أصلًا،](/reference/react/memo#updating-a-memoized-component-using-state) حتى بدون `memo`.

</Note>
