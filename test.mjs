import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const noop = () => {}
function element() {
  return {
    style: { setProperty: noop }, dataset: {}, value: '', selectedIndex: 0,
    setAttribute: noop, classList: { toggle: noop }, addEventListener: noop,
    querySelector: element, querySelectorAll: () => [], getContext: noop,
    insertAdjacentHTML: noop, animate: noop
  }
}

const expected = { sk: 665, bg: 176, cp: 303, wi: 345, de: 173 }
for (const path of ['Dovatrack.html', 'build/app.html']) {
  const html = readFileSync(path, 'utf8')
  const script = html.split('<script>')[1].split('</script>')[0]
  const nodes = {}
  const localStorage = {
    unrelated: 'external data',
    getItem(key) { return this[key] ?? null },
    setItem(key, value) { this[key] = String(value) },
    removeItem(key) { delete this[key] }
  }
  const context = vm.createContext({
    localStorage, TextDecoder, TextEncoder, console, performance,
    document: { body: element(), querySelector: key => nodes[key] ??= element(), addEventListener: noop },
    chrome: { webview: { postMessage: noop, addEventListener: noop } },
    self: {}, window: { addEventListener: noop }, setInterval: noop,
    ResizeObserver: class { observe() {} }, matchMedia: () => ({ matches: false }),
    requestAnimationFrame: noop, cancelAnimationFrame: noop, innerWidth: 1280, innerHeight: 720
  })
  const run = code => vm.runInContext(code, context, { filename: path })
  run(script)
  assert.equal(run('JSON.stringify(storage.exportData())'), '{}')
  for (const [key, count] of Object.entries(expected)) {
    run("id='" + key + "';screenGame()")
    assert.equal(run('profileName'), 'Игрок')
    assert.equal(run('total(items)'), count)
    assert.equal(run('score(items)'), 0)
    assert.equal(run('items.some(excluded)'), false)
    assert.equal(run('data[id].rows.some(a=>a.s!==0 || a.custom)'), false)
    assert.equal(run('!!data[id].time'), false)
    run('for (cat=0;cat<cats.length;cat++) render();cat=0;render()')
  }
  run("storage.setItem('de:example','note')")
  assert.equal(run('JSON.stringify(storage.exportData())'), '{"de:example":"note"}')
  console.log(path + ' OK • five empty games, categories rendered, isolated exports')
}
