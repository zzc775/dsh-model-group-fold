import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { JSDOM } from 'jsdom'

const source = await readFile(new URL('../client.js', import.meta.url), 'utf8')

// DOM regression tests, not screenshots or evidence of actual browser layout.
// JSDOM has no layout engine: geometry below only models folded/hidden rows.
function setup(t, { search = true } = {}) {
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
    runScripts: 'outside-only', pretendToBeVisual: true,
  })
  const { window } = dom
  const { document } = window
  const effects = []
  const listeners = new Set()
  const choices = []
  const scrolled = []
  let dictionaries
  let language = 'en'
  let client
  let hostCalls = 0
  let disposed = false
  const surface = document.createElement('div')
  surface.id = 'test-menu'
  const input = document.createElement('input')
  input.setAttribute('role', 'searchbox')
  input.title = 'Original search title'
  if (search) surface.append(input)
  const container = document.createElement('div')
  container.id = 'test-models'
  container.setAttribute('role', 'menu')
  surface.append(container)
  document.body.append(surface)

  const makeGroup = (provider, checked = false, size = 2) => {
    const group = document.createElement('section')
    group.setAttribute('data-menu-group', '')
    const heading = document.createElement('div')
    heading.setAttribute('data-menu-group-heading', '')
    heading.title = 'Original provider title'
    heading.textContent = provider
    group.append(heading)
    for (let i = 0; i < size; i += 1) {
      const row = document.createElement('button')
      row.type = 'button'
      row.id = `${provider}-${i}`
      row.setAttribute('role', 'menuitemradio')
      row.setAttribute('aria-checked', String(checked && i === 0))
      row.tabIndex = search ? -1 : 0
      if (checked && i === 0) row.setAttribute('data-highlighted', '')
      const label = document.createElement('span')
      label.setAttribute('data-provider-id', provider)
      label.textContent = row.id
      row.append(label)
      row.addEventListener('click', () => choices.push(row.id))
      group.append(row)
    }
    return group
  }
  container.append(makeGroup('A', true), makeGroup('B'))
  const group = id => [...container.children].find(section => section.querySelector('[data-provider-id]')?.getAttribute('data-provider-id') === id)
  const heading = id => group(id).querySelector('[data-menu-group-heading]')
  const row = id => document.getElementById(id)
  window.HTMLElement.prototype.getClientRects = function () {
    if (!this.isConnected || this.closest('[hidden]')) return []
    const model = this.closest('button[role="menuitemradio"]')
    if (model?.parentElement.hasAttribute('data-fold-collapsed')) return []
    return [{ width: 100, height: 36 }]
  }
  window.HTMLElement.prototype.scrollIntoView = function () { scrolled.push(this.id || this.textContent) }
  document.addEventListener('focusin', event => {
    const target = event.target
    if (!target.matches('button[role="menuitemradio"]')) return
    for (const other of container.querySelectorAll('[data-highlighted]')) other.removeAttribute('data-highlighted')
    target.setAttribute('data-highlighted', '')
    input.setAttribute('aria-activedescendant', target.id)
  })
  // Model the host's fallback handler that must not receive hidden-row moves.
  surface.addEventListener('keydown', event => {
    if (event.defaultPrevented) return
    if (event.target === input && ['ArrowDown', 'ArrowUp', 'Enter', 'Tab'].includes(event.key)) hostCalls += 1
  })
  window.__ModuleLoader__ = { load: entry => { client = entry.factory() } }
  window.eval(source)
  client.apply({
    locale: {
      register: (_ns, values) => { dictionaries = values; return () => { dictionaries = undefined } },
      bind: () => key => dictionaries[language][key],
      subscribe: listener => { listeners.add(listener); return () => listeners.delete(listener) },
    },
    effect: create => { effects.push(create()) },
  })
  const dispose = () => {
    if (disposed) return
    disposed = true
    for (const cleanup of effects.reverse()) cleanup()
  }
  t.after(() => { dispose(); window.close() })
  const key = (target, value, options = {}) => {
    const event = new window.KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: value, ...options })
    target.dispatchEvent(event)
    return event
  }
  const query = value => {
    input.value = value
    input.dispatchEvent(new window.Event('input', { bubbles: true }))
  }
  const flush = async () => { await Promise.resolve(); await Promise.resolve() }
  const run = () => window.__dshModelGroupFold.decorate()
  return {
    window, document, input, container, surface, group, heading, row, makeGroup,
    choices, scrolled, listeners, dispose, key, query, flush, run,
    hostCalls: () => hostCalls,
    language: value => { language = value; for (const listener of listeners) listener() },
  }
}

test('current provider opens by default and headings expose state', t => {
  const ui = setup(t)
  assert.equal(ui.group('A').hasAttribute('data-fold-collapsed'), false)
  assert.equal(ui.group('B').getAttribute('data-fold-collapsed'), '1')
  assert.equal(ui.heading('A').getAttribute('aria-expanded'), 'true')
  assert.equal(ui.heading('B').getAttribute('aria-expanded'), 'false')
  assert.equal(ui.heading('B').getAttribute('role'), 'button')
  assert.equal(ui.heading('B').tabIndex, 0)
  assert.equal(ui.heading('B').getAttribute('data-fold-count'), '2')
})

