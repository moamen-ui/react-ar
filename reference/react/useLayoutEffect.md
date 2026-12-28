---
title: useLayoutEffect
---

<Pitfall>

قد يضر `useLayoutEffect` بالأداء. فضّل [`useEffect`](/reference/react/useEffect) كلما أمكن.

</Pitfall>

<Intro>

`useLayoutEffect` نسخة من [`useEffect`](/reference/react/useEffect) تعمل قبل أن يعيد المتصفح رسم الشاشة.

```js
useLayoutEffect(setup, dependencies?)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useLayoutEffect(setup, dependencies?)` {/*useinsertioneffect*/}

استدعِ `useLayoutEffect` لإجراء قياسات التخطيط قبل أن يعيد المتصفح رسم الشاشة:

```js
import { useState, useRef, useLayoutEffect } from 'react';

function Tooltip() {
  const ref = useRef(null);
  const [tooltipHeight, setTooltipHeight] = useState(0);

  useLayoutEffect(() => {
    const { height } = ref.current.getBoundingClientRect();
    setTooltipHeight(height);
  }, []);
  // ...
```


[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `setup`: الدالة التي تحتوي على منطق التأثير (Effect). يمكن لدالة الإعداد أن تُرجع اختياريًا دالة *تنظيف*. بعد أن [يلتزم مكوّنك (commit)](/learn/render-and-commit#step-3-react-commits-changes-to-the-dom) بالتغييرات في DOM وقبل أن يعيد المتصفح رسم الشاشة، سينفّذ React دالة الإعداد. وبعد كل التزام تتغير فيه التبعيات، سينفّذ React أولًا دالة التنظيف (إن وفّرتها) بالقيم القديمة، ثم ينفّذ دالة الإعداد بالقيم الجديدة. وقبل إزالة مكوّنك من DOM، سينفّذ React دالة التنظيف.

* **اختياري** `dependencies`: قائمة بجميع القيم التفاعلية المشار إليها داخل شيفرة `setup`. تشمل القيم التفاعلية الخصائص (props) والحالة وجميع المتغيرات والدوال المعلنة مباشرةً في جسم المكوّن. إذا كان المدقق (linter) [مهيّأً لـ React](/learn/editor-setup#linting)، فسيتحقق من أن كل قيمة تفاعلية محددة بشكل صحيح كتبعية. يجب أن يكون عدد عناصر قائمة التبعيات ثابتًا وأن تُكتب مباشرةً بالصيغة `[dep1, dep2, dep3]`. سيقارن React كل تبعية بقيمتها السابقة باستخدام المقارنة [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is). وإذا حذفت هذا الوسيط، فسيُعاد تنفيذ التأثير بعد كل التزام للمكوّن.

#### القيمة المُرجعة {/*returns*/}

يُرجع `useLayoutEffect` القيمة `undefined`.

#### محاذير {/*caveats*/}

* `useLayoutEffect` خطّاف (Hook)، لذا يمكنك استدعاؤه فقط **في المستوى الأعلى من مكوّنك** أو في خطّافاتك الخاصة. ولا يمكنك استدعاؤه داخل حلقات أو شروط. وإذا احتجت إلى ذلك، فاستخرج مكوّنًا وانقل التأثير إليه.

* عندما يكون الوضع الصارم (Strict Mode) مفعّلًا، سينفّذ React **دورة إضافية واحدة من الإعداد والتنظيف في التطوير فقط** قبل أول إعداد حقيقي. هذا اختبار ضغط يضمن أن منطق التنظيف "يعكس" منطق الإعداد وأنه يوقف كل ما يفعله الإعداد أو يتراجع عنه. وإذا سبّب ذلك مشكلة، فـ[اكتب دالة التنظيف.](/learn/synchronizing-with-effects#how-to-handle-the-effect-firing-twice-in-development)

* إذا كانت بعض تبعياتك كائنات أو دوالًا معرّفة داخل المكوّن، فهناك خطر أن **تتسبب في إعادة تنفيذ التأثير أكثر من اللازم.** ولإصلاح ذلك، أزل تبعيات [الكائنات](/reference/react/useEffect#removing-unnecessary-object-dependencies) و[الدوال](/reference/react/useEffect#removing-unnecessary-function-dependencies) غير الضرورية. ويمكنك أيضًا [استخراج تحديثات الحالة](/reference/react/useEffect#updating-state-based-on-previous-state-from-an-effect) و[المنطق غير التفاعلي](/reference/react/useEffect#reading-the-latest-props-and-state-from-an-effect) إلى خارج التأثير.

* التأثيرات **تعمل في العميل فقط.** ولا تعمل أثناء التصيير على الخادم.

* الشيفرة داخل `useLayoutEffect` وجميع تحديثات الحالة المجدولة منه **تمنع المتصفح من إعادة رسم الشاشة.** وعند الإفراط في استخدامه يصبح تطبيقك بطيئًا. فضّل [`useEffect`](/reference/react/useEffect) كلما أمكن.

* إذا أطلقت تحديثًا للحالة داخل `useLayoutEffect`، فسينفّذ React جميع التأثيرات المتبقية فورًا، بما فيها `useEffect`.

---

## الاستخدام {/*usage*/}

### قياس التخطيط قبل أن يعيد المتصفح رسم الشاشة {/*measuring-layout-before-the-browser-repaints-the-screen*/}

معظم المكوّنات لا تحتاج إلى معرفة موضعها وحجمها على الشاشة لتقرر ما ستصيّره. فهي تُرجع بعض JSX فقط. ثم يحسب المتصفح *تخطيطها* (الموضع والحجم) ويعيد رسم الشاشة.

أحيانًا لا يكفي ذلك. تخيّل تلميحًا (tooltip) يظهر بجانب عنصر ما عند تمرير المؤشر فوقه. إذا كانت المساحة كافية، فينبغي أن يظهر التلميح فوق العنصر، وإذا لم يتسع فينبغي أن يظهر تحته. ولتصيير التلميح في موضعه النهائي الصحيح، تحتاج إلى معرفة ارتفاعه (أي هل يتسع في الأعلى).

لفعل ذلك، تحتاج إلى التصيير على مرحلتين:

1. صيّر التلميح في أي مكان (حتى لو كان موضعه خاطئًا).
2. قِس ارتفاعه وقرر أين تضعه.
3. صيّر التلميح *مرة أخرى* في المكان الصحيح.

**يجب أن يحدث كل هذا قبل أن يعيد المتصفح رسم الشاشة.** فأنت لا تريد أن يرى المستخدم التلميح وهو يتحرك. استدعِ `useLayoutEffect` لإجراء قياسات التخطيط قبل أن يعيد المتصفح رسم الشاشة:

```js {5-8}
function Tooltip() {
  const ref = useRef(null);
  const [tooltipHeight, setTooltipHeight] = useState(0); // You don't know real height yet

  useLayoutEffect(() => {
    const { height } = ref.current.getBoundingClientRect();
    setTooltipHeight(height); // Re-render now that you know the real height
  }, []);

  // ...use tooltipHeight in the rendering logic below...
}
```

وهكذا يعمل الأمر خطوة بخطوة:

1. يُصيَّر `Tooltip` بالقيمة الأولية `tooltipHeight = 0` (فقد يكون موضع التلميح خاطئًا).
2. يضعه React في DOM وينفّذ الشيفرة الموجودة في `useLayoutEffect`.
3. `useLayoutEffect` لديك [يقيس ارتفاع](https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect) محتوى التلميح ويطلق إعادة تصيير فورية.
4. يُصيَّر `Tooltip` مرة أخرى بالقيمة الحقيقية لـ `tooltipHeight` (فيكون التلميح في موضعه الصحيح).
5. يحدّثه React في DOM، ثم يعرض المتصفح التلميح أخيرًا.

مرّر المؤشر فوق الأزرار أدناه وشاهد كيف يعدّل التلميح موضعه بحسب اتساع المكان:

<Sandpack>

```js
import ButtonWithTooltip from './ButtonWithTooltip.js';

export default function App() {
  return (
    <div>
      <ButtonWithTooltip
        tooltipContent={
          <div>
            This tooltip does not fit above the button.
            <br />
            This is why it's displayed below instead!
          </div>
        }
      >
        Hover over me (tooltip above)
      </ButtonWithTooltip>
      <div style={{ height: 50 }} />
      <ButtonWithTooltip
        tooltipContent={
          <div>This tooltip fits above the button</div>
        }
      >
        Hover over me (tooltip below)
      </ButtonWithTooltip>
      <div style={{ height: 50 }} />
      <ButtonWithTooltip
        tooltipContent={
          <div>This tooltip fits above the button</div>
        }
      >
        Hover over me (tooltip below)
      </ButtonWithTooltip>
    </div>
  );
}
```

```js src/ButtonWithTooltip.js
import { useState, useRef } from 'react';
import Tooltip from './Tooltip.js';

export default function ButtonWithTooltip({ tooltipContent, ...rest }) {
  const [targetRect, setTargetRect] = useState(null);
  const buttonRef = useRef(null);
  return (
    <>
      <button
        {...rest}
        ref={buttonRef}
        onPointerEnter={() => {
          const rect = buttonRef.current.getBoundingClientRect();
          setTargetRect({
            left: rect.left,
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
          });
        }}
        onPointerLeave={() => {
          setTargetRect(null);
        }}
      />
      {targetRect !== null && (
        <Tooltip targetRect={targetRect}>
          {tooltipContent}
        </Tooltip>
      )
    }
    </>
  );
}
```

```js src/Tooltip.js active
import { useRef, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import TooltipContainer from './TooltipContainer.js';

export default function Tooltip({ children, targetRect }) {
  const ref = useRef(null);
  const [tooltipHeight, setTooltipHeight] = useState(0);

  useLayoutEffect(() => {
    const { height } = ref.current.getBoundingClientRect();
    setTooltipHeight(height);
    console.log('Measured tooltip height: ' + height);
  }, []);

  let tooltipX = 0;
  let tooltipY = 0;
  if (targetRect !== null) {
    tooltipX = targetRect.left;
    tooltipY = targetRect.top - tooltipHeight;
    if (tooltipY < 0) {
      // It doesn't fit above, so place below.
      tooltipY = targetRect.bottom;
    }
  }

  return createPortal(
    <TooltipContainer x={tooltipX} y={tooltipY} contentRef={ref}>
      {children}
    </TooltipContainer>,
    document.body
  );
}
```

```js src/TooltipContainer.js
export default function TooltipContainer({ children, x, y, contentRef }) {
  return (
    <div
      style={{
        position: 'absolute',
        pointerEvents: 'none',
        left: 0,
        top: 0,
        transform: `translate3d(${x}px, ${y}px, 0)`
      }}
    >
      <div ref={contentRef} className="tooltip">
        {children}
      </div>
    </div>
  );
}
```

```css
.tooltip {
  color: white;
  background: #222;
  border-radius: 4px;
  padding: 4px;
}
```

</Sandpack>

لاحظ أنه رغم أن المكوّن `Tooltip` يجب أن يُصيَّر على مرحلتين (أولًا بقيمة `tooltipHeight` الأولية `0`، ثم بالارتفاع الحقيقي المقيس)، فإنك لا ترى إلا النتيجة النهائية. ولهذا تحتاج إلى `useLayoutEffect` بدلًا من [`useEffect`](/reference/react/useEffect) في هذا المثال. لننظر إلى الفرق بالتفصيل أدناه.

<Recipes titleText="useLayoutEffect مقابل useEffect" titleId="examples">

#### يمنع `useLayoutEffect` المتصفح من إعادة الرسم {/*uselayouteffect-blocks-the-browser-from-repainting*/}

يضمن React أن الشيفرة داخل `useLayoutEffect` وأي تحديثات للحالة مجدولة داخلها ستُعالَج **قبل أن يعيد المتصفح رسم الشاشة.** وهذا يتيح لك تصيير التلميح وقياسه ثم إعادة تصييره دون أن يلاحظ المستخدم التصيير الإضافي الأول. بعبارة أخرى، يمنع `useLayoutEffect` المتصفح من الرسم.

<Sandpack>

```js
import ButtonWithTooltip from './ButtonWithTooltip.js';

export default function App() {
  return (
    <div>
      <ButtonWithTooltip
        tooltipContent={
          <div>
            This tooltip does not fit above the button.
            <br />
            This is why it's displayed below instead!
          </div>
        }
      >
        Hover over me (tooltip above)
      </ButtonWithTooltip>
      <div style={{ height: 50 }} />
      <ButtonWithTooltip
        tooltipContent={
          <div>This tooltip fits above the button</div>
        }
      >
        Hover over me (tooltip below)
      </ButtonWithTooltip>
      <div style={{ height: 50 }} />
      <ButtonWithTooltip
        tooltipContent={
          <div>This tooltip fits above the button</div>
        }
      >
        Hover over me (tooltip below)
      </ButtonWithTooltip>
    </div>
  );
}
```

```js src/ButtonWithTooltip.js
import { useState, useRef } from 'react';
import Tooltip from './Tooltip.js';

export default function ButtonWithTooltip({ tooltipContent, ...rest }) {
  const [targetRect, setTargetRect] = useState(null);
  const buttonRef = useRef(null);
  return (
    <>
      <button
        {...rest}
        ref={buttonRef}
        onPointerEnter={() => {
          const rect = buttonRef.current.getBoundingClientRect();
          setTargetRect({
            left: rect.left,
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
          });
        }}
        onPointerLeave={() => {
          setTargetRect(null);
        }}
      />
      {targetRect !== null && (
        <Tooltip targetRect={targetRect}>
          {tooltipContent}
        </Tooltip>
      )
    }
    </>
  );
}
```

```js src/Tooltip.js active
import { useRef, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import TooltipContainer from './TooltipContainer.js';

export default function Tooltip({ children, targetRect }) {
  const ref = useRef(null);
  const [tooltipHeight, setTooltipHeight] = useState(0);

  useLayoutEffect(() => {
    const { height } = ref.current.getBoundingClientRect();
    setTooltipHeight(height);
  }, []);

  let tooltipX = 0;
  let tooltipY = 0;
  if (targetRect !== null) {
    tooltipX = targetRect.left;
    tooltipY = targetRect.top - tooltipHeight;
    if (tooltipY < 0) {
      // It doesn't fit above, so place below.
      tooltipY = targetRect.bottom;
    }
  }

  return createPortal(
    <TooltipContainer x={tooltipX} y={tooltipY} contentRef={ref}>
      {children}
    </TooltipContainer>,
    document.body
  );
}
```

```js src/TooltipContainer.js
export default function TooltipContainer({ children, x, y, contentRef }) {
  return (
    <div
      style={{
        position: 'absolute',
        pointerEvents: 'none',
        left: 0,
        top: 0,
        transform: `translate3d(${x}px, ${y}px, 0)`
      }}
    >
      <div ref={contentRef} className="tooltip">
        {children}
      </div>
    </div>
  );
}
```

```css
.tooltip {
  color: white;
  background: #222;
  border-radius: 4px;
  padding: 4px;
}
```

</Sandpack>

<Solution />

#### لا يمنع `useEffect` المتصفح {/*useeffect-does-not-block-the-browser*/}

هذا هو المثال نفسه، لكن باستخدام [`useEffect`](/reference/react/useEffect) بدلًا من `useLayoutEffect`. إذا كنت تستخدم جهازًا أبطأ، فقد تلاحظ أحيانًا أن التلميح "يومض"، فترى موضعه الأولي لوهلة قبل الموضع المصحَّح.

<Sandpack>

```js
import ButtonWithTooltip from './ButtonWithTooltip.js';

export default function App() {
  return (
    <div>
      <ButtonWithTooltip
        tooltipContent={
          <div>
            This tooltip does not fit above the button.
            <br />
            This is why it's displayed below instead!
          </div>
        }
      >
        Hover over me (tooltip above)
      </ButtonWithTooltip>
      <div style={{ height: 50 }} />
      <ButtonWithTooltip
        tooltipContent={
          <div>This tooltip fits above the button</div>
        }
      >
        Hover over me (tooltip below)
      </ButtonWithTooltip>
      <div style={{ height: 50 }} />
      <ButtonWithTooltip
        tooltipContent={
          <div>This tooltip fits above the button</div>
        }
      >
        Hover over me (tooltip below)
      </ButtonWithTooltip>
    </div>
  );
}
```

```js src/ButtonWithTooltip.js
import { useState, useRef } from 'react';
import Tooltip from './Tooltip.js';

export default function ButtonWithTooltip({ tooltipContent, ...rest }) {
  const [targetRect, setTargetRect] = useState(null);
  const buttonRef = useRef(null);
  return (
    <>
      <button
        {...rest}
        ref={buttonRef}
        onPointerEnter={() => {
          const rect = buttonRef.current.getBoundingClientRect();
          setTargetRect({
            left: rect.left,
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
          });
        }}
        onPointerLeave={() => {
          setTargetRect(null);
        }}
      />
      {targetRect !== null && (
        <Tooltip targetRect={targetRect}>
          {tooltipContent}
        </Tooltip>
      )
    }
    </>
  );
}
```

```js src/Tooltip.js active
import { useRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import TooltipContainer from './TooltipContainer.js';

export default function Tooltip({ children, targetRect }) {
  const ref = useRef(null);
  const [tooltipHeight, setTooltipHeight] = useState(0);

  useEffect(() => {
    const { height } = ref.current.getBoundingClientRect();
    setTooltipHeight(height);
  }, []);

  let tooltipX = 0;
  let tooltipY = 0;
  if (targetRect !== null) {
    tooltipX = targetRect.left;
    tooltipY = targetRect.top - tooltipHeight;
    if (tooltipY < 0) {
      // It doesn't fit above, so place below.
      tooltipY = targetRect.bottom;
    }
  }

  return createPortal(
    <TooltipContainer x={tooltipX} y={tooltipY} contentRef={ref}>
      {children}
    </TooltipContainer>,
    document.body
  );
}
```

```js src/TooltipContainer.js
export default function TooltipContainer({ children, x, y, contentRef }) {
  return (
    <div
      style={{
        position: 'absolute',
        pointerEvents: 'none',
        left: 0,
        top: 0,
        transform: `translate3d(${x}px, ${y}px, 0)`
      }}
    >
      <div ref={contentRef} className="tooltip">
        {children}
      </div>
    </div>
  );
}
```

```css
.tooltip {
  color: white;
  background: #222;
  border-radius: 4px;
  padding: 4px;
}
```

</Sandpack>

ولتسهيل إعادة إنتاج الخلل، تضيف هذه النسخة تأخيرًا مصطنعًا أثناء التصيير. سيسمح React للمتصفح برسم الشاشة قبل أن يعالج تحديث الحالة داخل `useEffect`. ونتيجة لذلك، يومض التلميح:

<Sandpack>

```js
import ButtonWithTooltip from './ButtonWithTooltip.js';

export default function App() {
  return (
    <div>
      <ButtonWithTooltip
        tooltipContent={
          <div>
            This tooltip does not fit above the button.
            <br />
            This is why it's displayed below instead!
          </div>
        }
      >
        Hover over me (tooltip above)
      </ButtonWithTooltip>
      <div style={{ height: 50 }} />
      <ButtonWithTooltip
        tooltipContent={
          <div>This tooltip fits above the button</div>
        }
      >
        Hover over me (tooltip below)
      </ButtonWithTooltip>
      <div style={{ height: 50 }} />
      <ButtonWithTooltip
        tooltipContent={
          <div>This tooltip fits above the button</div>
        }
      >
        Hover over me (tooltip below)
      </ButtonWithTooltip>
    </div>
  );
}
```

```js src/ButtonWithTooltip.js
import { useState, useRef } from 'react';
import Tooltip from './Tooltip.js';

export default function ButtonWithTooltip({ tooltipContent, ...rest }) {
  const [targetRect, setTargetRect] = useState(null);
  const buttonRef = useRef(null);
  return (
    <>
      <button
        {...rest}
        ref={buttonRef}
        onPointerEnter={() => {
          const rect = buttonRef.current.getBoundingClientRect();
          setTargetRect({
            left: rect.left,
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
          });
        }}
        onPointerLeave={() => {
          setTargetRect(null);
        }}
      />
      {targetRect !== null && (
        <Tooltip targetRect={targetRect}>
          {tooltipContent}
        </Tooltip>
      )
    }
    </>
  );
}
```

```js {expectedErrors: {'react-compiler': [10, 11]}} src/Tooltip.js active
import { useRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import TooltipContainer from './TooltipContainer.js';

export default function Tooltip({ children, targetRect }) {
  const ref = useRef(null);
  const [tooltipHeight, setTooltipHeight] = useState(0);

  // This artificially slows down rendering
  let now = performance.now();
  while (performance.now() - now < 100) {
    // Do nothing for a bit...
  }

  useEffect(() => {
    const { height } = ref.current.getBoundingClientRect();
    setTooltipHeight(height);
  }, []);

  let tooltipX = 0;
  let tooltipY = 0;
  if (targetRect !== null) {
    tooltipX = targetRect.left;
    tooltipY = targetRect.top - tooltipHeight;
    if (tooltipY < 0) {
      // It doesn't fit above, so place below.
      tooltipY = targetRect.bottom;
    }
  }

  return createPortal(
    <TooltipContainer x={tooltipX} y={tooltipY} contentRef={ref}>
      {children}
    </TooltipContainer>,
    document.body
  );
}
```

```js src/TooltipContainer.js
export default function TooltipContainer({ children, x, y, contentRef }) {
  return (
    <div
      style={{
        position: 'absolute',
        pointerEvents: 'none',
        left: 0,
        top: 0,
        transform: `translate3d(${x}px, ${y}px, 0)`
      }}
    >
      <div ref={contentRef} className="tooltip">
        {children}
      </div>
    </div>
  );
}
```

```css
.tooltip {
  color: white;
  background: #222;
  border-radius: 4px;
  padding: 4px;
}
```

</Sandpack>

عدّل هذا المثال إلى `useLayoutEffect` ولاحظ أنه يمنع الرسم حتى لو أُبطئ التصيير.

<Solution />

</Recipes>

<Note>

التصيير على مرحلتين ومنع المتصفح يضرّان بالأداء. حاول تجنب ذلك عندما تستطيع.

</Note>

---

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### يظهر لي خطأ: "`useLayoutEffect` does nothing on the server" {/*im-getting-an-error-uselayouteffect-does-nothing-on-the-server*/}

الغرض من `useLayoutEffect` هو أن يتيح لمكوّنك [استخدام معلومات التخطيط في التصيير:](#measuring-layout-before-the-browser-repaints-the-screen)

1. صيّر المحتوى الأولي.
2. قِس التخطيط *قبل أن يعيد المتصفح رسم الشاشة.*
3. صيّر المحتوى النهائي باستخدام معلومات التخطيط التي قرأتها.

عندما تستخدم أنت أو إطار العمل لديك [التصيير على الخادم](/reference/react-dom/server)، يُصيَّر تطبيق React إلى HTML على الخادم في التصيير الأول. وهذا يتيح لك عرض HTML الأولي قبل تحميل شيفرة JavaScript.

المشكلة أنه لا توجد معلومات تخطيط على الخادم.

في [المثال السابق](#measuring-layout-before-the-browser-repaints-the-screen)، يتيح استدعاء `useLayoutEffect` في المكوّن `Tooltip` أن يضع نفسه في الموضع الصحيح (فوق المحتوى أو تحته) بحسب ارتفاع المحتوى. ولو حاولت تصيير `Tooltip` ضمن HTML الأولي القادم من الخادم، لاستحال تحديد ذلك. فلا يوجد تخطيط بعدُ على الخادم! لذا حتى لو صيّرته على الخادم، فسيقفز موضعه في العميل بعد تحميل JavaScript وتشغيلها.

وعادةً لا تحتاج المكوّنات التي تعتمد على معلومات التخطيط إلى التصيير على الخادم أصلًا. فمثلًا، ربما لا معنى لإظهار `Tooltip` في التصيير الأول، لأنه يُطلَق بتفاعل من العميل.

ومع ذلك، إذا واجهت هذه المشكلة، فلديك عدة خيارات:

- استبدل `useLayoutEffect` بـ [`useEffect`.](/reference/react/useEffect) وهذا يخبر React أنه لا بأس بعرض نتيجة التصيير الأول دون منع الرسم (لأن HTML الأصلي سيصبح مرئيًا قبل تشغيل التأثير).

- أو استدعِ [`use(browser())`](/reference/react/use#use-browser) لتعليم المكوّن على أنه للمتصفح فقط. وسيستبدل React محتواه حتى أقرب حدّ [`<Suspense>`](/reference/react/Suspense) بمحتوى بديل (fallback) للتحميل (مثل مؤشر دوّار أو هيكل متوهّج) أثناء التصيير على الخادم.

- أو [علّم مكوّنك على أنه للعميل فقط.](/reference/react/Suspense#providing-a-fallback-for-server-errors-and-client-only-content) وهذا يخبر React أن يستبدل محتواه حتى أقرب حدّ `<Suspense>` بمحتوى بديل للتحميل أثناء التصيير على الخادم.

- أو يمكنك تصيير مكوّن يستخدم `useLayoutEffect` بعد الترطيب (hydration) فقط. احتفظ بحالة منطقية `isMounted` قيمتها الأولية `false`، واضبطها على `true` داخل استدعاء `useEffect`. ويمكن حينها أن يكون منطق التصيير لديك مثل `return isMounted ? <RealContent /> : <FallbackContent />`. وعلى الخادم وأثناء الترطيب، سيرى المستخدم `FallbackContent` الذي ينبغي ألا يستدعي `useLayoutEffect`. ثم يستبدله React بـ `RealContent` الذي يعمل في العميل فقط ويمكن أن يتضمن استدعاءات `useLayoutEffect`.

- إذا كنت تزامن مكوّنك مع مخزن بيانات خارجي وتعتمد على `useLayoutEffect` لأسباب غير قياس التخطيط، ففكّر في استخدام [`useSyncExternalStore`](/reference/react/useSyncExternalStore) بدلًا منه، فهو [يدعم التصيير على الخادم.](/reference/react/useSyncExternalStore#adding-support-for-server-rendering)
