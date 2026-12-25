// @vitest-environment happy-dom

import { flushPromises } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import { mountVuePress, renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h, ref } from 'vue'

import { VPCodeTabs } from '../../src/client/components/VPCodeTabs.js'
import { VPTabs } from '../../src/client/components/VPTabs.js'

/**
 * Read the tabs stored by `useStorage`, tolerating an empty storage
 *
 * 读取 `useStorage` 存储的标签页，容忍空存储
 *
 * @param key - Storage key / 存储键
 * @returns The stored tabs / 存储的标签页
 */
const readStoredTabs = (key: string): Record<string, string> =>
  JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, string>

const tabData = [{ id: 'js' }, { id: 'ts' }]

/** Slots of a two-tab group, the index is part of the slot name */
const tabsSlots = {
  title0: (): VNode => h('span', 'JavaScript'),
  title1: (): VNode => h('span', 'TypeScript'),
  tab0: (): VNode => h('div', { class: 'panel-js' }, 'JavaScript content'),
  tab1: (): VNode => h('div', { class: 'panel-ts' }, 'TypeScript content'),
}

/** Slots of a group with a third tab, used to grow the tab list after mounting */
const grownTabsSlots = {
  ...tabsSlots,
  title2: (): VNode => h('span', 'Markdown'),
  tab2: (): VNode => h('div', { class: 'panel-md' }, 'Markdown content'),
}

const TabsHost = defineComponent({
  name: 'TabsHost',
  setup: (): (() => VNode) => () => h(VPTabs, { data: tabData }, tabsSlots),
})

const ActiveTabsHost = defineComponent({
  name: 'ActiveTabsHost',
  setup: (): (() => VNode) => () =>
    h(VPTabs, { active: 1, data: tabData }, tabsSlots),
})

const EmptyTabsHost = defineComponent({
  name: 'EmptyTabsHost',
  setup: (): (() => VNode) => () => h(VPTabs, { data: [] }, tabsSlots),
})

