// Wrapped by build.mjs with the package ID and built-in themes.
const { createElement, useSyncExternalStore } = require('react')

const inject = ['theme', 'slots', 'locale']
const CONFIG_SLOT = 'plugins.bundle.config'
const STORAGE_KEY = 'dsh-skin.theme'
const MOTION_KEY = 'dsh-skin.motion'
const MOTION_LEVELS = ['off', 'gentle', 'rich']
const ORIGINAL = ''
const ORIGINAL_LIGHT = {
  id: ORIGINAL,
  name: 'Original appearance',
  nameZh: '原生外观',
  colors: ['#FFFFFF', '#20242B', '#4D6BFE'],
  preview: { layer: '#F5F7FA', surface: '#FFFFFF', line: '#DEE3EA', muted: '#737D8C', radius: 14, cardRadius: 24 },
}
const ORIGINAL_DARK = {
  ...ORIGINAL_LIGHT,
  colors: ['#151517', '#F9FAFB', '#7095FF'],
  preview: { ...ORIGINAL_LIGHT.preview, layer: '#1D1E22', surface: '#232324', line: '#3B3D44', muted: '#9CA3AF' },
}

const themesById = new Map(THEMES.map((theme) => [theme.id, theme]))

function ThemeThumbnail({ theme, dark }) {
  const palette = (dark && theme.dark) || theme
  const [background, ink, accent] = palette.colors
  const { layer, surface, line, muted, radius = 3, cardRadius = 4 } = { ...theme.preview, ...palette.preview }
  return createElement('span', {
    className: 'dsh-skin-thumbnail',
    'data-has-artwork': theme.artwork ? 'true' : undefined,
    'aria-hidden': true,
    style: {
      '--mini-bg': background,
      '--mini-ink': ink,
      '--mini-accent': accent,
      '--mini-layer': layer,
      '--mini-surface': surface,
      '--mini-line': line,
      '--mini-muted': muted,
      '--mini-radius': `${radius / 2}px`,
      '--mini-card-radius': `${cardRadius / 2}px`,
      ...(palette.preview.sidebarButton && { '--mini-sidebar-button': palette.preview.sidebarButton }),
      ...(theme.artwork && { '--mini-artwork': `url("${theme.artwork}")` }),
    },
  },
  createElement('span', { className: 'dsh-skin-thumbnail-sidebar' },
    createElement('b'), createElement('i'), createElement('i'), createElement('i'),
  ),
  createElement('span', { className: 'dsh-skin-thumbnail-workspace' },
    createElement('span', { className: 'dsh-skin-thumbnail-title' }, theme.artwork ? null : 'Aa'),
    createElement('span', { className: 'dsh-skin-thumbnail-composer' }, createElement('i')),
  ))
}

function normalize(value) {
  return themesById.has(value) ? value : ORIGINAL
}

function readPreference(key) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function writePreference(key, value) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Keep this window's selection when storage is unavailable.
  }
}

function storedMotion() {
  const value = readPreference(MOTION_KEY)
  return MOTION_LEVELS.includes(value) ? value : 'gentle'
}

function applyTheme(ctx, theme, level) {
  // Share the DOM stack with older single-theme plugins while users migrate.
  const key = Symbol.for('dsh-skin.active-layers.v1')
  const state = document[key] ??= {
    previous: document.body.dataset.dshSkin,
    layers: [],
  }
  const layer = { id: theme.id }
  const style = document.createElement('style')
  style.dataset.plugin = PACKAGE_ID
  style.dataset.pluginCss = PACKAGE_ID + '/skin.css'
  const artwork = [
    theme.motion && `--skin-motion: url("${theme.motion}");`,
    theme.artwork && `--skin-artwork: url("${theme.artwork}");`,
    theme.sidebarArtwork && `--skin-sidebar-artwork: url("${theme.sidebarArtwork}");`,
  ].filter(Boolean)
  const base = theme.css + "\n" + SURFACE_CSS + (artwork.length
    ? `\nbody[data-dsh-skin="${theme.id}"] { ${artwork.join(' ')} }\n` : '')
  function setMotion(value) {
    const enabled = theme.motion && value !== 'off'
    style.textContent = base + (enabled ? "\n" + MOTION_CSS : '') +
      (enabled && theme.sidebarArtwork ? "\n" + COMPANION_CSS : '') +
      (enabled && value === 'rich' ? "\n" + RICH_CSS : '')
  }
  setMotion(level)

  const restoreTokens = ctx.theme.overrideTokens(PACKAGE_ID, theme.tokens)
  state.layers.push(layer)
  document.body.dataset.dshSkin = theme.id
  document.head.appendChild(style)

  function dispose() {
    style.remove()
    restoreTokens()
    const index = state.layers.indexOf(layer)
    if (index < 0) return
    state.layers.splice(index, 1)
    const active = state.layers.at(-1)?.id ?? state.previous
    if (active === undefined) delete document.body.dataset.dshSkin
    else document.body.dataset.dshSkin = active
    if (state.layers.length === 0) delete document[key]
  }
  return { dispose, setMotion }
}

