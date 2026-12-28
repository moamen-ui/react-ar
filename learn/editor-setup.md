---
title: إعداد المحرر
---

<Intro>

يمكن للمحرر المُعدّ جيدًا أن يجعل الشيفرة أوضح في القراءة وأسرع في الكتابة. بل يمكنه أن يساعدك على اكتشاف الأخطاء أثناء كتابتها! إذا كانت هذه أول مرة تُعدّ فيها محررًا، أو كنت تريد تحسين محررك الحالي، فلدينا بعض التوصيات.

</Intro>

<YouWillLearn>

* ما المحررات الأكثر شيوعًا
* كيفية تنسيق شيفرتك تلقائيًا

</YouWillLearn>

## محررك {/*your-editor*/}

[VS Code](https://code.visualstudio.com/) من أكثر المحررات استخدامًا اليوم. لديه متجر كبير من الإضافات، ويتكامل جيدًا مع الخدمات الشائعة مثل GitHub. ويمكن أيضًا إضافة معظم الميزات المذكورة أدناه إلى VS Code على شكل إضافات، مما يجعله قابلًا للتخصيص إلى حد كبير!

ومن محررات النصوص الشائعة الأخرى في مجتمع React:

* [WebStorm](https://www.jetbrains.com/webstorm/) بيئة تطوير متكاملة مصممة خصيصًا لـ JavaScript.
* [Sublime Text](https://www.sublimetext.com/) يدعم JSX وTypeScript، وفيه [تلوين الصياغة](https://stackoverflow.com/a/70960574/458193) والإكمال التلقائي مدمجان.
* [Vim](https://www.vim.org/) محرر نصوص قابل للتخصيص إلى حد كبير، صُمّم لجعل إنشاء أي نوع من النصوص وتعديله في غاية الكفاءة. وهو مضمّن باسم "vi" في معظم أنظمة UNIX وفي Apple OS X.

## ميزات محرر النصوص الموصى بها {/*recommended-text-editor-features*/}

تأتي هذه الميزات مدمجة في بعض المحررات، بينما قد تتطلب محررات أخرى تثبيت إضافة. تحقق مما يدعمه محررك المفضل لتتأكد!

### فحص الشيفرة (Linting) {/*linting*/}

تكتشف أدوات فحص الشيفرة (linters) المشكلات في شيفرتك أثناء الكتابة، فتساعدك على إصلاحها مبكرًا. و[ESLint](https://eslint.org/) أداة فحص شائعة ومفتوحة المصدر لـ JavaScript.

* [ثبّت ESLint بالإعدادات الموصى بها لـ React](https://www.npmjs.com/package/eslint-config-react-app) (تأكد من [تثبيت Node!](https://nodejs.org/en/download/current/))
* [ادمج ESLint في VSCode باستخدام الإضافة الرسمية](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)

**تأكد من تفعيل جميع قواعد [`eslint-plugin-react-hooks`](https://www.npmjs.com/package/eslint-plugin-react-hooks) في مشروعك.** فهي أساسية وتكتشف أخطر الأخطاء مبكرًا. والإعداد المسبق الموصى به [`eslint-config-react-app`](https://www.npmjs.com/package/eslint-config-react-app) يتضمنها بالفعل.

### التنسيق {/*formatting*/}

آخر ما تريده عند مشاركة شيفرتك مع مساهم آخر هو الدخول في نقاش حول [علامات الجدولة مقابل المسافات (tabs vs spaces)](https://www.google.com/search?q=tabs+vs+spaces)! لحسن الحظ، يرتّب [Prettier](https://prettier.io/) شيفرتك بإعادة تنسيقها لتوافق قواعد محددة مسبقًا وقابلة للضبط. شغّل Prettier، وستتحول كل علامات الجدولة إلى مسافات، وستتغير أيضًا المسافات البادئة وعلامات الاقتباس وغيرها لتوافق الإعدادات. وفي الإعداد المثالي، يعمل Prettier عندما تحفظ ملفك، فيجري هذه التعديلات بسرعة نيابةً عنك.

يمكنك تثبيت [إضافة Prettier في VSCode](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode) باتباع هذه الخطوات:

1. شغّل VS Code
2. استخدم الفتح السريع Quick Open (اضغط Ctrl/Cmd+P)
3. الصق `ext install esbenp.prettier-vscode`
4. اضغط Enter

#### التنسيق عند الحفظ {/*formatting-on-save*/}

الأفضل أن تنسّق شيفرتك عند كل حفظ. وفي VS Code إعدادات لذلك!

1. في VS Code، اضغط `CTRL/CMD + SHIFT + P`.
2. اكتب "settings"
3. اضغط Enter
4. في شريط البحث، اكتب "format on save"
5. تأكد من تحديد الخيار "format on save"!

> إذا كان إعداد ESLint المسبق لديك يتضمن قواعد تنسيق، فقد تتعارض مع Prettier. نوصي بتعطيل كل قواعد التنسيق في إعداد ESLint المسبق باستخدام [`eslint-config-prettier`](https://github.com/prettier/eslint-config-prettier) حتى يُستخدم ESLint *فقط* لاكتشاف الأخطاء المنطقية. وإذا أردت فرض تنسيق الملفات قبل دمج طلب السحب (pull request)، فاستخدم [`prettier --check`](https://prettier.io/docs/en/cli.html#--check) في التكامل المستمر (continuous integration).
