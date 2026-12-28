---
title: تحذير الخاصية غير المعروفة
---

سيظهر تحذير unknown-prop إذا حاولت تصيير عنصر DOM بخاصية (prop) لا يتعرّف عليها React كسمة (attribute) أو خاصية (property) صالحة في DOM. ينبغي أن تتأكد من عدم وجود خصائص زائدة على عناصر DOM لديك.

هناك عدة أسباب محتملة لظهور هذا التحذير:

1. هل تستخدم `{...props}` أو `cloneElement(element, props)`؟ عند نسخ الخصائص إلى مكوّن ابن، ينبغي أن تتأكد من أنك لا تمرّر عن غير قصد خصائص مخصصة للمكوّن الأب وحده. اطّلع على الحلول الشائعة لهذه المشكلة أدناه.

2. أنت تستخدم سمة DOM غير قياسية على عقدة DOM أصلية، ربما لتمثيل بيانات مخصصة. إذا كنت تحاول إرفاق بيانات مخصصة بعنصر DOM قياسي، ففكّر في استخدام سمة بيانات مخصصة (custom data attribute) كما هو موضّح [على MDN](https://developer.mozilla.org/en-US/docs/Web/Guide/HTML/Using_data_attributes).

3. لا يتعرّف React بعد على السمة التي حددتها. سيُصلَح ذلك على الأرجح في إصدار مستقبلي من React. وسيسمح لك React بتمريرها دون تحذير إذا كتبت اسم السمة بأحرف صغيرة.

4. أنت تستخدم مكوّن React لا يبدأ اسمه بحرف كبير، مثل `<myButton />`. يفسّره React على أنه وسم DOM لأن تحويل JSX في React يعتمد على التفريق بين الحرف الكبير والحرف الصغير للتمييز بين المكوّنات التي يعرّفها المستخدم ووسوم DOM. استخدم صيغة PascalCase لمكوّنات React الخاصة بك. على سبيل المثال، اكتب `<MyButton />` بدلًا من `<myButton />`.

---

إذا ظهر لك هذا التحذير لأنك تمرّر الخصائص بالشكل `{...props}`، فعلى المكوّن الأب أن "يستهلك" كل خاصية مخصصة له وليست مخصصة للمكوّن الابن. مثال:

**سيّئ:** تُمرَّر الخاصية `layout` غير المتوقعة إلى الوسم `div`.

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

**جيّد:** يمكن استخدام صياغة النشر (spread syntax) لاستخراج متغيرات من الخصائص، ووضع الخصائص المتبقية في متغير.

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

**جيّد:** يمكنك أيضًا إسناد الخصائص إلى كائن جديد وحذف المفاتيح التي تستخدمها من الكائن الجديد. احرص على عدم حذف الخصائص من الكائن الأصلي `this.props`، لأنه ينبغي اعتبار هذا الكائن غير قابل للتغيير.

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