describe('regular tabs', () => {
  it('should render one tab button per tab and mark the active one', async () => {
    const wrapper = await mountVuePress({ rootComponent: TabsHost })
    const navs = wrapper.findAll('.vp-tab-nav')

    expect(navs).toHaveLength(2)
    expect(navs[0].classes()).toContain('active')
    expect(navs[0].attributes('role')).toBe('tab')
    expect(navs[0].attributes('aria-selected')).toBe('true')
    expect(navs[1].attributes('aria-selected')).toBe('false')
  })

  it('should use the tab class layout', async () => {
    const wrapper = await mountVuePress({ rootComponent: TabsHost })

    expect(wrapper.find('.vp-tabs').exists()).toBe(true)
    expect(wrapper.find('.vp-tabs-nav').exists()).toBe(true)
    expect(wrapper.findAll('.vp-tab-title')).toHaveLength(2)
    expect(wrapper.findAll('.vp-tab')).toHaveLength(2)
  })

  it('should activate the tab with Space and Enter', async () => {
    const wrapper = await mountVuePress({ rootComponent: TabsHost })

    await wrapper.findAll('.vp-tab-nav')[1].trigger('keydown', { key: 'Enter' })

    expect(wrapper.findAll('.vp-tab-nav')[1].classes()).toContain('active')

    await wrapper.findAll('.vp-tab-nav')[0].trigger('keydown', { key: ' ' })

    expect(wrapper.findAll('.vp-tab-nav')[0].classes()).toContain('active')
  })

  it('should only activate the panel of the active tab', async () => {
    const wrapper = await mountVuePress({ rootComponent: TabsHost })
    const panels = wrapper.findAll('.vp-tab')

    expect(panels).toHaveLength(2)
    expect(panels[0].classes()).toContain('active')
    expect(panels[1].classes()).not.toContain('active')
    // every panel keeps its own content
    expect(panels[0].find('.panel-js').exists()).toBe(true)
    expect(panels[1].find('.panel-ts').exists()).toBe(true)
  })

  it('should use the active prop as the initial tab', async () => {
    const wrapper = await mountVuePress({ rootComponent: ActiveTabsHost })

    expect(wrapper.findAll('.vp-tab-nav')[1].classes()).toContain('active')
    expect(wrapper.findAll('.vp-tab-nav')[0].classes()).not.toContain('active')
    expect(wrapper.findAll('.vp-tab')[1].classes()).toContain('active')
  })

  it('should switch the active tab when a tab button is clicked', async () => {
    const wrapper = await mountVuePress({ rootComponent: TabsHost })

    await wrapper.findAll('.vp-tab-nav')[1].trigger('click')

    expect(wrapper.findAll('.vp-tab-nav')[1].classes()).toContain('active')
    expect(wrapper.findAll('.vp-tab-nav')[0].classes()).not.toContain('active')
    expect(wrapper.findAll('.vp-tab')[1].classes()).toContain('active')
    expect(wrapper.findAll('.vp-tab')[0].classes()).not.toContain('active')
  })

  it('should move the active tab with the arrow keys', async () => {
    const wrapper = await mountVuePress({ rootComponent: TabsHost })

    await wrapper.findAll('.vp-tab-nav')[0].trigger('keydown', {
      key: 'ArrowRight',
    })

    expect(wrapper.findAll('.vp-tab-nav')[1].classes()).toContain('active')

    await wrapper.findAll('.vp-tab-nav')[1].trigger('keydown', {
      key: 'ArrowLeft',
    })

    expect(wrapper.findAll('.vp-tab-nav')[0].classes()).toContain('active')
  })

  it('should wrap the keyboard navigation when the tab list shrinks', async () => {
    const data = ref([{ id: 'js' }, { id: 'ts' }, { id: 'md' }])
    const Host = defineComponent({
      name: 'ShrinkingTabsHost',
      setup: (): (() => VNode) => () =>
        h(VPTabs, { data: data.value }, grownTabsSlots),
    })

    const wrapper = await mountVuePress({ rootComponent: Host })

    await wrapper.findAll('.vp-tab-nav')[1].trigger('click')
    data.value = [{ id: 'js' }, { id: 'ts' }]
    await flushPromises()

    const navs = wrapper.findAll('.vp-tab-nav')
    const focusSpy = vi.spyOn(navs[0].element as HTMLButtonElement, 'focus')

    await navs[1].trigger('keydown', { key: 'ArrowRight' })

    // the second tab is the last one now, so the focus wraps to the first
    expect(navs[0].classes()).toContain('active')
    expect(focusSpy).toHaveBeenCalledTimes(1)
    expect(wrapper.findAll('.vp-tab')[0].classes()).toContain('active')
  })

  it('should keep the panel ids in sync when the tabs are added', async () => {
    const data = ref([{ id: 'js' }, { id: 'ts' }])
    const Host = defineComponent({
      name: 'GrowingTabsHost',
      setup: (): (() => VNode) => () =>
        h(VPTabs, { data: data.value }, grownTabsSlots),
    })

    const wrapper = await mountVuePress({ rootComponent: Host })

    data.value = [{ id: 'js' }, { id: 'ts' }, { id: 'md' }]
    await flushPromises()

    const ids = wrapper.findAll('.vp-tab').map((el) => el.attributes('id'))
    const navs = wrapper.findAll('.vp-tab-nav')

    expect(ids).toHaveLength(3)
    expect(new Set(ids).size).toBe(3)

    // every panel has its own id, and every tab button points at it
    for (const [index, id] of ids.entries()) {
      expect(id).toBeTruthy()
      expect(navs[index].attributes('aria-controls')).toBe(id)
    }
  })

  it('should render nothing when there is no tab', async () => {
    const html = await renderVuePress({ rootComponent: EmptyTabsHost })

    expect(html).not.toContain('vp-tabs')
  })

  it('should follow the active prop when it changes', async () => {
    const active = ref(0)
    const Host = defineComponent({
      name: 'ActiveTabsHost',
      setup: (): (() => VNode) => () =>
        h(VPTabs, { active: active.value, data: tabData }, tabsSlots),
    })
    const wrapper = await mountVuePress({ rootComponent: Host })

    active.value = 1
    await flushPromises()

    expect(wrapper.findAll('.vp-tab-nav')[1].classes()).toContain('active')
    expect(wrapper.findAll('.vp-tab')[1].classes()).toContain('active')
  })

  it('should keep an active tab when the tab list shrinks', async () => {
    const data = ref([{ id: 'js' }, { id: 'ts' }, { id: 'md' }])
    const Host = defineComponent({
      name: 'ShrinkingTabsHost',
      setup: (): (() => VNode) => () =>
        h(VPTabs, { data: data.value }, grownTabsSlots),
    })
    const wrapper = await mountVuePress({ rootComponent: Host })

    await wrapper.findAll('.vp-tab-nav')[2].trigger('click')
    data.value = [{ id: 'js' }, { id: 'ts' }]
    await flushPromises()

    expect(wrapper.findAll('.vp-tab-nav')[1].classes()).toContain('active')
    expect(wrapper.findAll('.vp-tab')[1].classes()).toContain('active')
    expect(
      wrapper.findAll('.vp-tab').filter((el) => el.classes('active')),
    ).toHaveLength(1)
  })
})

