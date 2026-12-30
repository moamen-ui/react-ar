---
title: 'إعادة استخدام المنطق باستخدام الـ custom Hooks'
---

<Intro>

يأتي React مع عدة Hooks مدمجة مثل `useState` و`useContext` و`useEffect`. وأحيانًا ستتمنى لو وُجد Hook لغرض أكثر تحديدًا: مثل جلب البيانات، أو تتبّع ما إذا كان المستخدم متصلًا بالإنترنت، أو الاتصال بغرفة دردشة. قد لا تجد هذه الـ Hooks في React، لكن يمكنك إنشاء Hooks خاصة بك بما يناسب احتياجات تطبيقك.

</Intro>

<YouWillLearn>

- ما الـ custom Hooks وكيف تكتب Hook خاصًا بك
- كيف تعيد استخدام المنطق بين الـ components
- كيف تسمّي الـ custom Hooks وتنظّمها
- متى ولماذا تستخرج custom Hooks

</YouWillLearn>

## الـ custom Hooks: مشاركة المنطق بين الـ components {/*custom-hooks-sharing-logic-between-components*/}

تخيّل أنك تطوّر تطبيقًا يعتمد بشكل كبير على الشبكة (كما تفعل معظم التطبيقات). تريد تحذير المستخدم إذا انقطع اتصاله بالشبكة عن غير قصد أثناء استخدامه تطبيقك. كيف ستفعل ذلك؟ يبدو أنك ستحتاج إلى شيئين في الـ component:

1. جزء من الحالة (state) يتتبع ما إذا كانت الشبكة متصلة.
2. Effect يعمل subscribe في الحدثين (event) العامّين [`online`](https://developer.mozilla.org/en-US/docs/Web/API/Window/online_event) و[`offline`](https://developer.mozilla.org/en-US/docs/Web/API/Window/offline_event) ويحدّث تلك الحالة.

سيُبقي هذا الـ component [متزامنًا](/learn/synchronizing-with-effects) مع حالة الشبكة. قد تبدأ بشيء كهذا:

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function StatusBar() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}
```

</Sandpack>

جرّب تشغيل الشبكة وإيقافها، ولاحظ كيف يُحدَّث `StatusBar` استجابةً لأفعالك.

تخيّل الآن أنك تريد *أيضًا* استخدام المنطق نفسه في component آخر. تريد تنفيذ زر حفظ يصبح معطّلًا ويعرض "Reconnecting..." بدلًا من "Save" عندما تكون الشبكة متوقفة.

في البداية، يمكنك نسخ حالة `isOnline` والـ Effect ولصقهما في `SaveButton`:

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function SaveButton() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  function handleSaveClick() {
    console.log('✅ Progress saved');
  }

  return (
    <button disabled={!isOnline} onClick={handleSaveClick}>
      {isOnline ? 'Save progress' : 'Reconnecting...'}
    </button>
  );
}
```

</Sandpack>

تحقق من أنك إذا أوقفت الشبكة فسيتغير مظهر الزر.

تعمل هاتان الـ components جيدًا، لكن تكرار المنطق بينهما أمر مؤسف. يبدو أنه رغم اختلاف *مظهرهما المرئي،* فإنك تريد إعادة استخدام المنطق بينهما.

### استخراج الـ custom Hook الخاص بك من component {/*extracting-your-own-custom-hook-from-a-component*/}

تخيّل للحظة أنه، على غرار [`useState`](/reference/react/useState) و[`useEffect`](/reference/react/useEffect)، يوجد Hook مدمج اسمه `useOnlineStatus`. عندها يمكن تبسيط هاتين الـ components وإزالة التكرار بينهما:

```js {2,7}
function StatusBar() {
  const isOnline = useOnlineStatus();
  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}

function SaveButton() {
  const isOnline = useOnlineStatus();

  function handleSaveClick() {
    console.log('✅ Progress saved');
  }

  return (
    <button disabled={!isOnline} onClick={handleSaveClick}>
      {isOnline ? 'Save progress' : 'Reconnecting...'}
    </button>
  );
}
```

ورغم أنه لا يوجد Hook مدمج كهذا، يمكنك كتابته بنفسك. عرّف دالة (function) اسمها `useOnlineStatus` وانقل إليها كل الشيفرة المكررة من الـ components التي كتبتها سابقًا:

```js {2-16}
function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  return isOnline;
}
```

في نهاية الدالة، أرجِع `isOnline`. يتيح هذا للـ components قراءة تلك القيمة:

<Sandpack>

```js
import { useOnlineStatus } from './useOnlineStatus.js';

function StatusBar() {
  const isOnline = useOnlineStatus();
  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}

function SaveButton() {
  const isOnline = useOnlineStatus();

  function handleSaveClick() {
    console.log('✅ Progress saved');
  }

  return (
    <button disabled={!isOnline} onClick={handleSaveClick}>
      {isOnline ? 'Save progress' : 'Reconnecting...'}
    </button>
  );
}

export default function App() {
  return (
    <>
      <SaveButton />
      <StatusBar />
    </>
  );
}
```

```js src/useOnlineStatus.js
import { useState, useEffect } from 'react';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  return isOnline;
}
```

</Sandpack>

تحقق من أن تشغيل الشبكة وإيقافها يحدّث كلا الـ components.

الآن لم يعد في الـ components الكثير من المنطق المتكرر. **والأهم من ذلك، أن الشيفرة داخلها تصف *ما تريد فعله* (استخدام حالة الاتصال!) وليس *كيفية فعله*، أي بعمل subscribe في أحداث (event) المتصفح.**

عندما تستخرج المنطق إلى custom Hooks، يمكنك إخفاء التفاصيل المعقدة لكيفية تعاملك مع نظام خارجي أو API خاص بالمتصفح. فتعبّر شيفرة الـ components عن نيّتك، لا عن طريقة التنفيذ.

### أسماء الـ Hooks تبدأ دائمًا بـ `use` {/*hook-names-always-start-with-use*/}

تُبنى تطبيقات React من components. وتُبنى الـ components من Hooks، مدمجة كانت أو مخصصة. غالبًا ستستخدم كثيرًا custom Hooks أنشأها آخرون، لكن قد تكتب Hook بنفسك من حين لآخر!

يجب أن تتبع اصطلاحات التسمية التالية:

1. **يجب أن تبدأ أسماء الـ components في React بحرف كبير،** مثل `StatusBar` و`SaveButton`. كما يجب أن تُرجع الـ components في React شيئًا يعرف React كيف يعرضه، مثل قطعة من JSX.
2. **يجب أن تبدأ أسماء الـ Hooks بـ `use` يليها حرف كبير،** مثل [`useState`](/reference/react/useState) (مدمج) أو `useOnlineStatus` (مخصص، كما في أول الصفحة). يمكن للـ Hooks أن تُرجع أي قيم.

يضمن هذا الاصطلاح أن تستطيع دائمًا النظر إلى component ومعرفة الأماكن التي قد "تختبئ" فيها حالته (state) والـ Effects وميزات React الأخرى. فمثلًا، إذا رأيت استدعاء الدالة `getColor()` داخل الـ component، يمكنك التأكد من أنها لا يمكن أن تحتوي على حالة React لأن اسمها لا يبدأ بـ `use`. أما استدعاء دالة (function) مثل `useOnlineStatus()` فمن المرجح أنه يحتوي على استدعاءات لـ Hooks أخرى بداخله!

<Note>

