---
title: تحذير الـ prop غير المعروف
---

سيظهر تحذير unknown-prop إذا حاولت عمل render لعنصر DOM (element) بـ prop لا يتعرّف عليه React كسمة (attribute) أو خاصية (property) صالحة في الـ DOM. ينبغي أن تتأكد من عدم وجود props زائدة على عناصر DOM لديك.

هناك عدة أسباب محتملة لظهور هذا التحذير:

1. هل تستخدم `{...props}` أو `cloneElement(element, props)`؟ عند نسخ الـ props إلى الـ component الابن (child)، ينبغي أن تتأكد من أنك لا تمرّر عن غير قصد props مخصصة للـ component الأب (parent) وحده. اطّلع على الحلول الشائعة لهذه المشكلة أدناه.

2. أنت تستخدم سمة DOM غير قياسية على عقدة DOM (DOM node) أصلية، ربما لتمثيل بيانات مخصصة. إذا كنت تحاول إرفاق بيانات مخصصة بعنصر DOM قياسي، ففكّر في استخدام سمة بيانات مخصصة (custom data attribute) كما هو موضّح [على MDN](https://developer.mozilla.org/en-US/docs/Web/Guide/HTML/Using_data_attributes).

3. لا يتعرّف React بعد على السمة التي حددتها. سيُصلَح ذلك على الأرجح في إصدار مستقبلي من React. وسيسمح لك React بتمريرها دون تحذير إذا كتبت اسم السمة بأحرف صغيرة.

4. أنت تستخدم React component لا يبدأ اسمه بحرف كبير، مثل `<myButton />`. يفسّره React على أنه وسم DOM لأن تحويل JSX في React يعتمد على التفريق بين الحرف الكبير والحرف الصغير للتمييز بين الـ components التي يعرّفها المستخدم ووسوم DOM. استخدم صيغة PascalCase للـ React components التي تكتبها. على سبيل المثال، اكتب `<MyButton />` بدلًا من `<myButton />`.

---

إذا ظهر لك هذا التحذير لأنك تمرّر الـ props بالشكل `{...props}`، فعلى الـ component الأب أن "يستهلك" كل prop مخصص له وغير مخصص للـ component الابن. مثال:

**سيّئ:** يُمرَّر الـ prop غير المتوقع `layout` إلى الوسم `div`.

```js
function MyDiv(props) {
  if (props.layout === 'horizontal') {
    // BAD! Because you know for sure "layout" is not a prop that <div> understands.
    return <div {...props} style={getHorizontalStyle()} />
  } else {
    // BAD! Because you know for sure "layout" is not a prop that <div> understands.
    return <div {...props} style={getVerticalStyle()} />
  }
}
```

**جيّد:** يمكن استخدام صياغة النشر (spread syntax) لاستخراج متغيرات (variable) من الـ props، ووضع الـ props المتبقية في متغير.

```js
function MyDiv(props) {
  const { layout, ...rest } = props
  if (layout === 'horizontal') {
    return <div {...rest} style={getHorizontalStyle()} />
  } else {
    return <div {...rest} style={getVerticalStyle()} />
  }
}
```

**جيّد:** يمكنك أيضًا إسناد الـ props إلى كائن (object) جديد وحذف المفاتيح التي تستخدمها من الكائن الجديد. احرص على عدم حذف الـ props من الكائن الأصلي `this.props`، لأنه ينبغي معاملة هذا الكائن على أنه immutable.

```js
function MyDiv(props) {
  const divProps = Object.assign({}, props);
  delete divProps.layout;

  if (props.layout === 'horizontal') {
    return <div {...divProps} style={getHorizontalStyle()} />
  } else {
    return <div {...divProps} style={getVerticalStyle()} />
  }
}
```
