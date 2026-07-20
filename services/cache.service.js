const cacheStore = new Map();

function initCache() {
  setInterval(() => {
    const now = Date.now();
    cacheStore.forEach((value, key) => {
      if (value.expiry && value.expiry < now) {
        cacheStore.delete(key);
      }
    });
  }, 60000);
}

async function getOrSet(key, fetchFn, ttlSeconds = 300) {
  const cached = cacheStore.get(key);
  if (cached && cached.expiry > Date.now()) {
    return cached.data;
  }

  const data = await fetchFn();

  cacheStore.set(key, {
    data,
    expiry: Date.now() + ttlSeconds * 1000,
  });

  return data;
}

function clearCache(pattern = null) {
  if (!pattern) {
    cacheStore.clear();
    return;
  }

  cacheStore.forEach((_, key) => {
    if (key.includes(pattern)) {
      cacheStore.delete(key);
    }
  });
}

module.exports = {
  initCache,
  getOrSet,
  clearCache,
};
