/**
 * Vue2 usage example.
 *
 * Put this in your Vue2 project entry file, usually src/main.js.
 */

import Vue from 'vue'
import App from './App.vue'

// 1. Import the runtime adapter.
import { createScreenUnitAdapter } from 'screen-unit-adapter'

// 2. Import default CSS variables.
import 'screen-unit-adapter/styles/screen-unit.css'

// 3. Create the adapter once.
//    Most dashboard design drafts are 1920 × 1080.
const screenAdapter = createScreenUnitAdapter({
  designWidth: 1920,
  designHeight: 1080,
  mode: 'contain',
  debounce: 60
})

// Optional: expose it for manual update after route/tab changes.
Vue.prototype.$screenAdapter = screenAdapter

new Vue({
  render: h => h(App)
}).$mount('#app')
