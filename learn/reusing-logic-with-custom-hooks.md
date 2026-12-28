---
title: 'إعادة استخدام المنطق باستخدام الخطّافات المخصصة'
---

<Intro>

يأتي React مع عدة خطّافات (Hooks) مدمجة مثل `useState` و`useContext` و`useEffect`. وأحيانًا ستتمنى لو وُجد خطّاف لغرض أكثر تحديدًا: مثل جلب البيانات، أو تتبّع ما إذا كان المستخدم متصلًا بالإنترنت، أو الاتصال بغرفة دردشة. قد لا تجد هذه الخطّافات في React، لكن يمكنك إنشاء خطّافاتك الخاصة بما يناسب احتياجات تطبيقك.

</Intro>

<YouWillLearn>

- ما الخطّافات المخصصة (custom Hooks) وكيف تكتب خطّافك الخاص
- كيف تعيد استخدام المنطق بين المكوّنات
- كيف تسمّي خطّافاتك المخصصة وتنظّمها
- متى ولماذا تستخرج خطّافات مخصصة

</YouWillLearn>

## الخطّافات المخصصة: مشاركة المنطق بين المكوّنات {/*custom-hooks-sharing-logic-between-components*/}

تخيّل أنك تطوّر تطبيقًا يعتمد بشكل كبير على الشبكة (كما تفعل معظم التطبيقات). تريد تحذير المستخدم إذا انقطع اتصاله بالشبكة عن غير قصد أثناء استخدامه تطبيقك. كيف ستفعل ذلك؟ يبدو أنك ستحتاج إلى شيئين في مكوّنك:

