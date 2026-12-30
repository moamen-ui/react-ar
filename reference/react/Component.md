---
title: Component
---

<Pitfall>

نوصي بتعريف الـ components على شكل دوال (function) بدلًا من الأصناف (class). [اطّلع على كيفية الانتقال.](#alternatives)

</Pitfall>

<Intro>

يُعدّ `Component` الصنف الأساسي للـ components في React المعرَّفة على شكل [أصناف JavaScript.](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes) ما زال React يدعم الـ class components، لكننا لا ننصح باستخدامها في الشيفرة الجديدة.

```js
class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `Component` {/*component*/}

لتعريف component في React على شكل صنف، وسّع الصنف (class) المضمَّن `Component` وعرّف [الدالة `render`:](#render)

```js
import { Component } from 'react';

class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

الدالة `render` وحدها مطلوبة، أما بقية الدوال (function) فاختيارية.

[شاهد المزيد من الأمثلة أدناه.](#usage)

---

### `context` {/*context*/}

يتوفر الـ [context](/learn/passing-data-deeply-with-context) الخاص بالـ class component في `this.context`. ولا يتوفر إلا إذا حدّدت *أي* context تريد استقباله باستخدام [`static contextType`](#static-contexttype).

يمكن للـ class component أن يقرأ context واحدًا فقط في كل مرة.

```js {2,5}
class Button extends Component {
  static contextType = ThemeContext;

  render() {
    const theme = this.context;
    const className = 'button-' + theme;
    return (
      <button className={className}>
        {this.props.children}
      </button>
    );
  }
}

```

<Note>

قراءة `this.context` في الـ class components تكافئ [`useContext`](/reference/react/useContext) في الـ function components.

[اطّلع على كيفية الانتقال.](#migrating-a-component-with-context-from-a-class-to-a-function)

</Note>

---

### `props` {/*props*/}

تتوفر الـ props الممرَّرة إلى الـ class component في `this.props`.

```js {3}
class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}

<Greeting name="Taylor" />
```

<Note>

قراءة `this.props` في الـ class components تكافئ [التصريح بالـ props](/learn/passing-props-to-a-component#step-2-read-props-inside-the-child-component) في الـ function components.

[اطّلع على كيفية الانتقال.](#migrating-a-simple-component-from-a-class-to-a-function)

</Note>

---

### `state` {/*state*/}

تتوفر الحالة (state) الخاصة بالـ class component في `this.state`. ويجب أن يكون الحقل `state` كائنًا (object). لا تعدّل قيمة الحالة نفسها (mutate) مباشرةً. وإذا أردت تغيير الحالة فاستدعِ `setState` مع الحالة الجديدة.

```js {2-4,7-9,18}
class Counter extends Component {
  state = {
    age: 42,
  };

  handleAgeChange = () => {
    this.setState({
      age: this.state.age + 1
    });
  };

  render() {
    return (
      <>
        <button onClick={this.handleAgeChange}>
        Increment age
        </button>
        <p>You are {this.state.age}.</p>
      </>
    );
  }
}
```

<Note>

تعريف `state` في الـ class components يكافئ استدعاء [`useState`](/reference/react/useState) في الـ function components.

[اطّلع على كيفية الانتقال.](#migrating-a-component-with-state-from-a-class-to-a-function)

</Note>

---

### `constructor(props)` {/*constructor*/}

يعمل [المُنشئ (constructor)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/constructor) قبل أن يحدث *mount* للـ class component، أي قبل أن يُضاف إلى الشاشة. وعادةً لا يُستخدم المُنشئ في React إلا لغرضين: التصريح بالحالة (state)، و[ربط (bind)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_objects/Function/bind) دوال صنفك (class) بنسخة الصنف:

```js {2-6}
class Counter extends Component {
  constructor(props) {
    super(props);
    this.state = { counter: 0 };
    this.handleClick = this.handleClick.bind(this);
  }

  handleClick() {
    // ...
  }
```

إذا كنت تستخدم صياغة (syntax) JavaScript الحديثة فنادرًا ما تحتاج إلى المُنشئات. وبدلًا من ذلك يمكنك إعادة كتابة الشيفرة أعلاه باستخدام [صياغة حقول الصنف العامة](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields) التي تدعمها المتصفحات الحديثة وأدوات مثل [Babel:](https://babeljs.io/)

```js {2,4}
class Counter extends Component {
  state = { counter: 0 };

  handleClick = () => {
    // ...
  }
```

يجب ألا يحتوي المُنشئ على أي side effects أو subscriptions.

#### المعاملات {/*constructor-parameters*/}

* `props`: الـ props الأولية للـ component.

#### القيمة المُرجعة {/*constructor-returns*/}

يجب ألا يُرجع `constructor` أي شيء.

#### محاذير {/*constructor-caveats*/}

* لا تنفّذ أي side effects أو subscriptions في المُنشئ. استخدم [`componentDidMount`](#componentdidmount) لذلك بدلًا منه.

* داخل المُنشئ، يجب أن تستدعي `super(props)` قبل أي عبارة أخرى. وإن لم تفعل فستكون `this.props` بقيمة `undefined` أثناء تشغيل المُنشئ، وقد يربكك ذلك ويسبب أخطاءً.

* المُنشئ هو المكان الوحيد الذي يمكنك فيه إسناد [`this.state`](#state) مباشرةً. أما في بقية الدوال (function) فعليك استخدام [`this.setState()`](#setstate) بدلًا من ذلك. ولا تستدعِ `setState` في المُنشئ.

* عند استخدام [الـ server rendering،](/reference/react-dom/server) سيعمل المُنشئ على الخادم (server) أيضًا، متبوعًا بالدالة [`render`](#render). لكن دوال دورة الحياة (lifecycle) مثل `componentDidMount` أو `componentWillUnmount` لن تعمل على الخادم.

* عند تفعيل [الـ Strict Mode](/reference/react/StrictMode)، سيستدعي React الدالة `constructor` مرتين في بيئة التطوير ثم يتخلص من إحدى النسختين. يساعدك هذا على ملاحظة الـ side effects العرضية التي يجب نقلها خارج `constructor`.

<Note>

لا يوجد مكافئ دقيق لـ `constructor` في الـ function components. للتصريح بالحالة (state) في function component، استدعِ [`useState`.](/reference/react/useState) ولتجنب إعادة حساب الحالة الابتدائية، [مرّر دالة إلى `useState`.](/reference/react/useState#avoiding-recreating-the-initial-state)

</Note>

---

### `componentDidCatch(error, info)` {/*componentdidcatch*/}

إذا عرّفت `componentDidCatch`، فسيستدعيها React عندما يرمي component ابن (child) (بما في ذلك الأبناء البعيدون) خطأً أثناء الـ render. يتيح لك هذا تسجيل ذلك الخطأ في خدمة للإبلاغ عن الأخطاء في بيئة الإنتاج.

وعادةً تُستخدم مع [`static getDerivedStateFromError`](#static-getderivedstatefromerror) التي تتيح لك تحديث الحالة (state) استجابةً للخطأ وعرض رسالة خطأ للمستخدم. ويسمى الـ component الذي يملك هاتين الدالتين (function) *Error Boundary*.

[اطّلع على مثال.](#catching-rendering-errors-with-an-error-boundary)

#### المعاملات {/*componentdidcatch-parameters*/}

* `error`: الخطأ الذي رُمي. عمليًا سيكون عادةً نسخة من [`Error`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error)، لكن هذا غير مضمون لأن JavaScript تسمح بأن [تُرمى (`throw`)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/throw) أي قيمة، بما في ذلك السلاسل النصية (string) أو حتى `null`.

* `info`: كائن (object) يحوي معلومات إضافية عن الخطأ. يحتوي حقله `componentStack` على تتبّع للمكدّس يتضمن الـ component الذي رمى الخطأ، إضافةً إلى أسماء جميع الـ components الأب (parent) ومواضعها في الشيفرة المصدرية. في بيئة الإنتاج ستكون أسماء الـ components minified. وإذا أعددت الإبلاغ عن الأخطاء في الإنتاج، فيمكنك فك ترميز الـ component stack باستخدام sourcemaps بالطريقة نفسها التي تتبعها مع مكدّسات أخطاء JavaScript العادية.

#### القيمة المُرجعة {/*componentdidcatch-returns*/}

يجب ألا تُرجع `componentDidCatch` أي شيء.

#### محاذير {/*componentdidcatch-caveats*/}

* في الماضي كان شائعًا استدعاء `setState` داخل `componentDidCatch` لتحديث واجهة المستخدم وعرض رسالة الخطأ كـ fallback. وقد أصبح هذا مهملًا (deprecated) لصالح تعريف [`static getDerivedStateFromError`.](#static-getderivedstatefromerror)

* تختلف نسختا React للإنتاج والتطوير قليلًا في طريقة تعامل `componentDidCatch` مع الأخطاء. ففي التطوير ستصعد الأخطاء إلى `window`، أي أن أي `window.onerror` أو `window.addEventListener('error', callback)` سيعترض الأخطاء التي التقطتها `componentDidCatch`. أما في الإنتاج فلن تصعد الأخطاء، أي أن أي معالج أخطاء في component سلف لن يستقبل إلا الأخطاء التي لم تلتقطها `componentDidCatch` صراحةً.

<Note>

لا يوجد حتى الآن مكافئ مباشر لـ `componentDidCatch` في الـ function components. إذا أردت تجنب إنشاء class components، فاكتب component واحدًا باسم `ErrorBoundary` كما في المثال أعلاه واستخدمه في تطبيقك كله. أو يمكنك استخدام الـ package [`react-error-boundary`](https://github.com/bvaughn/react-error-boundary) الذي يفعل ذلك نيابةً عنك.

</Note>

---

### `componentDidMount()` {/*componentdidmount*/}

إذا عرّفت الدالة `componentDidMount`، فسيستدعيها React عندما يُضاف الـ component إلى الشاشة *(mount)*. وهذا مكان شائع لبدء جلب البيانات، أو إعداد الـ subscriptions، أو التعامل مع عقد DOM (DOM node).

إذا نفّذت `componentDidMount`، فعادةً ستحتاج إلى تنفيذ دوال دورة حياة (lifecycle) أخرى لتجنب الأخطاء. فمثلًا، إذا كانت `componentDidMount` تقرأ بعض الحالة (state) أو الـ props، فعليك أيضًا تنفيذ [`componentDidUpdate`](#componentdidupdate) للتعامل مع تغيّرها، و[`componentWillUnmount`](#componentwillunmount) لتنظيف كل ما كانت `componentDidMount` تفعله.

```js {6-8}
class ChatRoom extends Component {
  state = {
    serverUrl: 'https://localhost:1234'
  };

  componentDidMount() {
    this.setupConnection();
  }

  componentDidUpdate(prevProps, prevState) {
    if (
      this.props.roomId !== prevProps.roomId ||
      this.state.serverUrl !== prevState.serverUrl
    ) {
      this.destroyConnection();
      this.setupConnection();
    }
  }

  componentWillUnmount() {
    this.destroyConnection();
  }

  // ...
}
```

[اطّلع على المزيد من الأمثلة.](#adding-lifecycle-methods-to-a-class-component)

#### المعاملات {/*componentdidmount-parameters*/}

لا تأخذ `componentDidMount` أي معاملات (parameter).

#### القيمة المُرجعة {/*componentdidmount-returns*/}

يجب ألا تُرجع `componentDidMount` أي شيء.

#### محاذير {/*componentdidmount-caveats*/}

- عند تفعيل [الـ Strict Mode](/reference/react/StrictMode)، سيستدعي React في بيئة التطوير `componentDidMount`، ثم يستدعي فورًا [`componentWillUnmount`،](#componentwillunmount) ثم يستدعي `componentDidMount` مرة أخرى. يساعدك هذا على ملاحظة ما إذا نسيت تنفيذ `componentWillUnmount` أو إذا كان منطقها لا "يعكس" تمامًا ما تفعله `componentDidMount`.

- رغم أنه يمكنك استدعاء [`setState`](#setstate) فورًا في `componentDidMount`، فمن الأفضل تجنب ذلك متى أمكن. فهي تُطلق render إضافيًا، لكنه يحدث قبل أن يحدّث المتصفح الشاشة. وهذا يضمن أنه رغم استدعاء [`render`](#render) مرتين في هذه الحالة، فلن يرى المستخدم الحالة (state) الوسيطة. استخدم هذا النمط بحذر لأنه كثيرًا ما يسبب مشكلات في الأداء. في معظم الحالات يمكنك إسناد الحالة الابتدائية في [`constructor`](#constructor) بدلًا من ذلك. ومع ذلك قد يكون ضروريًا في حالات مثل النوافذ المنبثقة (modal) والتلميحات (tooltip) حين تحتاج إلى قياس عقدة DOM (DOM node) قبل عمل render لشيء يعتمد على حجمها أو موضعها.

<Note>

في كثير من حالات الاستخدام، يكافئ تعريف `componentDidMount` و`componentDidUpdate` و`componentWillUnmount` معًا في الـ class components استدعاء [`useEffect`](/reference/react/useEffect) في الـ function components. وفي الحالات النادرة التي يهم فيها أن تعمل الشيفرة قبل أن يرسم المتصفح، يكون [`useLayoutEffect`](/reference/react/useLayoutEffect) الأقرب إلى ذلك.

[اطّلع على كيفية الانتقال.](#migrating-a-component-with-lifecycle-methods-from-a-class-to-a-function)

</Note>

---

### `componentDidUpdate(prevProps, prevState, snapshot?)` {/*componentdidupdate*/}

إذا عرّفت الدالة `componentDidUpdate`، فسيستدعيها React مباشرةً بعد أن يعمل re-render للـ component بـ props أو حالة (state) محدَّثة. ولا تُستدعى هذه الدالة (function) عند الـ render الأول.

يمكنك استخدامها للتعامل مع الـ DOM بعد التحديث. وهي أيضًا مكان شائع لإرسال طلبات الشبكة (network request)، بشرط أن تقارن الـ props الحالية بالـ props السابقة (فمثلًا قد لا يلزم طلب شبكة إذا لم تتغير الـ props). وعادةً تستخدمها مع [`componentDidMount`](#componentdidmount) و[`componentWillUnmount`:](#componentwillunmount)

```js {10-18}
class ChatRoom extends Component {
  state = {
    serverUrl: 'https://localhost:1234'
  };

  componentDidMount() {
    this.setupConnection();
  }

  componentDidUpdate(prevProps, prevState) {
    if (
      this.props.roomId !== prevProps.roomId ||
      this.state.serverUrl !== prevState.serverUrl
    ) {
      this.destroyConnection();
      this.setupConnection();
    }
  }

  componentWillUnmount() {
    this.destroyConnection();
  }

  // ...
}
```

[اطّلع على المزيد من الأمثلة.](#adding-lifecycle-methods-to-a-class-component)


#### المعاملات {/*componentdidupdate-parameters*/}

* `prevProps`: الـ props قبل التحديث. قارن `prevProps` بـ [`this.props`](#props) لتحديد ما تغيّر.

* `prevState`: الحالة (state) قبل التحديث. قارن `prevState` بـ [`this.state`](#state) لتحديد ما تغيّر.

* `snapshot`: إذا نفّذت [`getSnapshotBeforeUpdate`](#getsnapshotbeforeupdate)، فستحتوي `snapshot` على القيمة التي أرجعتها تلك الدالة (function). وإلا ستكون `undefined`.

#### القيمة المُرجعة {/*componentdidupdate-returns*/}

يجب ألا تُرجع `componentDidUpdate` أي شيء.

#### محاذير {/*componentdidupdate-caveats*/}

- لن تُستدعى `componentDidUpdate` إذا كانت [`shouldComponentUpdate`](#shouldcomponentupdate) معرَّفة وأرجعت `false`.

- ينبغي عادةً أن يُغلَّف المنطق داخل `componentDidUpdate` بشروط تقارن `this.props` بـ `prevProps`، و`this.state` بـ `prevState`. وإلا فهناك خطر إنشاء حلقات لا نهائية.

- رغم أنه يمكنك استدعاء [`setState`](#setstate) فورًا في `componentDidUpdate`، فمن الأفضل تجنب ذلك متى أمكن. فهي تُطلق render إضافيًا، لكنه يحدث قبل أن يحدّث المتصفح الشاشة. وهذا يضمن أنه رغم استدعاء [`render`](#render) مرتين في هذه الحالة، فلن يرى المستخدم الحالة (state) الوسيطة. كثيرًا ما يسبب هذا النمط مشكلات في الأداء، لكنه قد يكون ضروريًا في حالات نادرة مثل النوافذ المنبثقة (modal) والتلميحات (tooltip) حين تحتاج إلى قياس عقدة DOM (DOM node) قبل عمل render لشيء يعتمد على حجمها أو موضعها.

<Note>

في كثير من حالات الاستخدام، يكافئ تعريف `componentDidMount` و`componentDidUpdate` و`componentWillUnmount` معًا في الـ class components استدعاء [`useEffect`](/reference/react/useEffect) في الـ function components. وفي الحالات النادرة التي يهم فيها أن تعمل الشيفرة قبل أن يرسم المتصفح، يكون [`useLayoutEffect`](/reference/react/useLayoutEffect) الأقرب إلى ذلك.

[اطّلع على كيفية الانتقال.](#migrating-a-component-with-lifecycle-methods-from-a-class-to-a-function)

</Note>
---

### `componentWillMount()` {/*componentwillmount*/}

<Deprecated>

أُعيدت تسمية هذا الـ API من `componentWillMount` إلى [`UNSAFE_componentWillMount`.](#unsafe_componentwillmount) والاسم القديم مهمل (deprecated). في إصدار رئيسي مستقبلي من React، سيعمل الاسم الجديد فقط.

شغّل [`rename-unsafe-lifecycles` codemod](https://github.com/reactjs/react-codemod#rename-unsafe-lifecycles) لتحديث الـ components تلقائيًا.

</Deprecated>

---

### `componentWillReceiveProps(nextProps)` {/*componentwillreceiveprops*/}

<Deprecated>

أُعيدت تسمية هذا الـ API من `componentWillReceiveProps` إلى [`UNSAFE_componentWillReceiveProps`.](#unsafe_componentwillreceiveprops) والاسم القديم مهمل (deprecated). في إصدار رئيسي مستقبلي من React، سيعمل الاسم الجديد فقط.

شغّل [`rename-unsafe-lifecycles` codemod](https://github.com/reactjs/react-codemod#rename-unsafe-lifecycles) لتحديث الـ components تلقائيًا.

</Deprecated>

---

### `componentWillUpdate(nextProps, nextState)` {/*componentwillupdate*/}

<Deprecated>

أُعيدت تسمية هذا الـ API من `componentWillUpdate` إلى [`UNSAFE_componentWillUpdate`.](#unsafe_componentwillupdate) والاسم القديم مهمل (deprecated). في إصدار رئيسي مستقبلي من React، سيعمل الاسم الجديد فقط.

شغّل [`rename-unsafe-lifecycles` codemod](https://github.com/reactjs/react-codemod#rename-unsafe-lifecycles) لتحديث الـ components تلقائيًا.

</Deprecated>

---

### `componentWillUnmount()` {/*componentwillunmount*/}

إذا عرّفت الدالة `componentWillUnmount`، فسيستدعيها React قبل أن يُزال الـ component من الشاشة *(unmount)*. وهذا مكان شائع لإلغاء جلب البيانات أو إزالة الـ subscriptions.

ينبغي أن "يعكس" المنطق داخل `componentWillUnmount` المنطق داخل [`componentDidMount`.](#componentdidmount) فمثلًا، إذا كانت `componentDidMount` تُعدّ subscription، فيجب أن تنظّف `componentWillUnmount` ذلك الـ subscription. وإذا كان منطق التنظيف في `componentWillUnmount` يقرأ بعض الـ props أو الحالة (state)، فعادةً ستحتاج أيضًا إلى تنفيذ [`componentDidUpdate`](#componentdidupdate) لتنظيف الموارد (مثل الـ subscriptions) المقابلة للـ props والحالة القديمة.

```js {20-22}
class ChatRoom extends Component {
  state = {
    serverUrl: 'https://localhost:1234'
  };

  componentDidMount() {
    this.setupConnection();
  }

  componentDidUpdate(prevProps, prevState) {
    if (
      this.props.roomId !== prevProps.roomId ||
      this.state.serverUrl !== prevState.serverUrl
    ) {
      this.destroyConnection();
      this.setupConnection();
    }
  }

  componentWillUnmount() {
    this.destroyConnection();
  }

  // ...
}
```

[اطّلع على المزيد من الأمثلة.](#adding-lifecycle-methods-to-a-class-component)

#### المعاملات {/*componentwillunmount-parameters*/}

لا تأخذ `componentWillUnmount` أي معاملات (parameter).

#### القيمة المُرجعة {/*componentwillunmount-returns*/}

يجب ألا تُرجع `componentWillUnmount` أي شيء.

#### محاذير {/*componentwillunmount-caveats*/}

- عند تفعيل [الـ Strict Mode](/reference/react/StrictMode)، سيستدعي React في بيئة التطوير [`componentDidMount`،](#componentdidmount) ثم يستدعي فورًا `componentWillUnmount`، ثم يستدعي `componentDidMount` مرة أخرى. يساعدك هذا على ملاحظة ما إذا نسيت تنفيذ `componentWillUnmount` أو إذا كان منطقها لا "يعكس" تمامًا ما تفعله `componentDidMount`.

<Note>

في كثير من حالات الاستخدام، يكافئ تعريف `componentDidMount` و`componentDidUpdate` و`componentWillUnmount` معًا في الـ class components استدعاء [`useEffect`](/reference/react/useEffect) في الـ function components. وفي الحالات النادرة التي يهم فيها أن تعمل الشيفرة قبل أن يرسم المتصفح، يكون [`useLayoutEffect`](/reference/react/useLayoutEffect) الأقرب إلى ذلك.

[اطّلع على كيفية الانتقال.](#migrating-a-component-with-lifecycle-methods-from-a-class-to-a-function)

</Note>

---

### `forceUpdate(callback?)` {/*forceupdate*/}

تجبر الـ component على عمل re-render.

عادةً لا يكون ذلك ضروريًا. فإذا كانت الدالة [`render`](#render) في الـ component تقرأ فقط من [`this.props`](#props) أو [`this.state`](#state) أو [`this.context`،](#context) فسيعمل React re-render له تلقائيًا عندما تستدعي [`setState`](#setstate) داخل الـ component أو أحد آبائه (parent). أما إذا كانت `render` في الـ component تقرأ مباشرةً من مصدر بيانات خارجي، فعليك إخبار React بتحديث واجهة المستخدم عندما يتغير مصدر البيانات ذاك. وهذا ما تتيحه لك `forceUpdate`.

حاول تجنب كل استخدامات `forceUpdate` واقرأ فقط من `this.props` و`this.state` في `render`.

#### المعاملات {/*forceupdate-parameters*/}

* `callback` **اختياري**: إذا حُدّدت، فسيستدعي React الدالة `callback` التي زوّدتها بها بعد أن يعمل React commit للتحديث.

#### القيمة المُرجعة {/*forceupdate-returns*/}

لا تُرجع `forceUpdate` أي شيء.

#### محاذير {/*forceupdate-caveats*/}

- إذا استدعيت `forceUpdate`، فسيعمل React re-render دون استدعاء [`shouldComponentUpdate`.](#shouldcomponentupdate)

<Note>

قراءة مصدر بيانات خارجي وفرض عمل re-render للـ class components استجابةً لتغيّراته باستخدام `forceUpdate` أسلوب حلّ محلّه [`useSyncExternalStore`](/reference/react/useSyncExternalStore) في الـ function components.

</Note>

---

### `getSnapshotBeforeUpdate(prevProps, prevState)` {/*getsnapshotbeforeupdate*/}

إذا نفّذت `getSnapshotBeforeUpdate`، فسيستدعيها React مباشرةً قبل أن يحدّث الـ DOM. وهي تتيح للـ component التقاط بعض المعلومات من الـ DOM (مثل موضع التمرير) قبل أن يطرأ عليه تغيير محتمل. وأي قيمة تُرجعها دالة دورة الحياة (lifecycle) هذه تُمرَّر معاملًا (parameter) إلى [`componentDidUpdate`.](#componentdidupdate)

فمثلًا، يمكنك استخدامها في واجهة مثل سلسلة محادثة تحتاج إلى الحفاظ على موضع التمرير أثناء التحديثات:

```js {7-15,17}
class ScrollingList extends React.Component {
  constructor(props) {
    super(props);
    this.listRef = React.createRef();
  }

  getSnapshotBeforeUpdate(prevProps, prevState) {
    // Are we adding new items to the list?
    // Capture the scroll position so we can adjust scroll later.
    if (prevProps.list.length < this.props.list.length) {
      const list = this.listRef.current;
      return list.scrollHeight - list.scrollTop;
    }
    return null;
  }

  componentDidUpdate(prevProps, prevState, snapshot) {
    // If we have a snapshot value, we've just added new items.
    // Adjust scroll so these new items don't push the old ones out of view.
    // (snapshot here is the value returned from getSnapshotBeforeUpdate)
    if (snapshot !== null) {
      const list = this.listRef.current;
      list.scrollTop = list.scrollHeight - snapshot;
    }
  }

  render() {
    return (
      <div ref={this.listRef}>{/* ...contents... */}</div>
    );
  }
}
```

في المثال أعلاه، من المهم قراءة الخاصية `scrollHeight` مباشرةً في `getSnapshotBeforeUpdate`. فقراءتها في [`render`](#render) أو [`UNSAFE_componentWillReceiveProps`](#unsafe_componentwillreceiveprops) أو [`UNSAFE_componentWillUpdate`](#unsafe_componentwillupdate) ليست آمنة، لأنه قد تكون هناك فجوة زمنية بين استدعاء هذه الدوال (function) وتحديث React للـ DOM.

#### المعاملات {/*getsnapshotbeforeupdate-parameters*/}

* `prevProps`: الـ props قبل التحديث. قارن `prevProps` بـ [`this.props`](#props) لتحديد ما تغيّر.

* `prevState`: الحالة (state) قبل التحديث. قارن `prevState` بـ [`this.state`](#state) لتحديد ما تغيّر.

#### القيمة المُرجعة {/*getsnapshotbeforeupdate-returns*/}

يجب أن تُرجع قيمة لقطة (snapshot) من أي نوع (type) تريده، أو `null`. وستُمرَّر القيمة التي أرجعتها وسيطًا (argument) ثالثًا إلى [`componentDidUpdate`.](#componentdidupdate)

#### محاذير {/*getsnapshotbeforeupdate-caveats*/}

- لن تُستدعى `getSnapshotBeforeUpdate` إذا كانت [`shouldComponentUpdate`](#shouldcomponentupdate) معرَّفة وأرجعت `false`.

<Note>

في الوقت الحالي، لا يوجد مكافئ لـ `getSnapshotBeforeUpdate` في الـ function components. حالة الاستخدام هذه غير شائعة جدًا، لكن إذا احتجت إليها فعليك حاليًا كتابة class component.

</Note>

---

### `render()` {/*render*/}

الدالة `render` هي الدالة (function) الوحيدة المطلوبة في الـ class component.

ينبغي أن تحدد الدالة `render` ما تريد ظهوره على الشاشة، مثلًا:

```js {4-6}
import { Component } from 'react';

class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

قد يستدعي React الدالة `render` في أي لحظة، لذا لا تفترض أنها تعمل في وقت معيّن. وعادةً ينبغي أن تُرجع `render` قطعة من [JSX](/learn/writing-markup-with-jsx)، لكن تُدعم بضعة [أنواع (type) إرجاع أخرى](#render-returns)، مثل السلاسل النصية (string). ولحساب JSX المُرجَع، يمكن للدالة `render` قراءة [`this.props`](#props) و[`this.state`](#state) و[`this.context`](#context).

ينبغي أن تكتب الدالة `render` دالةً نقيةً (pure function)، أي أن تُرجع النتيجة نفسها إذا كانت الـ props والحالة (state) والـ context نفسها. وينبغي ألا تحتوي أيضًا على side effects (مثل إعداد الـ subscriptions) أو تتفاعل مع الـ APIs الخاصة بالمتصفح. يجب أن تحدث الـ side effects إما في معالجات الأحداث (event handler) أو في دوال مثل [`componentDidMount`.](#componentdidmount)

#### المعاملات {/*render-parameters*/}

لا تأخذ `render` أي معاملات (parameter).

#### القيمة المُرجعة {/*render-returns*/}

يمكن لـ `render` أن تُرجع أي عقدة (node) React صالحة. ويشمل ذلك عناصر (element) React مثل `<div />`، والسلاسل النصية (string)، والأرقام، و[الـ portals](/reference/react-dom/createPortal)، والعقد الفارغة (`null` و`undefined` و`true` و`false`)، ومصفوفات (array) عقد React.

#### محاذير {/*render-caveats*/}

- ينبغي كتابة `render` دالةً نقيةً (pure function) للـ props والحالة (state) والـ context. ويجب ألا تكون لها side effects.

- لن تُستدعى `render` إذا كانت [`shouldComponentUpdate`](#shouldcomponentupdate) معرَّفة وأرجعت `false`.

- عند تفعيل [الـ Strict Mode](/reference/react/StrictMode)، سيستدعي React الدالة `render` مرتين في بيئة التطوير ثم يتخلص من إحدى النتيجتين. يساعدك هذا على ملاحظة الـ side effects العرضية التي يجب نقلها خارج الدالة `render`.

- لا توجد علاقة واحد لواحد بين استدعاء `render` واستدعاء `componentDidMount` أو `componentDidUpdate` اللاحق. فقد يتخلص React من بعض نتائج استدعاءات `render` حين يكون ذلك مفيدًا.

---

### `setState(nextState, callback?)` {/*setstate*/}

استدعِ `setState` لتحديث حالة (state) الـ component الخاص بك في React.

```js {8-10}
class Form extends Component {
  state = {
    name: 'Taylor',
  };

  handleNameChange = (e) => {
    const newName = e.target.value;
    this.setState({
      name: newName
    });
  }

  render() {
    return (
      <>
        <input value={this.state.name} onChange={this.handleNameChange} />
        <p>Hello, {this.state.name}.</p>
      </>
    );
  }
}
```

تضع `setState` تغييرات حالة الـ component في قائمة الانتظار (queue). وهي تخبر React بأن هذا الـ component وأبناءه (child) يحتاجون إلى عمل re-render بالحالة الجديدة. وهذه هي الطريقة الرئيسية لتحديث واجهة المستخدم استجابةً للتفاعلات.

<Pitfall>

استدعاء `setState` **لا** يغيّر الحالة الحالية في الشيفرة التي تعمل بالفعل:

```js {6}
function handleClick() {
  console.log(this.state.name); // "Taylor"
  this.setState({
    name: 'Robin'
  });
  console.log(this.state.name); // Still "Taylor"!
}
```

إنه يؤثر فقط فيما ستُرجعه `this.state` ابتداءً من الـ render *التالي*.

</Pitfall>

يمكنك أيضًا تمرير دالة (function) إلى `setState`. وهي تتيح لك تحديث الحالة بناءً على الحالة السابقة:

```js {2-6}
  handleIncreaseAge = () => {
    this.setState(prevState => {
      return {
        age: prevState.age + 1
      };
    });
  }
```

لا يلزمك فعل ذلك، لكنه مفيد إذا أردت تحديث الحالة عدة مرات أثناء الحدث (event) نفسه.

#### المعاملات {/*setstate-parameters*/}

* `nextState`: إما كائن (object) أو دالة (function).
  * إذا مرّرت كائنًا بوصفه `nextState`، فسيُدمج دمجًا سطحيًا في `this.state`.
  * وإذا مرّرت دالة بوصفها `nextState`، فستُعامل على أنها _updater function_. يجب أن تكون نقية (pure)، وأن تأخذ الحالة (state) المعلّقة والـ props وسيطين (argument)، وأن تُرجع الكائن الذي سيُدمج دمجًا سطحيًا في `this.state`. سيضع React الـ updater function الخاص بك في قائمة الانتظار (queue) ويعمل re-render للـ component. وأثناء الـ render التالي، سيحسب React الحالة التالية بتطبيق جميع الـ updaters الموجودة في قائمة الانتظار على الحالة السابقة.

* `callback` **اختياري**: إذا حُدّدت، فسيستدعي React الدالة `callback` التي زوّدتها بها بعد أن يعمل React commit للتحديث.

#### القيمة المُرجعة {/*setstate-returns*/}

لا تُرجع `setState` أي شيء.

#### محاذير {/*setstate-caveats*/}

- فكّر في `setState` على أنها *طلب* (request) وليست أمرًا فوريًا بتحديث الـ component. فعندما تحدّث عدة components حالتها (state) استجابةً لحدث (event)، سيجمّع React تحديثاتها (batching) ويعمل لها re-render معًا في مرور واحد عند نهاية الحدث. وفي الحالة النادرة التي تحتاج فيها إلى فرض تطبيق تحديث حالة معيّن بشكل متزامن (synchronous)، يمكنك تغليفه بـ [`flushSync`،](/reference/react-dom/flushSync) لكن ذلك قد يضر بالأداء.

- لا تحدّث `setState` الخاصية `this.state` فورًا. وهذا يجعل قراءة `this.state` مباشرةً بعد استدعاء `setState` مأزقًا محتملًا. استخدم بدلًا من ذلك [`componentDidUpdate`](#componentdidupdate) أو الوسيط `callback` الخاص بـ setState، فكلاهما مضمون أن يُنفَّذ بعد تطبيق التحديث. وإذا احتجت إلى ضبط الحالة بناءً على الحالة السابقة، فيمكنك تمرير دالة (function) إلى `nextState` كما هو موضح أعلاه.

<Note>

استدعاء `setState` في الـ class components يشبه استدعاء [دالة الضبط `set`](/reference/react/useState#setstate) في الـ function components.

[اطّلع على كيفية الانتقال.](#migrating-a-component-with-state-from-a-class-to-a-function)

</Note>

---

### `shouldComponentUpdate(nextProps, nextState, nextContext)` {/*shouldcomponentupdate*/}

إذا عرّفت `shouldComponentUpdate`، فسيستدعيها React لتحديد ما إذا كان يمكن تخطي عمل re-render.

إذا كنت واثقًا من أنك تريد كتابتها يدويًا، فيمكنك مقارنة `this.props` بـ `nextProps` و`this.state` بـ `nextState` وإرجاع `false` لإخبار React بأنه يمكن تخطي التحديث.

```js {6-18}
class Rectangle extends Component {
  state = {
    isHovered: false
  };

  shouldComponentUpdate(nextProps, nextState) {
    if (
      nextProps.position.x === this.props.position.x &&
      nextProps.position.y === this.props.position.y &&
      nextProps.size.width === this.props.size.width &&
      nextProps.size.height === this.props.size.height &&
      nextState.isHovered === this.state.isHovered
    ) {
      // Nothing has changed, so a re-render is unnecessary
      return false;
    }
    return true;
  }

  // ...
}

```

يستدعي React الدالة `shouldComponentUpdate` قبل الـ render عند استقبال props أو حالة (state) جديدة. وقيمتها الافتراضية `true`. ولا تُستدعى هذه الدالة (function) عند الـ render الأول أو عند استخدام [`forceUpdate`](#forceupdate).

#### المعاملات {/*shouldcomponentupdate-parameters*/}

- `nextProps`: الـ props التالية التي سيعمل الـ component render بها. قارن `nextProps` بـ [`this.props`](#props) لتحديد ما تغيّر.
- `nextState`: الحالة (state) التالية التي سيعمل الـ component render بها. قارن `nextState` بـ [`this.state`](#props) لتحديد ما تغيّر.
- `nextContext`: الـ context التالي الذي سيعمل الـ component render به. قارن `nextContext` بـ [`this.context`](#context) لتحديد ما تغيّر. ولا يتوفر إلا إذا حدّدت [`static contextType`](#static-contexttype).

#### القيمة المُرجعة {/*shouldcomponentupdate-returns*/}

أرجع `true` إذا أردت أن يعمل الـ component re-render. وهذا هو السلوك الافتراضي.

أرجع `false` لإخبار React بأنه يمكن تخطي عمل re-render.

#### محاذير {/*shouldcomponentupdate-caveats*/}

- هذه الدالة (function) موجودة *فقط* لتحسين الأداء. فإذا كان الـ component يتعطل بدونها، فأصلح ذلك أولًا.

- فكّر في استخدام [`PureComponent`](/reference/react/PureComponent) بدلًا من كتابة `shouldComponentUpdate` يدويًا. فهو يقارن الـ props والحالة (state) مقارنةً سطحية، ويقلل احتمال تخطي تحديث ضروري.

- لا ننصح بإجراء فحوصات مساواة عميقة أو استخدام `JSON.stringify` في `shouldComponentUpdate`. فهذا يجعل الأداء غير متوقع ويعتمد على بنية بيانات كل prop وكل حالة. وفي أفضل الأحوال تخاطر بإدخال توقفات تمتد عدة ثوانٍ إلى تطبيقك، وفي أسوئها تخاطر بتعطله.

- إرجاع `false` لا يمنع الـ components الأبناء (child) من عمل re-render عندما تتغير *حالتها هي*.

- إرجاع `false` لا *يضمن* ألا يعمل الـ component re-render. فسيستخدم React القيمة المُرجعة تلميحًا، لكنه قد يختار مع ذلك أن يعمل re-render للـ component إذا كان ذلك منطقيًا لأسباب أخرى.

<Note>

تحسين الـ class components باستخدام `shouldComponentUpdate` يشبه تحسين الـ function components باستخدام [`memo`.](/reference/react/memo) وتوفر الـ function components أيضًا تحسينًا أدق باستخدام [`useMemo`.](/reference/react/useMemo)

</Note>

---

### `UNSAFE_componentWillMount()` {/*unsafe_componentwillmount*/}

إذا عرّفت `UNSAFE_componentWillMount`، فسيستدعيها React مباشرةً بعد [`constructor`.](#constructor) وهي موجودة لأسباب تاريخية فقط ويجب ألا تُستخدم في أي شيفرة جديدة. استخدم بدلًا منها أحد البدائل:

- لتهيئة الحالة (state)، صرّح بـ [`state`](#state) حقلًا في الصنف (class) أو اضبط `this.state` داخل [`constructor`.](#constructor)
- إذا احتجت إلى تنفيذ side effect أو إعداد subscription، فانقل ذلك المنطق إلى [`componentDidMount`](#componentdidmount) بدلًا من ذلك.

[اطّلع على أمثلة للابتعاد عن دوال دورة الحياة (lifecycle) غير الآمنة.](https://legacy.reactjs.org/blog/2018/03/27/update-on-async-rendering.html#examples)

#### المعاملات {/*unsafe_componentwillmount-parameters*/}

لا تأخذ `UNSAFE_componentWillMount` أي معاملات (parameter).

#### القيمة المُرجعة {/*unsafe_componentwillmount-returns*/}

يجب ألا تُرجع `UNSAFE_componentWillMount` أي شيء.

#### محاذير {/*unsafe_componentwillmount-caveats*/}

- لن تُستدعى `UNSAFE_componentWillMount` إذا نفّذ الـ component [`static getDerivedStateFromProps`](#static-getderivedstatefromprops) أو [`getSnapshotBeforeUpdate`.](#getsnapshotbeforeupdate)

- رغم اسمها، لا تضمن `UNSAFE_componentWillMount` أن يحدث *mount* للـ component فعلًا إذا كان تطبيقك يستخدم ميزات React الحديثة مثل [`Suspense`.](/reference/react/Suspense) فإذا حدث suspend لمحاولة render (مثلًا لأن شيفرة بعض الـ components الأبناء (child) لم تُحمَّل بعد)، فسيتخلص React من الشجرة (tree) قيد الإنشاء ويحاول بناء الـ component من الصفر في المحاولة التالية. ولهذا السبب فإن هذه الدالة (function) "غير آمنة". والشيفرة التي تعتمد على الـ mount (مثل إضافة subscription) ينبغي أن توضع في [`componentDidMount`.](#componentdidmount)

- تُعدّ `UNSAFE_componentWillMount` دالة دورة الحياة (lifecycle) الوحيدة التي تعمل أثناء [الـ server rendering.](/reference/react-dom/server) ولجميع الأغراض العملية هي مطابقة لـ [`constructor`،](#constructor) لذا ينبغي أن تستخدم `constructor` لهذا النوع من المنطق بدلًا منها.

<Note>

استدعاء [`setState`](#setstate) داخل `UNSAFE_componentWillMount` في class component لتهيئة الحالة (state) يكافئ تمرير تلك الحالة بوصفها الحالة الابتدائية إلى [`useState`](/reference/react/useState) في function component.

</Note>

---

### `UNSAFE_componentWillReceiveProps(nextProps, nextContext)` {/*unsafe_componentwillreceiveprops*/}

إذا عرّفت `UNSAFE_componentWillReceiveProps`، فسيستدعيها React عندما يستقبل الـ component props جديدة. وهي موجودة لأسباب تاريخية فقط ويجب ألا تُستخدم في أي شيفرة جديدة. استخدم بدلًا منها أحد البدائل:

- إذا احتجت إلى **تنفيذ side effect** (مثل جلب البيانات أو تشغيل حركة أو إعادة تهيئة subscription) استجابةً لتغيّر الـ props، فانقل ذلك المنطق إلى [`componentDidUpdate`](#componentdidupdate) بدلًا من ذلك.
- إذا احتجت إلى **تجنب إعادة حساب بعض البيانات إلا عند تغيّر prop،** فاستخدم [أداة memoization مساعدة](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#what-about-memoization) بدلًا من ذلك.
- إذا احتجت إلى **"إعادة ضبط" بعض الحالة (state) عند تغيّر prop،** ففكّر في جعل الـ component إما [متحكَّمًا به (controlled) بالكامل](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#recommendation-fully-controlled-component) أو [غير متحكَّم به (uncontrolled) بالكامل مع مفتاح (key)](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#recommendation-fully-uncontrolled-component-with-a-key).
- إذا احتجت إلى **"تعديل" بعض الحالة عند تغيّر prop،** فتحقق مما إذا كان بإمكانك حساب كل المعلومات اللازمة من الـ props وحدها أثناء الـ render. وإن لم تستطع، فاستخدم [`static getDerivedStateFromProps`](/reference/react/Component#static-getderivedstatefromprops) بدلًا من ذلك.

[اطّلع على أمثلة للابتعاد عن دوال دورة الحياة (lifecycle) غير الآمنة.](https://legacy.reactjs.org/blog/2018/03/27/update-on-async-rendering.html#updating-state-based-on-props)

#### المعاملات {/*unsafe_componentwillreceiveprops-parameters*/}

- `nextProps`: الـ props التالية التي سيستقبلها الـ component من الـ component الأب (parent). قارن `nextProps` بـ [`this.props`](#props) لتحديد ما تغيّر.
- `nextContext`: الـ context التالي الذي سيستقبله الـ component من أقرب provider. قارن `nextContext` بـ [`this.context`](#context) لتحديد ما تغيّر. ولا يتوفر إلا إذا حدّدت [`static contextType`](#static-contexttype).

#### القيمة المُرجعة {/*unsafe_componentwillreceiveprops-returns*/}

يجب ألا تُرجع `UNSAFE_componentWillReceiveProps` أي شيء.

#### محاذير {/*unsafe_componentwillreceiveprops-caveats*/}

- لن تُستدعى `UNSAFE_componentWillReceiveProps` إذا نفّذ الـ component [`static getDerivedStateFromProps`](#static-getderivedstatefromprops) أو [`getSnapshotBeforeUpdate`.](#getsnapshotbeforeupdate)

- رغم اسمها، لا تضمن `UNSAFE_componentWillReceiveProps` أن الـ component *سيستقبل* تلك الـ props فعلًا إذا كان تطبيقك يستخدم ميزات React الحديثة مثل [`Suspense`.](/reference/react/Suspense) فإذا حدث suspend لمحاولة render (مثلًا لأن شيفرة بعض الـ components الأبناء (child) لم تُحمَّل بعد)، فسيتخلص React من الشجرة (tree) قيد الإنشاء ويحاول بناء الـ component من الصفر في المحاولة التالية. وبحلول محاولة الـ render التالية قد تكون الـ props مختلفة. ولهذا السبب فإن هذه الدالة (function) "غير آمنة". والشيفرة التي ينبغي أن تعمل فقط للتحديثات التي يعمل لها React commit (مثل إعادة ضبط subscription) ينبغي أن توضع في [`componentDidUpdate`.](#componentdidupdate)

- لا تعني `UNSAFE_componentWillReceiveProps` أن الـ component استقبل props *مختلفة* عن المرة السابقة. عليك مقارنة `nextProps` و`this.props` بنفسك لمعرفة ما إذا تغيّر شيء.

- لا يستدعي React الدالة `UNSAFE_componentWillReceiveProps` بالـ props الأولية أثناء الـ mount. فهو لا يستدعيها إلا إذا كانت بعض الـ props الخاصة بالـ component ستُحدَّث. فمثلًا، استدعاء [`setState`](#setstate) لا يُطلق عادةً `UNSAFE_componentWillReceiveProps` داخل الـ component نفسه.

<Note>

استدعاء [`setState`](#setstate) داخل `UNSAFE_componentWillReceiveProps` في class component لـ"تعديل" الحالة (state) يكافئ [استدعاء دالة الضبط `set` من `useState` أثناء الـ render](/reference/react/useState#storing-information-from-previous-renders) في function component.

</Note>

---

### `UNSAFE_componentWillUpdate(nextProps, nextState)` {/*unsafe_componentwillupdate*/}


إذا عرّفت `UNSAFE_componentWillUpdate`، فسيستدعيها React قبل الـ render بالـ props أو الحالة (state) الجديدة. وهي موجودة لأسباب تاريخية فقط ويجب ألا تُستخدم في أي شيفرة جديدة. استخدم بدلًا منها أحد البدائل:

- إذا احتجت إلى تنفيذ side effect (مثل جلب البيانات أو تشغيل حركة أو إعادة تهيئة subscription) استجابةً لتغيّر الـ props أو الحالة، فانقل ذلك المنطق إلى [`componentDidUpdate`](#componentdidupdate) بدلًا من ذلك.
- إذا احتجت إلى قراءة بعض المعلومات من الـ DOM (مثل حفظ موضع التمرير الحالي) لتستخدمها لاحقًا في [`componentDidUpdate`](#componentdidupdate)، فاقرأها داخل [`getSnapshotBeforeUpdate`](#getsnapshotbeforeupdate) بدلًا من ذلك.

[اطّلع على أمثلة للابتعاد عن دوال دورة الحياة (lifecycle) غير الآمنة.](https://legacy.reactjs.org/blog/2018/03/27/update-on-async-rendering.html#examples)

#### المعاملات {/*unsafe_componentwillupdate-parameters*/}

- `nextProps`: الـ props التالية التي سيعمل الـ component render بها. قارن `nextProps` بـ [`this.props`](#props) لتحديد ما تغيّر.
- `nextState`: الحالة (state) التالية التي سيعمل الـ component render بها. قارن `nextState` بـ [`this.state`](#state) لتحديد ما تغيّر.

#### القيمة المُرجعة {/*unsafe_componentwillupdate-returns*/}

يجب ألا تُرجع `UNSAFE_componentWillUpdate` أي شيء.

#### محاذير {/*unsafe_componentwillupdate-caveats*/}

- لن تُستدعى `UNSAFE_componentWillUpdate` إذا كانت [`shouldComponentUpdate`](#shouldcomponentupdate) معرَّفة وأرجعت `false`.

- لن تُستدعى `UNSAFE_componentWillUpdate` إذا نفّذ الـ component [`static getDerivedStateFromProps`](#static-getderivedstatefromprops) أو [`getSnapshotBeforeUpdate`.](#getsnapshotbeforeupdate)

- استدعاء [`setState`](#setstate)، أو أي دالة (function) تؤدي إلى استدعائها (مثل عمل dispatch لـ action في Redux)، أثناء `componentWillUpdate` غير مدعوم.

- رغم اسمها، لا تضمن `UNSAFE_componentWillUpdate` أن الـ component *سيُحدَّث* فعلًا إذا كان تطبيقك يستخدم ميزات React الحديثة مثل [`Suspense`.](/reference/react/Suspense) فإذا حدث suspend لمحاولة render (مثلًا لأن شيفرة بعض الـ components الأبناء (child) لم تُحمَّل بعد)، فسيتخلص React من الشجرة (tree) قيد الإنشاء ويحاول بناء الـ component من الصفر في المحاولة التالية. وبحلول محاولة الـ render التالية قد تكون الـ props والحالة (state) مختلفة. ولهذا السبب فإن هذه الدالة "غير آمنة". والشيفرة التي ينبغي أن تعمل فقط للتحديثات التي يعمل لها React commit (مثل إعادة ضبط subscription) ينبغي أن توضع في [`componentDidUpdate`.](#componentdidupdate)

- لا تعني `UNSAFE_componentWillUpdate` أن الـ component استقبل props أو حالة *مختلفة* عن المرة السابقة. عليك مقارنة `nextProps` بـ `this.props` و`nextState` بـ `this.state` بنفسك لمعرفة ما إذا تغيّر شيء.

- لا يستدعي React الدالة `UNSAFE_componentWillUpdate` بالـ props والحالة الابتدائية أثناء الـ mount.

<Note>

لا يوجد مكافئ مباشر لـ `UNSAFE_componentWillUpdate` في الـ function components.

</Note>

---

### `static contextType` {/*static-contexttype*/}

إذا أردت قراءة [`this.context`](#context-instance-field) من الـ class component، فيجب أن تحدد أي context يحتاج إلى قراءته. ويجب أن يكون الـ context الذي تحدده بوصفه `static contextType` قيمةً أُنشئت سابقًا بواسطة [`createContext`.](/reference/react/createContext)

```js {2}
class Button extends Component {
  static contextType = ThemeContext;

  render() {
    const theme = this.context;
    const className = 'button-' + theme;
    return (
      <button className={className}>
        {this.props.children}
      </button>
    );
  }
}
```

<Note>

قراءة `this.context` في الـ class components تكافئ [`useContext`](/reference/react/useContext) في الـ function components.

[اطّلع على كيفية الانتقال.](#migrating-a-component-with-context-from-a-class-to-a-function)

</Note>

---

### `static defaultProps` {/*static-defaultprops*/}

يمكنك تعريف `static defaultProps` لضبط الـ props الافتراضية للصنف (class). وستُستخدم للـ props ذات القيمة `undefined` والـ props المفقودة، لكن ليس للـ props ذات القيمة `null`.

فمثلًا، هكذا تحدد أن الـ prop `color` ينبغي أن تكون قيمته الافتراضية `'blue'`:

```js {2-4}
class Button extends Component {
  static defaultProps = {
    color: 'blue'
  };

  render() {
    return <button className={this.props.color}>click me</button>;
  }
}
```

إذا لم يُمرَّر الـ prop `color` أو كان `undefined`، فسيُضبط افتراضيًا على `'blue'`:

```js
<>
  {/* this.props.color is "blue" */}
  <Button />

  {/* this.props.color is "blue" */}
  <Button color={undefined} />

  {/* this.props.color is null */}
  <Button color={null} />

  {/* this.props.color is "red" */}
  <Button color="red" />
</>
```

<Note>

تعريف `defaultProps` في الـ class components يشبه استخدام [القيم الافتراضية](/learn/passing-props-to-a-component#specifying-a-default-value-for-a-prop) في الـ function components.

</Note>

---

### `static getDerivedStateFromError(error)` {/*static-getderivedstatefromerror*/}

إذا عرّفت `static getDerivedStateFromError`، فسيستدعيها React عندما يرمي component ابن (child) (بما في ذلك الأبناء البعيدون) خطأً أثناء الـ render. يتيح لك هذا عرض رسالة خطأ بدلًا من مسح الواجهة.

وعادةً تُستخدم مع [`componentDidCatch`](#componentdidcatch) التي تتيح لك إرسال تقرير الخطأ إلى خدمة تحليلات ما. ويسمى الـ component الذي يملك هاتين الدالتين (function) *Error Boundary*.

[اطّلع على مثال.](#catching-rendering-errors-with-an-error-boundary)

#### المعاملات {/*static-getderivedstatefromerror-parameters*/}

* `error`: الخطأ الذي رُمي. عمليًا سيكون عادةً نسخة من [`Error`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error)، لكن هذا غير مضمون لأن JavaScript تسمح بأن [تُرمى (`throw`)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/throw) أي قيمة، بما في ذلك السلاسل النصية (string) أو حتى `null`.

#### القيمة المُرجعة {/*static-getderivedstatefromerror-returns*/}

يجب أن تُرجع `static getDerivedStateFromError` الحالة (state) التي تأمر الـ component بعرض رسالة الخطأ.

#### محاذير {/*static-getderivedstatefromerror-caveats*/}

* يجب أن تكون `static getDerivedStateFromError` دالة نقية (pure function). وإذا أردت تنفيذ side effect (مثل استدعاء خدمة تحليلات)، فعليك أن تنفّذ [`componentDidCatch`](#componentdidcatch) أيضًا.

<Note>

لا يوجد حتى الآن مكافئ مباشر لـ `static getDerivedStateFromError` في الـ function components. إذا أردت تجنب إنشاء class components، فاكتب component واحدًا باسم `ErrorBoundary` كما في المثال أعلاه واستخدمه في تطبيقك كله. أو استخدم الـ package [`react-error-boundary`](https://github.com/bvaughn/react-error-boundary) الذي يفعل ذلك.

</Note>

---

### `static getDerivedStateFromProps(props, state)` {/*static-getderivedstatefromprops*/}

إذا عرّفت `static getDerivedStateFromProps`، فسيستدعيها React مباشرةً قبل استدعاء [`render`،](#render) سواء عند الـ mount الأول أو عند التحديثات اللاحقة. ويجب أن تُرجع كائنًا (object) لتحديث الحالة (state)، أو `null` لعدم تحديث شيء.

توجد هذه الدالة (function) من أجل [حالات استخدام نادرة](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#when-to-use-derived-state) تعتمد فيها الحالة على تغيّر الـ props بمرور الوقت. فمثلًا، يعيد الـ component `Form` هذا ضبط حالة `email` عندما يتغير الـ prop `userID`:

```js {7-18}
class Form extends Component {
  state = {
    email: this.props.defaultEmail,
    prevUserID: this.props.userID
  };

  static getDerivedStateFromProps(props, state) {
    // Any time the current user changes,
    // Reset any parts of state that are tied to that user.
    // In this simple example, that's just the email.
    if (props.userID !== state.prevUserID) {
      return {
        prevUserID: props.userID,
        email: props.defaultEmail
      };
    }
    return null;
  }

  // ...
}
```

لاحظ أن هذا النمط يتطلب منك الاحتفاظ بقيمة سابقة للـ prop (مثل `userID`) في الحالة (مثل `prevUserID`).

<Pitfall>

اشتقاق الحالة يؤدي إلى شيفرة مطوّلة ويجعل التفكير في الـ components صعبًا. [تأكد من أنك على دراية بالبدائل الأبسط:](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html)

- إذا احتجت إلى **تنفيذ side effect** (مثل جلب البيانات أو تشغيل حركة) استجابةً لتغيّر في الـ props، فاستخدم الدالة [`componentDidUpdate`](#componentdidupdate) بدلًا من ذلك.
- إذا أردت **إعادة حساب بعض البيانات فقط عند تغيّر prop،** [فاستخدم أداة memoization مساعدة بدلًا من ذلك.](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#what-about-memoization)
- إذا أردت **"إعادة ضبط" بعض الحالة عند تغيّر prop،** ففكّر في جعل الـ component إما [متحكَّمًا به (controlled) بالكامل](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#recommendation-fully-controlled-component) أو [غير متحكَّم به (uncontrolled) بالكامل مع مفتاح (key)](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#recommendation-fully-uncontrolled-component-with-a-key).

</Pitfall>

#### المعاملات {/*static-getderivedstatefromprops-parameters*/}

- `props`: الـ props التالية التي سيعمل الـ component render بها.
- `state`: الحالة (state) التالية التي سيعمل الـ component render بها.

#### القيمة المُرجعة {/*static-getderivedstatefromprops-returns*/}

تُرجع `static getDerivedStateFromProps` كائنًا (object) لتحديث الحالة (state)، أو `null` لعدم تحديث شيء.

#### محاذير {/*static-getderivedstatefromprops-caveats*/}

- تُستدعى هذه الدالة (function) في *كل* render، أيًّا كان السبب. وهذا يختلف عن [`UNSAFE_componentWillReceiveProps`](#unsafe_componentwillreceiveprops) التي لا تُستدعى إلا عندما يتسبب الـ component الأب (parent) في re-render، وليس نتيجةً لـ `setState` محلية.

- لا يمكن لهذه الدالة الوصول إلى نسخة الـ component. وإن شئت، يمكنك إعادة استخدام بعض الشيفرة بين `static getDerivedStateFromProps` وبقية دوال الصنف (class) باستخراج دوال نقية (pure function) لـ props الـ component وحالته خارج تعريف الصنف.

<Note>

تنفيذ `static getDerivedStateFromProps` في class component يكافئ [استدعاء دالة الضبط `set` من `useState` أثناء الـ render](/reference/react/useState#storing-information-from-previous-renders) في function component.
</Note>

---

## الاستخدام {/*usage*/}

### تعريف class component {/*defining-a-class-component*/}

لتعريف component في React على شكل صنف، وسّع الصنف (class) المضمَّن `Component` وعرّف [الدالة `render`:](#render)

```js
import { Component } from 'react';

class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

سيستدعي React دالتك [`render`](#render) كلما احتاج إلى معرفة ما سيعرضه على الشاشة. وعادةً ستُرجع منها بعض [JSX](/learn/writing-markup-with-jsx). ويجب أن تكون دالتك `render` [دالة نقية (pure function):](https://en.wikipedia.org/wiki/Pure_function) أي أن تحسب JSX فقط.

وعلى غرار [الـ function components،](/learn/your-first-component#defining-a-component) يمكن للـ class component أن [يستقبل المعلومات عبر الـ props](/learn/your-first-component#defining-a-component) من الـ component الأب (parent). غير أن صياغة (syntax) قراءة الـ props تختلف. فمثلًا، إذا عرض الـ component الأب `<Greeting name="Taylor" />`، فيمكنك قراءة الـ prop `name` من [`this.props`](#props) هكذا: `this.props.name`:

<Sandpack>

```js
import { Component } from 'react';

class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}

export default function App() {
  return (
    <>
      <Greeting name="Sara" />
      <Greeting name="Cahal" />
      <Greeting name="Edite" />
    </>
  );
}
```

</Sandpack>

لاحظ أن الـ Hooks (وهي الدوال (function) التي تبدأ بـ `use` مثل [`useState`](/reference/react/useState)) غير مدعومة داخل الـ class components.

<Pitfall>

نوصي بتعريف الـ components على شكل دوال بدلًا من الأصناف. [اطّلع على كيفية الانتقال.](#migrating-a-simple-component-from-a-class-to-a-function)

</Pitfall>

---

### إضافة حالة إلى class component {/*adding-state-to-a-class-component*/}

لإضافة [حالة (state)](/learn/state-a-components-memory) إلى صنف (class)، أسند كائنًا (object) إلى خاصية (property) تسمى [`state`](#state). ولتحديث الحالة، استدعِ [`this.setState`](#setstate).

<Sandpack>

```js
import { Component } from 'react';

export default class Counter extends Component {
  state = {
    name: 'Taylor',
    age: 42,
  };

  handleNameChange = (e) => {
    this.setState({
      name: e.target.value
    });
  }

  handleAgeChange = () => {
    this.setState({
      age: this.state.age + 1
    });
  };

  render() {
    return (
      <>
        <input
          value={this.state.name}
          onChange={this.handleNameChange}
        />
        <button onClick={this.handleAgeChange}>
          Increment age
        </button>
        <p>Hello, {this.state.name}. You are {this.state.age}.</p>
      </>
    );
  }
}
```

```css
button { display: block; margin-top: 10px; }
```

</Sandpack>

<Pitfall>

نوصي بتعريف الـ components على شكل دوال (function) بدلًا من الأصناف. [اطّلع على كيفية الانتقال.](#migrating-a-component-with-state-from-a-class-to-a-function)

</Pitfall>

---

### إضافة دوال دورة الحياة إلى class component {/*adding-lifecycle-methods-to-a-class-component*/}

هناك بضع دوال (function) خاصة يمكنك تعريفها في صنفك (class).

إذا عرّفت الدالة [`componentDidMount`](#componentdidmount)، فسيستدعيها React عندما يُضاف الـ component إلى الشاشة *(mount)*. وسيستدعي React الدالة [`componentDidUpdate`](#componentdidupdate) بعد أن يعمل re-render للـ component بسبب تغيّر الـ props أو الحالة (state). وسيستدعي React الدالة [`componentWillUnmount`](#componentwillunmount) بعد أن يُزال الـ component من الشاشة *(unmount)*.

إذا نفّذت `componentDidMount`، فعادةً ستحتاج إلى تنفيذ دوال دورة الحياة (lifecycle) الثلاث كلها لتجنب الأخطاء. فمثلًا، إذا كانت `componentDidMount` تقرأ بعض الحالة أو الـ props، فعليك أيضًا تنفيذ `componentDidUpdate` للتعامل مع تغيّرها، و`componentWillUnmount` لتنظيف كل ما كانت `componentDidMount` تفعله.

فمثلًا، يحافظ الـ component `ChatRoom` هذا على مزامنة اتصال المحادثة مع الـ props والحالة:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [show, setShow] = useState(false);
  return (
    <>
      <label>
        Choose the chat room:{' '}
        <select
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        >
          <option value="general">general</option>
          <option value="travel">travel</option>
          <option value="music">music</option>
        </select>
      </label>
      <button onClick={() => setShow(!show)}>
        {show ? 'Close chat' : 'Open chat'}
      </button>
      {show && <hr />}
      {show && <ChatRoom roomId={roomId} />}
    </>
  );
}
```

```js src/ChatRoom.js active
import { Component } from 'react';
import { createConnection } from './chat.js';

export default class ChatRoom extends Component {
  state = {
    serverUrl: 'https://localhost:1234'
  };

  componentDidMount() {
    this.setupConnection();
  }

  componentDidUpdate(prevProps, prevState) {
    if (
      this.props.roomId !== prevProps.roomId ||
      this.state.serverUrl !== prevState.serverUrl
    ) {
      this.destroyConnection();
      this.setupConnection();
    }
  }

  componentWillUnmount() {
    this.destroyConnection();
  }

  setupConnection() {
    this.connection = createConnection(
      this.state.serverUrl,
      this.props.roomId
    );
    this.connection.connect();
  }

  destroyConnection() {
    this.connection.disconnect();
    this.connection = null;
  }

  render() {
    return (
      <>
        <label>
          Server URL:{' '}
          <input
            value={this.state.serverUrl}
            onChange={e => {
              this.setState({
                serverUrl: e.target.value
              });
            }}
          />
        </label>
        <h1>Welcome to the {this.props.roomId} room!</h1>
      </>
    );
  }
}
```

```js src/chat.js
export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

لاحظ أنه في بيئة التطوير، عند تفعيل [الـ Strict Mode](/reference/react/StrictMode)، سيستدعي React الدالة `componentDidMount`، ثم يستدعي فورًا `componentWillUnmount`، ثم يستدعي `componentDidMount` مرة أخرى. يساعدك هذا على ملاحظة ما إذا نسيت تنفيذ `componentWillUnmount` أو إذا كان منطقها لا "يعكس" تمامًا ما تفعله `componentDidMount`.

<Pitfall>

نوصي بتعريف الـ components على شكل دوال بدلًا من الأصناف. [اطّلع على كيفية الانتقال.](#migrating-a-component-with-lifecycle-methods-from-a-class-to-a-function)

</Pitfall>

---

### التقاط أخطاء الـ render باستخدام الـ Error Boundary {/*catching-rendering-errors-with-an-error-boundary*/}

افتراضيًا، إذا رمى تطبيقك خطأً أثناء الـ render، فسيزيل React واجهته من الشاشة. ولمنع ذلك، يمكنك تغليف جزء من واجهتك بـ *Error Boundary*. الـ Error Boundary هو component خاص يتيح لك عرض واجهة fallback بدلًا من الجزء الذي تعطل، مثل رسالة خطأ.

<Note>
لا تلتقط الـ Error Boundaries الأخطاء في الحالات التالية:

- معالجات الأحداث (event handler) [(اعرف المزيد)](/learn/responding-to-events)
- [الـ server rendering](/reference/react-dom/server)
- الأخطاء المرمية في الـ Error Boundary نفسه وليس في أبنائه (child)
- الشيفرة غير المتزامنة (asynchronous)، مثل الـ callbacks في `setTimeout` أو `requestAnimationFrame`؛ والاستثناء هو استخدام الدالة [`startTransition`](/reference/react/useTransition#starttransition) التي يُرجعها الـ Hook [`useTransition`](/reference/react/useTransition). فالأخطاء المرمية داخل دالة (function) الـ Transition تلتقطها الـ Error Boundaries [(اعرف المزيد)](/reference/react/useTransition#displaying-an-error-to-users-with-error-boundary)

</Note>

لتنفيذ component من نوع Error Boundary، عليك توفير [`static getDerivedStateFromError`](#static-getderivedstatefromerror) التي تتيح لك تحديث الحالة (state) استجابةً لخطأ وعرض رسالة خطأ للمستخدم. ويمكنك اختياريًا تنفيذ [`componentDidCatch`](#componentdidcatch) لإضافة بعض المنطق الإضافي، مثل تسجيل الخطأ في خدمة تحليلات.

باستخدام [`captureOwnerStack`](/reference/react/captureOwnerStack) يمكنك تضمين الـ owner stack أثناء التطوير.

```js {9-12,14-27}
import * as React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI.
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    logErrorToMyService(
      error,
      // Example "componentStack":
      //   in ComponentThatThrows (created by App)
      //   in ErrorBoundary (created by App)
      //   in div (created by App)
      //   in App
      info.componentStack,
      // Warning: `captureOwnerStack` is not available in production.
      React.captureOwnerStack(),
    );
  }

  render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      return this.props.fallback;
    }

    return this.props.children;
  }
}
```

ثم يمكنك تغليف جزء من شجرة (tree) الـ components به:

```js {1,3}
<ErrorBoundary fallback={<p>Something went wrong</p>}>
  <Profile />
</ErrorBoundary>
```

إذا رمى `Profile` أو أحد الـ components الأبناء له خطأً، ف"سيلتقط" `ErrorBoundary` ذلك الخطأ، ويعرض واجهة fallback برسالة الخطأ التي زوّدته بها، ويرسل تقريرًا بالخطأ من بيئة الإنتاج إلى خدمة الإبلاغ عن الأخطاء لديك.

لا يلزمك تغليف كل component بـ Error Boundary مستقل. وعندما تفكّر في [مستوى تفصيل الـ Error Boundaries،](https://www.brandondail.com/posts/fault-tolerance-react) انظر أين يكون عرض رسالة الخطأ منطقيًا. فمثلًا، في تطبيق مراسلة، من المنطقي وضع Error Boundary حول قائمة المحادثات. ومن المنطقي أيضًا وضع واحد حول كل رسالة على حدة. أما وضع واحد حول كل صورة رمزية (avatar) فليس منطقيًا.

<Note>

لا توجد حاليًا طريقة لكتابة Error Boundary على شكل function component. غير أنك لست مضطرًا إلى كتابة صنف (class) الـ Error Boundary بنفسك. فمثلًا، يمكنك استخدام [`react-error-boundary`](https://github.com/bvaughn/react-error-boundary) بدلًا من ذلك.

</Note>

---

## البدائل {/*alternatives*/}

### الانتقال بـ component بسيط من صنف إلى دالة {/*migrating-a-simple-component-from-a-class-to-a-function*/}

عادةً ستعرّف [الـ components على شكل دوال (function)](/learn/your-first-component#defining-a-component) بدلًا من ذلك.

فمثلًا، افترض أنك تحوّل هذا الـ class component `Greeting` إلى دالة:

<Sandpack>
```js
import { Component } from 'react';

class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}

export default function App() {
  return (
    <>
      <Greeting name="Sara" />
      <Greeting name="Cahal" />
      <Greeting name="Edite" />
    </>
  );
}
```

</Sandpack>

عرّف دالة تسمى `Greeting`. هنا ستنقل جسم دالتك `render`.

```js
function Greeting() {
  // ... move the code from the render method here ...
}
```

بدلًا من `this.props.name`، عرّف الـ prop `name` [باستخدام صياغة التفكيك (destructuring syntax)](/learn/passing-props-to-a-component) واقرأه مباشرةً:

```js
function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>;
}
```

وهذا مثال كامل:

<Sandpack>

```js
function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>;
}

export default function App() {
  return (
    <>
      <Greeting name="Sara" />
      <Greeting name="Cahal" />
      <Greeting name="Edite" />
    </>
  );
}
```

</Sandpack>

---

### الانتقال بـ component له حالة من صنف إلى دالة {/*migrating-a-component-with-state-from-a-class-to-a-function*/}

افترض أنك تحوّل هذا الـ class component `Counter` إلى دالة (function):

<Sandpack>

```js
import { Component } from 'react';

export default class Counter extends Component {
  state = {
    name: 'Taylor',
    age: 42,
  };

  handleNameChange = (e) => {
    this.setState({
      name: e.target.value
    });
  }

  handleAgeChange = (e) => {
    this.setState({
      age: this.state.age + 1
    });
  };

  render() {
    return (
      <>
        <input
          value={this.state.name}
          onChange={this.handleNameChange}
        />
        <button onClick={this.handleAgeChange}>
          Increment age
        </button>
        <p>Hello, {this.state.name}. You are {this.state.age}.</p>
      </>
    );
  }
}
```

```css
button { display: block; margin-top: 10px; }
```

</Sandpack>

ابدأ بالتصريح بدالة مع [متغيرات الحالة (state variable)](/reference/react/useState#adding-state-to-a-component) اللازمة:

```js {4-5}
import { useState } from 'react';

function Counter() {
  const [name, setName] = useState('Taylor');
  const [age, setAge] = useState(42);
  // ...
```

بعد ذلك، حوّل معالجات الأحداث (event handler):

```js {5-7,9-11}
function Counter() {
  const [name, setName] = useState('Taylor');
  const [age, setAge] = useState(42);

  function handleNameChange(e) {
    setName(e.target.value);
  }

  function handleAgeChange() {
    setAge(age + 1);
  }
  // ...
```

وأخيرًا، استبدل كل المراجع التي تبدأ بـ `this` بالمتغيرات (variable) والدوال التي عرّفتها في الـ component. فمثلًا، استبدل `this.state.age` بـ `age`، واستبدل `this.handleNameChange` بـ `handleNameChange`.

وهذا component محوَّل بالكامل:

<Sandpack>

```js
import { useState } from 'react';

export default function Counter() {
  const [name, setName] = useState('Taylor');
  const [age, setAge] = useState(42);

  function handleNameChange(e) {
    setName(e.target.value);
  }

  function handleAgeChange() {
    setAge(age + 1);
  }

  return (
    <>
      <input
        value={name}
        onChange={handleNameChange}
      />
      <button onClick={handleAgeChange}>
        Increment age
      </button>
      <p>Hello, {name}. You are {age}.</p>
    </>
  )
}
```

```css
button { display: block; margin-top: 10px; }
```

</Sandpack>

---

### الانتقال بـ component له دوال دورة حياة من صنف إلى دالة {/*migrating-a-component-with-lifecycle-methods-from-a-class-to-a-function*/}

افترض أنك تحوّل هذا الـ class component `ChatRoom` الذي يملك دوال دورة حياة (lifecycle) إلى دالة (function):

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [show, setShow] = useState(false);
  return (
    <>
      <label>
        Choose the chat room:{' '}
        <select
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        >
          <option value="general">general</option>
          <option value="travel">travel</option>
          <option value="music">music</option>
        </select>
      </label>
      <button onClick={() => setShow(!show)}>
        {show ? 'Close chat' : 'Open chat'}
      </button>
      {show && <hr />}
      {show && <ChatRoom roomId={roomId} />}
    </>
  );
}
```

```js src/ChatRoom.js active
import { Component } from 'react';
import { createConnection } from './chat.js';

export default class ChatRoom extends Component {
  state = {
    serverUrl: 'https://localhost:1234'
  };

  componentDidMount() {
    this.setupConnection();
  }

  componentDidUpdate(prevProps, prevState) {
    if (
      this.props.roomId !== prevProps.roomId ||
      this.state.serverUrl !== prevState.serverUrl
    ) {
      this.destroyConnection();
      this.setupConnection();
    }
  }

  componentWillUnmount() {
    this.destroyConnection();
  }

  setupConnection() {
    this.connection = createConnection(
      this.state.serverUrl,
      this.props.roomId
    );
    this.connection.connect();
  }

  destroyConnection() {
    this.connection.disconnect();
    this.connection = null;
  }

  render() {
    return (
      <>
        <label>
          Server URL:{' '}
          <input
            value={this.state.serverUrl}
            onChange={e => {
              this.setState({
                serverUrl: e.target.value
              });
            }}
          />
        </label>
        <h1>Welcome to the {this.props.roomId} room!</h1>
      </>
    );
  }
}
```

```js src/chat.js
export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

أولًا، تحقق من أن [`componentWillUnmount`](#componentwillunmount) لديك تفعل عكس ما تفعله [`componentDidMount`.](#componentdidmount) في المثال أعلاه هذا صحيح: فهي تقطع الاتصال الذي تُعدّه `componentDidMount`. وإذا كان هذا المنطق مفقودًا، فأضفه أولًا.

بعد ذلك، تحقق من أن الدالة [`componentDidUpdate`](#componentdidupdate) لديك تتعامل مع تغيّر أي props أو حالة (state) تستخدمها في `componentDidMount`. في المثال أعلاه، تستدعي `componentDidMount` الدالة `setupConnection` التي تقرأ `this.state.serverUrl` و`this.props.roomId`. ولهذا تتحقق `componentDidUpdate` مما إذا كانت `this.state.serverUrl` و`this.props.roomId` قد تغيّرتا، وتعيد ضبط الاتصال إن حدث ذلك. وإذا كان منطق `componentDidUpdate` لديك مفقودًا أو لا يتعامل مع تغيّر كل الـ props والحالة ذات الصلة، فأصلح ذلك أولًا.

في المثال أعلاه، يربط المنطق داخل دوال دورة الحياة الـ component بنظام خارج React، خادم (server) محادثة. ولربط component بنظام خارجي، [صِف هذا المنطق بـ Effect واحد:](/reference/react/useEffect#connecting-to-an-external-system)

```js {6-12}
import { useState, useEffect } from 'react';

function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [serverUrl, roomId]);

  // ...
}
```

يكافئ استدعاء [`useEffect`](/reference/react/useEffect) هذا المنطق في دوال دورة الحياة أعلاه. وإذا كانت دوال دورة الحياة لديك تفعل عدة أشياء غير مترابطة، [فقسّمها إلى عدة Effects مستقلة.](/learn/removing-effect-dependencies#is-your-effect-doing-several-unrelated-things) وهذا مثال كامل يمكنك التجريب عليه:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  const [show, setShow] = useState(false);
  return (
    <>
      <label>
        Choose the chat room:{' '}
        <select
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        >
          <option value="general">general</option>
          <option value="travel">travel</option>
          <option value="music">music</option>
        </select>
      </label>
      <button onClick={() => setShow(!show)}>
        {show ? 'Close chat' : 'Open chat'}
      </button>
      {show && <hr />}
      {show && <ChatRoom roomId={roomId} />}
    </>
  );
}
```

```js src/ChatRoom.js active
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';

export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
    const connection = createConnection(serverUrl, roomId);
    connection.connect();
    return () => {
      connection.disconnect();
    };
  }, [roomId, serverUrl]);

  return (
    <>
      <label>
        Server URL:{' '}
        <input
          value={serverUrl}
          onChange={e => setServerUrl(e.target.value)}
        />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
    </>
  );
}
```

```js src/chat.js
export function createConnection(serverUrl, roomId) {
  // A real implementation would actually connect to the server
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
    },
    disconnect() {
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl);
    }
  };
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

<Note>

إذا كان الـ component لا يتزامن مع أي أنظمة خارجية، [فقد لا تحتاج إلى Effect.](/learn/you-might-not-need-an-effect)

</Note>

---

### الانتقال بـ component يستخدم الـ context من صنف إلى دالة {/*migrating-a-component-with-context-from-a-class-to-a-function*/}

في هذا المثال، تقرأ الـ class components `Panel` و`Button` الـ [context](/learn/passing-data-deeply-with-context) من [`this.context`:](#context)

<Sandpack>

```js
import { createContext, Component } from 'react';

const ThemeContext = createContext(null);

class Panel extends Component {
  static contextType = ThemeContext;

  render() {
    const theme = this.context;
    const className = 'panel-' + theme;
    return (
      <section className={className}>
        <h1>{this.props.title}</h1>
        {this.props.children}
      </section>
    );
  }
}

class Button extends Component {
  static contextType = ThemeContext;

  render() {
    const theme = this.context;
    const className = 'button-' + theme;
    return (
      <button className={className}>
        {this.props.children}
      </button>
    );
  }
}

function Form() {
  return (
    <Panel title="Welcome">
      <Button>Sign up</Button>
      <Button>Log in</Button>
    </Panel>
  );
}

export default function MyApp() {
  return (
    <ThemeContext value="dark">
      <Form />
    </ThemeContext>
  )
}
```

```css
.panel-light,
.panel-dark {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
}
.panel-light {
  color: #222;
  background: #fff;
}

.panel-dark {
  color: #fff;
  background: rgb(23, 32, 42);
}

.button-light,
.button-dark {
  border: 1px solid #777;
  padding: 5px;
  margin-right: 10px;
  margin-top: 10px;
}

.button-dark {
  background: #222;
  color: #fff;
}

.button-light {
  background: #fff;
  color: #222;
}
```

</Sandpack>

عندما تحوّلهما إلى function components، استبدل `this.context` باستدعاءات [`useContext`](/reference/react/useContext):

<Sandpack>

```js
import { createContext, useContext } from 'react';

const ThemeContext = createContext(null);

function Panel({ title, children }) {
  const theme = useContext(ThemeContext);
  const className = 'panel-' + theme;
  return (
    <section className={className}>
      <h1>{title}</h1>
      {children}
    </section>
  )
}

function Button({ children }) {
  const theme = useContext(ThemeContext);
  const className = 'button-' + theme;
  return (
    <button className={className}>
      {children}
    </button>
  );
}

function Form() {
  return (
    <Panel title="Welcome">
      <Button>Sign up</Button>
      <Button>Log in</Button>
    </Panel>
  );
}

export default function MyApp() {
  return (
    <ThemeContext value="dark">
      <Form />
    </ThemeContext>
  )
}
```

```css
.panel-light,
.panel-dark {
  border: 1px solid black;
  border-radius: 4px;
  padding: 20px;
}
.panel-light {
  color: #222;
  background: #fff;
}

.panel-dark {
  color: #fff;
  background: rgb(23, 32, 42);
}

.button-light,
.button-dark {
  border: 1px solid #777;
  padding: 5px;
  margin-right: 10px;
  margin-top: 10px;
}

.button-dark {
  background: #222;
  color: #fff;
}

.button-light {
  background: #fff;
  color: #222;
}
```

</Sandpack>
