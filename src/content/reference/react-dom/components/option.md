---
title: "<option>"
---

<Intro>

يتيح لك [الـ component المدمج في المتصفح `<option>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/option) عرض خيار داخل مربع اختيار [`<select>`](/reference/react-dom/components/select).

```js
<select>
  <option value="someOption">Some option</option>
  <option value="otherOption">Other option</option>
</select>
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `<option>` {/*option*/}

يتيح لك [الـ component المدمج في المتصفح `<option>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/option) عرض خيار داخل مربع اختيار [`<select>`](/reference/react-dom/components/select).

```js
<select>
  <option value="someOption">Some option</option>
  <option value="otherOption">Other option</option>
</select>
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### الـ props {/*props*/}

يدعم `<option>` جميع [الـ props الشائعة للعناصر (element).](/reference/react-dom/components/common#common-props)

بالإضافة إلى ذلك، يدعم `<option>` هذه الـ props:

* [`disabled`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/option#disabled): قيمة منطقية (boolean). إذا كانت `true`، فلن يكون الخيار قابلًا للتحديد وسيظهر باهتًا.
* [`label`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/option#label): سلسلة نصية (string). تحدد معنى الخيار. إذا لم تُحدَّد، فسيُستخدم النص الموجود داخل الخيار.
* [`value`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/option#value): القيمة التي ستُستخدم [عند إرسال `<select>` الأب (parent) ضمن نموذج](/reference/react-dom/components/select#reading-the-select-box-value-when-submitting-a-form) إذا كان هذا الخيار محددًا.

#### محاذير {/*caveats*/}

* لا يدعم React السمة (attribute) `selected` في `<option>`. بدلًا من ذلك، مرّر `value` الخاصة بهذا الخيار إلى الأب (parent) [`<select defaultValue>`](/reference/react-dom/components/select#providing-an-initially-selected-option) لمربع اختيار غير متحكَّم به (uncontrolled)، أو [`<select value>`](/reference/react-dom/components/select#controlling-a-select-box-with-a-state-variable) لمربع اختيار متحكَّم به (controlled).

---

## الاستخدام {/*usage*/}

### عرض مربع اختيار مع خيارات {/*displaying-a-select-box-with-options*/}

اعرض `<select>` وبداخله قائمة من الـ components `<option>` لإظهار مربع اختيار. أعطِ كل `<option>` قيمة `value` تمثّل البيانات التي ستُرسل مع النموذج.

[اقرأ المزيد عن عرض `<select>` مع قائمة من الـ components `<option>`.](/reference/react-dom/components/select)

<Sandpack>

```js
export default function FruitPicker() {
  return (
    <label>
      Pick a fruit:
      <select name="selectedFruit">
        <option value="apple">Apple</option>
        <option value="banana">Banana</option>
        <option value="orange">Orange</option>
      </select>
    </label>
  );
}
```

```css
select { margin: 5px; }
```

</Sandpack>