إذا كان الـ linter لديك [مهيّأً لـ React،](/learn/editor-setup#linting) فسيفرض اصطلاح التسمية هذا. مرّر للأعلى إلى الـ sandbox أعلاه وغيّر اسم `useOnlineStatus` إلى `getOnlineStatus`. ستلاحظ أن الـ linter لن يسمح لك باستدعاء `useState` أو `useEffect` داخلها بعد الآن. فلا يستطيع استدعاء الـ Hooks الأخرى سوى الـ Hooks والـ components!

</Note>

<DeepDive>

#### هل يجب أن تبدأ كل الدوال المستدعاة أثناء الـ render بالبادئة use؟ {/*should-all-functions-called-during-rendering-start-with-the-use-prefix*/}

لا. الدوال (function) التي لا *تستدعي* Hooks لا يلزم أن *تكون* Hooks.

إذا كانت دالتك لا تستدعي أي Hooks، فتجنب البادئة `use`. اكتبها بدلًا من ذلك كدالة عادية *بدون* البادئة `use`. فمثلًا، `useSorted` أدناه لا تستدعي Hooks، لذا سمّها `getSorted` بدلًا من ذلك:

```js
// 🔴 Avoid: A Hook that doesn't use Hooks
function useSorted(items) {
  return items.slice().sort();
}

// ✅ Good: A regular function that doesn't use Hooks
function getSorted(items) {
  return items.slice().sort();
}
```

يضمن هذا أن شيفرتك تستطيع استدعاء هذه الدالة العادية في أي مكان، بما في ذلك داخل الشروط:

```js
function List({ items, shouldSort }) {
  let displayedItems = items;
  if (shouldSort) {
    // ✅ It's ok to call getSorted() conditionally because it's not a Hook
    displayedItems = getSorted(items);
  }
  // ...
}
```

يجب أن تعطي الدالة البادئة `use` (وبالتالي تجعلها Hook) إذا كانت تستخدم Hook واحدًا على الأقل بداخلها:

```js
// ✅ Good: A Hook that uses other Hooks
function useAuth() {
  return useContext(Auth);
}
```

من الناحية التقنية، لا يفرض React هذا. فمن حيث المبدأ يمكنك إنشاء Hook لا يستدعي Hooks أخرى. غالبًا ما يكون ذلك مربكًا ومقيِّدًا، لذا من الأفضل تجنب هذا النمط. لكن قد توجد حالات نادرة يكون فيها مفيدًا. فمثلًا، ربما لا تستخدم دالتك أي Hooks الآن، لكنك تخطط لإضافة استدعاءات لـ Hooks إليها في المستقبل. عندها يكون من المنطقي تسميتها بالبادئة `use`:

```js {3-4}
// ✅ Good: A Hook that will likely use some other Hooks later
function useAuth() {
  // TODO: Replace with this line when authentication is implemented:
  // return useContext(Auth);
  return TEST_USER;
}
```

عندها لن تستطيع الـ components استدعاءها بشكل شرطي. سيصبح هذا مهمًا عندما تضيف فعلًا استدعاءات Hooks بداخلها. وإذا كنت لا تخطط لاستخدام Hooks بداخلها (الآن أو لاحقًا)، فلا تجعلها Hook.

</DeepDive>

### الـ custom Hooks تتيح لك مشاركة المنطق ذي الحالة، لا الحالة نفسها {/*custom-hooks-let-you-share-stateful-logic-not-state-itself*/}

في المثال السابق، عندما شغّلت الشبكة وأوقفتها، تحدّث كلا الـ components معًا. لكن من الخطأ الاعتقاد بأن متغير حالة `isOnline` واحدًا مشترك بينهما. انظر إلى هذه الشيفرة:

```js {2,7}
function StatusBar() {
  const isOnline = useOnlineStatus();
  // ...
}

function SaveButton() {
  const isOnline = useOnlineStatus();
  // ...
}
```

إنها تعمل بالطريقة نفسها التي كانت تعمل بها قبل استخراج التكرار:

```js {2-5,10-13}
function StatusBar() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    // ...
  }, []);
  // ...
}

function SaveButton() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    // ...
  }, []);
  // ...
}
```

هذان متغيرا حالة (state variable) مستقلان تمامًا، وEffects مستقلة تمامًا أيضًا! تصادف أن لهما القيمة نفسها في الوقت نفسه لأنك زامنتهما مع القيمة الخارجية نفسها (هل الشبكة متصلة).

لتوضيح ذلك أكثر، سنحتاج إلى مثال مختلف. لنأخذ الـ component `Form` هذا:

<Sandpack>

```js
import { useState } from 'react';

export default function Form() {
  const [firstName, setFirstName] = useState('Mary');
  const [lastName, setLastName] = useState('Poppins');

  function handleFirstNameChange(e) {
    setFirstName(e.target.value);
  }

  function handleLastNameChange(e) {
    setLastName(e.target.value);
  }

  return (
    <>
      <label>
        First name:
        <input value={firstName} onChange={handleFirstNameChange} />
      </label>
      <label>
        Last name:
        <input value={lastName} onChange={handleLastNameChange} />
      </label>
      <p><b>Good morning, {firstName} {lastName}.</b></p>
    </>
  );
}
```

```css
label { display: block; }
input { margin-left: 10px; }
```

</Sandpack>

يوجد منطق متكرر لكل حقل في النموذج:

1. يوجد جزء من الحالة (`firstName` و`lastName`).
1. يوجد معالج تغيير (`handleFirstNameChange` و`handleLastNameChange`).
1. يوجد جزء من JSX يحدد السمتين `value` و`onChange` لذلك الحقل.

يمكنك استخراج المنطق المتكرر إلى هذا الـ custom Hook `useFormInput`:

<Sandpack>

```js
import { useFormInput } from './useFormInput.js';

export default function Form() {
  const firstNameProps = useFormInput('Mary');
  const lastNameProps = useFormInput('Poppins');

  return (
    <>
      <label>
        First name:
        <input {...firstNameProps} />
      </label>
      <label>
        Last name:
        <input {...lastNameProps} />
      </label>
      <p><b>Good morning, {firstNameProps.value} {lastNameProps.value}.</b></p>
    </>
  );
}
```

```js src/useFormInput.js active
import { useState } from 'react';

export function useFormInput(initialValue) {
  const [value, setValue] = useState(initialValue);

  function handleChange(e) {
    setValue(e.target.value);
  }

  const inputProps = {
    value: value,
    onChange: handleChange
  };

  return inputProps;
}
```

```css
label { display: block; }
input { margin-left: 10px; }
```

</Sandpack>

لاحظ أنه يعرّف متغير حالة *واحدًا* فقط اسمه `value`.

لكن الـ component `Form` يستدعي `useFormInput` *مرتين:*

```js
function Form() {
  const firstNameProps = useFormInput('Mary');
  const lastNameProps = useFormInput('Poppins');
  // ...
```

لهذا يعمل الأمر كأنك عرّفت متغيري حالة منفصلين!

**الـ custom Hooks تتيح لك مشاركة *المنطق ذي الحالة* وليس *الحالة نفسها.* كل استدعاء لـ Hook مستقل تمامًا عن كل استدعاء آخر للـ Hook نفسه.** ولهذا فإن هاتين الـ sandboxes أعلاه متكافئتان تمامًا. يمكنك، إن أردت، التمرير للأعلى ومقارنتهما. فالسلوك قبل استخراج custom Hook وبعده متطابق.

وعندما تحتاج إلى مشاركة الحالة نفسها بين عدة components، [ارفعها للأعلى ومرّرها للأسفل](/learn/sharing-state-between-components) بدلًا من ذلك.

## تمرير القيم التفاعلية بين الـ Hooks {/*passing-reactive-values-between-hooks*/}

يُعاد تشغيل الشيفرة الموجودة داخل الـ custom Hooks عند كل re-render للـ component. ولهذا، مثل الـ components، [يجب أن تكون الـ custom Hooks نقية (pure).](/learn/keeping-components-pure) فكّر في شيفرة الـ custom Hooks كأنها جزء من جسم الـ component!

ولأن الـ custom Hooks تعمل re-render مع الـ component، فإنها تتلقى دائمًا أحدث الـ props والحالة (state). ولفهم ما يعنيه ذلك، لنأخذ مثال غرفة الدردشة هذا. غيّر عنوان الخادم (server) أو غرفة الدردشة:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  return (
    <>
      <label>
        Choose the chat room:{' '}
        <select
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        >
          <option value="general">general</option>
          <option value="travel">travel</option>
          <option value="music">music</option>
        </select>
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useState, useEffect } from 'react';
import { createConnection } from './chat.js';
import { showNotification } from './notifications.js';

export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.on('message', (msg) => {
      showNotification('New message: ' + msg);
    });
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, serverUrl]);

  return (
    <>
      <label>
        Server URL:
        <input value={serverUrl} onChange={e => setServerUrl(e.target.value)} />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
    </>
  );
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  if (typeof serverUrl !== 'string') {
    throw Error('Expected serverUrl to be a string. Received: ' + serverUrl);
  }
  if (typeof roomId !== 'string') {
    throw Error('Expected roomId to be a string. Received: ' + roomId);
  }
  let intervalId;
  let messageCallback;
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
      clearInterval(intervalId);
      intervalId = setInterval(() => {
        if (messageCallback) {
          if (Math.random() > 0.5) {
            messageCallback('hey')
          } else {
            messageCallback('lol');
          }
        }
      }, 3000);
    },
    disconnect() {
      clearInterval(intervalId);
      messageCallback = null;
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl + '');
    },
    on(event, callback) {
      if (messageCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'message') {
        throw Error('Only "message" event is supported.');
      }
      messageCallback = callback;
    },
  };
}
```

```js src/notifications.js
import Toastify from 'toastify-js';
import 'toastify-js/src/toastify.css';

