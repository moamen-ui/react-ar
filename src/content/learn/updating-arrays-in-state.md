---
title: تحديث المصفوفات في الحالة
---

<Intro>

المصفوفات (array) قابلة للتعديل في JavaScript، لكن عليك أن تعاملها على أنها immutable عندما تخزّنها في الحالة (state). وكما هو الحال مع الكائنات (object)، عندما تريد تحديث مصفوفة مخزّنة في الحالة، عليك إنشاء مصفوفة جديدة (أو نسخ مصفوفة موجودة)، ثم ضبط الحالة لتستخدم المصفوفة الجديدة.

</Intro>

<YouWillLearn>

- كيف تضيف عناصر إلى مصفوفة في حالة React أو تزيلها أو تغيّرها
- كيف تحدّث كائنًا داخل مصفوفة
- كيف تقلّل تكرار نسخ المصفوفات باستخدام Immer

</YouWillLearn>

## تحديث المصفوفات دون تعديل القيمة نفسها {/*updating-arrays-without-mutation*/}

المصفوفات (array) في JavaScript ليست سوى نوع آخر من الكائنات (object). و[كما هو الحال مع الكائنات](/learn/updating-objects-in-state)، **عليك أن تعامل المصفوفات في حالة (state) React على أنها للقراءة فقط.** ويعني ذلك ألا تعيد إسناد العناصر داخل المصفوفة مثل `arr[0] = 'bird'`، وألا تستخدم أيضًا دوال (function) تعدّل المصفوفة نفسها (mutate) مثل `push()` و`pop()`.

بدلًا من ذلك، في كل مرة تريد فيها تحديث مصفوفة، ستمرّر مصفوفة *جديدة* إلى دالة الضبط (set function). ولفعل ذلك، يمكنك إنشاء مصفوفة جديدة من المصفوفة الأصلية في حالتك باستدعاء دوال لا تعدّل القيمة نفسها مثل `filter()` و`map()`. ثم يمكنك ضبط حالتك على المصفوفة الجديدة الناتجة.

هذا جدول مرجعي لعمليات المصفوفات الشائعة. عند التعامل مع المصفوفات داخل حالة React، ستحتاج إلى تجنّب الدوال في عمود «تجنّب»، وتفضيل الدوال في عمود «فضّل»:

