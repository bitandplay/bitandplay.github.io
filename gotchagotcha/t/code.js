/* Reads the code of a friend link. Same format as FriendCode.kt in the app; a code comes from a stranger. */
'use strict';
(function (out) {
  const FIRST_DAY = 20812, NAME_MAX = 10, NAME_BYTES = 160, MAX_CHARS = 1024;

  function crc32(b, n) {
    let c = 0xffffffff;
    for (let i = 0; i < n; i++) {
      c ^= b[i];
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  /** The bytes of an undamaged code, CRC included. */
  function open(code) {
    if (typeof code !== 'string' || code.length > MAX_CHARS || !/^[A-Za-z0-9_-]+$/.test(code) || code.length % 4 === 1) return null;
    const b = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    if (b.length < 5) return null;
    const n = b.length - 4;
    const said = ((b[n] << 24) | (b[n + 1] << 16) | (b[n + 2] << 8) | b[n + 3]) >>> 0;
    return said === crc32(b, n) ? b : null;
  }

  const joiner = (c) => c === 0x200c || c === 0x200d || (c >= 0xe0020 && c <= 0xe007f);
  const extends_ = (c, s) => joiner(c) || (c >= 0x1f3fb && c <= 0x1f3ff) || /\p{M}/u.test(s);

  /** The first ten characters as a reader counts them. */
  function cutName(text) {
    const utf8 = new TextEncoder();
    let done = '', one = '', count = 0, bytes = 0, joined = false, flags = 0;
    const flush = () => {
      if (!one) return true;
      bytes += utf8.encode(one).length;
      if (count === NAME_MAX || bytes > NAME_BYTES) return false;
      done += one; count++; one = '';
      return true;
    };
    for (const s of text) {
      const c = s.codePointAt(0);
      const flag = c >= 0x1f1e6 && c <= 0x1f1ff;
      if (!(one && (extends_(c, s) || joined || (flag && flags % 2 === 1))) && !flush()) return done;
      flags = flag ? flags + 1 : 0;
      joined = c === 0x200d;
      one += s;
    }
    flush();
    return done;
  }

  /** Control, bidi and other invisible characters go; spaces become one plain space. */
  function cleanName(text) {
    let kept = '';
    for (const s of text.slice(0, 400).normalize('NFC')) {
      if (/[\t\n\v\f\r\x1c-\x1f\p{Zs}\p{Zl}\p{Zp}]/u.test(s)) { if (kept && !kept.endsWith(' ')) kept += ' '; }
      else if (joiner(s.codePointAt(0)) || !/[\p{Cc}\p{Cf}\p{Cs}]/u.test(s)) kept += s;
    }
    return cutName(kept).replace(/^[ \u200c\u200d]+|[ \u200c\u200d]+$/g, '');
  }

  /** {status: 'ok', id, name, day, stamps} or {status: 'newer'} or {status: 'bad'}; never throws. [today] is an epoch day. */
  function decode(code, today) {
    const bad = { status: 'bad' };
    const b = open(code);
    if (!b || b[0] === 0) return bad;
    if (b[0] >= 128) return { status: 'newer' };
    const end = b.length - 4;
    let at = 1;
    const take = (n) => (n === undefined || at + n > end ? undefined : b.slice(at, (at += n)));
    const byte = () => { const x = take(1); return x && x[0]; };
    const id = take(8), hi = byte(), lo = byte(), bits = take(byte()), name = take(byte());
    if (!id || hi === undefined || lo === undefined || !bits || !name) return bad;
    const stamps = [];
    for (let i = 0; i < bits.length * 8; i++) if ((bits[i >> 3] >> (i % 8)) & 1) stamps.push(i);
    return {
      status: 'ok',
      id: Array.from(id, (x) => x.toString(16).padStart(2, '0')).join(''),
      name: cleanName(new TextDecoder('utf-8', { ignoreBOM: true }).decode(name)),
      day: Math.min(Math.max(hi * 256 + lo, FIRST_DAY), today + 1),
      stamps,
    };
  }

  out.decode = decode;
})(typeof module === 'undefined' ? window : module.exports);