export function showNotification(message, theme = 'dark') {
  Toastify({
    text: message,
    duration: 2000,
    gravity: 'top',
    position: 'right',
    style: {
      background: theme === 'dark' ? 'black' : 'white',
      color: theme === 'dark' ? 'white' : 'black',
    },
  }).showToast();
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "toastify-js": "1.12.0"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

عندما تغيّر `serverUrl` أو `roomId`، ["يتفاعل" الـ Effect مع تغييراتك](/learn/lifecycle-of-reactive-effects#effects-react-to-reactive-values) ويعيد المزامنة. يمكنك ملاحظة ذلك من رسائل وحدة التحكم (console)، إذ تعيد الدردشة الاتصال في كل مرة تغيّر فيها الـ dependencies الخاصة بالـ Effect.

انقل الآن شيفرة الـ Effect إلى custom Hook:

```js {2-13}
export function useChatRoom({ serverUrl, roomId }) {
  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      showNotification('New message: ' + msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl]);
}
```

يتيح هذا للـ component `ChatRoom` استدعاء الـ custom Hook دون الانشغال بكيفية عمله من الداخل:

```js {4-7}
export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });

  return (
    <>
      <label>
        Server URL:
        <input value={serverUrl} onChange={e => setServerUrl(e.target.value)} />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
    </>
  );
}
```

يبدو هذا أبسط بكثير! (لكنه يفعل الشيء نفسه.)

لاحظ أن المنطق *لا يزال يستجيب* لتغيّرات الـ props والحالة. جرّب تعديل عنوان الخادم أو الغرفة المختارة:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  return (
    <>
      <label>
        Choose the chat room:{' '}
        <select
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        >
          <option value="general">general</option>
          <option value="travel">travel</option>
          <option value="music">music</option>
        </select>
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useState } from 'react';
import { useChatRoom } from './useChatRoom.js';

export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });

  return (
    <>
      <label>
        Server URL:
        <input value={serverUrl} onChange={e => setServerUrl(e.target.value)} />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
    </>
  );
}
```

```js src/useChatRoom.js
import { useEffect } from 'react';
import { createConnection } from './chat.js';
import { showNotification } from './notifications.js';

export function useChatRoom({ serverUrl, roomId }) {
  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      showNotification('New message: ' + msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl]);
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  if (typeof serverUrl !== 'string') {
    throw Error('Expected serverUrl to be a string. Received: ' + serverUrl);
  }
  if (typeof roomId !== 'string') {
    throw Error('Expected roomId to be a string. Received: ' + roomId);
  }
  let intervalId;
  let messageCallback;
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
      clearInterval(intervalId);
      intervalId = setInterval(() => {
        if (messageCallback) {
          if (Math.random() > 0.5) {
            messageCallback('hey')
          } else {
            messageCallback('lol');
          }
        }
      }, 3000);
    },
    disconnect() {
      clearInterval(intervalId);
      messageCallback = null;
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl + '');
    },
    on(event, callback) {
      if (messageCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'message') {
        throw Error('Only "message" event is supported.');
      }
      messageCallback = callback;
    },
  };
}
```

```js src/notifications.js
import Toastify from 'toastify-js';
import 'toastify-js/src/toastify.css';

export function showNotification(message, theme = 'dark') {
  Toastify({
    text: message,
    duration: 2000,
    gravity: 'top',
    position: 'right',
    style: {
      background: theme === 'dark' ? 'black' : 'white',
      color: theme === 'dark' ? 'white' : 'black',
    },
  }).showToast();
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "toastify-js": "1.12.0"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

لاحظ كيف تأخذ القيمة المُرجعة من Hook:

```js {2}
export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });
  // ...
```

وتمرّرها كمدخل إلى Hook آخر:

```js {6}
export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });
  // ...
```

في كل مرة يحدث re-render للـ component `ChatRoom`، يمرّر أحدث قيمتين لـ `roomId` و`serverUrl` إلى الـ Hook. ولهذا يعيد الـ Effect الاتصال بالدردشة كلما اختلفت قيمتاهما بعد الـ re-render. (إذا سبق أن عملت مع برامج معالجة الصوت أو الفيديو، فقد يذكّرك ربط الـ Hooks هكذا بربط المؤثرات المرئية أو الصوتية. كأن مخرجات `useState` "تُغذّي" مدخلات `useChatRoom`.)

### تمرير معالجات الأحداث إلى الـ custom Hooks {/*passing-event-handlers-to-custom-hooks*/}

عندما تبدأ باستخدام `useChatRoom` في components أكثر، قد ترغب في السماح للـ components بتخصيص سلوكه. فمثلًا، حاليًا منطق ما يجب فعله عند وصول رسالة مكتوب مباشرةً في الشيفرة داخل الـ Hook:

```js {9-11}
export function useChatRoom({ serverUrl, roomId }) {
  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      showNotification('New message: ' + msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl]);
}
```

لنفترض أنك تريد إعادة هذا المنطق إلى الـ component:

```js {7-9}
export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl,
    onReceiveMessage(msg) {
      showNotification('New message: ' + msg);
    }
  });
  // ...
```

ولكي يعمل هذا، غيّر الـ custom Hook ليأخذ `onReceiveMessage` كأحد خياراته المسمّاة:

```js {1,10,13}
export function useChatRoom({ serverUrl, roomId, onReceiveMessage }) {
  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      onReceiveMessage(msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl, onReceiveMessage]); // ✅ All dependencies declared
}
```

سيعمل هذا، لكن هناك تحسينًا آخر يمكنك إجراؤه عندما يقبل الـ custom Hook معالجات أحداث (event handler).

إضافة dependency على `onReceiveMessage` ليست مثالية، لأنها ستجعل الدردشة تعيد الاتصال في كل مرة يحدث فيها re-render للـ component. [غلّف معالج الحدث هذا بـ Effect Event لإزالته من الـ dependencies:](/learn/removing-effect-dependencies#wrapping-an-event-handler-from-the-props)

```js {1,4,5,15,18}
import { useEffect, useEffectEvent } from 'react';
// ...

export function useChatRoom({ serverUrl, roomId, onReceiveMessage }) {
  const onMessage = useEffectEvent(onReceiveMessage);

  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      onMessage(msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl]); // ✅ All dependencies declared
}
```

الآن لن تعيد الدردشة الاتصال في كل مرة يحدث فيها re-render للـ component `ChatRoom`. إليك عرضًا توضيحيًا يعمل بالكامل لتمرير معالج حدث إلى custom Hook، يمكنك التجربة عليه:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import ChatRoom from './ChatRoom.js';

export default function App() {
  const [roomId, setRoomId] = useState('general');
  return (
    <>
      <label>
        Choose the chat room:{' '}
        <select
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
        >
          <option value="general">general</option>
          <option value="travel">travel</option>
          <option value="music">music</option>
        </select>
      </label>
      <hr />
      <ChatRoom
        roomId={roomId}
      />
    </>
  );
}
```

```js src/ChatRoom.js active
import { useState } from 'react';
import { useChatRoom } from './useChatRoom.js';
import { showNotification } from './notifications.js';

export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl,
    onReceiveMessage(msg) {
      showNotification('New message: ' + msg);
    }
  });

  return (
    <>
      <label>
        Server URL:
        <input value={serverUrl} onChange={e => setServerUrl(e.target.value)} />
      </label>
      <h1>Welcome to the {roomId} room!</h1>
    </>
  );
}
```

```js src/useChatRoom.js
import { useEffect } from 'react';
import { useEffectEvent } from 'react';
import { createConnection } from './chat.js';

