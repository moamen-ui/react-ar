---
title: use-memo
---

<Intro>

تتحقق من أن الـ hook `useMemo` يُستخدم مع قيمة مُرجعة. راجع [توثيق `useMemo`](/reference/react/useMemo) لمزيد من المعلومات.

</Intro>

## تفاصيل القاعدة {/*rule-details*/}

يُستخدم `useMemo` لحساب القيم المكلفة وتخزينها في الـ cache، وليس للـ side effects. فمن دون قيمة مُرجعة يُرجع `useMemo` القيمة `undefined`، وهذا يُفقده الغرض منه، ويدل غالبًا على أنك تستخدم الـ hook الخطأ.

### غير صالح {/*invalid*/}

أمثلة على شيفرة غير صحيحة لهذه القاعدة:

```js {expectedErrors: {'react-compiler': [3]}}
// ❌ No return value
function Component({ data }) {
  const processed = useMemo(() => {
    data.forEach(item => console.log(item));
    // Missing return!
  }, [data]);

  return <div>{processed}</div>; // Always undefined
}
```

### صالح {/*valid*/}

أمثلة على شيفرة صحيحة لهذه القاعدة:

```js
// ✅ Returns computed value
function Component({ data }) {
  const processed = useMemo(() => {
    return data.map(item => item * 2);
  }, [data]);

  return <div>{processed}</div>;
}
```

## استكشاف الأخطاء وإصلاحها {/*troubleshooting*/}

### أحتاج إلى تشغيل side effects عند تغيّر الـ dependencies {/*side-effects*/}

قد تحاول استخدام `useMemo` لتنفيذ side effects:

{/* TODO(@poteto) fix compiler validation to check for unassigned useMemos */}
```js {expectedErrors: {'react-compiler': [4]}}
// ❌ Wrong: Side effects in useMemo
function Component({user}) {
  // No return value, just side effect
  useMemo(() => {
    analytics.track('UserViewed', {userId: user.id});
  }, [user.id]);

  // Not assigned to a variable
  useMemo(() => {
    return analytics.track('UserViewed', {userId: user.id});
  }, [user.id]);
}
```

إذا كان يجب أن يحدث الـ side effect استجابةً لتفاعل المستخدم، فمن الأفضل وضعه في المكان نفسه مع الحدث (event):

```js
// ✅ Good: Side effects in event handlers
function Component({user}) {
  const handleClick = () => {
    analytics.track('ButtonClicked', {userId: user.id});
    // Other click logic...
  };

  return <button onClick={handleClick}>Click me</button>;
}
```

وإذا كان الـ side effect يزامن حالة (state) React مع حالة خارجية (أو العكس)، فاستخدم `useEffect`:

```js
// ✅ Good: Synchronization in useEffect
function Component({theme}) {
  useEffect(() => {
    localStorage.setItem('preferredTheme', theme);
    document.body.className = theme;
  }, [theme]);

  return <div>Current theme: {theme}</div>;
}
```
