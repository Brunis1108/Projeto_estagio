// Adaptador dos métodos nativos usados pelo app para SQLite real no Node 22.
const { DatabaseSync } = require('node:sqlite')
const { mkdtempSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')
const folder = mkdtempSync(join(tmpdir(), 'decora-tests-'))
let db
const keys = new Map()
function close() {
  db?.close()
  db = null
}
process.on('exit', () => {
  close()
  rmSync(folder, { recursive: true, force: true })
})
module.exports = {
  close,
  'expo-secure-store': {
    async setItemAsync(k, v) { keys.set(k, v) },
    async getItemAsync(k) { return keys.get(k) },
    async deleteItemAsync(k) { keys.delete(k) },
  },
  'expo-sqlite': {
    openDatabaseSync(name) {
      db = new DatabaseSync(join(folder, name))
      return {
        execSync: sql => db.exec(sql),
        runSync: (sql, ...params) => db.prepare(sql).run(...params),
        getFirstSync: (sql, ...params) => db.prepare(sql).get(...params),
      }
    },
  },
}
