---
title: أدوات مطوري React
---

<Intro>

استخدم أدوات مطوري React (React Developer Tools) لفحص [الـ components](/learn/your-first-component) في React، وتعديل [الـ props](/learn/passing-props-to-a-component) و[الحالة (state)](/learn/state-a-components-memory)، وتحديد مشكلات الأداء.

</Intro>

<YouWillLearn>

* كيفية تثبيت أدوات مطوري React

</YouWillLearn>

## إضافة المتصفح {/*browser-extension*/}

أسهل طريقة لتصحيح أخطاء المواقع المبنية باستخدام React هي تثبيت إضافة أدوات مطوري React للمتصفح. وهي متوفرة لعدة متصفحات شائعة:

* [التثبيت على **Chrome**](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi?hl=en)
* [التثبيت على **Firefox**](https://addons.mozilla.org/en-US/firefox/addon/react-devtools/)
* [التثبيت على **Edge**](https://microsoftedge.microsoft.com/addons/detail/react-developer-tools/gpphkfbcpidddadnkolkpfckpihlkkil)

الآن، إذا زرت موقعًا **مبنيًا باستخدام React،** فسترى لوحتي _Components_ و*Profiler*.

![إضافة أدوات مطوري React](/images/docs/react-devtools-extension.png)

### Safari والمتصفحات الأخرى {/*safari-and-other-browsers*/}
للمتصفحات الأخرى (مثل Safari)، ثبّت الـ package المسمى [`react-devtools`](https://www.npmjs.com/package/react-devtools) من npm:
```bash
# Yarn
yarn global add react-devtools

# Npm
npm install -g react-devtools
```

ثم افتح أدوات المطور من الطرفية (terminal):
```bash
react-devtools
```

ثم اربط موقعك بإضافة وسم `<script>` التالي إلى بداية `<head>` في موقعك:
```html {3}
<html>
  <head>
    <script src="http://localhost:8097"></script>
```

أعد الآن تحميل موقعك في المتصفح لعرضه في أدوات المطور.

![أدوات مطوري React المستقلة](/images/docs/react-devtools-standalone.png)

## الأجهزة المحمولة (React Native) {/*mobile-react-native*/}

لفحص التطبيقات المبنية باستخدام [React Native](https://reactnative.dev/)، يمكنك استخدام [React Native DevTools](https://reactnative.dev/docs/react-native-devtools)، وهي أداة تصحيح الأخطاء المدمجة التي تتكامل بعمق مع أدوات مطوري React. تعمل جميع الميزات بالطريقة نفسها التي تعمل بها في إضافة المتصفح، بما في ذلك تمييز العناصر الأصلية (native elements) وتحديدها.

[تعرّف على المزيد حول تصحيح الأخطاء في React Native.](https://reactnative.dev/docs/debugging)

> لإصدارات React Native الأقدم من 0.76، يُرجى استخدام النسخة المستقلة من React DevTools باتباع دليل [Safari والمتصفحات الأخرى](#safari-and-other-browsers) أعلاه.
