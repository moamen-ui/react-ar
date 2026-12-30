---
title: "الـ Hooks المدمجة في React"
---

<Intro>

تتيح لك *الـ Hooks* استخدام ميزات React المختلفة من الـ components. يمكنك استخدام الـ Hooks المدمجة أو الجمع بينها لبناء الـ Hooks الخاصة بك. تسرد هذه الصفحة جميع الـ Hooks المدمجة في React.

</Intro>

---

## الـ Hooks الخاصة بالحالة {/*state-hooks*/}

تتيح *الحالة (state)* للـ component ["تذكّر" معلومات مثل مدخلات المستخدم.](/learn/state-a-components-memory) على سبيل المثال، يمكن للـ component الخاص بالنموذج استخدام الحالة لتخزين قيمة حقل الإدخال، بينما يمكن للـ component الخاص بمعرض الصور استخدام الحالة لتخزين فهرس الصورة المختارة.

لإضافة حالة إلى component، استخدم أحد هذه الـ Hooks:

* [`useState`](/reference/react/useState) يعرّف متغير حالة (state variable) يمكنك تحديثه مباشرةً.
* [`useReducer`](/reference/react/useReducer) يعرّف متغير حالة يوجد منطق تحديثه داخل [دالة (function) الـ reducer.](/learn/extracting-state-logic-into-a-reducer)
* [`useOptimistic`](/reference/react/useOptimistic) يتيح لك عرض حالة مختلفة أثناء انتظار action غير متزامن (asynchronous).

```js
function ImageGallery() {
  const [index, setIndex] = useState(0);
  // ...
```

---

## الـ Hooks الخاصة بالـ context {/*context-hooks*/}

يتيح *الـ context* للـ component [تلقي المعلومات من آباء (parent) بعيدين دون تمريرها كـ props.](/learn/passing-props-to-a-component) على سبيل المثال، يمكن للـ component في المستوى الأعلى من تطبيقك تمرير سمة واجهة المستخدم الحالية إلى جميع الـ components أدناه، مهما كان عمقها.

* [`useContext`](/reference/react/useContext) يقرأ الـ context ويعمل subscribe فيه.

```js
function Button() {
  const theme = useContext(ThemeContext);
  // ...
```

---

## الـ Hooks الخاصة بالـ ref {/*ref-hooks*/}

تتيح *الـ refs* للـ component [الاحتفاظ ببعض المعلومات التي لا تُستخدم في الـ render،](/learn/referencing-values-with-refs) مثل عقدة DOM (DOM node) أو معرّف مؤقّت (timeout ID). على عكس الحالة (state)، لا يؤدي تحديث الـ ref إلى حدوث re-render للـ component. الـ refs "مخرج طوارئ (escape hatch)" من نموذج React. وهي مفيدة عندما تحتاج إلى العمل مع أنظمة خارج React، مثل الـ APIs المدمجة في المتصفح.

* [`useRef`](/reference/react/useRef) يعرّف ref. يمكنك الاحتفاظ بأي قيمة فيه، لكنه يُستخدم غالبًا للاحتفاظ بعقدة DOM.
* [`useImperativeHandle`](/reference/react/useImperativeHandle) يتيح لك تخصيص الـ ref الذي يكشفه الـ component. نادرًا ما يُستخدم هذا الـ Hook.

```js
function Form() {
  const inputRef = useRef(null);
  // ...
```

---

## الـ Hooks الخاصة بالـ Effect {/*effect-hooks*/}

تتيح *الـ Effects* للـ component [الاتصال بالأنظمة الخارجية والتزامن معها.](/learn/synchronizing-with-effects) يشمل ذلك التعامل مع الشبكة، وDOM المتصفح، والرسوم المتحركة، وعناصر الواجهة المكتوبة بمكتبة واجهات مختلفة، وغيرها من الشيفرات التي لا تعتمد على React.

* [`useEffect`](/reference/react/useEffect) يربط الـ component بنظام خارجي.

```js
function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);
  // ...
```

