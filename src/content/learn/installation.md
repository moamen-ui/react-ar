---
title: التثبيت
---

<Intro>

صُمّم React من البداية ليمكن اعتماده تدريجيًا. يمكنك أن تستخدم من React القليل أو الكثير بقدر ما تحتاج. سواء أردت أن تأخذ فكرة عن React، أو أن تضيف بعض التفاعلية إلى صفحة HTML، أو أن تبدأ تطبيقًا معقدًا يعتمد على React، فسيساعدك هذا القسم على البدء.

</Intro>

## جرّب React {/*try-react*/}

لا تحتاج إلى تثبيت أي شيء لتجربة React. جرّب تعديل هذا الـ sandbox!

<Sandpack>

```js
function Greeting({ name }) {
  return <h1>Hello, {name}</h1>;
}

export default function App() {
  return <Greeting name="world" />
}
```

</Sandpack>

يمكنك تعديلها مباشرةً أو فتحها في علامة تبويب جديدة بالضغط على زر "Fork" في الزاوية العلوية اليمنى.

تحتوي معظم صفحات توثيق React على sandboxes مثل هذه. وخارج توثيق React، توجد sandboxes كثيرة على الإنترنت تدعم React، مثل [CodeSandbox](https://codesandbox.io/s/new) أو [StackBlitz](https://stackblitz.com/fork/react) أو [CodePen.](https://codepen.io/pen?template=QWYVwWN)

لتجربة React محليًا على حاسوبك، [نزّل صفحة HTML هذه.](https://gist.githubusercontent.com/gaearon/0275b1e1518599bbeafcde4722e79ed1/raw/db72dcbf3384ee1708c4a07d3be79860db04bff0/example.html) افتحها في محررك وفي متصفحك!

## إنشاء تطبيق React {/*creating-a-react-app*/}

إذا أردت بدء تطبيق React جديد، يمكنك [إنشاء تطبيق React](/learn/creating-a-react-app) باستخدام أحد أطر العمل (framework) الموصى بها.

## بناء تطبيق React من الصفر {/*build-a-react-app-from-scratch*/}

إذا لم يكن إطار العمل (framework) مناسبًا لمشروعك، أو كنت تفضّل بناء إطار عمل خاص بك، أو أردت فقط أن تتعلم أساسيات تطبيق React، يمكنك [بناء تطبيق React من الصفر](/learn/build-a-react-app-from-scratch).

## إضافة React إلى مشروع موجود بالفعل {/*add-react-to-an-existing-project*/}

إذا أردت تجربة استخدام React في تطبيقك أو موقعك الحالي، يمكنك [إضافة React إلى مشروع موجود بالفعل.](/learn/add-react-to-an-existing-project)


<Note>

#### هل ينبغي أن أستخدم Create React App؟ {/*should-i-use-create-react-app*/}

لا. أصبح Create React App مهملًا (deprecated). لمزيد من المعلومات، راجع [إيقاف Create React App](/blog/2025/02/14/sunsetting-create-react-app).

</Note>

## الخطوات التالية {/*next-steps*/}

انتقل إلى دليل [البداية السريعة](/learn) لجولة في أهم مفاهيم React التي ستقابلها كل يوم.

