let { deepEqual } = require('node:assert/strict')
let { after, before, beforeEach, test } = require('node:test')

let postcssJS = require('../')

let doubler = () => ({
  postcssPlugin: 'test-doubler',
  Once(root) {
    root.each(node => root.insertBefore(node, node.clone()))
  }
})
doubler.postcss = true

let warner = () => ({
  postcssPlugin: 'test-warner',
  Once(root, { result }) {
    return root.first.warn(result, 'Test')
  }
})
warner.postcss = true

let origin, warnings

before(() => {
  origin = console.warn
  console.warn = msg => {
    warnings.push(msg)
  }
})

beforeEach(() => {
  warnings = []
})

after(() => {
  console.warn = origin
})

test('processes CSS-in-JS', () => {
  let dbl = postcssJS.sync([doubler])
  deepEqual(dbl({ color: '#000' }), { color: ['#000', '#000'] })
})

test('showes warnings', () => {
  let wrn = postcssJS.sync([warner])
  wrn({ color: 'black' })
  deepEqual(warnings, ['test-warner: Test'])
})

test('converts properties to array', () => {
  let dbl = postcssJS.async([doubler])
  return dbl({ color: 'black' }).then(result => {
    deepEqual(result, { color: ['black', 'black'] })
  })
})

test('show warnings', () => {
  let wrn = postcssJS.async([warner])
  return wrn({ color: 'black' }).then(() => {
    deepEqual(warnings, ['test-warner: Test'])
  })
})

test('accepts an omitted plugin list', async () => {
  let style = { color: 'red' }
  deepEqual(postcssJS.sync()(style), style)
  deepEqual(await postcssJS.async()(style), style)
  deepEqual(postcssJS.sync(undefined)(style), style)
  deepEqual(await postcssJS.async(undefined)(style), style)
})

test('runs all plugins passed as separate arguments', async () => {
  let style = { color: 'red' }
  let expected = { color: ['red', 'red'] }
  deepEqual(postcssJS.sync(doubler, warner)(style), expected)
  deepEqual(await postcssJS.async(doubler, warner)(style), expected)
  deepEqual(warnings, ['test-warner: Test', 'test-warner: Test'])
})
