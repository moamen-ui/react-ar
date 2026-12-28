---
title: مسارات أداء React
---

<Intro>

مسارات أداء React (React Performance tracks) هي مدخلات مخصصة تظهر على المخطط الزمني في لوحة Performance داخل أدوات المطوّر في متصفحك.

</Intro>

صُممت هذه المسارات لتمنح المطورين رؤية شاملة لأداء تطبيق React الخاص بهم، إذ تعرض الأحداث والمقاييس الخاصة بـ React بصريًا إلى جانب مصادر بيانات مهمة أخرى مثل طلبات الشبكة وتنفيذ JavaScript ونشاط حلقة الأحداث، وكلها متزامنة على مخطط زمني واحد في لوحة Performance، للحصول على فهم كامل لسلوك التطبيق.

<div style={{display: 'flex', justifyContent: 'center', marginBottom: '1rem'}}>
  <img className="w-full light-image" src="/images/docs/performance-tracks/overview.png" alt="مسارات أداء React" />
  <img className="w-full dark-image" src="/images/docs/performance-tracks/overview.dark.png" alt="مسارات أداء React" />
</div>

<InlineToc />

---

## الاستخدام {/*usage*/}

تتوفر مسارات أداء React فقط في نسختي التطوير والتحليل (profiling) من React:

- **التطوير**: مفعّلة افتراضيًا.
- **التحليل (Profiling)**: لا تُفعَّل افتراضيًا سوى مسارات Scheduler. ولا يعرض مسار Components إلا المكوّنات الموجودة في الأشجار الفرعية المغلَّفة بـ [`<Profiler>`](/reference/react/Profiler). وإذا فعّلت [إضافة أدوات مطوّر React](/learn/react-developer-tools)، فستُضمَّن جميع المكوّنات في مسار Components حتى لو لم تكن مغلَّفة بـ `<Profiler>`. ولا تتوفر مسارات الخادم في نسخ التحليل.

