import axios from 'axios';
import axiosInstance from '../axiosConfig';

const CACHE_TTL_MS = 20 * 1000;
const referenceCache = new Map();

const isCacheableReadUrl = (url = '') => {
  if (/\/(fees|auth|next-|profile|dashboard|analytics)/.test(url)) return false;
  return (
    /\/(departments|semesters|events|notifications)(\/|\?|$)/.test(url) ||
    /\/subjects(\?|$)/.test(url) ||
    /\/admin\/admins(\/|\?|$)/.test(url)
  );
};

export const clearApiReferenceCache = () => {
  referenceCache.clear();
};

const wrapInstance = (instance) => {
  if (instance.__fastCacheWrapped) return;
  instance.__fastCacheWrapped = true;

  const origGet = instance.get.bind(instance);
  instance.get = async (url, config = {}) => {
    if (isCacheableReadUrl(url) && !config?.bypassCache) {
      const tokenKey =
        config?.headers?.Authorization ||
        localStorage.getItem('authToken') ||
        localStorage.getItem('token') ||
        'anon';
      const key = `${url}::${JSON.stringify(config?.params || {})}::${tokenKey}`;
      const hit = referenceCache.get(key);
      if (hit && Date.now() - hit.ts < CACHE_TTL_MS) {
        return { ...hit.response, data: hit.response.data };
      }
      const response = await origGet(url, config);
      if (response?.status === 200) {
        referenceCache.set(key, { ts: Date.now(), response });
      }
      return response;
    }
    return origGet(url, config);
  };

  ['post', 'put', 'patch', 'delete'].forEach((method) => {
    const origMethod = instance[method].bind(instance);
    instance[method] = async (...args) => {
      try {
        return await origMethod(...args);
      } finally {
        clearApiReferenceCache();
      }
    };
  });
};

export const setupAxiosFastCache = () => {
  wrapInstance(axios);
  wrapInstance(axiosInstance);
};
