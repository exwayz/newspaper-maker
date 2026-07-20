const _listeners = new Map();

export const EventBus = {
  on(event, handler) {
    if (!_listeners.has(event)) _listeners.set(event, new Set());
    _listeners.get(event).add(handler);
    return () => this.off(event, handler);
  },

  off(event, handler) {
    const set = _listeners.get(event);
    if (set) set.delete(handler);
  },

  emit(event, data) {
    const set = _listeners.get(event);
    if (set) {
      for (const handler of set) {
        try { handler(data); }
        catch (e) { console.error(`EventBus error on "${event}":`, e); }
      }
    }
  },

  once(event, handler) {
    const wrapper = (data) => {
      this.off(event, wrapper);
      handler(data);
    };
    return this.on(event, wrapper);
  },

  clear() {
    _listeners.clear();
  }
};
