---
title: useImperativeHandle
---

<Intro>

`useImperativeHandle` هو Hook في React يتيح لك تخصيص المقبض (handle) الذي يُكشف عبر [ref.](/learn/manipulating-the-dom-with-refs)

```js
useImperativeHandle(ref, createHandle, dependencies?)
```

</Intro>

<InlineToc />

---

## المرجع {/*reference*/}

### `useImperativeHandle(ref, createHandle, dependencies?)` {/*useimperativehandle*/}

استدعِ `useImperativeHandle` في المستوى الأعلى من الـ component لتخصيص مقبض الـ ref (handle) الذي يكشفه:

```js
import { useImperativeHandle } from 'react';

function MyInput({ ref }) {
  useImperativeHandle(ref, () => {
    return {
      // ... your methods ...
    };
  }, []);
  // ...
```

[شاهد المزيد من الأمثلة أدناه.](#usage)

#### المعاملات {/*parameters*/}

* `ref`: الـ `ref` الذي استلمته كـ prop في الـ component `MyInput`.

* `createHandle`: دالة (function) لا تأخذ أي وسيط (argument) وتُرجع مقبض الـ ref (handle) الذي تريد كشفه. يمكن أن يكون لمقبض الـ ref أي نوع (type). وعادةً تُرجع كائنًا (object) يحتوي على الدوال التي تريد كشفها.

* `dependencies` **(اختياري)**: قائمة بكل القيم التفاعلية (reactive) المشار إليها داخل شيفرة `createHandle`. تشمل القيم التفاعلية الـ props والحالة (state) وكل المتغيرات (variable) والدوال المعرّفة مباشرةً داخل جسم الـ component. إذا كان الـ linter لديك [مهيّأً لـ React](/learn/editor-setup#linting)، فسيتحقق من أن كل قيمة تفاعلية محددة بشكل صحيح كـ dependency. يجب أن يكون عدد عناصر قائمة الـ dependencies ثابتًا وأن تُكتب بشكل مضمّن (inline) بالصيغة `[dep1, dep2, dep3]`. يقارن React كل dependency بقيمتها السابقة باستخدام المقارنة [`Object.is`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is). إذا أدى re-render إلى تغيّر إحدى الـ dependencies، أو إذا حذفت هذا الوسيط، فستُنفَّذ الدالة `createHandle` من جديد، وسيُسنَد المقبض الجديد إلى الـ ref.

<Note>

بدءًا من React 19، أصبح [`ref` متاحًا كـ prop.](/blog/2024/12/05/react-19#ref-as-a-prop) أما في React 18 وما قبله فكان من الضروري الحصول على `ref` من [`forwardRef`.](/reference/react/forwardRef)

</Note>

#### القيمة المُرجعة {/*returns*/}

يُرجع `useImperativeHandle` القيمة `undefined`.

---

## الاستخدام {/*usage*/}

### كشف مقبض ref مخصص للـ component الأب {/*exposing-a-custom-ref-handle-to-the-parent-component*/}

لكشف عقدة DOM (DOM node) للعنصر (element) الأب (parent)، مرّر الـ prop `ref` إلى العقدة.

```js {2}
function MyInput({ ref }) {
  return <input ref={ref} />;
};
```

مع الشيفرة أعلاه، [سيستلم الـ ref الخاص بـ `MyInput` عقدة DOM الخاصة بـ `<input>`.](/learn/manipulating-the-dom-with-refs) لكن يمكنك كشف قيمة مخصصة بدلًا منها. لتخصيص المقبض المكشوف، استدعِ `useImperativeHandle` في المستوى الأعلى من الـ component:

```js {4-8}
import { useImperativeHandle } from 'react';

function MyInput({ ref }) {
  useImperativeHandle(ref, () => {
    return {
      // ... your methods ...
    };
  }, []);

  return <input />;
};
```

لاحظ أن الـ `ref` في الشيفرة أعلاه لم يعد يُمرَّر إلى `<input>`.

على سبيل المثال، لنفترض أنك لا تريد كشف عقدة DOM الخاصة بـ `<input>` بالكامل، بل تريد كشف دالتين منها فقط: `focus` و`scrollIntoView`. للقيام بذلك، احتفظ بعقدة DOM الحقيقية في ref منفصل. ثم استخدم `useImperativeHandle` لكشف مقبض يحتوي فقط على الدوال التي تريد أن يستدعيها الـ component الأب:

```js {7-14}
import { useRef, useImperativeHandle } from 'react';

function MyInput({ ref }) {
  const inputRef = useRef(null);

  useImperativeHandle(ref, () => {
    return {
      focus() {
        inputRef.current.focus();
      },
      scrollIntoView() {
        inputRef.current.scrollIntoView();
      },
    };
  }, []);

  return <input ref={inputRef} />;
};
```

الآن، إذا حصل الـ component الأب على ref إلى `MyInput`، فسيتمكن من استدعاء الدالتين `focus` و`scrollIntoView` عليه. لكنه لن يملك وصولًا كاملًا إلى عقدة DOM الأصلية الخاصة بـ `<input>`.

<Sandpack>

```js
import { useRef } from 'react';
import MyInput from './MyInput.js';

export default function Form() {
  const ref = useRef(null);

  function handleClick() {
    ref.current.focus();
    // This won't work because the DOM node isn't exposed:
    // ref.current.style.opacity = 0.5;
  }

  return (
    <form>
      <MyInput placeholder="Enter your name" ref={ref} />
      <button type="button" onClick={handleClick}>
        Edit
      </button>
    </form>
  );
}
```

```js src/MyInput.js
import { useRef, useImperativeHandle } from 'react';

function MyInput({ ref, ...props }) {
  const inputRef = useRef(null);

  useImperativeHandle(ref, () => {
    return {
      focus() {
        inputRef.current.focus();
      },
      scrollIntoView() {
        inputRef.current.scrollIntoView();
      },
    };
  }, []);

  return <input {...props} ref={inputRef} />;
};

export default MyInput;
```

```css
input {
  margin: 5px;
}
```

</Sandpack>

---

### كشف دوالك الأمرية الخاصة {/*exposing-your-own-imperative-methods*/}

لا يلزم أن تطابق الدوال التي تكشفها عبر المقبض الأمري (imperative handle) دوال DOM تمامًا. على سبيل المثال، يكشف هذا الـ component `Post` الدالة `scrollAndFocusAddComment` عبر مقبض أمري. وهذا يتيح للـ component الأب (parent) `Page` تمرير قائمة التعليقات *و*التركيز على حقل الإدخال عند النقر على الزر:

<Sandpack>

```js
import { useRef } from 'react';
import Post from './Post.js';

export default function Page() {
  const postRef = useRef(null);

  function handleClick() {
    postRef.current.scrollAndFocusAddComment();
  }

  return (
    <>
      <button onClick={handleClick}>
        Write a comment
      </button>
      <Post ref={postRef} />
    </>
  );
}
```

```js src/Post.js
import { useRef, useImperativeHandle } from 'react';
import CommentList from './CommentList.js';
import AddComment from './AddComment.js';

function Post({ ref }) {
  const commentsRef = useRef(null);
  const addCommentRef = useRef(null);

  useImperativeHandle(ref, () => {
    return {
      scrollAndFocusAddComment() {
        commentsRef.current.scrollToBottom();
        addCommentRef.current.focus();
      }
    };
  }, []);

  return (
    <>
      <article>
        <p>Welcome to my blog!</p>
      </article>
      <CommentList ref={commentsRef} />
      <AddComment ref={addCommentRef} />
    </>
  );
};

export default Post;
```


```js src/CommentList.js
import { useRef, useImperativeHandle } from 'react';

function CommentList({ ref }) {
  const divRef = useRef(null);

  useImperativeHandle(ref, () => {
    return {
      scrollToBottom() {
        const node = divRef.current;
        node.scrollTop = node.scrollHeight;
      }
    };
  }, []);

  let comments = [];
  for (let i = 0; i < 50; i++) {
    comments.push(<p key={i}>Comment #{i}</p>);
  }

  return (
    <div className="CommentList" ref={divRef}>
      {comments}
    </div>
  );
}

export default CommentList;
```

```js src/AddComment.js
import { useRef, useImperativeHandle } from 'react';

function AddComment({ ref }) {
  return <input placeholder="Add comment..." ref={ref} />;
}

export default AddComment;
```

```css
.CommentList {
  height: 100px;
  overflow: scroll;
  border: 1px solid black;
  margin-top: 20px;
  margin-bottom: 20px;
}
```

</Sandpack>

<Pitfall>

**لا تفرط في استخدام الـ refs.** استخدم الـ refs فقط للسلوكيات *الأمرية* التي لا يمكنك التعبير عنها كـ props: مثل التمرير إلى عقدة (node)، أو التركيز على عقدة، أو تشغيل حركة، أو تحديد نص، وهكذا.

**إذا كان بإمكانك التعبير عن شيء ما كـ prop، فلا ينبغي أن تستخدم ref.** فمثلًا، بدلًا من كشف مقبض أمري مثل `{ open, close }` من الـ component `Modal`، من الأفضل أن تأخذ `isOpen` كـ prop هكذا: `<Modal isOpen={isOpen} />`. يمكن أن تساعدك [الـ Effects](/learn/synchronizing-with-effects) على كشف السلوكيات الأمرية عبر الـ props.

</Pitfall>
