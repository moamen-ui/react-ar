---
title: تحذيرات إهمال react-test-renderer
---

## تحذير ReactTestRenderer.create() {/*reacttestrenderercreate-warning*/}

الـ package react-test-renderer مهمل (deprecated). سيظهر تحذير كلما استدعيت ReactTestRenderer.create() أو ReactShallowRender.render(). سيظل الـ package react-test-renderer متاحًا على NPM، لكنه لن يُصان وقد يتعطل مع ميزات React الجديدة أو مع التغييرات في الأجزاء الداخلية لـ React.

يوصي فريق React بأن تنتقل في اختباراتك إلى [@testing-library/react](https://testing-library.com/docs/react-testing-library/intro/) أو [@testing-library/react-native](https://callstack.github.io/react-native-testing-library/docs/start/intro) للحصول على تجربة اختبار حديثة وجيدة الدعم.


## تحذير new ShallowRenderer() {/*new-shallowrenderer-warning*/}

لم يعد الـ package react-test-renderer يصدّر الـ shallow renderer في `react-test-renderer/shallow`. لم يكن ذلك سوى إعادة تغليف لـ package منفصل كان قد استُخرج سابقًا: `react-shallow-renderer`. لذلك يمكنك الاستمرار في استخدام الـ shallow renderer بالطريقة نفسها بتثبيته مباشرةً. انظر [Github](https://github.com/enzymejs/react-shallow-renderer) / [NPM](https://www.npmjs.com/package/react-shallow-renderer).
