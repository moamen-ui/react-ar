---
title: "خطّافات React المدمجة"
---

<Intro>

تتيح لك *الخطّافات (Hooks)* استخدام ميزات React المختلفة من مكوّناتك. يمكنك استخدام الخطّافات المدمجة أو الجمع بينها لبناء خطّافاتك الخاصة. تسرد هذه الصفحة جميع الخطّافات المدمجة في React.

</Intro>

---

## خطّافات الحالة {/*state-hooks*/}

تتيح *الحالة (state)* للمكوّن ["تذكّر" معلومات مثل مدخلات المستخدم.](/learn/state-a-components-memory) على سبيل المثال، يمكن لمكوّن نموذج استخدام الحالة لتخزين قيمة حقل الإدخال، بينما يمكن لمكوّن معرض صور استخدام الحالة لتخزين فهرس الصورة المختارة.

لإضافة حالة إلى مكوّن، استخدم أحد هذه الخطّافات:

* [`useState`](/reference/react/useState) يعرّف متغير حالة يمكنك تحديثه مباشرةً.
* [`useReducer`](/reference/react/useReducer) يعرّف متغير حالة يوجد منطق تحديثه داخل [دالة مخفِّض (reducer).](/learn/extracting-state-logic-into-a-reducer)
* [`useOptimistic`](/reference/react/useOptimistic) يتيح لك عرض حالة مختلفة أثناء انتظار إجراء (action) غير متزامن.

```js
function ImageGallery() {
  const [index, setIndex] = useState(0);
  // ...
```

---

## خطّافات السياق {/*context-hooks*/}

يتيح *السياق (context)* للمكوّن [تلقي المعلومات من آباء بعيدين دون تمريرها كخصائص (props).](/learn/passing-props-to-a-component) على سبيل المثال، يمكن لمكوّن المستوى الأعلى في تطبيقك تمرير سمة واجهة المستخدم الحالية إلى جميع المكوّنات أدناه، مهما كان عمقها.

* [`useContext`](/reference/react/useContext) يقرأ سياقًا ويشترك فيه.

```js
function Button() {
  const theme = useContext(ThemeContext);
  // ...
```

---

## خطّافات المراجع {/*ref-hooks*/}

تتيح *المراجع (refs)* للمكوّن [الاحتفاظ ببعض المعلومات التي لا تُستخدم في التصيير،](/learn/referencing-values-with-refs) مثل عقدة DOM أو معرّف مؤقّت (timeout ID). على عكس الحالة، لا يؤدي تحديث المرجع إلى إعادة تصيير مكوّنك. المراجع "مخرج طوارئ" من نموذج React. وهي مفيدة عندما تحتاج إلى العمل مع أنظمة خارج React، مثل واجهات المتصفح البرمجية المدمجة.

* [`useRef`](/reference/react/useRef) يعرّف مرجعًا. يمكنك الاحتفاظ بأي قيمة فيه، لكنه يُستخدم غالبًا للاحتفاظ بعقدة DOM.
* [`useImperativeHandle`](/reference/react/useImperativeHandle) يتيح لك تخصيص المرجع الذي يكشفه مكوّنك. نادرًا ما يُستخدم هذا الخطّاف.

```js
function Form() {
  const inputRef = useRef(null);
  // ...
```

---

## خطّافات التأثيرات {/*effect-hooks*/}

تتيح *التأثيرات (Effects)* للمكوّن [الاتصال بالأنظمة الخارجية والتزامن معها.](/learn/synchronizing-with-effects) يشمل ذلك التعامل مع الشبكة، وDOM المتصفح، والرسوم المتحركة، وعناصر الواجهة المكتوبة بمكتبة واجهات مختلفة، وغيرها من الشيفرات التي لا تعتمد على React.

* [`useEffect`](/reference/react/useEffect) يربط المكوّن بنظام خارجي.

```js
function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);
  // ...
```

