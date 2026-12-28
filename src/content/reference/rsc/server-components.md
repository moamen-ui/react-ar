---
title: مكوّنات الخادم
---

<Intro>

مكوّنات الخادم (Server Components) نوع جديد من المكوّنات يُصيَّر مسبقًا، قبل التحزيم، في بيئة منفصلة عن تطبيق العميل أو خادم SSR.

</Intro>

هذه البيئة المنفصلة هي «الخادم» في مكوّنات خادم React. يمكن تشغيل مكوّنات الخادم مرة واحدة وقت البناء على خادم CI لديك، أو تشغيلها عند كل طلب باستخدام خادم ويب.

<InlineToc />

<Note>

#### كيف أبني دعمًا لمكوّنات الخادم؟ {/*how-do-i-build-support-for-server-components*/}

مكوّنات خادم React في React 19 مستقرة ولن تتعطل بين الإصدارات الفرعية، لكن الواجهات البرمجية الداخلية المستخدمة لتنفيذ أداة تحزيم أو إطار عمل يدعم مكوّنات خادم React لا تتبع الإصدار الدلالي (semver) وقد تتعطل بين الإصدارات الفرعية في React 19.x.

لدعم مكوّنات خادم React بصفتك أداة تحزيم أو إطار عمل، نوصي بتثبيت إصدار محدد من React، أو باستخدام إصدار Canary. وسنواصل العمل مع أدوات التحزيم وأطر العمل لتثبيت استقرار هذه الواجهات المستخدمة لتنفيذ مكوّنات خادم React مستقبلًا.

</Note>

### مكوّنات الخادم بدون خادم {/*server-components-without-a-server*/}
يمكن تشغيل مكوّنات الخادم وقت البناء لقراءة نظام الملفات أو جلب محتوى ثابت، فلا حاجة إلى خادم ويب. فمثلًا، قد ترغب في قراءة بيانات ثابتة من نظام إدارة محتوى.

بدون مكوّنات الخادم، من الشائع جلب البيانات الثابتة على العميل باستخدام تأثير (Effect):
```js
// bundle.js
import marked from 'marked'; // 35.9K (11.2K gzipped)
import sanitizeHtml from 'sanitize-html'; // 206K (63.3K gzipped)

function Page({page}) {
  const [content, setContent] = useState('');
  // NOTE: loads *after* first page render.
  useEffect(() => {
    fetch(`/api/content/${page}`).then((data) => {
      setContent(data.content);
    });
  }, [page]);

  return <div>{sanitizeHtml(marked(content))}</div>;
}
```
```js
// api.js
app.get(`/api/content/:page`, async (req, res) => {
  const page = req.params.page;
  const content = await file.readFile(`${page}.md`);
  res.send({content});
});
```

يعني هذا النمط أن على المستخدمين تنزيل وتحليل مكتبات إضافية بحجم 75K (مضغوطة بـ gzip)، وانتظار طلب ثانٍ لجلب البيانات بعد تحميل الصفحة، فقط لتصيير محتوى ثابت لن يتغير طوال عمر الصفحة.

مع مكوّنات الخادم، يمكنك تصيير هذه المكوّنات مرة واحدة وقت البناء:

```js
import marked from 'marked'; // Not included in bundle
import sanitizeHtml from 'sanitize-html'; // Not included in bundle

async function Page({page}) {
  // NOTE: loads *during* render, when the app is built.
  const content = await file.readFile(`${page}.md`);

  return <div>{sanitizeHtml(marked(content))}</div>;
}
```

ثم يمكن تصيير الناتج من جهة الخادم (SSR) إلى HTML ورفعه إلى CDN. وعند تحميل التطبيق، لن يرى العميل المكوّن الأصلي `Page` ولا المكتبات الثقيلة المستخدمة لتصيير markdown. سيرى العميل الناتج المُصيَّر فقط:

```js
<div><!-- html for markdown --></div>
```

وهذا يعني أن المحتوى يظهر أثناء التحميل الأول للصفحة، وأن الحزمة لا تتضمن المكتبات الثقيلة اللازمة لتصيير المحتوى الثابت.

<Note>

قد تلاحظ أن مكوّن الخادم أعلاه دالة غير متزامنة (async):

```js
async function Page({page}) {
  //...
}
```

