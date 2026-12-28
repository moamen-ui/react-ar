---
title: تحذيرات إهمال react-test-renderer
---

## تحذير ReactTestRenderer.create() {/*reacttestrenderercreate-warning*/}

حزمة react-test-renderer مهملة. سيظهر تحذير كلما استدعيت ReactTestRenderer.create() أو ReactShallowRender.render(). ستظل حزمة react-test-renderer متاحة على NPM، لكنها لن تُصان وقد تتعطل مع ميزات React الجديدة أو مع التغييرات في الأجزاء الداخلية لـ React.

يوصي فريق React بترحيل اختباراتك إلى [@testing-library/react](https://testing-library.com/docs/react-testing-library/intro/) أو [@testing-library/react-native](https://callstack.github.io/react-native-testing-library/docs/start/intro) للحصول على تجربة اختبار حديثة وجيدة الدعم.


## تحذير new ShallowRenderer() {/*new-shallowrenderer-warning*/}

لم تعد حزمة react-test-renderer تصدّر المصيِّر السطحي (shallow renderer) في `react-test-renderer/shallow`. لم يكن ذلك سوى إعادة تغليف لحزمة منفصلة كانت قد استُخرجت سابقًا: `react-shallow-renderer`. لذلك يمكنك الاستمرار في استخدام المصيِّر السطحي بالطريقة نفسها بتثبيته مباشرةً. انظر [Github](https://github.com/enzymejs/react-shallow-renderer) / [NPM](https://www.npmjs.com/package/react-shallow-renderer).
