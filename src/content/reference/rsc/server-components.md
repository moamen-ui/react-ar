---
title: Server Components
---

<Intro>

الـ Server Components نوع جديد من الـ components يعمل React render لها مسبقًا، قبل الـ bundling، في بيئة منفصلة عن تطبيق العميل (client) أو خادم SSR.

</Intro>

هذه البيئة المنفصلة هي «الخادم (server)» في الـ Server Components في React. يمكن تشغيل الـ Server Components مرة واحدة وقت البناء (build time) على خادم CI لديك، أو تشغيلها عند كل طلب (request) باستخدام خادم ويب.

<InlineToc />

<Note>

#### كيف أبني دعمًا للـ Server Components؟ {/*how-do-i-build-support-for-server-components*/}

الـ Server Components في React 19 مستقرة ولن تتعطل بين الإصدارات الفرعية، لكن الـ APIs الداخلية المستخدمة لتنفيذ bundler أو إطار عمل (framework) يدعم الـ Server Components لا تتبع الإصدار الدلالي (semver) وقد تتعطل بين الإصدارات الفرعية في React 19.x.

لدعم الـ Server Components بصفتك bundler أو إطار عمل، نوصي بتثبيت إصدار محدد من React، أو باستخدام إصدار Canary. وسنواصل العمل مع الـ bundlers وأطر العمل لتثبيت استقرار هذه الـ APIs المستخدمة لتنفيذ الـ Server Components مستقبلًا.

</Note>

### الـ Server Components بدون خادم {/*server-components-without-a-server*/}
يمكن تشغيل الـ Server Components وقت البناء (build time) لقراءة نظام الملفات أو جلب محتوى ثابت، فلا حاجة إلى خادم (server) ويب. فمثلًا، قد ترغب في قراءة بيانات ثابتة من نظام إدارة محتوى.

بدون الـ Server Components، من الشائع جلب البيانات الثابتة على العميل (client) باستخدام Effect:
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

يعني هذا النمط أن على المستخدمين تنزيل وتحليل مكتبات إضافية بحجم 75K (مضغوطة بـ gzip)، وانتظار طلب (request) ثانٍ لجلب البيانات بعد تحميل الصفحة، فقط لعمل render لمحتوى ثابت لن يتغير طوال عمر الصفحة.

مع الـ Server Components، يمكنك عمل render لهذه الـ components مرة واحدة وقت البناء:

```js
import marked from 'marked'; // Not included in bundle
import sanitizeHtml from 'sanitize-html'; // Not included in bundle

async function Page({page}) {
  // NOTE: loads *during* render, when the app is built.
  const content = await file.readFile(`${page}.md`);

  return <div>{sanitizeHtml(marked(content))}</div>;
}
```

ثم يمكن تحويل ناتج الـ render إلى HTML عبر SSR ورفعه إلى CDN. وعند تحميل التطبيق، لن يرى العميل الـ component الأصلي `Page` ولا المكتبات الثقيلة المستخدمة لعمل render للـ markdown. سيرى العميل ناتج الـ render فقط:

```js
<div><!-- html for markdown --></div>
```

وهذا يعني أن المحتوى يظهر أثناء التحميل الأول للصفحة، وأن الـ bundle لا يتضمن المكتبات الثقيلة اللازمة لعمل render للمحتوى الثابت.

<Note>

قد تلاحظ أن الـ Server Component أعلاه دالة (function) غير متزامنة (async):

```js
async function Page({page}) {
  //...
}
```

الـ async components ميزة جديدة في الـ Server Components تتيح لك استخدام `await` أثناء الـ render.

