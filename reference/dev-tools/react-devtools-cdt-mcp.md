---
title: React DevTools للوكلاء
version: experimental
---

<Experimental>

**`react-devtools-cdt-mcp` تجريبية.** وهي مبنية على [الـ API التجريبي لأدوات المطوّر الخاصة بجهات خارجية](https://developer.chrome.com/blog/devtools-for-agents-3p-tools) في [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp)، وقد تتغير أدواتها ومخرجاتها بين الإصدارات.

</Experimental>

<Intro>

تمنح `react-devtools-cdt-mcp` وكلاء البرمجة بالذكاء الاصطناعي النظرة نفسها إلى تطبيقك التي يمنحك إياها React DevTools: شجرة (tree) الـ components، والـ props، والـ Hooks، والـ owners، ومواقع الشيفرة المصدرية، وتوقيت الـ render.

```js
import 'react-devtools-cdt-mcp/register';
```

</Intro>

<InlineToc />

---

## نظرة عامة {/*overview*/}

يستطيع وكلاء البرمجة الذين يتحكمون في المتصفح عبر [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) النقر والتقاط اللقطات (snapshots) وقراءة DOM، لكن DOM لا يخبرهم أي component عرض زرًّا ما، ولا أي حالة (state) يحملها، ولا لماذا كان تفاعل ما بطيئًا.

`react-devtools-cdt-mcp` مكتبة صغيرة للمتصفح تستورِدها في الصفحة التي تصحّح أخطاءها. وهي تسجّل مجموعة من أدوات React في الصفحة. وعندما يتصل Chrome DevTools MCP بتلك الصفحة، فإنه يكتشف الأدوات تلقائيًا، ويستطيع وكيلك استدعاءها كأي أداة MCP أخرى.

<Note>

`react-devtools-cdt-mcp` **ليست** خادم (server) MCP، ولا توضع في إعدادات عميل (client) MCP لديك. فهي تعمل داخل صفحتك. وخادم MCP الوحيد الذي تُعدّه هو Chrome DevTools MCP.

</Note>

---

## الإعداد {/*setup*/}

#### ثبّت الـ package {/*install-the-package*/}

<TerminalBlock>

npm install --save-dev react-devtools-cdt-mcp

</TerminalBlock>

#### استورِده قبل React {/*import-it-before-react*/}

استورِد نقطة الدخول `register` في أعلى ملف الدخول لتطبيقك تمامًا، **قبل** أن يستورد أي شيء `react-dom`:

```js {1}
import 'react-devtools-cdt-mcp/register';

import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')).render(<App />);
```

يجب أن تُحمَّل `react-devtools-cdt-mcp` قبل أن يُحمَّل React. فإذا استوردتها بعد React، فلن تتمكن الأدوات من رؤية الـ components.

<Pitfall>

تتصل `react-devtools-cdt-mcp` بـ React بالطريقة نفسها التي تتصل بها إضافة React DevTools، وتجعل React يبلّغها عن كل commit. وهذا يبطئ تطبيقك، لذا ضمّنها في إصدارات التطوير فقط.

</Pitfall>

#### أعدّ Chrome DevTools MCP {/*set-up-chrome-devtools-mcp*/}

يحتاج وكيلك إلى [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) مع تفعيل [أدوات المطوّر الخاصة بجهات خارجية](https://developer.chrome.com/blog/devtools-for-agents-3p-tools). اتبع [وثائق Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp#getting-started) لإعداده. وبمجرد أن يفتح وكيلك صفحة تستورد `react-devtools-cdt-mcp/register`، يستطيع عرض أدوات React واستدعاءها.

---

## جرّبها {/*try-it*/}

لا تحتاج إلى وكيل لترى ما تُرجعه الأدوات. يستورد الـ sandbox أدناه `react-devtools-cdt-mcp/register` تمامًا كما ستفعل في تطبيقك، ويضيف **وحدة تحكم للأدوات** صغيرة أسفل التطبيق. تكتشف هذه الوحدة أدوات React بالطريقة نفسها التي يعتمدها Chrome DevTools MCP، أي بإطلاق الحدث (event) `devtoolstooldiscovery`، وتتيح لك استدعاءها يدويًا.

اختر أداة، وعدّل معاملات (parameters) JSON، ثم اضغط **Run tool**. إليك جلسة تصحيح أخطاء يمكنك اتباعها وأنت تؤدي دور الوكيل:

1. **ابحث عن component.** شغّل `react_find_components` مع `{"name": "Row"}`. لكل نتيجة `uid`، مثل `"r12"`، تقبله الأدوات الأخرى.
2. **افحصه.** شغّل `react_get_component_by_uid` مع أحد تلك المعرّفات و`"includeHooks": true` لترى الـ props والـ Hooks الخاصة به.
3. **ابدأ من الشاشة.** اختر `react_get_component_by_dom_element`، واضغط **Pick element**، ثم انقر منتجًا في القائمة لتحصل على الـ host component الذي عرضه.
4. **حلّل أداء تفاعل.** شغّل `react_start_profiling`، ثم انقر **Add to cart** في التطبيق، ثم شغّل `react_stop_profiling`.
5. **اعرف ما حدث له render.** شغّل `react_get_trace_overview`، ثم `react_get_commit_report` لـ commit `0` لترى أي الـ components حدث لها render في ذلك الـ commit وكم استغرق كلٌّ منها.

<Sandpack>

```js src/App.js active
import { useState } from 'react';

const PRODUCTS = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  name: 'Product ' + (i + 1),
  price: 10 + i,
}));

export default function App() {
  const [query, setQuery] = useState('');
  const visibleProducts = PRODUCTS.filter((product) =>
    product.name.toLowerCase().includes(query.toLowerCase())
  );
  return (
    <main>
      <Cart />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Filter products"
      />
      <ProductList products={visibleProducts} />
    </main>
  );
}

function Cart() {
  const [count, setCount] = useState(0);
  return (
    <header>
      <CartBadge count={count} />
      <button onClick={() => setCount((c) => c + 1)}>Add to cart</button>
    </header>
  );
}

function CartBadge({ count }) {
  return <span className="badge">Cart: {count}</span>;
}

function ProductList({ products }) {
  return (
    <ul>
      {products.map((product) => (
        <ProductRow key={product.id} product={product} />
      ))}
    </ul>
  );
}

function ProductRow({ product }) {
  return (
    <li>
      {product.name} <b>${product.price}</b>
    </li>
  );
}
```

```js src/index.js
import 'react-devtools-cdt-mcp/register';

import { createRoot } from 'react-dom/client';
import './styles.css';
import App from './App';
import { mountToolConsole } from './ToolConsole';

createRoot(document.getElementById('root')).render(<App />);
mountToolConsole();
```

```js src/ToolConsole.js hidden
// A tiny stand-in for chrome-devtools-mcp. It discovers the React tool group
// the same way chrome-devtools-mcp does (the `devtoolstooldiscovery` event)
// and lets you call the tools by hand.
function discoverToolGroup() {
  let toolGroup = null;
  const event = new Event('devtoolstooldiscovery');
  event.respondWith = group => {
    toolGroup = group;
  };
  window.dispatchEvent(event);
  return toolGroup;
}

function firstUid(tools, name) {
  const find = tools.find(t => t.name === 'react_find_components');
  const result = find.execute({name});
  return result.results && result.results[0] ? result.results[0].uid : 'r0';
}

function exampleParams(tools, toolName) {
  switch (toolName) {
    case 'react_get_component_tree':
      return {depth: 4};
    case 'react_find_components':
      return {name: 'Row'};
    case 'react_get_component_by_uid':
      return {uid: firstUid(tools, 'App'), includeHooks: true};
    case 'react_get_component_by_dom_element':
      return {element: '(click "Pick element", then click the page)'};
    case 'react_get_component_source':
    case 'react_get_owner_stack_trace':
    case 'react_get_parent_stack':
    case 'react_get_owner_stack':
      return {uid: firstUid(tools, 'CartBadge')};
    case 'react_start_profiling':
      return {traceName: 'add-to-cart'};
    case 'react_stop_profiling':
      return {};
    case 'react_get_trace_overview':
      return {traceName: 'add-to-cart'};
    case 'react_get_commit_report':
      return {traceName: 'add-to-cart', commitIndex: 0};
    default:
      return {};
  }
}

export function mountToolConsole() {
  const toolGroup = discoverToolGroup();
  const container = document.createElement('section');
  container.className = 'tool-console';
  document.body.appendChild(container);
  if (toolGroup === null) {
    container.textContent =
      'No tools found. Import react-devtools-cdt-mcp/register before React.';
    return;
  }
  const {tools} = toolGroup;
  container.innerHTML = `
    <h3>Tool console</h3>
    <select></select>
    <p class="description"></p>
    <textarea rows="3" spellcheck="false"></textarea>
    <div class="actions">
      <button class="run">Run tool</button>
      <button class="pick" hidden>Pick element</button>
    </div>
    <pre class="output"></pre>
  `;
  const select = container.querySelector('select');
  const description = container.querySelector('.description');
  const textarea = container.querySelector('textarea');
  const runButton = container.querySelector('.run');
  const pickButton = container.querySelector('.pick');
  const output = container.querySelector('pre');
  let pickedElement = null;

  for (const tool of tools) {
    const option = document.createElement('option');
    option.value = tool.name;
    option.textContent = tool.name;
    select.appendChild(option);
  }

  function selectTool() {
    const tool = tools.find(t => t.name === select.value);
    description.textContent = tool.description;
    textarea.value = JSON.stringify(exampleParams(tools, tool.name));
    pickButton.hidden = tool.name !== 'react_get_component_by_dom_element';
    pickedElement = null;
  }

  function run() {
    const tool = tools.find(t => t.name === select.value);
    let params;
    try {
      params = JSON.parse(textarea.value || '{}');
    } catch (error) {
      output.textContent = 'Invalid JSON: ' + error.message;
      return;
    }
    if (tool.name === 'react_get_component_by_dom_element') {
      params.element = pickedElement;
    }
    const result = tool.execute(params);
    output.textContent = JSON.stringify(result, null, 2);
  }

  pickButton.addEventListener('click', () => {
    output.textContent = 'Click any element in the app above...';
    document.addEventListener(
      'click',
      event => {
        if (container.contains(event.target)) {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        pickedElement = event.target;
        textarea.value = JSON.stringify({
          element: '<' + event.target.tagName.toLowerCase() + '>',
        });
        run();
      },
      {capture: true, once: true},
    );
  });
  select.addEventListener('change', selectTool);
  runButton.addEventListener('click', run);
  selectTool();
}
```

```css src/styles.css hidden
header { display: flex; gap: 8px; align-items: center; margin-bottom: 8px; }
.badge { padding: 2px 8px; border-radius: 10px; background: #087ea4; color: white; }
ul { padding-left: 20px; max-height: 160px; overflow: auto; }
.tool-console { margin-top: 20px; padding-top: 12px; border-top: 1px solid #ddd; }
.tool-console select, .tool-console textarea { width: 100%; font-family: monospace; }
.tool-console .actions { display: flex; gap: 8px; margin: 8px 0; }
.tool-console pre { background: #f6f7f9; padding: 8px; max-height: 300px; overflow: auto; }
```

```json package.json hidden
{
  "dependencies": {
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "react-devtools-cdt-mcp": "0.0.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

</Sandpack>

<Note>

تحلّ وحدة تحكم الأدوات في هذا الـ sandbox محلّ Chrome DevTools MCP لتتمكن من تجربة الأدوات في هذه الصفحة. أما في تطبيقك أنت، فلا تكتب أيًّا من هذه الشيفرة: يكتشف Chrome DevTools MCP الأدوات، ويقرر وكيلك أيّها يستدعي.

</Note>

---

## المرجع {/*reference*/}

### الأدوات {/*tools*/}

تسجّل `react-devtools-cdt-mcp` مجموعة أدوات تسمى `react`. يستدعي وكيلك هذه الأدوات عبر Chrome DevTools MCP.

* `react_get_component_tree`: تُرجع لقطة (snapshot) لشجرة (tree) الـ components.
* `react_find_components`: تبحث عن الـ components بالاسم.
* `react_get_component_by_uid`: تُرجع الـ props والـ Hooks الخاصة بالـ component.
* `react_get_component_by_dom_element`: تُرجع الـ host component في React لعنصر (element) DOM.
* `react_get_parent_stack`: تُرجع الموضع الذي عمل React mount للـ component فيه في الشجرة.
* `react_get_owner_stack`: تُرجع الـ components التي أنشأت component ما في JSX الخاص بها.
* `react_get_owner_stack_trace`: تُرجع الـ owner stack للـ component على هيئة تتبّع للمكدّس (stack trace).
* `react_get_component_source`: تُرجع موضع تعريف الـ component.
* `react_start_profiling`: تبدأ تسجيل توقيت الـ render.
* `react_stop_profiling`: توقف تسجيل توقيت الـ render.
* `react_get_trace_overview`: تُرجع ملخصًا لكل الـ commits في تسجيل ما.
* `react_get_commit_report`: تُرجع الـ components التي حدث لها render في commit ما وكم استغرق كلٌّ منها.

تُعرَّف الـ components بمعرّفات (uid) قصيرة وثابتة مثل `"r5"`. يبقى المعرّف نفسه عبر كل الأدوات وعبر الـ re-renders، لكنه لا يبقى بعد إعادة تحميل الصفحة.

تُرجع كل أداة كائنًا (object) عاديًا قابلًا للتسلسل. وإذا فشلت أداة، فإنها تُرجع كائنًا يحمل رسالة `error` بدلًا من ذلك.

---

### `register(target?)` {/*register*/}

استدعِ `register` لتثبيت الـ hook الخاص بـ React DevTools وتسجيل أدوات React في Chrome DevTools MCP بنفسك، بدلًا من استيراد `react-devtools-cdt-mcp/register`.

```js
import { register } from 'react-devtools-cdt-mcp';

register();
```

#### المعاملات {/*register-parameters*/}

* **اختياري** `target`: الكائن (object) العام الذي يُثبَّت عليه الـ hook. الافتراضي هو `globalThis`.

#### القيمة المُرجعة {/*register-returns*/}

تُرجع `register` كائنًا (object) له خاصيتان (property):

* `facade`: الـ hook الخاص بـ React DevTools المثبَّت والحالة (state) التي تقرأ منها الأدوات.
* `unregister`: دالة (function) توقف تسجيل أدوات React في Chrome DevTools MCP.

#### محاذير {/*register-caveats*/}

* استدعِ `register` قبل أن يبدأ React بالتهيئة، وإلا فلن يتصل React بالـ hook.
* استدعاء `register` مرة أخرى للـ `target` نفسه يُرجع التسجيل الموجود.

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

#### وكيلي لا يرى أي أداة من أدوات React {/*my-agent-doesnt-see-any-react-tools*/}

تأكد من تفعيل [أدوات المطوّر الخاصة بجهات خارجية](https://developer.chrome.com/blog/devtools-for-agents-3p-tools) في إعداد Chrome DevTools MCP لديك. ثم تأكد من أن الصفحة المحددة في Chrome DevTools MCP تستورد `react-devtools-cdt-mcp/register`. تُكتشف الأدوات لكل صفحة على حدة، عند تحميل الصفحة أو تحديدها.

#### شجرة الـ components فارغة {/*the-component-tree-is-empty*/}

استُورِدت `react-devtools-cdt-mcp/register` بعد أن بدأ React بالتهيئة. انقل الاستيراد إلى السطر الأول تمامًا من ملف الدخول، قبل أي استيراد يحمّل `react-dom`.

#### تظهر لي رسالة خطأ عن بيئة شبيهة بالمتصفح {/*im-getting-an-error-about-a-browser-like-environment*/}

ترمي `react-devtools-cdt-mcp/register` خطأً إذا استُوردت خارج المتصفح، مثلًا أثناء الـ server rendering أو في الاختبارات. استوردها من شيفرة جهة العميل (client) فقط، أو استدعِ `register()` من جذر الـ package بنفسك في الأماكن التي يكون ذلك آمنًا فيها.

#### مواقع الشيفرة المصدرية والـ owner stacks فارغة {/*source-locations-and-owner-stacks-are-empty*/}

لا توجد هذه البيانات إلا في إصدارات التطوير من React. تأكد من أنك تشغّل خادم (server) التطوير لتطبيقك لا نسخة الإنتاج.

#### توقف الـ uid عن العمل {/*a-uid-stopped-working*/}

لا تبقى المعرّفات بعد إعادة تحميل الصفحة. وبعد إعادة التحميل، احصل على معرّفات جديدة باستخدام `react_get_component_tree` أو `react_find_components`.
