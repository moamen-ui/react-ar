---
title: تحذيرات إهمال react-dom/test-utils
---

## تحذير ReactDOMTestUtils.act() {/*reactdomtestutilsact-warning*/}

أُهملت الدالة `act` من `react-dom/test-utils` لصالح `act` من `react`.

قبل:

```js
import {act} from 'react-dom/test-utils';
```

بعد:

```js
import {act} from 'react';
```

## بقية واجهات ReactDOMTestUtils البرمجية {/*rest-of-reactdomtestutils-apis*/}

أُزيلت جميع الواجهات البرمجية باستثناء `act`.

يوصي فريق React بنقل اختباراتك إلى [@testing-library/react](https://testing-library.com/docs/react-testing-library/intro/) للحصول على تجربة اختبار حديثة وجيدة الدعم.

### ReactDOMTestUtils.renderIntoDocument {/*reactdomtestutilsrenderintodocument*/}

يمكن استبدال `renderIntoDocument` بالدالة `render` من `@testing-library/react`.

قبل:

```js
import {renderIntoDocument} from 'react-dom/test-utils';

renderIntoDocument(<Component />);
```

بعد:

```js
import {render} from '@testing-library/react';

render(<Component />);
```

### ReactDOMTestUtils.Simulate {/*reactdomtestutilssimulate*/}

يمكن استبدال `Simulate` بالدالة `fireEvent` من `@testing-library/react`.

قبل:

```js
import {Simulate} from 'react-dom/test-utils';

const element = document.querySelector('button');
Simulate.click(element);
```

بعد:

```js
import {fireEvent} from '@testing-library/react';

const element = document.querySelector('button');
fireEvent.click(element);
```

انتبه إلى أن `fireEvent` يُطلق حدثًا فعليًا على العنصر، ولا يكتفي باستدعاء معالج الحدث بصورة مصطنعة.

### قائمة جميع الواجهات البرمجية المُزالة {/*list-of-all-removed-apis-list-of-all-removed-apis*/}

- `mockComponent()`
- `isElement()`
- `isElementOfType()`
- `isDOMComponent()`
- `isCompositeComponent()`
- `isCompositeComponentWithType()`
- `findAllInRenderedTree()`
- `scryRenderedDOMComponentsWithClass()`
- `findRenderedDOMComponentWithClass()`
- `scryRenderedDOMComponentsWithTag()`
- `findRenderedDOMComponentWithTag()`
- `scryRenderedComponentsWithType()`
- `findRenderedComponentWithType()`
- `renderIntoDocument`
- `Simulate`
