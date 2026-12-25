// Only Dovatrack values in this namespace belong in a backup.
const storage = {
  prefix: 'dovatrack.public.v1:',
  getItem(key) { return localStorage.getItem(this.prefix + key) },
  setItem(key, value) { localStorage.setItem(this.prefix + key, value) },
  removeItem(key) { localStorage.removeItem(this.prefix + key) },
  exportData() {
    return Object.fromEntries(Object.keys(localStorage)
      .filter(key => key.startsWith(this.prefix))
      .map(key => [key.slice(this.prefix.length), localStorage.getItem(key)]))
  }
}
for (const key of ['game', 'safe', 'snow']) {
  Object.defineProperty(storage, key, {
    get() { return this.getItem(key) },
    set(value) { this.setItem(key, value) }
  })
}
