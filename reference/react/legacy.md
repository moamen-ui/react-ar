---
title: "الـ APIs القديمة في React"
---

<Intro>

تُصدَّر هذه الـ APIs من الـ package `react`، لكن لا يُنصح باستخدامها في الشيفرة الجديدة. راجع صفحات الـ APIs المرتبطة لمعرفة البدائل المقترحة.

</Intro>

---

## الـ APIs القديمة {/*legacy-apis*/}

* تتيح لك [`Children`](/reference/react/Children) معالجة JSX الذي يستقبله الـ prop `children` وتحويله. [اطّلع على البدائل.](/reference/react/Children#alternatives)
* تتيح لك [`cloneElement`](/reference/react/cloneElement) إنشاء عنصر (element) React انطلاقًا من عنصر آخر. [اطّلع على البدائل.](/reference/react/cloneElement#alternatives)
* تتيح لك [`Component`](/reference/react/Component) تعريف component في React على هيئة صنف (class) في JavaScript. [اطّلع على البدائل.](/reference/react/Component#alternatives)
* تتيح لك [`createElement`](/reference/react/createElement) إنشاء عنصر React. وفي العادة ستستخدم JSX بدلًا منها.
* تنشئ [`createRef`](/reference/react/createRef) كائن (object) ref يمكن أن يحتوي على أي قيمة. [اطّلع على البدائل.](/reference/react/createRef#alternatives)
* تتيح [`forwardRef`](/reference/react/forwardRef) للـ component أن يكشف عقدة DOM (DOM node) للـ component الأب (parent) عبر [الـ ref.](/learn/manipulating-the-dom-with-refs)
* تتحقق [`isValidElement`](/reference/react/isValidElement) مما إذا كانت القيمة عنصر React. وتُستخدم عادةً مع [`cloneElement`.](/reference/react/cloneElement)
* تشبه [`PureComponent`](/reference/react/PureComponent) الـ API [`Component`،](/reference/react/Component) لكنها تتخطى عمل re-render عندما تكون الـ props نفسها. [اطّلع على البدائل.](/reference/react/PureComponent#alternatives)

---

## الـ APIs المحذوفة {/*removed-apis*/}

حُذفت هذه الـ APIs في React 19:

* [`createFactory`](https://18.react.dev/reference/react/createFactory): استخدم JSX بدلًا منها.
* الـ class components: [`static contextTypes`](https://18.react.dev//reference/react/Component#static-contexttypes): استخدم [`static contextType`](#static-contexttype) بدلًا منها.
* الـ class components: [`static childContextTypes`](https://18.react.dev//reference/react/Component#static-childcontexttypes): استخدم [`static contextType`](#static-contexttype) بدلًا منها.
* الـ class components: [`static getChildContext`](https://18.react.dev//reference/react/Component#getchildcontext): استخدم [`Context`](/reference/react/createContext#provider) بدلًا منها.
* الـ class components: [`static propTypes`](https://18.react.dev//reference/react/Component#static-proptypes): استخدم نظام أنواع (type) مثل [TypeScript](https://www.typescriptlang.org/) بدلًا منها.
* الـ class components: [`this.refs`](https://18.react.dev//reference/react/Component#refs): استخدم [`createRef`](/reference/react/createRef) بدلًا منها.
