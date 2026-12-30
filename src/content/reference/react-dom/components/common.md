---
title: "الـ components الشائعة (مثل <div>)"
---

<Intro>

تدعم جميع الـ components المدمجة في المتصفح، مثل [`<div>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div)، مجموعة من الـ props والأحداث (event) المشتركة.

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### الـ components الشائعة (مثل `<div>`) {/*common*/}

```js
<div className="wrapper">Some content</div>
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### الـ props {/*common-props*/}

تدعم جميع الـ components المدمجة الـ props الخاصة بـ React التالية:

* `children`: عقدة (node) React (عنصر، أو نص، أو رقم، أو [portal،](/reference/react-dom/createPortal) أو عقدة فارغة مثل `null` و`undefined` والقيم المنطقية، أو مصفوفة (array) من عقد React الأخرى). تحدد المحتوى داخل الـ component. عند استخدام JSX، ستحدد الـ prop `children` عادةً بشكل ضمني بتداخل الوسوم، مثل `<div><span /></div>`.

* `dangerouslySetInnerHTML`: كائن (object) بالشكل `{ __html: '<p>some html</p>' }` يحتوي على سلسلة (string) HTML خام أو قيمة [`TrustedHTML`](https://developer.mozilla.org/en-US/docs/Web/API/TrustedHTML). تتجاوز الخاصية [`innerHTML`](https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML) في عقدة DOM (DOM node) وتعرض شيفرة HTML الممرَّرة داخلها. يجب استخدامها بحذر شديد! إذا لم يكن HTML الموجود فيها موثوقًا (مثلًا إذا كان مبنيًا على بيانات المستخدم)، فإنك تعرّض تطبيقك لثغرة [XSS](https://en.wikipedia.org/wiki/Cross-site_scripting). [اقرأ المزيد عن استخدام `dangerouslySetInnerHTML`.](#dangerously-setting-the-inner-html)

* `ref`: كائن ref من [`useRef`](/reference/react/useRef) أو [`createRef`](/reference/react/createRef)، أو [دالة `ref` من نوع callback،](#ref-callback) أو سلسلة نصية لـ[الـ refs القديمة.](https://reactjs.org/docs/refs-and-the-dom.html#legacy-api-string-refs) سيمتلئ الـ ref بعنصر (element) DOM الخاص بهذه العقدة. [اقرأ المزيد عن التعامل مع الـ DOM باستخدام الـ refs.](#manipulating-a-dom-node-with-a-ref)

* `suppressContentEditableWarning`: قيمة منطقية (boolean). إذا كانت `true`، فإنها تخفي التحذير الذي يعرضه React للعناصر التي لها `children` وفي الوقت نفسه `contentEditable={true}` (وهما لا يعملان معًا عادةً). استخدمها إذا كنت تبني مكتبة لإدخال النصوص تدير محتوى `contentEditable` يدويًا.

* `suppressHydrationWarning`: قيمة منطقية. إذا كنت تستخدم [server rendering،](/reference/react-dom/server) فعادةً يظهر تحذير عندما يعمل الخادم (server) والعميل (client) render لمحتوى مختلف. في بعض الحالات النادرة (مثل الطوابع الزمنية) يكون من الصعب جدًا أو المستحيل ضمان تطابق تام. إذا ضبطت `suppressHydrationWarning` على `true`، فلن يحذرك React من عدم التطابق في سمات هذا العنصر ومحتواه. وهي تعمل على مستوى واحد فقط، ومخصصة لتكون مخرج طوارئ (escape hatch). لا تفرط في استخدامها. [اقرأ عن إخفاء أخطاء الـ hydration.](/reference/react-dom/client/hydrateRoot#suppressing-unavoidable-hydration-mismatch-errors)

* `style`: كائن يحتوي على أنماط CSS، مثل `{ fontWeight: 'bold', margin: 20 }`. على غرار الخاصية [`style`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/style) في الـ DOM، يجب كتابة أسماء خصائص (property) CSS بصيغة `camelCase`، مثل `fontWeight` بدلًا من `font-weight`. يمكنك تمرير سلاسل نصية أو أرقام كقيم. إذا مررت رقمًا، مثل `width: 100`، فسيضيف React تلقائيًا `px` ("بكسل") إلى القيمة ما لم تكن [خاصية بلا وحدة.](https://github.com/react/react/blob/81d4ee9ca5c405dce62f64e61506b8e155f38d8d/packages/react-dom-bindings/src/shared/CSSProperty.js#L8-L57) نوصي باستخدام `style` فقط للأنماط الديناميكية التي لا تعرف قيمها مسبقًا. في الحالات الأخرى، يكون تطبيق فئات CSS العادية باستخدام `className` أكثر كفاءة. [اقرأ المزيد عن `className` و`style`.](#applying-css-styles)

تدعم جميع الـ components المدمجة أيضًا الـ props القياسية التالية في الـ DOM:

* [`accessKey`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/accesskey): سلسلة نصية. تحدد اختصار لوحة مفاتيح للعنصر. [لا يُنصح به عمومًا.](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/accesskey#accessibility_concerns)
* [`aria-*`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes): تتيح لك سمات (attribute) ARIA تحديد معلومات شجرة (tree) إمكانية الوصول لهذا العنصر. راجع [سمات ARIA](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes) للحصول على مرجع كامل. في React، تتطابق أسماء جميع سمات ARIA تمامًا مع HTML.
* [`autoCapitalize`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/autocapitalize): سلسلة نصية. تحدد ما إذا كان إدخال المستخدم يُكتب بأحرف كبيرة وكيفية ذلك.
* [`className`](https://developer.mozilla.org/en-US/docs/Web/API/Element/className): سلسلة نصية. تحدد اسم فئة CSS للعنصر. [اقرأ المزيد عن تطبيق أنماط CSS.](#applying-css-styles)
* [`contentEditable`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/contenteditable): قيمة منطقية. إذا كانت `true`، يتيح المتصفح للمستخدم تحرير العنصر المعروض مباشرةً. يُستخدم هذا لبناء مكتبات إدخال النصوص المنسقة مثل [Lexical.](https://lexical.dev/) يحذّرك React إذا حاولت تمرير React children إلى عنصر له `contentEditable={true}`، لأن React لن يستطيع تحديث محتواه بعد تعديلات المستخدم.
* [`data-*`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/data-*): تتيح لك سمات البيانات إرفاق بعض البيانات النصية بالعنصر، مثل `data-fruit="banana"`. في React لا تُستخدم كثيرًا، لأنك عادةً تقرأ البيانات من الـ props أو الحالة (state).
* [`dir`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/dir): إما `'ltr'` أو `'rtl'`. تحدد اتجاه النص في العنصر.
* [`draggable`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/draggable): قيمة منطقية. تحدد ما إذا كان العنصر قابلًا للسحب. جزء من [HTML Drag and Drop API.](https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API)
* [`enterKeyHint`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/enterKeyHint): سلسلة نصية. تحدد الإجراء الذي يُعرض لمفتاح Enter في لوحات المفاتيح الافتراضية.
* [`htmlFor`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLLabelElement/htmlFor): سلسلة نصية. للعنصرين [`<label>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/label) و[`<output>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/output)، تتيح لك [ربط التسمية بعنصر تحكم.](/reference/react-dom/components/input#providing-a-label-for-an-input) تماثل [السمة `for` في HTML.](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/for) يستخدم React أسماء خصائص DOM القياسية (`htmlFor`) بدلًا من أسماء سمات HTML.
* [`hidden`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/hidden): قيمة منطقية أو سلسلة نصية. تحدد ما إذا كان العنصر مخفيًا.
* [`id`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/id): سلسلة نصية. تحدد معرّفًا فريدًا لهذا العنصر، يمكن استخدامه للعثور عليه لاحقًا أو ربطه بعناصر أخرى. أنشئه باستخدام [`useId`](/reference/react/useId) لتجنب التعارض بين نسخ متعددة من الـ component نفسه.
* [`is`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/is): سلسلة نصية. إذا حُددت، فسيتصرف الـ component كـ[عنصر مخصص.](/reference/react-dom/components#custom-html-elements)
* [`inputMode`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/inputmode): سلسلة نصية. تحدد نوع لوحة المفاتيح المعروضة (مثل النص أو الأرقام أو الهاتف).
* [`itemProp`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/itemprop): سلسلة نصية. تحدد الخاصية التي يمثلها العنصر لزواحف البيانات المنظّمة.
* [`lang`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/lang): سلسلة نصية. تحدد لغة العنصر.
* [`onAnimationEnd`](https://developer.mozilla.org/en-US/docs/Web/API/Element/animationend_event): دالة (function) [معالج `AnimationEvent`](#animationevent-handler). تُطلَق عند اكتمال حركة CSS.
* `onAnimationEndCapture`: نسخة من `onAnimationEnd` تُطلَق في [مرحلة الالتقاط (capture phase).](/learn/responding-to-events#capture-phase-events)
* [`onAnimationIteration`](https://developer.mozilla.org/en-US/docs/Web/API/Element/animationiteration_event): دالة [معالج `AnimationEvent`](#animationevent-handler). تُطلَق عند انتهاء تكرار من حركة CSS وبدء تكرار آخر.
* `onAnimationIterationCapture`: نسخة من `onAnimationIteration` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onAnimationStart`](https://developer.mozilla.org/en-US/docs/Web/API/Element/animationstart_event): دالة [معالج `AnimationEvent`](#animationevent-handler). تُطلَق عند بدء حركة CSS.
* `onAnimationStartCapture`: هي `onAnimationStart`، لكنها تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onAuxClick`](https://developer.mozilla.org/en-US/docs/Web/API/Element/auxclick_event): دالة [معالج `MouseEvent`](#mouseevent-handler). تُطلَق عند النقر على زر غير أساسي في جهاز التأشير.
* `onAuxClickCapture`: نسخة من `onAuxClick` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* `onBeforeInput`: دالة [معالج `InputEvent`](#inputevent-handler). تُطلَق قبل تعديل قيمة عنصر قابل للتحرير. لا يستخدم React الحدث (event) الأصلي [`beforeinput`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/beforeinput_event) حتى الآن، بل يحاول عمل polyfill له باستخدام أحداث أخرى.
* `onBeforeInputCapture`: نسخة من `onBeforeInput` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* `onBlur`: دالة [معالج `FocusEvent`](#focusevent-handler). تُطلَق عندما يفقد العنصر التركيز. على عكس حدث المتصفح المدمج [`blur`](https://developer.mozilla.org/en-US/docs/Web/API/Element/blur_event)، فإن الحدث `onBlur` في React ينتشر صعودًا (bubbles).
* `onBlurCapture`: نسخة من `onBlur` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onClick`](https://developer.mozilla.org/en-US/docs/Web/API/Element/click_event): دالة [معالج `MouseEvent`](#mouseevent-handler). تُطلَق عند النقر على الزر الأساسي في جهاز التأشير.
* `onClickCapture`: نسخة من `onClick` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onCompositionStart`](https://developer.mozilla.org/en-US/docs/Web/API/Element/compositionstart_event): دالة [معالج `CompositionEvent`](#compositionevent-handler). تُطلَق عندما يبدأ [محرر طريقة الإدخال](https://developer.mozilla.org/en-US/docs/Glossary/Input_method_editor) جلسة تأليف جديدة.
* `onCompositionStartCapture`: نسخة من `onCompositionStart` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onCompositionEnd`](https://developer.mozilla.org/en-US/docs/Web/API/Element/compositionend_event): دالة [معالج `CompositionEvent`](#compositionevent-handler). تُطلَق عندما يُكمل [محرر طريقة الإدخال](https://developer.mozilla.org/en-US/docs/Glossary/Input_method_editor) جلسة تأليف أو يلغيها.
* `onCompositionEndCapture`: نسخة من `onCompositionEnd` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onCompositionUpdate`](https://developer.mozilla.org/en-US/docs/Web/API/Element/compositionupdate_event): دالة [معالج `CompositionEvent`](#compositionevent-handler). تُطلَق عندما يتلقى [محرر طريقة الإدخال](https://developer.mozilla.org/en-US/docs/Glossary/Input_method_editor) حرفًا جديدًا.
* `onCompositionUpdateCapture`: نسخة من `onCompositionUpdate` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onContextMenu`](https://developer.mozilla.org/en-US/docs/Web/API/Element/contextmenu_event): دالة [معالج `MouseEvent`](#mouseevent-handler). تُطلَق عندما يحاول المستخدم فتح قائمة السياق.
* `onContextMenuCapture`: نسخة من `onContextMenu` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onCopy`](https://developer.mozilla.org/en-US/docs/Web/API/Element/copy_event): دالة [معالج `ClipboardEvent`](#clipboardevent-handler). تُطلَق عندما يحاول المستخدم نسخ شيء إلى الحافظة.
* `onCopyCapture`: نسخة من `onCopy` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onCut`](https://developer.mozilla.org/en-US/docs/Web/API/Element/cut_event): دالة [معالج `ClipboardEvent`](#clipboardevent-handler). تُطلَق عندما يحاول المستخدم قص شيء إلى الحافظة.
* `onCutCapture`: نسخة من `onCut` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* `onDoubleClick`: دالة [معالج `MouseEvent`](#mouseevent-handler). تُطلَق عندما ينقر المستخدم نقرتين. تقابل [الحدث `dblclick`](https://developer.mozilla.org/en-US/docs/Web/API/Element/dblclick_event) في المتصفح.
* `onDoubleClickCapture`: نسخة من `onDoubleClick` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onDrag`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/drag_event): دالة [معالج `DragEvent`](#dragevent-handler). تُطلَق أثناء سحب المستخدم لشيء ما.
* `onDragCapture`: نسخة من `onDrag` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onDragEnd`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dragend_event): دالة [معالج `DragEvent`](#dragevent-handler). تُطلَق عندما يتوقف المستخدم عن سحب شيء ما.
* `onDragEndCapture`: نسخة من `onDragEnd` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onDragEnter`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dragenter_event): دالة [معالج `DragEvent`](#dragevent-handler). تُطلَق عندما يدخل المحتوى المسحوب هدف إفلات صالحًا.
* `onDragEnterCapture`: نسخة من `onDragEnter` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onDragOver`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dragover_event): دالة [معالج `DragEvent`](#dragevent-handler). تُطلَق على هدف إفلات صالح أثناء سحب المحتوى فوقه. يجب أن تستدعي `e.preventDefault()` هنا للسماح بالإفلات.
* `onDragOverCapture`: نسخة من `onDragOver` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onDragStart`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dragstart_event): دالة [معالج `DragEvent`](#dragevent-handler). تُطلَق عندما يبدأ المستخدم سحب عنصر.
* `onDragStartCapture`: نسخة من `onDragStart` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onDrop`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/drop_event): دالة [معالج `DragEvent`](#dragevent-handler). تُطلَق عندما يُفلَت شيء على هدف إفلات صالح.
* `onDropCapture`: نسخة من `onDrop` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* `onFocus`: دالة [معالج `FocusEvent`](#focusevent-handler). تُطلَق عندما يحصل العنصر على التركيز. على عكس حدث المتصفح المدمج [`focus`](https://developer.mozilla.org/en-US/docs/Web/API/Element/focus_event)، فإن الحدث `onFocus` في React ينتشر صعودًا.
* `onFocusCapture`: نسخة من `onFocus` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onGotPointerCapture`](https://developer.mozilla.org/en-US/docs/Web/API/Element/gotpointercapture_event): دالة [معالج `PointerEvent`](#pointerevent-handler). تُطلَق عندما يلتقط عنصر مؤشرًا برمجيًا.
* `onGotPointerCaptureCapture`: نسخة من `onGotPointerCapture` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onKeyDown`](https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event): دالة [معالج `KeyboardEvent`](#keyboardevent-handler). تُطلَق عند الضغط على مفتاح.
* `onKeyDownCapture`: نسخة من `onKeyDown` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onKeyPress`](https://developer.mozilla.org/en-US/docs/Web/API/Element/keypress_event): دالة [معالج `KeyboardEvent`](#keyboardevent-handler). مهملة. استخدم `onKeyDown` أو `onBeforeInput` بدلًا منها.
* `onKeyPressCapture`: نسخة من `onKeyPress` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onKeyUp`](https://developer.mozilla.org/en-US/docs/Web/API/Element/keyup_event): دالة [معالج `KeyboardEvent`](#keyboardevent-handler). تُطلَق عند ترك المفتاح.
* `onKeyUpCapture`: نسخة من `onKeyUp` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onLostPointerCapture`](https://developer.mozilla.org/en-US/docs/Web/API/Element/lostpointercapture_event): دالة [معالج `PointerEvent`](#pointerevent-handler). تُطلَق عندما يتوقف عنصر عن التقاط مؤشر.
* `onLostPointerCaptureCapture`: نسخة من `onLostPointerCapture` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onMouseDown`](https://developer.mozilla.org/en-US/docs/Web/API/Element/mousedown_event): دالة [معالج `MouseEvent`](#mouseevent-handler). تُطلَق عند الضغط على المؤشر.
* `onMouseDownCapture`: نسخة من `onMouseDown` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onMouseEnter`](https://developer.mozilla.org/en-US/docs/Web/API/Element/mouseenter_event): دالة [معالج `MouseEvent`](#mouseevent-handler). تُطلَق عندما يتحرك المؤشر إلى داخل العنصر. ليس لها مرحلة التقاط. بدلًا من ذلك، تنتشر `onMouseLeave` و`onMouseEnter` من العنصر الذي يُغادَر إلى العنصر الذي يُدخَل إليه.
* [`onMouseLeave`](https://developer.mozilla.org/en-US/docs/Web/API/Element/mouseleave_event): دالة [معالج `MouseEvent`](#mouseevent-handler). تُطلَق عندما يتحرك المؤشر إلى خارج العنصر. ليس لها مرحلة التقاط. بدلًا من ذلك، تنتشر `onMouseLeave` و`onMouseEnter` من العنصر الذي يُغادَر إلى العنصر الذي يُدخَل إليه.
* [`onMouseMove`](https://developer.mozilla.org/en-US/docs/Web/API/Element/mousemove_event): دالة [معالج `MouseEvent`](#mouseevent-handler). تُطلَق عندما تتغير إحداثيات المؤشر.
* `onMouseMoveCapture`: نسخة من `onMouseMove` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onMouseOut`](https://developer.mozilla.org/en-US/docs/Web/API/Element/mouseout_event): دالة [معالج `MouseEvent`](#mouseevent-handler). تُطلَق عندما يتحرك المؤشر إلى خارج العنصر، أو عندما يتحرك إلى عنصر ابن (child).
* `onMouseOutCapture`: نسخة من `onMouseOut` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onMouseUp`](https://developer.mozilla.org/en-US/docs/Web/API/Element/mouseup_event): دالة [معالج `MouseEvent`](#mouseevent-handler). تُطلَق عند ترك المؤشر.
* `onMouseUpCapture`: نسخة من `onMouseUp` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onPointerCancel`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointercancel_event): دالة [معالج `PointerEvent`](#pointerevent-handler). تُطلَق عندما يلغي المتصفح تفاعل المؤشر.
* `onPointerCancelCapture`: نسخة من `onPointerCancel` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onPointerDown`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointerdown_event): دالة [معالج `PointerEvent`](#pointerevent-handler). تُطلَق عندما يصبح المؤشر نشطًا.
* `onPointerDownCapture`: نسخة من `onPointerDown` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onPointerEnter`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointerenter_event): دالة [معالج `PointerEvent`](#pointerevent-handler). تُطلَق عندما يتحرك المؤشر إلى داخل العنصر. ليس لها مرحلة التقاط. بدلًا من ذلك، تنتشر `onPointerLeave` و`onPointerEnter` من العنصر الذي يُغادَر إلى العنصر الذي يُدخَل إليه.
* [`onPointerLeave`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointerleave_event): دالة [معالج `PointerEvent`](#pointerevent-handler). تُطلَق عندما يتحرك المؤشر إلى خارج العنصر. ليس لها مرحلة التقاط. بدلًا من ذلك، تنتشر `onPointerLeave` و`onPointerEnter` من العنصر الذي يُغادَر إلى العنصر الذي يُدخَل إليه.
* [`onPointerMove`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointermove_event): دالة [معالج `PointerEvent`](#pointerevent-handler). تُطلَق عندما تتغير إحداثيات المؤشر.
* `onPointerMoveCapture`: نسخة من `onPointerMove` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onPointerOut`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointerout_event): دالة [معالج `PointerEvent`](#pointerevent-handler). تُطلَق عندما يتحرك المؤشر إلى خارج العنصر، أو عند إلغاء تفاعل المؤشر، و[لأسباب أخرى قليلة.](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointerout_event)
* `onPointerOutCapture`: نسخة من `onPointerOut` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onPointerUp`](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointerup_event): دالة [معالج `PointerEvent`](#pointerevent-handler). تُطلَق عندما لا يعود المؤشر نشطًا.
* `onPointerUpCapture`: نسخة من `onPointerUp` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onPaste`](https://developer.mozilla.org/en-US/docs/Web/API/Element/paste_event): دالة [معالج `ClipboardEvent`](#clipboardevent-handler). تُطلَق عندما يحاول المستخدم لصق شيء من الحافظة.
* `onPasteCapture`: نسخة من `onPaste` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onScroll`](https://developer.mozilla.org/en-US/docs/Web/API/Element/scroll_event): دالة [معالج `Event`](#event-handler). تُطلَق عند تمرير عنصر. هذا الحدث لا ينتشر صعودًا.
* `onScrollCapture`: نسخة من `onScroll` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onSelect`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/select_event): دالة [معالج `Event`](#event-handler). تُطلَق بعد تغيّر التحديد داخل عنصر قابل للتحرير مثل حقل الإدخال. يوسّع React الحدث `onSelect` ليعمل مع عناصر `contentEditable={true}` أيضًا. كما يوسّعه ليُطلَق عند التحديد الفارغ وعند التعديلات (التي قد تؤثر في التحديد).
* `onSelectCapture`: نسخة من `onSelect` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onTouchCancel`](https://developer.mozilla.org/en-US/docs/Web/API/Element/touchcancel_event): دالة [معالج `TouchEvent`](#touchevent-handler). تُطلَق عندما يلغي المتصفح تفاعل اللمس.
* `onTouchCancelCapture`: نسخة من `onTouchCancel` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onTouchEnd`](https://developer.mozilla.org/en-US/docs/Web/API/Element/touchend_event): دالة [معالج `TouchEvent`](#touchevent-handler). تُطلَق عند إزالة نقطة لمس واحدة أو أكثر.
* `onTouchEndCapture`: نسخة من `onTouchEnd` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onTouchMove`](https://developer.mozilla.org/en-US/docs/Web/API/Element/touchmove_event): دالة [معالج `TouchEvent`](#touchevent-handler). تُطلَق عند تحريك نقطة لمس واحدة أو أكثر.
* `onTouchMoveCapture`: نسخة من `onTouchMove` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onTouchStart`](https://developer.mozilla.org/en-US/docs/Web/API/Element/touchstart_event): دالة [معالج `TouchEvent`](#touchevent-handler). تُطلَق عند وضع نقطة لمس واحدة أو أكثر.
* `onTouchStartCapture`: نسخة من `onTouchStart` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onTransitionEnd`](https://developer.mozilla.org/en-US/docs/Web/API/Element/transitionend_event): دالة [معالج `TransitionEvent`](#transitionevent-handler). تُطلَق عند اكتمال انتقال (transition) CSS.
* `onTransitionEndCapture`: نسخة من `onTransitionEnd` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onWheel`](https://developer.mozilla.org/en-US/docs/Web/API/Element/wheel_event): دالة [معالج `WheelEvent`](#wheelevent-handler). تُطلَق عندما يدير المستخدم عجلة التمرير.
* `onWheelCapture`: نسخة من `onWheel` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`role`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles): سلسلة نصية. تحدد دور العنصر صراحةً للتقنيات المساعدة.
* [`slot`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles): سلسلة نصية. تحدد اسم الفتحة (slot) عند استخدام shadow DOM. في React يُحقَّق نمط مكافئ عادةً بتمرير JSX كـ props، مثل `<Layout left={<Sidebar />} right={<Content />} />`.
* [`spellCheck`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/spellcheck): قيمة منطقية أو null. إذا ضُبطت صراحةً على `true` أو `false`، فإنها تفعّل التدقيق الإملائي أو تعطّله.
* [`tabIndex`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/tabindex): رقم. يتجاوز السلوك الافتراضي لزر Tab. [تجنب استخدام قيم غير `-1` و`0`.](https://www.tpgi.com/using-the-tabindex-attribute/)
* [`title`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/title): سلسلة نصية. تحدد نص التلميح للعنصر.
* [`translate`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/translate): إما `'yes'` أو `'no'`. تمرير `'no'` يستثني محتوى العنصر من الترجمة.

يمكنك أيضًا تمرير سمات مخصصة كـ props، مثل `mycustomprop="someValue"`. قد يكون ذلك مفيدًا عند التكامل مع مكتبات خارجية. يجب أن يكون اسم السمة المخصصة بأحرف صغيرة وألا يبدأ بـ`on`. ستُحوَّل القيمة إلى سلسلة نصية. إذا مررت `null` أو `undefined`، فستُزال السمة المخصصة.

تُطلَق هذه الأحداث فقط للعناصر [`<form>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form):

* [`onReset`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/reset_event): دالة [معالج `Event`](#event-handler). تُطلَق عند إعادة ضبط النموذج.
* `onResetCapture`: نسخة من `onReset` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onSubmit`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/submit_event): دالة [معالج `Event`](#event-handler). تُطلَق عند إرسال النموذج.
* `onSubmitCapture`: نسخة من `onSubmit` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)

تُطلَق هذه الأحداث فقط للعناصر [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog). وعلى عكس أحداث المتصفح، فإنها تنتشر صعودًا في React:

* [`onCancel`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/cancel_event): دالة [معالج `Event`](#event-handler). تُطلَق عندما يحاول المستخدم إغلاق مربع الحوار.
* `onCancelCapture`: نسخة من `onCancel` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onClose`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/close_event): دالة [معالج `Event`](#event-handler). تُطلَق عند إغلاق مربع الحوار.
* `onCloseCapture`: نسخة من `onClose` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)

تُطلَق هذه الأحداث فقط للعناصر [`<details>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details). وعلى عكس أحداث المتصفح، فإنها تنتشر صعودًا في React:

* [`onToggle`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDetailsElement/toggle_event): دالة [معالج `Event`](#event-handler). تُطلَق عندما يبدّل المستخدم حالة فتح التفاصيل.
* `onToggleCapture`: نسخة من `onToggle` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)

تُطلَق هذه الأحداث للعناصر [`<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img) و[`<iframe>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/iframe) و[`<object>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/object) و[`<embed>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/embed) و[`<link>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link) و[`<image>` في SVG](https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorial/SVG_Image_Tag). وعلى عكس أحداث المتصفح، فإنها تنتشر صعودًا في React:

* `onLoad`: دالة [معالج `Event`](#event-handler). تُطلَق عند تحميل المورد.
* `onLoadCapture`: نسخة من `onLoad` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onError`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/error_event): دالة [معالج `Event`](#event-handler). تُطلَق عند تعذّر تحميل المورد.
* `onErrorCapture`: نسخة من `onError` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)

تُطلَق هذه الأحداث للموارد مثل [`<audio>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/audio) و[`<video>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video). وعلى عكس أحداث المتصفح، فإنها تنتشر صعودًا في React:

* [`onAbort`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/abort_event): دالة [معالج `Event`](#event-handler). تُطلَق عندما لا يكتمل تحميل المورد، لكن ليس بسبب خطأ.
* `onAbortCapture`: نسخة من `onAbort` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onCanPlay`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/canplay_event): دالة [معالج `Event`](#event-handler). تُطلَق عندما تتوفر بيانات كافية لبدء التشغيل، لكنها لا تكفي للتشغيل حتى النهاية دون توقف للتخزين المؤقت.
* `onCanPlayCapture`: نسخة من `onCanPlay` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onCanPlayThrough`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/canplaythrough_event): دالة [معالج `Event`](#event-handler). تُطلَق عندما تتوفر بيانات كافية يُرجَّح معها إمكانية بدء التشغيل دون توقف للتخزين المؤقت حتى النهاية.
* `onCanPlayThroughCapture`: نسخة من `onCanPlayThrough` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onDurationChange`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/durationchange_event): دالة [معالج `Event`](#event-handler). تُطلَق عند تحديث مدة الوسائط.
* `onDurationChangeCapture`: نسخة من `onDurationChange` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onEmptied`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/emptied_event): دالة [معالج `Event`](#event-handler). تُطلَق عندما تصبح الوسائط فارغة.
* `onEmptiedCapture`: نسخة من `onEmptied` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onEncrypted`](https://w3c.github.io/encrypted-media/#dom-evt-encrypted): دالة [معالج `Event`](#event-handler). تُطلَق عندما يصادف المتصفح وسائط مشفّرة.
* `onEncryptedCapture`: نسخة من `onEncrypted` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onEnded`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/ended_event): دالة [معالج `Event`](#event-handler). تُطلَق عندما يتوقف التشغيل لأنه لم يبقَ شيء للتشغيل.
* `onEndedCapture`: نسخة من `onEnded` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onError`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/error_event): دالة [معالج `Event`](#event-handler). تُطلَق عند تعذّر تحميل المورد.
* `onErrorCapture`: نسخة من `onError` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onLoadedData`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/loadeddata_event): دالة [معالج `Event`](#event-handler). تُطلَق عند تحميل إطار التشغيل الحالي.
* `onLoadedDataCapture`: نسخة من `onLoadedData` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onLoadedMetadata`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/loadedmetadata_event): دالة [معالج `Event`](#event-handler). تُطلَق عند تحميل البيانات الوصفية.
* `onLoadedMetadataCapture`: نسخة من `onLoadedMetadata` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onLoadStart`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/loadstart_event): دالة [معالج `Event`](#event-handler). تُطلَق عندما يبدأ المتصفح تحميل المورد.
* `onLoadStartCapture`: نسخة من `onLoadStart` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onPause`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/pause_event): دالة [معالج `Event`](#event-handler). تُطلَق عند إيقاف الوسائط مؤقتًا.
* `onPauseCapture`: نسخة من `onPause` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onPlay`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play_event): دالة [معالج `Event`](#event-handler). تُطلَق عندما لا تعود الوسائط متوقفة مؤقتًا.
* `onPlayCapture`: نسخة من `onPlay` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onPlaying`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/playing_event): دالة [معالج `Event`](#event-handler). تُطلَق عندما تبدأ الوسائط بالتشغيل أو تعاود التشغيل.
* `onPlayingCapture`: نسخة من `onPlaying` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onProgress`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/progress_event): دالة [معالج `Event`](#event-handler). تُطلَق بشكل دوري أثناء تحميل المورد.
* `onProgressCapture`: نسخة من `onProgress` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onRateChange`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/ratechange_event): دالة [معالج `Event`](#event-handler). تُطلَق عند تغيّر سرعة التشغيل.
* `onRateChangeCapture`: نسخة من `onRateChange` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* `onResize`: دالة [معالج `Event`](#event-handler). تُطلَق عند تغيّر حجم الفيديو.
* `onResizeCapture`: نسخة من `onResize` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onSeeked`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/seeked_event): دالة [معالج `Event`](#event-handler). تُطلَق عند اكتمال عملية الانتقال إلى موضع آخر (seek).
* `onSeekedCapture`: نسخة من `onSeeked` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onSeeking`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/seeking_event): دالة [معالج `Event`](#event-handler). تُطلَق عند بدء عملية الانتقال إلى موضع آخر.
* `onSeekingCapture`: نسخة من `onSeeking` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onStalled`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/stalled_event): دالة [معالج `Event`](#event-handler). تُطلَق عندما ينتظر المتصفح البيانات لكن تحميلها يظل متعثرًا.
* `onStalledCapture`: نسخة من `onStalled` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onSuspend`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/suspend_event): دالة [معالج `Event`](#event-handler). تُطلَق عند تعليق تحميل المورد.
* `onSuspendCapture`: نسخة من `onSuspend` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onTimeUpdate`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/timeupdate_event): دالة [معالج `Event`](#event-handler). تُطلَق عند تحديث وقت التشغيل الحالي.
* `onTimeUpdateCapture`: نسخة من `onTimeUpdate` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onVolumeChange`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/volumechange_event): دالة [معالج `Event`](#event-handler). تُطلَق عند تغيّر مستوى الصوت.
* `onVolumeChangeCapture`: نسخة من `onVolumeChange` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)
* [`onWaiting`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/waiting_event): دالة [معالج `Event`](#event-handler). تُطلَق عندما يتوقف التشغيل بسبب نقص مؤقت في البيانات.
* `onWaitingCapture`: نسخة من `onWaiting` تُطلَق في [مرحلة الالتقاط.](/learn/responding-to-events#capture-phase-events)

#### محاذير {/*common-caveats*/}

- لا يمكنك تمرير `children` و`dangerouslySetInnerHTML` معًا في الوقت نفسه.
- بعض الأحداث (event)، مثل `onAbort` و`onLoad`، لا تنتشر صعودًا في المتصفح، لكنها تنتشر صعودًا في React.

---

### دالة `ref` من نوع callback {/*ref-callback*/}

بدلًا من كائن (object) ref (مثل الكائن الذي تُرجعه [`useRef`](/reference/react/useRef#manipulating-the-dom-with-a-ref))، يمكنك تمرير دالة (function) إلى السمة `ref`.

```js
<div ref={(node) => {
  console.log('Attached', node);

  return () => {
    console.log('Clean up', node)
  }
}}>
```

[شاهد مثالًا على استخدام `ref` من نوع callback.](/learn/manipulating-the-dom-with-refs#how-to-manage-a-list-of-refs-using-a-ref-callback)

عندما تُضاف عقدة DOM (DOM node) الخاصة بالعنصر `<div>` إلى الشاشة، سيستدعي React الـ `ref` callback مع عقدة DOM `node` كوسيط (argument). وعندما تُزال عقدة DOM هذه، سيستدعي React دالة التنظيف (cleanup) التي أرجعها الـ callback.

سيستدعي React الـ `ref` callback أيضًا كلما مررت `ref` callback *مختلفًا*. في المثال أعلاه، تكون `(node) => { ... }` دالة مختلفة في كل render. عندما يحدث re-render للـ component، ستُستدعى دالة التنظيف التي أرجعتها الدالة *السابقة*، ثم ستُستدعى الدالة *التالية* مع عقدة DOM. وإذا لم تُرجَع دالة تنظيف، فستُستدعى الدالة *السابقة* مع `null` كوسيط بدلًا من ذلك.

#### المعاملات {/*ref-callback-parameters*/}

* `node`: عقدة DOM (DOM node). سيمرر لك React عقدة DOM عند إرفاق الـ ref. ما لم تمرر مرجع الدالة (function) نفسه إلى الـ `ref` callback في كل render، فسيُنظَّف الـ callback مؤقتًا ويُنشأ من جديد خلال كل re-render للـ component.

<Note>

#### أضاف React 19 دوال تنظيف لدوال `ref` من نوع callback. {/*react-19-added-cleanup-functions-for-ref-callbacks*/}

لدعم التوافق مع الإصدارات السابقة، إذا لم تُرجَع دالة تنظيف (cleanup) من الـ `ref` callback، فسيُستدعى `node` بالقيمة `null` عند فصل `ref`. سيُزال هذا السلوك في إصدار مستقبلي.

</Note>

#### القيمة المُرجعة {/*returns*/}

* **اختياري** `cleanup function`: عند فصل `ref`، سيستدعي React دالة التنظيف (cleanup). وإذا لم يُرجع الـ `ref` callback أي دالة (function)، فسيستدعي React الـ callback مرة أخرى مع `null` كوسيط (argument) عند فصل `ref`. سيُزال هذا السلوك في إصدار مستقبلي.

#### محاذير {/*caveats*/}

* عند تفعيل الـ Strict Mode، سيشغّل React **دورة إعداد وتنظيف إضافية واحدة في بيئة التطوير فقط** قبل أول إعداد فعلي. هذا اختبار إجهاد يضمن أن منطق التنظيف لديك "يعكس" منطق الإعداد وأنه يوقف كل ما يفعله الإعداد أو يتراجع عنه. إذا سبّب ذلك مشكلة، فاكتب دالة التنظيف (cleanup).
* عندما تمرر `ref` callback *مختلفًا*، سيستدعي React دالة التنظيف الخاصة بالـ callback *السابق* إن وُجدت. وإذا لم تُعرَّف دالة تنظيف، فسيُستدعى الـ `ref` callback مع `null` كوسيط (argument). وستُستدعى الدالة *التالية* مع عقدة DOM (DOM node).

---

### كائن حدث React {/*react-event-object*/}

ستتلقى معالجات الأحداث (event handler) لديك *كائن (object) حدث React.* ويُعرف أحيانًا أيضًا باسم "الحدث المصطنع" (synthetic event).

```js
<button onClick={e => {
  console.log(e); // React event object
}} />
```

يتوافق مع المعيار نفسه الذي تتبعه أحداث DOM الأساسية، لكنه يصلح بعض أوجه عدم الاتساق بين المتصفحات.

لا تقابل بعض أحداث React أحداث المتصفح الأصلية مباشرةً. فمثلًا في `onMouseLeave`، سيشير `e.nativeEvent` إلى حدث `mouseout`. هذا التقابل المحدد ليس جزءًا من الـ API العام وقد يتغير مستقبلًا. إذا احتجت لسبب ما إلى حدث المتصفح الأصلي، فاقرأه من `e.nativeEvent`.

#### الخصائص {/*react-event-object-properties*/}

تنفّذ كائنات (object) أحداث React بعض خصائص [`Event`](https://developer.mozilla.org/en-US/docs/Web/API/Event) القياسية:

* [`bubbles`](https://developer.mozilla.org/en-US/docs/Web/API/Event/bubbles): قيمة منطقية (boolean). تُرجع ما إذا كان الحدث (event) ينتشر صعودًا عبر DOM.
* [`cancelable`](https://developer.mozilla.org/en-US/docs/Web/API/Event/cancelable): قيمة منطقية. تُرجع ما إذا كان يمكن إلغاء الحدث.
* [`currentTarget`](https://developer.mozilla.org/en-US/docs/Web/API/Event/currentTarget): عقدة DOM (DOM node). تُرجع العقدة التي أُرفق بها المعالج الحالي في شجرة (tree) React.
* [`defaultPrevented`](https://developer.mozilla.org/en-US/docs/Web/API/Event/defaultPrevented): قيمة منطقية. تُرجع ما إذا كان قد استُدعي `preventDefault`.
* [`eventPhase`](https://developer.mozilla.org/en-US/docs/Web/API/Event/eventPhase): رقم. تُرجع المرحلة التي يمر بها الحدث حاليًا.
* [`isTrusted`](https://developer.mozilla.org/en-US/docs/Web/API/Event/isTrusted): قيمة منطقية. تُرجع ما إذا كان المستخدم هو من بدأ الحدث.
* [`target`](https://developer.mozilla.org/en-US/docs/Web/API/Event/target): عقدة DOM. تُرجع العقدة التي وقع عليها الحدث، وقد تكون ابنًا (child) بعيدًا.
* [`timeStamp`](https://developer.mozilla.org/en-US/docs/Web/API/Event/timeStamp): رقم. تُرجع وقت وقوع الحدث.

بالإضافة إلى ذلك، توفر كائنات أحداث React هذه الخصائص (property):

* `nativeEvent`: كائن [`Event`](https://developer.mozilla.org/en-US/docs/Web/API/Event) في الـ DOM. كائن حدث المتصفح الأصلي.

#### الدوال {/*react-event-object-methods*/}

تنفّذ كائنات (object) أحداث React بعض دوال [`Event`](https://developer.mozilla.org/en-US/docs/Web/API/Event) القياسية:

* [`preventDefault()`](https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault): تمنع إجراء المتصفح الافتراضي للحدث (event).
* [`stopPropagation()`](https://developer.mozilla.org/en-US/docs/Web/API/Event/stopPropagation): توقف انتشار الحدث عبر شجرة (tree) React.

بالإضافة إلى ذلك، توفر كائنات أحداث React هذه الدوال:

* `isDefaultPrevented()`: تُرجع قيمة منطقية (boolean) تشير إلى ما إذا كان قد استُدعي `preventDefault`.
* `isPropagationStopped()`: تُرجع قيمة منطقية تشير إلى ما إذا كان قد استُدعي `stopPropagation`.
* `persist()`: لا تُستخدم مع React DOM. في React Native، استدعها لقراءة خصائص (property) الحدث بعد انتهائه.
* `isPersistent()`: لا تُستخدم مع React DOM. في React Native، تُرجع ما إذا كان قد استُدعي `persist`.

#### محاذير {/*react-event-object-caveats*/}

* تعكس قيم `currentTarget` و`eventPhase` و`target` و`type` القيم التي تتوقعها شيفرة React لديك. في الخلفية، يُرفق React معالجات الأحداث (event handler) عند الجذر (root)، لكن ذلك لا ينعكس في كائنات (object) أحداث React. فمثلًا قد لا يكون `e.currentTarget` هو نفسه `e.nativeEvent.currentTarget` الأصلي. وبالنسبة للأحداث التي عُمل لها polyfill، قد يختلف `e.type` (نوع حدث React) عن `e.nativeEvent.type` (النوع الأصلي).

---

### دالة معالج `AnimationEvent` {/*animationevent-handler*/}

نوع من معالجات الأحداث (event handler) لأحداث [حركات CSS](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Animations/Using_CSS_animations).

```js
<div
  onAnimationStart={e => console.log('onAnimationStart')}
  onAnimationIteration={e => console.log('onAnimationIteration')}
  onAnimationEnd={e => console.log('onAnimationEnd')}
/>
```

#### المعاملات {/*animationevent-handler-parameters*/}

* `e`: [كائن (object) حدث (event) React](#react-event-object) مع هذه الخصائص (property) الإضافية من [`AnimationEvent`](https://developer.mozilla.org/en-US/docs/Web/API/AnimationEvent):
  * [`animationName`](https://developer.mozilla.org/en-US/docs/Web/API/AnimationEvent/animationName)
  * [`elapsedTime`](https://developer.mozilla.org/en-US/docs/Web/API/AnimationEvent/elapsedTime)
  * [`pseudoElement`](https://developer.mozilla.org/en-US/docs/Web/API/AnimationEvent/pseudoElement)

---

### دالة معالج `ClipboardEvent` {/*clipboadevent-handler*/}

نوع من معالجات الأحداث (event handler) لأحداث [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API).

```js
<input
  onCopy={e => console.log('onCopy')}
  onCut={e => console.log('onCut')}
  onPaste={e => console.log('onPaste')}
/>
```

#### المعاملات {/*clipboadevent-handler-parameters*/}

* `e`: [كائن (object) حدث (event) React](#react-event-object) مع هذه الخصائص (property) الإضافية من [`ClipboardEvent`](https://developer.mozilla.org/en-US/docs/Web/API/ClipboardEvent):

  * [`clipboardData`](https://developer.mozilla.org/en-US/docs/Web/API/ClipboardEvent/clipboardData)

---

### دالة معالج `CompositionEvent` {/*compositionevent-handler*/}

نوع من معالجات الأحداث (event handler) لأحداث [محرر طريقة الإدخال (IME)](https://developer.mozilla.org/en-US/docs/Glossary/Input_method_editor).

```js
<input
  onCompositionStart={e => console.log('onCompositionStart')}
  onCompositionUpdate={e => console.log('onCompositionUpdate')}
  onCompositionEnd={e => console.log('onCompositionEnd')}
/>
```

#### المعاملات {/*compositionevent-handler-parameters*/}

* `e`: [كائن (object) حدث (event) React](#react-event-object) مع هذه الخصائص (property) الإضافية من [`CompositionEvent`](https://developer.mozilla.org/en-US/docs/Web/API/CompositionEvent):
  * [`data`](https://developer.mozilla.org/en-US/docs/Web/API/CompositionEvent/data)

---

### دالة معالج `DragEvent` {/*dragevent-handler*/}

نوع من معالجات الأحداث (event handler) لأحداث [HTML Drag and Drop API](https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API).

```js
<>
  <div
    draggable={true}
    onDragStart={e => console.log('onDragStart')}
    onDragEnd={e => console.log('onDragEnd')}
  >
    Drag source
  </div>

  <div
    onDragEnter={e => console.log('onDragEnter')}
    onDragLeave={e => console.log('onDragLeave')}
    onDragOver={e => { e.preventDefault(); console.log('onDragOver'); }}
    onDrop={e => console.log('onDrop')}
  >
    Drop target
  </div>
</>
```

#### المعاملات {/*dragevent-handler-parameters*/}

* `e`: [كائن (object) حدث (event) React](#react-event-object) مع هذه الخصائص (property) الإضافية من [`DragEvent`](https://developer.mozilla.org/en-US/docs/Web/API/DragEvent):
  * [`dataTransfer`](https://developer.mozilla.org/en-US/docs/Web/API/DragEvent/dataTransfer)

  ويتضمن أيضًا خصائص [`MouseEvent`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent) الموروثة:

  * [`altKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/altKey)
  * [`button`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/button)
  * [`buttons`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/buttons)
  * [`ctrlKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/ctrlKey)
  * [`clientX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientX)
  * [`clientY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientY)
  * [`getModifierState(key)`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/getModifierState)
  * [`metaKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/metaKey)
  * [`movementX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementX)
  * [`movementY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementY)
  * [`pageX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/pageX)
  * [`pageY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/pageY)
  * [`relatedTarget`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/relatedTarget)
  * [`screenX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/screenX)
  * [`screenY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/screenY)
  * [`shiftKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/shiftKey)

  ويتضمن أيضًا خصائص [`UIEvent`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent) الموروثة:

  * [`detail`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/detail)
  * [`view`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/view)

---

### دالة معالج `FocusEvent` {/*focusevent-handler*/}

نوع من معالجات الأحداث (event handler) لأحداث التركيز.

```js
<input
  onFocus={e => console.log('onFocus')}
  onBlur={e => console.log('onBlur')}
/>
```

[شاهد مثالًا.](#handling-focus-events)

#### المعاملات {/*focusevent-handler-parameters*/}

* `e`: [كائن (object) حدث (event) React](#react-event-object) مع هذه الخصائص (property) الإضافية من [`FocusEvent`](https://developer.mozilla.org/en-US/docs/Web/API/FocusEvent):
  * [`relatedTarget`](https://developer.mozilla.org/en-US/docs/Web/API/FocusEvent/relatedTarget)

  ويتضمن أيضًا خصائص [`UIEvent`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent) الموروثة:

  * [`detail`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/detail)
  * [`view`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/view)

---

### دالة معالج `Event` {/*event-handler*/}

نوع من معالجات الأحداث (event handler) للأحداث العامة.

#### المعاملات {/*event-handler-parameters*/}

* `e`: [كائن (object) حدث (event) React](#react-event-object) بلا خصائص (property) إضافية.

---

### دالة معالج `InputEvent` {/*inputevent-handler*/}

نوع من معالجات الأحداث (event handler) للحدث `onBeforeInput`.

```js
<input onBeforeInput={e => console.log('onBeforeInput')} />
```

#### المعاملات {/*inputevent-handler-parameters*/}

* `e`: [كائن (object) حدث (event) React](#react-event-object) مع هذه الخصائص (property) الإضافية من [`InputEvent`](https://developer.mozilla.org/en-US/docs/Web/API/InputEvent):
  * [`data`](https://developer.mozilla.org/en-US/docs/Web/API/InputEvent/data)

---

### دالة معالج `KeyboardEvent` {/*keyboardevent-handler*/}

نوع من معالجات الأحداث (event handler) لأحداث لوحة المفاتيح.

```js
<input
  onKeyDown={e => console.log('onKeyDown')}
  onKeyUp={e => console.log('onKeyUp')}
/>
```

[شاهد مثالًا.](#handling-keyboard-events)

#### المعاملات {/*keyboardevent-handler-parameters*/}

* `e`: [كائن (object) حدث (event) React](#react-event-object) مع هذه الخصائص (property) الإضافية من [`KeyboardEvent`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent):
  * [`altKey`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/altKey)
  * [`charCode`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/charCode)
  * [`code`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code)
  * [`ctrlKey`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/ctrlKey)
  * [`getModifierState(key)`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/getModifierState)
  * [`key`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key)
  * [`keyCode`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/keyCode)
  * [`locale`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/locale)
  * [`metaKey`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/metaKey)
  * [`location`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/location)
  * [`repeat`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/repeat)
  * [`shiftKey`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/shiftKey)
  * [`which`](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/which)

  ويتضمن أيضًا خصائص [`UIEvent`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent) الموروثة:

  * [`detail`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/detail)
  * [`view`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/view)

---

### دالة معالج `MouseEvent` {/*mouseevent-handler*/}

نوع من معالجات الأحداث (event handler) لأحداث الفأرة.

```js
<div
  onClick={e => console.log('onClick')}
  onMouseEnter={e => console.log('onMouseEnter')}
  onMouseOver={e => console.log('onMouseOver')}
  onMouseDown={e => console.log('onMouseDown')}
  onMouseUp={e => console.log('onMouseUp')}
  onMouseLeave={e => console.log('onMouseLeave')}
/>
```

[شاهد مثالًا.](#handling-mouse-events)

#### المعاملات {/*mouseevent-handler-parameters*/}

* `e`: [كائن (object) حدث (event) React](#react-event-object) مع هذه الخصائص (property) الإضافية من [`MouseEvent`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent):
  * [`altKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/altKey)
  * [`button`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/button)
  * [`buttons`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/buttons)
  * [`ctrlKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/ctrlKey)
  * [`clientX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientX)
  * [`clientY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientY)
  * [`getModifierState(key)`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/getModifierState)
  * [`metaKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/metaKey)
  * [`movementX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementX)
  * [`movementY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementY)
  * [`pageX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/pageX)
  * [`pageY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/pageY)
  * [`relatedTarget`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/relatedTarget)
  * [`screenX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/screenX)
  * [`screenY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/screenY)
  * [`shiftKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/shiftKey)

  ويتضمن أيضًا خصائص [`UIEvent`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent) الموروثة:

  * [`detail`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/detail)
  * [`view`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/view)

---

### دالة معالج `PointerEvent` {/*pointerevent-handler*/}

نوع من معالجات الأحداث (event handler) لـ[أحداث المؤشر.](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)

```js
<div
  onPointerEnter={e => console.log('onPointerEnter')}
  onPointerMove={e => console.log('onPointerMove')}
  onPointerDown={e => console.log('onPointerDown')}
  onPointerUp={e => console.log('onPointerUp')}
  onPointerLeave={e => console.log('onPointerLeave')}
/>
```

[شاهد مثالًا.](#handling-pointer-events)

#### المعاملات {/*pointerevent-handler-parameters*/}

* `e`: [كائن (object) حدث (event) React](#react-event-object) مع هذه الخصائص (property) الإضافية من [`PointerEvent`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent):
  * [`height`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/height)
  * [`isPrimary`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/isPrimary)
  * [`pointerId`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/pointerId)
  * [`pointerType`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/pointerType)
  * [`pressure`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/pressure)
  * [`tangentialPressure`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/tangentialPressure)
  * [`tiltX`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/tiltX)
  * [`tiltY`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/tiltY)
  * [`twist`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/twist)
  * [`width`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/width)

  ويتضمن أيضًا خصائص [`MouseEvent`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent) الموروثة:

  * [`altKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/altKey)
  * [`button`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/button)
  * [`buttons`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/buttons)
  * [`ctrlKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/ctrlKey)
  * [`clientX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientX)
  * [`clientY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientY)
  * [`getModifierState(key)`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/getModifierState)
  * [`metaKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/metaKey)
  * [`movementX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementX)
  * [`movementY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementY)
  * [`pageX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/pageX)
  * [`pageY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/pageY)
  * [`relatedTarget`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/relatedTarget)
  * [`screenX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/screenX)
  * [`screenY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/screenY)
  * [`shiftKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/shiftKey)

  ويتضمن أيضًا خصائص [`UIEvent`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent) الموروثة:

  * [`detail`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/detail)
  * [`view`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/view)

---

### دالة معالج `TouchEvent` {/*touchevent-handler*/}

نوع من معالجات الأحداث (event handler) لـ[أحداث اللمس.](https://developer.mozilla.org/en-US/docs/Web/API/Touch_events)

```js
<div
  onTouchStart={e => console.log('onTouchStart')}
  onTouchMove={e => console.log('onTouchMove')}
  onTouchEnd={e => console.log('onTouchEnd')}
  onTouchCancel={e => console.log('onTouchCancel')}
/>
```

#### المعاملات {/*touchevent-handler-parameters*/}

* `e`: [كائن (object) حدث (event) React](#react-event-object) مع هذه الخصائص (property) الإضافية من [`TouchEvent`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent):
  * [`altKey`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent/altKey)
  * [`ctrlKey`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent/ctrlKey)
  * [`changedTouches`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent/changedTouches)
  * [`getModifierState(key)`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent/getModifierState)
  * [`metaKey`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent/metaKey)
  * [`shiftKey`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent/shiftKey)
  * [`touches`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent/touches)
  * [`targetTouches`](https://developer.mozilla.org/en-US/docs/Web/API/TouchEvent/targetTouches)

  ويتضمن أيضًا خصائص [`UIEvent`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent) الموروثة:

  * [`detail`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/detail)
  * [`view`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/view)

---

### دالة معالج `TransitionEvent` {/*transitionevent-handler*/}

نوع من معالجات الأحداث (event handler) لأحداث انتقالات (transition) CSS.

```js
<div
  onTransitionEnd={e => console.log('onTransitionEnd')}
/>
```

#### المعاملات {/*transitionevent-handler-parameters*/}

* `e`: [كائن (object) حدث (event) React](#react-event-object) مع هذه الخصائص (property) الإضافية من [`TransitionEvent`](https://developer.mozilla.org/en-US/docs/Web/API/TransitionEvent):
  * [`elapsedTime`](https://developer.mozilla.org/en-US/docs/Web/API/TransitionEvent/elapsedTime)
  * [`propertyName`](https://developer.mozilla.org/en-US/docs/Web/API/TransitionEvent/propertyName)
  * [`pseudoElement`](https://developer.mozilla.org/en-US/docs/Web/API/TransitionEvent/pseudoElement)

---

### دالة معالج `UIEvent` {/*uievent-handler*/}

نوع من معالجات الأحداث (event handler) لأحداث واجهة المستخدم العامة.

```js
<div
  onScroll={e => console.log('onScroll')}
/>
```

#### المعاملات {/*uievent-handler-parameters*/}

* `e`: [كائن (object) حدث (event) React](#react-event-object) مع هذه الخصائص (property) الإضافية من [`UIEvent`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent):
  * [`detail`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/detail)
  * [`view`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/view)

---

### دالة معالج `WheelEvent` {/*wheelevent-handler*/}

نوع من معالجات الأحداث (event handler) للحدث `onWheel`.

```js
<div
  onWheel={e => console.log('onWheel')}
/>
```

#### المعاملات {/*wheelevent-handler-parameters*/}

* `e`: [كائن (object) حدث (event) React](#react-event-object) مع هذه الخصائص (property) الإضافية من [`WheelEvent`](https://developer.mozilla.org/en-US/docs/Web/API/WheelEvent):
  * [`deltaMode`](https://developer.mozilla.org/en-US/docs/Web/API/WheelEvent/deltaMode)
  * [`deltaX`](https://developer.mozilla.org/en-US/docs/Web/API/WheelEvent/deltaX)
  * [`deltaY`](https://developer.mozilla.org/en-US/docs/Web/API/WheelEvent/deltaY)
  * [`deltaZ`](https://developer.mozilla.org/en-US/docs/Web/API/WheelEvent/deltaZ)


  ويتضمن أيضًا خصائص [`MouseEvent`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent) الموروثة:

  * [`altKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/altKey)
  * [`button`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/button)
  * [`buttons`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/buttons)
  * [`ctrlKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/ctrlKey)
  * [`clientX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientX)
  * [`clientY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientY)
  * [`getModifierState(key)`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/getModifierState)
  * [`metaKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/metaKey)
  * [`movementX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementX)
  * [`movementY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementY)
  * [`pageX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/pageX)
  * [`pageY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/pageY)
  * [`relatedTarget`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/relatedTarget)
  * [`screenX`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/screenX)
  * [`screenY`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/screenY)
  * [`shiftKey`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/shiftKey)

  ويتضمن أيضًا خصائص [`UIEvent`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent) الموروثة:

  * [`detail`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/detail)
  * [`view`](https://developer.mozilla.org/en-US/docs/Web/API/UIEvent/view)

---

## الاستخدام {/*usage*/}

### تطبيق أنماط CSS {/*applying-css-styles*/}

في React، تحدد فئة CSS باستخدام [`className`.](https://developer.mozilla.org/en-US/docs/Web/API/Element/className) وهي تعمل مثل السمة `class` في HTML:

```js
<img className="avatar" />
```

ثم تكتب قواعد CSS الخاصة بها في ملف CSS منفصل:

```css
/* In your CSS */
.avatar {
  border-radius: 50%;
}
```

لا يفرض React طريقة معينة لإضافة ملفات CSS. في أبسط الحالات، ستضيف وسم [`<link>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link) إلى HTML الخاص بك. وإذا كنت تستخدم أداة بناء أو إطار عمل (framework)، فراجع الوثائق الخاصة بذلك لتعرف كيف تضيف ملف CSS إلى مشروعك.

أحيانًا تعتمد قيم الأنماط على البيانات. استخدم السمة `style` لتمرير بعض الأنماط ديناميكيًا:

```js {3-6}
<img
  className="avatar"
  style={{
    width: user.imageSize,
    height: user.imageSize
  }}
/>
```


في المثال أعلاه، `style={{}}` ليست صياغة (syntax) خاصة، بل هي كائن `{}` عادي داخل [أقواس JSX المعقوفة](/learn/javascript-in-jsx-with-curly-braces) في `style={ }`. نوصي باستخدام السمة `style` فقط عندما تعتمد أنماطك على متغيرات (variable) JavaScript.

<Sandpack>

```js src/App.js
import Avatar from './Avatar.js';

const user = {
  name: 'Hedy Lamarr',
  imageUrl: 'https://react.dev/images/docs/scientists/yXOvdOSs.jpg',
  imageSize: 90,
};

export default function App() {
  return <Avatar user={user} />;
}
```

```js src/Avatar.js active
export default function Avatar({ user }) {
  return (
    <img
      src={user.imageUrl}
      alt={'Photo of ' + user.name}
      className="avatar"
      style={{
        width: user.imageSize,
        height: user.imageSize
      }}
    />
  );
}
```

```css src/styles.css
.avatar {
  border-radius: 50%;
}
```

</Sandpack>

<DeepDive>

#### كيف تطبّق عدة فئات CSS بشكل شرطي؟ {/*how-to-apply-multiple-css-classes-conditionally*/}

لتطبيق فئات CSS بشكل شرطي، عليك إنشاء السلسلة النصية `className` بنفسك باستخدام JavaScript.

فمثلًا، ستنتج `className={'row ' + (isSelected ? 'selected': '')}` إما `className="row"` أو `className="row selected"` بحسب ما إذا كانت `isSelected` تساوي `true`.

ولجعل ذلك أكثر قابلية للقراءة، يمكنك استخدام مكتبة مساعدة صغيرة مثل [`classnames`:](https://github.com/JedWatson/classnames)

```js
import cn from 'classnames';

function Row({ isSelected }) {
  return (
    <div className={cn('row', isSelected && 'selected')}>
      ...
    </div>
  );
}
```

وهي مريحة بشكل خاص إذا كانت لديك عدة فئات شرطية:

```js
import cn from 'classnames';

function Row({ isSelected, size }) {
  return (
    <div className={cn('row', {
      selected: isSelected,
      large: size === 'large',
      small: size === 'small',
    })}>
      ...
    </div>
  );
}
```

</DeepDive>

---

### التعامل مع عقدة DOM باستخدام ref {/*manipulating-a-dom-node-with-a-ref*/}

أحيانًا ستحتاج إلى الحصول على عقدة DOM (DOM node) في المتصفح المرتبطة بوسم في JSX. فمثلًا، إذا أردت نقل التركيز إلى `<input>` عند النقر على زر، فعليك استدعاء [`focus()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus) على عقدة DOM الخاصة بـ`<input>` في المتصفح.

للحصول على عقدة DOM في المتصفح لوسم ما، [صرّح عن ref](/reference/react/useRef) ومرّره إلى ذلك الوسم في السمة `ref`:

```js {7}
import { useRef } from 'react';

export default function Form() {
  const inputRef = useRef(null);
  // ...
  return (
    <input ref={inputRef} />
    // ...
```

سيضع React عقدة DOM في `inputRef.current` بعد عرضها على الشاشة.

<Sandpack>

```js
import { useRef } from 'react';

export default function Form() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();
  }

  return (
    <>
      <input ref={inputRef} />
      <button onClick={handleClick}>
        Focus the input
      </button>
    </>
  );
}
```

</Sandpack>

اقرأ المزيد عن [التعامل مع الـ DOM باستخدام الـ refs](/learn/manipulating-the-dom-with-refs) و[اطّلع على المزيد من الأمثلة.](/reference/react/useRef#usage)

وفي حالات الاستخدام الأكثر تقدمًا، تقبل السمة `ref` أيضًا دالة (function) [callback.](#ref-callback)

---

### ضبط HTML الداخلي بطريقة خطرة {/*dangerously-setting-the-inner-html*/}

يمكنك تمرير سلسلة (string) HTML خام أو قيمة [`TrustedHTML`](https://developer.mozilla.org/en-US/docs/Web/API/TrustedHTML) إلى عنصر (element) كما يلي:

```js
const markup = { __html: '<p>some raw html</p>' };
return <div dangerouslySetInnerHTML={markup} />;
```

**هذا أمر خطير. كما هو الحال مع الخاصية (property) الأساسية [`innerHTML`](https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML) في الـ DOM، يجب أن تتوخى أقصى درجات الحذر! ما لم يأتِ الترميز (markup) من مصدر موثوق تمامًا، فمن السهل جدًا أن تتسبب بثغرة [XSS](https://en.wikipedia.org/wiki/Cross-site_scripting) بهذه الطريقة.**

إذا كان موقعك يفرض [Trusted Types](https://developer.mozilla.org/en-US/docs/Web/API/Trusted_Types_API)، فمرر قيمة `TrustedHTML` أنشأتها سياسة الأمان لديك كقيمة لـ`__html`. يمرر React القيمة إلى المتصفح دون تحويلها إلى سلسلة نصية، ما يتيح للمتصفح التحقق منها. وما يزال على سياستك أن تضمن أن أي مدخلات استُخدمت في إنشاء القيمة موثوقة ومعقَّمة.

فمثلًا، إذا كنت تستخدم مكتبة Markdown تحوّل Markdown إلى HTML، وكنت تثق بأن المحلل فيها خالٍ من الأخطاء، ولا يرى المستخدم سوى ما أدخله بنفسه، فيمكنك عرض HTML الناتج هكذا:

<Sandpack>

```js
import { useState } from 'react';
import MarkdownPreview from './MarkdownPreview.js';

export default function MarkdownEditor() {
  const [postContent, setPostContent] = useState('_Hello,_ **Markdown**!');
  return (
    <>
      <label>
        Enter some markdown:
        <textarea
          value={postContent}
          onChange={e => setPostContent(e.target.value)}
        />
      </label>
      <hr />
      <MarkdownPreview markdown={postContent} />
    </>
  );
}
```

```js src/MarkdownPreview.js active
import { Remarkable } from 'remarkable';

const md = new Remarkable();

function renderMarkdownToHTML(markdown) {
  // This is ONLY safe because the output HTML
  // is shown to the same user, and because you
  // trust this Markdown parser to not have bugs.
  const renderedHTML = md.render(markdown);
  return {__html: renderedHTML};
}

export default function MarkdownPreview({ markdown }) {
  const markup = renderMarkdownToHTML(markdown);
  return <div dangerouslySetInnerHTML={markup} />;
}
```

```json package.json
{
  "dependencies": {
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "remarkable": "2.0.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```css
textarea { display: block; margin-top: 5px; margin-bottom: 10px; }
```

</Sandpack>

يجب إنشاء الكائن `{__html}` في أقرب مكان ممكن من موضع توليد HTML، كما يفعل المثال أعلاه في الدالة `renderMarkdownToHTML`. يضمن ذلك أن كل HTML الخام المستخدم في شيفرتك موسوم بوضوح على هذا النحو، وأن المتغيرات (variable) التي تتوقع أن تحتوي على HTML فقط هي التي تُمرَّر إلى `dangerouslySetInnerHTML`. لا يُنصح بإنشاء الكائن (object) مباشرةً في موضعه مثل `<div dangerouslySetInnerHTML={{__html: markup}} />`.

ولترى لماذا يُعدّ عرض أي HTML دون تحقق أمرًا خطيرًا، استبدل الشيفرة أعلاه بهذه:

```js {1-4,7,8}
const post = {
  // Imagine this content is stored in the database.
  content: `<img src="" onerror='alert("you were hacked")'>`
};

export default function MarkdownPreview() {
  // 🔴 SECURITY HOLE: passing untrusted input to dangerouslySetInnerHTML
  const markup = { __html: post.content };
  return <div dangerouslySetInnerHTML={markup} />;
}
```

ستعمل الشيفرة المضمّنة في HTML. يمكن للمخترق استغلال هذه الثغرة الأمنية لسرقة معلومات المستخدمين أو لتنفيذ إجراءات نيابةً عنهم. **لا تستخدم `dangerouslySetInnerHTML` إلا مع بيانات موثوقة ومعقَّمة.**

---

### التعامل مع أحداث الفأرة {/*handling-mouse-events*/}

يعرض هذا المثال بعض [أحداث (event) الفأرة](#mouseevent-handler) الشائعة ومتى تُطلَق.

<Sandpack>

```js
export default function MouseExample() {
  return (
    <div
      onMouseEnter={e => console.log('onMouseEnter (parent)')}
      onMouseLeave={e => console.log('onMouseLeave (parent)')}
    >
      <button
        onClick={e => console.log('onClick (first button)')}
        onMouseDown={e => console.log('onMouseDown (first button)')}
        onMouseEnter={e => console.log('onMouseEnter (first button)')}
        onMouseLeave={e => console.log('onMouseLeave (first button)')}
        onMouseOver={e => console.log('onMouseOver (first button)')}
        onMouseUp={e => console.log('onMouseUp (first button)')}
      >
        First button
      </button>
      <button
        onClick={e => console.log('onClick (second button)')}
        onMouseDown={e => console.log('onMouseDown (second button)')}
        onMouseEnter={e => console.log('onMouseEnter (second button)')}
        onMouseLeave={e => console.log('onMouseLeave (second button)')}
        onMouseOver={e => console.log('onMouseOver (second button)')}
        onMouseUp={e => console.log('onMouseUp (second button)')}
      >
        Second button
      </button>
    </div>
  );
}
```

```css
label { display: block; }
input { margin-left: 10px; }
```

</Sandpack>

---

### التعامل مع أحداث المؤشر {/*handling-pointer-events*/}

يعرض هذا المثال بعض [أحداث (event) المؤشر](#pointerevent-handler) الشائعة ومتى تُطلَق.

<Sandpack>

```js
export default function PointerExample() {
  return (
    <div
      onPointerEnter={e => console.log('onPointerEnter (parent)')}
      onPointerLeave={e => console.log('onPointerLeave (parent)')}
      style={{ padding: 20, backgroundColor: '#ddd' }}
    >
      <div
        onPointerDown={e => console.log('onPointerDown (first child)')}
        onPointerEnter={e => console.log('onPointerEnter (first child)')}
        onPointerLeave={e => console.log('onPointerLeave (first child)')}
        onPointerMove={e => console.log('onPointerMove (first child)')}
        onPointerUp={e => console.log('onPointerUp (first child)')}
        style={{ padding: 20, backgroundColor: 'lightyellow' }}
      >
        First child
      </div>
      <div
        onPointerDown={e => console.log('onPointerDown (second child)')}
        onPointerEnter={e => console.log('onPointerEnter (second child)')}
        onPointerLeave={e => console.log('onPointerLeave (second child)')}
        onPointerMove={e => console.log('onPointerMove (second child)')}
        onPointerUp={e => console.log('onPointerUp (second child)')}
        style={{ padding: 20, backgroundColor: 'lightblue' }}
      >
        Second child
      </div>
    </div>
  );
}
```

```css
label { display: block; }
input { margin-left: 10px; }
```

</Sandpack>

---

### التعامل مع أحداث التركيز {/*handling-focus-events*/}

في React، [أحداث (event) التركيز](#focusevent-handler) تنتشر صعودًا. يمكنك استخدام `currentTarget` و`relatedTarget` للتمييز بين ما إذا كانت أحداث التركيز أو فقدانه قد بدأت من خارج العنصر (element) الأب (parent). يوضح المثال كيفية اكتشاف التركيز على ابن (child)، والتركيز على العنصر الأب، وكيفية اكتشاف دخول التركيز إلى الشجرة الفرعية كلها أو خروجه منها.

<Sandpack>

```js
export default function FocusExample() {
  return (
    <div
      tabIndex={1}
      onFocus={(e) => {
        if (e.currentTarget === e.target) {
          console.log('focused parent');
        } else {
          console.log('focused child', e.target.name);
        }
        if (!e.currentTarget.contains(e.relatedTarget)) {
          // Not triggered when swapping focus between children
          console.log('focus entered parent');
        }
      }}
      onBlur={(e) => {
        if (e.currentTarget === e.target) {
          console.log('unfocused parent');
        } else {
          console.log('unfocused child', e.target.name);
        }
        if (!e.currentTarget.contains(e.relatedTarget)) {
          // Not triggered when swapping focus between children
          console.log('focus left parent');
        }
      }}
    >
      <label>
        First name:
        <input name="firstName" />
      </label>
      <label>
        Last name:
        <input name="lastName" />
      </label>
    </div>
  );
}
```

```css
label { display: block; }
input { margin-left: 10px; }
```

</Sandpack>

---

### التعامل مع أحداث لوحة المفاتيح {/*handling-keyboard-events*/}

يعرض هذا المثال بعض [أحداث (event) لوحة المفاتيح](#keyboardevent-handler) الشائعة ومتى تُطلَق.

<Sandpack>

```js
export default function KeyboardExample() {
  return (
    <label>
      First name:
      <input
        name="firstName"
        onKeyDown={e => console.log('onKeyDown:', e.key, e.code)}
        onKeyUp={e => console.log('onKeyUp:', e.key, e.code)}
      />
    </label>
  );
}
```

```css
label { display: block; }
input { margin-left: 10px; }
```

</Sandpack>
