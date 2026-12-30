# Arabic React docs: rules and terms

Simple, clear Modern Standard Arabic for developers: sentence by sentence, but not word for word. Nothing left out, nothing added. Speak to the reader as «استخدم»، «أنشئ»، «يمكنك». The rule for terms is the same on all our Arabic docs sites (first [ngrx-ar](https://github.com/moamen-ui/ngrx-ar/blob/main/TERMS.md)); the lists below are those of React.

## The three kinds of words

**1. Technical terms stay in English**, with the Arabic article and no Arabic translation or brackets: «الـ component»، «كل Hook»، «من الـ props»، «للـ Effect».

- React: component, props, prop, children, Hook, custom Hook, Effect, Effect Event, ref, reducer, action, dispatch, updater, context, provider, consumer, render, re-render, commit, mount, unmount, remount, memoization, memoize, memoized, portal, fallback, suspend, Transition, hydration, hydrate, Error Boundary, Strict Mode, Server Component, Client Component, Server Function, Server Action, directive, render prop, prop drilling, layout Effect, owner stack, class component, function component, root, shell
- Rendering and tools: server rendering, client rendering, streaming, stream, SSR, SSG, SPA, RSC, waterfall, bundler, bundle, bundling, loader, linter, lint, router, routing, sandbox, polyfill, minified, tree shaking, code splitting, prefetch, preload
- General: callback, promise, side effect, cache, hook, module, package, plugin, metadata, lazy, eager, strict mode, generic, boilerplate, mock, debounce, throttle, wrapper, subscribe, subscription, unsubscribe, immutable, immutability, serializable, serialization, migration, dependency, dependencies, API, backend, IDE, CLI, DOM, JSX

Plurals stay in English too: «الـ components»، «الـ Hooks»، «عدة Effects». Verbs around them are Arabic.

`render` as a verb: «يعمل React render للـ component»، «عند عمل render للـ component»، «أثناء الـ render»، «الـ render الأول» (initial render); "re-render": «يعمل React re-render للـ component»، «يحدث re-render»، «يعيد الـ component الـ render». When "renders X" only says what appears on the screen or what a component gives back, write «يعرض»: "this component renders a button" «يعرض هذا الـ component زرًا». Never «يصيّر»، «التصيير».

The other verbs in the same way: «يعمل React commit للتغييرات»، «بعد الـ commit»؛ «عند الـ mount»، «عند الـ unmount»، «يعمل React unmount للـ component»؛ «يعمل hydrate للـ HTML»، «أثناء الـ hydration»؛ «يعمل الـ component suspend»؛ «يعمل memoize للنتيجة»؛ «اعمل dispatch لـ action»؛ «يعمل الـ component subscribe في الـ store»، «يلغي الـ subscription». «يزيل» stays right where the English says "remove".

`immutable`: «كائن immutable»، «عامل الحالة على أنها immutable»; `serializable`: «قيمة serializable»; `migration`: «الـ migration» (the verb "migrate" is «ينتقل إلى»); `dependency`: «الـ dependency»، «الـ dependencies»، «مصفوفة الـ dependencies» (dependency array).

`action`, `Transition`, `Effect`, `Hook`: the React terms. An ordinary action of the user is «إجراء»، an animation from one look to another is «انتقال (transition)»، "in effect" and "affect" are ordinary Arabic.

The Arabic equivalents of these words stand only on the page «المصطلحات» (`learn/glossary`).

**2. General programming words are Arabic, with the English in brackets at the first use in each section** (a section is the text under one heading); after that Arabic alone in the same section. Every heading starts a new section, also `###` and `####`. Directly before a name in code («الدالة `useState`») the brackets may be left out; they then go on the next use without a name. No brackets in headings, table cells that repeat a word, or a word the page explains in the same sentence.

| English | Arabic |
|---|---|
| state; state variable; initial / local / shared state | الحالة (state)؛ متغير الحالة (state variable)؛ الحالة الابتدائية / المحلية / المشتركة |
| function; pure function; pure, purity; impure | دالة، دوال (function)؛ دالة نقية (pure function)؛ نقي (pure)، النقاء (purity)؛ غير نقي (impure) |
| set function; setup function; cleanup function | دالة الضبط (set function)؛ دالة الإعداد (setup)؛ دالة التنظيف (cleanup) |
| class; interface; type | صنف، أصناف (class)؛ واجهة، واجهات (interface)؛ نوع، أنواع (type) |
| method | دالة الصنف، دوال الصنف (method): only for a method of a class or object, and only where the sentence needs the word. It is heavy, so avoid it: name the method in code («استدعِ `root.render`»، «يُرجع `map`…») or rephrase |
| argument; parameter | وسيط، وسائط (argument)؛ معامل، معاملات (parameter) |
| object; property; array; attribute | كائن (object)؛ خاصية، خصائص (property)؛ مصفوفة (array)؛ سمة، سمات (attribute) |
| variable; constant; string; boolean; value | متغير (variable)؛ ثابت (constant)؛ سلسلة نصية (string)؛ قيمة منطقية (boolean)؛ قيمة |
| event; event handler; listener | حدث، أحداث (event)؛ معالج الحدث، معالجات الأحداث (event handler)؛ مستمع (listener) |
| element; node; tree; parent, child, sibling | عنصر (element)؛ عقدة (node)، عقدة DOM (DOM node)؛ شجرة (tree)؛ أب (parent)، ابن (child)، شقيق (sibling): «الـ component الأب (parent)» |
| key (of a list) | مفتاح، مفاتيح (key) |
| mutate, mutation | يعدّل القيمة نفسها (mutate)، تعديل القيمة نفسها (mutation) |
| batching; snapshot; queue | التجميع (batching)؛ لقطة (snapshot)؛ قائمة الانتظار (queue) |
| controlled / uncontrolled | متحكَّم به (controlled) / غير متحكَّم به (uncontrolled) |
| conditional rendering; lifting state up | العرض الشرطي (conditional rendering)؛ رفع الحالة إلى الأعلى (lifting state up) |
| optimistic update | تحديث متفائل (optimistic) |
| lifecycle; runtime; build time | دورة الحياة (lifecycle)؛ وقت التشغيل (runtime), but «بيئة التشغيل (runtime)» for Node.js and the like؛ وقت البناء (build time) |
| request; response; server; client | طلب (request)؛ استجابة (response)؛ الخادم (server)؛ العميل (client) |
| asynchronous; synchronous; concurrent | غير متزامن (asynchronous)؛ متزامن (synchronous)؛ في الوقت نفسه (concurrent) |
| breaking change; deprecated; experimental | تغيير كاسر (breaking change)؛ مهمل (deprecated)؛ تجريبي (experimental) |
| reactive; declarative; imperative | تفاعلي (reactive)؛ تصريحي (declarative)؛ أمري (imperative) |
| nested; inline | متداخل (nested)؛ مضمّن (inline) |
| framework; compiler; markup; syntax | إطار العمل، أطر العمل (framework)؛ المصرّف (compiler)؛ الترميز (markup)؛ الصياغة (syntax) |
| closure; scope; race condition | إغلاق (closure)؛ نطاق (scope)؛ حالة تسابق (race condition) |
| dictionary words of the reference: rule (lint); command; option; flag | قاعدة؛ أمر؛ خيار؛ خيار سطر الأوامر (flag), or خيار for a flag that is not on the command line |

**3. Ordinary words are Arabic without brackets:** state management إدارة الحالة، user interface واجهة المستخدم، application تطبيق، library مكتبة، example مثال، file ملف، folder مجلد، code الشيفرة، screen شاشة، button زر، form نموذج، input حقل إدخال، list قائمة، browser متصفح، logic منطق، test اختبار، error خطأ، default الافتراضي، configuration الإعدادات، performance الأداء، feature ميزة، instance نسخة، return يُرجع، throw يرمي، catch يلتقط، call يستدعي، declare يصرّح عن، pass يمرّر، reset إعادة ضبط، fetch data يجلب البيانات، custom مخصص، production / development بيئة الإنتاج / التطوير، debugging تصحيح الأخطاء، documentation التوثيق، tag وسم. When the page has another right word for one of these («الرسم المتحرك» for animation), it stays.

A word in none of the lists: if developers normally say it in English, leave it in English; a rare word keeps the Arabic the page has, with its English in brackets at the first use in a section.

## Fixed texts

| English | Arabic |
|---|---|
| Reference; Parameters; Returns; Caveats; Usage; Troubleshooting; Props | المرجع؛ المعاملات؛ القيمة المُرجعة؛ محاذير؛ الاستخدام؛ استكشاف الأخطاء وإصلاحها؛ الـ props |
| Pitfall; Note; Deep dive; Recap; You will learn | مأزق؛ ملاحظة؛ نظرة أعمق؛ خلاصة؛ ستتعلم |
| Challenge; Hint; Solution | تحدٍّ؛ تلميح؛ حل |
| Escape hatches | مخارج الطوارئ |

Package and product names stay English without «الـ»: React, React DOM, React Compiler, React Native, React Developer Tools, Suspense, Canary, Next.js, TypeScript. React is masculine: «يعرض React…». `Suspense` is a name: «يعرض Suspense الـ fallback»، «حدّ Suspense (Suspense boundary)».

## One wording on all pages

| English | Always |
|---|---|
| Strict Mode | «الـ Strict Mode»، «في الـ Strict Mode» |
| custom Hook(s); your own Hooks | «custom Hook»، «الـ custom Hooks»؛ «الـ Hooks الخاصة بك» |
| initial state; initial value; initial render | الحالة الابتدائية؛ القيمة الأولية؛ «الـ render الأول» |
| both components, two components | «كلا الـ components»، «اثنان من الـ components» (no Arabic dual on an English word) |
| root made by `createRoot`; root component; root of a tree | «الـ root»؛ «الـ root component»؛ الجذر (root) |
| feature flag; gating; View Transition; owner stack; Promise | English |
| function component, class component | «الـ function component»، «الـ class component» |
| set function, state setter | دالة الضبط (set function) |
| runtime package of React Compiler | «الـ package الخاص ببيئة التشغيل (runtime)» |
| render tree; module dependency tree | شجرة الـ render؛ شجرة الـ dependencies الخاصة بالـ modules |
| event subscription | «الـ subscription في الحدث» |
| escape hatch | مخرج طوارئ (escape hatch)؛ the title: «مخارج الطوارئ» |
| file-based routing; static site generation | English؛ توليد المواقع الثابتة (SSG) |
| lint error; lint rule; linter plugin | خطأ lint؛ قاعدة lint؛ «الـ linter plugin» |
| updater function | «الـ updater function»، «الـ updater functions» |
| the DOM | «الـ DOM»؛ after a noun without the article: «عقدة DOM»، «عنصر DOM» |
| parent / child components | «الـ component الأب (parent)»، «الـ components الأبناء (child)» |
| waterfall; call stack; console | English «waterfall»، «الـ call stack»؛ وحدة التحكم (console) |
| triggers a re-render; lifting state up | «يؤدي إلى re-render»؛ «رفع الحالة إلى الأعلى» |
| animation | the word the page has, one word on the whole page |
| mount, unmount of a component | «عند الـ mount»، «يعمل React unmount للـ component»، «يحدث unmount للـ component» |

## Writing

- Western digits. Arabic punctuation (، ؛ ؟). Prose quotes «…». Tanween before the alif: «تلقائيًا».
- «الـ» and the English word have a space between them: «الـ component»، «بالـ ref»، «للـ component»، «والـ props». Without an article: «لـ React»، «بـ Effect».
- English terms are masculine (الـ component يعرض، الـ Effect يعمل); their plurals take the feminine singular (الـ components تعرض، هذه الـ Hooks). «دالة»، «حالة» and other Arabic words keep their own gender.
- The English in brackets is the plain singular word, also after an Arabic plural: «الدوال (function)»، «متغيرات الحالة (state variable)». When «(state variable)» stands in a section, «الحالة» there needs «(state)» only if it comes first.
- `API`: «الـ API»، «الـ APIs», never واجهة: "React APIs" «الـ APIs في React»، "Client APIs" «الـ APIs الخاصة بالعميل»، "API reference" «مرجع الـ API». «واجهة المستخدم» is the user interface only.
- "your component", "your Effect": usually «الـ component»؛ «الـ component الخاص بك» only where the sentence needs the owner. No Arabic ending on an English word.
- A sentence or heading should not begin with inline code or an English word when an Arabic word can come first: «يوفّر React…»، «الدالة `useState`…».
- No direction marks, no «تم + مصدر» chains (write the verb), no English comma after an Arabic word.

## Marks

- Exactly as in English: code blocks, inline `code`, link targets, heading ids `{/*…*/}`, JSX tags with their attributes, table shape, number of list items and paragraphs. Code comments stay English.
- Translated: link texts, headings, table texts, `title:` in the front matter, and the visible attributes `title`, `alt`, `description`, `titleText`.
