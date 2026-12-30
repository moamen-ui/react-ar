---
title: PureComponent
---

<Pitfall>

نوصي بتعريف الـ components على شكل دوال (function) بدلًا من الأصناف (class). [اطّلع على كيفية الانتقال.](#alternatives)

</Pitfall>

<Intro>

`PureComponent` يشبه [`Component`](/reference/react/Component) لكنه يتخطى الـ re-render عندما تبقى الـ props والحالة (state) كما هي. ما زال React يدعم الـ class components، لكننا لا ننصح باستخدامها في الشيفرة الجديدة.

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

لتخطي عمل re-render للـ class component عندما تبقى الـ props والحالة (state) كما هي، اجعله يرث من `PureComponent` بدلًا من [`Component`:](/reference/react/Component)

```js
import { PureComponent } from 'react';

class Greeting extends PureComponent {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

`PureComponent` صنف (class) فرعي من `Component` ويدعم [جميع الـ APIs الخاصة بـ `Component`.](/reference/react/Component#reference) والوراثة من `PureComponent` تعادل تعريف دالة [`shouldComponentUpdate`](/reference/react/Component#shouldcomponentupdate) مخصصة تقارن الـ props والحالة مقارنة سطحية.


[شاهد المزيد من الأمثلة أدناه.](#usage)

---

## الاستخدام {/*usage*/}

### تخطي الـ re-render غير الضروري في الـ class components {/*skipping-unnecessary-re-renders-for-class-components*/}

يعمل React عادةً re-render للـ component كلما عمل re-render لأبيه (parent). وكتحسين للأداء، يمكنك إنشاء component لا يعمل React re-render له عند عمل re-render لأبيه ما دامت الـ props والحالة (state) الجديدة مطابقة للقديمة. يمكن [للـ class components](/reference/react/Component) تفعيل هذا السلوك بالوراثة من `PureComponent`:

```js {1}
class Greeting extends PureComponent {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

ينبغي أن يكون لـ component في React دائمًا [منطق render نقي (pure).](/learn/keeping-components-pure) أي أنه يجب أن يُرجع المخرجات نفسها إذا لم تتغير الـ props والحالة والـ context الخاصة به. وباستخدام `PureComponent` فإنك تخبر React بأن الـ component يلتزم بهذا الشرط، فلا يحتاج React إلى عمل re-render ما دامت الـ props والحالة الخاصة به لم تتغير. لكن الـ component سيعمل re-render مع ذلك إذا تغيّر الـ context الذي يستخدمه.

في هذا المثال، لاحظ أن الـ component `Greeting` يعمل re-render كلما تغيّر `name` (لأنه أحد الـ props الخاصة به)، لكن ليس عند تغيّر `address` (لأنه لا يُمرَّر إلى `Greeting` كـ prop):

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

نوصي بتعريف الـ components على شكل دوال (function) بدلًا من الأصناف (class). [اطّلع على كيفية الانتقال.](#alternatives)

</Pitfall>

---

## البدائل {/*alternatives*/}

### الانتقال من الـ class component الذي يستخدم `PureComponent` إلى دالة {/*migrating-from-a-purecomponent-class-component-to-a-function*/}

نوصي باستخدام الـ function components بدلًا من [الـ class components](/reference/react/Component) في الشيفرة الجديدة. إذا كانت لديك class components حالية تستخدم `PureComponent`، فإليك طريقة تحويلها. هذه هي الشيفرة الأصلية:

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

عندما [تحوّل هذا الـ component من صنف (class) إلى دالة (function)،](/reference/react/Component#alternatives) غلِّفه بـ[`memo`:](/reference/react/memo)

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

على عكس `PureComponent`، لا يقارن [`memo`](/reference/react/memo) بين الحالة (state) الجديدة والقديمة. في الـ function components، استدعاء [دالة الضبط `set` (set function)](/reference/react/useState#setstate) بالحالة نفسها [يمنع الـ re-render افتراضيًا أصلًا،](/reference/react/memo#updating-a-memoized-component-using-state) حتى بدون `memo`.

</Note>
