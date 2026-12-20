const fs = require('fs'),
  babel = require('@babel/core'),
  React = require('react'),
  assert = require('node:assert/strict')
const state = []
const pending = []
global.__DEV__ = true
let idx = 0
const mock = {
  ...React,
  useEffect() {},
  useMemo: fn => fn(),
  useLayoutEffect(effect) { pending.push(effect) },
  useRef: current => ({ current }),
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
  ...require('./testStorage.cjs'),
  react: mock,
  'react-native': native,
  'react-native-safe-area-context': native,
  'react-native-svg': native,
  '@expo/vector-icons': native,
}
for (const name of ['api', 'offline', 'dates', 'ui', 'screens', 'App']) {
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
  pending.length = 0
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
async function connected() {
  const email = require('node:crypto').randomUUID() + '@example.org'
  const password = require('node:crypto').randomUUID()
  assert.match(process.env.EXPO_PUBLIC_API_URL, /^http:\/\/127\.0\.0\.1:\d+\/api$/)
  await render(11, { email, name: 'Teste', business: 'Nova', passSignup: password, accepted: true }).Cadastrar()
  assert.equal(state[0].at(-1), 14)
  const token = state[11].token
  try {
    assert.deepEqual(state[4], [])
    render(23, { itemName: 'Mesa', unit: 'un' }).Continuar()
    render(24, { price: '50' }).Continuar()
    render(25, { qty: '3' }).Salvar()
    render(26)
    pending.forEach(fn => fn())
    for (let i = 0; state[12] && i < 300; i++) await new Promise(resolve => setTimeout(resolve, 10))
    await modules['./offline'].sync(state[11])
    assert.equal(modules['./offline'].read(state[11].id).revision, 1)
    state.length = 0
    await render(5, { login: email, password }).Entrar()
    assert.equal(state[0].at(-1), 18)
    assert.equal(state[4][0].name, 'Mesa')
    assert.equal(state[4][0].qty, 3)
    render(18)
    pending.forEach(fn => fn())
    for (let i = 0; state[12] && i < 300; i++) await new Promise(resolve => setTimeout(resolve, 10))
    await modules['./offline'].sync(state[11])
    assert.equal(modules['./offline'].read(state[11].id).revision, 1)
    const storage = modules['./offline']
    const api = modules['./api']
    const online = api.request
    api.request = async () => { throw new Error('offline') }
    render(18)['Nova venda']()
    render(46).Continuar()
    render(48, { product: 'Mesa', count: 1 }).Continuar()
    render(50, { payment: 'Pix' }).Continuar()
    render(52)['Confirmar venda']()
    render(53)
    pending.forEach(fn => fn())
    try {
      await assert.rejects(storage.sync(state[11]), /offline/)
    } finally {
      api.request = online
    }
    const resumed = await storage.resume()
    assert.equal(JSON.parse(resumed.row.snapshot).items[0].qty, 2)
    assert.equal((await online('/company', token)).payload.items[0].qty, 3)
    await storage.sync(resumed.auth)
    const remote = await online('/company', token)
    assert.equal(remote.payload.items[0].qty, 2)
    assert.equal(remote.payload.sales.length, 1)
    assert.deepEqual(await online('/company?since=2', token), { revision: 2 })
    console.log('OK cadastro, login, venda offline e reconexão SQLite → API → MySQL')
  } finally {
    await modules['./api'].request('/auth/me', token, null, 'DELETE')
  }
}
if (process.argv.includes('--connected')) {
  connected().catch(e => { console.error(e); process.exitCode = 1 })
} else {
render(5)
assert.deepEqual(state[4], [])
assert.deepEqual(state[6], [])
state[10] = { name: 'Teste', business: 'Teste' }
state[5] = [{ name: 'Cliente' }]
render(23, { itemName: 'Produto', unit: 'un' }).Continuar()
render(24, { price: '12' }).Continuar()
render(25, { qty: '4' }).Salvar()
render(18)['Nova venda']()
render(46).Continuar()
render(48, { product: 'Produto', count: 2 }).Continuar()
render(50, { payment: 'Pix' }).Continuar()
render(52)['Confirmar venda']()
assert.equal(state[0].at(-1), 53)
assert.equal(state[4][0].qty, 2)
render(53)
render(20, { id: state[4][0].id })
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
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24,
  25, 26, 27, 29, 30, 31, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 44, 46, 48,
  50, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 66, 67, 73, 75, 76,
  77, 78, 79, 80, 81, 83, 84, 85, 86, 87, 91, 92, 93, 94, 95, 96, 97, 98, 99,
]
for (const p of pages)
  render(p, { person: state[5][0], bill: ['Teste', 15, '01/01'] })
console.log('OK', pages.length, 'rotas, cadastro de produto, venda, estoque e produção')
async function device() {
  state.length = 0
  await render(6, { name: 'Ana', business: 'Loja' })['Criar empresa local']()
  assert.equal(state[0].at(-1), 18)
  render(23, { itemName: 'Mesa', unit: 'un', itemPhoto: { uri: 'data:image/jpeg;base64,AAAA' } }).Continuar()
  render(24, { price: '50' }).Continuar()
  render(25, { qty: '3' }).Salvar()
  render(26)
  pending.forEach(fn => fn())
  render(18)['Nova venda']()
  render(46).Continuar()
  render(48, { product: 'Mesa', count: 1 }).Continuar()
  render(50, { payment: 'Pix' }).Continuar()
  render(52)['Confirmar venda']()
  render(53)
  pending.forEach(fn => fn())
  state.length = 0
  const { row } = await modules['./offline'].resume()
  const data = JSON.parse(row.snapshot)
  assert.equal(data.sales.length, 1)
  assert.equal(data.items[0].qty, 2)
  assert.equal(data.items[0].photo.uri, 'data:image/jpeg;base64,AAAA')
  console.log('OK empresa, foto, venda e estoque locais sem API')
}
device().catch(e => { console.error(e); process.exitCode = 1 })
}
