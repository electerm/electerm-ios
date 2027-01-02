// Supply long presses for menus outside the shared touch handler.
import './ios-longpress-menu.js'

// iOS WKWebView has no requestIdleCallback. bookmark-form's save path wraps
// addItem/editItem in runIdle() -> window.requestIdleCallback; without this
// polyfill every save silently throws "undefined is not a function" and the
// bookmark never reaches the store (connect/test paths don't use runIdle,
// which is why those buttons still work). Semantics follow the spec draft:
// call the callback ASAP with a deadline, support options.timeout, return a
// cancellable id.
if (typeof window.requestIdleCallback !== 'function') {
  window.requestIdleCallback = function (onIdle, options) {
    const start = Date.now()
    return window.setTimeout(function () {
      onIdle({
        didTimeout: false,
        timeRemaining: function () {
          return Math.max(0, 50 - (Date.now() - start))
        }
      })
    }, options && options.timeout ? 1 : 0)
  }
  window.cancelIdleCallback = function (id) {
    clearTimeout(id)
  }
}
