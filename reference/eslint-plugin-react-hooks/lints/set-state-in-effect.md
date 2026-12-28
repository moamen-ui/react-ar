---
title: set-state-in-effect
---

<Intro>

تتحقق من عدم استدعاء setState بشكل متزامن داخل تأثير (Effect)، لأن ذلك قد يؤدي إلى إعادات تصيير (re-render) تُضعف الأداء.

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

يؤدي ضبط الحالة (state) فورًا داخل تأثير إلى إجبار React على إعادة بدء دورة التصيير (render) بأكملها. فعند تحديث الحالة داخل تأثير، يجب على React إعادة تصيير المكوّن (component)، وتطبيق التغييرات على DOM، ثم تشغيل التأثيرات مرة أخرى. وهذا ينتج عنه تصيير إضافي كان يمكن تفاديه بتحويل البيانات مباشرةً أثناء التصيير أو باشتقاق الحالة من الخصائص (props). حوّل البيانات بدلًا من ذلك في المستوى الأعلى من المكوّن. وسيُعاد تشغيل هذه الشيفرة تلقائيًا عند تغيّر الخصائص أو الحالة دون أن تُحدث دورات تصيير إضافية.

تؤدي استدعاءات `setState` المتزامنة داخل التأثيرات إلى إعادة تصيير فورية قبل أن يتمكن المتصفح من الرسم، مما يسبب مشكلات في الأداء وتقطعًا مرئيًا. فيضطر React إلى التصيير مرتين: مرة لتطبيق تحديث الحالة، ومرة أخرى بعد تشغيل التأثيرات. وهذا التصيير المزدوج مُهدِر، إذ يمكن الوصول إلى النتيجة نفسها بتصيير واحد.

وفي حالات كثيرة قد لا تحتاج إلى تأثير أصلًا. راجع [قد لا تحتاج إلى تأثير](/learn/you-might-not-need-an-effect) لمزيد من المعلومات.

## المخالفات الشائعة {/*common-violations*/}

تكتشف هذه القاعدة عدة أنماط يُستخدم فيها setState المتزامن دون حاجة:

- ضبط حالة التحميل بشكل متزامن
- اشتقاق الحالة من الخصائص داخل التأثيرات
- تحويل البيانات داخل التأثيرات بدلًا من التصيير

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

**عندما يمكن حساب شيء ما من الخصائص أو الحالة الموجودة، فلا تضعه في الحالة.** احسبه بدلًا من ذلك أثناء التصيير. فهذا يجعل شيفرتك أسرع وأبسط وأقل عرضة للأخطاء. اعرف المزيد في [قد لا تحتاج إلى تأثير](/learn/you-might-not-need-an-effect).
