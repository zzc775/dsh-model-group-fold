/**
 * Decorate the shipped model picker without replacing its model buttons.
 * Fold state belongs to a menu session, rather than React's filtered DOM.
 * Native model clicks still own selection, pending state and error handling.
 */
window.__ModuleLoader__.load({
  id: 'dsh-model-group-fold',
  factory() {
    const PACKAGE_ID = 'dsh-model-group-fold'
    const NS = 'model-group-fold'
    const CONTAINER = '[id$="-models"][role="menu"]'
    const ROW = 'button[role="menuitemradio"]'
    const GROUP = ':scope > section[data-menu-group]'
    const HEADING = '[data-menu-group-heading]'
    const SURFACE = 'data-dsh-model-menu'
    const COLLAPSIBLE = 'data-fold-collapsible'
    const COLLAPSED = 'data-fold-collapsed'
    const PROVIDER = 'data-fold-provider'
    const SEARCHING = 'data-fold-searching'
    const COUNT = 'data-fold-count'
    const LOCATE = 'data-fold-locate'
    const FLASH = 'data-fold-locate-flash'
    const KEYBOARD = 'data-fold-keyboard'
    const SEARCH_FOCUS = 'data-fold-search-focus'
    const HEADING_ATTRS = ['role', 'tabindex', 'aria-expanded', 'aria-disabled', 'title']
    const dictionaries = {
      zh: {
        locate: '定位当前模型',
        locateUnavailable: '当前模型不在搜索结果中',
        groupHint: 'Enter 或空格展开/收起，方向键浏览供应商和模型',
        searchHint: '搜索时自动展开供应商',
        searchNavigation: '输入关键词搜索；↑↓浏览模型，←进入供应商，Enter 选择',
      },
      en: {
        locate: 'Locate current model',
        locateUnavailable: 'The current model is not in the search results',
        groupHint: 'Enter or Space to toggle; arrow keys to browse providers and models',
        searchHint: 'Providers expand automatically while searching',
        searchNavigation: 'Type to search; ↑↓ browse models, ← focus a provider, Enter select',
      },
    }

    const CSS = `
/* Geometry stays steady while searching, within the host's available bounds. */
[${SURFACE}] {
  box-sizing: border-box !important;
  width: min(320px, calc(100vw - 24px)) !important;
  min-width: 0 !important;
  max-width: calc(100vw - 24px) !important;
  height: min(420px, calc(100dvh - 24px)) !important;
  min-height: 0 !important;
  max-height: min(420px, calc(100dvh - 24px)) !important;
  border-radius: var(--dsw-radius-lg, 16px);
  overflow: hidden !important;
}
[${SURFACE}] [id$="-models"] {
  flex: 1 1 auto !important;
  min-height: 0 !important;
  max-height: none !important;
  padding: 2px 2px 4px;
  overflow-x: hidden !important;
  overflow-y: auto !important;
  scrollbar-width: thin;
  scrollbar-color: var(--dsw-alias-scrollbar-bg-l2) transparent;
  overscroll-behavior: contain;
}
[${SURFACE}] [id$="-models"][hidden] { display: none !important; }
[${SURFACE}] section[${PROVIDER}] {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 0 !important;
  margin: 0 0 10px;
  padding: 0 0 6px !important;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md, 12px);
  background: var(--dsw-alias-bg-base);
  overflow: clip;
}
[${SURFACE}] section[${PROVIDER}]:last-child { margin-bottom: 0; }
[${SURFACE}] section[${COLLAPSED}="1"] { padding-bottom: 0 !important; }
[${SURFACE}] section[${PROVIDER}] > ${HEADING} {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 42px;
  margin: 0;
  padding: 10px 12px;
  border-radius: calc(var(--dsw-radius-md, 12px) - 1px);
  background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
  overflow-wrap: anywhere;
  cursor: pointer;
  user-select: none;
  transition: background-color 120ms ease;
}
/* The small count replaces the repeated provider label and heavy accent rail. */
[${SURFACE}] section[${PROVIDER}] > ${HEADING}::before {
  content: attr(${COUNT});
  order: 1;
  flex: none;
  margin-inline-start: auto;
  min-width: 18px;
  padding: 0 5px;
  border-radius: var(--dsw-radius-xs, 4px);
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  line-height: 20px;
  text-align: center;
}
[${SURFACE}] section[${PROVIDER}] > ${HEADING}::after {
  content: '';
  order: 2;
  flex: none;
  width: 6px;
  height: 6px;
  margin: -3px 2px 0;
  border-right: 1.5px solid currentColor;
  border-bottom: 1.5px solid currentColor;
  color: var(--dsw-alias-label-tertiary);
  transform: rotate(45deg);
  transition: transform 120ms ease;
}
[${SURFACE}] section[${COLLAPSED}="1"] > ${HEADING}::after {
  margin-top: 0;
  transform: rotate(-45deg);
}
[${SURFACE}]:not([${KEYBOARD}="1"]) section[${PROVIDER}] > ${HEADING}:hover {
  background: var(--dsw-alias-card-fill-hover);
}
[${SURFACE}] section[${PROVIDER}] > ${HEADING}[aria-disabled="true"] { cursor: default; }
[${SURFACE}] section[${COLLAPSED}="1"] > button { display: none; }
[${SURFACE}] section[${PROVIDER}] > ${ROW} {
  box-sizing: border-box;
  width: calc(100% - 12px);
  min-width: 0;
  min-height: 36px;
  margin: 4px 6px 0;
  padding: 8px 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-card-fill, var(--dsw-alias-bg-module-platform)) !important;
  transition: background-color 120ms ease, border-color 120ms ease;
}
[${SURFACE}] section[${PROVIDER}] > ${ROW}[aria-checked="true"] {
  border-color: var(--dsw-alias-state-business-primary);
  box-shadow: inset 3px 0 var(--dsw-alias-state-business-primary);
}
/* The host keeps data-highlighted for active-descendant semantics; paint it only
   while keyboard navigation is active and the search control still has focus. */
[${SURFACE}][${KEYBOARD}="1"][${SEARCH_FOCUS}="1"] section[${PROVIDER}] > ${ROW}[data-highlighted],
[${SURFACE}]:not([${KEYBOARD}="1"]) section[${PROVIDER}] > ${ROW}:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover) !important;
}
[${SURFACE}] ${HEADING}:focus-visible,
[${SURFACE}] ${ROW}:focus-visible,
[${SURFACE}] [${LOCATE}]:focus-visible {
  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}
[${SURFACE}] [${LOCATE}] {
  box-sizing: border-box;
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 36px;
  margin: 2px 0 8px;
  padding: 8px 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-sm, 8px);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  text-align: start;
  cursor: pointer;
  transition: background-color 120ms ease;
}
[${SURFACE}] [${LOCATE}] svg { width: 15px; height: 15px; flex: none; }
[${SURFACE}] [${LOCATE}]:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
[${SURFACE}] [${LOCATE}]:disabled { opacity: 0.5; cursor: default; }
[${SURFACE}] [${FLASH}] { animation: dsh-fold-locate-flash 900ms ease-out; }
@keyframes dsh-fold-locate-flash {
  25%, 65% { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: -2px; }
}
@media (prefers-reduced-motion: reduce) {
  [${SURFACE}] ${HEADING}, [${SURFACE}] ${HEADING}::after, [${SURFACE}] [${LOCATE}] { transition: none; }
  [${SURFACE}] [${FLASH}] { animation: none; }
}
`

    const setAttribute = (element, name, value) => {
      if (value === null) element.removeAttribute(name)
      else if (element.getAttribute(name) !== value) element.setAttribute(name, value)
    }
    const rowsOf = section => [...section.children].filter(child => child.matches(ROW))
    const providerOf = section => section.querySelector(`${ROW} [data-provider-id]`)?.getAttribute('data-provider-id') ?? ''
    const checkedOf = container => container.querySelector(`${ROW}[aria-checked="true"]`)
    const surfaceOf = container => container.parentElement
    const searchOf = container => surfaceOf(container)?.querySelector('input[role="searchbox"]') ?? null
    const isForced = container => (searchOf(container)?.value.trim() ?? '') !== ''
    const isRendered = element => element.getClientRects().length > 0

    const mount = (locale) => {
      if (typeof document === 'undefined') return () => {}
      const t = locale.bind(NS)
      const style = document.createElement('style')
      style.setAttribute('data-plugin', PACKAGE_ID)
      style.setAttribute('data-plugin-css', NS)
      style.textContent = CSS
      document.head.appendChild(style)

      const sessions = new Map()
      const originals = new Map()
      const timers = new Set()
      const frames = new Set()
      let disposed = false
      let scheduled = null

      const remember = (element, names) => {
        if (!originals.has(element)) originals.set(element, new Map(names.map(name => [name, element.getAttribute(name)])))
      }
      const later = (fn, delay) => {
        const timer = window.setTimeout(() => {
          timers.delete(timer)
          if (!disposed) fn()
        }, delay)
        timers.add(timer)
        return timer
      }
      const nextFrame = (fn) => {
        const frame = window.requestAnimationFrame(() => {
          frames.delete(frame)
          if (!disposed) fn()
        })
        frames.add(frame)
      }
      const visibleRows = container => [...container.querySelectorAll(`${ROW}:not([disabled])`)].filter(isRendered)
      const headings = container => [...container.querySelectorAll(`[${COLLAPSIBLE}] > ${HEADING}`)].filter(isRendered)
      const focus = element => element?.focus({ preventScroll: true })
      const syncActiveDescendant = container => {
        const search = searchOf(container)
        const id = search?.getAttribute('aria-activedescendant')
        if (!id) return
        const active = document.getElementById(id)
        if (active === null || !container.contains(active) || !isRendered(active)) {
          search.removeAttribute('aria-activedescendant')
        }
      }
      const focusHeading = heading => {
        if (heading === undefined || heading === null) return
        focus(heading)
        heading.scrollIntoView({ block: 'nearest' })
      }
      const focusRow = (row, container, keepSearch) => {
        if (row === undefined) return
        focus(row) // The host's onFocus updates its highlight and active descendant.
        if (keepSearch) focus(searchOf(container))
        row.scrollIntoView({ block: 'nearest' })
      }

      const installLocate = (surface, container) => {
        let button = surface.querySelector(`[${LOCATE}]`)
        if (button === null) {
          button = document.createElement('button')
          button.type = 'button'
          button.setAttribute(LOCATE, '')
          const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
          icon.setAttribute('viewBox', '0 0 24 24')
          icon.setAttribute('aria-hidden', 'true')
          icon.setAttribute('focusable', 'false')
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
          path.setAttribute('d', 'M12 3v3m0 12v3M3 12h3m12 0h3M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z')
          path.setAttribute('fill', 'none')
          path.setAttribute('stroke', 'currentColor')
          path.setAttribute('stroke-width', '1.6')
          path.setAttribute('stroke-linecap', 'round')
          icon.appendChild(path)
          button.append(icon, document.createElement('span'))
          surface.insertBefore(button, container)
        }
        const label = t('locate')
        const span = button.querySelector('span')
        if (span.textContent !== label) span.textContent = label
        setAttribute(button, 'aria-label', label)
        const checked = checkedOf(container)
        button.disabled = checked === null || checked.disabled
        setAttribute(button, 'title', t(checked === null ? 'locateUnavailable' : 'locate'))
      }

      const decorate = (container) => {
        const surface = surfaceOf(container)
        if (surface === null || !surface.matches('[id$="-menu"]')) return
        setAttribute(surface, SURFACE, '')
        let session = sessions.get(container)
        if (session === undefined) {
          session = { folds: new Map(), current: '' }
          sessions.set(container, session)
          later(() => { if (container.isConnected) container.scrollTop = 0 }, 0)
        }
        const current = checkedOf(container)?.querySelector('[data-provider-id]')?.getAttribute('data-provider-id')
        if (current) session.current = current
        const forced = isForced(container)
        setAttribute(container, SEARCHING, forced ? '' : null)
        const search = searchOf(container)
        if (search !== null) {
          remember(search, ['title'])
          setAttribute(search, 'title', t('searchNavigation'))
        }
        let providers = 0
        for (const section of container.querySelectorAll(GROUP)) {
          const key = providerOf(section)
          const heading = section.querySelector(`:scope > ${HEADING}`)
          if (!key || heading === null) continue
          providers += 1
          // A Map survives filtered groups unmounting; a new container resets it.
          if (!session.folds.has(key)) session.folds.set(key, key !== session.current)
          const collapsed = !forced && session.folds.get(key)
          setAttribute(section, COLLAPSIBLE, '1')
          setAttribute(section, PROVIDER, '')
          setAttribute(section, COLLAPSED, collapsed ? '1' : null)
          remember(heading, HEADING_ATTRS)
          setAttribute(heading, 'role', 'button')
          setAttribute(heading, 'tabindex', '0')
          setAttribute(heading, 'aria-expanded', String(!collapsed))
          setAttribute(heading, 'aria-disabled', String(forced))
          setAttribute(heading, 'title', t(forced ? 'searchHint' : 'groupHint'))
          setAttribute(heading, COUNT, String(rowsOf(section).length))
        }
        if (providers > 0) installLocate(surface, container)
        else surface.querySelector(`[${LOCATE}]`)?.remove()
        syncActiveDescendant(container)
      }

      const run = () => {
        if (disposed) return
        for (const container of sessions.keys()) {
          if (container.isConnected) continue
          sessions.delete(container)
        }
        for (const element of originals.keys()) {
          if (!element.isConnected) originals.delete(element)
        }
        // A drilled model pane can disappear while the same menu card stays open.
        for (const surface of document.querySelectorAll(`[${SURFACE}]`)) {
          if (surface.querySelector(CONTAINER) !== null) continue
          surface.removeAttribute(SURFACE)
          surface.querySelector(`[${LOCATE}]`)?.remove()
        }
        for (const container of document.querySelectorAll(CONTAINER)) decorate(container)
      }
      const schedule = () => {
        if (disposed || scheduled !== null) return
        scheduled = later(() => { scheduled = null; run() }, 24)
      }
      const foldableOf = element => {
        const heading = element.closest(HEADING)
        const section = heading?.parentElement
        const container = section?.parentElement
        if (!section?.hasAttribute(COLLAPSIBLE) || !container?.matches(CONTAINER)) return null
        return { heading, section, container }
      }
      const toggle = ({ heading, section, container }, collapsed = !section.hasAttribute(COLLAPSED)) => {
        if (isForced(container)) return
        sessions.get(container)?.folds.set(providerOf(section), collapsed)
        setAttribute(section, COLLAPSED, collapsed ? '1' : null)
        setAttribute(heading, 'aria-expanded', String(!collapsed))
        syncActiveDescendant(container)
        focus(heading)
      }
      const locateCurrent = container => {
        const checked = checkedOf(container)
        if (checked === null || checked.disabled) return
        const section = checked.closest(`[${COLLAPSIBLE}]`)
        if (section === null) return
        sessions.get(container)?.folds.set(providerOf(section), false)
        setAttribute(section, COLLAPSED, null)
        setAttribute(section.querySelector(HEADING), 'aria-expanded', 'true')
        setAttribute(checked, FLASH, '')
        later(() => checked.removeAttribute(FLASH), 950)
        nextFrame(() => nextFrame(() => {
          if (checked.isConnected && !checked.disabled) focusRow(checked, container, false)
        }))
      }
      const consume = event => { event.preventDefault(); event.stopPropagation() }
      const clearKeyboardState = surface => {
        if (surface === null) return
        setAttribute(surface, KEYBOARD, null)
        setAttribute(surface, SEARCH_FOCUS, null)
      }
      const onFocusIn = event => {
        if (!(event.target instanceof Element)) return
        const surface = event.target.closest(`[${SURFACE}]`)
        if (surface === null) return
        if (event.target.matches('input[role="searchbox"]')) setAttribute(surface, SEARCH_FOCUS, '1')
        else setAttribute(surface, SEARCH_FOCUS, null)
      }
      const onFocusOut = event => {
        if (!(event.target instanceof Element)) return
        const surface = event.target.closest(`[${SURFACE}]`)
        if (surface === null) return
        const next = event.relatedTarget
        if (!(next instanceof Element) || !surface.contains(next)) clearKeyboardState(surface)
        else if (!next.matches('input[role="searchbox"]')) setAttribute(surface, SEARCH_FOCUS, null)
      }
      const onPointer = event => {
        if (!(event.target instanceof Element)) return
        clearKeyboardState(event.target.closest(`[${SURFACE}]`))
      }
      const onMouseDown = event => {
        if (!(event.target instanceof Element)) return
        if (foldableOf(event.target) !== null || event.target.closest(`[${LOCATE}]`) !== null) event.preventDefault()
      }
      const onClick = event => {
        const target = event.target
        if (!(target instanceof Element)) return
        const locate = target.closest(`[${LOCATE}]`)
        if (locate !== null) {
          const container = locate.parentElement?.querySelector(CONTAINER)
          if (container !== null && container !== undefined && !locate.disabled) locateCurrent(container)
          consume(event)
          return
        }
        const foldable = foldableOf(target)
        if (foldable === null) return
        consume(event)
        toggle(foldable)
      }

      const onKeyDown = event => {
        if (event.defaultPrevented || event.isComposing) return
        const target = event.target
        if (!(target instanceof Element)) return
        const surface = target.closest(`[${SURFACE}]`)
        const container = surface?.querySelector(CONTAINER)
        if (container === null || container === undefined) return
        setAttribute(surface, KEYBOARD, '1')
        const foldable = foldableOf(target)
        const key = event.key
        const search = searchOf(container)
        const inSearch = target === search
        setAttribute(surface, SEARCH_FOCUS, inSearch && document.activeElement === search ? '1' : null)
        const rows = visibleRows(container)
        const hasFolds = container.querySelector(`[${COLLAPSED}]`) !== null
        // The host also submits Ctrl/Alt/Meta+Enter. Guard these before the
        // modifier shortcut exits, so no combination selects a hidden row.
        if (inSearch && hasFolds && (key === 'Enter' || (key === 'Tab' && !event.shiftKey))) {
          consume(event)
          const row = rows.find(row => row.hasAttribute('data-highlighted')) ?? rows[0]
          if (row !== undefined) row.click()
          else focusHeading(headings(container)[0])
          return
        }
        if (event.altKey || event.ctrlKey || event.metaKey) {
          if (hasFolds && ['ArrowDown', 'ArrowUp'].includes(key)) event.stopPropagation()
          return
        }
        if (foldable !== null) {
          if (key === 'Enter' || key === ' ') { consume(event); toggle(foldable); return }
          if (key === 'ArrowLeft' || key === 'ArrowRight') {
            consume(event)
            if (isForced(container)) return
            if (key === 'ArrowLeft') toggle(foldable, true)
            else if (foldable.section.hasAttribute(COLLAPSED)) toggle(foldable, false)
            else focusRow(rowsOf(foldable.section).find(row => !row.disabled), container, false)
            return
          }
        }
        // An empty search field has no leftward caret movement; use it to enter
        // the provider controls. Queries keep all native text-editing keys.
        if (key === 'ArrowLeft' && (!inSearch || search.value === '') && foldable === null) {
          const anchor = rows.find(row => row === document.activeElement || row.hasAttribute('data-highlighted'))
          const heading = anchor?.closest(`[${COLLAPSIBLE}]`)?.querySelector(HEADING) ?? headings(container)[0]
          if (heading !== undefined && heading !== null) { consume(event); focusHeading(heading) }
          return
        }
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) return
        if (event.shiftKey || (inSearch && (key === 'Home' || key === 'End'))) {
          if (hasFolds && ['ArrowDown', 'ArrowUp'].includes(key)) event.stopPropagation()
          return
        }
        // With search focus and no folds, the host's navigation is sufficient.
        if (inSearch && !hasFolds) return
        consume(event)
        const candidates = inSearch && rows.length > 0
          ? rows
          : [...container.querySelectorAll(`${HEADING}[role="button"], ${ROW}:not([disabled])`)].filter(isRendered)
        if (candidates.length === 0) return
        let at = candidates.indexOf(document.activeElement)
        if (at < 0) at = candidates.findIndex(row => row.hasAttribute('data-highlighted'))
        const next = key === 'Home' ? 0 : key === 'End' ? candidates.length - 1
          : at < 0 ? (key === 'ArrowDown' ? 0 : candidates.length - 1)
            : (at + (key === 'ArrowDown' ? 1 : -1) + candidates.length) % candidates.length
        const item = candidates[next]
        if (item.matches(ROW)) focusRow(item, container, inSearch)
        else { focus(item); item.scrollIntoView({ block: 'nearest' }) }
      }
      const onInput = event => {
        if (!(event.target instanceof HTMLInputElement)) return
        if (event.target.closest(`[${SURFACE}]`) !== null) schedule()
      }
      const observer = new MutationObserver(records => {
        if (disposed) return
        const relevant = records.some(record => {
          const target = record.target instanceof Element ? record.target : record.target.parentElement
          if (target?.closest(`[${SURFACE}]`)) return true
          return [...record.addedNodes, ...record.removedNodes].some(node => node instanceof Element
            && (node.matches(CONTAINER) || node.querySelector(CONTAINER) !== null
              || node.matches('[data-menu-group]') || node.querySelector('[data-menu-group]') !== null))
        })
        // Attributes written by the decoration are not observed. The one
        // exception is the host's active descendant: a React render may restore
        // a reference to a folded row. syncActiveDescendant is a no-op once valid.
        if (relevant) run()
      })
      observer.observe(document.body, {
        childList: true, subtree: true, attributes: true,
        attributeFilter: ['aria-activedescendant'],
      })
      document.addEventListener('mousedown', onMouseDown, true)
      document.addEventListener('click', onClick, true)
      document.addEventListener('keydown', onKeyDown, true)
      document.addEventListener('focusin', onFocusIn, true)
      document.addEventListener('focusout', onFocusOut, true)
      document.addEventListener('pointermove', onPointer, true)
      document.addEventListener('pointerdown', onPointer, true)
      document.addEventListener('input', onInput, true)
      const unsubscribe = locale.subscribe(run)
      run()
      const diagnostic = { decorate: run, request: schedule }
      globalThis.__dshModelGroupFold = diagnostic

      return () => {
        disposed = true
        observer.disconnect()
        unsubscribe()
        for (const timer of timers) window.clearTimeout(timer)
        for (const frame of frames) window.cancelAnimationFrame(frame)
        document.removeEventListener('mousedown', onMouseDown, true)
        document.removeEventListener('click', onClick, true)
        document.removeEventListener('keydown', onKeyDown, true)
        document.removeEventListener('focusin', onFocusIn, true)
        document.removeEventListener('focusout', onFocusOut, true)
        document.removeEventListener('pointermove', onPointer, true)
        document.removeEventListener('pointerdown', onPointer, true)
        document.removeEventListener('input', onInput, true)
        for (const [element, attributes] of originals) {
          for (const [name, value] of attributes) setAttribute(element, name, value)
        }
        for (const name of [COLLAPSIBLE, COLLAPSED, PROVIDER, SEARCHING, COUNT, SURFACE, FLASH, KEYBOARD, SEARCH_FOCUS]) {
          for (const element of document.querySelectorAll(`[${name}]`)) element.removeAttribute(name)
        }
        for (const container of sessions.keys()) {
          const search = searchOf(container)
          const highlighted = container.querySelector(`${ROW}[data-highlighted]`)
          if (container.isConnected && search !== null) {
            setAttribute(search, 'aria-activedescendant', highlighted !== null && isRendered(highlighted) ? highlighted.id || null : null)
          }
        }
        for (const button of document.querySelectorAll(`[${LOCATE}]`)) button.remove()
        originals.clear()
        sessions.clear()
        style.remove()
        if (globalThis.__dshModelGroupFold === diagnostic) delete globalThis.__dshModelGroupFold
      }
    }

    const inject = ['locale']
    const apply = ctx => {
      ctx.effect(() => ctx.locale.register(NS, dictionaries), 'model-group-fold: translations')
      ctx.effect(() => mount(ctx.locale), 'model-group-fold: model menu folding')
    }
    return { inject, apply }
  },
})
