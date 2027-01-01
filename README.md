# PostCSS JS

<img align="right" width="135" height="95"
     title="Philosopher’s stone, logo of PostCSS"
     src="https://postcss.org/logo-leftp.svg">

[PostCSS] for CSS-in-JS and styles in JS objects.

For example, to use [Stylelint] or [RTLCSS] plugins in your workflow.

---

<img src="https://cdn.evilmartians.com/badges/logo-no-label.svg" alt="" width="22" height="16" />  PostCSS JS Parser is built by <b><a href="https://evilmartians.com/">Evil Martians</a></b>, an American design and engineering consultancy for <b>developer tools, AI, and cybersecurity startups</b>.

---

[Stylelint]: https://github.com/stylelint/stylelint
[PostCSS]: https://github.com/postcss/postcss
[RTLCSS]: https://github.com/MohammadYounes/rtlcss

## Usage

### Processing

```js
const postcssJs = require('postcss-js')
const autoprefixer = require('autoprefixer')

const prefixer = postcssJs.sync([autoprefixer])

const style = prefixer({
  userSelect: 'none'
})

style //=> {
//     WebkitUserSelect: 'none',
//        MozUserSelect: 'none',
//         msUserSelect: 'none',
//           userSelect: 'none'
//   }
```

### Compile CSS-in-JS to CSS

```js
const postcss = require('postcss')
const postcssJs = require('postcss-js')

const style = {
  'top': 10,
  '&:hover': {
    top: 5
  }
}

postcss()
  .process(style, { parser: postcssJs })
  .then(result => {
    result.css //=> top: 10px;
    //   &:hover { top: 5px; }
  })
```

### Compile CSS to CSS-in-JS

```js
const postcss = require('postcss')
const postcssJs = require('postcss-js')

const css =
  '--text-color: #DD3A0A; @media screen { z-index: 1; color: var(--text-color) }'
const root = postcss.parse(css)

postcssJs.objectify(root) //=> {
//     '--text-color': '#DD3A0A',
//     '@media screen': {
//       zIndex: '1',
//       color: 'var(--text-color)'
//     }
//   }
```

## API

Both `sync` and `async` accept an array of plugins or separate arguments
such as `sync(nested, autoprefixer)`. Without plugins, they still convert
numeric lengths to pixels.

```js
const postcssJs = require('postcss-js')
const normalize = postcssJs.sync()
normalize({ marginLeft: 4 }) //=> { marginLeft: '4px' }
```

### `sync(plugins): function`

Create PostCSS processor with simple API, but with only sync PostCSS plugins
support.

Processor is just a function, which takes one style object and return other.

### `async(plugins): function`

Same as `sync`, but also support async plugins.

Returned processor will return Promise.

### `parse(obj): Root`

Parse CSS-in-JS style object to PostCSS `Root` instance.

It converts numbers to pixels and parses
[Free Style] like selectors and at-rules:

```js
{
    '@media screen': {
        '&:hover': {
            top: 10
        }
    }
}
```

This methods use Custom Syntax name convention, so you can use it like this:

```js
postcss().process(obj, { parser: postcssJs })
```

### `objectify(root): object`

Convert PostCSS `Root` instance to CSS-in-JS style object.

## Troubleshoot

Webpack may need some extra config for some PostCSS plugins.

### `Module parse failed`

Autoprefixer and some other plugins
need a [json-loader](https://github.com/webpack/json-loader) to import data.

So, please install this loader and add to webpack config:

```js
loaders: [
  {
    test: /\.json$/,
    loader: 'json-loader'
  }
]
```
