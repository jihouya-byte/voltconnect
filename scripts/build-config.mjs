export const base = process.env.PAGES_BASE_PATH || '/';
if (!/^\/(?:[A-Za-z0-9._-]+\/)*$/.test(base)) {
  throw new Error('PAGES_BASE_PATH must be an absolute URL path ending in /');
}

export const seoMode = process.env.SEO_MODE || (base === '/' ? 'production' : 'preview');
if (!['production', 'preview'].includes(seoMode) || (base !== '/' && seoMode !== 'preview')) {
  throw new Error('SEO_MODE must be production or preview, and subpath builds require preview');
}

export const preview = seoMode === 'preview';