test('search restores user folds across provider removal and recreation', async t => {
  const ui = setup(t)
  ui.heading('B').click()
  ui.query('A')
  ui.group('B').remove()
  await ui.flush()
  ui.query('')
  ui.container.append(ui.makeGroup('B'))
  await ui.flush()
  assert.equal(ui.group('B').hasAttribute('data-fold-collapsed'), false)
  assert.equal(ui.heading('B').getAttribute('aria-expanded'), 'true')
})

test('first decoration of a provider during search opens immediately', async t => {
  const ui = setup(t)
  ui.query('new')
  ui.container.append(ui.makeGroup('C'))
  await ui.flush()
  assert.equal(ui.group('C').hasAttribute('data-fold-collapsed'), false)
  assert.equal(ui.heading('C').getAttribute('aria-disabled'), 'true')
  ui.heading('C').click()
  assert.equal(ui.group('C').hasAttribute('data-fold-collapsed'), false)
  ui.query('')
  ui.run()
  assert.equal(ui.group('C').getAttribute('data-fold-collapsed'), '1')
})

test('all-folded navigation and submission cannot reach hidden models', t => {
  const ui = setup(t)
  ui.heading('A').click()
  ui.input.focus()
  assert.equal(ui.key(ui.input, 'ArrowDown').defaultPrevented, true)
  assert.equal(ui.document.activeElement, ui.heading('A'))
  ui.input.focus()
  assert.equal(ui.key(ui.input, 'Enter').defaultPrevented, true)
  ui.input.focus()
  assert.equal(ui.key(ui.input, 'Tab').defaultPrevented, true)
  assert.equal(ui.hostCalls(), 0)
  assert.deepEqual(ui.choices, [])
})

test('model rows have distinct fills and keyboard highlight follows focus modality', t => {
  const ui = setup(t)
  const css = ui.document.querySelector('style[data-plugin-css="model-group-fold"]').textContent
  assert.match(css, /background: var\(--dsw-alias-card-fill, var\(--dsw-alias-bg-module-platform\)\) !important/)
  assert.match(css, /border: 1px solid var\(--dsw-alias-border-l2\)/)
  assert.match(css, /\[data-fold-keyboard="1"\]\[data-fold-search-focus="1"\].*\[data-highlighted\]/s)

  ui.input.focus()
  assert.equal(ui.surface.getAttribute('data-fold-search-focus'), '1')
  ui.key(ui.input, 'ArrowDown')
  assert.equal(ui.surface.getAttribute('data-fold-keyboard'), '1')
  ui.heading('A').focus()
  assert.equal(ui.surface.hasAttribute('data-fold-search-focus'), false)
  assert.equal(ui.surface.getAttribute('data-fold-keyboard'), '1')
  ui.surface.dispatchEvent(new ui.window.Event('pointermove', { bubbles: true }))
  assert.equal(ui.surface.hasAttribute('data-fold-keyboard'), false)
  ui.input.focus()
  ui.key(ui.input, 'ArrowDown')
  const outside = ui.document.createElement('button')
  ui.document.body.append(outside)
  outside.focus()
  assert.equal(ui.surface.hasAttribute('data-fold-keyboard'), false)
  assert.equal(ui.surface.hasAttribute('data-fold-search-focus'), false)
})

test('keyboard highlighting resumes after pointer movement without refocusing search', t => {
  const ui = setup(t)
  ui.heading('B').click()
  ui.input.focus()
  ui.key(ui.input, 'ArrowDown')
  ui.input.dispatchEvent(new ui.window.Event('pointermove', { bubbles: true }))
  assert.equal(ui.document.activeElement, ui.input)
  assert.equal(ui.surface.hasAttribute('data-fold-search-focus'), false)
  ui.key(ui.input, 'ArrowDown')
  assert.equal(ui.document.activeElement, ui.input)
  assert.equal(ui.surface.getAttribute('data-fold-keyboard'), '1')
  assert.equal(ui.surface.getAttribute('data-fold-search-focus'), '1')
})

test('search arrows skip collapsed rows and Enter activates a visible row', t => {
  const ui = setup(t)
  ui.input.focus()
  ui.key(ui.input, 'ArrowDown')
  assert.equal(ui.document.activeElement, ui.input)
  assert.equal(ui.row('A-1').hasAttribute('data-highlighted'), true)
  assert.equal(ui.input.getAttribute('aria-activedescendant'), 'A-1')
  ui.key(ui.input, 'Enter')
  assert.deepEqual(ui.choices, ['A-1'])
  assert.equal(ui.hostCalls(), 0)
})

