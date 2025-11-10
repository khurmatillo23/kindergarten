/// <reference lib="webworker" />

export {}

const sw = self as unknown as ServiceWorkerGlobalScope

sw.addEventListener('install', (event) => {
  const installEvent = event as ExtendableEvent
  installEvent.waitUntil(sw.skipWaiting())
})

sw.addEventListener('activate', (event) => {
  const activateEvent = event as ExtendableEvent
  activateEvent.waitUntil(sw.clients.claim())
})



