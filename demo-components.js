'use strict';

// Mount the shared buttons while keeping the Demo's native form and click handlers.
const demoButtonInstances = new Map();

function mountDemoButtons(container) {
  if (!window.Vue?.options.components.ZqButton) return;

  for (const [button, component] of demoButtonInstances) {
    if (!button.isConnected) {
      component.$destroy();
      demoButtonInstances.delete(button);
    }
  }

  for (const button of container.querySelectorAll('button[data-zq-button]:not(.zq-button)')) {
    const component = new Vue({
      render(create) {
        return create('ZqButton', {
          attrs: {
            type: button.dataset.zqButton || 'default',
            'native-type': button.type,
            disabled: button.disabled
          }
        }, [button.textContent]);
      }
    }).$mount();

    // ZqButton reads the host route when handling clicks.
    component.$children[0].$route = { path: location.pathname };
    const rendered = component.$el;
    for (const attribute of button.attributes) {
      if (attribute.name !== 'class') rendered.setAttribute(attribute.name, attribute.value);
    }
    rendered.classList.add(...button.classList);
    button.replaceWith(rendered);
    demoButtonInstances.set(rendered, component);
  }
}

document.addEventListener('DOMContentLoaded', () => mountDemoButtons(document));