export function useChatRoom({ serverUrl, roomId, onReceiveMessage }) {
  const onMessage = useEffectEvent(onReceiveMessage);

  useEffect(() => {
    const options = {
      serverUrl: serverUrl,
      roomId: roomId
    };
    const connection = createConnection(options);
    connection.connect();
    connection.on('message', (msg) => {
      onMessage(msg);
    });
    return () => connection.disconnect();
  }, [roomId, serverUrl]);
}
```

```js src/chat.js
export function createConnection({ serverUrl, roomId }) {
  // A real implementation would actually connect to the server
  if (typeof serverUrl !== 'string') {
    throw Error('Expected serverUrl to be a string. Received: ' + serverUrl);
  }
  if (typeof roomId !== 'string') {
    throw Error('Expected roomId to be a string. Received: ' + roomId);
  }
  let intervalId;
  let messageCallback;
  return {
    connect() {
      console.log('✅ Connecting to "' + roomId + '" room at ' + serverUrl + '...');
      clearInterval(intervalId);
      intervalId = setInterval(() => {
        if (messageCallback) {
          if (Math.random() > 0.5) {
            messageCallback('hey')
          } else {
            messageCallback('lol');
          }
        }
      }, 3000);
    },
    disconnect() {
      clearInterval(intervalId);
      messageCallback = null;
      console.log('❌ Disconnected from "' + roomId + '" room at ' + serverUrl + '');
    },
    on(event, callback) {
      if (messageCallback) {
        throw Error('Cannot add the handler twice.');
      }
      if (event !== 'message') {
        throw Error('Only "message" event is supported.');
      }
      messageCallback = callback;
    },
  };
}
```

```js src/notifications.js
import Toastify from 'toastify-js';
import 'toastify-js/src/toastify.css';

export function showNotification(message, theme = 'dark') {
  Toastify({
    text: message,
    duration: 2000,
    gravity: 'top',
    position: 'right',
    style: {
      background: theme === 'dark' ? 'black' : 'white',
      color: theme === 'dark' ? 'white' : 'black',
    },
  }).showToast();
}
```

```json package.json hidden
{
  "dependencies": {
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "toastify-js": "1.12.0"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom",
    "eject": "react-scripts eject"
  }
}
```

```css
input { display: block; margin-bottom: 20px; }
button { margin-left: 10px; }
```

</Sandpack>

لاحظ أنك لم تعد بحاجة إلى معرفة *كيف* يعمل `useChatRoom` لكي تستخدمه. يمكنك إضافته إلى أي component آخر، وتمرير أي خيارات أخرى، وسيعمل بالطريقة نفسها. هذه هي قوة الـ custom Hooks.

## متى تستخدم الـ custom Hooks {/*when-to-use-custom-hooks*/}

لا تحتاج إلى استخراج custom Hook لكل جزء صغير من الشيفرة المكررة. بعض التكرار لا بأس به. فمثلًا، استخراج Hook `useFormInput` لتغليف استدعاء `useState` واحد كما فعلنا سابقًا ربما لا داعي له.

لكن كلما كتبت Effect، فكّر فيما إذا كان تغليفه في custom Hook أيضًا سيكون أوضح. [لا يُفترض أن تحتاج إلى الـ Effects كثيرًا،](/learn/you-might-not-need-an-effect) فإذا كنت تكتب واحدًا فهذا يعني أنك تحتاج إلى "الخروج من React" للمزامنة مع نظام خارجي أو لفعل شيء ليس لدى React API مدمج له. وتغليفه في custom Hook يتيح لك إيصال نيّتك وكيفية تدفق البيانات عبره بدقة.

فمثلًا، لنأخذ الـ component `ShippingForm` الذي يعرض قائمتين منسدلتين: إحداهما تعرض قائمة المدن، والأخرى تعرض قائمة المناطق في المدينة المختارة. قد تبدأ بشيفرة تبدو هكذا:

```js {3-16,20-35}
function ShippingForm({ country }) {
  const [cities, setCities] = useState(null);
  // This Effect fetches cities for a country
  useEffect(() => {
    let ignore = false;
    fetch(`/api/cities?country=${country}`)
      .then(response => response.json())
      .then(json => {
        if (!ignore) {
          setCities(json);
        }
      });
    return () => {
      ignore = true;
    };
  }, [country]);

  const [city, setCity] = useState(null);
  const [areas, setAreas] = useState(null);
  // This Effect fetches areas for the selected city
  useEffect(() => {
    if (city) {
      let ignore = false;
      fetch(`/api/areas?city=${city}`)
        .then(response => response.json())
        .then(json => {
          if (!ignore) {
            setAreas(json);
          }
        });
      return () => {
        ignore = true;
      };
    }
  }, [city]);

  // ...
```

رغم أن هذه الشيفرة متكررة إلى حد كبير، [فمن الصحيح إبقاء هاتين الـ Effects منفصلتين عن بعضهما.](/learn/removing-effect-dependencies#is-your-effect-doing-several-unrelated-things) فهما تزامنان شيئين مختلفين، لذا لا ينبغي دمجهما في Effect واحد. بدلًا من ذلك، يمكنك تبسيط الـ component `ShippingForm` أعلاه باستخراج المنطق المشترك بينهما إلى الـ Hook الخاص بك `useData`:

```js {2-18}
function useData(url) {
  const [data, setData] = useState(null);
  useEffect(() => {
    if (url) {
      let ignore = false;
      fetch(url)
        .then(response => response.json())
        .then(json => {
          if (!ignore) {
            setData(json);
          }
        });
      return () => {
        ignore = true;
      };
    }
  }, [url]);
  return data;
}
```

الآن يمكنك استبدال الـ Effects كليهما في الـ component `ShippingForm` باستدعاءين لـ `useData`:

```js {2,4}
function ShippingForm({ country }) {
  const cities = useData(`/api/cities?country=${country}`);
  const [city, setCity] = useState(null);
  const areas = useData(city ? `/api/areas?city=${city}` : null);
  // ...
```

استخراج custom Hook يجعل تدفق البيانات صريحًا. تمرّر `url` وتحصل على `data`. وبـ"إخفاء" الـ Effect داخل `useData`، تمنع أيضًا من يعمل على الـ component `ShippingForm` من إضافة [dependencies غير ضرورية](/learn/removing-effect-dependencies) إليه. ومع الوقت، ستكون معظم الـ Effects في تطبيقك داخل custom Hooks.

<DeepDive>

#### اجعل الـ custom Hooks مركّزة على حالات استخدام عالية المستوى ومحددة {/*keep-your-custom-hooks-focused-on-concrete-high-level-use-cases*/}

ابدأ باختيار اسم الـ custom Hook. إذا وجدت صعوبة في اختيار اسم واضح، فقد يعني ذلك أن الـ Effect مرتبط جدًا ببقية منطق الـ component، وأنه لم يصبح جاهزًا للاستخراج بعد.

من المثالي أن يكون اسم الـ custom Hook واضحًا بما يكفي ليستطيع حتى شخص لا يكتب الشيفرة كثيرًا تخمين ما يفعله الـ custom Hook، وما يأخذه، وما يُرجعه:

* ✅ `useData(url)`
* ✅ `useImpressionLog(eventName, extraData)`
* ✅ `useChatRoom(options)`

وعندما تزامن مع نظام خارجي، قد يكون اسم الـ custom Hook أكثر تقنية ويستخدم مصطلحات خاصة بذلك النظام. لا بأس بذلك ما دام واضحًا لشخص يعرف ذلك النظام:

* ✅ `useMediaQuery(query)`
* ✅ `useSocket(url)`
* ✅ `useIntersectionObserver(ref, options)`

**اجعل الـ custom Hooks مركّزة على حالات استخدام عالية المستوى ومحددة.** تجنب إنشاء واستخدام custom Hooks لـ"دورة الحياة" (lifecycle) تعمل كبدائل وكـ wrappers مريحة للـ API `useEffect` نفسه:

* 🔴 `useMount(fn)`
* 🔴 `useEffectOnce(fn)`
* 🔴 `useUpdateEffect(fn)`

فمثلًا، يحاول الـ Hook `useMount` هذا ضمان أن شيفرة معينة لا تعمل إلا "عند الـ mount":

```js {4-5,14-15}
function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  // 🔴 Avoid: using custom "lifecycle" Hooks
  useMount(() => {
    const connection = createConnection({ roomId, serverUrl });
    connection.connect();

    post('/analytics/event', { eventName: 'visit_chat' });
  });
  // ...
}

// 🔴 Avoid: creating custom "lifecycle" Hooks
function useMount(fn) {
  useEffect(() => {
    fn();
  }, []); // 🔴 React Hook useEffect has a missing dependency: 'fn'
}
```

**الـ custom Hooks لـ"دورة الحياة" مثل `useMount` لا تتناسب جيدًا مع نموذج React.** فمثلًا، يحتوي مثال الشيفرة هذا على خطأ (فهو لا "يتفاعل" مع تغيّرات `roomId` أو `serverUrl`)، لكن الـ linter لن يحذرك منه لأنه يفحص استدعاءات `useEffect` المباشرة فقط. فلن يعرف شيئًا عن الـ Hook.

إذا كنت تكتب Effect، فابدأ باستخدام الـ API في React مباشرةً:

```js
function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  // ✅ Good: two raw Effects separated by purpose

  useEffect(() => {
    const connection = createConnection({ serverUrl, roomId });
    connection.connect();
    return () => connection.disconnect();
  }, [serverUrl, roomId]);

  useEffect(() => {
    post('/analytics/event', { eventName: 'visit_chat', roomId });
  }, [roomId]);

  // ...
}
```

بعد ذلك، يمكنك (دون إلزام) استخراج custom Hooks لحالات استخدام عالية المستوى مختلفة:

```js
function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  // ✅ Great: custom Hooks named after their purpose
  useChatRoom({ serverUrl, roomId });
  useImpressionLog('visit_chat', { roomId });
  // ...
}
```

**الـ custom Hook الجيد يجعل الشيفرة المستدعية له أكثر تصريحية (declarative) بتقييد ما يفعله.** فمثلًا، لا يستطيع `useChatRoom(options)` سوى الاتصال بغرفة الدردشة، بينما لا يستطيع `useImpressionLog(eventName, extraData)` سوى إرسال سجل ظهور إلى أدوات التحليلات. أما إذا كان الـ API الخاص بالـ custom Hook لا يقيّد حالات الاستخدام وكان مجرّدًا جدًا، فمن المرجح أنه سيسبب على المدى البعيد مشكلات أكثر مما يحل.

</DeepDive>

### الـ custom Hooks تساعدك على الانتقال إلى أنماط أفضل {/*custom-hooks-help-you-migrate-to-better-patterns*/}

الـ Effects هي ["مخرج طوارئ" (escape hatch)](/learn/escape-hatches): تستخدمها عندما تحتاج إلى "الخروج من React" وعندما لا يوجد حل مدمج أفضل لحالتك. ومع الوقت، هدف فريق React هو تقليل عدد الـ Effects في تطبيقك إلى الحد الأدنى بتوفير حلول أكثر تحديدًا لمشكلات أكثر تحديدًا. وتغليف الـ Effects في custom Hooks يسهّل ترقية شيفرتك عندما تتوفر هذه الحلول.

لنعد إلى هذا المثال:

<Sandpack>

```js
import { useOnlineStatus } from './useOnlineStatus.js';