راجع [الـ async components مع الـ Server Components](#async-components-with-server-components) أدناه.

</Note>

### الـ Server Components مع خادم {/*server-components-with-a-server*/}
يمكن أيضًا تشغيل الـ Server Components على خادم (server) ويب أثناء طلب (request) صفحة، مما يتيح لك الوصول إلى طبقة البيانات لديك دون الحاجة إلى بناء API. يعمل React render لها قبل عمل bundling لتطبيقك، ويمكنها تمرير البيانات وJSX كـ props إلى الـ Client Components.

بدون الـ Server Components، من الشائع جلب البيانات الديناميكية على العميل (client) داخل Effect:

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

مع الـ Server Components، يمكنك قراءة البيانات وعمل render لها في الـ component:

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

بعد ذلك يجمع الـ bundler البيانات والـ Server Components بعد عمل render لها، والـ Client Components الديناميكية، في bundle واحد. ويمكن اختياريًا عمل SSR لذلك الـ bundle لإنشاء HTML الأولي للصفحة. وعند تحميل الصفحة، لا يرى المتصفح الـ components الأصلية `Note` و`Author`؛ بل يُرسَل ناتج الـ render فقط إلى العميل:

```js
<div>
  <span>By: The React Team</span>
  <p>React 19 is...</p>
</div>
```

يمكن جعل الـ Server Components ديناميكية بإعادة جلبها من خادم، حيث يمكنها الوصول إلى البيانات وعمل re-render. وتجمع بنية التطبيق الجديدة هذه بين النموذج الذهني البسيط «طلب/استجابة (response)» للتطبيقات متعددة الصفحات المرتكزة على الخادم، والتفاعلية السلسة للتطبيقات أحادية الصفحة المرتكزة على العميل، فتحصل على أفضل ما في العالمين.

### عرض context provider في Server Component {/*rendering-a-context-provider-in-a-server-component*/}

لا تستطيع الـ Server Components إنشاء context، لكنها تستطيع عرض context provider مستورد من module تابع لـ Client Component.

أنشئ الـ context وصدّره من ملف يحتوي على الـ directive [`'use client'`](/reference/rsc/use-client):

```js
// user-context.js
'use client';
import { createContext } from 'react';

export const UserContext = createContext(null);
```

ثم استورد الـ context واعرضه مباشرةً من Server Component:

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

يمكن للـ Client Components المعروضة داخل هذا الـ provider قراءة قيمته باستخدام [`use`](/reference/react/use) أو [`useContext`](/reference/react/useContext).

### إضافة التفاعلية إلى الـ Server Components {/*adding-interactivity-to-server-components*/}

لا تُرسَل الـ Server Components إلى المتصفح، لذا لا تستطيع استخدام الـ APIs التفاعلية مثل `useState`. ولإضافة التفاعلية إلى الـ Server Components، يمكنك دمجها مع Client Component باستخدام الـ directive `"use client"`.

<Note>

#### لا يوجد directive للـ Server Components. {/*there-is-no-directive-for-server-components*/}

من سوء الفهم الشائع الظن بأن الـ Server Components تُحدَّد بـ`"use server"`، لكن لا يوجد directive للـ Server Components. أما الـ directive `"use server"` فيُستخدم للـ Server Functions.

لمزيد من المعلومات، راجع وثائق [الـ Directives](/reference/rsc/directives).

</Note>


في المثال التالي، يستورد الـ Server Component `Notes` الـ Client Component `Expandable` الذي يستخدم الحالة (state) لتبديل حالته `expanded`:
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

يعمل ذلك بعمل render لـ `Notes` أولًا بصفته Server Component، ثم توجيه الـ bundler لإنشاء bundle للـ Client Component `Expandable`. وفي المتصفح، سترى الـ Client Components ناتج الـ Server Components ممرَّرًا إليها كـ props:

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

### الـ async components مع الـ Server Components {/*async-components-with-server-components*/}

تقدّم الـ Server Components طريقة جديدة لكتابة الـ components باستخدام async/await. عندما تستخدم `await` في async component، يعمل React suspend للـ component وينتظر حتى يُحَلّ الـ promise قبل أن يستأنف الـ render. ويعمل ذلك عبر الحدود بين الخادم (server) والعميل (client) مع دعم الـ streaming لـ Suspense.

يمكنك حتى إنشاء promise على الخادم وانتظاره على العميل:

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

محتوى `note` بيانات مهمة لعمل render للصفحة، لذا ننتظره بـ`await` على الخادم. أما التعليقات فهي أسفل الجزء المرئي من الصفحة وذات أولوية أقل، لذا نبدأ الـ promise على الخادم وننتظره على العميل باستخدام الـ API `use`. سيعمل الـ component suspend على العميل دون أن يمنع عمل render لمحتوى `note`.

ولأن الـ async components غير مدعومة على العميل، ننتظر الـ promise باستخدام `use`.
