import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { env } from '@/config/env';

interface PageMeta {
  title: string;
  description?: string;
  /** Portal and auth pages should not be indexed. */
  noindex?: boolean;
}

const DEFAULT_DESCRIPTION =
  'DeskFlow gives IT teams owner-approved remote access to the Windows computers they support: live screen, permitted input, and a record of every session.';

function setMeta(attr: 'name' | 'property', key: string, content: string | null) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (content === null) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = href;
}

/** Title, description, canonical and Open Graph tags for the current route (client-rendered SPA). */
export function usePageMeta({ title, description = DEFAULT_DESCRIPTION, noindex = false }: PageMeta) {
  const { pathname } = useLocation();
  useEffect(() => {
    const fullTitle =
      title === 'DeskFlow' ? 'DeskFlow — Remote desktop and remote support for IT teams' : title.startsWith('DeskFlow') ? title : `${title} — DeskFlow`;
    document.title = fullTitle;
    // Router paths exclude the deploy sub-path (BASE_URL), so add it when VITE_SITE_URL is not set.
    const origin = env.siteUrl ?? `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/+$/, '')}`;
    const url = `${origin}${pathname}`;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : null);
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', env.ogImageUrl ? new URL(env.ogImageUrl, origin).toString() : null);
    setCanonical(url);
  }, [title, description, noindex, pathname]);
}