test('keyboard can enter headers, expand, browse rows and collapse', t => {
  const ui = setup(t)
  ui.input.focus()
  ui.key(ui.input, 'ArrowLeft')
  assert.equal(ui.document.activeElement, ui.heading('A'))
  ui.key(ui.heading('A'), 'End')
  assert.equal(ui.document.activeElement, ui.heading('B'))
  ui.key(ui.heading('B'), ' ')
  assert.equal(ui.heading('B').getAttribute('aria-expanded'), 'true')
  ui.key(ui.heading('B'), 'ArrowRight')
  assert.equal(ui.document.activeElement, ui.row('B-0'))
  ui.key(ui.row('B-0'), 'ArrowLeft')
  assert.equal(ui.document.activeElement, ui.heading('B'))
  ui.key(ui.heading('B'), 'Enter')
  assert.equal(ui.heading('B').getAttribute('aria-expanded'), 'false')
})

test('disabled model rows are skipped, including an empty expanded provider', t => {
  const ui = setup(t, { search: false })
  ui.row('A-0').disabled = true
  ui.row('A-1').disabled = true
  ui.heading('A').focus()
  assert.doesNotThrow(() => ui.key(ui.heading('A'), 'ArrowRight'))
  ui.key(ui.heading('A'), 'ArrowDown')
  assert.equal(ui.document.activeElement, ui.heading('B'))
})

test('last-group removal removes locate and remount resets the session', async t => {
  const ui = setup(t)
  ui.heading('B').click()
  ui.container.replaceChildren()
  await ui.flush()
  assert.equal(ui.surface.querySelector('[data-fold-locate]'), null)
  ui.container.remove()
  await ui.flush()
  assert.equal(ui.surface.hasAttribute('data-dsh-model-menu'), false)
  ui.container.append(ui.makeGroup('A', true), ui.makeGroup('B'))
  ui.surface.append(ui.container)
  await ui.flush()
  assert.equal(ui.group('B').getAttribute('data-fold-collapsed'), '1')
})

test('locate translates live and is disabled when the current model is filtered', async t => {
  const ui = setup(t)
  const locate = ui.surface.querySelector('[data-fold-locate]')
  assert.equal(locate.textContent, 'Locate current model')
  ui.language('zh')
  assert.equal(locate.textContent, '定位当前模型')
  ui.query('B')
  ui.group('A').remove()
  await ui.flush()
  assert.equal(locate.disabled, true)
  assert.equal(locate.title, '当前模型不在搜索结果中')
})

test('modifier submission and navigation cannot bypass hidden-row protection', t => {
  const ui = setup(t)
  ui.heading('A').click()
  for (const modifier of ['ctrlKey', 'altKey', 'metaKey', 'shiftKey']) {
    ui.input.focus()
    assert.equal(ui.key(ui.input, 'Enter', { [modifier]: true }).defaultPrevented, true)
    ui.input.focus()
    ui.key(ui.input, 'ArrowDown', { [modifier]: true })
  }
  assert.equal(ui.hostCalls(), 0)
  assert.deepEqual(ui.choices, [])
})

test('host rerenders cannot reference a folded active descendant', async t => {
  const ui = setup(t)
  ui.row('A-0').removeAttribute('data-highlighted')
  ui.row('B-0').setAttribute('data-highlighted', '')
  ui.input.setAttribute('aria-activedescendant', 'B-0')
  await ui.flush()
  assert.equal(ui.input.hasAttribute('aria-activedescendant'), false)
  ui.dispose()
  assert.equal(ui.input.getAttribute('aria-activedescendant'), 'B-0')
})

test('locate focuses and announces the current model after expanding it', async t => {
  const ui = setup(t)
  ui.heading('A').click()
  ui.surface.querySelector('[data-fold-locate]').click()
  await new Promise(resolve => setTimeout(resolve, 70))
  assert.equal(ui.document.activeElement, ui.row('A-0'))
  assert.equal(ui.input.getAttribute('aria-activedescendant'), 'A-0')
  assert.equal(ui.scrolled.includes('A-0'), true)
})

test('dispose does not restore an active descendant for an externally hidden row', t => {
  const ui = setup(t)
  const row = ui.row('A-0')
  row.getClientRects = () => []
  ui.dispose()
  assert.equal(ui.input.hasAttribute('aria-activedescendant'), false)
})

test('dispose cancels pending frames, restores attributes and removes resources', async t => {
  const ui = setup(t)
  ui.heading('A').click()
  ui.surface.querySelector('[data-fold-locate]').click()
  assert.equal(ui.group('A').hasAttribute('data-fold-collapsed'), false)
  ui.dispose()
  await new Promise(resolve => setTimeout(resolve, 50))
  assert.deepEqual(ui.scrolled, [])
  assert.equal(ui.document.querySelector('[data-fold-locate]'), null)
  assert.equal(ui.document.querySelector('style[data-plugin]'), null)
  assert.equal(ui.heading('A').getAttribute('role'), null)
  assert.equal(ui.heading('A').getAttribute('aria-expanded'), null)
  assert.equal(ui.heading('A').title, 'Original provider title')
  assert.equal(ui.input.title, 'Original search title')
  assert.equal(ui.listeners.size, 0)
  assert.equal(ui.window.__dshModelGroupFold, undefined)
  assert.equal(ui.group('A').hasAttribute('data-fold-collapsible'), false)
})
