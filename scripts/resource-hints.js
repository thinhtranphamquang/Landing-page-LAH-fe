import { portraitHeroMedia } from '../src/assets/heroConfig.js';

// Build hooks reference the emitted files, so hints and JSX share Vite's hashes.
export function resourceHints(apiUrl, mediaUrl) {
  const files = {
    desktop: 'src/assets/images/artist-intro.webp',
    portrait: 'src/assets/images/artist-intro-portrait.webp',
    font: 'src/assets/fonts/raleway-latin.woff2',
  };
  let config;
  return {
    name: 'lah-resource-hints',
    configResolved(value) { config = value; },
    transformIndexHtml: {
      order: 'post',
      handler(html, context) {
        const urls = Object.fromEntries(Object.entries(files).map(([key, file]) => {
          if (config.command !== 'build') return [key, config.base + file];
          const name = file.split('/').pop();
          const asset = Object.values(context.bundle).find(value => value.type === 'asset' && (value.names?.includes(name) || value.name === name));
          if (!asset) throw new Error(`Missing resource hint asset: ${name}`);
          return [key, config.base + asset.fileName];
        }));
        let apiOrigin;
        try { const u = new URL(apiUrl); if (['https:', 'http:'].includes(u.protocol) && !u.username && !u.password) apiOrigin = u.origin; } catch { /* Relative API shares the document origin. */ }
        // Public media CDN (Supabase Storage). <img>/<video> fetch no-cors, so the
        // connection must be opened without crossorigin to be reused.
        let mediaOrigin;
        try {
          const u = new URL(mediaUrl);
          const local = ['localhost', '127.0.0.1'].includes(u.hostname);
          if ((u.protocol === 'https:' || (u.protocol === 'http:' && local)) && !u.username && !u.password && u.origin !== apiOrigin) mediaOrigin = u.origin;
        } catch { /* No media CDN configured. */ }
        const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
        // The explicit marker is after viewport metadata, before blocking CSS.
        // A script appended at the end of head would wait for that stylesheet.
        const marker = '<!-- lah-resource-hints -->';
        if (!html.includes(marker)) throw new Error('Missing early resource hint marker');
        const script = `(()=>{const add=(values)=>{const link=document.createElement('link');Object.assign(link,values);document.head.append(link)};${apiOrigin ? `if(location.origin!==${json(apiOrigin)})add({rel:'preconnect',href:${json(apiOrigin)},crossOrigin:'anonymous'});` : ''}${mediaOrigin ? `if(location.origin!==${json(mediaOrigin)})add({rel:'preconnect',href:${json(mediaOrigin)}});` : ''}add({rel:'preload',as:'font',type:'font/woff2',crossOrigin:'anonymous',href:${json(urls.font)}});if((location.pathname.replace(/\\/+$/,'')||'/')==='/'){add({rel:'preload',as:'image',type:'image/webp',fetchPriority:'high',href:matchMedia(${json(portraitHeroMedia)}).matches?${json(urls.portrait)}:${json(urls.desktop)}})}})();`;
        return html.replace(marker, `<script>${script}</script>`);
      },
    },
  };
}