الـ Effects "مخرج طوارئ (escape hatch)" من نموذج React. لا تستخدم الـ Effects لتنظيم تدفق البيانات في تطبيقك. إذا كنت لا تتفاعل مع نظام خارجي، [فقد لا تحتاج إلى Effect.](/learn/you-might-not-need-an-effect)

هناك شكلان من `useEffect` نادرا الاستخدام يختلفان في التوقيت:

* [`useLayoutEffect`](/reference/react/useLayoutEffect) يعمل قبل أن يعيد المتصفح رسم الشاشة. يمكنك قياس التخطيط هنا.
* [`useInsertionEffect`](/reference/react/useInsertionEffect) يعمل قبل أن يُجري React تغييرات على الـ DOM. يمكن للمكتبات إدراج CSS الديناميكي هنا.

يمكنك أيضًا فصل الأحداث (event) عن الـ Effects:

- [`useEffectEvent`](/reference/react/useEffectEvent) ينشئ حدثًا غير تفاعلي (reactive) يمكن إطلاقه من أي Hook خاص بالـ Effect.
---

## الـ Hooks الخاصة بالأداء {/*performance-hooks*/}

من الطرق الشائعة لتحسين أداء الـ re-render تخطي العمل غير الضروري. على سبيل المثال، يمكنك أن تطلب من React إعادة استخدام نتيجة عملية حسابية محفوظة في الـ cache، أو تخطي الـ re-render إذا لم تتغير البيانات منذ الـ render السابق.

لتخطي العمليات الحسابية والـ re-render غير الضروري، استخدم أحد هذه الـ Hooks:

- [`useMemo`](/reference/react/useMemo) يتيح لك تخزين نتيجة عملية حسابية مكلفة في الـ cache.
- [`useCallback`](/reference/react/useCallback) يتيح لك تخزين تعريف دالة (function) في الـ cache قبل تمريرها إلى component محسَّن.

```js
function TodoList({ todos, tab, theme }) {
  const visibleTodos = useMemo(() => filterTodos(todos, tab), [todos, tab]);
  // ...
}
```

في بعض الأحيان، لا يمكنك تخطي الـ re-render لأن الشاشة تحتاج فعلًا إلى التحديث. في هذه الحالة، يمكنك تحسين الأداء بفصل التحديثات الحاجبة (blocking) التي يجب أن تكون متزامنة (synchronous)، مثل الكتابة في حقل إدخال، عن التحديثات غير الحاجبة (non-blocking) التي لا تحتاج إلى حجب واجهة المستخدم (مثل تحديث مخطط بياني).

لتحديد أولويات عمل الـ render، استخدم أحد هذه الـ Hooks:

- [`useTransition`](/reference/react/useTransition) يتيح لك جعل الـ Transition الخاص بالحالة غير حاجب والسماح للتحديثات الأخرى بمقاطعته.
- [`useDeferredValue`](/reference/react/useDeferredValue) يتيح لك تأجيل تحديث جزء غير حرج من واجهة المستخدم والسماح للأجزاء الأخرى بالتحديث أولًا.

---

## Hooks أخرى {/*other-hooks*/}

هذه الـ Hooks مفيدة في الغالب لمؤلفي المكتبات، ولا تُستخدم كثيرًا في شيفرة التطبيقات.

- [`useDebugValue`](/reference/react/useDebugValue) يتيح لك تخصيص التسمية التي تعرضها React DevTools للـ custom Hook.
- [`useId`](/reference/react/useId) يتيح للـ component ربط معرّف فريد بنفسه. يُستخدم عادةً مع الـ APIs الخاصة بإمكانية الوصول.
- [`useSyncExternalStore`](/reference/react/useSyncExternalStore) يتيح للـ component أن يعمل subscribe في مخزن خارجي.
* [`useActionState`](/reference/react/useActionState) يتيح لك إدارة حالة (state) الـ actions.

---

## الـ Hooks الخاصة بك {/*your-own-hooks*/}

يمكنك أيضًا [تعريف الـ custom Hooks الخاصة بك](/learn/reusing-logic-with-custom-hooks#extracting-your-own-custom-hook-from-a-component) كدوال (function) JavaScript.
