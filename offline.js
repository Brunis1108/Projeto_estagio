import { openDatabaseSync } from 'expo-sqlite'
import * as SecureStore from 'expo-secure-store'
import { request } from './api'

const key = 'decora.active.v1'
export const localId = 'device'
let database
function db() {
  if (!database) {
    const connection = openDatabaseSync('decora.db')
    connection.execSync(`
      PRAGMA journal_mode=WAL;
      PRAGMA synchronous=FULL;
      CREATE TABLE IF NOT EXISTS companies (
        id TEXT PRIMARY KEY, profile TEXT NOT NULL, snapshot TEXT NOT NULL,
        revision INTEGER NOT NULL, version INTEGER NOT NULL DEFAULT 0,
        ack INTEGER NOT NULL DEFAULT 0, flight TEXT, sent INTEGER,
        synced INTEGER
      );
    `)
    database = connection
  }
  return database
}

export const remember = auth => SecureStore.setItemAsync(key, JSON.stringify(auth))
export const forget = () => SecureStore.deleteItemAsync(key)
export async function resume() {
  const value = await SecureStore.getItemAsync(key)
  if (!value) return null
  const auth = JSON.parse(value)
  const row = read(auth.id)
  return row ? { auth, row } : null
}
export function read(id) {
  return db().getFirstSync('SELECT * FROM companies WHERE id=?', id)
}
export function create(id, profile, payload, revision = 0) {
  db().runSync('INSERT INTO companies(id,profile,snapshot,revision) VALUES(?,?,?,?)',
    id, JSON.stringify(profile), JSON.stringify(payload), revision)
  return read(id)
}
export function saveProfile(id, profile) {
  db().runSync('UPDATE companies SET profile=? WHERE id=?', JSON.stringify(profile), id)
}
export function remove(id) {
  db().runSync('DELETE FROM companies WHERE id=?', id)
}
export function save(id, snapshot) {
  // O mesmo commit guarda as operações e marca a versão como pendente.
  const result = db().runSync(
    'UPDATE companies SET snapshot=?, version=version+1 WHERE id=?', snapshot, id)
  if (!result.changes) throw new Error('Empresa local indisponível.')
}
export function hasChanges(id) {
  return !!db().getFirstSync('SELECT 1 FROM companies WHERE id=? AND version<>ack', id)
}
export function pending(row) {
  return row.id !== localId && row.version !== row.ack
}

function equal(a, b) {
  if (a === b) return true
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false
  const keys = Object.keys(a)
  return Array.isArray(a) === Array.isArray(b) && keys.length === Object.keys(b).length &&
    keys.every(k => Object.prototype.hasOwnProperty.call(b, k) && equal(a[k], b[k]))
}

// O usuário escolhe explicitamente qual cópia manter quando duas versões divergem.
export function resolve(id, remote, keepLocal) {
  if (keepLocal) {
    db().runSync('UPDATE companies SET revision=?,flight=NULL,sent=NULL WHERE id=?',
      remote.revision, id)
  } else {
    db().runSync(
      'UPDATE companies SET snapshot=?,revision=?,ack=version,flight=NULL,sent=NULL,synced=? WHERE id=?',
      JSON.stringify(remote.payload), remote.revision, Date.now(), id)
  }
}

// Uma única transmissão por empresa. A versão em voo sobrevive inclusive a um
// encerramento entre o commit do servidor e a confirmação no celular.
const jobs = new Map()
export function sync(auth) {
  if (auth.id === localId) return Promise.resolve({ state: 'local' })
  if (jobs.has(auth.id)) return jobs.get(auth.id)
  const job = exchange(auth).finally(() => jobs.delete(auth.id))
  jobs.set(auth.id, job)
  return job
}

async function exchange({ id, token }) {
  let row = read(id)
  while (pending(row)) {
    if (row.flight === null) {
      db().runSync('UPDATE companies SET flight=snapshot,sent=version WHERE id=?', id)
      row = read(id)
    }
    const payload = JSON.parse(row.flight)
    let reply
    try {
      reply = await request('/company', token, { revision: row.revision, payload }, 'PUT')
    } catch (error) {
      if (error.status === 409) {
        reply = await request('/company', token)
        if (!equal(reply.payload, payload)) return { state: 'conflict', remote: reply }
      } else {
        // Dados recusados podem ser corrigidos localmente antes da nova tentativa.
        if ([413, 422].includes(error.status))
          db().runSync('UPDATE companies SET flight=NULL,sent=NULL WHERE id=?', id)
        throw error
      }
    }
    db().runSync(
      'UPDATE companies SET revision=?,ack=sent,flight=NULL,sent=NULL,synced=? WHERE id=? AND sent=?',
      reply.revision, Date.now(), id, row.sent)
    row = read(id)
    if (!row) return { state: 'closed' }
  }
  const remote = await request('/company?since=' + row.revision, token)
  const latest = read(id)
  if (!latest) return { state: 'closed' }
  if (pending(latest)) return { state: 'pending' }
  if (remote.revision > latest.revision && remote.payload) return { state: 'newer', remote }
  db().runSync('UPDATE companies SET synced=? WHERE id=?', Date.now(), id)
  return { state: 'ok' }
}