function StatusBar() {
  const isOnline = useOnlineStatus();
  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}

function SaveButton() {
  const isOnline = useOnlineStatus();

  function handleSaveClick() {
    console.log('✅ Progress saved');
  }

  return (
    <button disabled={!isOnline} onClick={handleSaveClick}>
      {isOnline ? 'Save progress' : 'Reconnecting...'}
    </button>
  );
}

export default function App() {
  return (
    <>
      <SaveButton />
      <StatusBar />
    </>
  );
}
```

```js src/useOnlineStatus.js active
import { useState, useEffect } from 'react';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  return isOnline;
}
```

</Sandpack>

في المثال أعلاه، نُفّذ `useOnlineStatus` بزوج من [`useState`](/reference/react/useState) و[`useEffect`.](/reference/react/useEffect) لكن هذا ليس أفضل حل ممكن. فهناك عدد من الحالات الحدّية لا يراعيها. فمثلًا، يفترض أن قيمة `isOnline` تكون `true` بالفعل عند الـ mount، لكن قد يكون هذا خطأ إذا كانت الشبكة منقطعة أصلًا. يمكنك استخدام الـ API [`navigator.onLine`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine) في المتصفح للتحقق من ذلك، لكن استخدامه مباشرةً لن يعمل على الخادم (server) عند توليد HTML الأولي. باختصار، يمكن تحسين هذه الشيفرة.

يتضمن React API مخصصًا يسمى [`useSyncExternalStore`](/reference/react/useSyncExternalStore) يعالج كل هذه المشكلات نيابةً عنك. إليك الـ Hook `useOnlineStatus` وقد أُعيدت كتابته للاستفادة من هذا الـ API الجديد:

<Sandpack>

```js
import { useOnlineStatus } from './useOnlineStatus.js';

function StatusBar() {
  const isOnline = useOnlineStatus();
  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}

function SaveButton() {
  const isOnline = useOnlineStatus();

  function handleSaveClick() {
    console.log('✅ Progress saved');
  }

  return (
    <button disabled={!isOnline} onClick={handleSaveClick}>
      {isOnline ? 'Save progress' : 'Reconnecting...'}
    </button>
  );
}

export default function App() {
  return (
    <>
      <SaveButton />
      <StatusBar />
    </>
  );
}
```

```js src/useOnlineStatus.js active
import { useSyncExternalStore } from 'react';

function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

export function useOnlineStatus() {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine, // How to get the value on the client
    () => true // How to get the value on the server
  );
}

```

</Sandpack>

لاحظ كيف أنك **لم تحتج إلى تغيير أي component** لإجراء هذا الـ migration:

```js {2,7}
function StatusBar() {
  const isOnline = useOnlineStatus();
  // ...
}

function SaveButton() {
  const isOnline = useOnlineStatus();
  // ...
}
```

وهذا سبب آخر يجعل تغليف الـ Effects في custom Hooks مفيدًا في كثير من الأحيان:

1. تجعل تدفق البيانات من الـ Effects وإليها صريحًا جدًا.
2. تتيح للـ components التركيز على النيّة بدلًا من التنفيذ الدقيق للـ Effects.
3. عندما يضيف React ميزات جديدة، يمكنك إزالة تلك الـ Effects دون تغيير أي من الـ components.

وعلى غرار [نظام التصميم (design system)،](https://uxdesign.cc/everything-you-need-to-know-about-design-systems-54b109851969) قد تجد من المفيد البدء في استخراج الأنماط الشائعة من الـ components في تطبيقك إلى custom Hooks. سيُبقي هذا شيفرة الـ components مركّزة على النيّة، ويغنيك عن كتابة الـ Effects الخام كثيرًا. ويتولى مجتمع React صيانة كثير من الـ custom Hooks الممتازة.

<DeepDive>

#### هل سيوفر React حلًّا مدمجًا لجلب البيانات؟ {/*will-react-provide-any-built-in-solution-for-data-fetching*/}

اليوم، بفضل الـ API [`use`](/reference/react/use#streaming-data-from-server-to-client)، يمكن قراءة البيانات أثناء الـ render بتمرير [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) إلى `use`:

```js {1,4,11}
import { use, Suspense } from "react";

function Message({ messagePromise }) {
  const messageContent = use(messagePromise);
  return <p>Here is the message: {messageContent}</p>;
}

export function MessageContainer({ messagePromise }) {
  return (
    <Suspense fallback={<p>⌛Downloading message...</p>}>
      <Message messagePromise={messagePromise} />
    </Suspense>
  );
}
```

ما زلنا نعمل على التفاصيل، لكننا نتوقع أنك ستكتب جلب البيانات في المستقبل هكذا:

```js {1,4,6}
import { use } from 'react';

