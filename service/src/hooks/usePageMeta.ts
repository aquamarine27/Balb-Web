import { useEffect } from 'react';

export interface PageMeta {
  title: string;
  description: string;
  image?: string;
  noindex?: boolean;
}

// ставит значение тега и возвращает функцию, которая вернёт как было
function setTag(selector: string, create: () => HTMLElement, attr: string, value?: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  const prev = el?.getAttribute(attr) ?? null;
  if (value === undefined) {
    el?.remove();
  } else {
    el ??= document.head.appendChild(create());
    el.setAttribute(attr, value);
  }
  return () => {
    if (prev === null) return el?.remove();
    el ??= create();
    el.setAttribute(attr, prev);
    if (!el.isConnected) document.head.appendChild(el);
  };
}

function meta(attr: 'name' | 'property', key: string, value?: string) {
  const create = () => {
    const el = document.createElement('meta');
    el.setAttribute(attr, key);
    return el;
  };
  return setTag(`meta[${attr}="${key}"]`, create, 'content', value);
}


export function usePageMeta(page: PageMeta | null) {
  const { title, description, image, noindex } = page ?? {};
  useEffect(() => {
    if (title === undefined || description === undefined) return;
    const prevTitle = document.title;
    document.title = title;
    const url = location.origin + location.pathname;
    const imageUrl = image ? new URL(image, location.origin).href : undefined;
    const restore = [
      meta('name', 'description', description),
      meta('property', 'og:title', title),
      meta('property', 'og:description', description),
      meta('property', 'og:url', url),
      meta('property', 'og:image', imageUrl),
      meta('name', 'twitter:card', imageUrl ? 'summary_large_image' : 'summary'),
      meta('name', 'robots', noindex ? 'noindex, nofollow' : undefined),
      setTag('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), 'href', url),
    ];
    return () => {
      document.title = prevTitle;
      restore.forEach((undo) => undo());
    };
  }, [title, description, image, noindex]);
}
