---
title: immutability
---

<Intro>

تتحقق من عدم تعديل القيمة نفسها (mutate) للـ props والحالة (state) وغيرها من القيم التي [هي immutable](/reference/rules/components-and-hooks-must-be-pure#props-and-state-are-immutable).

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

الـ props والحالة (state) الخاصة بالـ component هي لقطات (snapshots) immutable. لا تعدّل قيمها نفسها (mutate) مباشرةً أبدًا. بدلًا من ذلك، مرّر props جديدة للأسفل، واستخدم دالة الضبط (set function) الخاصة بـ `useState`.

## المخالفات الشائعة {/*common-violations*/}

### غير صالح {/*invalid*/}

```js
// ❌ Array push mutation
function Component() {
  const [items, setItems] = useState([1, 2, 3]);

  const addItem = () => {
    items.push(4); // Mutating!
    setItems(items); // Same reference, no re-render
  };
}

// ❌ Object property assignment
function Component() {
  const [user, setUser] = useState({name: 'Alice'});

  const updateName = () => {
    user.name = 'Bob'; // Mutating!
    setUser(user); // Same reference
  };
}

// ❌ Sort without spreading
function Component() {
  const [items, setItems] = useState([3, 1, 2]);

  const sortItems = () => {
    setItems(items.sort()); // sort mutates!
  };
}
```

### صالح {/*valid*/}

```js
// ✅ Create new array
function Component() {
  const [items, setItems] = useState([1, 2, 3]);

  const addItem = () => {
    setItems([...items, 4]); // New array
  };
}

// ✅ Create new object
function Component() {
  const [user, setUser] = useState({name: 'Alice'});

  const updateName = () => {
    setUser({...user, name: 'Bob'}); // New object
  };
}
```

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### أحتاج إلى إضافة عناصر إلى مصفوفة {/*add-items-array*/}

تعديل القيمة نفسها (mutation) في المصفوفات (array) بطرق مثل `push()` لن يؤدي إلى حدوث re-render:

```js
// ❌ Wrong: Mutating the array
function TodoList() {
  const [todos, setTodos] = useState([]);

  const addTodo = (id, text) => {
    todos.push({id, text});
    setTodos(todos); // Same array reference!
  };

  return (
    <ul>
      {todos.map(todo => <li key={todo.id}>{todo.text}</li>)}
    </ul>
  );
}
```

أنشئ مصفوفة جديدة بدلًا من ذلك:

```js
// ✅ Better: Create a new array
function TodoList() {
  const [todos, setTodos] = useState([]);

  const addTodo = (id, text) => {
    setTodos([...todos, {id, text}]);
    // Or: setTodos(todos => [...todos, {id: Date.now(), text}])
  };

  return (
    <ul>
      {todos.map(todo => <li key={todo.id}>{todo.text}</li>)}
    </ul>
  );
}
```

### أحتاج إلى تحديث كائنات متداخلة {/*update-nested-objects*/}

تعديل القيمة نفسها (mutation) في الخصائص (property) المتداخلة (nested) لن يؤدي إلى حدوث re-render:

```js
// ❌ Wrong: Mutating nested object
function UserProfile() {
  const [user, setUser] = useState({
    name: 'Alice',
    settings: {
      theme: 'light',
      notifications: true
    }
  });

  const toggleTheme = () => {
    user.settings.theme = 'dark'; // Mutation!
    setUser(user); // Same object reference
  };
}
```

استخدم صياغة النشر (spread) في كل مستوى يحتاج إلى التحديث:

```js
// ✅ Better: Create new objects at each level
function UserProfile() {
  const [user, setUser] = useState({
    name: 'Alice',
    settings: {
      theme: 'light',
      notifications: true
    }
  });

  const toggleTheme = () => {
    setUser({
      ...user,
      settings: {
        ...user.settings,
        theme: 'dark'
      }
    });
  };
}
```
