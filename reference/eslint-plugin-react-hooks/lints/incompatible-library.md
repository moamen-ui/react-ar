---
title: incompatible-library
---

<Intro>

تتحقق من عدم استخدام مكتبات غير متوافقة مع الـ memoization، سواء اليدوي أو التلقائي.

</Intro>

<Note>

صُمّمت هذه المكتبات قبل أن تُوثَّق قواعد الـ memoization في React توثيقًا كاملًا. وقد اتخذت حينها قرارات صحيحة لتوفير طرق مريحة تجعل الـ components تتفاعل بالقدر المناسب تمامًا مع تغيّر حالة (state) التطبيق. ورغم أن هذه الأنماط القديمة كانت تعمل، فقد اكتشفنا لاحقًا أنها لا تتوافق مع نموذج البرمجة في React. وسنواصل العمل مع مؤلفي المكتبات لنقل هذه المكتبات إلى أنماط تتبع قواعد React.

</Note>

## تفاصيل القاعدة {/*rule-details*/}

تستخدم بعض المكتبات أنماطًا لا يدعمها React. وعندما يكتشف الـ linter استخدامًا لهذه الـ APIs من [قائمة معروفة](https://github.com/react/react/blob/main/compiler/packages/babel-plugin-react-compiler/src/HIR/DefaultModuleTypeProvider.ts)، فإنه يبلّغ عنه ضمن هذه القاعدة. هذا يعني أن React Compiler يستطيع تخطي الـ components التي تستخدم هذه الـ APIs غير المتوافقة تلقائيًا، لتجنّب كسر تطبيقك.

```js
// Example of how memoization breaks with these libraries
function Form() {
  const { watch } = useForm();

  // ❌ This value will never update, even when 'name' field changes
  const name = useMemo(() => watch('name'), [watch]);

  return <div>Name: {name}</div>; // UI appears "frozen"
}
```

يعمل React Compiler memoize للقيم تلقائيًا وفق قواعد React. وإذا تعطّل شيء مع `useMemo` اليدوي، فسيتعطّل أيضًا مع التحسين التلقائي للمصرّف (compiler). تساعد هذه القاعدة على تحديد هذه الأنماط الإشكالية.

<DeepDive>

#### تصميم الـ APIs التي تتبع قواعد React {/*designing-apis-that-follow-the-rules-of-react*/}

من الأسئلة التي ينبغي طرحها عند تصميم الـ API الخاص بمكتبة أو الـ hook: هل يمكن عمل memoize لنتيجة استدعاء هذا الـ API بأمان باستخدام `useMemo`؟ إن لم يكن ذلك ممكنًا، فسيكسر الـ memoization اليدوي والـ memoization الذي يجريه React Compiler معًا شيفرة مستخدميك.

ومن الأنماط غير المتوافقة مثلًا «التغيّر الداخلي» (interior mutability). يحدث ذلك عندما يحتفظ كائن (object) أو دالة (function) بحالة (state) خفية خاصة به تتغير مع الوقت، مع أن المرجع إليه يبقى كما هو. تخيّل صندوقًا يبدو كما هو من الخارج، لكنه يعيد ترتيب محتوياته سرًّا. لا يستطيع React معرفة أن شيئًا تغيّر لأنه يتحقق فقط مما إذا كنت قد أعطيته صندوقًا مختلفًا، لا مما بداخله. وهذا يكسر الـ memoization، لأن React يعتمد على تغيّر الكائن (أو الدالة) الخارجي إذا تغيّر جزء من قيمته.

وكقاعدة عامة، عند تصميم الـ APIs في React، فكّر فيما إذا كان `useMemo` سيكسرها:

```js
function Component() {
  const { someFunction } = useLibrary();
  // it should always be safe to memoize functions like this
  const result = useMemo(() => someFunction(), [someFunction]);
}
```

بدلًا من ذلك، صمّم الـ APIs بحيث تُرجع حالة immutable وتستخدم دوال تحديث صريحة:

```js
// ✅ Good: Return immutable state that changes reference when updated
function Component() {
  const { field, updateField } = useLibrary();
  // this is always safe to memo
  const greeting = useMemo(() => `Hello, ${field.name}!`, [field.name]);

  return (
    <div>
      <input
        value={field.name}
        onChange={(e) => updateField('name', e.target.value)}
      />
      <p>{greeting}</p>
    </div>
  );
}
```

</DeepDive>

### غير صالح {/*invalid*/}

أمثلة على شيفرة غير صحيحة لهذه القاعدة:

```js
// ❌ react-hook-form `watch`
function Component() {
  const {watch} = useForm();
  const value = watch('field'); // Interior mutability
  return <div>{value}</div>;
}

// ❌ TanStack Table `useReactTable`
function Component({data}) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });
  // table instance uses interior mutability
  return <Table table={table} />;
}
```

<Pitfall>

#### MobX {/*mobx*/}

أنماط MobX مثل `observer` تكسر أيضًا افتراضات الـ memoization، لكن الـ linter لا يكتشفها حتى الآن. إذا كنت تعتمد على MobX ووجدت أن تطبيقك لا يعمل مع React Compiler، فقد تحتاج إلى استخدام `"use no memo" directive`.

```js
// ❌ MobX `observer`
const Component = observer(() => {
  const [timer] = useState(() => new Timer());
  return <span>Seconds passed: {timer.secondsPassed}</span>;
});
```

</Pitfall>

### صالح {/*valid*/}

أمثلة على شيفرة صحيحة لهذه القاعدة:

```js
// ✅ For react-hook-form, use `useWatch`:
function Component() {
  const {register, control} = useForm();
  const watchedValue = useWatch({
    control,
    name: 'field'
  });

  return (
    <>
      <input {...register('field')} />
      <div>Current value: {watchedValue}</div>
    </>
  );
}
```

لا تملك بعض المكتبات الأخرى حتى الآن APIs بديلة متوافقة مع نموذج الـ memoization في React. وإذا لم يتخطَّ الـ linter تلقائيًا الـ components أو الـ hooks التي تستدعي هذه الـ APIs، فيُرجى [فتح بلاغ](https://github.com/react/react/issues) لنضيفها إلى الـ linter.
