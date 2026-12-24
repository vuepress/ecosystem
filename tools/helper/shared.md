---
url: /ecosystem/tools/helper/shared.md
---
# Shared Methods

The following functions are available on both Node.js and Client.

These functions are available in `@vuepress/helper`, `@vuepress/helper/client`, and `@vuepress/helper/shared`.

## Data Related

Encode/decode and zip/unzip data.

This is useful in markdown plugins when you want to encode string content and pass it to the component through props.

You may simply achieve this with `encodeURIComponent` and `decodeURIComponent`, but it can be very large if the content contains lots of special characters.

So we provide `encodeData` and `decodeData` to zip and encode content.

```ts
export const encodeData: (
  data: string,
  level: DeflateOptions['level'] = 6,
) => string

export const decodeData: (compressed: string) => string
```

::: details

```ts
const content = `
{
  "type": "bar",
  "data": {
    "labels": ["Red", "Blue", "Yellow", "Green", "Purple", "Orange"],
    "datasets": [
      {
        "label": "# of Votes",
        "data": [12, 19, 3, 5, 2, 3],
        "backgroundColor": [
          "rgba(255, 99, 132, 0.2)",
          "rgba(54, 162, 235, 0.2)",
          "rgba(255, 206, 86, 0.2)",
          "rgba(75, 192, 192, 0.2)",
          "rgba(153, 102, 255, 0.2)",
          "rgba(255, 159, 64, 0.2)"
        ],
        "borderColor": [
          "rgba(255, 99, 132, 1)",
          "rgba(54, 162, 235, 1)",
          "rgba(255, 206, 86, 1)",
          "rgba(75, 192, 192, 1)",
          "rgba(153, 102, 255, 1)",
          "rgba(255, 159, 64, 1)"
        ],
        "borderWidth": 1
      }
    ]
  },
  "options": {
    "scales": {
      "y": {
        "beginAtZero": true
      }
    }
  }
}
`

const prop = encodeData(content) // "eJyNUsFOwzAMve8rrHABKZqWlg5WxAE4cARxAMHEIV1NmQhNlaaCCe3fcdKtW0sLWGpjxy/v+UV512mlcIyfhTa2hHP4GgHYVYExsEQaxqlMpZWxbwAomaAqY5izO0wZB3apKnTrIyqlP1x2bRBzl9xWplC+eWNkniF7dmw1X4nWsfgaNtwNP2kfgH6Be22x9CPUUQ8yFwEHMeMQcog4UBFuiF0kcvGWGV3l6ZVW2uw0XDCTJfIwiOjYjAhESIcn4+BoT2MLio6pP6V+EBJ6AOSZgsmUwyl9A6ATwoiZn3lYTkTkRkycnuP8TU9ENPqUxuuA9i9BmxTNPy9A/G2/F9I23wtpW++FdIwPKzW2W5Afph+WqX2NQWz313XicT7XhV3qnB5f/ejKhVTYVACrXUqUmC3zC/uERsdgTYUdVr/Qb302+gZxe7S/"

decodeData(prop) // will be the original content

// if you use `encodeURIComponent`, it will be much longer
encodeURIComponent(content) // '%0A%7B%0A%20%20%22type%22%3A%20%22bar%22%2C%0A%20%20%22data%22%3A%20%7B%0A%20%20%20%20%22labels%22%3A%20%5B%22Red%22%2C%20%22Blue%22%2C%20%22Yellow%22%2C%20%22Green%22%2C%20%22Purple%22%2C%20%22Orange%22%5D%2C%0A%20%20%20%20%22datasets%22%3A%20%5B%0A%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%22label%22%3A%20%22%23%20of%20Votes%22%2C%0A%20%20%20%20%20%20%20%20%22data%22%3A%20%5B12%2C%2019%2C%203%2C%205%2C%202%2C%203%5D%2C%0A%20%20%20%20%20%20%20%20%22backgroundColor%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%20%20%22rgba(255%2C%2099%2C%20132%2C%200.2)%22%2C%0A%20%20%20%20%20%20%20%20%20%20%22rgba(54%2C%20162%2C%20235%2C%200.2)%22%2C%0A%20%20%20%20%20%20%20%20%20%20%22rgba(255%2C%20206%2C%2086%2C%200.2)%22%2C%0A%20%20%20%20%20%20%20%20%20%20%22rgba(75%2C%20192%2C%20192%2C%200.2)%22%2C%0A%20%20%20%20%20%20%20%20%20%20%22rgba(153%2C%20102%2C%20255%2C%200.2)%22%2C%0A%20%20%20%20%20%20%20%20%20%20%22rgba(255%2C%20159%2C%2064%2C%200.2)%22%0A%20%20%20%20%20%20%20%20%5D%2C%0A%20%20%20%20%20%20%20%20%22borderColor%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%20%20%22rgba(255%2C%2099%2C%20132%2C%201)%22%2C%0A%20%20%20%20%20%20%20%20%20%20%22rgba(54%2C%20162%2C%20235%2C%201)%22%2C%0A%20%20%20%20%20%20%20%20%20%20%22rgba(255%2C%20206%2C%2086%2C%201)%22%2C%0A%20%20%20%20%20%20%20%20%20%20%22rgba(75%2C%20192%2C%20192%2C%201)%22%2C%0A%20%20%20%20%20%20%20%20%20%20%22rgba(153%2C%20102%2C%20255%2C%201)%22%2C%0A%20%20%20%20%20%20%20%20%20%20%22rgba(255%2C%20159%2C%2064%2C%201)%22%0A%20%20%20%20%20%20%20%20%5D%2C%0A%20%20%20%20%20%20%20%20%22borderWidth%22%3A%201%0A%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%20%20%7D%2C%0A%20%20%22options%22%3A%20%7B%0A%20%20%20%20%22scales%22%3A%20%7B%0A%20%20%20%20%20%20%22y%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%22beginAtZero%22%3A%20true%0A%20%20%20%20%20%20%7D%0A%20%20%20%20%7D%0A%20%20%7D%0A%7D%0A'
```