function ShippingForm({ country }) {
  const cities = use(fetch(`/api/cities?country=${country}`));
  const [city, setCity] = useState(null);
  const areas = city ? use(fetch(`/api/areas?city=${city}`)) : null;
  // ...
```

إذا كنت تستخدم في تطبيقك custom Hooks مثل `useData` أعلاه، فسيتطلب الانتقال إلى النهج الموصى به في النهاية تغييرات أقل مما لو كتبت Effects خام يدويًا في كل component. لكن النهج القديم سيظل يعمل جيدًا، فإذا كنت مرتاحًا لكتابة الـ Effects الخام، فيمكنك الاستمرار في ذلك.

</DeepDive>

### توجد أكثر من طريقة لفعل ذلك {/*there-is-more-than-one-way-to-do-it*/}

لنفترض أنك تريد تنفيذ حركة ظهور تدريجي (fade-in) *من الصفر* باستخدام الـ API [`requestAnimationFrame`](https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame) في المتصفح. قد تبدأ بـ Effect يُعدّ حلقة حركة. وفي كل إطار من الحركة، يمكنك تغيير عتامة (opacity) عقدة DOM (DOM node) التي [تحتفظ بها في ref](/learn/manipulating-the-dom-with-refs) حتى تصل إلى `1`. قد تبدأ شيفرتك هكذا:

<Sandpack>

```js
import { useState, useEffect, useRef } from 'react';

function Welcome() {
  const ref = useRef(null);

  useEffect(() => {
    const duration = 1000;
    const node = ref.current;

    let startTime = performance.now();
    let frameId = null;

    function onFrame(now) {
      const timePassed = now - startTime;
      const progress = Math.min(timePassed / duration, 1);
      onProgress(progress);
      if (progress < 1) {
        // We still have more frames to paint
        frameId = requestAnimationFrame(onFrame);
      }
    }

    function onProgress(progress) {
      node.style.opacity = progress;
    }

    function start() {
      onProgress(0);
      startTime = performance.now();
      frameId = requestAnimationFrame(onFrame);
    }

    function stop() {
      cancelAnimationFrame(frameId);
      startTime = null;
      frameId = null;
    }

    start();
    return () => stop();
  }, []);

  return (
    <h1 className="welcome" ref={ref}>
      Welcome
    </h1>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome />}
    </>
  );
}
```

```css
label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }
.welcome {
  opacity: 0;
  color: white;
  padding: 50px;
  text-align: center;
  font-size: 50px;
  background-image: radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%);
}
```

</Sandpack>

ولجعل الـ component أكثر قابلية للقراءة، يمكنك استخراج المنطق إلى custom Hook `useFadeIn`:

<Sandpack>

```js
import { useState, useEffect, useRef } from 'react';
import { useFadeIn } from './useFadeIn.js';

function Welcome() {
  const ref = useRef(null);

  useFadeIn(ref, 1000);

  return (
    <h1 className="welcome" ref={ref}>
      Welcome
    </h1>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome />}
    </>
  );
}
```

```js src/useFadeIn.js
import { useEffect } from 'react';

export function useFadeIn(ref, duration) {
  useEffect(() => {
    const node = ref.current;

    let startTime = performance.now();
    let frameId = null;

    function onFrame(now) {
      const timePassed = now - startTime;
      const progress = Math.min(timePassed / duration, 1);
      onProgress(progress);
      if (progress < 1) {
        // We still have more frames to paint
        frameId = requestAnimationFrame(onFrame);
      }
    }

    function onProgress(progress) {
      node.style.opacity = progress;
    }

    function start() {
      onProgress(0);
      startTime = performance.now();
      frameId = requestAnimationFrame(onFrame);
    }

    function stop() {
      cancelAnimationFrame(frameId);
      startTime = null;
      frameId = null;
    }

    start();
    return () => stop();
  }, [ref, duration]);
}
```

```css
label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }
.welcome {
  opacity: 0;
  color: white;
  padding: 50px;
  text-align: center;
  font-size: 50px;
  background-image: radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%);
}
```

</Sandpack>

يمكنك إبقاء شيفرة `useFadeIn` كما هي، لكن يمكنك أيضًا إعادة هيكلتها أكثر. فمثلًا، يمكنك استخراج منطق إعداد حلقة الحركة من `useFadeIn` إلى custom Hook `useAnimationLoop`:

<Sandpack>

```js
import { useState, useEffect, useRef } from 'react';
import { useFadeIn } from './useFadeIn.js';

function Welcome() {
  const ref = useRef(null);

  useFadeIn(ref, 1000);

  return (
    <h1 className="welcome" ref={ref}>
      Welcome
    </h1>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome />}
    </>
  );
}
```

```js src/useFadeIn.js active
import { useState, useEffect } from 'react';
import { useEffectEvent } from 'react';

export function useFadeIn(ref, duration) {
  const [isRunning, setIsRunning] = useState(true);

  useAnimationLoop(isRunning, (timePassed) => {
    const progress = Math.min(timePassed / duration, 1);
    ref.current.style.opacity = progress;
    if (progress === 1) {
      setIsRunning(false);
    }
  });
}

function useAnimationLoop(isRunning, drawFrame) {
  const onFrame = useEffectEvent(drawFrame);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const startTime = performance.now();
    let frameId = null;

    function tick(now) {
      const timePassed = now - startTime;
      onFrame(timePassed);
      frameId = requestAnimationFrame(tick);
    }

    tick();
    return () => cancelAnimationFrame(frameId);
  }, [isRunning]);
}
```

```css
label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }
.welcome {
  opacity: 0;
  color: white;
  padding: 50px;
  text-align: center;
  font-size: 50px;
  background-image: radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%);
}
```

</Sandpack>

لكنك لم *تكن مضطرًا* إلى ذلك. فكما هو الحال مع الدوال (function) العادية، أنت من يقرر في النهاية أين ترسم الحدود بين أجزاء شيفرتك المختلفة. ويمكنك أيضًا اتباع نهج مختلف تمامًا. فبدلًا من إبقاء المنطق في الـ Effect، يمكنك نقل معظم المنطق الأمري (imperative) إلى [صنف (class)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes) في JavaScript:

<Sandpack>

```js
import { useState, useEffect, useRef } from 'react';
import { useFadeIn } from './useFadeIn.js';

function Welcome() {
  const ref = useRef(null);

  useFadeIn(ref, 1000);

  return (
    <h1 className="welcome" ref={ref}>
      Welcome
    </h1>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome />}
    </>
  );
}
```

```js src/useFadeIn.js active
import { useState, useEffect } from 'react';
import { FadeInAnimation } from './animation.js';

export function useFadeIn(ref, duration) {
  useEffect(() => {
    const animation = new FadeInAnimation(ref.current);
    animation.start(duration);
    return () => {
      animation.stop();
    };
  }, [ref, duration]);
}
```

```js src/animation.js
export class FadeInAnimation {
  constructor(node) {
    this.node = node;
  }
  start(duration) {
    this.duration = duration;
    this.onProgress(0);
    this.startTime = performance.now();
    this.frameId = requestAnimationFrame(() => this.onFrame());
  }
  onFrame() {
    const timePassed = performance.now() - this.startTime;
    const progress = Math.min(timePassed / this.duration, 1);
    this.onProgress(progress);
    if (progress === 1) {
      this.stop();
    } else {
      // We still have more frames to paint
      this.frameId = requestAnimationFrame(() => this.onFrame());
    }
  }
  onProgress(progress) {
    this.node.style.opacity = progress;
  }
  stop() {
    cancelAnimationFrame(this.frameId);
    this.startTime = null;
    this.frameId = null;
    this.duration = 0;
  }
}
```

```css
label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }
.welcome {
  opacity: 0;
  color: white;
  padding: 50px;
  text-align: center;
  font-size: 50px;
  background-image: radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%);
}
```

</Sandpack>

تتيح لك الـ Effects ربط React بأنظمة خارجية. وكلما زادت الحاجة إلى التنسيق بين الـ Effects (مثلًا لتسلسل عدة حركات)، زادت وجاهة استخراج ذلك المنطق من الـ Effects والـ Hooks *بالكامل* كما في الـ sandbox أعلاه. عندها *تصبح* الشيفرة التي استخرجتها هي "النظام الخارجي". وهذا يُبقي الـ Effects بسيطة لأنها لا تحتاج إلا إلى إرسال رسائل إلى النظام الذي نقلته خارج React.

تفترض الأمثلة أعلاه أن منطق الظهور التدريجي يجب كتابته بـ JavaScript. لكن حركة الظهور التدريجي هذه تحديدًا أبسط وأكثر كفاءة بكثير عند تنفيذها بـ [حركة CSS عادية:](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Animations/Using_CSS_animations)

<Sandpack>

```js
import { useState, useEffect, useRef } from 'react';
import './welcome.css';

function Welcome() {
  return (
    <h1 className="welcome">
      Welcome
    </h1>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(!show)}>
        {show ? 'Remove' : 'Show'}
      </button>
      <hr />
      {show && <Welcome />}
    </>
  );
}
```

```css src/styles.css
label, button { display: block; margin-bottom: 20px; }
html, body { min-height: 300px; }
```

```css src/welcome.css active
.welcome {
  color: white;
  padding: 50px;
  text-align: center;
  font-size: 50px;
  background-image: radial-gradient(circle, rgba(63,94,251,1) 0%, rgba(252,70,107,1) 100%);

  animation: fadeIn 1000ms;
}

