import * as hooks from './hooks.js';

export function runHook(name, state) {
  const handler = hooks[name];
  if (typeof handler !== 'function') {
    throw new Error(`Unknown hook: ${name}`);
  }
  return handler(state);
}

export function bootstrap(state) {
  return runHook('onInit', state);
}