const SyncTabsHost = defineComponent({
  name: 'SyncTabsHost',
  setup: (): (() => VNode) => () =>
    h('div', [
      h(VPTabs, { data: tabData, tabId: 'tabs-sync' }, tabsSlots),
      h(VPTabs, { data: tabData, tabId: 'tabs-sync' }, tabsSlots),
    ]),
})

describe('regular tabs group', () => {
  it('should sync the selected tab across the instances of the same group', async () => {
    const wrapper = await mountVuePress({ rootComponent: SyncTabsHost })
    const groups = wrapper.findAll('.vp-tabs')

    expect(groups).toHaveLength(2)
    expect(groups[0].findAll('.vp-tab-nav')[0].classes()).toContain('active')
    expect(groups[1].findAll('.vp-tab-nav')[0].classes()).toContain('active')

    await groups[0].findAll('.vp-tab-nav')[1].trigger('click')
    await flushPromises()

    expect(groups[1].findAll('.vp-tab-nav')[1].classes()).toContain('active')
    expect(groups[1].findAll('.vp-tab-nav')[0].classes()).not.toContain(
      'active',
    )
  })

  it('should not store the tab when an unhandled key is pressed', async () => {
    const Host = defineComponent({
      name: 'UnhandledKeyTabsHost',
      setup: (): (() => VNode) => () =>
        h(VPTabs, { data: tabData, tabId: 'tabs-unhandled-key' }, tabsSlots),
    })

    const wrapper = await mountVuePress({ rootComponent: Host })

    await wrapper.findAll('.vp-tab-nav')[0].trigger('keydown', { key: 'Tab' })
    await flushPromises()

    expect(
      readStoredTabs('VUEPRESS_TAB_STORE')['tabs-unhandled-key'],
    ).toBeUndefined()
  })

  it('should store the tab after a handled key is pressed', async () => {
    const Host = defineComponent({
      name: 'HandledKeyTabsHost',
      setup: (): (() => VNode) => () =>
        h(VPTabs, { data: tabData, tabId: 'tabs-handled-key' }, tabsSlots),
    })

    const wrapper = await mountVuePress({ rootComponent: Host })

    await wrapper.findAll('.vp-tab-nav')[0].trigger('keydown', {
      key: 'ArrowRight',
    })
    await flushPromises()

    expect(readStoredTabs('VUEPRESS_TAB_STORE')['tabs-handled-key']).toBe(
      tabData[1].id,
    )
  })
})

// Event dispatched by `VPCodeTabs`, which `@vuepress/shiki-twoslash` listens to
const CODE_TAB_ACTIVATE_EVENT = 'vuepress:codeTabActivate'

const SingleCodeTabsHost = defineComponent({
  name: 'SingleCodeTabsHost',
  setup: (): (() => VNode) => () => h(VPCodeTabs, { data: tabData }, tabsSlots),
})

const StoredCodeTabsHost = defineComponent({
  name: 'StoredCodeTabsHost',
  setup: (): (() => VNode) => () =>
    h('div', [
      h(VPCodeTabs, { data: tabData, tabId: 'code-tabs-event' }, tabsSlots),
      h(VPCodeTabs, { data: tabData, tabId: 'code-tabs-event' }, tabsSlots),
    ]),
})

// Panels that are active when the activate event is dispatched
const activatedPanelsAfter = async (
  wrapper: VueWrapper,
  switchTab: () => Promise<void>,
): Promise<Element[]> => {
  const activatedPanels: Element[] = []
  const onActivate = (): void => {
    const activePanel = wrapper.find('.vp-code-tab.active')

    activatedPanels.push(activePanel.element)
  }

  window.addEventListener(CODE_TAB_ACTIVATE_EVENT, onActivate)
  await switchTab()
  await flushPromises()
  window.removeEventListener(CODE_TAB_ACTIVATE_EVENT, onActivate)

  return activatedPanels
}

const CodeTabsHost = defineComponent({
  name: 'CodeTabsHost',
  setup: (): (() => VNode) => () =>
    h('div', [
      h(VPCodeTabs, { data: tabData, tabId: 'code-tabs-sync' }, tabsSlots),
      h(VPCodeTabs, { data: tabData, tabId: 'code-tabs-sync' }, tabsSlots),
    ]),
})

