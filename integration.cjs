const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const babel = require('@babel/core')
const api = {}
new Function('exports', '__DEV__', babel.transformFileSync('api.js', {
  babelrc: false, configFile: false, plugins: ['@babel/plugin-transform-modules-commonjs'],
}).code)(api, true)
const { request } = api

async function test() {
  assert.match(process.env.EXPO_PUBLIC_API_URL, /^http:\/\/127\.0\.0\.1:\d+\/api$/)
  const accounts = []
  async function create() {
    const body = { name: 'Teste', business_name: 'Loja', email: randomUUID() + '@example.org',
      accepted_terms: true, password: randomUUID() }
    const account = await request('/auth/register', null, body)
    accounts.push(account.token)
    assert.equal(account.user.business_name, 'Loja')
    return { ...account, body }
  }
  try {
    await assert.rejects(request('/company'), { status: 401 })
    const a = await create()
    const b = await create()
    const read = token => request('/company', token)
    assert.equal((await read(a.token)).payload, null)
    const payload = { items: [{ id: 1, name: 'Peça', price: 20, qty: 4, cost: 5, min: 1 }],
      settings: {}, people: [], entries: [], production: [], history: [], sales: [] }
    const write = revision => request('/company', a.token, { revision, payload }, 'PUT')
    assert.equal((await write(0)).revision, 1)
    await assert.rejects(write(0), { status: 409 })
    payload.items[0].qty--
    payload.sales.push({ cart: [{ ...payload.items[0], count: 1 }] })
    const results = await Promise.allSettled([write(1), write(1)])
    assert.equal(results.filter(x => x.reason?.status === 409).length, 1)
    const { token } = await request('/auth/login', null, { login: a.body.email, password: a.body.password })
    assert.deepEqual((await read(token)).payload, payload)
    assert.equal((await read(b.token)).payload, null)
    await request('/auth/me', token, { city: 'Salvador', state: 'BA' }, 'PUT')
    assert.equal((await request('/auth/me', token)).user.city, 'Salvador')
    console.log('OK: autenticação, isolamento, persistência, conflito e perfil')
  } finally {
    for (const token of accounts) await request('/auth/me', token, null, 'DELETE')
  }
}
test().catch(error => { console.error(error); process.exitCode = 1 })
