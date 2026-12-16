import fetch, { FormData, Headers, Request, Response } from 'node-fetch'

// Node 18 lazily loads Undici even on a FormData or Request property read.
// Its HTTP parser needs WebAssembly, which jitless iOS Node cannot provide.
// Replace the accessors without invoking them, leaving native fetch elsewhere.
if (typeof WebAssembly === 'undefined') {
  for (const [name, value] of Object.entries({ fetch, FormData, Headers, Request, Response })) {
    Object.defineProperty(globalThis, name, {
      value,
      configurable: true,
      writable: true,
      enumerable: name === 'fetch'
    })
  }
}
