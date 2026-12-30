---
title: 'درس تطبيقي: لعبة تيك تاك تو'
---

<Intro>

ستبني في هذا الدرس لعبة تيك تاك تو (tic-tac-toe) صغيرة. لا يفترض هذا الدرس أي معرفة سابقة بـ React. التقنيات التي ستتعلمها فيه أساسية لبناء أي تطبيق React، وفهمها بالكامل سيمنحك فهمًا عميقًا لـ React.

</Intro>

<Note>

هذا الدرس مصمم لمن يفضلون **التعلم بالممارسة** ويريدون تجربة صنع شيء ملموس بسرعة. إذا كنت تفضل تعلم كل مفهوم خطوة بخطوة، فابدأ بصفحة [وصف واجهة المستخدم.](/learn/describing-the-ui)

</Note>

ينقسم هذا الدرس إلى عدة أقسام:

- [التجهيز للدرس](#setup-for-the-tutorial): سيعطيك **نقطة انطلاق** لمتابعة الدرس.
- [نظرة عامة](#overview): سيعلمك **أساسيات** React: الـ components والـ props والحالة (state).
- [إكمال اللعبة](#completing-the-game): سيعلمك **أكثر التقنيات شيوعًا** في تطوير React.
- [إضافة السفر عبر الزمن](#adding-time-travel): سيعطيك **فهمًا أعمق** لنقاط القوة التي ينفرد بها React.

### ماذا ستبني؟ {/*what-are-you-building*/}

في هذا الدرس، ستبني لعبة تيك تاك تو تفاعلية باستخدام React.

يمكنك أن ترى هنا كيف ستبدو عند الانتهاء منها:

<Sandpack>

```js src/App.js
import { useState } from 'react';

function Square({ value, onSquareClick }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}

export default function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
  }

  const moves = history.map((squares, move) => {
    let description;
    if (move > 0) {
      description = 'Go to move #' + move;
    } else {
      description = 'Go to game start';
    }
    return (
      <li key={move}>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <ol>{moves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

</Sandpack>

إذا لم تكن الشيفرة مفهومة لك بعد، أو إذا لم تكن معتادًا على صياغتها (syntax)، فلا تقلق! الهدف من هذا الدرس مساعدتك على فهم React وصياغته.

نوصيك بتجربة لعبة تيك تاك تو أعلاه قبل متابعة الدرس. إحدى الميزات التي ستلاحظها هي وجود قائمة مرقمة على يمين لوحة اللعبة. تعطيك هذه القائمة سجلًا بجميع الحركات التي حدثت في اللعبة، وتُحدَّث مع تقدم اللعبة.

بعد أن تجرب لعبة تيك تاك تو المكتملة، تابع التمرير. ستبدأ في هذا الدرس بقالب أبسط. خطوتنا التالية هي تجهيزك حتى تتمكن من بدء بناء اللعبة.

## التجهيز للدرس {/*setup-for-the-tutorial*/}

في محرر الشيفرة المباشر أدناه، انقر على **Fork** في الزاوية اليمنى العليا لفتح المحرر في علامة تبويب جديدة باستخدام موقع CodeSandbox. يتيح لك CodeSandbox كتابة الشيفرة في متصفحك ومعاينة التطبيق الذي أنشأته كما سيراه المستخدمون. يجب أن تعرض علامة التبويب الجديدة مربعًا فارغًا وشيفرة البداية لهذا الدرس.

<Sandpack>

```js src/App.js
export default function Square() {
  return <button className="square">X</button>;
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

</Sandpack>

<Note>

يمكنك أيضًا متابعة هذا الدرس باستخدام بيئة التطوير المحلية لديك. للقيام بذلك، تحتاج إلى:

1. تثبيت [Node.js](https://nodejs.org/en/)
1. في علامة تبويب CodeSandbox التي فتحتها سابقًا، اضغط على زر الزاوية اليسرى العليا لفتح القائمة، ثم اختر منها **Download Sandbox** لتنزيل أرشيف الملفات على جهازك
1. فك ضغط الأرشيف، ثم افتح الطرفية (terminal) واستخدم `cd` للانتقال إلى المجلد الذي فككت ضغطه
1. تثبيت الـ dependencies باستخدام `npm install`
1. تشغيل `npm start` لبدء خادم (server) محلي، ثم اتباع التعليمات لعرض الشيفرة وهي تعمل في المتصفح

إذا واجهتك مشكلة، فلا تدعها توقفك! تابع الدرس عبر الإنترنت بدلًا من ذلك، وحاول الإعداد المحلي مرة أخرى لاحقًا.

</Note>

## نظرة عامة {/*overview*/}

الآن وقد أصبحت جاهزًا، لنلقِ نظرة عامة على React!

### فحص شيفرة البداية {/*inspecting-the-starter-code*/}

سترى في CodeSandbox ثلاثة أقسام رئيسية:

![CodeSandbox مع شيفرة البداية](../images/tutorial/react-starter-code-codesandbox.png)

1. قسم _الملفات_ (Files)، وفيه قائمة بملفات مثل `App.js` و`index.js` و`styles.css` في المجلد `src`، ومجلد يسمى `public`
1. _محرر الشيفرة_ حيث سترى الشيفرة المصدرية للملف الذي حددته
1. قسم _المتصفح_ (Browser) حيث سترى كيف ستُعرض الشيفرة التي كتبتها

يجب أن يكون الملف `App.js` محددًا في قسم _الملفات_. ويجب أن تكون محتويات هذا الملف في _محرر الشيفرة_ كالتالي:

```jsx
export default function Square() {
  return <button className="square">X</button>;
}
```

يجب أن يعرض قسم _المتصفح_ مربعًا بداخله X هكذا:

![مربع يحتوي على X](../images/tutorial/x-filled-square.png)

لنلقِ الآن نظرة على الملفات الموجودة في شيفرة البداية.

#### `App.js` {/*appjs*/}

تنشئ الشيفرة الموجودة في `App.js` _component_. في React، الـ component هو قطعة شيفرة قابلة لإعادة الاستخدام تمثّل جزءًا من واجهة المستخدم. وتُستخدم الـ components لعمل render لعناصر (element) واجهة المستخدم في تطبيقك وإدارتها وتحديثها. لننظر إلى الـ component سطرًا بسطر لنرى ما يحدث:

```js {1}
export default function Square() {
  return <button className="square">X</button>;
}
```

يعرّف السطر الأول دالة (function) اسمها `Square`. تجعل الكلمة المفتاحية `export` في JavaScript هذه الدالة متاحة خارج هذا الملف. وتخبر الكلمة المفتاحية `default` الملفات الأخرى التي تستخدم شيفرتك بأنها الدالة الرئيسية في ملفك.

```js {2}
export default function Square() {
  return <button className="square">X</button>;
}
```

يُرجع السطر الثاني زرًا. تعني الكلمة المفتاحية `return` في JavaScript أن كل ما يأتي بعدها يُرجَع كقيمة إلى مستدعي الدالة. `<button>` هو *عنصر JSX*. عنصر JSX هو مزيج من شيفرة JavaScript ووسوم HTML يصف ما تريد عرضه. `className="square"` هي خاصية (property) للزر، أو *prop*، تخبر CSS بكيفية تنسيق الزر. `X` هو النص المعروض داخل الزر، و`</button>` يغلق عنصر JSX للإشارة إلى أن أي محتوى يليه لا ينبغي وضعه داخل الزر.

#### `styles.css` {/*stylescss*/}

انقر على الملف المسمى `styles.css` في قسم _الملفات_ في CodeSandbox. يعرّف هذا الملف أنماط تطبيق React الخاص بك. يعرّف أول _محددَي CSS_ (`*` و`body`) نمط أجزاء كبيرة من تطبيقك، بينما يعرّف المحدد `.square` نمط أي component ضُبطت فيه الخاصية `className` على `square`. وفي شيفرتك، سيطابق ذلك الزر الموجود في الـ component Square في الملف `App.js`.

#### `index.js` {/*indexjs*/}

انقر على الملف المسمى `index.js` في قسم _الملفات_ في CodeSandbox. لن تعدّل هذا الملف خلال الدرس، لكنه الجسر بين الـ component الذي أنشأته في الملف `App.js` ومتصفح الويب.

```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

import App from './App';
```

تجمع الأسطر من 1 إلى 5 كل القطع اللازمة معًا:

* React
* مكتبة React للتواصل مع متصفحات الويب (React DOM)
* أنماط الـ components
* الـ component الذي أنشأته في `App.js`.

يجمع باقي الملف كل القطع معًا ويحقن المنتج النهائي في `index.html` الموجود في المجلد `public`.

### بناء اللوحة {/*building-the-board*/}

لنعد إلى `App.js`. هنا ستقضي بقية الدرس.

اللوحة حاليًا مربع واحد فقط، لكنك تحتاج إلى تسعة! إذا اكتفيت بمحاولة نسخ المربع ولصقه لتصنع مربعين هكذا:

```js {2}
export default function Square() {
  return <button className="square">X</button><button className="square">X</button>;
}
```

فستحصل على هذا الخطأ:

<ConsoleBlock level="error">

/src/App.js: Adjacent JSX elements must be wrapped in an enclosing tag. Did you want a JSX Fragment `<>...</>`?

</ConsoleBlock>

يجب أن تُرجع الـ components في React عنصر (element) JSX واحدًا، لا عدة عناصر JSX متجاورة مثل زرين. لإصلاح ذلك، يمكنك استخدام *Fragments* (أي `<>` و`</>`) لتغليف عدة عناصر JSX متجاورة هكذا:

```js {3-6}
export default function Square() {
  return (
    <>
      <button className="square">X</button>
      <button className="square">X</button>
    </>
  );
}
```

الآن يجب أن ترى:

![مربعان يحتويان على X](../images/tutorial/two-x-filled-squares.png)

رائع! ما عليك الآن إلا النسخ واللصق عدة مرات لإضافة تسعة مربعات و...

![تسعة مربعات تحتوي على X في سطر واحد](../images/tutorial/nine-x-filled-squares.png)

أوه لا! المربعات كلها في سطر واحد، وليست في شبكة كما تحتاج للوحة. لإصلاح ذلك، ستحتاج إلى تجميع المربعات في صفوف باستخدام عناصر `div` وإضافة بعض أصناف (class) CSS. وفي أثناء ذلك، ستعطي كل مربع رقمًا للتأكد من أنك تعرف مكان عرض كل مربع.

في الملف `App.js`، حدّث الـ component `Square` ليبدو هكذا:

```js {3-19}
export default function Square() {
  return (
    <>
      <div className="board-row">
        <button className="square">1</button>
        <button className="square">2</button>
        <button className="square">3</button>
      </div>
      <div className="board-row">
        <button className="square">4</button>
        <button className="square">5</button>
        <button className="square">6</button>
      </div>
      <div className="board-row">
        <button className="square">7</button>
        <button className="square">8</button>
        <button className="square">9</button>
      </div>
    </>
  );
}
```

تنسّق شيفرة CSS المعرّفة في `styles.css` عناصر div التي لها `className` بقيمة `board-row`. والآن بعد أن جمّعت الـ components في صفوف باستخدام عناصر `div` المنسّقة، أصبحت لديك لوحة تيك تاك تو:

![لوحة تيك تاك تو مملوءة بالأرقام من 1 إلى 9](../images/tutorial/number-filled-board.png)

لكن لديك الآن مشكلة. الـ component المسمى `Square` لم يعد مربعًا في الحقيقة. لنصلح ذلك بتغيير اسمه إلى `Board`:

```js {1}
export default function Board() {
  //...
}
```

في هذه المرحلة، يجب أن تبدو شيفرتك هكذا تقريبًا:

<Sandpack>

```js
export default function Board() {
  return (
    <>
      <div className="board-row">
        <button className="square">1</button>
        <button className="square">2</button>
        <button className="square">3</button>
      </div>
      <div className="board-row">
        <button className="square">4</button>
        <button className="square">5</button>
        <button className="square">6</button>
      </div>
      <div className="board-row">
        <button className="square">7</button>
        <button className="square">8</button>
        <button className="square">9</button>
      </div>
    </>
  );
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

</Sandpack>

<Note>

بسسست... هذا كثير من الكتابة! لا بأس بنسخ الشيفرة ولصقها من هذه الصفحة. لكن إذا كنت مستعدًا لتحدٍّ صغير، فنوصيك بألا تنسخ إلا الشيفرة التي كتبتها بنفسك يدويًا مرة واحدة على الأقل.

</Note>

### تمرير البيانات من خلال الـ props {/*passing-data-through-props*/}

بعد ذلك، ستحتاج إلى تغيير قيمة المربع من فارغ إلى "X" عندما ينقر المستخدم عليه. وبالطريقة التي بنيت بها اللوحة حتى الآن، سيكون عليك نسخ الشيفرة التي تحدّث المربع ولصقها تسع مرات (مرة لكل مربع لديك)! بدلًا من النسخ واللصق، تتيح لك بنية الـ components في React إنشاء component قابل لإعادة الاستخدام لتجنب الشيفرة الفوضوية المكررة.

أولًا، ستنسخ السطر الذي يعرّف مربعك الأول (`<button className="square">1</button>`) من الـ component `Board` إلى component `Square` جديد:

```js {1-3}
function Square() {
  return <button className="square">1</button>;
}

export default function Board() {
  // ...
}
```

ثم ستحدّث الـ component Board ليعرض الـ component `Square` هذا باستخدام صياغة (syntax) JSX:

```js {5-19}
// ...
export default function Board() {
  return (
    <>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
    </>
  );
}
```

لاحظ أنه على عكس عناصر `div` في المتصفح، يجب أن تبدأ أسماء الـ components الخاصة بك `Board` و`Square` بحرف كبير.

لنلقِ نظرة:

![لوحة مملوءة بالرقم 1](../images/tutorial/board-filled-with-ones.png)

أوه لا! لقد فقدت المربعات المرقمة التي كانت لديك من قبل. كل مربع يعرض الآن "1". لإصلاح ذلك، ستستخدم الـ *props* لتمرير القيمة التي يجب أن يحملها كل مربع من الـ component الأب (parent) `Board` إلى ابنه (child) `Square`.

حدّث الـ component `Square` ليقرأ الـ prop `value` الذي ستمرره من `Board`:

```js {1}
function Square({ value }) {
  return <button className="square">1</button>;
}
```

تشير `function Square({ value })` إلى أن الـ component Square يمكن أن يُمرَّر إليه prop يسمى `value`.

تريد الآن عرض `value` هذه بدلًا من `1` داخل كل مربع. جرّب القيام بذلك هكذا:

```js {2}
function Square({ value }) {
  return <button className="square">value</button>;
}
```

عفوًا، ليس هذا ما أردته:

![لوحة مملوءة بكلمة value](../images/tutorial/board-filled-with-value.png)

أردت عرض متغير (variable) JavaScript المسمى `value` من الـ component، لا كلمة "value". "للخروج إلى JavaScript" من JSX، تحتاج إلى الأقواس المعقوفة. أضف أقواسًا معقوفة حول `value` في JSX هكذا:

```js {2}
function Square({ value }) {
  return <button className="square">{value}</button>;
}
```

في الوقت الحالي، يجب أن ترى لوحة فارغة:

![لوحة فارغة](../images/tutorial/empty-board.png)

يحدث ذلك لأن الـ component `Board` لم يمرر بعد الـ prop `value` إلى كل component `Square` يعرضه. لإصلاح ذلك، ستضيف الـ prop `value` إلى كل component `Square` يعرضه الـ component `Board`:

```js {5-7,10-12,15-17}
export default function Board() {
  return (
    <>
      <div className="board-row">
        <Square value="1" />
        <Square value="2" />
        <Square value="3" />
      </div>
      <div className="board-row">
        <Square value="4" />
        <Square value="5" />
        <Square value="6" />
      </div>
      <div className="board-row">
        <Square value="7" />
        <Square value="8" />
        <Square value="9" />
      </div>
    </>
  );
}
```

الآن يجب أن ترى شبكة من الأرقام مرة أخرى:

![لوحة تيك تاك تو مملوءة بالأرقام من 1 إلى 9](../images/tutorial/number-filled-board.png)

يجب أن تبدو شيفرتك المحدّثة هكذا:

<Sandpack>

```js src/App.js
function Square({ value }) {
  return <button className="square">{value}</button>;
}

export default function Board() {
  return (
    <>
      <div className="board-row">
        <Square value="1" />
        <Square value="2" />
        <Square value="3" />
      </div>
      <div className="board-row">
        <Square value="4" />
        <Square value="5" />
        <Square value="6" />
      </div>
      <div className="board-row">
        <Square value="7" />
        <Square value="8" />
        <Square value="9" />
      </div>
    </>
  );
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

</Sandpack>

### إنشاء component تفاعلي {/*making-an-interactive-component*/}

لنملأ الـ component `Square` بـ `X` عند النقر عليه. صرّح عن دالة (function) تسمى `handleClick` داخل `Square`. ثم أضف `onClick` إلى الـ props الخاصة بعنصر (element) JSX للزر الذي يُرجعه `Square`:

```js {2-4,9}
function Square({ value }) {
  function handleClick() {
    console.log('clicked!');
  }

  return (
    <button
      className="square"
      onClick={handleClick}
    >
      {value}
    </button>
  );
}
```

إذا نقرت على مربع الآن، فيجب أن ترى رسالة تقول `"clicked!"` في علامة التبويب _Console_ أسفل قسم _المتصفح_ في CodeSandbox. والنقر على المربع أكثر من مرة سيسجّل `"clicked!"` مرة أخرى. لن تنشئ الرسائل المتكررة بالنص نفسه أسطرًا إضافية في وحدة التحكم (console). بدلًا من ذلك، سترى عدّادًا متزايدًا بجانب أول رسالة `"clicked!"`.

<Note>

إذا كنت تتابع هذا الدرس باستخدام بيئة التطوير المحلية لديك، فستحتاج إلى فتح وحدة التحكم في متصفحك. على سبيل المثال، إذا كنت تستخدم متصفح Chrome، فيمكنك عرض وحدة التحكم باختصار لوحة المفاتيح **Shift + Ctrl + J** (على Windows/Linux) أو **Option + ⌘ + J** (على macOS).

</Note>

كخطوة تالية، تريد أن "يتذكر" الـ component Square أنه نُقر عليه، وأن يمتلئ بعلامة "X". "لتذكّر" الأشياء، تستخدم الـ components *الحالة* (state).

يوفر React دالة خاصة تسمى `useState` يمكنك استدعاؤها من الـ component لتتيح له "تذكّر" الأشياء. لنخزّن القيمة الحالية لـ `Square` في الحالة، ونغيّرها عند النقر على `Square`.

استورد `useState` في أعلى الملف. أزِل الـ prop `value` من الـ component `Square`. وبدلًا من ذلك، أضف سطرًا جديدًا في بداية `Square` يستدعي `useState`، واجعله يُرجع متغير حالة (state variable) يسمى `value`:

```js {1,3,4}
import { useState } from 'react';

function Square() {
  const [value, setValue] = useState(null);

  function handleClick() {
    //...
```

يخزّن `value` القيمة، و`setValue` دالة يمكن استخدامها لتغيير القيمة. تُستخدم `null` الممررة إلى `useState` كقيمة أولية لمتغير الحالة هذا، لذا فإن `value` هنا تساوي `null` في البداية.

بما أن الـ component `Square` لم يعد يقبل props، فستزيل الـ prop `value` من جميع الـ components Square التسعة التي أنشأها الـ component Board:

```js {6-8,11-13,16-18}
// ...
export default function Board() {
  return (
    <>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
    </>
  );
}
```

ستغيّر الآن `Square` ليعرض "X" عند النقر عليه. استبدل معالج الحدث (event handler) `console.log("clicked!");` بـ `setValue('X');`. يبدو الـ component `Square` الآن هكذا:

```js {5}
function Square() {
  const [value, setValue] = useState(null);

  function handleClick() {
    setValue('X');
  }

  return (
    <button
      className="square"
      onClick={handleClick}
    >
      {value}
    </button>
  );
}
```

باستدعاء دالة الضبط (set function) `set` هذه من معالج `onClick`، فأنت تخبر React بأن يعمل re-render لـ `Square` هذا كلما نُقر على `<button>` الخاص به. بعد التحديث، ستكون `value` الخاصة بـ `Square` هي `'X'`، لذا سترى "X" على لوحة اللعبة. انقر على أي مربع، ويجب أن تظهر "X":

![إضافة علامات X إلى اللوحة](../images/tutorial/tictac-adding-x-s.gif)

لكل مربع حالته الخاصة: قيمة `value` المخزنة في كل مربع مستقلة تمامًا عن غيرها. عندما تستدعي دالة الضبط `set` في component، يحدّث React تلقائيًا الـ components الأبناء (child) بداخله أيضًا.

بعد إجراء التغييرات أعلاه، ستبدو شيفرتك هكذا:

<Sandpack>

```js src/App.js
import { useState } from 'react';

function Square() {
  const [value, setValue] = useState(null);

  function handleClick() {
    setValue('X');
  }

  return (
    <button
      className="square"
      onClick={handleClick}
    >
      {value}
    </button>
  );
}

export default function Board() {
  return (
    <>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
      <div className="board-row">
        <Square />
        <Square />
        <Square />
      </div>
    </>
  );
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

</Sandpack>

### أدوات مطوّري React (React Developer Tools) {/*react-developer-tools*/}

تتيح لك أدوات مطوّري React فحص الـ props والحالة (state) في الـ components في React. وهي متوفرة كإضافة لمتصفحات [Chrome](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi?hl=en) و[Firefox](https://addons.mozilla.org/en-US/firefox/addon/react-devtools/) و[Edge](https://microsoftedge.microsoft.com/addons/detail/react-developer-tools/gpphkfbcpidddadnkolkpfckpihlkkil).

بعد تثبيتها، ستظهر علامة تبويب جديدة باسم *Components* في أدوات المطوّرين في متصفحك للمواقع التي تستخدم React. إذا كنت تتابع الدرس في CodeSandbox، فستحتاج أولًا إلى فتح معاينة مشروعك في علامة تبويب جديدة:

![الفتح في علامة تبويب جديدة](../images/tutorial/sandbox-new-tab.png)

ثم افتح أدوات المطوّرين في متصفحك من صفحة المعاينة، وابحث عن علامة التبويب *Components*:

![علامة التبويب Components](../images/tutorial/components-tab.png)

لفحص component معيّن على الشاشة، استخدم الزر في الزاوية اليسرى العليا من علامة التبويب Components:

![فحص الـ components بأدوات المطوّرين](../images/tutorial/devtools-inspect.gif)


## إكمال اللعبة {/*completing-the-game*/}

أصبحت لديك الآن كل وحدات البناء الأساسية للعبة تيك تاك تو. لإكمال اللعبة، تحتاج إلى التناوب بين وضع "X" و"O" على اللوحة، وتحتاج إلى طريقة لتحديد الفائز.

### رفع الحالة إلى الأعلى {/*lifting-state-up*/}

حاليًا، يحتفظ كل component `Square` بجزء من حالة (state) اللعبة. للتحقق من وجود فائز في لعبة تيك تاك تو، يحتاج `Board` إلى أن يعرف بطريقة ما حالة كل component من الـ components `Square` التسعة.

كيف ستتعامل مع ذلك؟ قد تخمّن في البداية أن `Board` يحتاج إلى أن "يسأل" كل `Square` عن حالته. ورغم أن هذا النهج ممكن تقنيًا في React، فإننا لا ننصح به لأن الشيفرة تصبح صعبة الفهم، وعرضة للأخطاء، وصعبة إعادة الهيكلة. أفضل نهج بدلًا من ذلك هو تخزين حالة اللعبة في الـ component الأب (parent) `Board` بدلًا من تخزينها في كل `Square`. يستطيع الـ component `Board` أن يخبر كل `Square` بما يعرضه عن طريق تمرير prop، كما فعلت عندما مررت رقمًا إلى كل مربع.

**لجمع البيانات من عدة أبناء (child)، أو لجعل اثنين من الـ components الأبناء يتواصلان معًا، صرّح عن الحالة المشتركة (shared state) في الـ component الأب بدلًا من ذلك. يستطيع الـ component الأب تمرير تلك الحالة إلى الأبناء عبر الـ props. وهذا يبقي الـ components الأبناء متزامنة بعضها مع بعض ومع أبيها.**

رفع الحالة (lifting state up) إلى component أب أمر شائع عند إعادة هيكلة الـ components في React.

لنستغل هذه الفرصة لتجربته. عدّل الـ component `Board` بحيث يصرّح عن متغير حالة (state variable) يسمى `squares` قيمته الافتراضية مصفوفة (array) من 9 قيم `null` تقابل المربعات التسعة:

```js {3}
// ...
export default function Board() {
  const [squares, setSquares] = useState(Array(9).fill(null));
  return (
    // ...
  );
}
```

ينشئ `Array(9).fill(null)` مصفوفة من تسعة عناصر (element) ويضبط كلًا منها على `null`. ويصرّح استدعاء `useState()` المحيط به عن متغير الحالة `squares` الذي يُضبط في البداية على تلك المصفوفة. يقابل كل عنصر في المصفوفة قيمة مربع. وعندما تملأ اللوحة لاحقًا، ستبدو المصفوفة `squares` هكذا:

```jsx
['O', null, 'X', 'X', 'X', 'O', 'O', null, null]
```

يحتاج الـ component `Board` الآن إلى تمرير الـ prop `value` إلى كل `Square` يعرضه:

```js {6-8,11-13,16-18}
export default function Board() {
  const [squares, setSquares] = useState(Array(9).fill(null));
  return (
    <>
      <div className="board-row">
        <Square value={squares[0]} />
        <Square value={squares[1]} />
        <Square value={squares[2]} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} />
        <Square value={squares[4]} />
        <Square value={squares[5]} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} />
        <Square value={squares[7]} />
        <Square value={squares[8]} />
      </div>
    </>
  );
}
```

بعد ذلك، ستعدّل الـ component `Square` ليستقبل الـ prop `value` من الـ component Board. سيتطلب ذلك إزالة تتبّع الـ component Square لحالة `value` بنفسه وإزالة الـ prop `onClick` من الزر:

```js {1,2}
function Square({value}) {
  return <button className="square">{value}</button>;
}
```

في هذه المرحلة، يجب أن ترى لوحة تيك تاك تو فارغة:

![لوحة فارغة](../images/tutorial/empty-board.png)

ويجب أن تبدو شيفرتك هكذا:

<Sandpack>

```js src/App.js
import { useState } from 'react';

function Square({ value }) {
  return <button className="square">{value}</button>;
}

export default function Board() {
  const [squares, setSquares] = useState(Array(9).fill(null));
  return (
    <>
      <div className="board-row">
        <Square value={squares[0]} />
        <Square value={squares[1]} />
        <Square value={squares[2]} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} />
        <Square value={squares[4]} />
        <Square value={squares[5]} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} />
        <Square value={squares[7]} />
        <Square value={squares[8]} />
      </div>
    </>
  );
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

</Sandpack>

سيستقبل كل مربع الآن prop `value` يكون إما `'X'` أو `'O'`، أو `null` للمربعات الفارغة.

بعد ذلك، تحتاج إلى تغيير ما يحدث عند النقر على `Square`. يحتفظ الـ component `Board` الآن بالمربعات المملوءة. وستحتاج إلى إيجاد طريقة تمكّن `Square` من تحديث حالة `Board`. وبما أن الحالة خاصة بالـ component الذي يعرّفها، فلا يمكنك تحديث حالة `Board` مباشرةً من `Square`.

بدلًا من ذلك، ستمرر دالة (function) من الـ component `Board` إلى الـ component `Square`، وستجعل `Square` يستدعي تلك الدالة عند النقر على المربع. ستبدأ بالدالة التي سيستدعيها الـ component `Square` عند النقر عليه. ستسمي هذه الدالة `onSquareClick`:

```js {3}
function Square({ value }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}
```

بعد ذلك، ستضيف الدالة `onSquareClick` إلى الـ props الخاصة بالـ component `Square`:

```js {1}
function Square({ value, onSquareClick }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}
```

ستربط الآن الـ prop `onSquareClick` بدالة في الـ component `Board` ستسميها `handleClick`. لربط `onSquareClick` بـ `handleClick`، ستمرر دالة إلى الـ prop `onSquareClick` في أول component `Square`:

```js {7}
export default function Board() {
  const [squares, setSquares] = useState(Array(9).fill(null));

  return (
    <>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={handleClick} />
        //...
  );
}
```

أخيرًا، ستعرّف الدالة `handleClick` داخل الـ component Board لتحديث المصفوفة `squares` التي تحمل حالة لوحتك:

```js {4-8}
export default function Board() {
  const [squares, setSquares] = useState(Array(9).fill(null));

  function handleClick() {
    const nextSquares = squares.slice();
    nextSquares[0] = "X";
    setSquares(nextSquares);
  }

  return (
    // ...
  )
}
```

تنشئ الدالة `handleClick` نسخة من المصفوفة `squares` (`nextSquares`) باستخدام دالة المصفوفات `slice()` في JavaScript. ثم تحدّث `handleClick` المصفوفة `nextSquares` لإضافة `X` إلى المربع الأول (ذي الفهرس `[0]`).

استدعاء الدالة `setSquares` يُعلم React بأن حالة الـ component قد تغيرت. وسيؤدي ذلك إلى عمل re-render للـ components التي تستخدم الحالة `squares` (`Board`) ولأبنائها أيضًا (الـ components `Square` التي تتكوّن منها اللوحة).

<Note>

تدعم JavaScript [الإغلاقات (closures)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures)، أي أن الدالة الداخلية (مثل `handleClick`) تستطيع الوصول إلى المتغيرات والدوال المعرّفة في الدالة الخارجية (مثل `Board`). تستطيع الدالة `handleClick` قراءة الحالة `squares` واستدعاء الدالة `setSquares` لأن كلتيهما معرّفتان داخل الدالة `Board`.

</Note>

يمكنك الآن إضافة علامات X إلى اللوحة... لكن إلى المربع العلوي الأيسر فقط. فهرس المربع العلوي الأيسر (`0`) مكتوب مباشرةً في شيفرة الدالة `handleClick`. لنحدّث `handleClick` لتتمكن من تحديث أي مربع. أضف إلى الدالة `handleClick` معاملًا (parameter) `i` يأخذ فهرس المربع المراد تحديثه:

```js {4,6}
export default function Board() {
  const [squares, setSquares] = useState(Array(9).fill(null));

  function handleClick(i) {
    const nextSquares = squares.slice();
    nextSquares[i] = "X";
    setSquares(nextSquares);
  }

  return (
    // ...
  )
}
```

بعد ذلك، ستحتاج إلى تمرير `i` إلى `handleClick`. يمكنك أن تحاول ضبط الـ prop `onSquareClick` للمربع على `handleClick(0)` مباشرةً في JSX هكذا، لكن ذلك لن ينجح:

```jsx
<Square value={squares[0]} onSquareClick={handleClick(0)} />
```

إليك سبب عدم نجاح ذلك. سيكون استدعاء `handleClick(0)` جزءًا من عمل render لـ component اللوحة. ولأن `handleClick(0)` يغيّر حالة component اللوحة باستدعاء `setSquares`، فسيحدث re-render لـ component اللوحة بأكمله. لكن ذلك يشغّل `handleClick(0)` مرة أخرى، مما يؤدي إلى حلقة لا نهائية:

<ConsoleBlock level="error">

Too many re-renders. React limits the number of renders to prevent an infinite loop.

</ConsoleBlock>

لماذا لم تحدث هذه المشكلة من قبل؟

عندما كنت تمرر `onSquareClick={handleClick}`، كنت تمرر الدالة `handleClick` كـ prop. لم تكن تستدعيها! أما الآن فأنت *تستدعي* تلك الدالة فورًا (لاحظ القوسين في `handleClick(0)`)، ولهذا تعمل قبل أوانها. أنت لا *تريد* استدعاء `handleClick` حتى ينقر المستخدم!

يمكنك إصلاح ذلك بإنشاء دالة مثل `handleFirstSquareClick` تستدعي `handleClick(0)`، ودالة مثل `handleSecondSquareClick` تستدعي `handleClick(1)`، وهكذا. وستمرر هذه الدوال (بدلًا من استدعائها) كـ props مثل `onSquareClick={handleFirstSquareClick}`. سيحل ذلك مشكلة الحلقة اللانهائية.

لكن تعريف تسع دوال مختلفة وتسمية كل منها فيه إسهاب مفرط. بدلًا من ذلك، لنفعل هذا:

```js {6}
export default function Board() {
  // ...
  return (
    <>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        // ...
  );
}
```

لاحظ الصياغة الجديدة `() =>`. هنا، `() => handleClick(0)` هي *دالة سهمية* (arrow function)، وهي طريقة أقصر لتعريف الدوال. عند النقر على المربع، ستعمل الشيفرة التي تلي "السهم" `=>`، فتستدعي `handleClick(0)`.

تحتاج الآن إلى تحديث المربعات الثمانية الأخرى لتستدعي `handleClick` من الدوال السهمية التي تمررها. تأكد من أن الوسيط (argument) في كل استدعاء لـ `handleClick` يقابل فهرس المربع الصحيح:

```js {6-8,11-13,16-18}
export default function Board() {
  // ...
  return (
    <>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
};
```

يمكنك الآن مجددًا إضافة علامات X إلى أي مربع على اللوحة بالنقر عليه:

![ملء اللوحة بعلامات X](../images/tutorial/tictac-adding-x-s.gif)

لكن هذه المرة يتولى الـ component `Board` إدارة الحالة كلها!

هكذا يجب أن تبدو شيفرتك:

<Sandpack>

```js src/App.js
import { useState } from 'react';

function Square({ value, onSquareClick }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

export default function Board() {
  const [squares, setSquares] = useState(Array(9).fill(null));

  function handleClick(i) {
    const nextSquares = squares.slice();
    nextSquares[i] = 'X';
    setSquares(nextSquares);
  }

  return (
    <>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

</Sandpack>

الآن وقد أصبحت معالجة الحالة في الـ component `Board`، يمرر الـ component الأب `Board` الـ props إلى الـ components الأبناء `Square` لتُعرض بشكل صحيح. وعند النقر على `Square`، يطلب الـ component الابن `Square` الآن من الـ component الأب `Board` تحديث حالة اللوحة. وعندما تتغير حالة `Board`، يعمل React re-render تلقائيًا للـ component `Board` ولكل ابن `Square`. وسيتيح الاحتفاظ بحالة جميع المربعات في الـ component `Board` تحديد الفائز لاحقًا.

لنلخص ما يحدث عندما ينقر المستخدم على المربع العلوي الأيسر في لوحتك لإضافة `X` إليه:

1. يشغّل النقر على المربع العلوي الأيسر الدالة التي استقبلها `button` من `Square` في الـ prop `onClick`. وقد استقبل الـ component `Square` تلك الدالة من `Board` في الـ prop `onSquareClick`. وعرّف الـ component `Board` تلك الدالة مباشرةً في JSX. وهي تستدعي `handleClick` بالوسيط `0`.
1. تستخدم `handleClick` الوسيط (`0`) لتحديث العنصر الأول في المصفوفة `squares` من `null` إلى `X`.
1. حُدّثت الحالة `squares` في الـ component `Board`، لذا يعمل React re-render لـ `Board` ولجميع أبنائه. ويؤدي ذلك إلى تغيّر الـ prop `value` للـ component `Square` ذي الفهرس `0` من `null` إلى `X`.

في النهاية، يرى المستخدم أن المربع العلوي الأيسر قد تغيّر من فارغ إلى مربع يحتوي على `X` بعد النقر عليه.

<Note>

للسمة (attribute) `onClick` في عنصر `<button>` في الـ DOM معنى خاص لدى React لأنه component مدمج. أما في الـ components المخصصة مثل Square، فالتسمية متروكة لك. يمكنك إعطاء أي اسم للـ prop `onSquareClick` في `Square` أو للدالة `handleClick` في `Board`، وستعمل الشيفرة بالطريقة نفسها. في React، جرت العادة على استخدام أسماء `onSomething` للـ props التي تمثّل أحداثًا (event)، و`handleSomething` لتعريفات الدوال التي تعالج تلك الأحداث.

</Note>

### لماذا يُعد الـ immutability مهمًا {/*why-immutability-is-important*/}

لاحظ أنك في `handleClick` تستدعي `.slice()` لإنشاء نسخة من المصفوفة `squares` بدلًا من تعديل المصفوفة (array) الموجودة. لشرح السبب، نحتاج إلى الحديث عن الـ immutability ولماذا من المهم تعلمه.

هناك عمومًا نهجان لتغيير البيانات. النهج الأول هو _تعديل القيمة نفسها_ (mutate) في البيانات بتغيير قيمها مباشرةً. والنهج الثاني هو استبدال البيانات بنسخة جديدة تحتوي على التغييرات المطلوبة. هكذا سيبدو الأمر إذا عدّلت قيمة المصفوفة `squares` نفسها:

```jsx
const squares = [null, null, null, null, null, null, null, null, null];
squares[0] = 'X';
// Now `squares` is ["X", null, null, null, null, null, null, null, null];
```

وهكذا سيبدو الأمر إذا غيّرت البيانات دون تعديل قيمة المصفوفة `squares` نفسها:

```jsx
const squares = [null, null, null, null, null, null, null, null, null];
const nextSquares = ['X', null, null, null, null, null, null, null, null];
// Now `squares` is unchanged, but `nextSquares` first element is 'X' rather than `null`
```

النتيجة واحدة، لكن بعدم تعديل القيمة نفسها مباشرةً (أي عدم تغيير البيانات الأصلية)، تكسب عدة فوائد.

يجعل الـ immutability تنفيذ الميزات المعقدة أسهل بكثير. لاحقًا في هذا الدرس، ستنفّذ ميزة "السفر عبر الزمن" التي تتيح لك مراجعة سجل اللعبة و"القفز رجوعًا" إلى الحركات السابقة. هذه الوظيفة ليست خاصة بالألعاب، فالقدرة على التراجع عن إجراءات معيّنة وإعادتها متطلب شائع في التطبيقات. ويتيح لك تجنب تعديل القيمة نفسها في البيانات الاحتفاظ بالإصدارات السابقة منها سليمة وإعادة استخدامها لاحقًا.

هناك أيضًا فائدة أخرى للـ immutability. افتراضيًا، يحدث re-render تلقائيًا لجميع الـ components الأبناء (child) عندما تتغير حالة (state) الـ component الأب (parent). ويشمل ذلك حتى الـ components الأبناء التي لم تتأثر بالتغيير. ورغم أن الـ re-render بحد ذاته لا يلاحظه المستخدم (لا ينبغي أن تسعى جاهدًا إلى تجنبه!)، فقد ترغب في تخطي الـ re-render لجزء من الشجرة (tree) من الواضح أنه لم يتأثر، وذلك لأسباب تتعلق بالأداء. ويجعل الـ immutability مقارنة الـ components لبياناتها لمعرفة ما إذا كانت قد تغيرت أم لا قليلة الكلفة جدًا. يمكنك معرفة المزيد عن كيفية اختيار React وقت عمل re-render للـ component في [مرجع الـ API الخاص بـ `memo`](/reference/react/memo).

### تبادل الأدوار {/*taking-turns*/}

حان الوقت الآن لإصلاح عيب كبير في لعبة تيك تاك تو هذه: لا يمكن وضع علامات "O" على اللوحة.

ستجعل الحركة الأولى "X" افتراضيًا. لنتتبع ذلك بإضافة جزء آخر من الحالة (state) إلى الـ component Board:

```js {2}
function Board() {
  const [xIsNext, setXIsNext] = useState(true);
  const [squares, setSquares] = useState(Array(9).fill(null));

  // ...
}
```

في كل مرة يلعب فيها لاعب، ستُعكس قيمة `xIsNext` المنطقية (boolean) لتحديد اللاعب التالي، وستُحفظ حالة اللعبة. ستحدّث الدالة `handleClick` في `Board` لعكس قيمة `xIsNext`:

```js {7,8,9,10,11,13}
export default function Board() {
  const [xIsNext, setXIsNext] = useState(true);
  const [squares, setSquares] = useState(Array(9).fill(null));

  function handleClick(i) {
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = "X";
    } else {
      nextSquares[i] = "O";
    }
    setSquares(nextSquares);
    setXIsNext(!xIsNext);
  }

  return (
    //...
  );
}
```

الآن، عندما تنقر على مربعات مختلفة، ستتناوب العلامات بين `X` و`O` كما ينبغي!

لكن مهلًا، هناك مشكلة. جرّب النقر على المربع نفسه عدة مرات:

![O تُكتب فوق X](../images/tutorial/o-replaces-x.gif)

كُتبت `O` فوق `X`! ورغم أن هذا سيضيف لمسة مثيرة جدًا إلى اللعبة، فسنلتزم بالقواعد الأصلية في الوقت الحالي.

عندما تضع في مربع علامة `X` أو `O`، فأنت لا تتحقق أولًا مما إذا كان المربع يحتوي بالفعل على القيمة `X` أو `O`. يمكنك إصلاح ذلك عن طريق *الإرجاع المبكر*. ستتحقق مما إذا كان المربع يحتوي بالفعل على `X` أو `O`. وإذا كان المربع مملوءًا، فستستخدم `return` مبكرًا في الدالة `handleClick`، قبل أن تحاول تحديث حالة اللوحة.

```js {2,3,4}
function handleClick(i) {
  if (squares[i]) {
    return;
  }
  const nextSquares = squares.slice();
  //...
}
```

يمكنك الآن إضافة `X` أو `O` إلى المربعات الفارغة فقط! هكذا يجب أن تبدو شيفرتك في هذه المرحلة:

<Sandpack>

```js src/App.js
import { useState } from 'react';

function Square({value, onSquareClick}) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

export default function Board() {
  const [xIsNext, setXIsNext] = useState(true);
  const [squares, setSquares] = useState(Array(9).fill(null));

  function handleClick(i) {
    if (squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    setSquares(nextSquares);
    setXIsNext(!xIsNext);
  }

  return (
    <>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

</Sandpack>

### إعلان الفائز {/*declaring-a-winner*/}

الآن وقد أصبح اللاعبان يتبادلان الأدوار، ستحتاج إلى إظهار متى يفوز أحدهما ولا تبقى أدوار أخرى للعب. للقيام بذلك، ستضيف دالة (function) مساعدة تسمى `calculateWinner` تأخذ مصفوفة (array) من 9 مربعات، وتتحقق من وجود فائز، وتُرجع `'X'` أو `'O'` أو `null` حسب الحالة. لا تشغل بالك كثيرًا بالدالة `calculateWinner`؛ فهي ليست خاصة بـ React:

```js src/App.js
export default function Board() {
  //...
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}
```

<Note>

لا يهم إن عرّفت `calculateWinner` قبل `Board` أو بعده. لنضعها في النهاية حتى لا تضطر إلى التمرير متجاوزًا إياها في كل مرة تعدّل فيها الـ components.

</Note>

ستستدعي `calculateWinner(squares)` في الدالة `handleClick` في الـ component `Board` للتحقق من فوز أحد اللاعبين. يمكنك إجراء هذا التحقق في الوقت نفسه الذي تتحقق فيه مما إذا كان المستخدم قد نقر على مربع يحتوي بالفعل على `X` أو `O`. نريد الإرجاع المبكر في كلتا الحالتين:

```js {2}
function handleClick(i) {
  if (squares[i] || calculateWinner(squares)) {
    return;
  }
  const nextSquares = squares.slice();
  //...
}
```

لإعلام اللاعبين بانتهاء اللعبة، يمكنك عرض نص مثل "Winner: X" أو "Winner: O". للقيام بذلك، ستضيف قسم `status` إلى الـ component `Board`. سيعرض هذا القسم الفائز إذا انتهت اللعبة، وإذا كانت اللعبة مستمرة فستعرض من عليه الدور التالي:

```js {3-9,13}
export default function Board() {
  // ...
  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = "Winner: " + winner;
  } else {
    status = "Next player: " + (xIsNext ? "X" : "O");
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        // ...
  )
}
```

تهانينا! لديك الآن لعبة تيك تاك تو تعمل. كما أنك تعلمت للتو أساسيات React. لذا _أنت_ الفائز الحقيقي هنا. هكذا يجب أن تبدو الشيفرة:

<Sandpack>

```js src/App.js
import { useState } from 'react';

function Square({value, onSquareClick}) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

export default function Board() {
  const [xIsNext, setXIsNext] = useState(true);
  const [squares, setSquares] = useState(Array(9).fill(null));

  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    setSquares(nextSquares);
    setXIsNext(!xIsNext);
  }

  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

</Sandpack>

## إضافة السفر عبر الزمن {/*adding-time-travel*/}

كتمرين أخير، لنجعل من الممكن "العودة بالزمن" إلى الحركات السابقة في اللعبة.

### تخزين سجل الحركات {/*storing-a-history-of-moves*/}

لو عدّلت قيمة المصفوفة `squares` نفسها، لكان تنفيذ السفر عبر الزمن صعبًا جدًا.

لكنك استخدمت `slice()` لإنشاء نسخة جديدة من المصفوفة `squares` بعد كل حركة، وتعاملت معها على أنها immutable. سيتيح لك ذلك تخزين كل إصدار سابق من المصفوفة `squares`، والتنقل بين الأدوار التي حدثت بالفعل.

ستخزّن مصفوفات `squares` السابقة في مصفوفة (array) أخرى تسمى `history`، وستخزّنها في متغير حالة (state variable) جديد. تمثّل المصفوفة `history` جميع حالات اللوحة، من الحركة الأولى إلى الأخيرة، ولها شكل كهذا:

```jsx
[
  // Before first move
  [null, null, null, null, null, null, null, null, null],
  // After first move
  [null, null, null, null, 'X', null, null, null, null],
  // After second move
  [null, null, null, null, 'X', null, null, null, 'O'],
  // ...
]
```

### رفع الحالة إلى الأعلى، مرة أخرى {/*lifting-state-up-again*/}

ستكتب الآن component جديدًا في المستوى الأعلى يسمى `Game` لعرض قائمة بالحركات السابقة. وهناك ستضع الحالة `history` التي تحتوي على سجل اللعبة بأكمله.

سيتيح لك وضع الحالة `history` في الـ component `Game` إزالة الحالة `squares` من الـ component الابن (child) `Board`. وكما "رفعت الحالة إلى الأعلى" (lifting state up) من الـ component `Square` إلى الـ component `Board`، سترفعها الآن من `Board` إلى الـ component `Game` في المستوى الأعلى. يمنح هذا الـ component `Game` تحكمًا كاملًا في بيانات `Board`، ويتيح له أن يوجّه `Board` إلى عرض الأدوار السابقة من `history`.

أولًا، أضف component `Game` مع `export default`. واجعله يعرض الـ component `Board` وبعض الترميز (markup):

```js {1,5-16}
function Board() {
  // ...
}

export default function Game() {
  return (
    <div className="game">
      <div className="game-board">
        <Board />
      </div>
      <div className="game-info">
        <ol>{/*TODO*/}</ol>
      </div>
    </div>
  );
}
```

لاحظ أنك تزيل الكلمتين المفتاحيتين `export default` من قبل التصريح `function Board() {` وتضيفهما قبل التصريح `function Game() {`. يخبر ذلك الملف `index.js` بأن يستخدم الـ component `Game` كـ component في المستوى الأعلى بدلًا من الـ component `Board`. وتفسح عناصر `div` الإضافية التي يُرجعها الـ component `Game` مجالًا لمعلومات اللعبة التي ستضيفها إلى اللوحة لاحقًا.

أضف بعض الحالة (state) إلى الـ component `Game` لتتبع اللاعب التالي وسجل الحركات:

```js {2-3}
export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  // ...
```

لاحظ أن `[Array(9).fill(null)]` مصفوفة (array) ذات عنصر (element) واحد، وهذا العنصر نفسه مصفوفة من 9 قيم `null`.

لعرض مربعات الحركة الحالية، ستحتاج إلى قراءة آخر مصفوفة مربعات من `history`. لا تحتاج إلى `useState` لهذا، فلديك بالفعل معلومات كافية لحسابها أثناء الـ render:

```js {4}
export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const currentSquares = history[history.length - 1];
  // ...
```

بعد ذلك، أنشئ دالة `handlePlay` داخل الـ component `Game` سيستدعيها الـ component `Board` لتحديث اللعبة. مرّر `xIsNext` و`currentSquares` و`handlePlay` كـ props إلى الـ component `Board`:

```js {6-8,13}
export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const currentSquares = history[history.length - 1];

  function handlePlay(nextSquares) {
    // TODO
  }

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
        //...
  )
}
```

لنجعل الـ component `Board` متحكَّمًا به (controlled) بالكامل من خلال الـ props التي يستقبلها. غيّر الـ component `Board` ليأخذ ثلاثة من الـ props: `xIsNext` و`squares` ودالة `onPlay` جديدة يستطيع `Board` استدعاءها مع مصفوفة المربعات المحدّثة عندما يلعب اللاعب. بعد ذلك، أزِل أول سطرين من الدالة `Board` اللذين يستدعيان `useState`:

```js {1}
function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    //...
  }
  // ...
}
```

استبدل الآن استدعاءي `setSquares` و`setXIsNext` في `handleClick` في الـ component `Board` باستدعاء واحد لدالتك الجديدة `onPlay` حتى يتمكن الـ component `Game` من تحديث `Board` عندما ينقر المستخدم على مربع:

```js {12}
function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = "X";
    } else {
      nextSquares[i] = "O";
    }
    onPlay(nextSquares);
  }
  //...
}
```

الـ component `Board` متحكَّم به بالكامل من خلال الـ props التي يمررها إليه الـ component `Game`. وتحتاج إلى تنفيذ الدالة `handlePlay` في الـ component `Game` لتعمل اللعبة مرة أخرى.

ماذا يجب أن تفعل `handlePlay` عند استدعائها؟ تذكّر أن Board كان يستدعي `setSquares` مع مصفوفة محدّثة؛ أما الآن فهو يمرر المصفوفة `squares` المحدّثة إلى `onPlay`.

تحتاج الدالة `handlePlay` إلى تحديث حالة `Game` لبدء re-render، لكن لم تعد لديك دالة `setSquares` يمكنك استدعاؤها، فأنت تستخدم الآن متغير الحالة `history` لتخزين هذه المعلومات. ستحتاج إلى تحديث `history` بإضافة المصفوفة `squares` المحدّثة كإدخال جديد في نهاية السجل. وتحتاج أيضًا إلى عكس `xIsNext`، كما كان يفعل Board:

```js {4-5}
export default function Game() {
  //...
  function handlePlay(nextSquares) {
    setHistory([...history, nextSquares]);
    setXIsNext(!xIsNext);
  }
  //...
}
```

هنا، ينشئ `[...history, nextSquares]` مصفوفة جديدة تحتوي على جميع العناصر الموجودة في `history`، يليها `nextSquares`. (يمكنك قراءة [*صياغة النشر* (spread syntax)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax) `...history` على أنها "اسرد جميع العناصر الموجودة في `history`".)

على سبيل المثال، إذا كانت `history` هي `[[null,null,null], ["X",null,null]]` وكانت `nextSquares` هي `["X",null,"O"]`، فستكون المصفوفة الجديدة `[...history, nextSquares]` هي `[[null,null,null], ["X",null,null], ["X",null,"O"]]`.

في هذه المرحلة، تكون قد نقلت الحالة إلى الـ component `Game`، ويجب أن تعمل واجهة المستخدم بالكامل كما كانت قبل إعادة الهيكلة. هكذا يجب أن تبدو الشيفرة في هذه المرحلة:

<Sandpack>

```js src/App.js
import { useState } from 'react';

function Square({ value, onSquareClick }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}

export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const currentSquares = history[history.length - 1];

  function handlePlay(nextSquares) {
    setHistory([...history, nextSquares]);
    setXIsNext(!xIsNext);
  }

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <ol>{/*TODO*/}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

</Sandpack>

### عرض الحركات السابقة {/*showing-the-past-moves*/}

بما أنك تسجل تاريخ لعبة تيك تاك تو، يمكنك الآن عرض قائمة بالحركات السابقة للاعب.

عناصر (element) React مثل `<button>` هي كائنات (object) JavaScript عادية؛ ويمكنك تمريرها من مكان إلى آخر في تطبيقك. لعرض عدة عناصر في React، يمكنك استخدام مصفوفة (array) من عناصر React.

لديك بالفعل مصفوفة من حركات `history` في الحالة (state)، لذا تحتاج الآن إلى تحويلها إلى مصفوفة من عناصر React. في JavaScript، لتحويل مصفوفة إلى أخرى، يمكنك استخدام [دالة المصفوفات `map`:](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map)

```jsx
[1, 2, 3].map((x) => x * 2) // [2, 4, 6]
```

ستستخدم `map` لتحويل `history` الخاص بالحركات إلى عناصر React تمثّل أزرارًا على الشاشة، وتعرض قائمة من الأزرار "للقفز" إلى الحركات السابقة. لنطبّق `map` على `history` في الـ component Game:

```js {11-13,15-27,35}
export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const currentSquares = history[history.length - 1];

  function handlePlay(nextSquares) {
    setHistory([...history, nextSquares]);
    setXIsNext(!xIsNext);
  }

  function jumpTo(nextMove) {
    // TODO
  }

  const moves = history.map((squares, move) => {
    let description;
    if (move > 0) {
      description = 'Go to move #' + move;
    } else {
      description = 'Go to game start';
    }
    return (
      <li>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <ol>{moves}</ol>
      </div>
    </div>
  );
}
```

يمكنك أن ترى أدناه كيف يجب أن تبدو شيفرتك. لاحظ أنه يجب أن ترى خطأ في وحدة التحكم (console) في أدوات المطوّرين يقول:

<ConsoleBlock level="warning">
Warning: Each child in an array or iterator should have a unique "key" prop. Check the render method of &#96;Game&#96;.
</ConsoleBlock>

ستصلح هذا الخطأ في القسم التالي.

<Sandpack>

```js src/App.js
import { useState } from 'react';

function Square({ value, onSquareClick }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}

export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const currentSquares = history[history.length - 1];

  function handlePlay(nextSquares) {
    setHistory([...history, nextSquares]);
    setXIsNext(!xIsNext);
  }

  function jumpTo(nextMove) {
    // TODO
  }

  const moves = history.map((squares, move) => {
    let description;
    if (move > 0) {
      description = 'Go to move #' + move;
    } else {
      description = 'Go to game start';
    }
    return (
      <li>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <ol>{moves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}

.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

</Sandpack>

أثناء المرور على المصفوفة `history` داخل الدالة (function) التي مررتها إلى `map`، يمر الوسيط `squares` على كل عنصر من عناصر `history`، ويمر الوسيط `move` على كل فهرس من فهارس المصفوفة: `0`، `1`، `2`، …. (في معظم الحالات، ستحتاج إلى عناصر المصفوفة الفعلية، لكن لعرض قائمة بالحركات لن تحتاج إلا إلى الفهارس.)

لكل حركة في سجل لعبة تيك تاك تو، تنشئ عنصر قائمة `<li>` يحتوي على زر `<button>`. للزر معالج الحدث (event handler) `onClick` يستدعي دالة تسمى `jumpTo` (لم تنفّذها بعد).

في الوقت الحالي، يجب أن ترى قائمة بالحركات التي حدثت في اللعبة وخطأ في وحدة التحكم في أدوات المطوّرين. لنناقش ما يعنيه خطأ "المفتاح" (key).

### اختيار مفتاح {/*picking-a-key*/}

عندما تعرض قائمة، يخزّن React بعض المعلومات عن كل عنصر عُرض فيها. وعندما تحدّث قائمة، يحتاج React إلى تحديد ما تغيّر. فربما أضفت عناصر إلى القائمة أو أزلتها أو أعدت ترتيبها أو حدّثتها.

تخيّل الانتقال من

```html
<li>Alexa: 7 tasks left</li>
<li>Ben: 5 tasks left</li>
```

إلى

```html
<li>Ben: 9 tasks left</li>
<li>Claudia: 8 tasks left</li>
<li>Alexa: 5 tasks left</li>
```

إضافةً إلى الأعداد المحدّثة، سيقول الإنسان الذي يقرأ هذا على الأرجح إنك بدّلت ترتيب Alexa وBen وأدرجت Claudia بينهما. لكن React برنامج حاسوبي ولا يعرف ما قصدته، لذا تحتاج إلى تحديد خاصية (property) _key_ لكل عنصر في القائمة لتمييزه عن أشقائه (sibling). ولو كانت بياناتك من قاعدة بيانات، لأمكن استخدام معرّفات Alexa وBen وClaudia في قاعدة البيانات كمفاتيح (key).

```js {1}
<li key={user.id}>
  {user.name}: {user.taskCount} tasks left
</li>
```

عند عمل re-render لقائمة، يأخذ React مفتاح كل عنصر فيها ويبحث في عناصر القائمة السابقة عن مفتاح مطابق. إذا كان في القائمة الحالية مفتاح لم يكن موجودًا من قبل، ينشئ React component. وإذا كانت القائمة الحالية تفتقد مفتاحًا كان موجودًا في القائمة السابقة، يدمّر React الـ component السابق. وإذا تطابق مفتاحان، يُنقل الـ component المقابل.

تخبر المفاتيح React بهوية كل component، مما يتيح له الحفاظ على الحالة (state) بين مرات الـ re-render. إذا تغيّر مفتاح الـ component، فسيُدمَّر الـ component ويُعاد إنشاؤه بحالة جديدة.

`key` خاصية مميزة ومحجوزة في React. عند إنشاء عنصر (element)، يستخرج React الخاصية `key` ويخزّن المفتاح مباشرةً على العنصر المُرجع. ورغم أن `key` قد تبدو كأنها تُمرر ضمن الـ props، فإن React يستخدم `key` تلقائيًا ليقرر أي الـ components يحدّث. ولا توجد طريقة يعرف بها الـ component قيمة `key` التي حددها أبوه (parent).

**نوصي بشدة بتعيين مفاتيح مناسبة كلما أنشأت قوائم ديناميكية.** إذا لم يكن لديك مفتاح مناسب، فقد ترغب في إعادة هيكلة بياناتك ليكون لديك واحد.

إذا لم يُحدَّد مفتاح، فسيبلّغ React عن خطأ ويستخدم فهرس المصفوفة (array) كمفتاح افتراضيًا. استخدام فهرس المصفوفة كمفتاح يسبب مشاكل عند محاولة إعادة ترتيب عناصر القائمة أو إدراج عناصر فيها أو إزالتها منها. تمرير `key={i}` صراحةً يُسكت الخطأ، لكن له مشاكل فهارس المصفوفة نفسها، ولا يُنصح به في معظم الحالات.

لا يلزم أن تكون المفاتيح فريدة على مستوى التطبيق كله؛ يكفي أن تكون فريدة بين الـ components وأشقائها.

### تنفيذ السفر عبر الزمن {/*implementing-time-travel*/}

في سجل لعبة تيك تاك تو، لكل حركة سابقة معرّف فريد مرتبط بها: رقمها التسلسلي. لن يُعاد ترتيب الحركات أبدًا ولن تُحذف ولن تُدرج حركات في الوسط، لذا من الآمن استخدام فهرس الحركة كمفتاح (key).

في الدالة `Game`، يمكنك إضافة المفتاح هكذا `<li key={move}>`، وإذا أعدت تحميل اللعبة المعروضة، فيجب أن يختفي خطأ "key" الخاص بـ React:

```js {4}
const moves = history.map((squares, move) => {
  //...
  return (
    <li key={move}>
      <button onClick={() => jumpTo(move)}>{description}</button>
    </li>
  );
});
```

<Sandpack>

```js src/App.js
import { useState } from 'react';

function Square({ value, onSquareClick }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}

export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const currentSquares = history[history.length - 1];

  function handlePlay(nextSquares) {
    setHistory([...history, nextSquares]);
    setXIsNext(!xIsNext);
  }

  function jumpTo(nextMove) {
    // TODO
  }

  const moves = history.map((squares, move) => {
    let description;
    if (move > 0) {
      description = 'Go to move #' + move;
    } else {
      description = 'Go to game start';
    }
    return (
      <li key={move}>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <ol>{moves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}

```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}

.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

</Sandpack>

قبل أن تتمكن من تنفيذ `jumpTo`، تحتاج إلى أن يتتبع الـ component `Game` الخطوة التي يشاهدها المستخدم حاليًا. للقيام بذلك، عرّف متغير حالة (state variable) جديدًا يسمى `currentMove`، قيمته الافتراضية `0`:

```js {4}
export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const currentSquares = history[history.length - 1];
  //...
}
```

بعد ذلك، حدّث الدالة `jumpTo` داخل `Game` لتحديث `currentMove`. ستضبط أيضًا `xIsNext` على `true` إذا كان الرقم الذي تغيّر `currentMove` إليه زوجيًا.

```js {4-5}
export default function Game() {
  // ...
  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
    setXIsNext(nextMove % 2 === 0);
  }
  //...
}
```

ستجري الآن تغييرين على الدالة `handlePlay` في `Game` التي تُستدعى عند النقر على مربع.

- إذا "عدت بالزمن" ثم أجريت حركة جديدة من تلك النقطة، فأنت تريد الاحتفاظ بالسجل حتى تلك النقطة فقط. بدلًا من إضافة `nextSquares` بعد جميع العناصر باستخدام صياغة النشر (spread syntax) `...` في `history`، ستضيفها بعد جميع العناصر في `history.slice(0, currentMove + 1)` بحيث تحتفظ بذلك الجزء فقط من السجل القديم.
- في كل مرة تُجرى فيها حركة، تحتاج إلى تحديث `currentMove` ليشير إلى أحدث إدخال في السجل.

```js {2-4}
function handlePlay(nextSquares) {
  const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
  setHistory(nextHistory);
  setCurrentMove(nextHistory.length - 1);
  setXIsNext(!xIsNext);
}
```

أخيرًا، ستعدّل الـ component `Game` ليعرض الحركة المحددة حاليًا، بدلًا من عرض الحركة الأخيرة دائمًا:

```js {5}
export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const currentSquares = history[currentMove];

  // ...
}
```

إذا نقرت على أي خطوة في سجل اللعبة، فيجب أن تُحدَّث لوحة تيك تاك تو فورًا لتعرض كيف كانت اللوحة بعد حدوث تلك الخطوة.

<Sandpack>

```js src/App.js
import { useState } from 'react';

function Square({value, onSquareClick}) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}

