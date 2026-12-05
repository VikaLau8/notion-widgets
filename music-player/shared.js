/* Shared helpers for the music player widget and its maker.
   Everything lives in the widget link itself (no server, no account). */
(function (global) {
  'use strict';

  /* ---------- fonts ---------- */
  const FONTS = {
    'Lora':             { g: 'Lora:ital,wght@0,400;0,600;1,400', stack: 'serif' },
    'Playfair Display': { g: 'Playfair+Display:wght@400;600',   stack: 'serif' },
    'DM Serif Display': { g: 'DM+Serif+Display',                stack: 'serif' },
    'Fraunces':         { g: 'Fraunces:wght@400;600',           stack: 'serif' },
    'Quicksand':        { g: 'Quicksand:wght@400;600',          stack: 'sans-serif' },
    'Nunito':           { g: 'Nunito:wght@400;700',             stack: 'sans-serif' },
    'Inter':            { g: 'Inter:wght@400;600',              stack: 'sans-serif' },
    'Space Mono':       { g: 'Space+Mono:wght@400;700',         stack: 'monospace' },
    'Caveat':           { g: 'Caveat:wght@500;700',             stack: 'cursive' },
    'System':           { g: null, stack: 'system-ui, -apple-system, "Segoe UI", sans-serif' }
  };
  function fontStack(name) {
    const f = FONTS[name] || FONTS.System;
    return f.g ? `"${name}", ${f.stack}` : f.stack;
  }
  function fontHref(names) {
    const fams = [...new Set(names)].map(n => FONTS[n] && FONTS[n].g).filter(Boolean);
    return fams.length ? 'https://fonts.googleapis.com/css2?' + fams.map(f => 'family=' + f).join('&') + '&display=swap' : '';
  }

  /* ---------- colour presets ---------- */
  const PRESETS = [
    { name: 'Blue Note Café', theme: { card: '#f6ecdc', text: '#2a201b', muted: '#7b6a5c', accent: '#2f7d5d', fontT: 'Lora', fontB: 'Lora', shadow: 'soft', border: false } },
    { name: 'Midnight Jazz',  theme: { card: '#1c1a24', text: '#f4ecdd', muted: '#a49db4', accent: '#e3a857', fontT: 'Playfair Display', fontB: 'Lora', shadow: 'lifted', border: false } },
    { name: 'Sakura Milk',    theme: { card: '#fff1f4', text: '#5b2b3b', muted: '#a77786', accent: '#e7799b', fontT: 'Quicksand', fontB: 'Quicksand', shadow: 'soft', border: false } },
    { name: 'Matcha Latte',   theme: { card: '#eef2e3', text: '#2e3a28', muted: '#74806a', accent: '#6b9150', fontT: 'Fraunces', fontB: 'Nunito', shadow: 'soft', border: false } },
    { name: 'Lavender Haze',  theme: { card: '#f0ebfa', text: '#362c50', muted: '#867ba3', accent: '#8c6bd6', fontT: 'DM Serif Display', fontB: 'Nunito', shadow: 'soft', border: false } },
    { name: 'Cherry Cola',    theme: { card: '#2b1013', text: '#ffe8e2', muted: '#cf9d97', accent: '#ff5a66', fontT: 'Fraunces', fontB: 'Inter', shadow: 'lifted', border: false } },
    { name: 'Lo-fi Notebook', theme: { card: '#fdfbf3', text: '#2c2c2c', muted: '#8a877c', accent: '#f2a65a', fontT: 'Caveat', fontB: 'Space Mono', shadow: 'soft', border: true } },
    { name: 'Notion Light',   theme: { card: '#ffffff', text: '#37352f', muted: '#787774', accent: '#2383e2', fontT: 'Inter', fontB: 'Inter', shadow: 'none', border: true } },
    { name: 'Notion Dark',    theme: { card: '#252525', text: '#e6e6e4', muted: '#9b9a97', accent: '#4f9fe0', fontT: 'Inter', fontB: 'Inter', shadow: 'none', border: true } }
  ];

  /* ---------- default widget ---------- */
  function defaults() {
    return {
      v: 1,
      name: 'My Player',
      layout: 'card',          // card | vinyl | compact | cassette
      label: '',               // little heading above the player
      width: 440,              // max width in px
      art: 'wide',             // wide | square   (cover shape for card layout)
      ytView: 'cover',         // cover | mini    (where the YouTube video shows)
      play: 'plain',           // plain | circle  (play button style)
      theme: Object.assign({ page: 'transparent', radius: 14 }, PRESETS[0].theme),
      opts: { shuffle: true, repeat: true, volume: true, playlist: true, autoNext: true, spin: true },
      tracks: [
        { t: 'Smoke & Velvet', a: 'Demo track · SoundHelix', u: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', c: '' },
        { t: 'Rainy Window',   a: 'Demo track · SoundHelix', u: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', c: '' },
        { t: 'Copper Moon',    a: 'Demo track · SoundHelix', u: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', c: '' }
      ]
    };
  }

  function isObj(x) { return x && typeof x === 'object' && !Array.isArray(x); }
  function merge(base, over) {
    const out = Array.isArray(base) ? base.slice() : Object.assign({}, base);
    if (!isObj(over)) return out;
    for (const k of Object.keys(over)) {
      if (isObj(base[k]) && isObj(over[k])) out[k] = merge(base[k], over[k]);
      else if (over[k] !== undefined) out[k] = over[k];
    }
    return out;
  }
  /** Fill in anything missing so older links keep working. */
  function normalize(cfg) {
    const d = defaults();
    const out = merge(d, cfg || {});
    out.tracks = Array.isArray(cfg && cfg.tracks) ? cfg.tracks.map(t => ({ t: t.t || '', a: t.a || '', u: t.u || '', c: t.c || '' })) : d.tracks;
    return out;
  }
  /** Strip maker-only keys (those starting with "_") before making a link. */
  function clean(cfg) {
    return JSON.parse(JSON.stringify(cfg, (k, v) => (k && k[0] === '_' ? undefined : v)));
  }

  /* ---------- link encoding (JSON -> deflate -> base64url) ---------- */
  const te = new TextEncoder(), td = new TextDecoder();
  function toB64url(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function fromB64url(str) {
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4) str += '=';
    const bin = atob(str), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function pipe(bytes, stream) {
    const s = new Blob([bytes]).stream().pipeThrough(stream);
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  async function encode(cfg) {
    const bytes = te.encode(JSON.stringify(clean(cfg)));
    if (typeof CompressionStream !== 'undefined') {
      try { return 'z' + toB64url(await pipe(bytes, new CompressionStream('deflate-raw'))); } catch (e) { /* fall through */ }
    }
    return 'j' + toB64url(bytes);
  }
  async function decode(code) {
    const kind = code[0], bytes = fromB64url(code.slice(1));
    const raw = kind === 'z' ? await pipe(bytes, new DecompressionStream('deflate-raw')) : bytes;
    return normalize(JSON.parse(td.decode(raw)));
  }

  /* ---------- understanding links ---------- */
  function youtubeId(url) {
    try {
      const u = new URL(String(url).trim());
      const h = u.hostname.replace(/^(www|m|music)\./, '');
      if (h === 'youtu.be') return u.pathname.slice(1).split('/')[0] || null;
      if (h === 'youtube.com' || h === 'youtube-nocookie.com') {
        if (u.searchParams.get('v')) return u.searchParams.get('v');
        const m = u.pathname.match(/^\/(embed|shorts|live|v)\/([\w-]{6,})/);
        if (m) return m[2];
      }
    } catch (e) { /* not a URL */ }
    return null;
  }
  /** Turn share links from common hosts into direct, playable audio links. */
  function directAudio(url) {
    let u;
    try { u = new URL(String(url).trim()); } catch (e) { return { src: null, host: 'invalid' }; }
    const h = u.hostname.replace(/^www\./, '');
    if (h === 'dropbox.com' || h.endsWith('.dropbox.com')) {
      u.searchParams.delete('dl'); u.searchParams.set('raw', '1');
      return { src: u.href, host: 'Dropbox' };
    }
    if (h === 'drive.google.com') {
      const m = u.pathname.match(/\/file\/d\/([^/]+)/);
      const id = m ? m[1] : u.searchParams.get('id');
      if (id) return { src: 'https://drive.google.com/uc?export=download&id=' + id, host: 'Google Drive' };
    }
    if (h === 'github.com') {
      const m = u.pathname.match(/^\/([^/]+)\/([^/]+)\/(?:blob|raw)\/(.+)$/);
      if (m) return { src: `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3]}`, host: 'GitHub' };
    }
    return { src: u.href, host: 'Audio file' };
  }
  function sourceInfo(url) {
    if (!url || !String(url).trim()) return { type: 'none' };
    const id = youtubeId(url);
    if (id) return { type: 'youtube', id, host: 'YouTube' };
    const d = directAudio(url);
    if (!d.src) return { type: 'none', host: 'invalid' };
    return { type: 'audio', src: d.src, host: d.host };
  }
  function ytThumb(id) { return 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; }
  function coverFor(track) {
    if (track.c) return track.c;
    const s = sourceInfo(track.u);
    return s.type === 'youtube' ? ytThumb(s.id) : '';
  }

  /* ---------- small utils ---------- */
  function hue(str) { let h = 0; for (const ch of String(str)) h = (h * 31 + ch.codePointAt(0)) % 360; return h; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function hexToRgb(hex) {
    const m = String(hex).trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!m) return null;
    let x = m[1]; if (x.length === 3) x = x.split('').map(c => c + c).join('');
    return [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)];
  }
  function rgba(hex, a) { const c = hexToRgb(hex); return c ? `rgba(${c[0]},${c[1]},${c[2]},${a})` : hex; }
  function onColor(hex) {
    const c = hexToRgb(hex); if (!c) return '#fff';
    const L = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return (0.2126 * L[0] + 0.7152 * L[1] + 0.0722 * L[2]) > 0.45 ? '#1a1a1a' : '#ffffff';
  }

  global.MP = { FONTS, PRESETS, fontStack, fontHref, defaults, normalize, clean, encode, decode,
    youtubeId, sourceInfo, ytThumb, coverFor, hue, esc, rgba, onColor };
})(window);
