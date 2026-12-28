<div dir="rtl">

# React بالعربية

ترجمة عربية **غير رسمية** لتوثيق React المنشور على [react.dev](https://react.dev/).

**الموقع:** https://moamen-ui.github.io/react-ar/

هذا المشروع مستقل، ولا يتبع Meta ولا مؤسسة React (React Foundation)، ولم تعتمده أي منهما.

## عن الترجمة

- تُرجم المحتوى إلى العربية ورُوجع **بأدوات الذكاء الاصطناعي**، فقد تجد فيه أخطاء. عند الشك، ارجع إلى الأصل الإنجليزي.
- النص الأصلي من react.dev، من إعداد Meta والمساهمين، والترجمة مبنية على الإصدار [`3d9862b`](https://github.com/reactjs/react.dev/commit/3d9862bce9612a3aefb110d6e1f623e907e8bce2) من مستودعه.
- انطلقت 35 صفحة من ترجمة المجتمع [reactjs/ar.react.dev](https://github.com/reactjs/ar.react.dev)، ثم أُعيدت صياغة معظم نصها ليطابق النص الإنجليزي الحالي. شكرًا لكل من ساهم فيها.
- منشورات المدونة نفسها باقية بالإنجليزية.
- المصطلحات المعتمدة في [TERMS.md](TERMS.md).

## وجدت خطأ؟

افتح [بلاغًا في هذا المستودع](https://github.com/moamen-ui/react-ar/issues)، واذكر رابط الصفحة والجملة، والصياغة التي تقترحها إن وُجدت. للمساهمة بتعديل، اقرأ [CONTRIBUTING.md](CONTRIBUTING.md).

أما أخطاء النص الإنجليزي الأصلي فمكانها [مستودع react.dev](https://github.com/reactjs/react.dev).

## تشغيل الموقع وبناؤه

تحتاج إلى Node.js 24 أو أحدث، وYarn 1.

</div>

```bash
yarn                  # install the dependencies
yarn dev              # development server
npm run build:pages   # static site in ./out, with search and an address check
```

<div dir="rtl">

يُبنى الموقع ليعمل من المجلد `/react-ar`. لتغييره اضبط متغير البيئة `BASE_PATH`، ولتغيير النطاق اضبط `SITE_ORIGIN`.

## الترخيص

- **التوثيق وترجمته:** [CC BY 4.0](LICENSE-DOCS.md). المحتوى الأصلي من Meta والمساهمين، والتغيير هو ترجمته إلى العربية.
- **شيفرة الموقع:** مأخوذة من مستودع react.dev مع تعديلات للعربية والاتجاه من اليمين إلى اليسار. إشعارات الحقوق الأصلية باقية في ملفاتها.
- **خط ثمانية (Thmanyah Sans):** ملك لـ[ثمانية](https://font.thmanyah.com/) وله ترخيصه الخاص، ونستخدمه هنا بإذن. **لا يشمله ترخيص هذا المستودع**، فلا تأخذ ملفاته من هنا، بل من موقعه الرسمي.
- اسم React وشعاره ملك لأصحابهما، ويُستخدمان هنا للدلالة على موضوع التوثيق فقط.

من إعداد مشروع [تعريب](https://github.com/moamen-ui/taareeb).

</div>

---

## In English

An **unofficial** Arabic translation of the React documentation ([react.dev](https://react.dev/)), published at https://moamen-ui.github.io/react-ar/. It is not affiliated with or endorsed by Meta or the React Foundation.

- **Translation:** made and checked with AI tools, from upstream commit `3d9862b`. 35 pages started from the community translation [reactjs/ar.react.dev](https://github.com/reactjs/ar.react.dev) and were then largely rewritten against the current English text. Blog posts are still in English.
- **Licence:** the original documentation is by Meta and contributors, under [CC BY 4.0](LICENSE-DOCS.md); the translation is under the same licence.
- **Typeface:** Thmanyah Sans belongs to [Thmanyah](https://font.thmanyah.com/) and has its own licence. It is used here with permission and is **not** covered by this repository's licence. Do not take the font files from here.
- **Build:** Node.js 24+, `yarn`, then `npm run build:pages` (output in `./out`).
- **Mistakes:** please [open an issue](https://github.com/moamen-ui/react-ar/issues).

Made by [Taareeb](https://github.com/moamen-ui/taareeb).