التأثيرات "مخرج طوارئ" من نموذج React. لا تستخدم التأثيرات لتنظيم تدفق البيانات في تطبيقك. إذا كنت لا تتفاعل مع نظام خارجي، [فقد لا تحتاج إلى تأثير.](/learn/you-might-not-need-an-effect)

هناك شكلان من `useEffect` نادرا الاستخدام يختلفان في التوقيت:

* [`useLayoutEffect`](/reference/react/useLayoutEffect) يعمل قبل أن يعيد المتصفح رسم الشاشة. يمكنك قياس التخطيط هنا.
* [`useInsertionEffect`](/reference/react/useInsertionEffect) يعمل قبل أن يُجري React تغييرات على DOM. يمكن للمكتبات إدراج CSS الديناميكي هنا.

يمكنك أيضًا فصل الأحداث عن التأثيرات:

- [`useEffectEvent`](/reference/react/useEffectEvent) ينشئ حدثًا غير تفاعلي يمكن إطلاقه من أي خطّاف تأثير.
---

## خطّافات الأداء {/*performance-hooks*/}

من الطرق الشائعة لتحسين أداء إعادة التصيير تخطي العمل غير الضروري. على سبيل المثال، يمكنك أن تطلب من React إعادة استخدام نتيجة عملية حسابية مخزّنة مؤقتًا، أو تخطي إعادة التصيير إذا لم تتغير البيانات منذ التصيير السابق.

لتخطي العمليات الحسابية وإعادة التصيير غير الضرورية، استخدم أحد هذه الخطّافات:

- [`useMemo`](/reference/react/useMemo) يتيح لك تخزين نتيجة عملية حسابية مكلفة مؤقتًا.
- [`useCallback`](/reference/react/useCallback) يتيح لك تخزين تعريف دالة مؤقتًا قبل تمريرها إلى مكوّن محسَّن.

```js
function TodoList({ todos, tab, theme }) {
  const visibleTodos = useMemo(() => filterTodos(todos, tab), [todos, tab]);
  // ...
}
```

في بعض الأحيان، لا يمكنك تخطي إعادة التصيير لأن الشاشة تحتاج فعلًا إلى التحديث. في هذه الحالة، يمكنك تحسين الأداء بفصل التحديثات الحاجبة (blocking) التي يجب أن تكون متزامنة (مثل الكتابة في حقل إدخال) عن التحديثات غير الحاجبة (non-blocking) التي لا تحتاج إلى حجب واجهة المستخدم (مثل تحديث مخطط بياني).

لتحديد أولويات التصيير، استخدم أحد هذه الخطّافات:

- [`useTransition`](/reference/react/useTransition) يتيح لك جعل انتقال الحالة غير حاجب والسماح للتحديثات الأخرى بمقاطعته.
- [`useDeferredValue`](/reference/react/useDeferredValue) يتيح لك تأجيل تحديث جزء غير حرج من واجهة المستخدم والسماح للأجزاء الأخرى بالتحديث أولًا.

---

## خطّافات أخرى {/*other-hooks*/}

هذه الخطّافات مفيدة في الغالب لمؤلفي المكتبات، ولا تُستخدم كثيرًا في شيفرة التطبيقات.

- [`useDebugValue`](/reference/react/useDebugValue) يتيح لك تخصيص التسمية التي تعرضها أدوات مطوري React لخطّافك المخصص.
- [`useId`](/reference/react/useId) يتيح للمكوّن ربط معرّف فريد بنفسه. يُستخدم عادةً مع واجهات إمكانية الوصول البرمجية.
- [`useSyncExternalStore`](/reference/react/useSyncExternalStore) يتيح للمكوّن الاشتراك في مخزن خارجي.
* [`useActionState`](/reference/react/useActionState) يتيح لك إدارة حالة الإجراءات.

---

## خطّافاتك الخاصة {/*your-own-hooks*/}

يمكنك أيضًا [تعريف خطّافاتك المخصصة](/learn/reusing-logic-with-custom-hooks#extracting-your-own-custom-hook-from-a-component) كدوال JavaScript.
