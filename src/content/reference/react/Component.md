---
title: Component
---

<Pitfall>

نوصي بتعريف المكوّنات على شكل دوال بدلًا من الأصناف (classes). [اطّلع على كيفية الترحيل.](#alternatives)

</Pitfall>

<Intro>

`Component` هو الصنف الأساسي لمكوّنات React المعرَّفة على شكل [أصناف JavaScript.](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes) ما زال React يدعم مكوّنات الأصناف، لكننا لا ننصح باستخدامها في الشيفرة الجديدة.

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

لتعريف مكوّن React على شكل صنف، وسّع الصنف المضمَّن `Component` وعرّف [الدالة `render`:](#render)

```js
import { Component } from 'react';

class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

الدالة `render` وحدها مطلوبة، أما بقية الدوال فاختيارية.

[شاهد المزيد من الأمثلة أدناه.](#usage)

---

### `context` {/*context*/}

يتوفر [السياق (context)](/learn/passing-data-deeply-with-context) الخاص بمكوّن صنفي في `this.context`. ولا يتوفر إلا إذا حدّدت *أي* سياق تريد استقباله باستخدام [`static contextType`](#static-contexttype).

يمكن لمكوّن صنفي أن يقرأ سياقًا واحدًا فقط في كل مرة.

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

قراءة `this.context` في المكوّنات الصنفية تكافئ [`useContext`](/reference/react/useContext) في مكوّنات الدوال.

[اطّلع على كيفية الترحيل.](#migrating-a-component-with-context-from-a-class-to-a-function)

</Note>

---

### `props` {/*props*/}

تتوفر الخصائص (props) الممرَّرة إلى مكوّن صنفي في `this.props`.

```js {3}
class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}

<Greeting name="Taylor" />
```

<Note>

قراءة `this.props` في المكوّنات الصنفية تكافئ [التصريح بالخصائص](/learn/passing-props-to-a-component#step-2-read-props-inside-the-child-component) في مكوّنات الدوال.

[اطّلع على كيفية الترحيل.](#migrating-a-simple-component-from-a-class-to-a-function)

</Note>

---

### `state` {/*state*/}

تتوفر الحالة (state) الخاصة بمكوّن صنفي في `this.state`. ويجب أن يكون الحقل `state` كائنًا. لا تعدّل الحالة مباشرةً. وإذا أردت تغيير الحالة فاستدعِ `setState` مع الحالة الجديدة.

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

تعريف `state` في المكوّنات الصنفية يكافئ استدعاء [`useState`](/reference/react/useState) في مكوّنات الدوال.

[اطّلع على كيفية الترحيل.](#migrating-a-component-with-state-from-a-class-to-a-function)

</Note>

---

### `constructor(props)` {/*constructor*/}

يعمل [المُنشئ (constructor)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/constructor) قبل أن *يُركَّب* (mount) مكوّنك الصنفي، أي قبل أن يُضاف إلى الشاشة. وعادةً لا يُستخدم المُنشئ في React إلا لغرضين: التصريح بالحالة، و[ربط (bind)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_objects/Function/bind) دوال صنفك بنسخة الصنف:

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

إذا كنت تستخدم صياغة JavaScript الحديثة فنادرًا ما تحتاج إلى المُنشئات. وبدلًا من ذلك يمكنك إعادة كتابة الشيفرة أعلاه باستخدام [صياغة حقول الصنف العامة](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields) التي تدعمها المتصفحات الحديثة وأدوات مثل [Babel:](https://babeljs.io/)

```js {2,4}
class Counter extends Component {
  state = { counter: 0 };

  handleClick = () => {
    // ...
  }
```

يجب ألا يحتوي المُنشئ على أي آثار جانبية أو اشتراكات.

#### المعاملات {/*constructor-parameters*/}

* `props`: الخصائص الأولية للمكوّن.

#### القيمة المُرجعة {/*constructor-returns*/}

يجب ألا يُرجع `constructor` أي شيء.

#### محاذير {/*constructor-caveats*/}

* لا تنفّذ أي آثار جانبية أو اشتراكات في المُنشئ. استخدم [`componentDidMount`](#componentdidmount) لذلك بدلًا منه.

* داخل المُنشئ، يجب أن تستدعي `super(props)` قبل أي عبارة أخرى. وإن لم تفعل فستكون `this.props` بقيمة `undefined` أثناء تشغيل المُنشئ، وقد يربكك ذلك ويسبب أخطاءً.

* المُنشئ هو المكان الوحيد الذي يمكنك فيه إسناد [`this.state`](#state) مباشرةً. أما في بقية الدوال فعليك استخدام [`this.setState()`](#setstate) بدلًا من ذلك. ولا تستدعِ `setState` في المُنشئ.

* عند استخدام [التصيير على الخادم،](/reference/react-dom/server) سيعمل المُنشئ على الخادم أيضًا، متبوعًا بالدالة [`render`](#render). لكن دوال دورة الحياة مثل `componentDidMount` أو `componentWillUnmount` لن تعمل على الخادم.

* عند تفعيل [الوضع الصارم (Strict Mode)](/reference/react/StrictMode)، سيستدعي React الدالة `constructor` مرتين في بيئة التطوير ثم يتخلص من إحدى النسختين. يساعدك هذا على ملاحظة الآثار الجانبية العرضية التي يجب نقلها خارج `constructor`.

<Note>

لا يوجد مكافئ دقيق لـ `constructor` في مكوّنات الدوال. للتصريح بالحالة في مكوّن دالة، استدعِ [`useState`.](/reference/react/useState) ولتجنب إعادة حساب الحالة الأولية، [مرّر دالة إلى `useState`.](/reference/react/useState#avoiding-recreating-the-initial-state)

</Note>

---

### `componentDidCatch(error, info)` {/*componentdidcatch*/}

إذا عرّفت `componentDidCatch`، فسيستدعيها React عندما يرمي مكوّن ابن (بما في ذلك الأبناء البعيدون) خطأً أثناء التصيير. يتيح لك هذا تسجيل ذلك الخطأ في خدمة للإبلاغ عن الأخطاء في بيئة الإنتاج.

وعادةً تُستخدم مع [`static getDerivedStateFromError`](#static-getderivedstatefromerror) التي تتيح لك تحديث الحالة استجابةً للخطأ وعرض رسالة خطأ للمستخدم. ويسمى المكوّن الذي يملك هاتين الدالتين *حدّ الخطأ (Error Boundary)*.

[اطّلع على مثال.](#catching-rendering-errors-with-an-error-boundary)

#### المعاملات {/*componentdidcatch-parameters*/}

* `error`: الخطأ الذي رُمي. عمليًا سيكون عادةً نسخة من [`Error`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error)، لكن هذا غير مضمون لأن JavaScript تسمح بأن [تُرمى (`throw`)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/throw) أي قيمة، بما في ذلك السلاسل النصية أو حتى `null`.

* `info`: كائن يحوي معلومات إضافية عن الخطأ. يحتوي حقله `componentStack` على تتبّع للمكدّس يتضمن المكوّن الذي رمى الخطأ، إضافةً إلى أسماء جميع مكوّناته الآباء ومواضعها في الشيفرة المصدرية. في بيئة الإنتاج ستكون أسماء المكوّنات مصغَّرة (minified). وإذا أعددت الإبلاغ عن الأخطاء في الإنتاج، فيمكنك فك ترميز مكدّس المكوّنات باستخدام sourcemaps بالطريقة نفسها التي تتبعها مع مكدّسات أخطاء JavaScript العادية.

#### القيمة المُرجعة {/*componentdidcatch-returns*/}

يجب ألا تُرجع `componentDidCatch` أي شيء.

#### محاذير {/*componentdidcatch-caveats*/}

* في الماضي كان شائعًا استدعاء `setState` داخل `componentDidCatch` لتحديث واجهة المستخدم وعرض رسالة الخطأ البديلة. وقد أصبح هذا مهملًا لصالح تعريف [`static getDerivedStateFromError`.](#static-getderivedstatefromerror)

* تختلف نسختا React للإنتاج والتطوير قليلًا في طريقة تعامل `componentDidCatch` مع الأخطاء. ففي التطوير ستصعد الأخطاء إلى `window`، أي أن أي `window.onerror` أو `window.addEventListener('error', callback)` سيعترض الأخطاء التي التقطتها `componentDidCatch`. أما في الإنتاج فلن تصعد الأخطاء، أي أن أي معالج أخطاء في مكوّن سلف لن يستقبل إلا الأخطاء التي لم تلتقطها `componentDidCatch` صراحةً.

<Note>

لا يوجد حتى الآن مكافئ مباشر لـ `componentDidCatch` في مكوّنات الدوال. إذا أردت تجنب إنشاء مكوّنات صنفية، فاكتب مكوّنًا واحدًا باسم `ErrorBoundary` كما في المثال أعلاه واستخدمه في تطبيقك كله. أو يمكنك استخدام الحزمة [`react-error-boundary`](https://github.com/bvaughn/react-error-boundary) التي تفعل ذلك نيابةً عنك.

</Note>

---

### `componentDidMount()` {/*componentdidmount*/}

إذا عرّفت الدالة `componentDidMount`، فسيستدعيها React عندما يُضاف مكوّنك إلى الشاشة *(يُركَّب)*. وهذا مكان شائع لبدء جلب البيانات، أو إعداد الاشتراكات، أو التعامل مع عقد DOM.

إذا نفّذت `componentDidMount`، فعادةً ستحتاج إلى تنفيذ دوال دورة حياة أخرى لتجنب الأخطاء. فمثلًا، إذا كانت `componentDidMount` تقرأ بعض الحالة أو الخصائص، فعليك أيضًا تنفيذ [`componentDidUpdate`](#componentdidupdate) للتعامل مع تغيّرها، و[`componentWillUnmount`](#componentwillunmount) لتنظيف كل ما كانت `componentDidMount` تفعله.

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

لا تأخذ `componentDidMount` أي معاملات.

#### القيمة المُرجعة {/*componentdidmount-returns*/}

يجب ألا تُرجع `componentDidMount` أي شيء.

#### محاذير {/*componentdidmount-caveats*/}

- عند تفعيل [الوضع الصارم (Strict Mode)](/reference/react/StrictMode)، سيستدعي React في بيئة التطوير `componentDidMount`، ثم يستدعي فورًا [`componentWillUnmount`،](#componentwillunmount) ثم يستدعي `componentDidMount` مرة أخرى. يساعدك هذا على ملاحظة ما إذا نسيت تنفيذ `componentWillUnmount` أو إذا كان منطقها لا "يعكس" تمامًا ما تفعله `componentDidMount`.

- رغم أنه يمكنك استدعاء [`setState`](#setstate) فورًا في `componentDidMount`، فمن الأفضل تجنب ذلك متى أمكن. فهي تُطلق تصييرًا إضافيًا، لكنه يحدث قبل أن يحدّث المتصفح الشاشة. وهذا يضمن أنه رغم استدعاء [`render`](#render) مرتين في هذه الحالة، فلن يرى المستخدم الحالة الوسيطة. استخدم هذا النمط بحذر لأنه كثيرًا ما يسبب مشكلات في الأداء. في معظم الحالات يمكنك إسناد الحالة الأولية في [`constructor`](#constructor) بدلًا من ذلك. ومع ذلك قد يكون ضروريًا في حالات مثل النوافذ المنبثقة (modals) والتلميحات (tooltips) حين تحتاج إلى قياس عقدة DOM قبل تصيير شيء يعتمد على حجمها أو موضعها.

<Note>

في كثير من حالات الاستخدام، يكافئ تعريف `componentDidMount` و`componentDidUpdate` و`componentWillUnmount` معًا في المكوّنات الصنفية استدعاء [`useEffect`](/reference/react/useEffect) في مكوّنات الدوال. وفي الحالات النادرة التي يهم فيها أن تعمل الشيفرة قبل أن يرسم المتصفح، يكون [`useLayoutEffect`](/reference/react/useLayoutEffect) الأقرب إلى ذلك.

[اطّلع على كيفية الترحيل.](#migrating-a-component-with-lifecycle-methods-from-a-class-to-a-function)

</Note>

---

### `componentDidUpdate(prevProps, prevState, snapshot?)` {/*componentdidupdate*/}

إذا عرّفت الدالة `componentDidUpdate`، فسيستدعيها React مباشرةً بعد إعادة تصيير مكوّنك بخصائص أو حالة محدَّثة. ولا تُستدعى هذه الدالة عند التصيير الأول.

يمكنك استخدامها للتعامل مع DOM بعد التحديث. وهي أيضًا مكان شائع لإرسال طلبات الشبكة، بشرط أن تقارن الخصائص الحالية بالخصائص السابقة (فمثلًا قد لا يلزم طلب شبكة إذا لم تتغير الخصائص). وعادةً تستخدمها مع [`componentDidMount`](#componentdidmount) و[`componentWillUnmount`:](#componentwillunmount)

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

* `prevProps`: الخصائص قبل التحديث. قارن `prevProps` بـ [`this.props`](#props) لتحديد ما تغيّر.

* `prevState`: الحالة قبل التحديث. قارن `prevState` بـ [`this.state`](#state) لتحديد ما تغيّر.

* `snapshot`: إذا نفّذت [`getSnapshotBeforeUpdate`](#getsnapshotbeforeupdate)، فستحتوي `snapshot` على القيمة التي أرجعتها تلك الدالة. وإلا ستكون `undefined`.

#### القيمة المُرجعة {/*componentdidupdate-returns*/}

يجب ألا تُرجع `componentDidUpdate` أي شيء.

#### محاذير {/*componentdidupdate-caveats*/}

- لن تُستدعى `componentDidUpdate` إذا كانت [`shouldComponentUpdate`](#shouldcomponentupdate) معرَّفة وأرجعت `false`.

- ينبغي عادةً أن يُغلَّف المنطق داخل `componentDidUpdate` بشروط تقارن `this.props` بـ `prevProps`، و`this.state` بـ `prevState`. وإلا فهناك خطر إنشاء حلقات لا نهائية.

- رغم أنه يمكنك استدعاء [`setState`](#setstate) فورًا في `componentDidUpdate`، فمن الأفضل تجنب ذلك متى أمكن. فهي تُطلق تصييرًا إضافيًا، لكنه يحدث قبل أن يحدّث المتصفح الشاشة. وهذا يضمن أنه رغم استدعاء [`render`](#render) مرتين في هذه الحالة، فلن يرى المستخدم الحالة الوسيطة. كثيرًا ما يسبب هذا النمط مشكلات في الأداء، لكنه قد يكون ضروريًا في حالات نادرة مثل النوافذ المنبثقة (modals) والتلميحات (tooltips) حين تحتاج إلى قياس عقدة DOM قبل تصيير شيء يعتمد على حجمها أو موضعها.

<Note>

في كثير من حالات الاستخدام، يكافئ تعريف `componentDidMount` و`componentDidUpdate` و`componentWillUnmount` معًا في المكوّنات الصنفية استدعاء [`useEffect`](/reference/react/useEffect) في مكوّنات الدوال. وفي الحالات النادرة التي يهم فيها أن تعمل الشيفرة قبل أن يرسم المتصفح، يكون [`useLayoutEffect`](/reference/react/useLayoutEffect) الأقرب إلى ذلك.

[اطّلع على كيفية الترحيل.](#migrating-a-component-with-lifecycle-methods-from-a-class-to-a-function)

</Note>
---

### `componentWillMount()` {/*componentwillmount*/}

<Deprecated>

أُعيدت تسمية هذا الـ API من `componentWillMount` إلى [`UNSAFE_componentWillMount`.](#unsafe_componentwillmount) والاسم القديم مهمل. في إصدار رئيسي مستقبلي من React، سيعمل الاسم الجديد فقط.

شغّل [`rename-unsafe-lifecycles` codemod](https://github.com/reactjs/react-codemod#rename-unsafe-lifecycles) لتحديث مكوّناتك تلقائيًا.

</Deprecated>

---

### `componentWillReceiveProps(nextProps)` {/*componentwillreceiveprops*/}

<Deprecated>

أُعيدت تسمية هذا الـ API من `componentWillReceiveProps` إلى [`UNSAFE_componentWillReceiveProps`.](#unsafe_componentwillreceiveprops) والاسم القديم مهمل. في إصدار رئيسي مستقبلي من React، سيعمل الاسم الجديد فقط.

شغّل [`rename-unsafe-lifecycles` codemod](https://github.com/reactjs/react-codemod#rename-unsafe-lifecycles) لتحديث مكوّناتك تلقائيًا.

</Deprecated>

---

### `componentWillUpdate(nextProps, nextState)` {/*componentwillupdate*/}

<Deprecated>

أُعيدت تسمية هذا الـ API من `componentWillUpdate` إلى [`UNSAFE_componentWillUpdate`.](#unsafe_componentwillupdate) والاسم القديم مهمل. في إصدار رئيسي مستقبلي من React، سيعمل الاسم الجديد فقط.

شغّل [`rename-unsafe-lifecycles` codemod](https://github.com/reactjs/react-codemod#rename-unsafe-lifecycles) لتحديث مكوّناتك تلقائيًا.

</Deprecated>

---

### `componentWillUnmount()` {/*componentwillunmount*/}

إذا عرّفت الدالة `componentWillUnmount`، فسيستدعيها React قبل أن يُزال مكوّنك من الشاشة *(unmount)*. وهذا مكان شائع لإلغاء جلب البيانات أو إزالة الاشتراكات.

ينبغي أن "يعكس" المنطق داخل `componentWillUnmount` المنطق داخل [`componentDidMount`.](#componentdidmount) فمثلًا، إذا كانت `componentDidMount` تُعدّ اشتراكًا، فيجب أن تنظّف `componentWillUnmount` ذلك الاشتراك. وإذا كان منطق التنظيف في `componentWillUnmount` يقرأ بعض الخصائص أو الحالة، فعادةً ستحتاج أيضًا إلى تنفيذ [`componentDidUpdate`](#componentdidupdate) لتنظيف الموارد (مثل الاشتراكات) المقابلة للخصائص والحالة القديمة.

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

لا تأخذ `componentWillUnmount` أي معاملات.

#### القيمة المُرجعة {/*componentwillunmount-returns*/}

يجب ألا تُرجع `componentWillUnmount` أي شيء.

#### محاذير {/*componentwillunmount-caveats*/}

- عند تفعيل [الوضع الصارم (Strict Mode)](/reference/react/StrictMode)، سيستدعي React في بيئة التطوير [`componentDidMount`،](#componentdidmount) ثم يستدعي فورًا `componentWillUnmount`، ثم يستدعي `componentDidMount` مرة أخرى. يساعدك هذا على ملاحظة ما إذا نسيت تنفيذ `componentWillUnmount` أو إذا كان منطقها لا "يعكس" تمامًا ما تفعله `componentDidMount`.

<Note>

في كثير من حالات الاستخدام، يكافئ تعريف `componentDidMount` و`componentDidUpdate` و`componentWillUnmount` معًا في المكوّنات الصنفية استدعاء [`useEffect`](/reference/react/useEffect) في مكوّنات الدوال. وفي الحالات النادرة التي يهم فيها أن تعمل الشيفرة قبل أن يرسم المتصفح، يكون [`useLayoutEffect`](/reference/react/useLayoutEffect) الأقرب إلى ذلك.

[اطّلع على كيفية الترحيل.](#migrating-a-component-with-lifecycle-methods-from-a-class-to-a-function)

</Note>

---

### `forceUpdate(callback?)` {/*forceupdate*/}

تفرض إعادة تصيير المكوّن.

عادةً لا يكون ذلك ضروريًا. فإذا كانت الدالة [`render`](#render) في مكوّنك تقرأ فقط من [`this.props`](#props) أو [`this.state`](#state) أو [`this.context`،](#context) فسيُعاد تصييره تلقائيًا عندما تستدعي [`setState`](#setstate) داخل مكوّنك أو أحد آبائه. أما إذا كانت `render` في مكوّنك تقرأ مباشرةً من مصدر بيانات خارجي، فعليك إخبار React بتحديث واجهة المستخدم عندما يتغير مصدر البيانات ذاك. وهذا ما تتيحه لك `forceUpdate`.

حاول تجنب كل استخدامات `forceUpdate` واقرأ فقط من `this.props` و`this.state` في `render`.

#### المعاملات {/*forceupdate-parameters*/}

* `callback` **اختياري**: إذا حُدّدت، فسيستدعي React الدالة `callback` التي زوّدتها بها بعد أن يُلتزم (commit) بالتحديث.

#### القيمة المُرجعة {/*forceupdate-returns*/}

لا تُرجع `forceUpdate` أي شيء.

#### محاذير {/*forceupdate-caveats*/}

- إذا استدعيت `forceUpdate`، فسيعيد React التصيير دون استدعاء [`shouldComponentUpdate`.](#shouldcomponentupdate)

<Note>

قراءة مصدر بيانات خارجي وفرض إعادة تصيير المكوّنات الصنفية استجابةً لتغيّراته باستخدام `forceUpdate` أسلوب حلّ محلّه [`useSyncExternalStore`](/reference/react/useSyncExternalStore) في مكوّنات الدوال.

</Note>

---

### `getSnapshotBeforeUpdate(prevProps, prevState)` {/*getsnapshotbeforeupdate*/}

إذا نفّذت `getSnapshotBeforeUpdate`، فسيستدعيها React مباشرةً قبل أن يحدّث DOM. وهي تتيح لمكوّنك التقاط بعض المعلومات من DOM (مثل موضع التمرير) قبل أن يطرأ عليه تغيير محتمل. وأي قيمة تُرجعها دالة دورة الحياة هذه تُمرَّر معاملًا إلى [`componentDidUpdate`.](#componentdidupdate)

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

في المثال أعلاه، من المهم قراءة الخاصية `scrollHeight` مباشرةً في `getSnapshotBeforeUpdate`. فقراءتها في [`render`](#render) أو [`UNSAFE_componentWillReceiveProps`](#unsafe_componentwillreceiveprops) أو [`UNSAFE_componentWillUpdate`](#unsafe_componentwillupdate) ليست آمنة، لأنه قد تكون هناك فجوة زمنية بين استدعاء هذه الدوال وتحديث React لـ DOM.

#### المعاملات {/*getsnapshotbeforeupdate-parameters*/}

* `prevProps`: الخصائص قبل التحديث. قارن `prevProps` بـ [`this.props`](#props) لتحديد ما تغيّر.

* `prevState`: الحالة قبل التحديث. قارن `prevState` بـ [`this.state`](#state) لتحديد ما تغيّر.

#### القيمة المُرجعة {/*getsnapshotbeforeupdate-returns*/}

يجب أن تُرجع قيمة لقطة (snapshot) من أي نوع تريده، أو `null`. وستُمرَّر القيمة التي أرجعتها وسيطًا ثالثًا إلى [`componentDidUpdate`.](#componentdidupdate)

#### محاذير {/*getsnapshotbeforeupdate-caveats*/}

- لن تُستدعى `getSnapshotBeforeUpdate` إذا كانت [`shouldComponentUpdate`](#shouldcomponentupdate) معرَّفة وأرجعت `false`.

<Note>

في الوقت الحالي، لا يوجد مكافئ لـ `getSnapshotBeforeUpdate` في مكوّنات الدوال. حالة الاستخدام هذه غير شائعة جدًا، لكن إذا احتجت إليها فعليك حاليًا كتابة مكوّن صنفي.

</Note>

---

### `render()` {/*render*/}

الدالة `render` هي الدالة الوحيدة المطلوبة في المكوّن الصنفي.

ينبغي أن تحدد الدالة `render` ما تريد ظهوره على الشاشة، مثلًا:

```js {4-6}
import { Component } from 'react';

class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

قد يستدعي React الدالة `render` في أي لحظة، لذا لا تفترض أنها تعمل في وقت معيّن. وعادةً ينبغي أن تُرجع `render` قطعة من [JSX](/learn/writing-markup-with-jsx)، لكن تُدعم بضعة [أنواع إرجاع أخرى](#render-returns) (مثل السلاسل النصية). ولحساب JSX المُرجَع، يمكن للدالة `render` قراءة [`this.props`](#props) و[`this.state`](#state) و[`this.context`](#context).

ينبغي أن تكتب الدالة `render` دالةً نقيةً، أي أن تُرجع النتيجة نفسها إذا كانت الخصائص والحالة والسياق نفسها. وينبغي ألا تحتوي أيضًا على آثار جانبية (مثل إعداد الاشتراكات) أو تتفاعل مع واجهات المتصفح البرمجية. يجب أن تحدث الآثار الجانبية إما في معالجات الأحداث أو في دوال مثل [`componentDidMount`.](#componentdidmount)

#### المعاملات {/*render-parameters*/}

لا تأخذ `render` أي معاملات.

#### القيمة المُرجعة {/*render-returns*/}

يمكن لـ `render` أن تُرجع أي عقدة React صالحة. ويشمل ذلك عناصر React مثل `<div />`، والسلاسل النصية، والأرقام، و[البوابات (portals)](/reference/react-dom/createPortal)، والعقد الفارغة (`null` و`undefined` و`true` و`false`)، ومصفوفات عقد React.

#### محاذير {/*render-caveats*/}

- ينبغي كتابة `render` دالةً نقيةً للخصائص والحالة والسياق. ويجب ألا تكون لها آثار جانبية.

- لن تُستدعى `render` إذا كانت [`shouldComponentUpdate`](#shouldcomponentupdate) معرَّفة وأرجعت `false`.

- عند تفعيل [الوضع الصارم (Strict Mode)](/reference/react/StrictMode)، سيستدعي React الدالة `render` مرتين في بيئة التطوير ثم يتخلص من إحدى النتيجتين. يساعدك هذا على ملاحظة الآثار الجانبية العرضية التي يجب نقلها خارج الدالة `render`.

- لا توجد علاقة واحد لواحد بين استدعاء `render` واستدعاء `componentDidMount` أو `componentDidUpdate` اللاحق. فقد يتخلص React من بعض نتائج استدعاءات `render` حين يكون ذلك مفيدًا.

---

### `setState(nextState, callback?)` {/*setstate*/}

استدعِ `setState` لتحديث حالة مكوّن React الخاص بك.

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

تضع `setState` تغييرات حالة المكوّن في قائمة الانتظار. وهي تخبر React بأن هذا المكوّن وأبناءه يحتاجون إلى إعادة التصيير بالحالة الجديدة. وهذه هي الطريقة الرئيسية لتحديث واجهة المستخدم استجابةً للتفاعلات.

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

إنه يؤثر فقط فيما ستُرجعه `this.state` ابتداءً من التصيير *التالي*.

</Pitfall>

يمكنك أيضًا تمرير دالة إلى `setState`. وهي تتيح لك تحديث الحالة بناءً على الحالة السابقة:

```js {2-6}
  handleIncreaseAge = () => {
    this.setState(prevState => {
      return {
        age: prevState.age + 1
      };
    });
  }
```

لا يلزمك فعل ذلك، لكنه مفيد إذا أردت تحديث الحالة عدة مرات أثناء الحدث نفسه.

#### المعاملات {/*setstate-parameters*/}

* `nextState`: إما كائن أو دالة.
  * إذا مرّرت كائنًا بوصفه `nextState`، فسيُدمج دمجًا سطحيًا في `this.state`.
  * وإذا مرّرت دالة بوصفها `nextState`، فستُعامل على أنها _دالة تحديث (updater)_. يجب أن تكون نقية، وأن تأخذ الحالة المعلّقة والخصائص وسيطين، وأن تُرجع الكائن الذي سيُدمج دمجًا سطحيًا في `this.state`. سيضع React دالة التحديث في قائمة الانتظار ويعيد تصيير مكوّنك. وأثناء التصيير التالي، سيحسب React الحالة التالية بتطبيق جميع دوال التحديث الموجودة في قائمة الانتظار على الحالة السابقة.

* `callback` **اختياري**: إذا حُدّدت، فسيستدعي React الدالة `callback` التي زوّدتها بها بعد أن يُلتزم (commit) بالتحديث.

#### القيمة المُرجعة {/*setstate-returns*/}

لا تُرجع `setState` أي شيء.

#### محاذير {/*setstate-caveats*/}

- فكّر في `setState` على أنها *طلب* وليست أمرًا فوريًا بتحديث المكوّن. فعندما تحدّث عدة مكوّنات حالتها استجابةً لحدث، سيجمّع React تحديثاتها (batching) ويعيد تصييرها معًا في مرور واحد عند نهاية الحدث. وفي الحالة النادرة التي تحتاج فيها إلى فرض تطبيق تحديث حالة معيّن بشكل متزامن، يمكنك تغليفه بـ [`flushSync`،](/reference/react-dom/flushSync) لكن ذلك قد يضر بالأداء.

- لا تحدّث `setState` الخاصية `this.state` فورًا. وهذا يجعل قراءة `this.state` مباشرةً بعد استدعاء `setState` مأزقًا محتملًا. استخدم بدلًا من ذلك [`componentDidUpdate`](#componentdidupdate) أو الوسيط `callback` الخاص بـ setState، فكلاهما مضمون أن يُنفَّذ بعد تطبيق التحديث. وإذا احتجت إلى ضبط الحالة بناءً على الحالة السابقة، فيمكنك تمرير دالة إلى `nextState` كما هو موضح أعلاه.

<Note>

استدعاء `setState` في المكوّنات الصنفية يشبه استدعاء [دالة `set`](/reference/react/useState#setstate) في مكوّنات الدوال.

[اطّلع على كيفية الترحيل.](#migrating-a-component-with-state-from-a-class-to-a-function)

</Note>

---

### `shouldComponentUpdate(nextProps, nextState, nextContext)` {/*shouldcomponentupdate*/}

إذا عرّفت `shouldComponentUpdate`، فسيستدعيها React لتحديد ما إذا كان يمكن تخطي إعادة التصيير.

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

يستدعي React الدالة `shouldComponentUpdate` قبل التصيير عند استقبال خصائص أو حالة جديدة. وقيمتها الافتراضية `true`. ولا تُستدعى هذه الدالة عند التصيير الأول أو عند استخدام [`forceUpdate`](#forceupdate).

#### المعاملات {/*shouldcomponentupdate-parameters*/}

- `nextProps`: الخصائص التالية التي سيُصيَّر بها المكوّن. قارن `nextProps` بـ [`this.props`](#props) لتحديد ما تغيّر.
- `nextState`: الحالة التالية التي سيُصيَّر بها المكوّن. قارن `nextState` بـ [`this.state`](#props) لتحديد ما تغيّر.
- `nextContext`: السياق التالي الذي سيُصيَّر به المكوّن. قارن `nextContext` بـ [`this.context`](#context) لتحديد ما تغيّر. ولا يتوفر إلا إذا حدّدت [`static contextType`](#static-contexttype).

#### القيمة المُرجعة {/*shouldcomponentupdate-returns*/}

أرجع `true` إذا أردت أن يُعاد تصيير المكوّن. وهذا هو السلوك الافتراضي.

أرجع `false` لإخبار React بأنه يمكن تخطي إعادة التصيير.

#### محاذير {/*shouldcomponentupdate-caveats*/}

- هذه الدالة موجودة *فقط* لتحسين الأداء. فإذا كان مكوّنك يتعطل بدونها، فأصلح ذلك أولًا.

- فكّر في استخدام [`PureComponent`](/reference/react/PureComponent) بدلًا من كتابة `shouldComponentUpdate` يدويًا. فهو يقارن الخصائص والحالة مقارنةً سطحية، ويقلل احتمال تخطي تحديث ضروري.

- لا ننصح بإجراء فحوصات مساواة عميقة أو استخدام `JSON.stringify` في `shouldComponentUpdate`. فهذا يجعل الأداء غير متوقع ويعتمد على بنية بيانات كل خاصية وكل حالة. وفي أفضل الأحوال تخاطر بإدخال توقفات تمتد عدة ثوانٍ إلى تطبيقك، وفي أسوئها تخاطر بتعطله.

- إرجاع `false` لا يمنع المكوّنات الأبناء من إعادة التصيير عندما تتغير *حالتها هي*.

- إرجاع `false` لا *يضمن* ألا يُعاد تصيير المكوّن. فسيستخدم React القيمة المُرجعة تلميحًا، لكنه قد يختار مع ذلك إعادة تصيير مكوّنك إذا كان ذلك منطقيًا لأسباب أخرى.

<Note>

تحسين المكوّنات الصنفية باستخدام `shouldComponentUpdate` يشبه تحسين مكوّنات الدوال باستخدام [`memo`.](/reference/react/memo) وتوفر مكوّنات الدوال أيضًا تحسينًا أدق باستخدام [`useMemo`.](/reference/react/useMemo)

</Note>

---

### `UNSAFE_componentWillMount()` {/*unsafe_componentwillmount*/}

إذا عرّفت `UNSAFE_componentWillMount`، فسيستدعيها React مباشرةً بعد [`constructor`.](#constructor) وهي موجودة لأسباب تاريخية فقط ويجب ألا تُستخدم في أي شيفرة جديدة. استخدم بدلًا منها أحد البدائل:

- لتهيئة الحالة، صرّح بـ [`state`](#state) حقلًا في الصنف أو اضبط `this.state` داخل [`constructor`.](#constructor)
- إذا احتجت إلى تنفيذ أثر جانبي أو إعداد اشتراك، فانقل ذلك المنطق إلى [`componentDidMount`](#componentdidmount) بدلًا من ذلك.

[اطّلع على أمثلة للابتعاد عن دوال دورة الحياة غير الآمنة.](https://legacy.reactjs.org/blog/2018/03/27/update-on-async-rendering.html#examples)

#### المعاملات {/*unsafe_componentwillmount-parameters*/}

لا تأخذ `UNSAFE_componentWillMount` أي معاملات.

#### القيمة المُرجعة {/*unsafe_componentwillmount-returns*/}

يجب ألا تُرجع `UNSAFE_componentWillMount` أي شيء.

#### محاذير {/*unsafe_componentwillmount-caveats*/}

- لن تُستدعى `UNSAFE_componentWillMount` إذا نفّذ المكوّن [`static getDerivedStateFromProps`](#static-getderivedstatefromprops) أو [`getSnapshotBeforeUpdate`.](#getsnapshotbeforeupdate)

- رغم اسمها، لا تضمن `UNSAFE_componentWillMount` أن المكوّن *سيُركَّب* فعلًا إذا كان تطبيقك يستخدم ميزات React الحديثة مثل [`Suspense`.](/reference/react/Suspense) فإذا عُلّقت محاولة تصيير (مثلًا لأن شيفرة بعض المكوّنات الأبناء لم تُحمَّل بعد)، فسيتخلص React من الشجرة قيد الإنشاء ويحاول بناء المكوّن من الصفر في المحاولة التالية. ولهذا السبب فإن هذه الدالة "غير آمنة". والشيفرة التي تعتمد على التركيب (مثل إضافة اشتراك) ينبغي أن توضع في [`componentDidMount`.](#componentdidmount)

- `UNSAFE_componentWillMount` هي دالة دورة الحياة الوحيدة التي تعمل أثناء [التصيير على الخادم.](/reference/react-dom/server) ولجميع الأغراض العملية هي مطابقة لـ [`constructor`،](#constructor) لذا ينبغي أن تستخدم `constructor` لهذا النوع من المنطق بدلًا منها.

<Note>

استدعاء [`setState`](#setstate) داخل `UNSAFE_componentWillMount` في مكوّن صنفي لتهيئة الحالة يكافئ تمرير تلك الحالة بوصفها الحالة الأولية إلى [`useState`](/reference/react/useState) في مكوّن دالة.

</Note>

---

### `UNSAFE_componentWillReceiveProps(nextProps, nextContext)` {/*unsafe_componentwillreceiveprops*/}

إذا عرّفت `UNSAFE_componentWillReceiveProps`، فسيستدعيها React عندما يستقبل المكوّن خصائص جديدة. وهي موجودة لأسباب تاريخية فقط ويجب ألا تُستخدم في أي شيفرة جديدة. استخدم بدلًا منها أحد البدائل:

- إذا احتجت إلى **تنفيذ أثر جانبي** (مثل جلب البيانات أو تشغيل حركة أو إعادة تهيئة اشتراك) استجابةً لتغيّر الخصائص، فانقل ذلك المنطق إلى [`componentDidUpdate`](#componentdidupdate) بدلًا من ذلك.
- إذا احتجت إلى **تجنب إعادة حساب بعض البيانات إلا عند تغيّر خاصية،** فاستخدم [أداة مساعدة لحفظ النتائج (memoization)](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#what-about-memoization) بدلًا من ذلك.
- إذا احتجت إلى **"إعادة ضبط" بعض الحالة عند تغيّر خاصية،** ففكّر في جعل المكوّن إما [متحكَّمًا به بالكامل](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#recommendation-fully-controlled-component) أو [غير متحكَّم به بالكامل مع مفتاح (key)](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#recommendation-fully-uncontrolled-component-with-a-key).
- إذا احتجت إلى **"تعديل" بعض الحالة عند تغيّر خاصية،** فتحقق مما إذا كان بإمكانك حساب كل المعلومات اللازمة من الخصائص وحدها أثناء التصيير. وإن لم تستطع، فاستخدم [`static getDerivedStateFromProps`](/reference/react/Component#static-getderivedstatefromprops) بدلًا من ذلك.

[اطّلع على أمثلة للابتعاد عن دوال دورة الحياة غير الآمنة.](https://legacy.reactjs.org/blog/2018/03/27/update-on-async-rendering.html#updating-state-based-on-props)

#### المعاملات {/*unsafe_componentwillreceiveprops-parameters*/}

- `nextProps`: الخصائص التالية التي سيستقبلها المكوّن من مكوّنه الأب. قارن `nextProps` بـ [`this.props`](#props) لتحديد ما تغيّر.
- `nextContext`: السياق التالي الذي سيستقبله المكوّن من أقرب مزوّد. قارن `nextContext` بـ [`this.context`](#context) لتحديد ما تغيّر. ولا يتوفر إلا إذا حدّدت [`static contextType`](#static-contexttype).

#### القيمة المُرجعة {/*unsafe_componentwillreceiveprops-returns*/}

يجب ألا تُرجع `UNSAFE_componentWillReceiveProps` أي شيء.

#### محاذير {/*unsafe_componentwillreceiveprops-caveats*/}

- لن تُستدعى `UNSAFE_componentWillReceiveProps` إذا نفّذ المكوّن [`static getDerivedStateFromProps`](#static-getderivedstatefromprops) أو [`getSnapshotBeforeUpdate`.](#getsnapshotbeforeupdate)

- رغم اسمها، لا تضمن `UNSAFE_componentWillReceiveProps` أن المكوّن *سيستقبل* تلك الخصائص فعلًا إذا كان تطبيقك يستخدم ميزات React الحديثة مثل [`Suspense`.](/reference/react/Suspense) فإذا عُلّقت محاولة تصيير (مثلًا لأن شيفرة بعض المكوّنات الأبناء لم تُحمَّل بعد)، فسيتخلص React من الشجرة قيد الإنشاء ويحاول بناء المكوّن من الصفر في المحاولة التالية. وبحلول محاولة التصيير التالية قد تكون الخصائص مختلفة. ولهذا السبب فإن هذه الدالة "غير آمنة". والشيفرة التي ينبغي أن تعمل فقط للتحديثات التي جرى الالتزام بها (مثل إعادة ضبط اشتراك) ينبغي أن توضع في [`componentDidUpdate`.](#componentdidupdate)

- لا تعني `UNSAFE_componentWillReceiveProps` أن المكوّن استقبل خصائص *مختلفة* عن المرة السابقة. عليك مقارنة `nextProps` و`this.props` بنفسك لمعرفة ما إذا تغيّر شيء.

- لا يستدعي React الدالة `UNSAFE_componentWillReceiveProps` بالخصائص الأولية أثناء التركيب. فهو لا يستدعيها إلا إذا كانت بعض خصائص المكوّن ستُحدَّث. فمثلًا، استدعاء [`setState`](#setstate) لا يُطلق عادةً `UNSAFE_componentWillReceiveProps` داخل المكوّن نفسه.

<Note>

استدعاء [`setState`](#setstate) داخل `UNSAFE_componentWillReceiveProps` في مكوّن صنفي لـ"تعديل" الحالة يكافئ [استدعاء دالة `set` من `useState` أثناء التصيير](/reference/react/useState#storing-information-from-previous-renders) في مكوّن دالة.

</Note>

---

### `UNSAFE_componentWillUpdate(nextProps, nextState)` {/*unsafe_componentwillupdate*/}


إذا عرّفت `UNSAFE_componentWillUpdate`، فسيستدعيها React قبل التصيير بالخصائص أو الحالة الجديدة. وهي موجودة لأسباب تاريخية فقط ويجب ألا تُستخدم في أي شيفرة جديدة. استخدم بدلًا منها أحد البدائل:

- إذا احتجت إلى تنفيذ أثر جانبي (مثل جلب البيانات أو تشغيل حركة أو إعادة تهيئة اشتراك) استجابةً لتغيّر الخصائص أو الحالة، فانقل ذلك المنطق إلى [`componentDidUpdate`](#componentdidupdate) بدلًا من ذلك.
- إذا احتجت إلى قراءة بعض المعلومات من DOM (مثل حفظ موضع التمرير الحالي) لتستخدمها لاحقًا في [`componentDidUpdate`](#componentdidupdate)، فاقرأها داخل [`getSnapshotBeforeUpdate`](#getsnapshotbeforeupdate) بدلًا من ذلك.

[اطّلع على أمثلة للابتعاد عن دوال دورة الحياة غير الآمنة.](https://legacy.reactjs.org/blog/2018/03/27/update-on-async-rendering.html#examples)

#### المعاملات {/*unsafe_componentwillupdate-parameters*/}

- `nextProps`: الخصائص التالية التي سيُصيَّر بها المكوّن. قارن `nextProps` بـ [`this.props`](#props) لتحديد ما تغيّر.
- `nextState`: الحالة التالية التي سيُصيَّر بها المكوّن. قارن `nextState` بـ [`this.state`](#state) لتحديد ما تغيّر.

#### القيمة المُرجعة {/*unsafe_componentwillupdate-returns*/}

يجب ألا تُرجع `UNSAFE_componentWillUpdate` أي شيء.

#### محاذير {/*unsafe_componentwillupdate-caveats*/}

- لن تُستدعى `UNSAFE_componentWillUpdate` إذا كانت [`shouldComponentUpdate`](#shouldcomponentupdate) معرَّفة وأرجعت `false`.

- لن تُستدعى `UNSAFE_componentWillUpdate` إذا نفّذ المكوّن [`static getDerivedStateFromProps`](#static-getderivedstatefromprops) أو [`getSnapshotBeforeUpdate`.](#getsnapshotbeforeupdate)

- استدعاء [`setState`](#setstate) (أو أي دالة تؤدي إلى استدعائها، مثل إرسال إجراء Redux) أثناء `componentWillUpdate` غير مدعوم.

- رغم اسمها، لا تضمن `UNSAFE_componentWillUpdate` أن المكوّن *سيُحدَّث* فعلًا إذا كان تطبيقك يستخدم ميزات React الحديثة مثل [`Suspense`.](/reference/react/Suspense) فإذا عُلّقت محاولة تصيير (مثلًا لأن شيفرة بعض المكوّنات الأبناء لم تُحمَّل بعد)، فسيتخلص React من الشجرة قيد الإنشاء ويحاول بناء المكوّن من الصفر في المحاولة التالية. وبحلول محاولة التصيير التالية قد تكون الخصائص والحالة مختلفة. ولهذا السبب فإن هذه الدالة "غير آمنة". والشيفرة التي ينبغي أن تعمل فقط للتحديثات التي جرى الالتزام بها (مثل إعادة ضبط اشتراك) ينبغي أن توضع في [`componentDidUpdate`.](#componentdidupdate)

- لا تعني `UNSAFE_componentWillUpdate` أن المكوّن استقبل خصائص أو حالة *مختلفة* عن المرة السابقة. عليك مقارنة `nextProps` بـ `this.props` و`nextState` بـ `this.state` بنفسك لمعرفة ما إذا تغيّر شيء.

- لا يستدعي React الدالة `UNSAFE_componentWillUpdate` بالخصائص والحالة الأولية أثناء التركيب.

<Note>

لا يوجد مكافئ مباشر لـ `UNSAFE_componentWillUpdate` في مكوّنات الدوال.

</Note>

---

### `static contextType` {/*static-contexttype*/}

إذا أردت قراءة [`this.context`](#context-instance-field) من مكوّنك الصنفي، فيجب أن تحدد أي سياق يحتاج إلى قراءته. ويجب أن يكون السياق الذي تحدده بوصفه `static contextType` قيمةً أُنشئت سابقًا بواسطة [`createContext`.](/reference/react/createContext)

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

قراءة `this.context` في المكوّنات الصنفية تكافئ [`useContext`](/reference/react/useContext) في مكوّنات الدوال.

[اطّلع على كيفية الترحيل.](#migrating-a-component-with-context-from-a-class-to-a-function)

</Note>

---

### `static defaultProps` {/*static-defaultprops*/}

يمكنك تعريف `static defaultProps` لضبط الخصائص الافتراضية للصنف. وستُستخدم للخصائص ذات القيمة `undefined` والخصائص المفقودة، لكن ليس للخصائص ذات القيمة `null`.

فمثلًا، هكذا تحدد أن الخاصية `color` ينبغي أن تكون قيمتها الافتراضية `'blue'`:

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

إذا لم تُمرَّر الخاصية `color` أو كانت `undefined`، فستُضبط افتراضيًا على `'blue'`:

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

تعريف `defaultProps` في المكوّنات الصنفية يشبه استخدام [القيم الافتراضية](/learn/passing-props-to-a-component#specifying-a-default-value-for-a-prop) في مكوّنات الدوال.

</Note>

---

### `static getDerivedStateFromError(error)` {/*static-getderivedstatefromerror*/}

إذا عرّفت `static getDerivedStateFromError`، فسيستدعيها React عندما يرمي مكوّن ابن (بما في ذلك الأبناء البعيدون) خطأً أثناء التصيير. يتيح لك هذا عرض رسالة خطأ بدلًا من مسح الواجهة.

وعادةً تُستخدم مع [`componentDidCatch`](#componentdidcatch) التي تتيح لك إرسال تقرير الخطأ إلى خدمة تحليلات ما. ويسمى المكوّن الذي يملك هاتين الدالتين *حدّ الخطأ (Error Boundary)*.

[اطّلع على مثال.](#catching-rendering-errors-with-an-error-boundary)

#### المعاملات {/*static-getderivedstatefromerror-parameters*/}

* `error`: الخطأ الذي رُمي. عمليًا سيكون عادةً نسخة من [`Error`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error)، لكن هذا غير مضمون لأن JavaScript تسمح بأن [تُرمى (`throw`)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/throw) أي قيمة، بما في ذلك السلاسل النصية أو حتى `null`.

#### القيمة المُرجعة {/*static-getderivedstatefromerror-returns*/}

يجب أن تُرجع `static getDerivedStateFromError` الحالة التي تأمر المكوّن بعرض رسالة الخطأ.

#### محاذير {/*static-getderivedstatefromerror-caveats*/}

* يجب أن تكون `static getDerivedStateFromError` دالة نقية. وإذا أردت تنفيذ أثر جانبي (مثل استدعاء خدمة تحليلات)، فعليك أن تنفّذ [`componentDidCatch`](#componentdidcatch) أيضًا.

<Note>

لا يوجد حتى الآن مكافئ مباشر لـ `static getDerivedStateFromError` في مكوّنات الدوال. إذا أردت تجنب إنشاء مكوّنات صنفية، فاكتب مكوّنًا واحدًا باسم `ErrorBoundary` كما في المثال أعلاه واستخدمه في تطبيقك كله. أو استخدم الحزمة [`react-error-boundary`](https://github.com/bvaughn/react-error-boundary) التي تفعل ذلك.

</Note>

---

### `static getDerivedStateFromProps(props, state)` {/*static-getderivedstatefromprops*/}

إذا عرّفت `static getDerivedStateFromProps`، فسيستدعيها React مباشرةً قبل استدعاء [`render`،](#render) سواء عند التركيب الأول أو عند التحديثات اللاحقة. ويجب أن تُرجع كائنًا لتحديث الحالة، أو `null` لعدم تحديث شيء.

توجد هذه الدالة من أجل [حالات استخدام نادرة](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#when-to-use-derived-state) تعتمد فيها الحالة على تغيّر الخصائص بمرور الوقت. فمثلًا، يعيد المكوّن `Form` هذا ضبط حالة `email` عندما تتغير الخاصية `userID`:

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

لاحظ أن هذا النمط يتطلب منك الاحتفاظ بقيمة سابقة للخاصية (مثل `userID`) في الحالة (مثل `prevUserID`).

<Pitfall>

اشتقاق الحالة يؤدي إلى شيفرة مطوّلة ويجعل التفكير في مكوّناتك صعبًا. [تأكد من أنك على دراية بالبدائل الأبسط:](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html)

- إذا احتجت إلى **تنفيذ أثر جانبي** (مثل جلب البيانات أو تشغيل حركة) استجابةً لتغيّر في الخصائص، فاستخدم الدالة [`componentDidUpdate`](#componentdidupdate) بدلًا من ذلك.
- إذا أردت **إعادة حساب بعض البيانات فقط عند تغيّر خاصية،** [فاستخدم أداة مساعدة لحفظ النتائج (memoization) بدلًا من ذلك.](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#what-about-memoization)
- إذا أردت **"إعادة ضبط" بعض الحالة عند تغيّر خاصية،** ففكّر في جعل المكوّن إما [متحكَّمًا به بالكامل](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#recommendation-fully-controlled-component) أو [غير متحكَّم به بالكامل مع مفتاح (key)](https://legacy.reactjs.org/blog/2018/06/07/you-probably-dont-need-derived-state.html#recommendation-fully-uncontrolled-component-with-a-key).

</Pitfall>

#### المعاملات {/*static-getderivedstatefromprops-parameters*/}

- `props`: الخصائص التالية التي سيُصيَّر بها المكوّن.
- `state`: الحالة التالية التي سيُصيَّر بها المكوّن.

#### القيمة المُرجعة {/*static-getderivedstatefromprops-returns*/}

تُرجع `static getDerivedStateFromProps` كائنًا لتحديث الحالة، أو `null` لعدم تحديث شيء.

#### محاذير {/*static-getderivedstatefromprops-caveats*/}

- تُستدعى هذه الدالة في *كل* تصيير، أيًّا كان السبب. وهذا يختلف عن [`UNSAFE_componentWillReceiveProps`](#unsafe_componentwillreceiveprops) التي لا تُستدعى إلا عندما يتسبب الأب في إعادة التصيير، وليس نتيجةً لـ `setState` محلية.

- لا يمكن لهذه الدالة الوصول إلى نسخة المكوّن. وإن شئت، يمكنك إعادة استخدام بعض الشيفرة بين `static getDerivedStateFromProps` وبقية دوال الصنف باستخراج دوال نقية لخصائص المكوّن وحالته خارج تعريف الصنف.

<Note>

تنفيذ `static getDerivedStateFromProps` في مكوّن صنفي يكافئ [استدعاء دالة `set` من `useState` أثناء التصيير](/reference/react/useState#storing-information-from-previous-renders) في مكوّن دالة.
</Note>

---

## الاستخدام {/*usage*/}

### تعريف مكوّن صنفي {/*defining-a-class-component*/}

لتعريف مكوّن React على شكل صنف، وسّع الصنف المضمَّن `Component` وعرّف [الدالة `render`:](#render)

```js
import { Component } from 'react';

class Greeting extends Component {
  render() {
    return <h1>Hello, {this.props.name}!</h1>;
  }
}
```

سيستدعي React دالتك [`render`](#render) كلما احتاج إلى معرفة ما سيعرضه على الشاشة. وعادةً ستُرجع منها بعض [JSX](/learn/writing-markup-with-jsx). ويجب أن تكون دالتك `render` [دالة نقية:](https://en.wikipedia.org/wiki/Pure_function) أي أن تحسب JSX فقط.

وعلى غرار [مكوّنات الدوال،](/learn/your-first-component#defining-a-component) يمكن للمكوّن الصنفي أن [يستقبل المعلومات عبر الخصائص](/learn/your-first-component#defining-a-component) من مكوّنه الأب. غير أن صياغة قراءة الخصائص تختلف. فمثلًا، إذا صيّر المكوّن الأب `<Greeting name="Taylor" />`، فيمكنك قراءة الخاصية `name` من [`this.props`](#props) هكذا: `this.props.name`:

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

لاحظ أن الخطّافات (Hooks)، وهي الدوال التي تبدأ بـ `use` مثل [`useState`](/reference/react/useState)، غير مدعومة داخل المكوّنات الصنفية.

<Pitfall>

نوصي بتعريف المكوّنات على شكل دوال بدلًا من الأصناف. [اطّلع على كيفية الترحيل.](#migrating-a-simple-component-from-a-class-to-a-function)

</Pitfall>

---

### إضافة حالة إلى مكوّن صنفي {/*adding-state-to-a-class-component*/}

لإضافة [حالة](/learn/state-a-components-memory) إلى صنف، أسند كائنًا إلى خاصية تسمى [`state`](#state). ولتحديث الحالة، استدعِ [`this.setState`](#setstate).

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

نوصي بتعريف المكوّنات على شكل دوال بدلًا من الأصناف. [اطّلع على كيفية الترحيل.](#migrating-a-component-with-state-from-a-class-to-a-function)

</Pitfall>

---

### إضافة دوال دورة الحياة إلى مكوّن صنفي {/*adding-lifecycle-methods-to-a-class-component*/}

هناك بضع دوال خاصة يمكنك تعريفها في صنفك.

إذا عرّفت الدالة [`componentDidMount`](#componentdidmount)، فسيستدعيها React عندما يُضاف مكوّنك إلى الشاشة *(يُركَّب)*. وسيستدعي React الدالة [`componentDidUpdate`](#componentdidupdate) بعد إعادة تصيير مكوّنك بسبب تغيّر الخصائص أو الحالة. وسيستدعي React الدالة [`componentWillUnmount`](#componentwillunmount) بعد أن يُزال مكوّنك من الشاشة *(unmount)*.

إذا نفّذت `componentDidMount`، فعادةً ستحتاج إلى تنفيذ دوال دورة الحياة الثلاث كلها لتجنب الأخطاء. فمثلًا، إذا كانت `componentDidMount` تقرأ بعض الحالة أو الخصائص، فعليك أيضًا تنفيذ `componentDidUpdate` للتعامل مع تغيّرها، و`componentWillUnmount` لتنظيف كل ما كانت `componentDidMount` تفعله.

فمثلًا، يحافظ المكوّن `ChatRoom` هذا على مزامنة اتصال المحادثة مع الخصائص والحالة:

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

لاحظ أنه في بيئة التطوير، عند تفعيل [الوضع الصارم (Strict Mode)](/reference/react/StrictMode)، سيستدعي React الدالة `componentDidMount`، ثم يستدعي فورًا `componentWillUnmount`، ثم يستدعي `componentDidMount` مرة أخرى. يساعدك هذا على ملاحظة ما إذا نسيت تنفيذ `componentWillUnmount` أو إذا كان منطقها لا "يعكس" تمامًا ما تفعله `componentDidMount`.

<Pitfall>

نوصي بتعريف المكوّنات على شكل دوال بدلًا من الأصناف. [اطّلع على كيفية الترحيل.](#migrating-a-component-with-lifecycle-methods-from-a-class-to-a-function)

</Pitfall>

---

### التقاط أخطاء التصيير باستخدام حدّ الخطأ (Error Boundary) {/*catching-rendering-errors-with-an-error-boundary*/}

افتراضيًا، إذا رمى تطبيقك خطأً أثناء التصيير، فسيزيل React واجهته من الشاشة. ولمنع ذلك، يمكنك تغليف جزء من واجهتك بـ*حدّ خطأ (Error Boundary)*. حدّ الخطأ مكوّن خاص يتيح لك عرض واجهة بديلة بدلًا من الجزء الذي تعطل، مثل رسالة خطأ.

<Note>
لا تلتقط حدود الأخطاء الأخطاء في الحالات التالية:

- معالجات الأحداث [(اعرف المزيد)](/learn/responding-to-events)
- [التصيير على الخادم](/reference/react-dom/server)
- الأخطاء المرمية في حدّ الخطأ نفسه (وليس في أبنائه)
- الشيفرة غير المتزامنة (مثل دوال الاستدعاء في `setTimeout` أو `requestAnimationFrame`)؛ والاستثناء هو استخدام الدالة [`startTransition`](/reference/react/useTransition#starttransition) التي يُرجعها الخطّاف [`useTransition`](/reference/react/useTransition). فالأخطاء المرمية داخل دالة الانتقال (transition) تلتقطها حدود الأخطاء [(اعرف المزيد)](/reference/react/useTransition#displaying-an-error-to-users-with-error-boundary)

</Note>

لتنفيذ مكوّن حدّ خطأ، عليك توفير [`static getDerivedStateFromError`](#static-getderivedstatefromerror) التي تتيح لك تحديث الحالة استجابةً لخطأ وعرض رسالة خطأ للمستخدم. ويمكنك اختياريًا تنفيذ [`componentDidCatch`](#componentdidcatch) لإضافة بعض المنطق الإضافي، مثل تسجيل الخطأ في خدمة تحليلات.

باستخدام [`captureOwnerStack`](/reference/react/captureOwnerStack) يمكنك تضمين مكدّس المالك (Owner Stack) أثناء التطوير.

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

ثم يمكنك تغليف جزء من شجرة مكوّناتك به:

```js {1,3}
<ErrorBoundary fallback={<p>Something went wrong</p>}>
  <Profile />
</ErrorBoundary>
```

إذا رمى `Profile` أو أحد مكوّناته الأبناء خطأً، ف"سيلتقط" `ErrorBoundary` ذلك الخطأ، ويعرض واجهة بديلة برسالة الخطأ التي زوّدته بها، ويرسل تقريرًا بالخطأ من بيئة الإنتاج إلى خدمة الإبلاغ عن الأخطاء لديك.

لا يلزمك تغليف كل مكوّن بحدّ خطأ مستقل. وعندما تفكّر في [مستوى تفصيل حدود الأخطاء،](https://www.brandondail.com/posts/fault-tolerance-react) انظر أين يكون عرض رسالة الخطأ منطقيًا. فمثلًا، في تطبيق مراسلة، من المنطقي وضع حدّ خطأ حول قائمة المحادثات. ومن المنطقي أيضًا وضع حدّ حول كل رسالة على حدة. أما وضع حدّ حول كل صورة رمزية (avatar) فليس منطقيًا.

<Note>

لا توجد حاليًا طريقة لكتابة حدّ خطأ على شكل مكوّن دالة. غير أنك لست مضطرًا إلى كتابة صنف حدّ الخطأ بنفسك. فمثلًا، يمكنك استخدام [`react-error-boundary`](https://github.com/bvaughn/react-error-boundary) بدلًا من ذلك.

</Note>

---

## البدائل {/*alternatives*/}

### ترحيل مكوّن بسيط من صنف إلى دالة {/*migrating-a-simple-component-from-a-class-to-a-function*/}

عادةً ستعرّف [المكوّنات على شكل دوال](/learn/your-first-component#defining-a-component) بدلًا من ذلك.

فمثلًا، افترض أنك تحوّل هذا المكوّن الصنفي `Greeting` إلى دالة:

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

بدلًا من `this.props.name`، عرّف الخاصية `name` [باستخدام صياغة التفكيك (destructuring)](/learn/passing-props-to-a-component) واقرأها مباشرةً:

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

### ترحيل مكوّن له حالة من صنف إلى دالة {/*migrating-a-component-with-state-from-a-class-to-a-function*/}

افترض أنك تحوّل هذا المكوّن الصنفي `Counter` إلى دالة:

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

ابدأ بالتصريح بدالة مع [متغيرات الحالة](/reference/react/useState#adding-state-to-a-component) اللازمة:

```js {4-5}
import { useState } from 'react';

function Counter() {
  const [name, setName] = useState('Taylor');
  const [age, setAge] = useState(42);
  // ...
```

بعد ذلك، حوّل معالجات الأحداث:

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

وأخيرًا، استبدل كل المراجع التي تبدأ بـ `this` بالمتغيرات والدوال التي عرّفتها في مكوّنك. فمثلًا، استبدل `this.state.age` بـ `age`، واستبدل `this.handleNameChange` بـ `handleNameChange`.

وهذا مكوّن محوَّل بالكامل:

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

### ترحيل مكوّن له دوال دورة حياة من صنف إلى دالة {/*migrating-a-component-with-lifecycle-methods-from-a-class-to-a-function*/}

افترض أنك تحوّل هذا المكوّن الصنفي `ChatRoom` الذي يملك دوال دورة حياة إلى دالة:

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

بعد ذلك، تحقق من أن الدالة [`componentDidUpdate`](#componentdidupdate) لديك تتعامل مع تغيّر أي خصائص أو حالة تستخدمها في `componentDidMount`. في المثال أعلاه، تستدعي `componentDidMount` الدالة `setupConnection` التي تقرأ `this.state.serverUrl` و`this.props.roomId`. ولهذا تتحقق `componentDidUpdate` مما إذا كانت `this.state.serverUrl` و`this.props.roomId` قد تغيّرتا، وتعيد ضبط الاتصال إن حدث ذلك. وإذا كان منطق `componentDidUpdate` لديك مفقودًا أو لا يتعامل مع تغيّر كل الخصائص والحالة ذات الصلة، فأصلح ذلك أولًا.

في المثال أعلاه، يربط المنطق داخل دوال دورة الحياة المكوّن بنظام خارج React (خادم محادثة). ولربط مكوّن بنظام خارجي، [صِف هذا المنطق بتأثير (Effect) واحد:](/reference/react/useEffect#connecting-to-an-external-system)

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

يكافئ استدعاء [`useEffect`](/reference/react/useEffect) هذا المنطق في دوال دورة الحياة أعلاه. وإذا كانت دوال دورة الحياة لديك تفعل عدة أشياء غير مترابطة، [فقسّمها إلى عدة تأثيرات (Effects) مستقلة.](/learn/removing-effect-dependencies#is-your-effect-doing-several-unrelated-things) وهذا مثال كامل يمكنك التجريب عليه:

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

إذا كان مكوّنك لا يتزامن مع أي أنظمة خارجية، [فقد لا تحتاج إلى تأثير (Effect).](/learn/you-might-not-need-an-effect)

</Note>

---

### ترحيل مكوّن يستخدم السياق من صنف إلى دالة {/*migrating-a-component-with-context-from-a-class-to-a-function*/}

في هذا المثال، يقرأ المكوّنان الصنفيان `Panel` و`Button` [السياق (context)](/learn/passing-data-deeply-with-context) من [`this.context`:](#context)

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

عندما تحوّلهما إلى مكوّني دوال، استبدل `this.context` باستدعاءات [`useContext`](/reference/react/useContext):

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