@keyframes fadeIn {
  0% { opacity: 0; }
  100% { opacity: 1; }
}

```

</Sandpack>

وأحيانًا، لا تحتاج حتى إلى Hook!

<Recap>

- تتيح لك الـ custom Hooks مشاركة المنطق بين الـ components.
- يجب أن تبدأ أسماء الـ custom Hooks بـ `use` يليها حرف كبير.
- تشارك الـ custom Hooks المنطق ذا الحالة (state) فقط، وليس الحالة نفسها.
- يمكنك تمرير القيم التفاعلية (reactive) من Hook إلى آخر، وتبقى محدّثة.
- يُعاد تشغيل جميع الـ Hooks في كل مرة يحدث فيها re-render للـ component.
- يجب أن تكون شيفرة الـ custom Hooks نقية (pure)، مثل شيفرة الـ component.
- غلّف معالجات الأحداث (event handler) التي تتلقاها الـ custom Hooks بـ Effect Events.
- لا تنشئ custom Hooks مثل `useMount`. اجعل غرضها محددًا.
- أنت من يقرر كيف وأين تختار حدود شيفرتك.

</Recap>

<Challenges>

#### استخرج الـ Hook `useCounter` {/*extract-a-usecounter-hook*/}

يستخدم هذا الـ component متغير حالة (state variable) وEffect لعرض رقم يزداد كل ثانية. استخرج هذا المنطق إلى custom Hook اسمه `useCounter`. هدفك أن يبدو تنفيذ الـ component `Counter` تمامًا هكذا:

```js
export default function Counter() {
  const count = useCounter();
  return <h1>Seconds passed: {count}</h1>;
}
```

ستحتاج إلى كتابة الـ custom Hook في `useCounter.js` واستيراده في ملف `App.js`.

<Sandpack>

```js
import { useState, useEffect } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
// Write your custom Hook in this file!
```

</Sandpack>

<Solution>

يجب أن تبدو شيفرتك هكذا:

<Sandpack>

```js
import { useCounter } from './useCounter.js';

export default function Counter() {
  const count = useCounter();
  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
import { useState, useEffect } from 'react';

export function useCounter() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return count;
}
```

</Sandpack>

لاحظ أن `App.js` لم يعد بحاجة إلى استيراد `useState` أو `useEffect`.

</Solution>

#### اجعل تأخير العدّاد قابلًا للضبط {/*make-the-counter-delay-configurable*/}

في هذا المثال، يوجد متغير حالة `delay` يتحكم فيه شريط تمرير، لكن قيمته غير مستخدمة. مرّر قيمة `delay` إلى الـ custom Hook `useCounter`، وعدّل الـ Hook ليستخدم `delay` الممرَّرة بدلًا من كتابة `1000` مللي ثانية مباشرةً في الشيفرة.

<Sandpack>

```js
import { useState } from 'react';
import { useCounter } from './useCounter.js';

export default function Counter() {
  const [delay, setDelay] = useState(1000);
  const count = useCounter();
  return (
    <>
      <label>
        Tick duration: {delay} ms
        <br />
        <input
          type="range"
          value={delay}
          min="10"
          max="2000"
          onChange={e => setDelay(Number(e.target.value))}
        />
      </label>
      <hr />
      <h1>Ticks: {count}</h1>
    </>
  );
}
```

```js src/useCounter.js
import { useState, useEffect } from 'react';

export function useCounter() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return count;
}
```

</Sandpack>

<Solution>

مرّر `delay` إلى الـ Hook بـ `useCounter(delay)`. ثم، داخل الـ Hook، استخدم `delay` بدلًا من القيمة `1000` المكتوبة مباشرةً في الشيفرة. ستحتاج إلى إضافة `delay` إلى الـ dependencies الخاصة بالـ Effect. يضمن هذا أن أي تغيير في `delay` سيعيد ضبط الفاصل الزمني (interval).

<Sandpack>

```js
import { useState } from 'react';
import { useCounter } from './useCounter.js';

export default function Counter() {
  const [delay, setDelay] = useState(1000);
  const count = useCounter(delay);
  return (
    <>
      <label>
        Tick duration: {delay} ms
        <br />
        <input
          type="range"
          value={delay}
          min="10"
          max="2000"
          onChange={e => setDelay(Number(e.target.value))}
        />
      </label>
      <hr />
      <h1>Ticks: {count}</h1>
    </>
  );
}
```

```js src/useCounter.js
import { useState, useEffect } from 'react';

export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + 1);
    }, delay);
    return () => clearInterval(id);
  }, [delay]);
  return count;
}
```

</Sandpack>

</Solution>

#### استخرج `useInterval` من `useCounter` {/*extract-useinterval-out-of-usecounter*/}

حاليًا، يفعل الـ Hook `useCounter` شيئين. فهو يُعدّ فاصلًا زمنيًا (interval)، ويزيد أيضًا متغير حالة (state variable) عند كل نبضة من الفاصل. افصل المنطق الذي يُعدّ الفاصل الزمني في Hook مستقل اسمه `useInterval`. يجب أن يأخذ وسيطين (argument): الـ callback `onTick`، و`delay`. بعد هذا التغيير، يجب أن يبدو تنفيذ `useCounter` هكذا:

```js
export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useInterval(() => {
    setCount(c => c + 1);
  }, delay);
  return count;
}
```

اكتب `useInterval` في ملف `useInterval.js` واستورده في ملف `useCounter.js`.

<Sandpack>

```js
import { useCounter } from './useCounter.js';

export default function Counter() {
  const count = useCounter(1000);
  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
import { useState, useEffect } from 'react';

export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + 1);
    }, delay);
    return () => clearInterval(id);
  }, [delay]);
  return count;
}
```

```js src/useInterval.js
// Write your Hook here!
```

</Sandpack>

<Solution>

يجب أن يُعدّ المنطق داخل `useInterval` الفاصل الزمني ويمسحه. ولا يحتاج إلى فعل أي شيء آخر.

<Sandpack>

```js
import { useCounter } from './useCounter.js';

export default function Counter() {
  const count = useCounter(1000);
  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
import { useState } from 'react';
import { useInterval } from './useInterval.js';

export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useInterval(() => {
    setCount(c => c + 1);
  }, delay);
  return count;
}
```

```js src/useInterval.js active
import { useEffect } from 'react';

export function useInterval(onTick, delay) {
  useEffect(() => {
    const id = setInterval(onTick, delay);
    return () => clearInterval(id);
  }, [onTick, delay]);
}
```

</Sandpack>

لاحظ أن في هذا الحل مشكلة صغيرة، ستحلها في التحدي التالي.

</Solution>

#### أصلح فاصلًا زمنيًا يُعاد ضبطه {/*fix-a-resetting-interval*/}

في هذا المثال، يوجد فاصلان زمنيان (interval) *منفصلان*.

يستدعي الـ component `App` الـ Hook `useCounter`، الذي يستدعي `useInterval` لتحديث العدّاد كل ثانية. لكن الـ component `App` يستدعي `useInterval` *أيضًا* لتحديث لون خلفية الصفحة عشوائيًا كل ثانيتين.

لسبب ما، لا يعمل الـ callback الذي يحدّث خلفية الصفحة أبدًا. أضف بعض السجلات داخل `useInterval`:

```js {2,5}
  useEffect(() => {
    console.log('✅ Setting up an interval with delay ', delay)
    const id = setInterval(onTick, delay);
    return () => {
      console.log('❌ Clearing an interval with delay ', delay)
      clearInterval(id);
    };
  }, [onTick, delay]);
```

هل تطابق السجلات ما تتوقع حدوثه؟ إذا بدا أن بعض الـ Effects تعيد المزامنة دون داعٍ، فهل تستطيع تخمين أي dependency يسبب ذلك؟ وهل هناك طريقة [لإزالة ذلك الـ dependency](/learn/removing-effect-dependencies) من الـ Effect؟

بعد إصلاح المشكلة، يجب أن تتوقع أن تُحدَّث خلفية الصفحة كل ثانيتين.

<Hint>

يبدو أن الـ Hook `useInterval` يقبل مستمع حدث (event listener) كوسيط (argument). هل تستطيع التفكير في طريقة لتغليف مستمع الحدث هذا بحيث لا يلزم أن يكون dependency للـ Effect؟

</Hint>

<Sandpack>

```js
import { useCounter } from './useCounter.js';
import { useInterval } from './useInterval.js';

