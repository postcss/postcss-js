let postcss = require('postcss')

const IMPORTANT = /\s*!important\s*$/i

const UNITLESS = {
  'box-flex': true,
  'box-flex-group': true,
  'column-count': true,
  'flex': true,
  'flex-grow': true,
  'flex-positive': true,
  'flex-shrink': true,
  'flex-negative': true,
  'font-weight': true,
  'line-clamp': true,
  'line-height': true,
  'opacity': true,
  'order': true,
  'orphans': true,
  'tab-size': true,
  'widows': true,
  'z-index': true,
  'zoom': true,
  'fill-opacity': true,
  'stroke-dashoffset': true,
  'stroke-opacity': true,
  'stroke-width': true,
  // Pixels are never valid in these properties
  '-webkit-line-clamp': true,
  'animation-iteration-count': true,
  'aspect-ratio': true,
  'border-image-slice': true,
  'flood-opacity': true,
  'font-size-adjust': true,
  'grid-area': true,
  'grid-column': true,
  'grid-column-end': true,
  'grid-column-start': true,
  'grid-row': true,
  'grid-row-end': true,
  'grid-row-start': true,
  'initial-letter': true,
  'mask-border-slice': true,
  'math-depth': true,
  'scale': true,
  'shape-image-threshold': true,
  'stop-opacity': true,
  'stroke-miterlimit': true
}

let { fromCharCode } = String

function dashify(str) {
  if (str === 'cssFloat') return 'float'

  let result = ''
  let i = 0
  let len = str.length
  let code

  if (str.startsWith('ms')) result += fromCharCode(45) // '-'

  for (; i < len; i++) {
    code = str[i].charCodeAt(0)

    if (code > 64 && code < 91) {
      result += fromCharCode(45) + fromCharCode(code + 32)
      continue
    }

    result += fromCharCode(code)
  }

  return result
}

function decl(parent, name, value) {
  if (value === false || value === null) return

  if (!name.startsWith('--')) {
    name = dashify(name)
  }

  if (typeof value === 'number') {
    value = value.toString()
    if (value !== '0' && !UNITLESS[name]) value += 'px'
  }

  if (IMPORTANT.test(value)) {
    value = value.replace(IMPORTANT, '')
    parent.push(postcss.decl({ prop: name, value, important: true }))
  } else {
    parent.push(postcss.decl({ prop: name, value }))
  }
}

function atRule(parent, parts, value) {
  let node = postcss.atRule({ name: parts[1], params: parts[3] || '' })
  if (typeof value === 'object') {
    node.nodes = []
    parse(value, node)
  }
  parent.push(node)
}

function parse(obj, parent) {
  let name, node, value
  for (name in obj) {
    value = obj[name]
    if (value == null) {
      continue
    } else if (name[0] === '@') {
      let parts = name.match(/@(\S+)(\s+([\W\w]*)\s*)?/)
      if (Array.isArray(value)) {
        for (let i of value) {
          atRule(parent, parts, i)
        }
      } else {
        atRule(parent, parts, value)
      }
    } else if (Array.isArray(value)) {
      for (let i of value) {
        decl(parent, name, i)
      }
    } else if (typeof value === 'object') {
      node = postcss.rule({ selector: name })
      parse(value, node)
      parent.push(node)
    } else {
      decl(parent, name, value)
    }
  }
}

module.exports = function (obj) {
  let root = postcss.root()
  parse(obj, root)
  return root
}
