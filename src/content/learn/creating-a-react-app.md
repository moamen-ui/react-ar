---
title: إنشاء تطبيق React
---

<Intro>

إذا كنت تريد بناء تطبيق أو موقع جديد باستخدام React، فنوصيك بالبدء بإطار عمل (framework).

</Intro>

إذا كانت لتطبيقك قيود لا تلبّيها أطر العمل الحالية، أو كنت تفضّل بناء إطار العمل الخاص بك، أو أردت فقط تعلّم أساسيات تطبيق React، فيمكنك [بناء تطبيق React من الصفر](/learn/build-a-react-app-from-scratch).

## أطر العمل الكاملة {/*full-stack-frameworks*/}

تدعم أطر العمل (framework) الموصى بها هذه كل الميزات التي تحتاج إليها لنشر تطبيقك وتوسيعه في بيئة الإنتاج. وقد دمجت أحدث ميزات React واستفادت من بنية React.

<Note>

#### أطر العمل الكاملة لا تتطلب خادمًا. {/*react-frameworks-do-not-require-a-server*/}

تدعم جميع أطر العمل (framework) في هذه الصفحة الـ client rendering ([CSR](https://developer.mozilla.org/en-US/docs/Glossary/CSR))، والتطبيقات ذات الصفحة الواحدة ([SPA](https://developer.mozilla.org/en-US/docs/Glossary/SPA))، وتوليد المواقع الثابتة ([SSG](https://developer.mozilla.org/en-US/docs/Glossary/SSG)). يمكن نشر هذه التطبيقات على [CDN](https://developer.mozilla.org/en-US/docs/Glossary/CDN) أو على خدمة استضافة ثابتة دون خادم (server). كما تتيح لك أطر العمل هذه إضافة الـ server rendering لكل مسار على حدة، عندما يناسب ذلك حالة استخدامك.

وهذا يتيح لك البدء بتطبيق يعمل على العميل (client) فقط، وإذا تغيرت احتياجاتك لاحقًا، فيمكنك اختيار استخدام ميزات الخادم في مسارات محددة دون إعادة كتابة تطبيقك. راجع وثائق إطار العمل الذي تستخدمه لضبط استراتيجية الـ render.

</Note>

### Next.js (App Router) {/*nextjs-app-router*/}

**[App Router في Next.js](https://nextjs.org/docs) هو إطار عمل (framework) لـ React يستفيد استفادة كاملة من بنية React لتمكين تطبيقات React الكاملة (full-stack).**

<TerminalBlock>
npx create-next-app@latest
</TerminalBlock>

تتولى [Vercel](https://vercel.com/) صيانة Next.js. يمكنك [نشر تطبيق Next.js](https://nextjs.org/docs/app/building-your-application/deploying) على أي جهة استضافة تدعم Node.js أو حاويات Docker، أو على خادمك (server) الخاص. يدعم Next.js أيضًا [التصدير الثابت](https://nextjs.org/docs/app/building-your-application/deploying/static-exports) الذي لا يتطلب خادمًا.

### React Router (v7) {/*react-router-v7*/}

**[React Router](https://reactrouter.com/start/framework/installation) هي مكتبة الـ routing الأكثر شعبية في React، ويمكن دمجها مع Vite لإنشاء إطار عمل (framework) React كامل**. وهي تركّز على الـ Web APIs القياسية، ولديها عدة [قوالب جاهزة للنشر](https://github.com/remix-run/react-router-templates) لمختلف بيئات تشغيل JavaScript ومنصاتها.

لإنشاء مشروع جديد بإطار عمل React Router، شغّل:

<TerminalBlock>
npx create-react-router@latest
</TerminalBlock>

تتولى [Shopify](https://www.shopify.com) صيانة React Router.

### Expo (للتطبيقات الأصلية) {/*expo*/}

**[Expo](https://expo.dev/) هو إطار عمل (framework) لـ React يتيح لك إنشاء تطبيقات شاملة تعمل على Android وiOS والويب بواجهات مستخدم أصلية فعلًا.** ويوفر حزمة تطوير (SDK) لـ [React Native](https://reactnative.dev/) تجعل الأجزاء الأصلية أسهل في الاستخدام. لإنشاء مشروع Expo جديد، شغّل:

<TerminalBlock>
npx create-expo-app@latest
</TerminalBlock>

إذا كنت جديدًا على Expo، فاطّلع على [دليل Expo التعليمي](https://docs.expo.dev/tutorial/introduction/).

تتولى [Expo (الشركة)](https://expo.dev/about) صيانة Expo. بناء التطبيقات باستخدام Expo مجاني، ويمكنك تقديمها إلى متجري Google وApple دون قيود. كما يوفر Expo خدمات سحابية مدفوعة اختيارية.


## أطر عمل أخرى {/*other-frameworks*/}

هناك أطر عمل (framework) ناشئة أخرى تعمل على تحقيق رؤيتنا لـ React الكامل (full-stack):

- [TanStack Start (Beta)](https://tanstack.com/start/): TanStack Start هو إطار عمل React كامل مبني على TanStack Router. يوفر الـ server rendering الكامل للمستند (SSR)، والـ streaming، والـ Server Functions، والـ bundling، وغير ذلك باستخدام أدوات مثل Nitro وVite.
- [RedwoodSDK](https://rwsdk.com/): Redwood هو إطار عمل React كامل يأتي بـ packages وإعدادات كثيرة مثبّتة مسبقًا تسهّل بناء تطبيقات الويب الكاملة.

<DeepDive>

#### ما الميزات التي تشكّل رؤية فريق React للبنية الكاملة؟ {/*which-features-make-up-the-react-teams-full-stack-architecture-vision*/}

تطبّق الـ bundler في App Router من Next.js [مواصفات React Server Components](https://github.com/reactjs/rfcs/blob/main/text/0188-server-components.md) الرسمية تطبيقًا كاملًا. وهذا يتيح لك المزج بين الـ components التي تُنفَّذ وقت البناء (build time) والـ components للخادم (server) فقط والـ components التفاعلية في شجرة (tree) React واحدة.

على سبيل المثال، يمكنك كتابة component في React للخادم فقط على هيئة دالة (function) `async` تقرأ من قاعدة بيانات أو من ملف. ثم يمكنك تمرير البيانات منه إلى الـ components التفاعلية:

```js
// This component runs *only* on the server (or during the build).
async function Talks({ confId }) {
  // 1. You're on the server, so you can talk to your data layer. API endpoint not required.
  const talks = await db.Talks.findAll({ confId });

  // 2. Add any amount of rendering logic. It won't make your JavaScript bundle larger.
  const videos = talks.map(talk => talk.video);

  // 3. Pass the data down to the components that will run in the browser.
  return <SearchableVideoList videos={videos} />;
}
```

يدمج App Router في Next.js أيضًا [جلب البيانات مع Suspense](/blog/2022/03/29/react-v18#suspense-in-data-frameworks). وهذا يتيح لك تحديد حالة (state) تحميل، مثل عنصر نائب هيكلي (skeleton)، لأجزاء مختلفة من واجهة المستخدم مباشرةً في شجرة React:

```js
<Suspense fallback={<TalksLoading />}>
  <Talks confId={conf.id} />
</Suspense>
```

الـ Server Components وSuspense من ميزات React وليست من ميزات Next.js. لكن اعتمادهما على مستوى إطار العمل (framework) يتطلب التزامًا وجهدًا غير بسيط في التنفيذ. وفي الوقت الحالي، يُعد App Router في Next.js التنفيذ الأكمل لها. ويعمل فريق React مع مطوّري الـ bundlers لجعل تنفيذ هذه الميزات أسهل في الجيل القادم من أطر العمل.

</DeepDive>

## ابدأ من الصفر {/*start-from-scratch*/}

إذا كانت لتطبيقك قيود لا تلبّيها أطر العمل (framework) الحالية، أو كنت تفضّل بناء إطار العمل الخاص بك، أو أردت فقط تعلّم أساسيات تطبيق React، فهناك خيارات أخرى متاحة لبدء مشروع React من الصفر.

يمنحك البدء من الصفر مرونة أكبر، لكنه يتطلب منك اختيار الأدوات المستخدمة للـ routing وجلب البيانات وأنماط الاستخدام الشائعة الأخرى. وهو يشبه كثيرًا بناء إطار عمل خاص بك بدلًا من استخدام إطار عمل موجود. أما [أطر العمل التي نوصي بها](#full-stack-frameworks) فلديها حلول مدمجة لهذه المشكلات.

إذا كنت تريد بناء حلولك الخاصة، فراجع دليلنا حول [بناء تطبيق React من الصفر](/learn/build-a-react-app-from-scratch) للاطلاع على تعليمات إعداد مشروع React جديد بدءًا من أداة بناء مثل [Vite](https://vite.dev/) أو [Parcel](https://parceljs.org/) أو [RSbuild](https://rsbuild.dev/).

-----

_إذا كنت مؤلف إطار عمل وتودّ إدراجه في هذه الصفحة، [فيرجى إخبارنا](https://github.com/reactjs/react.dev/issues/new?assignees=&labels=type%3A+framework&projects=&template=3-framework.yml&title=%5BFramework%5D%3A+)._
