---
title: createPortal
---

<Intro>

تتيح لك `createPortal` عمل render لبعض الـ children داخل جزء مختلف من الـ DOM.


```js
<div>
  <SomeComponent />
  {createPortal(children, domNode, key?)}
</div>
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `createPortal(children, domNode, key?)` {/*createportal*/}

لإنشاء portal، استدعِ `createPortal` ومرّر إليها شيفرة JSX وعقدة DOM (DOM node) التي يجب أن تُعرض فيها:

```js
import { createPortal } from 'react-dom';

// ...

<div>
  <p>This child is placed in the parent div.</p>
  {createPortal(
    <p>This child is placed in the document body.</p>,
    document.body
  )}
</div>
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

يغيّر الـ portal المكان الفعلي لعقدة DOM فقط. أما في كل النواحي الأخرى، فإن شيفرة JSX التي تعرضها داخل portal تعمل كعقدة ابن (child) للـ component الذي يعرضها. فعلى سبيل المثال، يمكن للابن الوصول إلى الـ context الذي توفره الشجرة (tree) الأب (parent)، وتصعد الأحداث (event) من الأبناء إلى الآباء وفق شجرة React.

#### المعاملات {/*parameters*/}

* `children`: أي شيء يمكن لـ React عمل render له، مثل جزء من JSX (مثل `<div />` أو `<SomeComponent />`)، أو [Fragment](/reference/react/Fragment) (`<>...</>`)، أو سلسلة نصية (string) أو رقم، أو مصفوفة (array) من هذه العناصر.

* `domNode`: عقدة DOM (DOM node) ما، مثل تلك التي تُرجعها `document.getElementById()`. يجب أن تكون العقدة موجودة مسبقًا. تمرير عقدة DOM مختلفة أثناء التحديث سيؤدي إلى إعادة إنشاء محتوى الـ portal.

