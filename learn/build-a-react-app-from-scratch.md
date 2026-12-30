---
title: بناء تطبيق React من الصفر
---

<Intro>

إذا كان لتطبيقك قيود لا تلبّيها أُطر العمل (framework) الحالية جيدًا، أو كنت تفضّل بناء إطار العمل الخاص بك، أو أردت فقط تعلّم أساسيات تطبيق React، فيمكنك بناء تطبيق React من الصفر.

</Intro>

<DeepDive>

#### فكّر في استخدام إطار عمل {/*consider-using-a-framework*/}

البدء من الصفر طريقة سهلة للبدء في استخدام React، لكن هناك مقايضة كبرى ينبغي الانتباه إليها: فسلوك هذا الطريق يعني غالبًا أنك تبني إطار عمل (framework) مرتجَلًا خاصًا بك. ومع تطوّر متطلباتك، قد تحتاج إلى حل مشكلات أقرب إلى مشكلات أُطر العمل، وهي مشكلات تقدّم لها أُطر العمل التي نوصي بها حلولًا ناضجة ومدعومة بالفعل.

فمثلًا، إذا احتاج تطبيقك مستقبلًا إلى دعم الـ server rendering (SSR) أو توليد المواقع الثابتة (SSG) أو الـ Server Components في React (RSC)، فسيتعين عليك تنفيذ ذلك بنفسك. وبالمثل، فإن ميزات React المستقبلية التي تتطلب تكاملًا على مستوى إطار العمل سيتعين عليك تنفيذها بنفسك إذا أردت استخدامها.

كما تساعدك أُطر العمل التي نوصي بها على بناء تطبيقات أفضل أداءً. فمثلًا، يؤدي تقليل الـ network waterfalls أو إلغاؤها إلى تجربة مستخدم أفضل. وقد لا يكون هذا أولوية عالية عند بناء مشروع تجريبي، لكن إذا اكتسب تطبيقك مستخدمين فقد ترغب في تحسين أدائه.

كما أن هذا الطريق يجعل الحصول على الدعم أصعب، لأن طريقة تطويرك للـ routing وجلب البيانات وغيرها من الميزات ستكون خاصة بحالتك. ولا ينبغي أن تختار هذا الخيار إلا إذا كنت مرتاحًا لمعالجة هذه المشكلات بنفسك، أو كنت واثقًا من أنك لن تحتاج إلى هذه الميزات أبدًا.

للاطلاع على قائمة أُطر العمل الموصى بها، راجع [إنشاء تطبيق React](/learn/creating-a-react-app).

</DeepDive>


## الخطوة 1: ثبّت أداة بناء {/*step-1-install-a-build-tool*/}

الخطوة الأولى هي تثبيت أداة بناء مثل `vite` أو `parcel` أو `rsbuild`. توفّر أدوات البناء هذه ميزات لتحزيم الشيفرة المصدرية وتشغيلها، وتوفّر خادم (server) تطوير للتطوير المحلي وأمر بناء لنشر تطبيقك على خادم الإنتاج.

### Vite {/*vite*/}

