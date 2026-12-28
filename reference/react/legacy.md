---
title: "واجهات React القديمة"
---

<Intro>

تُصدَّر هذه الواجهات (APIs) من الحزمة `react`، لكن لا يُنصح باستخدامها في الشيفرة الجديدة. راجع صفحات الواجهات المرتبطة لمعرفة البدائل المقترحة.

</Intro>

---

## الواجهات القديمة {/*legacy-apis*/}

* تتيح لك [`Children`](/reference/react/Children) معالجة JSX الذي تستقبله الخاصية `children` وتحويله. [اطّلع على البدائل.](/reference/react/Children#alternatives)
* تتيح لك [`cloneElement`](/reference/react/cloneElement) إنشاء عنصر React انطلاقًا من عنصر آخر. [اطّلع على البدائل.](/reference/react/cloneElement#alternatives)
* تتيح لك [`Component`](/reference/react/Component) تعريف مكوّن React على هيئة صنف (class) في JavaScript. [اطّلع على البدائل.](/reference/react/Component#alternatives)
* تتيح لك [`createElement`](/reference/react/createElement) إنشاء عنصر React. وفي العادة ستستخدم JSX بدلًا منها.
* تنشئ [`createRef`](/reference/react/createRef) كائن مرجع (ref) يمكن أن يحتوي على أي قيمة. [اطّلع على البدائل.](/reference/react/createRef#alternatives)
* تتيح [`forwardRef`](/reference/react/forwardRef) لمكوّنك أن يكشف عقدة DOM للمكوّن الأب عبر [مرجع (ref).](/learn/manipulating-the-dom-with-refs)
* تتحقق [`isValidElement`](/reference/react/isValidElement) مما إذا كانت القيمة عنصر React. وتُستخدم عادةً مع [`cloneElement`.](/reference/react/cloneElement)
* تشبه [`PureComponent`](/reference/react/PureComponent) الواجهة [`Component`،](/reference/react/Component) لكنها تتخطى إعادة التصيير عندما تكون الخصائص نفسها. [اطّلع على البدائل.](/reference/react/PureComponent#alternatives)

---

## الواجهات المحذوفة {/*removed-apis*/}

حُذفت هذه الواجهات في React 19:

* [`createFactory`](https://18.react.dev/reference/react/createFactory): استخدم JSX بدلًا منها.
* مكوّنات الأصناف: [`static contextTypes`](https://18.react.dev//reference/react/Component#static-contexttypes): استخدم [`static contextType`](#static-contexttype) بدلًا منها.
* مكوّنات الأصناف: [`static childContextTypes`](https://18.react.dev//reference/react/Component#static-childcontexttypes): استخدم [`static contextType`](#static-contexttype) بدلًا منها.
* مكوّنات الأصناف: [`static getChildContext`](https://18.react.dev//reference/react/Component#getchildcontext): استخدم [`Context`](/reference/react/createContext#provider) بدلًا منها.
* مكوّنات الأصناف: [`static propTypes`](https://18.react.dev//reference/react/Component#static-proptypes): استخدم نظام أنواع مثل [TypeScript](https://www.typescriptlang.org/) بدلًا منها.
* مكوّنات الأصناف: [`this.refs`](https://18.react.dev//reference/react/Component#refs): استخدم [`createRef`](/reference/react/createRef) بدلًا منها.
