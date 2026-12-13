import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import vm from 'node:vm'
import { getSkinDirectories } from '../plugin/discover-skins.mjs'

const source = await readFile(new URL('../plugin/client.js', import.meta.url), 'utf8')
const motionCss = await readFile(new URL('../plugin/motion.css', import.meta.url), 'utf8')
const catalog = await Promise.all((await getSkinDirectories()).map(async (dir) => ({
  listing: JSON.parse(await readFile(join(dir, 'skin.json'), 'utf8')),
  css: await readFile(join(dir, 'skin.css'), 'utf8'),
  motion: await readFile(join(dir, 'motion.svg'), 'base64').catch(error => {
    if (error.code !== 'ENOENT') throw error
  }),
})))
catalog.sort((a, b) => a.listing.order - b.listing.order)

const styles = new Set()
const layers = new Map()
const storage = new Map()
const storageListeners = new Set()
const document = {
  body: { dataset: {} },
  head: { appendChild(tag) { styles.add(tag) } },
  createElement(name) {
    assert.equal(name, 'style')
    return { dataset: {}, remove() { styles.delete(this) } }
  },
}
let registration
vm.runInNewContext(source, {
  document,
  window: {
    __ModuleLoader__: { load(value) { registration = value } },
    localStorage: {
      getItem(key) { return storage.get(key) ?? null },
      setItem(key, value) { storage.set(key, value) },
    },
    addEventListener(name, fn) { assert.equal(name, 'storage'); storageListeners.add(fn) },
    removeEventListener(name, fn) { assert.equal(name, 'storage'); storageListeners.delete(fn) },
  },
}, { filename: 'plugin/client.js' })
assert.equal(registration.id, 'dsh-skin-com')
const plugin = registration.factory((name) => {
  assert.equal(name, 'react')
  return {
    createElement(type, props, ...children) { return { type, props, children } },
    useSyncExternalStore(_subscribe, snapshot) { return snapshot() },
  }
})
assert.equal(plugin.name, 'dsh-skin-com')
assert.deepEqual([...plugin.inject], ['theme', 'slots', 'locale'])

function activate(locale = 'zh-CN') {
  const disposers = []
  let colorScheme = 'light'
  let picker
  plugin.apply({
    effect(setup) { disposers.push(setup()) },
    slots: {
      inject(slot, setup) { assert.equal(slot, 'plugins.bundle.config'); setup() },
      register(options, component) {
        assert.equal(options.name, 'plugins.bundle.config')
        assert.equal(options.key, 'dsh-skin-com')
        picker = component
      },
    },
    locale: { getSnapshot: () => ({ active: locale }) },
    theme: {
      getTheme: () => ({ active: { colorScheme } }),
      overrideTokens(source, tokens) {
        layers.set(source, tokens)
        return () => { if (layers.get(source) === tokens) layers.delete(source) }
      },
    },
  })
  const groups = () => picker().children.filter(child => child.props?.['data-group'])
  const controls = () => picker().children.find(child => child.props?.className === 'dsh-skin-motion').children[1]
  const cards = () => groups().flatMap((group) => {
    const grid = group.children[1]
    assert.equal(grid.props.role, 'group')
    assert.ok(grid.children.every((card) => card.type === 'button'))
    return grid.children
  })
  return {
    motion() {
      const pressed = controls().children.filter(button => button.props['aria-pressed'])
      assert.equal(pressed.length, 1)
      return pressed[0].props['data-motion']
    },
    motionTitle() { return controls().props['aria-label'] },
    setMotion(level) { controls().children.find(button => button.props['data-motion'] === level).props.onClick() },
    groupTitles() { return groups().map((group) => group.children[0].children[0].children[0]) },
    names() { return cards().map((card) => card.children[1].children[0].children[0]) },
    setAppearance(scheme) { colorScheme = scheme },
    previewBackground(id) {
      const { type, props } = cards().find((card) => card.props['data-theme'] === id).children[0]
      return type(props).props.style['--mini-bg']
    },
    selected() {
      const pressed = cards().filter((card) => card.props['aria-pressed'])
      assert.equal(pressed.length, 1)
      return pressed[0].props['data-theme']
    },
    choose(value) { cards().find((card) => card.props['data-theme'] === value).props.onClick() },
    close() { for (const dispose of disposers.reverse()) dispose() },
  }
}

function checkOriginal(marker) {
  assert.equal(document.body.dataset.dshSkin, marker)
  assert.equal(styles.size, 0)
  assert.equal(layers.size, 0)
}

