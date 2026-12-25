import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const read = path => readFileSync(path, 'utf8').trim().replaceAll('\r\n', '\n')
const modules = [
  'storage', 'lz4-bg3', 'skyrim', 'journal', 'art', 'disco-zip', 'legacy',
  'progress', 'games', 'landscape', 'overview', 'interface', 'map-snow'
]
const catalog = JSON.parse(read('src/catalog.json'))
const layout = read('src/layout.html').replace('/* CSS */', () => read('src/style.css'))
const license = read('vendor/fzstd-LICENSE.txt')
const common = modules.map(name => read('src/' + name + '.js'))
const windows = process.argv.includes('--windows')
const target = windows ? 'windows' : 'browser'
const js = [
  'const isNative = ' + windows,
  read('vendor/fzstd.js'),
  'const catalog = ' + JSON.stringify(catalog).replaceAll('<', '\\u003c'),
  ...common,
  read('src/' + target + '.js'),
  'weather()'
].join(';\n')
if (/<\/script/i.test(js)) throw Error('Unexpected closing script tag')
const html = layout
  .replace('<!-- DIALOG -->', () => read('src/' + target + '.html'))
  .replace('/* JS */', () => js)
  .replace('</body>', () => '<!-- ' + license + ' -->\n</body>')
if (windows) mkdirSync('build', { recursive: true })
const file = windows ? 'build/app.html' : 'Dovatrack.html'
writeFileSync(file, html + '\n')
console.log('Built ' + file)
