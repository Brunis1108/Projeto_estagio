const assert = require('node:assert/strict')
const babel = require('@babel/core')
const native = require('./testStorage.cjs')
const code = babel.transformFileSync('offline.js', {
  babelrc: false, configFile: false, plugins: ['@babel/plugin-transform-modules-commonjs'],
}).code
let server = { revision: 0, payload: null }
let mode = 'offline'
let calls = 0
async function request(path, token, body) {
  calls++
  assert.equal(token, 'session')
  if (mode === 'offline') throw new Error('offline')
  if (mode === 'expired') throw Object.assign(new Error('expired'), { status: 401 })
  if (!body) return server
  if (body.revision !== server.revision)
    throw Object.assign(new Error('conflict'), { status: 409 })
  server = { revision: server.revision + 1, payload: body.payload }
  if (mode === 'lost') throw new Error('lost')
  return { revision: server.revision }
}
function start() {
  native.close()
  const exports = {}
  new Function('require', 'exports', code)(id => id === './api' ? { request } : native[id], exports)
  return exports
}
async function test() {
  let storage = start()
  const auth = { id: 'A', token: 'session' }
  const snapshot = n => JSON.stringify({ items: [{ qty: n }], sales: [], settings: {} })
  storage.create('A', { name: 'Empresa A' }, JSON.parse(snapshot(0)))
  storage.create('B', { name: 'Empresa B' }, JSON.parse(snapshot(0)))
  await storage.remember(auth)
  storage.save('A', snapshot(3))
  await assert.rejects(storage.sync(auth), /offline/)
  storage = start()
  const restored = await storage.resume()
  assert.deepEqual(restored.auth, auth)
  assert.equal(restored.row.snapshot, snapshot(3))
  assert.equal(storage.read('B').snapshot, snapshot(0))
  assert(storage.pending(restored.row))
  mode = 'lost'
  await assert.rejects(storage.sync(auth), /lost/)
  storage.save('A', snapshot(5))
  storage = start()
  mode = 'online'
  const first = storage.sync(auth)
  assert.equal(storage.sync(auth), first)
  storage.save('A', snapshot(7))
  assert.equal((await first).state, 'ok')
  assert.deepEqual(server.payload, JSON.parse(snapshot(7)))
  assert.equal(server.revision, 2)
  assert(!storage.pending(storage.read('A')))
  mode = 'expired'
  storage.save('A', snapshot(9))
  await assert.rejects(storage.sync(auth), { status: 401 })
  assert.equal((await storage.resume()).row.snapshot, snapshot(9))
  mode = 'online'
  server = { revision: 3, payload: JSON.parse(snapshot(12)) }
  const conflict = await storage.sync(auth)
  assert.equal(conflict.state, 'conflict')
  assert.equal(storage.read('A').snapshot, snapshot(9))
  storage.resolve('A', conflict.remote, true)
  await storage.sync(auth)
  assert.equal(server.payload.items[0].qty, 9)
  server = { revision: 5, payload: JSON.parse(snapshot(14)) }
  const newer = await storage.sync(auth)
  assert.equal(newer.state, 'newer')
  storage.resolve('A', newer.remote, false)
  assert.equal(storage.read('A').snapshot, snapshot(14))
  await storage.forget()
  assert.equal(await storage.resume(), null)
  assert.equal(storage.read('A').snapshot, snapshot(14))
  const before = calls
  await storage.sync({ id: storage.localId })
  assert.equal(calls, before)
  console.log('OK SQLite reaberto, isolamento, envio interrompido, edição simultânea, expiração e conflitos')
}
test().catch(e => { console.error(e); process.exitCode = 1 })