[Vite](https://vite.dev/) أداة بناء تهدف إلى توفير تجربة تطوير أسرع وأخف لمشاريع الويب الحديثة.

<TerminalBlock>
npm create vite@latest my-app -- --template react-ts
</TerminalBlock>

تتبنّى Vite خيارات محددة مسبقًا، وتأتي بإعدادات افتراضية معقولة وجاهزة للاستخدام. ولدى Vite منظومة غنية من الـ plugins لدعم التحديث السريع (fast refresh) وJSX وBabel/SWC وغيرها من الميزات الشائعة. راجع [الـ plugin الخاص بـ React](https://vite.dev/plugins/#vitejs-plugin-react) أو [الـ plugin الخاص بـ React SWC](https://vite.dev/plugins/#vitejs-plugin-react-swc) و[مشروع مثال React SSR](https://vite.dev/guide/ssr.html#example-projects) من Vite للبدء.

تُستخدم Vite بالفعل أداة بناء في أحد [أُطر العمل (framework) التي نوصي بها](/learn/creating-a-react-app): [React Router](https://reactrouter.com/start/framework/installation).

### Parcel {/*parcel*/}

تجمع [Parcel](https://parceljs.org/) بين تجربة تطوير رائعة جاهزة للاستخدام وبنية قابلة للتوسع تنقل مشروعك من مرحلة البداية إلى تطبيقات إنتاج ضخمة.

<TerminalBlock>
npm install --save-dev parcel
</TerminalBlock>

تدعم Parcel التحديث السريع وJSX وTypeScript وFlow والتنسيق (styling) دون إعداد إضافي. راجع [وصفة React في Parcel](https://parceljs.org/recipes/react/#getting-started) للبدء.

### Rsbuild {/*rsbuild*/}

[Rsbuild](https://rsbuild.dev/) أداة بناء مبنية على Rspack توفّر تجربة تطوير سلسة لتطبيقات React. وتأتي بإعدادات افتراضية مضبوطة بعناية وتحسينات أداء جاهزة للاستخدام.

<TerminalBlock>
npx create-rsbuild --template react
</TerminalBlock>

تتضمن Rsbuild دعمًا مدمجًا لميزات React مثل التحديث السريع وJSX وTypeScript والتنسيق. راجع [دليل React في Rsbuild](https://rsbuild.dev/guide/framework/react) للبدء.

<Note>

#### Metro لـ React Native {/*react-native*/}

إذا كنت تبدأ من الصفر مع React Native، فستحتاج إلى استخدام [Metro](https://metrobundler.dev/)، الـ JavaScript bundler الخاص بـ React Native. تدعم Metro الـ bundling لمنصات مثل iOS وAndroid، لكنها تفتقر إلى ميزات كثيرة مقارنةً بالأدوات المذكورة هنا. نوصي بالبدء بـ Vite أو Parcel أو Rsbuild ما لم يتطلب مشروعك دعم React Native.

</Note>

## الخطوة 2: ابنِ أنماط التطبيقات الشائعة {/*step-2-build-common-application-patterns*/}

تبدأ أدوات البناء المذكورة أعلاه بتطبيق من صفحة واحدة (SPA) يعمل على العميل (client) فقط، لكنها لا تتضمن حلولًا إضافية للوظائف الشائعة مثل الـ routing وجلب البيانات والتنسيق.

تضم منظومة React أدوات كثيرة لهذه المشكلات. وقد ذكرنا بعض الأدوات الواسعة الاستخدام لتكون نقطة بداية، لكن لا بأس باختيار أدوات أخرى إن كانت تناسبك أكثر.

### الـ routing {/*routing*/}

يحدّد الـ routing المحتوى أو الصفحات التي تُعرض عندما يزور المستخدم عنوان URL معينًا. تحتاج إلى إعداد router لربط عناوين URL بأجزاء مختلفة من تطبيقك. وستحتاج أيضًا إلى التعامل مع المسارات المتداخلة (nested) ومعاملات (parameter) المسار ومعاملات الاستعلام (query). ويمكن إعداد الـ routers داخل شيفرتك، أو تعريفها بناءً على بنية مجلدات الـ components وملفاتها.

الـ routers جزء أساسي من التطبيقات الحديثة، وعادةً ما تتكامل مع جلب البيانات (بما في ذلك عمل prefetch لبيانات صفحة كاملة لتحميل أسرع)، والـ code splitting (لتقليل أحجام الـ bundles على العميل (client))، وأساليب الـ rendering للصفحات (لتحديد كيفية توليد كل صفحة).

نقترح استخدام:

- [React Router](https://reactrouter.com/start/data/custom)
- [Tanstack Router](https://tanstack.com/router/latest)


### جلب البيانات {/*data-fetching*/}

جلب البيانات من خادم (server) أو مصدر بيانات آخر جزء أساسي من معظم التطبيقات. والقيام بذلك على الوجه الصحيح يتطلب التعامل مع حالات (state) التحميل وحالات الخطأ وعمل cache للبيانات المجلوبة، وقد يكون هذا معقدًا.

تتولى مكتبات جلب البيانات المصمَّمة لهذا الغرض العمل الشاق المتمثل في جلب البيانات وعمل cache لها نيابةً عنك، لتركّز على البيانات التي يحتاج إليها تطبيقك وكيفية عرضها. وتُستخدم هذه المكتبات عادةً مباشرةً في الـ components، لكن يمكن أيضًا دمجها في الـ loaders الخاصة بالـ routing لعمل prefetch أسرع وأداء أفضل، وكذلك في الـ server rendering.

لاحظ أن جلب البيانات مباشرةً في الـ components قد يؤدي إلى بطء التحميل بسبب الـ network waterfalls، لذا نوصي بعمل prefetch للبيانات في الـ loaders الخاصة بالـ router أو على الخادم قدر الإمكان! وهذا يتيح جلب بيانات الصفحة دفعة واحدة أثناء عرض الصفحة.

إذا كنت تجلب البيانات من معظم الـ backends أو من الـ APIs بنمط REST، فنقترح استخدام:

- [TanStack Query](https://tanstack.com/query/)
- [SWR](https://swr.vercel.app/)
- [RTK Query](https://redux-toolkit.js.org/rtk-query/overview)

وإذا كنت تجلب البيانات من الـ API الخاص بـ GraphQL، فنقترح استخدام:

- [Apollo](https://www.apollographql.com/docs/react)
- [Relay](https://relay.dev/)


### الـ code splitting {/*code-splitting*/}

الـ code splitting هو عملية تجزئة تطبيقك إلى bundles أصغر يمكن تحميلها عند الطلب. يزداد حجم شيفرة التطبيق مع كل ميزة جديدة وكل dependency إضافي. وقد يصبح تحميل التطبيقات بطيئًا لأن شيفرة التطبيق بأكمله يجب إرسالها قبل أن يمكن استخدامه. يمكن أن يساعد عمل cache وتقليل الميزات/الـ dependencies ونقل بعض الشيفرة لتعمل على الخادم (server) في تخفيف بطء التحميل، لكنها حلول ناقصة قد تضحّي بالوظائف إذا أُفرط في استخدامها.

وبالمثل، إذا اعتمدت على التطبيقات التي تستخدم إطار العمل (framework) الخاص بك لعمل code splitting، فقد تواجه حالات يصبح فيها التحميل أبطأ مما لو لم يكن هناك أي code splitting. فمثلًا، [الـ lazy loading](/reference/react/lazy) لمخطط بياني يؤخّر إرسال الشيفرة اللازمة لعمل render للمخطط، إذ تُفصل شيفرة المخطط عن بقية التطبيق. [تدعم Parcel الـ code splitting مع React.lazy](https://parceljs.org/recipes/react/#code-splitting). لكن إذا حمّل المخطط بياناته *بعد* الـ render الأول، فأنت تنتظر الآن مرتين. وهذا waterfall: فبدلًا من جلب بيانات المخطط وإرسال الشيفرة اللازمة لعمل render له في وقت واحد، عليك انتظار اكتمال كل خطوة بعد الأخرى.

يمكن لعمل code splitting حسب المسار، عند دمجه مع الـ bundling وجلب البيانات، أن يقلل زمن التحميل الأولي لتطبيقك والزمن اللازم لعرض أكبر محتوى مرئي في التطبيق ([Largest Contentful Paint](https://web.dev/articles/lcp)).

للاطلاع على تعليمات الـ code splitting، راجع توثيق أداة البناء لديك:
- [تحسينات البناء في Vite](https://vite.dev/guide/features.html#build-optimizations)
- [الـ code splitting في Parcel](https://parceljs.org/features/code-splitting/)
- [الـ code splitting في Rsbuild](https://rsbuild.dev/guide/optimization/code-splitting)

### تحسين أداء التطبيق {/*improving-application-performance*/}

بما أن أداة البناء التي تختارها تدعم التطبيقات ذات الصفحة الواحدة (SPA) فقط، فستحتاج إلى تنفيذ [أنماط الـ rendering](https://www.patterns.dev/vanilla/rendering-patterns) أخرى مثل الـ server rendering (SSR) وتوليد المواقع الثابتة (SSG) و/أو الـ Server Components (RSC). وحتى لو لم تكن بحاجة إلى هذه الميزات في البداية، فقد تكون هناك مستقبلًا مسارات تستفيد من SSR أو SSG أو RSC.

* **التطبيقات ذات الصفحة الواحدة** تحمّل صفحة HTML واحدة وتحدّث الصفحة ديناميكيًا أثناء تفاعل المستخدم مع التطبيق. من الأسهل البدء بتطبيقات SPA، لكن قد تكون أزمنة التحميل الأولي فيها أبطأ. وتطبيقات SPA هي البنية الافتراضية لمعظم أدوات البناء.

* **الـ streaming server rendering (SSR)** يعمل render للصفحة على الخادم (server) ويرسل الصفحة بعد اكتمال الـ render إلى العميل (client). يمكن أن يحسّن SSR الأداء، لكن إعداده وصيانته قد يكونان أكثر تعقيدًا من تطبيق الصفحة الواحدة. ومع إضافة الـ streaming، قد يصبح إعداد SSR وصيانته معقدين جدًا. راجع [دليل SSR في Vite]( https://vite.dev/guide/ssr).

* **توليد المواقع الثابتة** يولّد ملفات HTML ثابتة لتطبيقك وقت البناء (build time). يمكن أن يحسّن SSG الأداء، لكن إعداده وصيانته قد يكونان أكثر تعقيدًا من الـ server rendering. راجع [دليل SSG في Vite](https://vite.dev/guide/ssr.html#pre-rendering-ssg).

* **الـ Server Components في React (RSC)** تتيح لك المزج بين الـ components الخاصة بوقت البناء والـ components الخاصة بالخادم فقط والـ components التفاعلية في شجرة (tree) React واحدة. يمكن أن تحسّن RSC الأداء، لكنها تتطلب حاليًا خبرة عميقة لإعدادها وصيانتها. راجع [أمثلة RSC في Parcel](https://github.com/parcel-bundler/rsc-examples).

يجب أن تتكامل استراتيجيات الـ rendering لديك مع الـ router، حتى تتمكن التطبيقات المبنية بإطار العمل (framework) الخاص بك من اختيار استراتيجية الـ rendering على مستوى كل مسار. وهذا سيتيح استراتيجيات rendering مختلفة دون الحاجة إلى إعادة كتابة تطبيقك بالكامل. فمثلًا، قد تستفيد صفحة الهبوط (landing page) في تطبيقك من التوليد الثابت، بينما قد تحقق صفحة تحتوي على موجز محتوى أفضل أداء مع الـ server rendering.

يمكن لاستخدام استراتيجية الـ rendering المناسبة للمسارات المناسبة أن يقلل الزمن اللازم لتحميل أول بايت من المحتوى ([Time to First Byte](https://web.dev/articles/ttfb)) وعرض أول جزء من المحتوى ([First Contentful Paint](https://web.dev/articles/fcp)) وعرض أكبر محتوى مرئي في التطبيق ([Largest Contentful Paint](https://web.dev/articles/lcp)).

### وغير ذلك... {/*and-more*/}

هذه مجرد أمثلة قليلة على الميزات التي سيحتاج التطبيق الجديد إلى مراعاتها عند البناء من الصفر. وكثير من القيود التي ستواجهها قد يصعب حلّها لأن كل مشكلة مترابطة مع غيرها، وقد تتطلب خبرة عميقة في مجالات قد لا تكون مألوفة لك.

وإذا كنت لا تريد حل هذه المشكلات بنفسك، فيمكنك [البدء بإطار عمل (framework)](/learn/creating-a-react-app) يوفّر هذه الميزات جاهزة.