function apply(ctx) {
  let selected = ORIGINAL
  let motion = storedMotion()
  let activeTheme
  const listeners = new Set()
  const subscribe = (listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }
  const getSelected = () => selected
  const getMotion = () => motion
  const subscribeLocale = (listener) => ctx.locale.subscribe(listener)
  const getLocale = () => ctx.locale.getSnapshot().active
  const subscribeAppearance = (listener) => ctx.on('theme/change', listener)
  const getAppearance = () => ctx.theme.getTheme().active.colorScheme

  function switchTheme(id, level = motion) {
    const next = normalize(id)
    if (next === selected && level === motion) return
    if (next === selected) {
      activeTheme?.setMotion(level)
    } else {
      const theme = themesById.get(next)
      activeTheme?.dispose()
      activeTheme = theme ? applyTheme(ctx, theme, level) : undefined
    }
    motion = level
    selected = next
    for (const listener of listeners) listener()
  }

  function selectTheme(id) {
    switchTheme(id)
    writePreference(STORAGE_KEY, selected)
  }

  function selectMotion(level) {
    switchTheme(selected, level)
    writePreference(MOTION_KEY, level)
  }

  function ThemePicker() {
    const value = useSyncExternalStore(subscribe, getSelected)
    const level = useSyncExternalStore(subscribe, getMotion)
    const chinese = useSyncExternalStore(subscribeLocale, getLocale).toLowerCase().startsWith('zh')
    const dark = useSyncExternalStore(subscribeAppearance, getAppearance) === 'dark'
    const original = dark ? ORIGINAL_DARK : ORIGINAL_LIGHT
    const motionTitle = chinese ? '皮肤动效' : 'Skin motion'
    const labels = chinese ? ['关闭', '轻柔', '丰富'] : ['Off', 'Gentle', 'Rich']
    const hints = chinese
      ? ['关闭皮肤动画，保留静态插画。', '新会话和回复图标会动，部分主题还有侧栏和印章互动。', '额外开启主图淡入、侧栏微光和发送光圈。']
      : ['Keep the static artwork.', 'Animate the welcome screen and reply icon, plus sidebar art and seals where available.', 'Add a fade-in, sidebar glow and send ripple.']
    const classicThemes = THEMES.filter((theme) => theme.category !== 'featured')
    const featuredThemes = THEMES.filter((theme) => theme.category === 'featured')
    const groups = [
      {
        key: 'classic',
        title: chinese ? '经典风格' : 'Classic Styles',
        count: classicThemes.length,
        choices: [original, ...classicThemes],
      },
      ...(featuredThemes.length > 0
        ? [{
            key: 'featured',
            title: chinese ? '特色形象' : 'Featured Worlds',
            count: featuredThemes.length,
            choices: featuredThemes,
          }]
        : []),
    ]
    const renderCard = (theme) => createElement('button', {
      key: theme.id,
      type: 'button',
      'data-theme': theme.id,
      'aria-pressed': theme.id === value,
      onClick: () => selectTheme(theme.id),
    },
    createElement(ThemeThumbnail, { theme, dark }),
    createElement('span', { className: 'dsh-skin-picker-caption' },
      createElement('span', null, chinese ? theme.nameZh : theme.name),
      createElement('span', { className: 'dsh-skin-picker-check', 'aria-hidden': true }),
    ))
    return createElement('section', { className: 'dsh-skin-picker' },
      createElement('style', null, PICKER_CSS),
      createElement('div', { className: 'dsh-skin-motion' },
        createElement('div', null,
          createElement('h3', null, motionTitle),
          createElement('small', null, hints[MOTION_LEVELS.indexOf(level)]),
          createElement('small', { className: 'dsh-skin-reduced' },
            chinese ? '系统已开启减少动态效果，皮肤动效已暂停。' : 'System reduced motion is on. Skin motion is paused.'),
        ),
        createElement('div', { role: 'group', 'aria-label': motionTitle },
          ...MOTION_LEVELS.map((id, i) => createElement('button', {
            key: id, type: 'button', 'aria-pressed': level === id,
            'data-motion': id, title: hints[i], onClick: () => selectMotion(id),
          }, labels[i])),
        ),
      ),
      ...groups.map((group) => createElement('div', {
        key: group.key,
        className: 'dsh-skin-picker-group',
        'data-group': group.key,
      },
      createElement('div', { className: 'dsh-skin-picker-heading' },
        createElement('h3', null, group.title),
        createElement('span', { className: 'dsh-skin-picker-count' }, String(group.count)),
      ),
      createElement('div', { className: 'dsh-skin-picker-grid', role: 'group', 'aria-label': group.title },
        ...group.choices.map(renderCard),
      ))),
    )
  }

  ctx.effect(() => {
    switchTheme(readPreference(STORAGE_KEY), storedMotion())
    const syncTheme = (event) => {
      if (event.key === STORAGE_KEY || event.key === MOTION_KEY || event.key === null) {
        switchTheme(readPreference(STORAGE_KEY), storedMotion())
      }
    }
    window.addEventListener('storage', syncTheme)
    return () => {
      window.removeEventListener('storage', syncTheme)
      activeTheme?.dispose()
    }
  }, PACKAGE_ID + ': apply selected theme')

  ctx.slots.inject(CONFIG_SLOT, () => ctx.slots.register(
    { name: CONFIG_SLOT, key: PACKAGE_ID },
    ThemePicker,
  ))
}

return { name: PACKAGE_ID, inject, apply }