إذا كانت مفعّلة، فيجب أن تظهر المسارات تلقائيًا في التتبّعات التي تسجّلها بلوحة Performance في المتصفحات التي توفر [واجهات الامتداد (extensibility APIs)](https://developer.chrome.com/docs/devtools/performance/extension).

<Pitfall>

تضيف أدوات القياس التي تشغّل مسارات أداء React بعض العبء الإضافي، ولذلك تكون معطّلة افتراضيًا في نسخ الإنتاج.
ولا تتوفر مسارات مكوّنات الخادم وطلبات الخادم إلا في نسخ التطوير.

</Pitfall>

### استخدام نسخ التحليل {/*using-profiling-builds*/}

إضافةً إلى نسختي الإنتاج والتطوير، يتضمن React نسخة خاصة للتحليل (profiling build).
لاستخدام نسخ التحليل، عليك استخدام `react-dom/profiling` بدلًا من `react-dom/client`.
نوصي بأن تجعل `react-dom/client` اسمًا مستعارًا (alias) لـ `react-dom/profiling` وقت البناء عبر الأسماء المستعارة في أداة التحزيم، بدلًا من تحديث كل استيراد لـ `react-dom/client` يدويًا.
وقد يوفر إطار العمل لديك دعمًا مدمجًا لتفعيل نسخة التحليل في React.

---

## المسارات {/*tracks*/}

### Scheduler {/*scheduler*/}

الـ Scheduler مفهوم داخلي في React يُستخدم لإدارة المهام ذات الأولويات المختلفة. يتكون هذا المسار من 4 مسارات فرعية، يمثل كل منها عملًا بأولوية معينة:

- **Blocking** - التحديثات المتزامنة، وقد تكون بدأت بتفاعلات المستخدم.
- **Transition** - عمل غير حاجب يحدث في الخلفية، ويبدأ عادةً عبر [`startTransition`](/reference/react/startTransition).
- **Suspense** - العمل المتعلق بحدود Suspense، مثل عرض المحتوى البديل (fallback) أو إظهار المحتوى.
- **Idle** - العمل الأقل أولوية، ويُنفَّذ عندما لا توجد مهام أخرى ذات أولوية أعلى.

<div style={{display: 'flex', justifyContent: 'center', marginBottom: '1rem'}}>
  <img className="w-full light-image" src="/images/docs/performance-tracks/scheduler.png" alt="مسار Scheduler" />
  <img className="w-full dark-image" src="/images/docs/performance-tracks/scheduler.dark.png" alt="مسار Scheduler" />
</div>

#### عمليات التصيير {/*renders*/}

تتكون كل جولة تصيير من عدة مراحل يمكنك رؤيتها على المخطط الزمني:

- **Update** - هذا ما تسبّب في جولة تصيير جديدة.
- **Render** - يصيّر React الشجرة الفرعية المحدَّثة باستدعاء دوال التصيير الخاصة بالمكوّنات. يمكنك رؤية الشجرة الفرعية للمكوّنات المصيَّرة على [مسار Components](#components)، الذي يتبع نظام الألوان نفسه.
- **Commit** - بعد تصيير المكوّنات، يرسل React التغييرات إلى DOM ويشغّل تأثيرات التخطيط (layout effects)، مثل [`useLayoutEffect`](/reference/react/useLayoutEffect).
- **Remaining Effects** - يشغّل React التأثيرات السلبية (passive effects) للشجرة الفرعية المصيَّرة. يحدث هذا عادةً بعد الرسم (paint)، وفيه يشغّل React خطّافات مثل [`useEffect`](/reference/react/useEffect). ومن الاستثناءات المعروفة تفاعلات المستخدم، مثل النقرات أو الأحداث المنفصلة الأخرى؛ ففي هذه الحالة قد تعمل هذه المرحلة قبل الرسم.

<div style={{display: 'flex', justifyContent: 'center', marginBottom: '1rem'}}>
  <img className="w-full light-image" src="/images/docs/performance-tracks/scheduler-update.png" alt="مسار Scheduler: التحديثات" />
  <img className="w-full dark-image" src="/images/docs/performance-tracks/scheduler-update.dark.png" alt="مسار Scheduler: التحديثات" />
</div>

[اعرف المزيد عن التصيير والالتزام (commit)](/learn/render-and-commit).

#### التحديثات المتتالية {/*cascading-updates*/}

التحديثات المتتالية (Cascading updates) من الأنماط التي تسبب تراجع الأداء. فإذا جُدوِل تحديث أثناء جولة تصيير، فقد يتخلى React عن العمل المكتمل ويبدأ جولة جديدة.

في نسخ التطوير، يمكن لـ React أن يُظهر لك أي مكوّن جدول تحديثًا جديدًا، سواء كان تحديثًا عاديًا أو متتاليًا. يمكنك رؤية تتبّع المكدس (stack trace) المحسَّن بالنقر على مدخل "Cascading update"، وسيعرض أيضًا اسم الدالة التي جدولت التحديث.

<div style={{display: 'flex', justifyContent: 'center', marginBottom: '1rem'}}>
  <img className="w-full light-image" src="/images/docs/performance-tracks/scheduler-cascading-update.png" alt="مسار Scheduler: التحديثات المتتالية" />
  <img className="w-full dark-image" src="/images/docs/performance-tracks/scheduler-cascading-update.dark.png" alt="مسار Scheduler: التحديثات المتتالية" />
</div>

[اعرف المزيد عن التأثيرات (Effects)](/learn/you-might-not-need-an-effect).

### Components {/*components*/}

يعرض مسار Components بصريًا مدد تصيير مكوّنات React. وتظهر على شكل مخطط لهبي (flamegraph)، يمثل كل مدخل فيه مدة تصيير المكوّن المقابل وجميع المكوّنات الأبناء التابعة له.

<div style={{display: 'flex', justifyContent: 'center', marginBottom: '1rem'}}>
  <img className="w-full light-image" src="/images/docs/performance-tracks/components-render.png" alt="مسار Components: مدد التصيير" />
  <img className="w-full dark-image" src="/images/docs/performance-tracks/components-render.dark.png" alt="مسار Components: مدد التصيير" />
</div>

وكما في مدد التصيير، تُعرض مدد التأثيرات أيضًا على شكل مخطط لهبي، لكن بنظام ألوان مختلف يتوافق مع المرحلة المقابلة في مسار Scheduler.

<div style={{display: 'flex', justifyContent: 'center', marginBottom: '1rem'}}>
  <img className="w-full light-image" src="/images/docs/performance-tracks/components-effects.png" alt="مسار Components: مدد التأثيرات" />
  <img className="w-full dark-image" src="/images/docs/performance-tracks/components-effects.dark.png" alt="مسار Components: مدد التأثيرات" />
</div>

<Note>

بخلاف عمليات التصيير، لا تُعرض جميع التأثيرات في مسار Components افتراضيًا.

وللحفاظ على الأداء وتجنب ازدحام الواجهة، لا يعرض React إلا التأثيرات التي استغرقت 0.05ms أو أكثر، أو التي تسببت في تحديث.

</Note>

قد تظهر أحداث إضافية أثناء مرحلتي التصيير والتأثيرات:

- <span style={{padding: '0.125rem 0.25rem', backgroundColor: '#facc15', color: '#1f1f1fff'}}>Mount</span> - رُكّبت (mount) شجرة فرعية مقابلة من عمليات تصيير المكوّنات أو تأثيراتها.
- <span style={{padding: '0.125rem 0.25rem', backgroundColor: '#facc15', color: '#1f1f1fff'}}>Unmount</span> - أُزيلت (unmount) شجرة فرعية مقابلة من عمليات تصيير المكوّنات أو تأثيراتها.
- <span style={{padding: '0.125rem 0.25rem', backgroundColor: '#facc15', color: '#1f1f1fff'}}>Reconnect</span> - يشبه Mount، لكنه يقتصر على الحالات التي يُستخدم فيها [`<Activity>`](/reference/react/Activity).
- <span style={{padding: '0.125rem 0.25rem', backgroundColor: '#facc15', color: '#1f1f1fff'}}>Disconnect</span> - يشبه Unmount، لكنه يقتصر على الحالات التي يُستخدم فيها [`<Activity>`](/reference/react/Activity).

#### الخصائص المتغيّرة {/*changed-props*/}

في نسخ التطوير، عندما تنقر على مدخل تصيير مكوّن، يمكنك فحص التغييرات المحتملة في الخصائص (props). يمكنك استخدام هذه المعلومات لتحديد عمليات التصيير غير الضرورية.

<div style={{display: 'flex', justifyContent: 'center', marginBottom: '1rem'}}>
  <img className="w-full light-image" src="/images/docs/performance-tracks/changed-props.png" alt="مسار Components: الخصائص المتغيّرة" />
  <img className="w-full dark-image" src="/images/docs/performance-tracks/changed-props.dark.png" alt="مسار Components: الخصائص المتغيّرة" />
</div>

### Server {/*server*/}

<div style={{display: 'flex', justifyContent: 'center', marginBottom: '1rem'}}>
  <img className="w-full light-image" src="/images/docs/performance-tracks/server-overview.png" alt="مسارات أداء خادم React" />
  <img className="w-full dark-image" src="/images/docs/performance-tracks/server-overview.dark.png" alt="مسارات أداء خادم React" />
</div>

#### Server Requests {/*server-requests*/}

يعرض مسار Server Requests بصريًا جميع الوعود (Promises) التي تصل في النهاية إلى مكوّن من مكوّنات خادم React. ويشمل ذلك أي عمليات `async` مثل استدعاء `fetch` أو عمليات الملفات غير المتزامنة في Node.js.

سيحاول React دمج الوعود التي تبدأ من داخل شيفرة طرف ثالث في نطاق (span) واحد يمثل مدة العملية بأكملها التي تحجب الشيفرة الخاصة بك.
فعلى سبيل المثال، ستُعرض دالة في مكتبة طرف ثالث اسمها `getUser` وتستدعي `fetch` داخليًا عدة مرات على أنها نطاق واحد باسم `getUser`، بدلًا من عرض عدة نطاقات `fetch`.

يعرض لك النقر على النطاقات تتبّع المكدس الذي يبيّن أين أُنشئ الوعد، إضافةً إلى عرض القيمة التي انتهى إليها الوعد إن كانت متاحة.

تُعرض الوعود المرفوضة باللون الأحمر مع قيمة الرفض.

#### Server Components {/*server-components*/}

تعرض مسارات Server Components بصريًا مدد الوعود التي انتظرتها مكوّنات خادم React. وتُعرض التوقيتات على شكل مخطط لهبي، يمثل كل مدخل فيه مدة تصيير المكوّن المقابل وجميع المكوّنات الأبناء التابعة له.

إذا انتظرت وعدًا (await)، فسيعرض React مدة ذلك الوعد. ولرؤية جميع عمليات الإدخال والإخراج (I/O)، استخدم مسار Server Requests.

تُستخدم ألوان مختلفة للدلالة على مدة تصيير المكوّن. وكلما كان اللون أغمق، كانت المدة أطول.

تحتوي مجموعة مسارات Server Components دائمًا على مسار "Primary". وإذا استطاع React تصيير مكوّنات الخادم بالتزامن، فسيعرض مسارات "Parallel" إضافية.
وإذا صُيّر أكثر من 8 مكوّنات خادم بالتزامن، فسيربطها React بآخر مسار "Parallel" بدلًا من إضافة مسارات أخرى.
