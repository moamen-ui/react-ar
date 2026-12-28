# Arabic React docs: rules and terms
Clear, simple Modern Standard Arabic for developers; sentence by sentence, not word for word; nothing left out, added or shortened. The reader is addressed as «يمكنك / استخدم» (masculine singular). React is masculine: يعرض React. Western digits, Arabic punctuation (، ؛ ؟), tanween ًا (دائمًا), no invisible direction marks.
**Keep exactly:** lines ⟦CODE n⟧ (each on its own line, same order), inline `code`, link targets, heading ids {/*...*/}, JSX tags (<Intro>, <YouWillLearn>, <Pitfall>, <DeepDive>, <Recipes>, <Challenges>, <Hint>, <Solution>, <Diagram …>) and their attributes except the visible texts title="", alt="", description="", titleText="", front matter keys (translate the value of title:, not of canary/version), names of React APIs, products and people, `// ✅`-like signs. Same headings, lists, tables, blank lines.
A term's first use on a page has the English in parentheses; later Arabic only.

| English | Arabic |
|---|---|
| component | مكوّن، مكوّنات |
| props, prop | الخصائص (props)، خاصية |
| state | الحالة |
| Hook, custom Hook | خطّاف، خطّافات؛ خطّاف مخصص |
| Effect (capital E), side effect | تأثير (Effect)، تأثيرات؛ أثر جانبي |
| render, re-render, initial render | يصيّر، التصيير؛ إعادة التصيير؛ التصيير الأول |
| commit | الالتزام (commit) |
| mount / unmount | التركيب / الإزالة (unmount) |
| ref | مرجع (ref)، مراجع |
| reducer, action, dispatch | مخفِّض (reducer)، إجراء (action)، يرسل (dispatch) |
| context, provider, consumer | السياق (context)، مزوّد، مستهلك |
| memoize, memoization, cache | يحفظ النتيجة، حفظ النتائج (memoization)، ذاكرة التخزين المؤقت |
| event, event handler | حدث، معالج الحدث |
| pure, purity | نقي، النقاء |
| mutate, mutation, immutable | يعدّل مباشرةً، التعديل المباشر (mutation)، غير قابل للتغيير |
| array, object, function, variable | مصفوفة، كائن، دالة، متغير |
| argument / parameter | وسيط / معامل |
| return | يُرجع |
| dependency, dependency array | تبعية، تبعيات، مصفوفة التبعيات |
| cleanup function | دالة التنظيف |
| setup function | دالة الإعداد |
| set function, updater | دالة الضبط، دالة التحديث (updater) |
| batching | التجميع (batching) |
| snapshot | لقطة |
| queue | قائمة الانتظار |
| lifting state up | رفع الحالة للأعلى |
| controlled / uncontrolled | متحكَّم به / غير متحكَّم به |
| conditional rendering | التصيير الشرطي |
| key | مفتاح (key) |
| tree, parent, child, sibling | شجرة، أب، ابن، شقيق |
| DOM node, browser DOM | عقدة DOM |
| portal | بوابة (portal) |
| Suspense, fallback | Suspense، المحتوى البديل (fallback) |
| transition | انتقال (Transition) |
| Server / Client Components | مكوّنات الخادم / مكوّنات العميل |
| Server Functions, directive | دوال الخادم، توجيه (directive) |
| hydrate, hydration | الترطيب (hydration) |
| streaming | البثّ |
| Error Boundary | حدّ الخطأ (Error Boundary) |
| throw | يرمي |
| compiler, compile | المصرِّف، التصريف |
| build tool, bundler, framework | أداة البناء، أداة التحزيم، إطار العمل |
| deprecated, experimental, canary | مهمل، تجريبي، Canary |
| caveats; pitfall; troubleshooting; usage; reference | محاذير؛ مأزق؛ استكشاف الأخطاء وإصلاحها؛ الاستخدام؛ المرجع |
| debug | تصحيح الأخطاء |
| challenge, hint, solution | تحدٍّ، تلميح، حل |
| recap / You will learn | خلاصة / ستتعلم |
| markup, syntax | الترميز، الصياغة |
| default | الافتراضي |
| hard-coded | مكتوب مباشرةً في الشيفرة |
| code | الشيفرة |
| walkthrough / deep dive | شرح مفصّل / نظرة أعمق |

Fixed headings of the reference pages: Reference = المرجع; Parameters = المعاملات; Returns = القيمة المُرجعة; Caveats = محاذير; Usage = الاستخدام; Troubleshooting = استكشاف الأخطاء وإصلاحها; Props = الخصائص.
