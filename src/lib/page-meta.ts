import { useEffect } from 'react';

export interface PageMeta {
  title: string;
  description: string;
}

const upsert = (selector: string, content: string) => {
  let tag = document.head.querySelector<HTMLMetaElement>(selector);
  if (!tag) {
    tag = document.createElement('meta');
    const attribute = selector.includes('property=') ? 'property' : 'name';
    const value = selector.slice(selector.indexOf('"') + 1, selector.lastIndexOf('"'));
    tag.setAttribute(attribute, value);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
};

export const usePageMeta = ({ title, description }: PageMeta) => {
  useEffect(() => {
    document.title = title;
    upsert('meta[name="description"]', description);
    upsert('meta[property="og:title"]', title);
    upsert('meta[property="og:description"]', description);
    upsert('meta[property="og:url"]', window.location.href);
    upsert('meta[name="twitter:title"]', title);
    upsert('meta[name="twitter:description"]', description);
  }, [title, description]);
};
