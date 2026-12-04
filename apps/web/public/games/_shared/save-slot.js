// Each tab owns its last successful snapshot. Never replace a newer tab's save.
(function (root) {
  root.ArcadeSaveSlot = function (key) {
    let storage,
      last,
      conflict = false;
    try {
      storage = root.localStorage;
      last = storage.getItem(key);
    } catch {
      storage = null;
    }
    return {
      get conflict() {
        return conflict;
      },
      write(text) {
        try {
          if (!storage || conflict) return false;
          if (storage.getItem(key) !== last) {
            conflict = true;
            return false;
          }
          if (text !== last) {
            storage.setItem(key, text);
            last = text;
          }
          return true;
        } catch {
          return false;
        }
      },
    };
  };
})(globalThis);