describe('code tabs', () => {
  it('should use the code tab class layout', async () => {
    const wrapper = await mountVuePress({ rootComponent: SingleCodeTabsHost })

    expect(wrapper.find('.vp-code-tabs-nav').exists()).toBe(true)
    expect(wrapper.findAll('.vp-code-tab-title')).toHaveLength(2)
    expect(wrapper.findAll('.vp-code-tab')).toHaveLength(2)
  })

  it('should dispatch the activate event once the new panel is rendered', async () => {
    const wrapper = await mountVuePress({ rootComponent: SingleCodeTabsHost })
    const activatedPanels = await activatedPanelsAfter(wrapper, async () => {
      await wrapper.findAll('.vp-code-tab-nav')[1].trigger('click')
    })

    // the listener already sees the new panel, and is notified only once
    expect(activatedPanels).toStrictEqual([
      wrapper.findAll('.vp-code-tab')[1].element,
    ])
  })

  it('should dispatch the activate event when restoring a stored tab on mount', async () => {
    const tabId = 'code-tabs-mount'
    const Host = defineComponent({
      name: 'MountedCodeTabsHost',
      setup: (): (() => VNode) => () =>
        h(VPCodeTabs, { data: tabData, tabId }, tabsSlots),
    })

    const first = await mountVuePress({ rootComponent: Host })

    await first.findAll('.vp-code-tab-nav')[1].trigger('click')
    await flushPromises()
    first.unmount()

    const events: Event[] = []
    const onActivate = (event: Event): void => {
      events.push(event)
    }
    window.addEventListener(CODE_TAB_ACTIVATE_EVENT, onActivate)
    const second = await mountVuePress({ rootComponent: Host })
    await flushPromises()
    window.removeEventListener(CODE_TAB_ACTIVATE_EVENT, onActivate)

    expect(second.findAll('.vp-code-tab-nav')[1].classes()).toContain('active')
    expect(events).toHaveLength(1)
  })

  it('should dispatch the activate event when a tab is switched with the keyboard', async () => {
    const wrapper = await mountVuePress({ rootComponent: SingleCodeTabsHost })
    const activatedPanels = await activatedPanelsAfter(wrapper, async () => {
      await wrapper.findAll('.vp-code-tab-nav')[0].trigger('keydown', {
        key: 'ArrowRight',
      })
    })

    expect(activatedPanels).toStrictEqual([
      wrapper.findAll('.vp-code-tab')[1].element,
    ])
  })

  it('should dispatch the activate event once per group instance', async () => {
    const wrapper = await mountVuePress({ rootComponent: StoredCodeTabsHost })
    const activatedPanels = await activatedPanelsAfter(wrapper, async () => {
      await wrapper.findAll('.vp-code-tab-nav')[1].trigger('click')
    })

    // the clicked group and the group that follows the stored tab are both
    // notified, and neither of them notifies twice for the same switch
    expect(activatedPanels).toHaveLength(2)
  })

  it('should not dispatch the activate event for the active tab', async () => {
    const wrapper = await mountVuePress({ rootComponent: SingleCodeTabsHost })
    const activatedPanels = await activatedPanelsAfter(wrapper, async () => {
      await wrapper.findAll('.vp-code-tab-nav')[0].trigger('click')
    })

    expect(activatedPanels).toHaveLength(0)
  })

  it('should not dispatch the activate event for regular tabs', async () => {
    const wrapper = await mountVuePress({ rootComponent: TabsHost })
    const events: Event[] = []
    const onActivate = (event: Event): void => {
      events.push(event)
    }

    window.addEventListener(CODE_TAB_ACTIVATE_EVENT, onActivate)
    await wrapper.findAll('.vp-tab-nav')[1].trigger('click')
    await flushPromises()
    window.removeEventListener(CODE_TAB_ACTIVATE_EVENT, onActivate)

    expect(events).toHaveLength(0)
  })

  it('should sync the selected tab across the instances of the same group', async () => {
    const wrapper = await mountVuePress({ rootComponent: CodeTabsHost })
    const groups = wrapper.findAll('.vp-code-tabs')

    expect(groups).toHaveLength(2)
    expect(groups[0].findAll('.vp-code-tab-nav')[0].classes()).toContain(
      'active',
    )
    expect(groups[1].findAll('.vp-code-tab-nav')[0].classes()).toContain(
      'active',
    )

    await groups[0].findAll('.vp-code-tab-nav')[1].trigger('click')
    await flushPromises()

    expect(groups[1].findAll('.vp-code-tab-nav')[1].classes()).toContain(
      'active',
    )
    expect(groups[1].findAll('.vp-code-tab-nav')[0].classes()).not.toContain(
      'active',
    )
  })

  it('should keep the panel ids in sync when the tabs are added', async () => {
    const data = ref([{ id: 'js' }, { id: 'ts' }])
    const Host = defineComponent({
      name: 'GrowingCodeTabsHost',
      setup: (): (() => VNode) => () =>
        h(VPCodeTabs, { data: data.value }, grownTabsSlots),
    })

    const wrapper = await mountVuePress({ rootComponent: Host })

    data.value = [{ id: 'js' }, { id: 'ts' }, { id: 'md' }]
    await flushPromises()

    const ids = wrapper.findAll('.vp-code-tab').map((el) => el.attributes('id'))
    const navs = wrapper.findAll('.vp-code-tab-nav')

    expect(ids).toHaveLength(3)
    expect(new Set(ids).size).toBe(3)

    // every panel has its own id, and every tab button points at it
    for (const [index, id] of ids.entries()) {
      expect(id).toBeTruthy()
      expect(navs[index].attributes('aria-controls')).toBe(id)
    }
  })

  it('should restore the stored tab of the group', async () => {
    const Host = defineComponent({
      name: 'RestoreCodeTabs',
      setup: (): (() => VNode) => () =>
        h(VPCodeTabs, { data: tabData, tabId: 'code-tabs-restore' }, tabsSlots),
    })

    const first = await mountVuePress({ rootComponent: Host })

    await first.findAll('.vp-code-tab-nav')[1].trigger('click')
    await flushPromises()

    // a new instance of the same group picks up the stored tab
    const second = await mountVuePress({ rootComponent: Host })

    expect(second.findAll('.vp-code-tab-nav')[1].classes()).toContain('active')
  })

  it('should wrap the keyboard navigation when the tab list shrinks', async () => {
    const data = ref([{ id: 'js' }, { id: 'ts' }, { id: 'md' }])
    const Host = defineComponent({
      name: 'ShrinkingCodeTabsHost',
      setup: (): (() => VNode) => () =>
        h(VPCodeTabs, { data: data.value }, grownTabsSlots),
    })

    const wrapper = await mountVuePress({ rootComponent: Host })

    await wrapper.findAll('.vp-code-tab-nav')[1].trigger('click')
    data.value = [{ id: 'js' }, { id: 'ts' }]
    await flushPromises()

    const navs = wrapper.findAll('.vp-code-tab-nav')
    const focusSpy = vi.spyOn(navs[0].element as HTMLButtonElement, 'focus')

    await navs[1].trigger('keydown', { key: 'ArrowRight' })
    await flushPromises()

    expect(navs[0].classes()).toContain('active')
    expect(focusSpy).toHaveBeenCalledTimes(1)
    expect(wrapper.findAll('.vp-code-tab')[0].classes()).toContain('active')
  })

  it('should not store the tab when an unhandled key is pressed', async () => {
    const Host = defineComponent({
      name: 'UnhandledKeyCodeTabsHost',
      setup: (): (() => VNode) => () =>
        h(
          VPCodeTabs,
          { data: tabData, tabId: 'code-tabs-unhandled-key' },
          tabsSlots,
        ),
    })

    const wrapper = await mountVuePress({ rootComponent: Host })

    await wrapper.findAll('.vp-code-tab-nav')[0].trigger('keydown', {
      key: 'Tab',
    })
    await flushPromises()

    expect(
      readStoredTabs('VUEPRESS_CODE_TAB_STORE')['code-tabs-unhandled-key'],
    ).toBeUndefined()
  })

  it('should store the tab after a handled key is pressed', async () => {
    const Host = defineComponent({
      name: 'HandledKeyCodeTabsHost',
      setup: (): (() => VNode) => () =>
        h(
          VPCodeTabs,
          { data: tabData, tabId: 'code-tabs-handled-key' },
          tabsSlots,
        ),
    })

    const wrapper = await mountVuePress({ rootComponent: Host })

    await wrapper.findAll('.vp-code-tab-nav')[0].trigger('keydown', {
      key: 'ArrowRight',
    })
    await flushPromises()

    expect(
      readStoredTabs('VUEPRESS_CODE_TAB_STORE')['code-tabs-handled-key'],
    ).toBe(tabData[1].id)
  })
})