export default function Counter() {
  const count = useCounter(1000);

  useInterval(() => {
    const randomColor = `hsla(${Math.random() * 360}, 100%, 50%, 0.2)`;
    document.body.style.backgroundColor = randomColor;
  }, 2000);

  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
import { useState } from 'react';
import { useInterval } from './useInterval.js';

export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useInterval(() => {
    setCount(c => c + 1);
  }, delay);
  return count;
}
```

```js src/useInterval.js
import { useEffect } from 'react';
import { useEffectEvent } from 'react';

export function useInterval(onTick, delay) {
  useEffect(() => {
    const id = setInterval(onTick, delay);
    return () => {
      clearInterval(id);
    };
  }, [onTick, delay]);
}
```

</Sandpack>

<Solution>

داخل `useInterval`، غلّف الـ callback الخاص بالنبضة بـ Effect Event، كما فعلت [سابقًا في هذه الصفحة.](/learn/reusing-logic-with-custom-hooks#passing-event-handlers-to-custom-hooks)

سيتيح لك هذا حذف `onTick` من الـ dependencies الخاصة بالـ Effect. فلن يعيد الـ Effect المزامنة عند كل re-render للـ component، وبالتالي لن يُعاد ضبط الفاصل الزمني لتغيير لون خلفية الصفحة كل ثانية قبل أن تتاح له فرصة العمل.

مع هذا التغيير، يعمل الفاصلان كما هو متوقع ولا يتداخلان:

<Sandpack>


```js
import { useCounter } from './useCounter.js';
import { useInterval } from './useInterval.js';

export default function Counter() {
  const count = useCounter(1000);

  useInterval(() => {
    const randomColor = `hsla(${Math.random() * 360}, 100%, 50%, 0.2)`;
    document.body.style.backgroundColor = randomColor;
  }, 2000);

  return <h1>Seconds passed: {count}</h1>;
}
```

```js src/useCounter.js
import { useState } from 'react';
import { useInterval } from './useInterval.js';

export function useCounter(delay) {
  const [count, setCount] = useState(0);
  useInterval(() => {
    setCount(c => c + 1);
  }, delay);
  return count;
}
```

```js src/useInterval.js active
import { useEffect } from 'react';
import { useEffectEvent } from 'react';

export function useInterval(callback, delay) {
  const onTick = useEffectEvent(callback);
  useEffect(() => {
    const id = setInterval(onTick, delay);
    return () => clearInterval(id);
  }, [delay]);
}
```

</Sandpack>

</Solution>

#### نفّذ حركة متتابعة متأخرة {/*implement-a-staggering-movement*/}

في هذا المثال، يتتبع الـ Hook `usePointerPosition()` موضع المؤشر الحالي. جرّب تحريك مؤشر الفأرة أو إصبعك فوق منطقة المعاينة وشاهد النقطة الحمراء تتبع حركتك. يُحفظ موضعها في المتغير `pos1`.

في الواقع، تُعرض خمس (!) نقاط حمراء مختلفة. لا تراها لأنها حاليًا تظهر كلها في الموضع نفسه. وهذا ما عليك إصلاحه. ما تريد تنفيذه بدلًا من ذلك هو حركة "متتابعة متأخرة": يجب أن "تتبع" كل نقطة مسار النقطة السابقة. فمثلًا، إذا حرّكت المؤشر بسرعة، يجب أن تتبعه النقطة الأولى فورًا، وتتبع النقطة الثانية الأولى بتأخير بسيط، وتتبع الثالثة الثانية، وهكذا.

عليك تنفيذ الـ custom Hook `useDelayedValue`. تنفيذه الحالي يُرجع القيمة `value` الممرَّرة إليه. بدلًا من ذلك، تريد أن يُرجع القيمة التي كانت قبل `delay` مللي ثانية. قد تحتاج إلى حالة (state) وEffect لفعل ذلك.

بعد تنفيذ `useDelayedValue`، يجب أن ترى النقاط تتحرك وتتبع إحداها الأخرى.

<Hint>

ستحتاج إلى تخزين `delayedValue` كمتغير حالة (state variable) داخل الـ custom Hook. وعندما تتغير `value`، ستريد تشغيل Effect. يجب أن يحدّث هذا الـ Effect `delayedValue` بعد `delay`. وقد تجد استدعاء `setTimeout` مفيدًا.

هل يحتاج هذا الـ Effect إلى تنظيف؟ ولماذا؟

</Hint>

<Sandpack>

```js
import { usePointerPosition } from './usePointerPosition.js';

function useDelayedValue(value, delay) {
  // TODO: Implement this Hook
  return value;
}

export default function Canvas() {
  const pos1 = usePointerPosition();
  const pos2 = useDelayedValue(pos1, 100);
  const pos3 = useDelayedValue(pos2, 200);
  const pos4 = useDelayedValue(pos3, 100);
  const pos5 = useDelayedValue(pos3, 50);
  return (
    <>
      <Dot position={pos1} opacity={1} />
      <Dot position={pos2} opacity={0.8} />
      <Dot position={pos3} opacity={0.6} />
      <Dot position={pos4} opacity={0.4} />
      <Dot position={pos5} opacity={0.2} />
    </>
  );
}

function Dot({ position, opacity }) {
  return (
    <div style={{
      position: 'absolute',
      backgroundColor: 'pink',
      borderRadius: '50%',
      opacity,
      transform: `translate(${position.x}px, ${position.y}px)`,
      pointerEvents: 'none',
      left: -20,
      top: -20,
      width: 40,
      height: 40,
    }} />
  );
}
```

```js src/usePointerPosition.js
import { useState, useEffect } from 'react';

export function usePointerPosition() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  useEffect(() => {
    function handleMove(e) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);
  return position;
}
```

```css
body { min-height: 300px; }
```

</Sandpack>

<Solution>

إليك نسخة تعمل. تُبقي `delayedValue` كمتغير حالة. وعندما تُحدَّث `value`، يجدول الـ Effect مهلة زمنية (timeout) لتحديث `delayedValue`. ولهذا تكون `delayedValue` دائمًا "متأخرة" عن `value` الفعلية.

<Sandpack>

```js
import { useState, useEffect } from 'react';
import { usePointerPosition } from './usePointerPosition.js';

function useDelayedValue(value, delay) {
  const [delayedValue, setDelayedValue] = useState(value);

  useEffect(() => {
    setTimeout(() => {
      setDelayedValue(value);
    }, delay);
  }, [value, delay]);

  return delayedValue;
}

export default function Canvas() {
  const pos1 = usePointerPosition();
  const pos2 = useDelayedValue(pos1, 100);
  const pos3 = useDelayedValue(pos2, 200);
  const pos4 = useDelayedValue(pos3, 100);
  const pos5 = useDelayedValue(pos3, 50);
  return (
    <>
      <Dot position={pos1} opacity={1} />
      <Dot position={pos2} opacity={0.8} />
      <Dot position={pos3} opacity={0.6} />
      <Dot position={pos4} opacity={0.4} />
      <Dot position={pos5} opacity={0.2} />
    </>
  );
}

function Dot({ position, opacity }) {
  return (
    <div style={{
      position: 'absolute',
      backgroundColor: 'pink',
      borderRadius: '50%',
      opacity,
      transform: `translate(${position.x}px, ${position.y}px)`,
      pointerEvents: 'none',
      left: -20,
      top: -20,
      width: 40,
      height: 40,
    }} />
  );
}
```

```js src/usePointerPosition.js
import { useState, useEffect } from 'react';

export function usePointerPosition() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  useEffect(() => {
    function handleMove(e) {
      setPosition({ x: e.clientX, y: e.clientY });
    }
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);
  return position;
}
```

```css
body { min-height: 300px; }
```

</Sandpack>

لاحظ أن هذا الـ Effect *لا* يحتاج إلى تنظيف. فلو استدعيت `clearTimeout` في دالة التنظيف (cleanup)، لأعاد ذلك في كل مرة تتغير فيها `value` ضبط المهلة المجدولة أصلًا. ولكي تبقى الحركة مستمرة، تريد أن تعمل كل المهل الزمنية.

</Solution>

</Challenges>
