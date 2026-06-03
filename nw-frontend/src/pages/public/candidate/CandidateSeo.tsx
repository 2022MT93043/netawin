import { useEffect } from 'react';

export default function CandidateSeo({
  name,
  description,
  image,
  url,
}: {
  name?: string;
  description?: string;
  image?: string;
  url?: string;
}) {
  useEffect(() => {
    if (name) document.title = `${name} — Candidate Mini-site`;

    const setMeta = (key: string, value: string) => {
      let el = document.querySelector(`meta[name="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.name = key;
        document.head.appendChild(el);
      }
      el.content = value;
    };

    if (description) setMeta('description', description);
    if (url) {
      let og = document.querySelector('meta[property="og:url"]') as HTMLMetaElement | null;
      if (!og) {
        og = document.createElement('meta');
        og.setAttribute('property', 'og:url');
        document.head.appendChild(og);
      }
      og.content = url;
    }

    if (image) {
      let ogImg = document.querySelector('meta[property="og:image"]') as HTMLMetaElement | null;
      if (!ogImg) {
        ogImg = document.createElement('meta');
        ogImg.setAttribute('property', 'og:image');
        document.head.appendChild(ogImg);
      }
      ogImg.content = image;
    }
  }, [name, description, image, url]);

  return null;
}