* **اختياري** `key`: سلسلة نصية أو رقم فريد يُستخدم [مفتاحًا (key)](/learn/rendering-lists#keeping-list-items-in-order-with-key) للـ portal.

#### القيمة المُرجعة {/*returns*/}

تُرجع `createPortal` عقدة (node) React يمكن تضمينها في JSX أو إرجاعها من component في React. وإذا صادفها React في ناتج الـ render، فسيضع `children` المعطاة داخل `domNode` المعطاة.

#### محاذير {/*caveats*/}

* تنتشر الأحداث (event) القادمة من الـ portals وفق شجرة (tree) React لا شجرة DOM. فعلى سبيل المثال، إذا نقرت داخل portal، وكان الـ portal مغلّفًا بالعنصر `<div onClick>`، فسيُستدعى معالج `onClick` ذاك. وإذا تسبب ذلك في مشكلات، فأوقف انتشار الحدث من داخل الـ portal، أو انقل الـ portal نفسه إلى مستوى أعلى في شجرة React.

---

## الاستخدام {/*usage*/}

### عمل render في جزء مختلف من الـ DOM {/*rendering-to-a-different-part-of-the-dom*/}

تتيح الـ *portals* للـ components عمل render لبعض الـ children الخاصة بها في مكان مختلف في الـ DOM. وهذا يسمح لجزء من الـ component بـ«الهروب» من أي حاويات قد يكون بداخلها. فعلى سبيل المثال، يمكن للـ component أن يعرض نافذة حوار (modal) أو تلميحًا (tooltip) يظهر فوق بقية الصفحة وخارجها.

لإنشاء portal، اعمل render لناتج `createPortal` مع <CodeStep step={1}>بعض JSX</CodeStep> و<CodeStep step={2}>عقدة DOM (DOM node) التي يجب أن يُوضع فيها</CodeStep>:

```js [[1, 8, "<p>This child is placed in the document body.</p>"], [2, 9, "document.body"]]
import { createPortal } from 'react-dom';

function MyComponent() {
  return (
    <div style={{ border: '2px solid black' }}>
      <p>This child is placed in the parent div.</p>
      {createPortal(
        <p>This child is placed in the document body.</p>,
        document.body
      )}
    </div>
  );
}
```

سيضع React عقد DOM الخاصة بـ<CodeStep step={1}>شيفرة JSX التي مررتها</CodeStep> داخل <CodeStep step={2}>عقدة DOM التي قدّمتها</CodeStep>.

بدون الـ portal، كانت الفقرة `<p>` الثانية ستوضع داخل `<div>` الأب (parent)، لكن الـ portal «نقلها آنيًا» إلى [`document.body`:](https://developer.mozilla.org/en-US/docs/Web/API/Document/body)

<Sandpack>

```js
import { createPortal } from 'react-dom';

export default function MyComponent() {
  return (
    <div style={{ border: '2px solid black' }}>
      <p>This child is placed in the parent div.</p>
      {createPortal(
        <p>This child is placed in the document body.</p>,
        document.body
      )}
    </div>
  );
}
```

</Sandpack>

لاحظ كيف تظهر الفقرة الثانية بصريًا خارج `<div>` الأب ذي الإطار. وإذا فحصت بنية DOM بأدوات المطور، فسترى أن `<p>` الثانية وُضعت مباشرةً داخل `<body>`:

```html {4-6,9}
<body>
  <div id="root">
    ...
      <div style="border: 2px solid black">
        <p>This child is placed inside the parent div.</p>
      </div>
    ...
  </div>
  <p>This child is placed in the document body.</p>
</body>
```

يغيّر الـ portal المكان الفعلي لعقدة DOM فقط. أما في كل النواحي الأخرى، فإن شيفرة JSX التي تعرضها داخل portal تعمل كعقدة ابن (child) للـ component الذي يعرضها. فعلى سبيل المثال، يمكن للابن الوصول إلى الـ context الذي توفره الشجرة (tree) الأب، وتظل الأحداث (event) تصعد من الأبناء إلى الآباء وفق شجرة React.

---

### عمل render لنافذة حوار باستخدام portal {/*rendering-a-modal-dialog-with-a-portal*/}

يمكنك استخدام portal لإنشاء نافذة حوار تطفو فوق بقية الصفحة، حتى لو كان الـ component الذي يستدعي النافذة داخل حاوية تحمل `overflow: hidden` أو أنماطًا أخرى تتعارض مع النافذة.

في هذا المثال، للحاويتين أنماط تفسد نافذة الحوار، لكن النافذة المعروضة داخل portal لا تتأثر لأنها، في الـ DOM، ليست محتواة داخل عناصر (element) JSX الأب (parent).

<Sandpack>

```js src/App.js active
import NoPortalExample from './NoPortalExample';
import PortalExample from './PortalExample';

export default function App() {
  return (
    <>
      <div className="clipping-container">
        <NoPortalExample  />
      </div>
      <div className="clipping-container">
        <PortalExample />
      </div>
    </>
  );
}
```

```js src/NoPortalExample.js
import { useState } from 'react';
import ModalContent from './ModalContent.js';

export default function NoPortalExample() {
  const [showModal, setShowModal] = useState(false);
  return (
    <>
      <button onClick={() => setShowModal(true)}>
        Show modal without a portal
      </button>
      {showModal && (
        <ModalContent onClose={() => setShowModal(false)} />
      )}
    </>
  );
}
```

```js src/PortalExample.js active
import { useState } from 'react';
import { createPortal } from 'react-dom';
import ModalContent from './ModalContent.js';

export default function PortalExample() {
  const [showModal, setShowModal] = useState(false);
  return (
    <>
      <button onClick={() => setShowModal(true)}>
        Show modal using a portal
      </button>
      {showModal && createPortal(
        <ModalContent onClose={() => setShowModal(false)} />,
        document.body
      )}
    </>
  );
}
```

```js src/ModalContent.js
export default function ModalContent({ onClose }) {
  return (
    <div className="modal">
      <div>I'm a modal dialog</div>
      <button onClick={onClose}>Close</button>
    </div>
  );
}
```


```css src/styles.css
.clipping-container {
  position: relative;
  border: 1px solid #aaa;
  margin-bottom: 12px;
  padding: 12px;
  width: 250px;
  height: 80px;
  overflow: hidden;
}

.modal {
  display: flex;
  justify-content: space-evenly;
  align-items: center;
  box-shadow: rgba(100, 100, 111, 0.3) 0px 7px 29px 0px;
  background-color: white;
  border: 2px solid rgb(240, 240, 240);
  border-radius: 12px;
  position:  absolute;
  width: 250px;
  top: 70px;
  left: calc(50% - 125px);
  bottom: 70px;
}
```

</Sandpack>

<Pitfall>

من المهم التأكد من أن تطبيقك سهل الوصول (accessible) عند استخدام الـ portals. فعلى سبيل المثال، قد تحتاج إلى إدارة تركيز لوحة المفاتيح بحيث يستطيع المستخدم نقل التركيز إلى داخل الـ portal وخارجه بطريقة طبيعية.

اتبع [ممارسات WAI-ARIA لإنشاء نوافذ الحوار](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal) عند إنشائها. وإذا استخدمت package من المجتمع، فتأكد من أنه سهل الوصول ويتبع هذه الإرشادات.

</Pitfall>

---

### عمل render للـ components في React داخل ترميز خادم لا يعتمد على React {/*rendering-react-components-into-non-react-server-markup*/}

قد تكون الـ portals مفيدة إذا كان الـ root الخاص بـ React لديك جزءًا فقط من صفحة ثابتة أو من صفحة تستخدم server rendering ولم تُبنَ باستخدام React. فعلى سبيل المثال، إذا بُنيت صفحتك بإطار عمل (framework) للخادم (server) مثل Rails، فيمكنك إنشاء مناطق تفاعلية داخل مناطق ثابتة مثل الأشرطة الجانبية. وبالمقارنة مع وجود [عدة React roots منفصلة،](/reference/react-dom/client/createRoot#rendering-a-page-partially-built-with-react) تتيح لك الـ portals التعامل مع التطبيق على أنه شجرة (tree) React واحدة ذات حالة (state) مشتركة، رغم أن React يعمل render لأجزائه في أجزاء مختلفة من الـ DOM.

<Sandpack>

```html public/index.html
<!DOCTYPE html>
<html>
  <head><title>My app</title></head>
  <body>
    <h1>Welcome to my hybrid app</h1>
    <div class="parent">
      <div class="sidebar">
        This is server non-React markup
        <div id="sidebar-content"></div>
      </div>
      <div id="root"></div>
    </div>
  </body>
</html>
```

```js src/index.js
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.js';
import './styles.css';

const root = createRoot(document.getElementById('root'));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

```js src/App.js active
import { createPortal } from 'react-dom';

const sidebarContentEl = document.getElementById('sidebar-content');

export default function App() {
  return (
    <>
      <MainContent />
      {createPortal(
        <SidebarContent />,
        sidebarContentEl
      )}
    </>
  );
}

function MainContent() {
  return <p>This part is rendered by React</p>;
}

function SidebarContent() {
  return <p>This part is also rendered by React!</p>;
}
```

```css
.parent {
  display: flex;
  flex-direction: row;
}

#root {
  margin-top: 12px;
}

.sidebar {
  padding:  12px;
  background-color: #eee;
  width: 200px;
  height: 200px;
  margin-right: 12px;
}

#sidebar-content {
  margin-top: 18px;
  display: block;
  background-color: white;
}

p {
  margin: 0;
}
```

</Sandpack>

---

### عمل render للـ components في React داخل عقد DOM لا تتبع React {/*rendering-react-components-into-non-react-dom-nodes*/}

يمكنك أيضًا استخدام portal لإدارة محتوى عقدة DOM (DOM node) تُدار خارج React. فعلى سبيل المثال، افترض أنك تدمج أداة خرائط لا تعتمد على React وتريد عمل render لمحتوى React داخل نافذة منبثقة فيها. لفعل ذلك، صرّح عن متغير حالة (state variable) `popupContainer` لتخزين عقدة DOM التي ستعمل render داخلها:

```js
const [popupContainer, setPopupContainer] = useState(null);
```

عند إنشاء الأداة الخارجية، خزّن عقدة DOM التي تُرجعها الأداة لتتمكن من عمل render داخلها:

```js {5-6}
useEffect(() => {
  if (mapRef.current === null) {
    const map = createMapWidget(containerRef.current);
    mapRef.current = map;
    const popupDiv = addPopupToMapWidget(map);
    setPopupContainer(popupDiv);
  }
}, []);
```

وهذا يتيح لك استخدام `createPortal` لعمل render لمحتوى React داخل `popupContainer` بمجرد أن تصبح متاحة:

```js {3-6}
return (
  <div style={{ width: 250, height: 250 }} ref={containerRef}>
    {popupContainer !== null && createPortal(
      <p>Hello from React!</p>,
      popupContainer
    )}
  </div>
);
```

هذا مثال كامل يمكنك تجربته:

<Sandpack>

```json package.json hidden
{
  "dependencies": {
    "leaflet": "1.9.1",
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

```js src/App.js
import { useRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { createMapWidget, addPopupToMapWidget } from './map-widget.js';

export default function Map() {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const [popupContainer, setPopupContainer] = useState(null);

  useEffect(() => {
    if (mapRef.current === null) {
      const map = createMapWidget(containerRef.current);
      mapRef.current = map;
      const popupDiv = addPopupToMapWidget(map);
      setPopupContainer(popupDiv);
    }
  }, []);

  return (
    <div style={{ width: 250, height: 250 }} ref={containerRef}>
      {popupContainer !== null && createPortal(
        <p>Hello from React!</p>,
        popupContainer
      )}
    </div>
  );
}
```

```js src/map-widget.js
import 'leaflet/dist/leaflet.css';
import * as L from 'leaflet';

export function createMapWidget(containerDomNode) {
  const map = L.map(containerDomNode);
  map.setView([0, 0], 0);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap'
  }).addTo(map);
  return map;
}

export function addPopupToMapWidget(map) {
  const popupDiv = document.createElement('div');
  L.popup()
    .setLatLng([0, 0])
    .setContent(popupDiv)
    .openOn(map);
  return popupDiv;
}
```

```css
button { margin: 5px; }
```

</Sandpack>
