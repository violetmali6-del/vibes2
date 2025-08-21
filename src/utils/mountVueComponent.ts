import { createApp, h, type Component } from 'vue'

export function mountVueComponent<TProps extends Record<string, any>>(
  component: Component,
  props: TProps
): HTMLElement {
  const container = document.createElement('div')
  createApp(h(component, props)).mount(container)
  return container
}
