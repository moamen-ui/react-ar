---
title: "<progress>"
---

<Intro>

يتيح لك [الـ component `<progress>` المدمج في المتصفح](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/progress) عرض مؤشر تقدّم.

```js
<progress value={0.5} />
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<progress>` {/*progress*/}

لعرض مؤشر تقدّم، اعرض الـ component [`<progress>` المدمج في المتصفح](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/progress).

```js
<progress value={0.5} />
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### الـ props {/*props*/}

يدعم `<progress>` جميع [الـ props الشائعة للعناصر (element).](/reference/react-dom/components/common#common-props)

بالإضافة إلى ذلك، يدعم `<progress>` هذه الـ props:

* [`max`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/progress#max): رقم. يحدد القيمة القصوى لـ `value`. القيمة الافتراضية هي `1`.
* [`value`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/progress#value): رقم بين `0` و`max`، أو `null` للتقدّم غير المحدد. يحدد مقدار ما أُنجز.

---

## الاستخدام {/*usage*/}

### التحكم في مؤشر التقدّم {/*controlling-a-progress-indicator*/}

لعرض مؤشر تقدّم، اعرض الـ component `<progress>`. يمكنك تمرير رقم في `value` يقع بين `0` والقيمة القصوى `max` التي تحددها. إذا لم تمرّر قيمة لـ `max`، فستُعدّ `1` افتراضيًا.

إذا لم تكن العملية جارية، فمرّر `value={null}` لوضع مؤشر التقدّم في حالة (state) غير محددة.

<Sandpack>

```js
export default function App() {
  return (
    <>
      <progress value={0} />
      <progress value={0.5} />
      <progress value={0.7} />
      <progress value={75} max={100} />
      <progress value={1} />
      <progress value={null} />
    </>
  );
}
```

```css
progress { display: block; }
```

</Sandpack>
