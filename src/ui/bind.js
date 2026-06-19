// Subscribes fn to manager.on(event) and calls fn(initVal) once immediately.
// initVal is optional — omit it when fn reads current state from the manager itself.
export function bind(manager, event, fn, initVal) {
  manager.on(event, fn)
  fn(initVal)
}