المكوّنات غير المتزامنة (Async Components) ميزة جديدة في مكوّنات الخادم تتيح لك استخدام `await` أثناء التصيير.

راجع [المكوّنات غير المتزامنة مع مكوّنات الخادم](#async-components-with-server-components) أدناه.

</Note>

### مكوّنات الخادم مع خادم {/*server-components-with-a-server*/}
يمكن أيضًا تشغيل مكوّنات الخادم على خادم ويب أثناء طلب صفحة، مما يتيح لك الوصول إلى طبقة البيانات لديك دون الحاجة إلى بناء API. تُصيَّر هذه المكوّنات قبل تحزيم تطبيقك، ويمكنها تمرير البيانات وJSX كخصائص (props) إلى مكوّنات العميل.

بدون مكوّنات الخادم، من الشائع جلب البيانات الديناميكية على العميل داخل تأثير (Effect):

```js
// bundle.js
function Note({id}) {
  const [note, setNote] = useState(null);
  // NOTE: loads *after* first render.
  useEffect(() => {
    fetch(`/api/notes/${id}`).then(data => {
      setNote(data.note);
    });
  }, [id]);

  if (!note) {
    return null;
  }

  return (
    <div>
      <Author id={note.authorId} />
      <p>{note.content}</p>
    </div>
  );
}

function Author({id}) {
  const [author, setAuthor] = useState('');
  // NOTE: loads *after* Note renders.
  // Causing an expensive client-server waterfall.
  useEffect(() => {
    fetch(`/api/authors/${id}`).then(data => {
      setAuthor(data.author);
    });
  }, [id]);

  return <span>By: {author.name}</span>;
}
```
```js
// api
import db from './database';

app.get(`/api/notes/:id`, async (req, res) => {
  const note = await db.notes.get(id);
  res.send({note});
});

app.get(`/api/authors/:id`, async (req, res) => {
  const author = await db.authors.get(id);
  res.send({author});
});
```

مع مكوّنات الخادم، يمكنك قراءة البيانات وتصييرها في المكوّن:

```js
import db from './database';

async function Note({id}) {
  // NOTE: loads *during* render.
  const note = await db.notes.get(id);
  return (
    <div>
      <Author id={note.authorId} />
      <p>{note.content}</p>
    </div>
  );
}

async function Author({id}) {
  // NOTE: loads *after* Note,
  // but is fast if data is co-located.
  const author = await db.authors.get(id);
  return <span>By: {author.name}</span>;
}
```

بعد ذلك تجمع أداة التحزيم البيانات ومكوّنات الخادم المُصيَّرة ومكوّنات العميل الديناميكية في حزمة واحدة. ويمكن اختياريًا تصيير تلك الحزمة من جهة الخادم (SSR) لإنشاء HTML الأولي للصفحة. وعند تحميل الصفحة، لا يرى المتصفح المكوّنين الأصليين `Note` و`Author`؛ بل يُرسَل الناتج المُصيَّر فقط إلى العميل:

```js
<div>
  <span>By: The React Team</span>
  <p>React 19 is...</p>
</div>
```

يمكن جعل مكوّنات الخادم ديناميكية بإعادة جلبها من خادم، حيث يمكنها الوصول إلى البيانات وإعادة التصيير. وتجمع بنية التطبيق الجديدة هذه بين النموذج الذهني البسيط «طلب/استجابة» للتطبيقات متعددة الصفحات المرتكزة على الخادم، والتفاعلية السلسة للتطبيقات أحادية الصفحة المرتكزة على العميل، فتحصل على أفضل ما في العالمين.

### تصيير مزوّد سياق في مكوّن خادم {/*rendering-a-context-provider-in-a-server-component*/}

لا تستطيع مكوّنات الخادم إنشاء سياق (context)، لكنها تستطيع تصيير مزوّد سياق مستورد من وحدة مكوّن عميل.

أنشئ السياق وصدّره من ملف يحتوي على التوجيه (directive) [`'use client'`](/reference/rsc/use-client):

```js
// user-context.js
'use client';
import { createContext } from 'react';

export const UserContext = createContext(null);
```

ثم استورده وصيّره مباشرةً من مكوّن خادم:

```js
// server-component.js
import { UserContext } from './user-context';

export async function Layout({ children }) {
  const currentUser = await getCurrentUser();

  return (
    <UserContext value={currentUser}>
      {children}
    </UserContext>
  );
}
```

يمكن لمكوّنات العميل المُصيَّرة داخل هذا المزوّد قراءة قيمته باستخدام [`use`](/reference/react/use) أو [`useContext`](/reference/react/useContext).

### إضافة التفاعلية إلى مكوّنات الخادم {/*adding-interactivity-to-server-components*/}

لا تُرسَل مكوّنات الخادم إلى المتصفح، لذا لا تستطيع استخدام واجهات تفاعلية مثل `useState`. ولإضافة التفاعلية إلى مكوّنات الخادم، يمكنك دمجها مع مكوّن عميل باستخدام التوجيه `"use client"`.

<Note>

#### لا يوجد توجيه لمكوّنات الخادم. {/*there-is-no-directive-for-server-components*/}

من سوء الفهم الشائع الظن بأن مكوّنات الخادم تُحدَّد بـ`"use server"`، لكن لا يوجد توجيه لمكوّنات الخادم. أما التوجيه `"use server"` فيُستخدم لدوال الخادم (Server Functions).

لمزيد من المعلومات، راجع وثائق [التوجيهات](/reference/rsc/directives).

</Note>


في المثال التالي، يستورد مكوّن الخادم `Notes` مكوّن العميل `Expandable` الذي يستخدم الحالة لتبديل حالته `expanded`:
```js
// Server Component
import Expandable from './Expandable';

async function Notes() {
  const notes = await db.notes.getAll();
  return (
    <div>
      {notes.map(note => (
        <Expandable key={note.id}>
          <p note={note} />
        </Expandable>
      ))}
    </div>
  )
}
```
```js
// Client Component
"use client"

export default function Expandable({children}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
      >
        Toggle
      </button>
      {expanded && children}
    </div>
  )
}
```

يعمل ذلك بتصيير `Notes` أولًا بصفته مكوّن خادم، ثم توجيه أداة التحزيم لإنشاء حزمة لمكوّن العميل `Expandable`. وفي المتصفح، سترى مكوّنات العميل ناتج مكوّنات الخادم ممرَّرًا إليها كخصائص (props):

```js
<head>
  <!-- the bundle for Client Components -->
  <script src="bundle.js" />
</head>
<body>
  <div>
    <Expandable key={1}>
      <p>this is the first note</p>
    </Expandable>
    <Expandable key={2}>
      <p>this is the second note</p>
    </Expandable>
    <!--...-->
  </div>
</body>
```

### المكوّنات غير المتزامنة مع مكوّنات الخادم {/*async-components-with-server-components*/}

تقدّم مكوّنات الخادم طريقة جديدة لكتابة المكوّنات باستخدام async/await. عندما تستخدم `await` في مكوّن غير متزامن، يعلّق React التصيير وينتظر حتى يُحَلّ الوعد (promise) قبل أن يستأنفه. ويعمل ذلك عبر الحدود بين الخادم والعميل مع دعم البثّ لـ Suspense.

يمكنك حتى إنشاء وعد على الخادم وانتظاره على العميل:

```js
// Server Component
import db from './database';

async function Page({id}) {
  // Will suspend the Server Component.
  const note = await db.notes.get(id);

  // NOTE: not awaited, will start here and await on the client.
  const commentsPromise = db.comments.get(note.id);
  return (
    <div>
      <p>{note.content}</p>
      <Suspense fallback={<p>Loading Comments...</p>}>
        <Comments commentsPromise={commentsPromise} />
      </Suspense>
    </div>
  );
}
```

```js
// Client Component
"use client";
import {use} from 'react';

function Comments({commentsPromise}) {
  // NOTE: this will resume the promise from the server.
  // It will suspend until the data is available.
  const comments = use(commentsPromise);
  return comments.map(comment => <p>{comment}</p>);
}
```

محتوى `note` بيانات مهمة لتصيير الصفحة، لذا ننتظره بـ`await` على الخادم. أما التعليقات فهي أسفل الجزء المرئي من الصفحة وذات أولوية أقل، لذا نبدأ الوعد على الخادم وننتظره على العميل باستخدام واجهة `use`. سيعلّق هذا التصيير (Suspend) على العميل دون أن يمنع تصيير محتوى `note`.

ولأن المكوّنات غير المتزامنة غير مدعومة على العميل، ننتظر الوعد باستخدام `use`.