:::

## Type Helper

* `isDef(x)`: Check if `x` is defined.
* `isBoolean(x)`: Check if `x` is a boolean.
* `isString(x)`: Check if `x` is a string.
* `isNumber(x)`: Check if `x` is a number.
* `isPlainObject(x)`: Check if `x` is a plain object.
* `isArray(x)`: Check if `x` is an array.
* `isFunction(x)`: Check if `x` is a function.
* `isRegExp(x)`: Check if `x` is a regular expression.

## String Related

* `startsWith(a, b)`: Check if string `a` starts with string `b`.
* `endsWith(a, b)`: Check if string `a` ends with string `b`.

Return `false` if `a` is not a string.

## HTML Related

* `escapeHtmlText(x)`: Escape the characters that are meaningful in HTML text content.
* `escapeHtmlAttribute(x)`: Escape `x` for use inside a double-quoted HTML attribute.
* `escapeJsonForScript(x)`: Escape a serialized JSON string for being embedded in an inline `<script>`.
* `serializeScriptString(x)`: Serialize `x` into a JavaScript string literal that is safe to embed in an inline `<script>`.
* `stringifyVueProp(x)`: Serialize `x` into a JSON string that is safe inside a single-quoted HTML attribute of a Vue component.

## Object Related

* `keys(x)`: Return an array of keys of object `x`.
* `values(x)`: Return an array of values of object `x`.
* `entries(x)`: Convert object `x` to an array of key-value pairs.
* `fromEntries(x)`: Convert an array of key-value pairs `x` to an object.
* `deepAssign(x, y, ...)`: A deep version of `Object.assign`.

  ::: details Example

  ```ts
  // or @vuepress/helper/client
  import { deepAssign } from '@vuepress/helper'

  const defaultOptions = {
    optionA: {
      optionA1: 'defaultOptionA1',
      optionA2: 'defaultOptionA2',
      optionA3: 'defaultOptionA3',
    },
    optionB: true,
    optionC: 'optionC',
  }

  const userOptions = {
    optionA: {
      optionA1: 'optionA1',
      optionA2: 'optionA2',
    },
    optionB: false,
  }

  deepAssign(defaultOptions, userOptions)
  // {
  //   optionA: {
  //     optionA1: "optionA1",
  //     optionA2: "optionA2",
  //     optionA3: "defaultOptionA3",
  //   },
  //   optionB: false,
  //   optionC: "optionC",
  // }
  ```

  :::

