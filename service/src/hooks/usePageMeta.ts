import { useEffect } from 'react';

export interface PageMeta {
  title: string;
  description: string;
  image?: string;
  noindex?: boolean;
}

// Reversible tags (usePageMeta)
function setTag(selector: string, create: () => HTMLElement, attribute: string, value?: string) {
  let element = document.head.querySelector<HTMLElement>(selector);
  const previousValue = element?.getAttribute(attribute) ?? null;

  if (value === undefined) {
    element?.remove();
  } else {
    element ??= document.head.appendChild(create());
    element.setAttribute(attribute, value);
  }

  return () => {
    if (previousValue === null) return element?.remove();
    element ??= create();
    element.setAttribute(attribute, previousValue);
    if (!element.isConnected) document.head.appendChild(element);
  };
}

function meta(attribute: 'name' | 'property', key: string, value?: string) {
  const create = () => {
    const element = document.createElement('meta');
    element.setAttribute(attribute, key);
    return element;
  };

  return setTag(`meta[${attribute}="${key}"]`, create, 'content', value);
}

export function usePageMeta(page: PageMeta | null) {
  const { title, description, image, noindex } = page ?? {};

  useEffect(() => {
    if (title === undefined || description === undefined) return;

    const previousTitle = document.title;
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
      document.title = previousTitle;
      restore.forEach((undo) => undo());
    };
  }, [title, description, image, noindex]);
}