1. جزء من الحالة (state) يتتبع ما إذا كانت الشبكة متصلة.
2. تأثير (Effect) يشترك في الحدثين العامّين [`online`](https://developer.mozilla.org/en-US/docs/Web/API/Window/online_event) و[`offline`](https://developer.mozilla.org/en-US/docs/Web/API/Window/offline_event) ويحدّث تلك الحالة.

سيُبقي هذا مكوّنك [متزامنًا](/learn/synchronizing-with-effects) مع حالة الشبكة. قد تبدأ بشيء كهذا:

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

تخيّل الآن أنك تريد *أيضًا* استخدام المنطق نفسه في مكوّن آخر. تريد تنفيذ زر حفظ يصبح معطّلًا ويعرض "Reconnecting..." بدلًا من "Save" عندما تكون الشبكة متوقفة.

في البداية، يمكنك نسخ حالة `isOnline` والتأثير ولصقهما في `SaveButton`:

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

يعمل هذان المكوّنان جيدًا، لكن تكرار المنطق بينهما أمر مؤسف. يبدو أنه رغم اختلاف *مظهرهما المرئي،* فإنك تريد إعادة استخدام المنطق بينهما.

### استخراج خطّافك المخصص من مكوّن {/*extracting-your-own-custom-hook-from-a-component*/}

تخيّل للحظة أنه، على غرار [`useState`](/reference/react/useState) و[`useEffect`](/reference/react/useEffect)، يوجد خطّاف مدمج اسمه `useOnlineStatus`. عندها يمكن تبسيط هذين المكوّنين وإزالة التكرار بينهما:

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

ورغم أنه لا يوجد خطّاف مدمج كهذا، يمكنك كتابته بنفسك. عرّف دالة اسمها `useOnlineStatus` وانقل إليها كل الشيفرة المكررة من المكوّنات التي كتبتها سابقًا:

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

في نهاية الدالة، أرجِع `isOnline`. يتيح هذا لمكوّناتك قراءة تلك القيمة:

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

تحقق من أن تشغيل الشبكة وإيقافها يحدّث كلا المكوّنين.

الآن لم يعد في مكوّناتك الكثير من المنطق المتكرر. **والأهم من ذلك، أن الشيفرة داخلها تصف *ما تريد فعله* (استخدام حالة الاتصال!) وليس *كيفية فعله* (بالاشتراك في أحداث المتصفح).**

عندما تستخرج المنطق إلى خطّافات مخصصة، يمكنك إخفاء التفاصيل المعقدة لكيفية تعاملك مع نظام خارجي أو واجهة برمجية في المتصفح. فتعبّر شيفرة مكوّناتك عن نيّتك، لا عن طريقة التنفيذ.

### أسماء الخطّافات تبدأ دائمًا بـ `use` {/*hook-names-always-start-with-use*/}

تُبنى تطبيقات React من مكوّنات. وتُبنى المكوّنات من خطّافات، مدمجة كانت أو مخصصة. غالبًا ستستخدم كثيرًا خطّافات مخصصة أنشأها آخرون، لكن قد تكتب خطّافًا بنفسك من حين لآخر!

يجب أن تتبع اصطلاحات التسمية التالية:

1. **يجب أن تبدأ أسماء مكوّنات React بحرف كبير،** مثل `StatusBar` و`SaveButton`. كما يجب أن تُرجع مكوّنات React شيئًا يعرف React كيف يعرضه، مثل قطعة من JSX.
2. **يجب أن تبدأ أسماء الخطّافات بـ `use` يليها حرف كبير،** مثل [`useState`](/reference/react/useState) (مدمج) أو `useOnlineStatus` (مخصص، كما في أول الصفحة). يمكن للخطّافات أن تُرجع أي قيم.

يضمن هذا الاصطلاح أن تستطيع دائمًا النظر إلى مكوّن ومعرفة الأماكن التي قد "تختبئ" فيها حالته وتأثيراته وميزات React الأخرى. فمثلًا، إذا رأيت استدعاء الدالة `getColor()` داخل مكوّنك، يمكنك التأكد من أنها لا يمكن أن تحتوي على حالة React لأن اسمها لا يبدأ بـ `use`. أما استدعاء دالة مثل `useOnlineStatus()` فمن المرجح أنه يحتوي على استدعاءات لخطّافات أخرى بداخله!

<Note>

إذا كان المدقق (linter) لديك [مهيّأً لـ React،](/learn/editor-setup#linting) فسيفرض اصطلاح التسمية هذا. مرّر للأعلى إلى المثال التفاعلي أعلاه وغيّر اسم `useOnlineStatus` إلى `getOnlineStatus`. ستلاحظ أن المدقق لن يسمح لك باستدعاء `useState` أو `useEffect` داخلها بعد الآن. فلا يستطيع استدعاء الخطّافات الأخرى سوى الخطّافات والمكوّنات!

</Note>

<DeepDive>

#### هل يجب أن تبدأ كل الدوال المستدعاة أثناء التصيير بالبادئة use؟ {/*should-all-functions-called-during-rendering-start-with-the-use-prefix*/}

لا. الدوال التي لا *تستدعي* خطّافات لا يلزم أن *تكون* خطّافات.

إذا كانت دالتك لا تستدعي أي خطّافات، فتجنب البادئة `use`. اكتبها بدلًا من ذلك كدالة عادية *بدون* البادئة `use`. فمثلًا، `useSorted` أدناه لا تستدعي خطّافات، لذا سمّها `getSorted` بدلًا من ذلك:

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

يجب أن تعطي الدالة البادئة `use` (وبالتالي تجعلها خطّافًا) إذا كانت تستخدم خطّافًا واحدًا على الأقل بداخلها:

```js
// ✅ Good: A Hook that uses other Hooks
function useAuth() {
  return useContext(Auth);
}
```

من الناحية التقنية، لا يفرض React هذا. فمن حيث المبدأ يمكنك إنشاء خطّاف لا يستدعي خطّافات أخرى. غالبًا ما يكون ذلك مربكًا ومقيِّدًا، لذا من الأفضل تجنب هذا النمط. لكن قد توجد حالات نادرة يكون فيها مفيدًا. فمثلًا، ربما لا تستخدم دالتك أي خطّافات الآن، لكنك تخطط لإضافة استدعاءات لخطّافات إليها في المستقبل. عندها يكون من المنطقي تسميتها بالبادئة `use`:

```js {3-4}
// ✅ Good: A Hook that will likely use some other Hooks later
function useAuth() {
  // TODO: Replace with this line when authentication is implemented:
  // return useContext(Auth);
  return TEST_USER;
}
```

عندها لن تستطيع المكوّنات استدعاءها بشكل شرطي. سيصبح هذا مهمًا عندما تضيف فعلًا استدعاءات خطّافات بداخلها. وإذا كنت لا تخطط لاستخدام خطّافات بداخلها (الآن أو لاحقًا)، فلا تجعلها خطّافًا.

</DeepDive>

### الخطّافات المخصصة تتيح لك مشاركة المنطق ذي الحالة، لا الحالة نفسها {/*custom-hooks-let-you-share-stateful-logic-not-state-itself*/}

في المثال السابق، عندما شغّلت الشبكة وأوقفتها، حُدِّث المكوّنان معًا. لكن من الخطأ الاعتقاد بأن متغير حالة `isOnline` واحدًا مشترك بينهما. انظر إلى هذه الشيفرة:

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

هذان متغيرا حالة وتأثيران مستقلان تمامًا! تصادف أن لهما القيمة نفسها في الوقت نفسه لأنك زامنتهما مع القيمة الخارجية نفسها (هل الشبكة متصلة).

لتوضيح ذلك أكثر، سنحتاج إلى مثال مختلف. لنأخذ مكوّن `Form` هذا:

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

يمكنك استخراج المنطق المتكرر إلى هذا الخطّاف المخصص `useFormInput`:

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

لكن مكوّن `Form` يستدعي `useFormInput` *مرتين:*

```js
function Form() {
  const firstNameProps = useFormInput('Mary');
  const lastNameProps = useFormInput('Poppins');
  // ...
```

لهذا يعمل الأمر كأنك عرّفت متغيري حالة منفصلين!

**الخطّافات المخصصة تتيح لك مشاركة *المنطق ذي الحالة* وليس *الحالة نفسها.* كل استدعاء لخطّاف مستقل تمامًا عن كل استدعاء آخر للخطّاف نفسه.** ولهذا فإن المثالين التفاعليين أعلاه متكافئان تمامًا. يمكنك، إن أردت، التمرير للأعلى ومقارنتهما. فالسلوك قبل استخراج خطّاف مخصص وبعده متطابق.

وعندما تحتاج إلى مشاركة الحالة نفسها بين عدة مكوّنات، [ارفعها للأعلى ومرّرها للأسفل](/learn/sharing-state-between-components) بدلًا من ذلك.

## تمرير القيم التفاعلية بين الخطّافات {/*passing-reactive-values-between-hooks*/}

يُعاد تشغيل الشيفرة الموجودة داخل خطّافاتك المخصصة عند كل إعادة تصيير لمكوّنك. ولهذا، مثل المكوّنات، [يجب أن تكون الخطّافات المخصصة نقية.](/learn/keeping-components-pure) فكّر في شيفرة الخطّافات المخصصة كأنها جزء من جسم مكوّنك!

ولأن الخطّافات المخصصة تُعاد تصييرها مع مكوّنك، فإنها تتلقى دائمًا أحدث الخصائص (props) والحالة. ولفهم ما يعنيه ذلك، لنأخذ مثال غرفة الدردشة هذا. غيّر عنوان الخادم أو غرفة الدردشة:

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

عندما تغيّر `serverUrl` أو `roomId`، ["يتفاعل" التأثير مع تغييراتك](/learn/lifecycle-of-reactive-effects#effects-react-to-reactive-values) ويعيد المزامنة. يمكنك ملاحظة ذلك من رسائل وحدة التحكم، إذ تعيد الدردشة الاتصال في كل مرة تغيّر فيها تبعيات (dependencies) تأثيرك.

انقل الآن شيفرة التأثير إلى خطّاف مخصص:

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

يتيح هذا لمكوّن `ChatRoom` استدعاء خطّافك المخصص دون الانشغال بكيفية عمله من الداخل:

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

لاحظ أن المنطق *لا يزال يستجيب* لتغيّرات الخصائص والحالة. جرّب تعديل عنوان الخادم أو الغرفة المختارة:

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

لاحظ كيف تأخذ القيمة المُرجعة من خطّاف:

```js {2}
export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });
  // ...
```

وتمرّرها كمدخل إلى خطّاف آخر:

```js {6}
export default function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  useChatRoom({
    roomId: roomId,
    serverUrl: serverUrl
  });
  // ...
```

في كل مرة يُعاد فيها تصيير مكوّن `ChatRoom`، يمرّر أحدث قيمتين لـ `roomId` و`serverUrl` إلى خطّافك. ولهذا يعيد تأثيرك الاتصال بالدردشة كلما اختلفت قيمتاهما بعد إعادة التصيير. (إذا سبق أن عملت مع برامج معالجة الصوت أو الفيديو، فقد يذكّرك ربط الخطّافات هكذا بربط المؤثرات المرئية أو الصوتية. كأن مخرجات `useState` "تُغذّي" مدخلات `useChatRoom`.)

### تمرير معالجات الأحداث إلى الخطّافات المخصصة {/*passing-event-handlers-to-custom-hooks*/}

عندما تبدأ باستخدام `useChatRoom` في مكوّنات أكثر، قد ترغب في السماح للمكوّنات بتخصيص سلوكه. فمثلًا، حاليًا منطق ما يجب فعله عند وصول رسالة مكتوب مباشرةً في الشيفرة داخل الخطّاف:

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

لنفترض أنك تريد إعادة هذا المنطق إلى مكوّنك:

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

ولكي يعمل هذا، غيّر خطّافك المخصص ليأخذ `onReceiveMessage` كأحد خياراته المسمّاة:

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

سيعمل هذا، لكن هناك تحسينًا آخر يمكنك إجراؤه عندما يقبل خطّافك المخصص معالجات أحداث.

إضافة تبعية على `onReceiveMessage` ليست مثالية، لأنها ستجعل الدردشة تعيد الاتصال في كل مرة يُعاد فيها تصيير المكوّن. [غلّف معالج الحدث هذا بحدث تأثير (Effect Event) لإزالته من التبعيات:](/learn/removing-effect-dependencies#wrapping-an-event-handler-from-the-props)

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

الآن لن تعيد الدردشة الاتصال في كل مرة يُعاد فيها تصيير مكوّن `ChatRoom`. إليك عرضًا توضيحيًا يعمل بالكامل لتمرير معالج حدث إلى خطّاف مخصص، يمكنك التجربة عليه:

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

لاحظ أنك لم تعد بحاجة إلى معرفة *كيف* يعمل `useChatRoom` لكي تستخدمه. يمكنك إضافته إلى أي مكوّن آخر، وتمرير أي خيارات أخرى، وسيعمل بالطريقة نفسها. هذه هي قوة الخطّافات المخصصة.

## متى تستخدم الخطّافات المخصصة {/*when-to-use-custom-hooks*/}

لا تحتاج إلى استخراج خطّاف مخصص لكل جزء صغير من الشيفرة المكررة. بعض التكرار لا بأس به. فمثلًا، استخراج خطّاف `useFormInput` لتغليف استدعاء `useState` واحد كما فعلنا سابقًا ربما لا داعي له.

لكن كلما كتبت تأثيرًا (Effect)، فكّر فيما إذا كان تغليفه في خطّاف مخصص أيضًا سيكون أوضح. [لا يُفترض أن تحتاج إلى التأثيرات كثيرًا،](/learn/you-might-not-need-an-effect) فإذا كنت تكتب واحدًا فهذا يعني أنك تحتاج إلى "الخروج من React" للمزامنة مع نظام خارجي أو لفعل شيء ليس لدى React واجهة مدمجة له. وتغليفه في خطّاف مخصص يتيح لك إيصال نيّتك وكيفية تدفق البيانات عبره بدقة.

فمثلًا، لنأخذ مكوّن `ShippingForm` الذي يعرض قائمتين منسدلتين: إحداهما تعرض قائمة المدن، والأخرى تعرض قائمة المناطق في المدينة المختارة. قد تبدأ بشيفرة تبدو هكذا:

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

رغم أن هذه الشيفرة متكررة إلى حد كبير، [فمن الصحيح إبقاء هذين التأثيرين منفصلين عن بعضهما.](/learn/removing-effect-dependencies#is-your-effect-doing-several-unrelated-things) فهما يزامنان شيئين مختلفين، لذا لا ينبغي دمجهما في تأثير واحد. بدلًا من ذلك، يمكنك تبسيط مكوّن `ShippingForm` أعلاه باستخراج المنطق المشترك بينهما إلى خطّافك الخاص `useData`:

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

الآن يمكنك استبدال التأثيرين في مكوّن `ShippingForm` باستدعاءين لـ `useData`:

```js {2,4}
function ShippingForm({ country }) {
  const cities = useData(`/api/cities?country=${country}`);
  const [city, setCity] = useState(null);
  const areas = useData(city ? `/api/areas?city=${city}` : null);
  // ...
```

استخراج خطّاف مخصص يجعل تدفق البيانات صريحًا. تمرّر `url` وتحصل على `data`. وبـ"إخفاء" تأثيرك داخل `useData`، تمنع أيضًا من يعمل على مكوّن `ShippingForm` من إضافة [تبعيات غير ضرورية](/learn/removing-effect-dependencies) إليه. ومع الوقت، ستكون معظم تأثيرات تطبيقك داخل خطّافات مخصصة.

<DeepDive>

#### اجعل خطّافاتك المخصصة مركّزة على حالات استخدام عالية المستوى ومحددة {/*keep-your-custom-hooks-focused-on-concrete-high-level-use-cases*/}

ابدأ باختيار اسم خطّافك المخصص. إذا وجدت صعوبة في اختيار اسم واضح، فقد يعني ذلك أن تأثيرك مرتبط جدًا ببقية منطق مكوّنك، وأنه لم يصبح جاهزًا للاستخراج بعد.

من المثالي أن يكون اسم خطّافك المخصص واضحًا بما يكفي ليستطيع حتى شخص لا يكتب الشيفرة كثيرًا تخمين ما يفعله خطّافك، وما يأخذه، وما يُرجعه:

* ✅ `useData(url)`
* ✅ `useImpressionLog(eventName, extraData)`
* ✅ `useChatRoom(options)`

وعندما تزامن مع نظام خارجي، قد يكون اسم خطّافك المخصص أكثر تقنية ويستخدم مصطلحات خاصة بذلك النظام. لا بأس بذلك ما دام واضحًا لشخص يعرف ذلك النظام:

* ✅ `useMediaQuery(query)`
* ✅ `useSocket(url)`
* ✅ `useIntersectionObserver(ref, options)`

**اجعل الخطّافات المخصصة مركّزة على حالات استخدام عالية المستوى ومحددة.** تجنب إنشاء خطّافات "دورة حياة" مخصصة واستخدامها كبدائل وأغلفة مريحة لواجهة `useEffect` نفسها:

* 🔴 `useMount(fn)`
* 🔴 `useEffectOnce(fn)`
* 🔴 `useUpdateEffect(fn)`

فمثلًا، يحاول خطّاف `useMount` هذا ضمان أن شيفرة معينة لا تعمل إلا "عند التركيب":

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

**خطّافات "دورة الحياة" المخصصة مثل `useMount` لا تتناسب جيدًا مع نموذج React.** فمثلًا، يحتوي مثال الشيفرة هذا على خطأ (فهو لا "يتفاعل" مع تغيّرات `roomId` أو `serverUrl`)، لكن المدقق لن يحذرك منه لأنه يفحص استدعاءات `useEffect` المباشرة فقط. فلن يعرف شيئًا عن خطّافك.

إذا كنت تكتب تأثيرًا، فابدأ باستخدام واجهة React مباشرةً:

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

بعد ذلك، يمكنك (دون إلزام) استخراج خطّافات مخصصة لحالات استخدام عالية المستوى مختلفة:

```js
function ChatRoom({ roomId }) {
  const [serverUrl, setServerUrl] = useState('https://localhost:1234');

  // ✅ Great: custom Hooks named after their purpose
  useChatRoom({ serverUrl, roomId });
  useImpressionLog('visit_chat', { roomId });
  // ...
}
```

**الخطّاف المخصص الجيد يجعل الشيفرة المستدعية له أكثر تصريحية (declarative) بتقييد ما يفعله.** فمثلًا، لا يستطيع `useChatRoom(options)` سوى الاتصال بغرفة الدردشة، بينما لا يستطيع `useImpressionLog(eventName, extraData)` سوى إرسال سجل ظهور إلى أدوات التحليلات. أما إذا كانت واجهة خطّافك المخصص لا تقيّد حالات الاستخدام وكانت مجرّدة جدًا، فمن المرجح أنها ستسبب على المدى البعيد مشكلات أكثر مما تحل.

</DeepDive>

### الخطّافات المخصصة تساعدك على الانتقال إلى أنماط أفضل {/*custom-hooks-help-you-migrate-to-better-patterns*/}

التأثيرات (Effects) هي ["مخرج طوارئ"](/learn/escape-hatches): تستخدمها عندما تحتاج إلى "الخروج من React" وعندما لا يوجد حل مدمج أفضل لحالتك. ومع الوقت، هدف فريق React هو تقليل عدد التأثيرات في تطبيقك إلى الحد الأدنى بتوفير حلول أكثر تحديدًا لمشكلات أكثر تحديدًا. وتغليف تأثيراتك في خطّافات مخصصة يسهّل ترقية شيفرتك عندما تتوفر هذه الحلول.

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

في المثال أعلاه، نُفّذ `useOnlineStatus` بزوج من [`useState`](/reference/react/useState) و[`useEffect`.](/reference/react/useEffect) لكن هذا ليس أفضل حل ممكن. فهناك عدد من الحالات الحدّية لا يراعيها. فمثلًا، يفترض أنه عندما يُركَّب المكوّن تكون قيمة `isOnline` هي `true` بالفعل، لكن قد يكون هذا خطأ إذا كانت الشبكة منقطعة أصلًا. يمكنك استخدام واجهة المتصفح [`navigator.onLine`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine) للتحقق من ذلك، لكن استخدامها مباشرةً لن يعمل على الخادم عند توليد HTML الأولي. باختصار، يمكن تحسين هذه الشيفرة.

يتضمن React واجهة مخصصة تسمى [`useSyncExternalStore`](/reference/react/useSyncExternalStore) تعالج كل هذه المشكلات نيابةً عنك. إليك خطّاف `useOnlineStatus` وقد أُعيدت كتابته للاستفادة من هذه الواجهة الجديدة:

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

لاحظ كيف أنك **لم تحتج إلى تغيير أي مكوّن** لإجراء هذا الانتقال:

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

وهذا سبب آخر يجعل تغليف التأثيرات في خطّافات مخصصة مفيدًا في كثير من الأحيان:

1. تجعل تدفق البيانات من تأثيراتك وإليها صريحًا جدًا.
2. تتيح لمكوّناتك التركيز على النيّة بدلًا من التنفيذ الدقيق لتأثيراتك.
3. عندما يضيف React ميزات جديدة، يمكنك إزالة تلك التأثيرات دون تغيير أي من مكوّناتك.

وعلى غرار [نظام التصميم (design system)،](https://uxdesign.cc/everything-you-need-to-know-about-design-systems-54b109851969) قد تجد من المفيد البدء في استخراج الأنماط الشائعة من مكوّنات تطبيقك إلى خطّافات مخصصة. سيُبقي هذا شيفرة مكوّناتك مركّزة على النيّة، ويغنيك عن كتابة التأثيرات الخام كثيرًا. ويتولى مجتمع React صيانة كثير من الخطّافات المخصصة الممتازة.

<DeepDive>

#### هل سيوفر React حلًّا مدمجًا لجلب البيانات؟ {/*will-react-provide-any-built-in-solution-for-data-fetching*/}

اليوم، بفضل واجهة [`use`](/reference/react/use#streaming-data-from-server-to-client)، يمكن قراءة البيانات أثناء التصيير بتمرير [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) إلى `use`:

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

إذا كنت تستخدم في تطبيقك خطّافات مخصصة مثل `useData` أعلاه، فسيتطلب الانتقال إلى النهج الموصى به في النهاية تغييرات أقل مما لو كتبت تأثيرات خام يدويًا في كل مكوّن. لكن النهج القديم سيظل يعمل جيدًا، فإذا كنت مرتاحًا لكتابة التأثيرات الخام، فيمكنك الاستمرار في ذلك.

</DeepDive>

### توجد أكثر من طريقة لفعل ذلك {/*there-is-more-than-one-way-to-do-it*/}

لنفترض أنك تريد تنفيذ حركة ظهور تدريجي (fade-in) *من الصفر* باستخدام واجهة المتصفح [`requestAnimationFrame`](https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame). قد تبدأ بتأثير يُعدّ حلقة حركة. وفي كل إطار من الحركة، يمكنك تغيير عتامة (opacity) عقدة DOM التي [تحتفظ بها في مرجع (ref)](/learn/manipulating-the-dom-with-refs) حتى تصل إلى `1`. قد تبدأ شيفرتك هكذا:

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

ولجعل المكوّن أكثر قابلية للقراءة، يمكنك استخراج المنطق إلى خطّاف مخصص `useFadeIn`:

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

يمكنك إبقاء شيفرة `useFadeIn` كما هي، لكن يمكنك أيضًا إعادة هيكلتها أكثر. فمثلًا، يمكنك استخراج منطق إعداد حلقة الحركة من `useFadeIn` إلى خطّاف مخصص `useAnimationLoop`:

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

لكنك لم *تكن مضطرًا* إلى ذلك. فكما هو الحال مع الدوال العادية، أنت من يقرر في النهاية أين ترسم الحدود بين أجزاء شيفرتك المختلفة. ويمكنك أيضًا اتباع نهج مختلف تمامًا. فبدلًا من إبقاء المنطق في التأثير، يمكنك نقل معظم المنطق الأمري (imperative) إلى [صنف (class)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes) في JavaScript:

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

تتيح لك التأثيرات ربط React بأنظمة خارجية. وكلما زادت الحاجة إلى التنسيق بين التأثيرات (مثلًا لتسلسل عدة حركات)، زادت وجاهة استخراج ذلك المنطق من التأثيرات والخطّافات *بالكامل* كما في المثال التفاعلي أعلاه. عندها *تصبح* الشيفرة التي استخرجتها هي "النظام الخارجي". وهذا يُبقي تأثيراتك بسيطة لأنها لا تحتاج إلا إلى إرسال رسائل إلى النظام الذي نقلته خارج React.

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

وأحيانًا، لا تحتاج حتى إلى خطّاف!

<Recap>

- تتيح لك الخطّافات المخصصة مشاركة المنطق بين المكوّنات.
- يجب أن تبدأ أسماء الخطّافات المخصصة بـ `use` يليها حرف كبير.
- تشارك الخطّافات المخصصة المنطق ذا الحالة فقط، وليس الحالة نفسها.
- يمكنك تمرير القيم التفاعلية من خطّاف إلى آخر، وتبقى محدّثة.
- يُعاد تشغيل جميع الخطّافات في كل مرة يُعاد فيها تصيير مكوّنك.
- يجب أن تكون شيفرة خطّافاتك المخصصة نقية، مثل شيفرة مكوّنك.
- غلّف معالجات الأحداث التي تتلقاها الخطّافات المخصصة بأحداث التأثير (Effect Events).
- لا تنشئ خطّافات مخصصة مثل `useMount`. اجعل غرضها محددًا.
- أنت من يقرر كيف وأين تختار حدود شيفرتك.

</Recap>

<Challenges>

#### استخرج خطّاف `useCounter` {/*extract-a-usecounter-hook*/}

يستخدم هذا المكوّن متغير حالة وتأثيرًا لعرض رقم يزداد كل ثانية. استخرج هذا المنطق إلى خطّاف مخصص اسمه `useCounter`. هدفك أن يبدو تنفيذ مكوّن `Counter` تمامًا هكذا:

```js
export default function Counter() {
  const count = useCounter();
  return <h1>Seconds passed: {count}</h1>;
}
```

ستحتاج إلى كتابة خطّافك المخصص في `useCounter.js` واستيراده في ملف `App.js`.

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

في هذا المثال، يوجد متغير حالة `delay` يتحكم فيه شريط تمرير، لكن قيمته غير مستخدمة. مرّر قيمة `delay` إلى خطّافك المخصص `useCounter`، وعدّل الخطّاف ليستخدم `delay` الممرَّرة بدلًا من كتابة `1000` مللي ثانية مباشرةً في الشيفرة.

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

مرّر `delay` إلى خطّافك بـ `useCounter(delay)`. ثم، داخل الخطّاف، استخدم `delay` بدلًا من القيمة `1000` المكتوبة مباشرةً في الشيفرة. ستحتاج إلى إضافة `delay` إلى تبعيات تأثيرك. يضمن هذا أن أي تغيير في `delay` سيعيد ضبط الفاصل الزمني (interval).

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

حاليًا، يفعل خطّافك `useCounter` شيئين. فهو يُعدّ فاصلًا زمنيًا، ويزيد أيضًا متغير حالة عند كل نبضة من الفاصل. افصل المنطق الذي يُعدّ الفاصل الزمني في خطّاف مستقل اسمه `useInterval`. يجب أن يأخذ وسيطين: دالة الاستدعاء (callback) `onTick`، و`delay`. بعد هذا التغيير، يجب أن يبدو تنفيذ `useCounter` هكذا:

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

في هذا المثال، يوجد فاصلان زمنيان *منفصلان*.

يستدعي مكوّن `App` الخطّاف `useCounter`، الذي يستدعي `useInterval` لتحديث العدّاد كل ثانية. لكن مكوّن `App` يستدعي `useInterval` *أيضًا* لتحديث لون خلفية الصفحة عشوائيًا كل ثانيتين.

لسبب ما، لا تعمل دالة الاستدعاء التي تحدّث خلفية الصفحة أبدًا. أضف بعض السجلات داخل `useInterval`:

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

هل تطابق السجلات ما تتوقع حدوثه؟ إذا بدا أن بعض تأثيراتك تعيد المزامنة دون داعٍ، فهل تستطيع تخمين أي تبعية تسبب ذلك؟ وهل هناك طريقة [لإزالة تلك التبعية](/learn/removing-effect-dependencies) من تأثيرك؟

بعد إصلاح المشكلة، يجب أن تتوقع أن تُحدَّث خلفية الصفحة كل ثانيتين.

<Hint>

يبدو أن خطّافك `useInterval` يقبل مستمع حدث كوسيط. هل تستطيع التفكير في طريقة لتغليف مستمع الحدث هذا بحيث لا يلزم أن يكون تبعية لتأثيرك؟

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

داخل `useInterval`، غلّف دالة استدعاء النبضة بحدث تأثير (Effect Event)، كما فعلت [سابقًا في هذه الصفحة.](/learn/reusing-logic-with-custom-hooks#passing-event-handlers-to-custom-hooks)

سيتيح لك هذا حذف `onTick` من تبعيات تأثيرك. فلن يعيد التأثير المزامنة عند كل إعادة تصيير للمكوّن، وبالتالي لن يُعاد ضبط الفاصل الزمني لتغيير لون خلفية الصفحة كل ثانية قبل أن تتاح له فرصة العمل.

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

في هذا المثال، يتتبع الخطّاف `usePointerPosition()` موضع المؤشر الحالي. جرّب تحريك مؤشر الفأرة أو إصبعك فوق منطقة المعاينة وشاهد النقطة الحمراء تتبع حركتك. يُحفظ موضعها في المتغير `pos1`.

في الواقع، تُصيَّر خمس (!) نقاط حمراء مختلفة. لا تراها لأنها حاليًا تظهر كلها في الموضع نفسه. وهذا ما عليك إصلاحه. ما تريد تنفيذه بدلًا من ذلك هو حركة "متتابعة متأخرة": يجب أن "تتبع" كل نقطة مسار النقطة السابقة. فمثلًا، إذا حرّكت المؤشر بسرعة، يجب أن تتبعه النقطة الأولى فورًا، وتتبع النقطة الثانية الأولى بتأخير بسيط، وتتبع الثالثة الثانية، وهكذا.

عليك تنفيذ الخطّاف المخصص `useDelayedValue`. تنفيذه الحالي يُرجع القيمة `value` الممرَّرة إليه. بدلًا من ذلك، تريد أن يُرجع القيمة التي كانت قبل `delay` مللي ثانية. قد تحتاج إلى حالة وتأثير لفعل ذلك.

بعد تنفيذ `useDelayedValue`، يجب أن ترى النقاط تتحرك وتتبع إحداها الأخرى.

<Hint>

ستحتاج إلى تخزين `delayedValue` كمتغير حالة داخل خطّافك المخصص. وعندما تتغير `value`، ستريد تشغيل تأثير. يجب أن يحدّث هذا التأثير `delayedValue` بعد `delay`. وقد تجد استدعاء `setTimeout` مفيدًا.

هل يحتاج هذا التأثير إلى تنظيف؟ ولماذا؟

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

إليك نسخة تعمل. تُبقي `delayedValue` كمتغير حالة. وعندما تُحدَّث `value`، يجدول تأثيرك مهلة زمنية (timeout) لتحديث `delayedValue`. ولهذا تكون `delayedValue` دائمًا "متأخرة" عن `value` الفعلية.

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

لاحظ أن هذا التأثير *لا* يحتاج إلى تنظيف. فلو استدعيت `clearTimeout` في دالة التنظيف، لأعاد ذلك في كل مرة تتغير فيها `value` ضبط المهلة المجدولة أصلًا. ولكي تبقى الحركة مستمرة، تريد أن تعمل كل المهل الزمنية.

</Solution>

</Challenges>