## Date Related

* `getDate(x)`: Convert input `x` to a date. It can support `Date`, timestamp, and date string. The support range of date string depends on the `Date.parse` support range of the environment. Return `null` when it cannot be converted to a date, including timestamps outside the range a `Date` can represent.

  ::: details Example

  ```ts
  getDate('2021-01-01') // a Date object represents 2021-01-01
  getDate(1609459200000) // a Date object represents 2021-01-01
  getDate('2021-01-01T00:00:00.000Z') // a Date object represents 2021-01-01
  getDate('2021/01/01') // a Date object represents 2021-01-01 (might be null in some browsers)
  getDate('invalid date') // null
  getDate(undefined) // null
  getDate(8.64e15 + 1) // null
  ```

  :::

* `dateSorter`: Sort the values that can be converted to dates from new to old, and the values that cannot be converted to dates will be at the end.

  ::: details Example

  ```ts
  const arr = [
    '2020-01-01',
    1609459200000,
    '2022-01-01T00:00:00.000Z',
    '2023/01/01',
    'invalid date',
    undefined,
    8.64e15 + 1,
  ]

  arr.sort(dateSorter)
  // [
  //   '2023/01/01',
  //   '2022-01-01T00:00:00.000Z',
  //   1609459200000,
  //   '2020-01-01',
  //   'invalid date',
  //   8.64e15 + 1,
  //   undefined,
  // ]
  ```

## Link Related

* `isLinkHttp(x)`: Check if `x` is a valid HTTP URL.
* `isLinkWithProtocol(x)`: Check if `x` is a valid URL with protocol.
* `isLinkExternal(x)`: Check if `x` is a valid external URL.
* `isLinkAbsolute(x)`: Check if `x` is a valid absolute URL.
* `isLinkRelative(x)`: Check if `x` is not absolute or external URL.
* `ensureEndingSlash(x)`: Ensure `x` ends with a slash.
* `ensureLeadingSlash(x)`: Ensure `x` starts with a slash.
* `removeEndingSlash(x)`: Ensure `x` does not end with a slash.
* `removeLeadingSlash(x)`: Ensure `x` does not start with a slash.

## Decode Related

* `tryDecodeURI(x)`: Decode `x` as a URI, keeping `x` unchanged when the escape is malformed. Reserved characters like `%2F`, `%23` and `%3F` stay encoded, which is the correct form for a whole route path.
* `tryDecodeURIComponent(x)`: Decode `x` as a URI component, keeping `x` unchanged when the escape is malformed. Unlike `tryDecodeURI`, the reserved characters `%2F`, `%23` and `%3F` are decoded, which is the correct form for a fragment or a query value.

## Function Related

* `throttleAndDebounce(fn, delay)`: Call `fn` immediately, at most once per `delay` milliseconds, plus one trailing call `delay` milliseconds after the last call of a burst.
* `uniqBy(array, keyFn)`: Remove the duplicated items by the key returned by `keyFn`, keeping the first one.

## Filename Related

* `getTitleFromFilename(filename)`: Get a title from a file or directory name, e.g. `'getting-started'` becomes `'Getting Started'`.

## Path Related

* `normalizePath(path, removeHash?)`: Normalize a path to its URL form. The extension is normalized to `.html`, and a trailing slash or `README.md` becomes `/index.html`. The query and hash are kept as-is unless `removeHash` is `true`, and the protocol and authority of absolute or protocol-relative URLs are left untouched.

  ```ts
  import { normalizePath } from '@vuepress/helper/shared'

  normalizePath('/foo/bar.md') // '/foo/bar.html'
  normalizePath('/foo/README.md') // '/foo/index.html'
  normalizePath('/foo/bar/') // '/foo/bar/index.html'
  normalizePath('/foo/bar.md?x=1#section') // '/foo/bar.html?x=1#section'
  normalizePath('/foo/bar.md#section', true) // '/foo/bar.html'
  normalizePath('https://example.com/a?x=1#h') // 'https://example.com/a.html?x=1#h'
  ```