export default function Game() {
  const [xIsNext, setXIsNext] = useState(true);
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const currentSquares = history[currentMove];

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
    setXIsNext(!xIsNext);
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
    setXIsNext(nextMove % 2 === 0);
  }

  const moves = history.map((squares, move) => {
    let description;
    if (move > 0) {
      description = 'Go to move #' + move;
    } else {
      description = 'Go to game start';
    }
    return (
      <li key={move}>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <ol>{moves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

</Sandpack>

### اللمسات النهائية {/*final-cleanup*/}

إذا دققت النظر في الشيفرة، فقد تلاحظ أن `xIsNext === true` عندما يكون `currentMove` زوجيًا، وأن `xIsNext === false` عندما يكون `currentMove` فرديًا. بعبارة أخرى، إذا كنت تعرف قيمة `currentMove`، فيمكنك دائمًا معرفة ما يجب أن تكون عليه `xIsNext`.

لا يوجد سبب لتخزين كلتيهما في الحالة (state). في الواقع، حاول دائمًا تجنب الحالة الزائدة. فتبسيط ما تخزّنه في الحالة يقلل الأخطاء ويجعل شيفرتك أسهل في الفهم. غيّر `Game` بحيث لا يخزّن `xIsNext` كمتغير حالة (state variable) منفصل، بل يستنتجه من `currentMove`:

```js {4,11,15}
export default function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
  }
  // ...
}
```

لم تعد تحتاج إلى التصريح عن الحالة `xIsNext` ولا إلى استدعاءات `setXIsNext`. والآن، لا يوجد احتمال لأن تفقد `xIsNext` تزامنها مع `currentMove`، حتى لو ارتكبت خطأ أثناء كتابة شيفرة الـ components.

### الختام {/*wrapping-up*/}

تهانينا! لقد أنشأت لعبة تيك تاك تو:

- تتيح لك لعب تيك تاك تو،
- تشير إلى فوز أحد اللاعبين باللعبة،
- تخزّن سجل اللعبة مع تقدمها،
- تسمح للاعبين بمراجعة سجل اللعبة ورؤية الإصدارات السابقة من لوحتها.

عمل رائع! نأمل أن تشعر الآن بأن لديك فهمًا جيدًا لكيفية عمل React.

شاهد النتيجة النهائية هنا:

<Sandpack>

```js src/App.js
import { useState } from 'react';

function Square({ value, onSquareClick }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}

export default function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
  }

  const moves = history.map((squares, move) => {
    let description;
    if (move > 0) {
      description = 'Go to move #' + move;
    } else {
      description = 'Go to game start';
    }
    return (
      <li key={move}>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <ol>{moves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}
```

```css src/styles.css
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

.square {
  background: #fff;
  border: 1px solid #999;
  float: left;
  font-size: 24px;
  font-weight: bold;
  line-height: 34px;
  height: 34px;
  margin-right: -1px;
  margin-top: -1px;
  padding: 0;
  text-align: center;
  width: 34px;
}

.board-row:after {
  clear: both;
  content: '';
  display: table;
}

.status {
  margin-bottom: 10px;
}
.game {
  display: flex;
  flex-direction: row;
}

.game-info {
  margin-left: 20px;
}
```

</Sandpack>

إذا كان لديك وقت إضافي أو أردت التدرب على مهاراتك الجديدة في React، فإليك بعض الأفكار لتحسينات يمكنك إدخالها على لعبة تيك تاك تو، مرتبة من الأسهل إلى الأصعب:

1. للحركة الحالية فقط، اعرض "You are at move #..." بدلًا من زر.
1. أعد كتابة `Board` ليستخدم حلقتين لإنشاء المربعات بدلًا من كتابتها مباشرةً في الشيفرة.
1. أضف زر تبديل يتيح لك فرز الحركات تصاعديًا أو تنازليًا.
1. عندما يفوز أحد، ميّز المربعات الثلاثة التي تسببت في الفوز (وعندما لا يفوز أحد، اعرض رسالة تفيد بأن النتيجة تعادل).
1. اعرض موقع كل حركة بالتنسيق (الصف، العمود) في قائمة سجل الحركات.

خلال هذا الدرس، تعرفت على مفاهيم في React منها العناصر (element) والـ components والـ props والحالة (state). والآن بعد أن رأيت كيف تعمل هذه المفاهيم عند بناء لعبة، اطّلع على [التفكير بطريقة React](/learn/thinking-in-react) لترى كيف تعمل مفاهيم React نفسها عند بناء واجهة مستخدم لتطبيق.