|           | تجنّب (تعدّل المصفوفة نفسها)        | فضّل (تُرجع مصفوفة جديدة)                                           |
| --------- | ----------------------------------- | ------------------------------------------------------------------- |
| الإضافة   | `push`, `unshift`                   | `concat`، وصياغة النشر `[...arr]` ([مثال](#adding-to-an-array))     |
| الإزالة   | `pop`, `shift`, `splice`            | `filter`, `slice` ([مثال](#removing-from-an-array))                 |
| الاستبدال | `splice`، والإسناد `arr[i] = ...`   | `map` ([مثال](#replacing-items-in-an-array))                        |
| الترتيب   | `reverse`, `sort`                   | انسخ المصفوفة أولًا ([مثال](#making-other-changes-to-an-array))     |

أو يمكنك [استخدام Immer](#write-concise-update-logic-with-immer) الذي يتيح لك استخدام الدوال من العمودين معًا.

<Pitfall>

للأسف، الدالتان [`slice`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/slice) و[`splice`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/splice) متشابهتان في الاسم لكنهما مختلفتان جدًا:

* `slice` تتيح لك نسخ مصفوفة أو جزء منها.
* `splice` **تعدّل** المصفوفة نفسها (لإدراج عناصر أو حذفها).

في React، ستستخدم `slice` (بلا `p`!) أكثر بكثير، لأنك لا تريد تعديل الكائنات أو المصفوفات نفسها في الحالة. يشرح [تحديث الكائنات](/learn/updating-objects-in-state) ما هو تعديل القيمة نفسها (mutation) ولماذا لا يُنصح به في الحالة.

</Pitfall>

### الإضافة إلى مصفوفة {/*adding-to-an-array*/}

ستعدّل `push()` المصفوفة (array) نفسها (mutate)، وهو ما لا تريده:

<Sandpack>

```js
import { useState } from 'react';

let nextId = 0;

export default function List() {
  const [name, setName] = useState('');
  const [artists, setArtists] = useState([]);

  return (
    <>
      <h1>Inspiring sculptors:</h1>
      <input
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <button onClick={() => {
        artists.push({
          id: nextId++,
          name: name,
        });
      }}>Add</button>
      <ul>
        {artists.map(artist => (
          <li key={artist.id}>{artist.name}</li>
        ))}
      </ul>
    </>
  );
}
```

```css
button { margin-left: 5px; }
```

</Sandpack>

بدلًا من ذلك، أنشئ مصفوفة *جديدة* تحتوي على العناصر الموجودة *و*عنصرًا جديدًا في نهايتها. هناك طرق عدة لفعل ذلك، لكن أسهلها استخدام صياغة [نشر المصفوفة](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax#spread_in_array_literals) `...`:

```js
setArtists( // Replace the state
  [ // with a new array
    ...artists, // that contains all the old items
    { id: nextId++, name: name } // and one new item at the end
  ]
);
```

الآن يعمل كل شيء بشكل صحيح:

<Sandpack>

```js
import { useState } from 'react';

let nextId = 0;

export default function List() {
  const [name, setName] = useState('');
  const [artists, setArtists] = useState([]);

  return (
    <>
      <h1>Inspiring sculptors:</h1>
      <input
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <button onClick={() => {
        setArtists([
          ...artists,
          { id: nextId++, name: name }
        ]);
      }}>Add</button>
      <ul>
        {artists.map(artist => (
          <li key={artist.id}>{artist.name}</li>
        ))}
      </ul>
    </>
  );
}
```

```css
button { margin-left: 5px; }
```

</Sandpack>

تتيح لك صياغة نشر المصفوفة أيضًا إضافة عنصر في البداية بوضعه *قبل* `...artists` الأصلية:

```js
setArtists([
  { id: nextId++, name: name },
  ...artists // Put old items at the end
]);
```

بهذه الطريقة، يمكن للنشر أن يؤدي عمل `push()` بالإضافة إلى نهاية المصفوفة، وعمل `unshift()` بالإضافة إلى بدايتها. جرّب ذلك في الـ sandbox أعلاه!

### الإزالة من مصفوفة {/*removing-from-an-array*/}

أسهل طريقة لإزالة عنصر من مصفوفة (array) هي *تصفيته*. أي أنك ستنتج مصفوفة جديدة لا تحتوي على ذلك العنصر. ولفعل ذلك، استخدم الدالة `filter`، على سبيل المثال:

<Sandpack>

```js
import { useState } from 'react';

let initialArtists = [
  { id: 0, name: 'Marta Colvin Andrade' },
  { id: 1, name: 'Lamidi Olonade Fakeye'},
  { id: 2, name: 'Louise Nevelson'},
];

export default function List() {
  const [artists, setArtists] = useState(
    initialArtists
  );

  return (
    <>
      <h1>Inspiring sculptors:</h1>
      <ul>
        {artists.map(artist => (
          <li key={artist.id}>
            {artist.name}{' '}
            <button onClick={() => {
              setArtists(
                artists.filter(a =>
                  a.id !== artist.id
                )
              );
            }}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
```

</Sandpack>

اضغط على زر "Delete" عدة مرات، وانظر إلى معالج النقر الخاص به.

```js
setArtists(
  artists.filter(a => a.id !== artist.id)
);
```

هنا، تعني `artists.filter(a => a.id !== artist.id)` «أنشئ مصفوفة تتكوّن من عناصر `artists` التي تختلف معرّفاتها عن `artist.id`». بعبارة أخرى، سيستبعد زر "Delete" الخاص بكل فنان _ذلك_ الفنان من المصفوفة، ثم يطلب عمل re-render بالمصفوفة الناتجة. لاحظ أن `filter` لا تعدّل المصفوفة الأصلية.

### تحويل مصفوفة {/*transforming-an-array*/}

إذا أردت تغيير بعض عناصر المصفوفة (array) أو جميعها، يمكنك استخدام `map()` لإنشاء مصفوفة **جديدة**. والدالة (function) التي تمرّرها إلى `map` يمكنها أن تقرر ما تفعله بكل عنصر، بناءً على بياناته أو فهرسه (أو كليهما).

في هذا المثال، تحتفظ مصفوفة بإحداثيات دائرتين ومربع. وعند الضغط على الزر، تنتقل الدائرتان فقط إلى الأسفل بمقدار 50 بكسل. ويتم ذلك بإنتاج مصفوفة بيانات جديدة باستخدام `map()`:

<Sandpack>

```js
import { useState } from 'react';

let initialShapes = [
  { id: 0, type: 'circle', x: 50, y: 100 },
  { id: 1, type: 'square', x: 150, y: 100 },
  { id: 2, type: 'circle', x: 250, y: 100 },
];

export default function ShapeEditor() {
  const [shapes, setShapes] = useState(
    initialShapes
  );

  function handleClick() {
    const nextShapes = shapes.map(shape => {
      if (shape.type === 'square') {
        // No change
        return shape;
      } else {
        // Return a new circle 50px below
        return {
          ...shape,
          y: shape.y + 50,
        };
      }
    });
    // Re-render with the new array
    setShapes(nextShapes);
  }

  return (
    <>
      <button onClick={handleClick}>
        Move circles down!
      </button>
      {shapes.map(shape => (
        <div
          key={shape.id}
          style={{
          background: 'purple',
          position: 'absolute',
          left: shape.x,
          top: shape.y,
          borderRadius:
            shape.type === 'circle'
              ? '50%' : '',
          width: 20,
          height: 20,
        }} />
      ))}
    </>
  );
}
```

```css
body { height: 300px; }
```

</Sandpack>

### استبدال عناصر في مصفوفة {/*replacing-items-in-an-array*/}

من الشائع جدًا أن ترغب في استبدال عنصر واحد أو أكثر في مصفوفة (array). عمليات الإسناد مثل `arr[0] = 'bird'` تعدّل المصفوفة الأصلية نفسها (mutate)، لذا ستستخدم `map` لهذا الغرض أيضًا.

لاستبدال عنصر، أنشئ مصفوفة جديدة باستخدام `map`. داخل استدعاء `map`، ستتلقى فهرس العنصر وسيطًا (argument) ثانيًا. استخدمه لتقرر هل تُرجع العنصر الأصلي (الوسيط الأول) أم شيئًا آخر:

<Sandpack>

```js
import { useState } from 'react';

let initialCounters = [
  0, 0, 0
];

export default function CounterList() {
  const [counters, setCounters] = useState(
    initialCounters
  );

  function handleIncrementClick(index) {
    const nextCounters = counters.map((c, i) => {
      if (i === index) {
        // Increment the clicked counter
        return c + 1;
      } else {
        // The rest haven't changed
        return c;
      }
    });
    setCounters(nextCounters);
  }

  return (
    <ul>
      {counters.map((counter, i) => (
        <li key={i}>
          {counter}
          <button onClick={() => {
            handleIncrementClick(i);
          }}>+1</button>
        </li>
      ))}
    </ul>
  );
}
```

```css
button { margin: 5px; }
```

</Sandpack>

### الإدراج في مصفوفة {/*inserting-into-an-array*/}

قد ترغب أحيانًا في إدراج عنصر في موضع معيّن لا هو البداية ولا النهاية. ولفعل ذلك، يمكنك استخدام صياغة نشر المصفوفة `...` مع الدالة `slice()`. تتيح لك `slice()` قصّ «شريحة» من المصفوفة (array). ولإدراج عنصر، ستنشئ مصفوفة تنشر الشريحة التي _قبل_ نقطة الإدراج، ثم العنصر الجديد، ثم بقية المصفوفة الأصلية.

في هذا المثال، يُدرج زر Insert دائمًا عند الفهرس `1`:

<Sandpack>

```js
import { useState } from 'react';

let nextId = 3;
const initialArtists = [
  { id: 0, name: 'Marta Colvin Andrade' },
  { id: 1, name: 'Lamidi Olonade Fakeye'},
  { id: 2, name: 'Louise Nevelson'},
];

export default function List() {
  const [name, setName] = useState('');
  const [artists, setArtists] = useState(
    initialArtists
  );

  function handleClick() {
    const insertAt = 1; // Could be any index
    const nextArtists = [
      // Items before the insertion point:
      ...artists.slice(0, insertAt),
      // New item:
      { id: nextId++, name: name },
      // Items after the insertion point:
      ...artists.slice(insertAt)
    ];
    setArtists(nextArtists);
    setName('');
  }

  return (
    <>
      <h1>Inspiring sculptors:</h1>
      <input
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <button onClick={handleClick}>
        Insert
      </button>
      <ul>
        {artists.map(artist => (
          <li key={artist.id}>{artist.name}</li>
        ))}
      </ul>
    </>
  );
}
```

```css
button { margin-left: 5px; }
```

</Sandpack>

### إجراء تغييرات أخرى على مصفوفة {/*making-other-changes-to-an-array*/}

هناك أمور لا يمكنك فعلها باستخدام صياغة النشر والدوال التي لا تعدّل القيمة نفسها (mutate) مثل `map()` و`filter()` وحدها. فقد تريد مثلًا عكس مصفوفة (array) أو ترتيبها. الدالتان `reverse()` و`sort()` في JavaScript تعدّلان المصفوفة الأصلية نفسها، لذا لا يمكنك استخدامهما مباشرةً.

**لكن يمكنك نسخ المصفوفة أولًا، ثم إجراء التغييرات عليها.**

على سبيل المثال:

<Sandpack>

```js
import { useState } from 'react';

const initialList = [
  { id: 0, title: 'Big Bellies' },
  { id: 1, title: 'Lunar Landscape' },
  { id: 2, title: 'Terracotta Army' },
];

export default function List() {
  const [list, setList] = useState(initialList);

  function handleClick() {
    const nextList = [...list];
    nextList.reverse();
    setList(nextList);
  }

  return (
    <>
      <button onClick={handleClick}>
        Reverse
      </button>
      <ul>
        {list.map(artwork => (
          <li key={artwork.id}>{artwork.title}</li>
        ))}
      </ul>
    </>
  );
}
```

</Sandpack>

هنا تستخدم صياغة النشر `[...list]` لإنشاء نسخة من المصفوفة الأصلية أولًا. وبعد أن صارت لديك نسخة، يمكنك استخدام دوال تعدّل القيمة نفسها مثل `nextList.reverse()` أو `nextList.sort()`، أو حتى إسناد عناصر فردية بـ `nextList[0] = "something"`.

لكن **حتى لو نسخت مصفوفة، فلا يمكنك تعديل القيمة نفسها للعناصر الموجودة _داخلها_.** والسبب أن النسخ سطحي (shallow)، أي أن المصفوفة الجديدة ستحتوي على العناصر نفسها الموجودة في الأصلية. لذا إذا عدّلت كائنًا (object) داخل المصفوفة المنسوخة، فإنك تعدّل الحالة (state) الموجودة نفسها. على سبيل المثال، شيفرة كهذه تمثّل مشكلة.

```js
const nextList = [...list];
nextList[0].seen = true; // Problem: mutates list[0]
setList(nextList);
```

مع أن `nextList` و`list` مصفوفتان مختلفتان، فإن **`nextList[0]` و`list[0]` يشيران إلى الكائن نفسه.** لذا عند تغيير `nextList[0].seen`، فإنك تغيّر `list[0].seen` أيضًا. وهذا تعديل القيمة نفسها (mutation) للحالة، ويجب أن تتجنبه! يمكنك حل هذه المشكلة بطريقة مشابهة لـ[تحديث الكائنات المتداخلة في JavaScript](/learn/updating-objects-in-state#updating-a-nested-object)، أي بنسخ العناصر الفردية التي تريد تغييرها بدلًا من تعديل القيمة نفسها. وإليك الطريقة.

## تحديث الكائنات داخل المصفوفات {/*updating-objects-inside-arrays*/}

الكائنات (object) ليست موجودة _فعلًا_ «داخل» المصفوفات (array). قد تبدو «داخلها» في الشيفرة، لكن كل كائن في المصفوفة قيمة منفصلة، و«تشير» إليها المصفوفة. ولهذا عليك أن تنتبه عند تغيير حقول متداخلة مثل `list[0]`. فقد تشير قائمة الأعمال الفنية لشخص آخر إلى العنصر (element) نفسه في المصفوفة!

**عند تحديث حالة (state) متداخلة، عليك إنشاء نسخ بدءًا من النقطة التي تريد تحديثها وصولًا إلى المستوى الأعلى.** لنرَ كيف يعمل ذلك.

في هذا المثال، تبدأ قائمتان منفصلتان للأعمال الفنية بالحالة الابتدائية نفسها. يُفترض أن تكونا معزولتين، لكن بسبب تعديل القيمة نفسها (mutation)، تتشارك الحالة بينهما عن غير قصد، فيؤثر تحديد خانة في إحدى القائمتين في القائمة الأخرى:

<Sandpack>

```js
import { useState } from 'react';

let nextId = 3;
const initialList = [
  { id: 0, title: 'Big Bellies', seen: false },
  { id: 1, title: 'Lunar Landscape', seen: false },
  { id: 2, title: 'Terracotta Army', seen: true },
];

export default function BucketList() {
  const [myList, setMyList] = useState(initialList);
  const [yourList, setYourList] = useState(
    initialList
  );

  function handleToggleMyList(artworkId, nextSeen) {
    const myNextList = [...myList];
    const artwork = myNextList.find(
      a => a.id === artworkId
    );
    artwork.seen = nextSeen;
    setMyList(myNextList);
  }

  function handleToggleYourList(artworkId, nextSeen) {
    const yourNextList = [...yourList];
    const artwork = yourNextList.find(
      a => a.id === artworkId
    );
    artwork.seen = nextSeen;
    setYourList(yourNextList);
  }

  return (
    <>
      <h1>Art Bucket List</h1>
      <h2>My list of art to see:</h2>
      <ItemList
        artworks={myList}
        onToggle={handleToggleMyList} />
      <h2>Your list of art to see:</h2>
      <ItemList
        artworks={yourList}
        onToggle={handleToggleYourList} />
    </>
  );
}

function ItemList({ artworks, onToggle }) {
  return (
    <ul>
      {artworks.map(artwork => (
        <li key={artwork.id}>
          <label>
            <input
              type="checkbox"
              checked={artwork.seen}
              onChange={e => {
                onToggle(
                  artwork.id,
                  e.target.checked
                );
              }}
            />
            {artwork.title}
          </label>
        </li>
      ))}
    </ul>
  );
}
```

</Sandpack>

تكمن المشكلة في شيفرة كهذه:

```js
const myNextList = [...myList];
const artwork = myNextList.find(a => a.id === artworkId);
artwork.seen = nextSeen; // Problem: mutates an existing item
setMyList(myNextList);
```

مع أن المصفوفة `myNextList` نفسها جديدة، فإن *العناصر نفسها* هي ذاتها الموجودة في المصفوفة الأصلية `myList`. لذا فإن تغيير `artwork.seen` يغيّر عنصر العمل الفني *الأصلي*. وهذا العنصر موجود أيضًا في `yourList`، وهو ما يسبب الخطأ. قد يكون التفكير في أخطاء كهذه صعبًا، لكنها تختفي لحسن الحظ إذا تجنبت تعديل الحالة نفسها.

**يمكنك استخدام `map` لاستبدال عنصر قديم بنسخته المحدّثة دون تعديل القيمة نفسها.**

```js
setMyList(myList.map(artwork => {
  if (artwork.id === artworkId) {
    // Create a *new* object with changes
    return { ...artwork, seen: nextSeen };
  } else {
    // No changes
    return artwork;
  }
}));
```

هنا، `...` هي صياغة نشر الكائن المستخدمة [لإنشاء نسخة من كائن.](/learn/updating-objects-in-state#copying-objects-with-the-spread-syntax)

بهذا الأسلوب، لا تُعدَّل القيمة نفسها لأي عنصر موجود في الحالة، ويُحل الخطأ:

<Sandpack>

```js
import { useState } from 'react';

let nextId = 3;
const initialList = [
  { id: 0, title: 'Big Bellies', seen: false },
  { id: 1, title: 'Lunar Landscape', seen: false },
  { id: 2, title: 'Terracotta Army', seen: true },
];

export default function BucketList() {
  const [myList, setMyList] = useState(initialList);
  const [yourList, setYourList] = useState(
    initialList
  );

  function handleToggleMyList(artworkId, nextSeen) {
    setMyList(myList.map(artwork => {
      if (artwork.id === artworkId) {
        // Create a *new* object with changes
        return { ...artwork, seen: nextSeen };
      } else {
        // No changes
        return artwork;
      }
    }));
  }

  function handleToggleYourList(artworkId, nextSeen) {
    setYourList(yourList.map(artwork => {
      if (artwork.id === artworkId) {
        // Create a *new* object with changes
        return { ...artwork, seen: nextSeen };
      } else {
        // No changes
        return artwork;
      }
    }));
  }

  return (
    <>
      <h1>Art Bucket List</h1>
      <h2>My list of art to see:</h2>
      <ItemList
        artworks={myList}
        onToggle={handleToggleMyList} />
      <h2>Your list of art to see:</h2>
      <ItemList
        artworks={yourList}
        onToggle={handleToggleYourList} />
    </>
  );
}

function ItemList({ artworks, onToggle }) {
  return (
    <ul>
      {artworks.map(artwork => (
        <li key={artwork.id}>
          <label>
            <input
              type="checkbox"
              checked={artwork.seen}
              onChange={e => {
                onToggle(
                  artwork.id,
                  e.target.checked
                );
              }}
            />
            {artwork.title}
          </label>
        </li>
      ))}
    </ul>
  );
}
```

</Sandpack>

عمومًا، **لا ينبغي أن تعدّل القيمة نفسها إلا في الكائنات التي أنشأتها للتو.** فإذا كنت تُدرج عملًا فنيًا *جديدًا*، يمكنك تعديله، أما إذا كنت تتعامل مع شيء موجود في الحالة أصلًا، فعليك إنشاء نسخة.

### اكتب منطق تحديث موجزًا باستخدام Immer {/*write-concise-update-logic-with-immer*/}

قد يصبح تحديث المصفوفات (array) المتداخلة دون تعديل القيمة نفسها (mutation) متكررًا بعض الشيء. [كما هو الحال مع الكائنات (object)](/learn/updating-objects-in-state#write-concise-update-logic-with-immer):

- عمومًا، لا ينبغي أن تحتاج إلى تحديث الحالة (state) على أكثر من مستويين من العمق. وإذا كانت كائنات حالتك عميقة جدًا، فقد ترغب في [إعادة هيكلتها بطريقة مختلفة](/learn/choosing-the-state-structure#avoid-deeply-nested-state) لتصبح مسطّحة.
- وإذا لم ترغب في تغيير بنية حالتك، فقد تفضّل استخدام [Immer](https://github.com/immerjs/use-immer)، الذي يتيح لك الكتابة بصياغة مريحة تعدّل القيمة نفسها، ويتولى إنتاج النسخ نيابةً عنك.

هذا مثال قائمة الأعمال الفنية (Art Bucket List) مكتوبًا من جديد باستخدام Immer:

<Sandpack>

```js
import { useState } from 'react';
import { useImmer } from 'use-immer';

let nextId = 3;
const initialList = [
  { id: 0, title: 'Big Bellies', seen: false },
  { id: 1, title: 'Lunar Landscape', seen: false },
  { id: 2, title: 'Terracotta Army', seen: true },
];

export default function BucketList() {
  const [myList, updateMyList] = useImmer(
    initialList
  );
  const [yourList, updateYourList] = useImmer(
    initialList
  );

  function handleToggleMyList(id, nextSeen) {
    updateMyList(draft => {
      const artwork = draft.find(a =>
        a.id === id
      );
      artwork.seen = nextSeen;
    });
  }

  function handleToggleYourList(artworkId, nextSeen) {
    updateYourList(draft => {
      const artwork = draft.find(a =>
        a.id === artworkId
      );
      artwork.seen = nextSeen;
    });
  }

  return (
    <>
      <h1>Art Bucket List</h1>
      <h2>My list of art to see:</h2>
      <ItemList
        artworks={myList}
        onToggle={handleToggleMyList} />
      <h2>Your list of art to see:</h2>
      <ItemList
        artworks={yourList}
        onToggle={handleToggleYourList} />
    </>
  );
}

function ItemList({ artworks, onToggle }) {
  return (
    <ul>
      {artworks.map(artwork => (
        <li key={artwork.id}>
          <label>
            <input
              type="checkbox"
              checked={artwork.seen}
              onChange={e => {
                onToggle(
                  artwork.id,
                  e.target.checked
                );
              }}
            />
            {artwork.title}
          </label>
        </li>
      ))}
    </ul>
  );
}
```

```json package.json
{
  "dependencies": {
    "immer": "1.7.3",
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "use-immer": "0.5.1"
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

لاحظ كيف أن تعديل القيمة نفسها مثل `artwork.seen = nextSeen` **أصبح مقبولًا مع Immer:**

```js
updateMyTodos(draft => {
  const artwork = draft.find(a => a.id === artworkId);
  artwork.seen = nextSeen;
});
```

والسبب أنك لا تعدّل الحالة _الأصلية_، بل تعدّل كائنًا خاصًا يسمى `draft` يوفره Immer. وبالمثل، يمكنك تطبيق دوال تعدّل القيمة نفسها مثل `push()` و`pop()` على محتوى `draft`.

في الخلفية، يبني Immer الحالة التالية دائمًا من الصفر وفق التغييرات التي أجريتها على `draft`. وهذا يُبقي معالجات الأحداث (event handler) لديك موجزة جدًا دون تعديل الحالة نفسها أبدًا.

<Recap>

- يمكنك وضع المصفوفات في الحالة، لكن لا يمكنك تغييرها.
- بدلًا من تعديل المصفوفة نفسها، أنشئ نسخة *جديدة* منها، وحدّث الحالة لتستخدمها.
- يمكنك استخدام صياغة نشر المصفوفة `[...arr, newItem]` لإنشاء مصفوفات بعناصر جديدة.
- يمكنك استخدام `filter()` و`map()` لإنشاء مصفوفات جديدة بعناصر مصفّاة أو محوّلة.
- يمكنك استخدام Immer لإبقاء شيفرتك موجزة.

</Recap>



<Challenges>

#### حدّث عنصرًا في سلة التسوق {/*update-an-item-in-the-shopping-cart*/}

أكمل منطق `handleIncreaseClick` بحيث يزيد الضغط على "+" الرقم المقابل:

<Sandpack>

```js
import { useState } from 'react';

const initialProducts = [{
  id: 0,
  name: 'Baklava',
  count: 1,
}, {
  id: 1,
  name: 'Cheese',
  count: 5,
}, {
  id: 2,
  name: 'Spaghetti',
  count: 2,
}];

export default function ShoppingCart() {
  const [
    products,
    setProducts
  ] = useState(initialProducts)

  function handleIncreaseClick(productId) {

  }

  return (
    <ul>
      {products.map(product => (
        <li key={product.id}>
          {product.name}
          {' '}
          (<b>{product.count}</b>)
          <button onClick={() => {
            handleIncreaseClick(product.id);
          }}>
            +
          </button>
        </li>
      ))}
    </ul>
  );
}
```

```css
button { margin: 5px; }
```

</Sandpack>

<Solution>

يمكنك استخدام الدالة `map` لإنشاء مصفوفة (array) جديدة، ثم استخدام صياغة نشر الكائن `...` لإنشاء نسخة من الكائن (object) المتغيّر للمصفوفة الجديدة:

<Sandpack>

```js
import { useState } from 'react';

const initialProducts = [{
  id: 0,
  name: 'Baklava',
  count: 1,
}, {
  id: 1,
  name: 'Cheese',
  count: 5,
}, {
  id: 2,
  name: 'Spaghetti',
  count: 2,
}];

export default function ShoppingCart() {
  const [
    products,
    setProducts
  ] = useState(initialProducts)

  function handleIncreaseClick(productId) {
    setProducts(products.map(product => {
      if (product.id === productId) {
        return {
          ...product,
          count: product.count + 1
        };
      } else {
        return product;
      }
    }))
  }

  return (
    <ul>
      {products.map(product => (
        <li key={product.id}>
          {product.name}
          {' '}
          (<b>{product.count}</b>)
          <button onClick={() => {
            handleIncreaseClick(product.id);
          }}>
            +
          </button>
        </li>
      ))}
    </ul>
  );
}
```

```css
button { margin: 5px; }
```

</Sandpack>

</Solution>

#### أزل عنصرًا من سلة التسوق {/*remove-an-item-from-the-shopping-cart*/}

في سلة التسوق هذه زر "+" يعمل، لكن الزر "–" لا يفعل شيئًا. عليك إضافة معالج حدث (event handler) له بحيث يؤدي الضغط عليه إلى إنقاص `count` للمنتج المقابل. وإذا ضغطت "–" عندما يكون العدد 1، فيجب أن يُزال المنتج من السلة تلقائيًا. تأكد من ألا يظهر 0 أبدًا.

<Sandpack>

```js
import { useState } from 'react';

const initialProducts = [{
  id: 0,
  name: 'Baklava',
  count: 1,
}, {
  id: 1,
  name: 'Cheese',
  count: 5,
}, {
  id: 2,
  name: 'Spaghetti',
  count: 2,
}];

export default function ShoppingCart() {
  const [
    products,
    setProducts
  ] = useState(initialProducts)

  function handleIncreaseClick(productId) {
    setProducts(products.map(product => {
      if (product.id === productId) {
        return {
          ...product,
          count: product.count + 1
        };
      } else {
        return product;
      }
    }))
  }

  return (
    <ul>
      {products.map(product => (
        <li key={product.id}>
          {product.name}
          {' '}
          (<b>{product.count}</b>)
          <button onClick={() => {
            handleIncreaseClick(product.id);
          }}>
            +
          </button>
          <button>
            –
          </button>
        </li>
      ))}
    </ul>
  );
}
```

```css
button { margin: 5px; }
```

</Sandpack>

<Solution>

يمكنك أولًا استخدام `map` لإنتاج مصفوفة (array) جديدة، ثم `filter` لإزالة المنتجات التي تكون `count` فيها `0`:

<Sandpack>

```js
import { useState } from 'react';

const initialProducts = [{
  id: 0,
  name: 'Baklava',
  count: 1,
}, {
  id: 1,
  name: 'Cheese',
  count: 5,
}, {
  id: 2,
  name: 'Spaghetti',
  count: 2,
}];

export default function ShoppingCart() {
  const [
    products,
    setProducts
  ] = useState(initialProducts)

  function handleIncreaseClick(productId) {
    setProducts(products.map(product => {
      if (product.id === productId) {
        return {
          ...product,
          count: product.count + 1
        };
      } else {
        return product;
      }
    }))
  }

  function handleDecreaseClick(productId) {
    let nextProducts = products.map(product => {
      if (product.id === productId) {
        return {
          ...product,
          count: product.count - 1
        };
      } else {
        return product;
      }
    });
    nextProducts = nextProducts.filter(p =>
      p.count > 0
    );
    setProducts(nextProducts)
  }

  return (
    <ul>
      {products.map(product => (
        <li key={product.id}>
          {product.name}
          {' '}
          (<b>{product.count}</b>)
          <button onClick={() => {
            handleIncreaseClick(product.id);
          }}>
            +
          </button>
          <button onClick={() => {
            handleDecreaseClick(product.id);
          }}>
            –
          </button>
        </li>
      ))}
    </ul>
  );
}
```

```css
button { margin: 5px; }
```

</Sandpack>

</Solution>

#### أصلح تعديلات القيمة نفسها باستخدام دوال لا تعدّل القيمة نفسها {/*fix-the-mutations-using-non-mutative-methods*/}

في هذا المثال، تستخدم جميع معالجات الأحداث (event handler) في `App.js` تعديل القيمة نفسها (mutation). ونتيجة لذلك، لا يعمل تعديل المهام وحذفها. أعد كتابة `handleAddTodo` و`handleChangeTodo` و`handleDeleteTodo` لاستخدام دوال لا تعدّل القيمة نفسها:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import AddTodo from './AddTodo.js';
import TaskList from './TaskList.js';

let nextId = 3;
const initialTodos = [
  { id: 0, title: 'Buy milk', done: true },
  { id: 1, title: 'Eat tacos', done: false },
  { id: 2, title: 'Brew tea', done: false },
];

export default function TaskApp() {
  const [todos, setTodos] = useState(
    initialTodos
  );

  function handleAddTodo(title) {
    todos.push({
      id: nextId++,
      title: title,
      done: false
    });
  }

  function handleChangeTodo(nextTodo) {
    const todo = todos.find(t =>
      t.id === nextTodo.id
    );
    todo.title = nextTodo.title;
    todo.done = nextTodo.done;
  }

  function handleDeleteTodo(todoId) {
    const index = todos.findIndex(t =>
      t.id === todoId
    );
    todos.splice(index, 1);
  }

  return (
    <>
      <AddTodo
        onAddTodo={handleAddTodo}
      />
      <TaskList
        todos={todos}
        onChangeTodo={handleChangeTodo}
        onDeleteTodo={handleDeleteTodo}
      />
    </>
  );
}
```

```js src/AddTodo.js
import { useState } from 'react';

export default function AddTodo({ onAddTodo }) {
  const [title, setTitle] = useState('');
  return (
    <>
      <input
        placeholder="Add todo"
        value={title}
        onChange={e => setTitle(e.target.value)}
      />
      <button onClick={() => {
        setTitle('');
        onAddTodo(title);
      }}>Add</button>
    </>
  )
}
```

```js src/TaskList.js
import { useState } from 'react';

export default function TaskList({
  todos,
  onChangeTodo,
  onDeleteTodo
}) {
  return (
    <ul>
      {todos.map(todo => (
        <li key={todo.id}>
          <Task
            todo={todo}
            onChange={onChangeTodo}
            onDelete={onDeleteTodo}
          />
        </li>
      ))}
    </ul>
  );
}

function Task({ todo, onChange, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  let todoContent;
  if (isEditing) {
    todoContent = (
      <>
        <input
          value={todo.title}
          onChange={e => {
            onChange({
              ...todo,
              title: e.target.value
            });
          }} />
        <button onClick={() => setIsEditing(false)}>
          Save
        </button>
      </>
    );
  } else {
    todoContent = (
      <>
        {todo.title}
        <button onClick={() => setIsEditing(true)}>
          Edit
        </button>
      </>
    );
  }
  return (
    <label>
      <input
        type="checkbox"
        checked={todo.done}
        onChange={e => {
          onChange({
            ...todo,
            done: e.target.checked
          });
        }}
      />
      {todoContent}
      <button onClick={() => onDelete(todo.id)}>
        Delete
      </button>
    </label>
  );
}
```

```css
button { margin: 5px; }
li { list-style-type: none; }
ul, li { margin: 0; padding: 0; }
```

</Sandpack>

<Solution>

في `handleAddTodo`، يمكنك استخدام صياغة نشر المصفوفة (array). وفي `handleChangeTodo`، يمكنك إنشاء مصفوفة جديدة باستخدام `map`. وفي `handleDeleteTodo`، يمكنك إنشاء مصفوفة جديدة باستخدام `filter`. الآن تعمل القائمة بشكل صحيح:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import AddTodo from './AddTodo.js';
import TaskList from './TaskList.js';

let nextId = 3;
const initialTodos = [
  { id: 0, title: 'Buy milk', done: true },
  { id: 1, title: 'Eat tacos', done: false },
  { id: 2, title: 'Brew tea', done: false },
];

export default function TaskApp() {
  const [todos, setTodos] = useState(
    initialTodos
  );

  function handleAddTodo(title) {
    setTodos([
      ...todos,
      {
        id: nextId++,
        title: title,
        done: false
      }
    ]);
  }

  function handleChangeTodo(nextTodo) {
    setTodos(todos.map(t => {
      if (t.id === nextTodo.id) {
        return nextTodo;
      } else {
        return t;
      }
    }));
  }

  function handleDeleteTodo(todoId) {
    setTodos(
      todos.filter(t => t.id !== todoId)
    );
  }

  return (
    <>
      <AddTodo
        onAddTodo={handleAddTodo}
      />
      <TaskList
        todos={todos}
        onChangeTodo={handleChangeTodo}
        onDeleteTodo={handleDeleteTodo}
      />
    </>
  );
}
```

```js src/AddTodo.js
import { useState } from 'react';

export default function AddTodo({ onAddTodo }) {
  const [title, setTitle] = useState('');
  return (
    <>
      <input
        placeholder="Add todo"
        value={title}
        onChange={e => setTitle(e.target.value)}
      />
      <button onClick={() => {
        setTitle('');
        onAddTodo(title);
      }}>Add</button>
    </>
  )
}
```

```js src/TaskList.js
import { useState } from 'react';

export default function TaskList({
  todos,
  onChangeTodo,
  onDeleteTodo
}) {
  return (
    <ul>
      {todos.map(todo => (
        <li key={todo.id}>
          <Task
            todo={todo}
            onChange={onChangeTodo}
            onDelete={onDeleteTodo}
          />
        </li>
      ))}
    </ul>
  );
}

function Task({ todo, onChange, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  let todoContent;
  if (isEditing) {
    todoContent = (
      <>
        <input
          value={todo.title}
          onChange={e => {
            onChange({
              ...todo,
              title: e.target.value
            });
          }} />
        <button onClick={() => setIsEditing(false)}>
          Save
        </button>
      </>
    );
  } else {
    todoContent = (
      <>
        {todo.title}
        <button onClick={() => setIsEditing(true)}>
          Edit
        </button>
      </>
    );
  }
  return (
    <label>
      <input
        type="checkbox"
        checked={todo.done}
        onChange={e => {
          onChange({
            ...todo,
            done: e.target.checked
          });
        }}
      />
      {todoContent}
      <button onClick={() => onDelete(todo.id)}>
        Delete
      </button>
    </label>
  );
}
```

```css
button { margin: 5px; }
li { list-style-type: none; }
ul, li { margin: 0; padding: 0; }
```

</Sandpack>

</Solution>


#### أصلح تعديلات القيمة نفسها باستخدام Immer {/*fix-the-mutations-using-immer*/}

هذا هو المثال نفسه من التحدي السابق. في هذه المرة، أصلح تعديلات القيمة نفسها باستخدام Immer. وتسهيلًا عليك، استُورد `useImmer` بالفعل، لذا عليك تغيير متغير الحالة (state variable) `todos` ليستخدمه.

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { useImmer } from 'use-immer';
import AddTodo from './AddTodo.js';
import TaskList from './TaskList.js';

let nextId = 3;
const initialTodos = [
  { id: 0, title: 'Buy milk', done: true },
  { id: 1, title: 'Eat tacos', done: false },
  { id: 2, title: 'Brew tea', done: false },
];

export default function TaskApp() {
  const [todos, setTodos] = useState(
    initialTodos
  );

  function handleAddTodo(title) {
    todos.push({
      id: nextId++,
      title: title,
      done: false
    });
  }

  function handleChangeTodo(nextTodo) {
    const todo = todos.find(t =>
      t.id === nextTodo.id
    );
    todo.title = nextTodo.title;
    todo.done = nextTodo.done;
  }

  function handleDeleteTodo(todoId) {
    const index = todos.findIndex(t =>
      t.id === todoId
    );
    todos.splice(index, 1);
  }

  return (
    <>
      <AddTodo
        onAddTodo={handleAddTodo}
      />
      <TaskList
        todos={todos}
        onChangeTodo={handleChangeTodo}
        onDeleteTodo={handleDeleteTodo}
      />
    </>
  );
}
```

```js src/AddTodo.js
import { useState } from 'react';

export default function AddTodo({ onAddTodo }) {
  const [title, setTitle] = useState('');
  return (
    <>
      <input
        placeholder="Add todo"
        value={title}
        onChange={e => setTitle(e.target.value)}
      />
      <button onClick={() => {
        setTitle('');
        onAddTodo(title);
      }}>Add</button>
    </>
  )
}
```

```js src/TaskList.js
import { useState } from 'react';

export default function TaskList({
  todos,
  onChangeTodo,
  onDeleteTodo
}) {
  return (
    <ul>
      {todos.map(todo => (
        <li key={todo.id}>
          <Task
            todo={todo}
            onChange={onChangeTodo}
            onDelete={onDeleteTodo}
          />
        </li>
      ))}
    </ul>
  );
}

function Task({ todo, onChange, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  let todoContent;
  if (isEditing) {
    todoContent = (
      <>
        <input
          value={todo.title}
          onChange={e => {
            onChange({
              ...todo,
              title: e.target.value
            });
          }} />
        <button onClick={() => setIsEditing(false)}>
          Save
        </button>
      </>
    );
  } else {
    todoContent = (
      <>
        {todo.title}
        <button onClick={() => setIsEditing(true)}>
          Edit
        </button>
      </>
    );
  }
  return (
    <label>
      <input
        type="checkbox"
        checked={todo.done}
        onChange={e => {
          onChange({
            ...todo,
            done: e.target.checked
          });
        }}
      />
      {todoContent}
      <button onClick={() => onDelete(todo.id)}>
        Delete
      </button>
    </label>
  );
}
```

```css
button { margin: 5px; }
li { list-style-type: none; }
ul, li { margin: 0; padding: 0; }
```

```json package.json
{
  "dependencies": {
    "immer": "1.7.3",
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "use-immer": "0.5.1"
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

<Solution>

مع Immer، يمكنك كتابة الشيفرة بأسلوب تعديل القيمة نفسها (mutation)، ما دمت لا تعدّل إلا أجزاء `draft` التي يعطيك إياها Immer. هنا تُجرى جميع تعديلات القيمة نفسها على `draft`، لذا تعمل الشيفرة:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { useImmer } from 'use-immer';
import AddTodo from './AddTodo.js';
import TaskList from './TaskList.js';

let nextId = 3;
const initialTodos = [
  { id: 0, title: 'Buy milk', done: true },
  { id: 1, title: 'Eat tacos', done: false },
  { id: 2, title: 'Brew tea', done: false },
];

export default function TaskApp() {
  const [todos, updateTodos] = useImmer(
    initialTodos
  );

  function handleAddTodo(title) {
    updateTodos(draft => {
      draft.push({
        id: nextId++,
        title: title,
        done: false
      });
    });
  }

  function handleChangeTodo(nextTodo) {
    updateTodos(draft => {
      const todo = draft.find(t =>
        t.id === nextTodo.id
      );
      todo.title = nextTodo.title;
      todo.done = nextTodo.done;
    });
  }

  function handleDeleteTodo(todoId) {
    updateTodos(draft => {
      const index = draft.findIndex(t =>
        t.id === todoId
      );
      draft.splice(index, 1);
    });
  }

  return (
    <>
      <AddTodo
        onAddTodo={handleAddTodo}
      />
      <TaskList
        todos={todos}
        onChangeTodo={handleChangeTodo}
        onDeleteTodo={handleDeleteTodo}
      />
    </>
  );
}
```

```js src/AddTodo.js
import { useState } from 'react';

export default function AddTodo({ onAddTodo }) {
  const [title, setTitle] = useState('');
  return (
    <>
      <input
        placeholder="Add todo"
        value={title}
        onChange={e => setTitle(e.target.value)}
      />
      <button onClick={() => {
        setTitle('');
        onAddTodo(title);
      }}>Add</button>
    </>
  )
}
```

```js src/TaskList.js
import { useState } from 'react';

export default function TaskList({
  todos,
  onChangeTodo,
  onDeleteTodo
}) {
  return (
    <ul>
      {todos.map(todo => (
        <li key={todo.id}>
          <Task
            todo={todo}
            onChange={onChangeTodo}
            onDelete={onDeleteTodo}
          />
        </li>
      ))}
    </ul>
  );
}

function Task({ todo, onChange, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  let todoContent;
  if (isEditing) {
    todoContent = (
      <>
        <input
          value={todo.title}
          onChange={e => {
            onChange({
              ...todo,
              title: e.target.value
            });
          }} />
        <button onClick={() => setIsEditing(false)}>
          Save
        </button>
      </>
    );
  } else {
    todoContent = (
      <>
        {todo.title}
        <button onClick={() => setIsEditing(true)}>
          Edit
        </button>
      </>
    );
  }
  return (
    <label>
      <input
        type="checkbox"
        checked={todo.done}
        onChange={e => {
          onChange({
            ...todo,
            done: e.target.checked
          });
        }}
      />
      {todoContent}
      <button onClick={() => onDelete(todo.id)}>
        Delete
      </button>
    </label>
  );
}
```

```css
button { margin: 5px; }
li { list-style-type: none; }
ul, li { margin: 0; padding: 0; }
```

```json package.json
{
  "dependencies": {
    "immer": "1.7.3",
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "use-immer": "0.5.1"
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

يمكنك أيضًا المزج بين الأسلوبين، الذي يعدّل القيمة نفسها والذي لا يعدّلها، مع Immer.

على سبيل المثال، في هذه النسخة تُنفَّذ `handleAddTodo` بتعديل القيمة نفسها لـ `draft` الخاص بـ Immer، بينما تستخدم `handleChangeTodo` و`handleDeleteTodo` الدالتين `map` و`filter` اللتين لا تعدّلان القيمة نفسها:

<Sandpack>

```js src/App.js
import { useState } from 'react';
import { useImmer } from 'use-immer';
import AddTodo from './AddTodo.js';
import TaskList from './TaskList.js';

let nextId = 3;
const initialTodos = [
  { id: 0, title: 'Buy milk', done: true },
  { id: 1, title: 'Eat tacos', done: false },
  { id: 2, title: 'Brew tea', done: false },
];

export default function TaskApp() {
  const [todos, updateTodos] = useImmer(
    initialTodos
  );

  function handleAddTodo(title) {
    updateTodos(draft => {
      draft.push({
        id: nextId++,
        title: title,
        done: false
      });
    });
  }

  function handleChangeTodo(nextTodo) {
    updateTodos(todos.map(todo => {
      if (todo.id === nextTodo.id) {
        return nextTodo;
      } else {
        return todo;
      }
    }));
  }

  function handleDeleteTodo(todoId) {
    updateTodos(
      todos.filter(t => t.id !== todoId)
    );
  }

  return (
    <>
      <AddTodo
        onAddTodo={handleAddTodo}
      />
      <TaskList
        todos={todos}
        onChangeTodo={handleChangeTodo}
        onDeleteTodo={handleDeleteTodo}
      />
    </>
  );
}
```

```js src/AddTodo.js
import { useState } from 'react';

export default function AddTodo({ onAddTodo }) {
  const [title, setTitle] = useState('');
  return (
    <>
      <input
        placeholder="Add todo"
        value={title}
        onChange={e => setTitle(e.target.value)}
      />
      <button onClick={() => {
        setTitle('');
        onAddTodo(title);
      }}>Add</button>
    </>
  )
}
```

```js src/TaskList.js
import { useState } from 'react';

export default function TaskList({
  todos,
  onChangeTodo,
  onDeleteTodo
}) {
  return (
    <ul>
      {todos.map(todo => (
        <li key={todo.id}>
          <Task
            todo={todo}
            onChange={onChangeTodo}
            onDelete={onDeleteTodo}
          />
        </li>
      ))}
    </ul>
  );
}

function Task({ todo, onChange, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  let todoContent;
  if (isEditing) {
    todoContent = (
      <>
        <input
          value={todo.title}
          onChange={e => {
            onChange({
              ...todo,
              title: e.target.value
            });
          }} />
        <button onClick={() => setIsEditing(false)}>
          Save
        </button>
      </>
    );
  } else {
    todoContent = (
      <>
        {todo.title}
        <button onClick={() => setIsEditing(true)}>
          Edit
        </button>
      </>
    );
  }
  return (
    <label>
      <input
        type="checkbox"
        checked={todo.done}
        onChange={e => {
          onChange({
            ...todo,
            done: e.target.checked
          });
        }}
      />
      {todoContent}
      <button onClick={() => onDelete(todo.id)}>
        Delete
      </button>
    </label>
  );
}
```

```css
button { margin: 5px; }
li { list-style-type: none; }
ul, li { margin: 0; padding: 0; }
```

```json package.json
{
  "dependencies": {
    "immer": "1.7.3",
    "react": "latest",
    "react-dom": "latest",
    "react-scripts": "latest",
    "use-immer": "0.5.1"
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

مع Immer، يمكنك اختيار الأسلوب الأنسب لك في كل حالة على حدة.

</Solution>

</Challenges>