function checkTheme({ listing, css, motion }) {
  assert.equal(document.body.dataset.dshSkin, listing.slug)
  assert.equal(styles.size, 1)
  const style = [...styles][0].textContent
  assert.ok(style.startsWith(css))
  if (listing.motion) {
    assert.ok(motion && style.includes(`--skin-motion: url("data:image/svg+xml;base64,${motion}")`))
    assert.ok(style.includes(motionCss.trim()))
  }
  assert.match(style.slice(css.length), /_composerStack.*data-trigger-menu.*role="listbox"/)
  assert.equal(layers.size, 1)
  const base = layers.get('dsh-skin-com')['--dsw-alias-bg-base']
  assert.deepEqual({ ...base }, { light: listing.colors[0], dark: listing.dark?.colors[0] ?? listing.colors[0] })
}

let active = activate()
checkOriginal()
assert.equal(active.motion(), 'gentle')
assert.equal(active.motionTitle(), '皮肤动效')
assert.equal(active.selected(), '')
assert.equal(active.previewBackground(''), '#FFFFFF')
assert.deepEqual(active.groupTitles(), ['经典风格', '特色形象'])
assert.deepEqual(
  active.names(),
  [
    '原生外观',
    ...catalog.filter(({ listing }) => listing.category !== 'featured').map(({ listing }) => listing.nameZh),
    ...catalog.filter(({ listing }) => listing.category === 'featured').map(({ listing }) => listing.nameZh),
  ],
)

for (const theme of catalog) {
  active.choose(theme.listing.slug)
  assert.equal(active.selected(), theme.listing.slug)
  checkTheme(theme)
  if (!theme.listing.motion) continue
  const style = [...styles][0]
  const tokens = layers.get('dsh-skin-com')
  assert.match(style.textContent, /--skin-mark: url/)
  assert.equal(style.textContent.includes('@keyframes dsh-bob'), !!theme.listing.sidebarArtwork)
  assert.ok(!style.textContent.includes('[data-sending]'))
  active.setMotion('rich')
  assert.equal(active.motion(), 'rich')
  assert.match(style.textContent, /\[data-sending\]/)
  active.setMotion('off')
  assert.equal(active.motion(), 'off')
  assert.doesNotMatch(style.textContent, /@keyframes dsh-|\[data-chat-running\]/)
  assert.equal(layers.get('dsh-skin-com'), tokens)
  active.setMotion('gentle')
  checkTheme(theme)
}

active.setAppearance('dark')
assert.equal(active.previewBackground(''), '#151517')
for (const { listing } of catalog) {
  assert.equal(active.previewBackground(listing.slug), listing.dark?.colors[0] ?? listing.colors[0])
}
checkTheme(catalog.at(-1))
active.setAppearance('light')
assert.equal(active.previewBackground(''), '#FFFFFF')
for (const { listing } of catalog) {
  assert.equal(active.previewBackground(listing.slug), listing.colors[0])
}

active.setMotion('rich')
active.close()
checkOriginal()
assert.equal(storageListeners.size, 0)

active = activate('en')
assert.equal(active.motionTitle(), 'Skin motion')
assert.equal(active.motion(), 'rich')
storage.set('dsh-skin.motion', 'off')
for (const listener of storageListeners) listener({ key: 'dsh-skin.motion' })
assert.equal(active.motion(), 'off')
storage.set('dsh-skin.motion', 'unknown')
for (const listener of storageListeners) listener({ key: 'dsh-skin.motion' })
assert.equal(active.motion(), 'gentle')
checkTheme(catalog.at(-1))
assert.equal(active.selected(), catalog.at(-1).listing.slug)
assert.deepEqual(active.groupTitles(), ['Classic Styles', 'Featured Worlds'])
assert.deepEqual(
  active.names(),
  [
    'Original appearance',
    ...catalog.filter(({ listing }) => listing.category !== 'featured').map(({ listing }) => listing.name),
    ...catalog.filter(({ listing }) => listing.category === 'featured').map(({ listing }) => listing.name),
  ],
)

storage.set('dsh-skin.theme', catalog[0].listing.slug)
for (const listener of storageListeners) listener({ key: 'dsh-skin.theme' })
checkTheme(catalog[0])
assert.equal(active.selected(), catalog[0].listing.slug)
active.choose('')
checkOriginal()
assert.equal(active.selected(), '')
active.close()

storage.set('dsh-skin.theme', 'missing-theme')
document.body.dataset.dshSkin = 'existing-theme'
active = activate()
checkOriginal('existing-theme')
active.choose(catalog[0].listing.slug)
active.close()
checkOriginal('existing-theme')

console.log('Theme selection, appearance cleanup, localization and persisted preferences passed.')
