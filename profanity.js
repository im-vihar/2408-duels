(function (global) {
  'use strict';

  const LEET = {
    '0': 'o', '1': 'i', '2': 'z', '3': 'e', '4': 'a',
    '5': 's', '6': 'g', '7': 't', '8': 'b', '9': 'g',
    '@': 'a', '$': 's', '|': 'i', '+': 't'
  };
  const TOKEN_RE = /[\p{L}\p{N}@$|+]+/gu;
  const LEET_RE = /[0-9@$|+]/g;
  const LETTER_RE = /[\p{L}\p{N}@$|+]/u;

  const mapLeet = (ch) => LEET[ch] || ch;

  function normalizeTokens(value) {
    const text = String(value == null ? '' : value)
      .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, '$1 $2')
      .replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, '$1 $2')
      .normalize('NFKD')
      .replace(/\p{M}+/gu, '')
      .toLowerCase();
    const tokens = [];
    for (const match of text.matchAll(TOKEN_RE)) {
      const token = match[0].replace(LEET_RE, mapLeet);
      if (token) tokens.push(token);
    }
    return tokens;
  }

  function normalizeToken(raw) {
    return String(raw == null ? '' : raw)
      .normalize('NFKD')
      .replace(/\p{M}+/gu, '')
      .toLowerCase()
      .replace(/[0-9@$|+]/g, mapLeet);
  }

  function collapseRuns(token, maxRun) {
    let out = '';
    let last = '';
    let run = 0;
    for (const ch of token) {
      if (ch === last) {
        run += 1;
        if (run <= maxRun) out += ch;
      } else {
        last = ch;
        run = 1;
        out += ch;
      }
    }
    return out;
  }

  function variants(token) {
    const all = collapseRuns(token, 1);
    const two = collapseRuns(token, 2);
    return token === all && token === two ? [token] : [...new Set([token, all, two])];
  }

  function addTerm(map, key, row) {
    if (!key) return;
    const intensity = Number(row[2]) || 1;
    const categories = Array.isArray(row[1]) ? row[1] : [];
    const prev = map.get(key);
    if (!prev) {
      map.set(key, {
        word: row[0],
        categories: new Set(categories),
        intensity
      });
      return;
    }
    prev.intensity = Math.max(prev.intensity, intensity);
    for (const cat of categories) prev.categories.add(cat);
  }

  let cachedIndex = null;

  function getIndex() {
    if (cachedIndex) return cachedIndex;
    const singles = new Map();
    const phrases = new Map();
    let maxPhrase = 0;
    const rows = Array.isArray(global.PROFANE_WORDS) ? global.PROFANE_WORDS : [];
    for (const row of rows) {
      if (!Array.isArray(row) || !row[0]) continue;
      const tokens = normalizeTokens(row[0]);
      if (!tokens.length) continue;
      if (tokens.length === 1) {
        addTerm(singles, tokens[0], row);
        continue;
      }
      addTerm(phrases, tokens.join(' '), row);
      maxPhrase = Math.max(maxPhrase, tokens.length);
      const compact = tokens.join('');
      if (compact.length >= 3) addTerm(singles, compact, row);
    }
    cachedIndex = { singles, phrases, maxPhrase };
    return cachedIndex;
  }

  function scanTokens(text) {
    const src = String(text == null ? '' : text);
    const tokens = [];
    for (const match of src.matchAll(TOKEN_RE)) {
      const raw = match[0];
      const norm = normalizeToken(raw);
      if (!norm) continue;
      const parts = normalizeTokens(raw);
      const noDigits = raw.replace(/[0-9]+/g, '');
      const extras = noDigits && noDigits !== raw ? normalizeTokens(noDigits) : null;
      tokens.push({
        start: match.index,
        end: match.index + raw.length,
        norm,
        all: collapseRuns(norm, 1),
        two: collapseRuns(norm, 2),
        parts: parts.length > 1 ? parts : null,
        extras
      });
    }
    return tokens;
  }

  function matchSingle(token, index, minIntensity) {
    const candidates = new Set(variants(token.norm));
    for (const group of [token.parts, token.extras]) {
      if (!group) continue;
      for (const part of group) {
        for (const variant of variants(part)) candidates.add(variant);
      }
    }
    let best = null;
    for (const key of candidates) {
      const info = index.singles.get(key);
      if (info && info.intensity >= minIntensity) {
        if (!best || info.intensity > best.intensity) best = info;
      }
    }
    return best;
  }

  function toResult(info, start, end) {
    return {
      start,
      end,
      word: info.word,
      categories: [...info.categories],
      intensity: info.intensity
    };
  }

  function findMatches(text, options) {
    const index = getIndex();
    const opts = options || {};
    const minIntensity = Math.max(1, Number(opts.minIntensity) || 1);
    const tokens = scanTokens(text);
    const found = [];

    for (const token of tokens) {
      const info = matchSingle(token, index, minIntensity);
      if (info) found.push(toResult(info, token.start, token.end));
    }

    if (index.maxPhrase > 0) {
      const streams = [
        tokens.map((t) => t.norm),
        tokens.map((t) => t.all),
        tokens.map((t) => t.two)
      ];
      for (const stream of streams) {
        for (let i = 0; i < stream.length; i++) {
          let key = '';
          const limit = Math.min(index.maxPhrase, stream.length - i);
          for (let len = 1; len <= limit; len++) {
            key = len === 1 ? stream[i] : key + ' ' + stream[i + len - 1];
            if (len < 2) continue;
            const info = index.phrases.get(key);
            if (info && info.intensity >= minIntensity) {
              found.push(toResult(info, tokens[i].start, tokens[i + len - 1].end));
            }
          }
        }
      }
    }

    found.sort((a, b) => a.start - b.start || b.end - a.end || b.intensity - a.intensity);
    const unique = [];
    const seen = new Set();
    for (const match of found) {
      const key = match.start + ':' + match.end;
      if (seen.has(key)) continue;
      seen.add(key);
      unique.push(match);
    }
    return unique;
  }

  function containsProfanity(text, options) {
    return findMatches(text, options).length > 0;
  }

  function censorProfanity(text, options) {
    const src = String(text == null ? '' : text);
    const opts = options || {};
    const matches = findMatches(src, opts);
    if (!matches.length) return src;

    const ranges = [];
    for (const match of matches) {
      const last = ranges[ranges.length - 1];
      if (!last || match.start > last[1]) ranges.push([match.start, match.end]);
      else last[1] = Math.max(last[1], match.end);
    }

    const replacement = typeof opts.replacement === 'string' ? opts.replacement : null;
    let out = '';
    let cursor = 0;
    for (const [start, end] of ranges) {
      out += src.slice(cursor, start);
      if (replacement !== null) {
        out += replacement;
      } else {
        for (let i = start; i < end; i++) {
          const ch = src[i];
          out += LETTER_RE.test(ch) ? '*' : ch;
        }
      }
      cursor = end;
    }
    return out + src.slice(cursor);
  }

  global.ProfanityFilter = {
    findMatches,
    contains: containsProfanity,
    censor: censorProfanity
  };
})(typeof window !== 'undefined' ? window : globalThis);
