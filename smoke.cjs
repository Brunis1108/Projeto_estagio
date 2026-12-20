const fs = require('fs'),
  babel = require('@babel/core'),
  React = require('react'),
  assert = require('node:assert/strict')
const state = []
let idx = 0
const mock = {
  ...React,
  useEffect() {},
  useState(val) {
    const i = idx++
    if (!(i in state)) state[i] = val
    return [
      state[i],
      (v) => (state[i] = typeof v === 'function' ? v(state[i]) : v),
    ]
  },
}
const native = new Proxy(
  {
    StyleSheet: { create: (x) => x },
    Platform: { OS: 'android' },
    Alert: {
      alert(t) {
        throw Error(t)
      },
    },
  },
  { get: (o, k) => o[k] || String(k) },
)
const modules = {
  react: mock,
  'react-native': native,
  'react-native-safe-area-context': native,
  'react-native-svg': native,
  '@expo/vector-icons': native,
}
for (const name of ['ui', 'screens', 'App']) {
  const code = babel.transformSync(
    fs.readFileSync(name + '.js', 'utf8') +
      (name === 'App' ? '\nexport {Mobile}' : ''),
    {
      babelrc: false,
      configFile: false,
      plugins: [
        '@babel/plugin-transform-react-jsx',
        '@babel/plugin-transform-modules-commonjs',
      ],
    },
  ).code
  const out = {}
  new Function('require', 'exports', code)((id) => modules[id] || {}, out)
  modules['./' + name] = out
}
function render(p, data = {}) {
  idx = 0
  state[0] = [p]
  state[3] = { ...state[3], ...data }
  const buttons = {}
  function walk(el) {
    if (!el || typeof el !== 'object') return
    if (Array.isArray(el)) return el.forEach(walk)
    const { children, on, label } = el.props
    if (on && label) buttons[label] = on
    walk(children)
  }
  walk(modules['./App'].Mobile())
  return buttons
}
render(5, { login: 'teste', password: '123456' }).Entrar()
assert.equal(state[0].at(-1), 18)
render(18)['Nova venda']()
render(46).Continuar()
render(48, { product: 'Bandeja de Madeira', count: 2 }).Continuar()
render(50, { payment: 'Pix' }).Continuar()
render(52)['Confirmar venda']()
assert.equal(state[0].at(-1), 53)
assert.equal(state[4][0].qty, 2)
render(53)
render(20, { id: 0 })
render(23, { itemName: 'Peça', unit: 'un' }).Continuar()
render(24, { price: '15' }).Continuar()
render(25, { qty: '8' }).Salvar()
assert.equal(state[4][0].name, 'Peça')
render(36)['Registrar produção']()
render(37, { made: 'Peça' }).Continuar()
render(38).Continuar()
render(39)['Confirmar produção']()
assert.equal(state[4][0].qty, 9)
const pages = [
  1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24,
  25, 26, 27, 29, 30, 31, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 44, 46, 48,
  50, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 66, 67, 73, 75, 76,
  77, 78, 79, 80, 81, 83, 84, 85, 86, 87, 91, 92, 93, 94, 95, 96, 97, 98, 99,
]
for (const p of pages)
  render(p, { person: state[5][0], bill: ['Teste', 15, '01/01'] })
console.log('OK', pages.length, 'rotas, login, venda, estoque e produção')
