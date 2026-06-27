/**
 * Vue3 usage example.
 *
 * Put this in your Vue3 project entry file, usually src/main.js.
 */

import { createApp } from 'vue'
import App from './App.vue'

import { createScreenUnitAdapter } from 'screen-unit-adapter'
import 'screen-unit-adapter/styles/screen-unit.css'

const app = createApp(App)

const screenAdapter = createScreenUnitAdapter({
  designWidth: 1920,
  designHeight: 1080,
  mode: 'contain'
})

app.provide('screenAdapter', screenAdapter)
app.mount('#app')
