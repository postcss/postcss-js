let postcss = require('postcss')

let parser = require('./parser')
let processResult = require('./process-result')

module.exports = function async(plugins = [], ...rest) {
  let processor = postcss(plugins, ...rest)
  return async input => {
    let result = await processor.process(input, { parser, from: undefined })
    return processResult(result)
  }
}
