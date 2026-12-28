---
title: createPortal
---

<Intro>

تتيح لك `createPortal` تصيير بعض الأبناء داخل جزء مختلف من DOM.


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

لإنشاء بوابة (portal)، استدعِ `createPortal` ومرّر إليها شيفرة JSX وعقدة DOM التي يجب أن تُصيَّر فيها:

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

تغيّر البوابة المكان الفعلي لعقدة DOM فقط. أما في كل النواحي الأخرى، فإن شيفرة JSX التي تصيّرها داخل بوابة تعمل كعقدة ابن للمكوّن الذي يصيّرها. فعلى سبيل المثال، يمكن للابن الوصول إلى السياق (context) الذي توفره الشجرة الأب، وتصعد الأحداث من الأبناء إلى الآباء وفق شجرة React.

#### المعاملات {/*parameters*/}

* `children`: أي شيء يمكن تصييره بواسطة React، مثل جزء من JSX (مثل `<div />` أو `<SomeComponent />`)، أو [Fragment](/reference/react/Fragment) (`<>...</>`)، أو نص أو رقم، أو مصفوفة من هذه العناصر.

* `domNode`: عقدة DOM ما، مثل تلك التي تُرجعها `document.getElementById()`. يجب أن تكون العقدة موجودة مسبقًا. تمرير عقدة DOM مختلفة أثناء التحديث سيؤدي إلى إعادة إنشاء محتوى البوابة.

* **اختياري** `key`: نص أو رقم فريد يُستخدم [مفتاحًا (key)](/learn/rendering-lists#keeping-list-items-in-order-with-key) للبوابة.

#### القيمة المُرجعة {/*returns*/}

تُرجع `createPortal` عقدة React يمكن تضمينها في JSX أو إرجاعها من مكوّن React. وإذا صادفها React في ناتج التصيير، فسيضع `children` المعطاة داخل `domNode` المعطاة.

#### محاذير {/*caveats*/}

* تنتشر الأحداث القادمة من البوابات وفق شجرة React لا شجرة DOM. فعلى سبيل المثال، إذا نقرت داخل بوابة، وكانت البوابة مغلّفة بالعنصر `<div onClick>`، فسيُستدعى معالج `onClick` ذاك. وإذا تسبب ذلك في مشكلات، فأوقف انتشار الحدث من داخل البوابة، أو انقل البوابة نفسها إلى مستوى أعلى في شجرة React.

---

## الاستخدام {/*usage*/}

### التصيير في جزء مختلف من DOM {/*rendering-to-a-different-part-of-the-dom*/}

تتيح *البوابات* (Portals) لمكوّناتك تصيير بعض أبنائها في مكان مختلف في DOM. وهذا يسمح لجزء من مكوّنك بـ«الهروب» من أي حاويات قد يكون بداخلها. فعلى سبيل المثال، يمكن لمكوّن أن يعرض نافذة حوار (modal) أو تلميحًا (tooltip) يظهر فوق بقية الصفحة وخارجها.

لإنشاء بوابة، صيّر ناتج `createPortal` مع <CodeStep step={1}>بعض JSX</CodeStep> و<CodeStep step={2}>عقدة DOM التي يجب أن يُوضع فيها</CodeStep>:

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

بدون البوابة، كانت الفقرة `<p>` الثانية ستوضع داخل `<div>` الأب، لكن البوابة «نقلتها آنيًا» إلى [`document.body`:](https://developer.mozilla.org/en-US/docs/Web/API/Document/body)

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

تغيّر البوابة المكان الفعلي لعقدة DOM فقط. أما في كل النواحي الأخرى، فإن شيفرة JSX التي تصيّرها داخل بوابة تعمل كعقدة ابن للمكوّن الذي يصيّرها. فعلى سبيل المثال، يمكن للابن الوصول إلى السياق الذي توفره الشجرة الأب، وتظل الأحداث تصعد من الأبناء إلى الآباء وفق شجرة React.

---

### تصيير نافذة حوار (modal) باستخدام بوابة {/*rendering-a-modal-dialog-with-a-portal*/}

يمكنك استخدام بوابة لإنشاء نافذة حوار تطفو فوق بقية الصفحة، حتى لو كان المكوّن الذي يستدعي النافذة داخل حاوية تحمل `overflow: hidden` أو أنماطًا أخرى تتعارض مع النافذة.

في هذا المثال، للحاويتين أنماط تفسد نافذة الحوار، لكن النافذة المصيَّرة داخل بوابة لا تتأثر لأنها، في DOM، ليست محتواة داخل عناصر JSX الأب.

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

من المهم التأكد من أن تطبيقك سهل الوصول (accessible) عند استخدام البوابات. فعلى سبيل المثال، قد تحتاج إلى إدارة تركيز لوحة المفاتيح بحيث يستطيع المستخدم نقل التركيز إلى داخل البوابة وخارجها بطريقة طبيعية.

اتبع [ممارسات WAI-ARIA لإنشاء نوافذ الحوار](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal) عند إنشائها. وإذا استخدمت حزمة من المجتمع، فتأكد من أنها سهلة الوصول وتتبع هذه الإرشادات.

</Pitfall>

---

### تصيير مكوّنات React داخل ترميز خادم لا يعتمد على React {/*rendering-react-components-into-non-react-server-markup*/}

قد تكون البوابات مفيدة إذا كان جذر React لديك جزءًا فقط من صفحة ثابتة أو مصيَّرة على الخادم ولم تُبنَ باستخدام React. فعلى سبيل المثال، إذا بُنيت صفحتك بإطار عمل خادم مثل Rails، فيمكنك إنشاء مناطق تفاعلية داخل مناطق ثابتة مثل الأشرطة الجانبية. وبالمقارنة مع وجود [عدة جذور React منفصلة،](/reference/react-dom/client/createRoot#rendering-a-page-partially-built-with-react) تتيح لك البوابات التعامل مع التطبيق على أنه شجرة React واحدة ذات حالة مشتركة، رغم أن أجزاءه تُصيَّر في أجزاء مختلفة من DOM.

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

### تصيير مكوّنات React داخل عقد DOM لا تتبع React {/*rendering-react-components-into-non-react-dom-nodes*/}

يمكنك أيضًا استخدام بوابة لإدارة محتوى عقدة DOM تُدار خارج React. فعلى سبيل المثال، افترض أنك تدمج أداة خرائط لا تعتمد على React وتريد تصيير محتوى React داخل نافذة منبثقة فيها. لفعل ذلك، صرّح عن متغير حالة `popupContainer` لتخزين عقدة DOM التي ستصيّر فيها:

```js
const [popupContainer, setPopupContainer] = useState(null);
```

عند إنشاء الأداة الخارجية، خزّن عقدة DOM التي تُرجعها الأداة لتتمكن من التصيير داخلها:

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

وهذا يتيح لك استخدام `createPortal` لتصيير محتوى React داخل `popupContainer` بمجرد أن تصبح متاحة:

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
