import { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description: string;
  image?: string;
  noIndex?: boolean;
}

const DEFAULT_OG_IMAGE = '/assets/images/hero_senegal_sunset_road_1797520302373.jpg';

export default function SeoHead({
  title,
  description,
  image,
  noIndex = false,
}: SeoHeadProps) {
  useEffect(() => {
    document.title = title;

    const updateMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) {
        el.setAttribute('content', content);
      }
    };

    const currentUrl = `${window.location.origin}${window.location.pathname}`;
    const safeImagePath =
      image && image.startsWith('/') ? image : DEFAULT_OG_IMAGE;
    const absoluteImageUrl = `${window.location.origin}${safeImagePath}`;

    updateMeta('meta[name="description"]', description);
    updateMeta('meta[name="robots"]', noIndex ? 'noindex, nofollow' : 'index, follow');
    updateMeta('meta[property="og:title"]', title);
    updateMeta('meta[property="og:description"]', description);
    updateMeta('meta[property="og:url"]', currentUrl);
    updateMeta('meta[property="og:image"]', absoluteImageUrl);
    updateMeta('meta[name="twitter:title"]', title);
    updateMeta('meta[name="twitter:description"]', description);
    updateMeta('meta[name="twitter:image"]', absoluteImageUrl);

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', currentUrl);
    }
  }, [title, description, image, noIndex]);

  return null;
}
