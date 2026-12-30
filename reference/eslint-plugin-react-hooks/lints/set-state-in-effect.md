---
title: set-state-in-effect
---

<Intro>

تتحقق من عدم استدعاء setState بشكل متزامن (synchronous) داخل Effect، لأن ذلك قد يؤدي إلى حدوث re-render يُضعف الأداء.

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

يؤدي ضبط الحالة (state) فورًا داخل Effect إلى إجبار React على إعادة بدء دورة الـ render بأكملها. فعند تحديث الحالة داخل Effect، يجب على React عمل re-render للـ component، وتطبيق التغييرات على الـ DOM، ثم تشغيل الـ Effects مرة أخرى. وهذا ينتج عنه render إضافي كان يمكن تفاديه بتحويل البيانات مباشرةً أثناء الـ render أو باشتقاق الحالة من الـ props. حوّل البيانات بدلًا من ذلك في المستوى الأعلى من الـ component. وسيُعاد تشغيل هذه الشيفرة تلقائيًا عند تغيّر الـ props أو الحالة دون أن تُحدث دورات render إضافية.

تؤدي استدعاءات `setState` المتزامنة (synchronous) داخل الـ Effects إلى re-render فوري قبل أن يتمكن المتصفح من الرسم، مما يسبب مشكلات في الأداء وتقطعًا مرئيًا. فيضطر React إلى عمل render مرتين: مرة لتطبيق تحديث الحالة، ومرة أخرى بعد تشغيل الـ Effects. وهذا الـ render المزدوج مُهدِر، إذ يمكن الوصول إلى النتيجة نفسها بـ render واحد.

وفي حالات كثيرة قد لا تحتاج إلى Effect أصلًا. راجع [قد لا تحتاج إلى Effect](/learn/you-might-not-need-an-effect) لمزيد من المعلومات.

## المخالفات الشائعة {/*common-violations*/}

تكتشف هذه القاعدة عدة أنماط يُستخدم فيها setState المتزامن (synchronous) دون حاجة:

- ضبط حالة (state) التحميل بشكل متزامن
- اشتقاق الحالة من الـ props داخل الـ Effects
- تحويل البيانات داخل الـ Effects بدلًا من الـ render

### غير صالح {/*invalid*/}

أمثلة على شيفرة غير صحيحة لهذه القاعدة:

```js
// ❌ Synchronous setState in effect
function Component({data}) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    setItems(data); // Extra render, use initial state instead
  }, [data]);
}

// ❌ Setting loading state synchronously
function Component() {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true); // Synchronous, causes extra render
    fetchData().then(() => setLoading(false));
  }, []);
}

// ❌ Transforming data in effect
function Component({rawData}) {
  const [processed, setProcessed] = useState([]);

  useEffect(() => {
    setProcessed(rawData.map(transform)); // Should derive in render
  }, [rawData]);
}

// ❌ Deriving state from props
function Component({selectedId, items}) {
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setSelected(items.find(i => i.id === selectedId));
  }, [selectedId, items]);
}
```

### صالح {/*valid*/}

أمثلة على شيفرة صحيحة لهذه القاعدة:

```js
// ✅ setState in an effect is fine if the value comes from a ref
function Tooltip() {
  const ref = useRef(null);
  const [tooltipHeight, setTooltipHeight] = useState(0);

  useLayoutEffect(() => {
    const { height } = ref.current.getBoundingClientRect();
    setTooltipHeight(height);
  }, []);
}

// ✅ Calculate during render
function Component({selectedId, items}) {
  const selected = items.find(i => i.id === selectedId);
  return <div>{selected?.name}</div>;
}
```

**عندما يمكن حساب شيء ما من الـ props أو الحالة (state) الموجودة، فلا تضعه في الحالة.** احسبه بدلًا من ذلك أثناء الـ render. فهذا يجعل شيفرتك أسرع وأبسط وأقل عرضة للأخطاء. اعرف المزيد في [قد لا تحتاج إلى Effect](/learn/you-might-not-need-an-effect).
