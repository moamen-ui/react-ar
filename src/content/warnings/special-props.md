---
title: تحذير الـ props الخاصة
---

تُمرَّر معظم الـ props الموجودة على عنصر JSX (element) إلى الـ component، لكن هناك اثنان من الـ props الخاصة، هما `ref` و`key`، يستخدمهما React، ولذلك لا تُمرَّران إلى الـ component.

مثلًا، لا يمكنك قراءة `props.key` من داخل الـ component. وإذا احتجت إلى الوصول إلى القيمة نفسها داخل الـ component الابن (child)، فمرّرها بـ prop مختلف (مثال: `<ListItemWrapper key={result.id} id={result.id} />` ثم اقرأ `props.id`). قد يبدو هذا تكرارًا، لكن من المهم فصل منطق التطبيق عن التلميحات الموجّهة إلى React.
