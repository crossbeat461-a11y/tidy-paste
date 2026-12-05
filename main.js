/* TidyPaste 1.1.1 */
'use strict';

var obsidian = require('obsidian');

function uiLang() {
  try {
    var lang = '';
    if (typeof obsidian.getLanguage === 'function') {
      lang = String(obsidian.getLanguage() || '').toLowerCase();
    }
    if (lang.startsWith('ja')) {
      return 'ja';
    }
    if (lang.startsWith('de')) {
      return 'de';
    }
  } catch (e) {
    /* ignore */
  }
  return 'en';
}

function t(ja, en, de) {
  var lang = uiLang();
  if (lang === 'ja') {
    return ja;
  }
  if (lang === 'de') {
    return de || en;
  }
  return en;
}

var BMC_URL = 'https://buymeacoffee.com/k_tech_studio';

var HIGHLIGHT_EMOJI = {
  red: '🔴',
  orange: '🟠',
  yellow: '🟡',
  green: '🟢',
  blue: '🔵',
  purple: '🟣',
};

var NAMED_CSS_COLOR = {
  yellow: 'yellow',
  gold: 'yellow',
  khaki: 'yellow',
  lemonchiffon: 'yellow',
  palegoldenrod: 'yellow',
  lightyellow: 'yellow',
  red: 'red',
  crimson: 'red',
  tomato: 'red',
  salmon: 'red',
  pink: 'red',
  hotpink: 'red',
  lightpink: 'red',
  darkred: 'red',
  orange: 'orange',
  darkorange: 'orange',
  coral: 'orange',
  green: 'green',
  lime: 'green',
  limegreen: 'green',
  palegreen: 'green',
  lightgreen: 'green',
  lawngreen: 'green',
  seagreen: 'green',
  darkgreen: 'green',
  blue: 'blue',
  cyan: 'blue',
  aqua: 'blue',
  dodgerblue: 'blue',
  skyblue: 'blue',
  lightblue: 'blue',
  lightskyblue: 'blue',
  teal: 'blue',
  navy: 'blue',
  darkblue: 'blue',
  darkcyan: 'blue',
  purple: 'purple',
  violet: 'purple',
  magenta: 'purple',
  fuchsia: 'purple',
  orchid: 'purple',
  plum: 'purple',
  darkmagenta: 'purple',
  darkyellow: 'yellow',
  darkviolet: 'purple',
  mediumpurple: 'purple',
};

function cssProp(style, name) {
  var re = new RegExp('(?:^|;)\\s*' + name.replace(/-/g, '\\-') + '\\s*:\\s*([^;]+)', 'i');
  var m = String(style || '').match(re);
  return m ? m[1].trim() : '';
}

function firstColorToken(value) {
  var v = String(value || '')
    .replace(/url\([^)]*\)/gi, ' ')
    .trim();
  if (!v || /^(none|transparent|inherit|initial|currentcolor|windowtext|canvas)\b/i.test(v)) {
    return '';
  }
  var m = v.match(/#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)|hsla?\([^)]+\)|[a-zA-Z]+/);
  return m ? m[0] : '';
}

function parseRgbFromCssColor(color) {
  var c = String(color || '').trim().toLowerCase();
  if (!c) {
    return null;
  }
  var bucket = NAMED_CSS_COLOR[c];
  var namedRgb = {
    yellow: [255, 255, 0],
    red: [255, 0, 0],
    orange: [255, 165, 0],
    green: [0, 128, 0],
    blue: [0, 0, 255],
    purple: [128, 0, 128],
  };
  if (bucket && namedRgb[bucket]) {
    return namedRgb[bucket];
  }
  if (/^[a-z]+$/.test(c) && !namedRgb[c] && !/^(rgb|hsl)/.test(c)) {
    return null;
  }
  var hex = c.match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (hex) {
    var h = hex[1];
    if (h.length === 3) {
      return [parseInt(h.charAt(0) + h.charAt(0), 16), parseInt(h.charAt(1) + h.charAt(1), 16), parseInt(h.charAt(2) + h.charAt(2), 16)];
    }
    if (h.length === 8) {
      var alphaHex = parseInt(h.slice(6, 8), 16) / 255;
      if (alphaHex < 0.12) {
        return null;
      }
      h = h.slice(0, 6);
    }
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  var rgb = c.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/);
  if (rgb) {
    var aMatch = c.match(/rgba\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*,\s*([\d.]+)/);
    if (aMatch && Number(aMatch[1]) < 0.12) {
      return null;
    }
    return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  }
  return null;
}

function hueFromRgb(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  var max = Math.max(r, g, b);
  var min = Math.min(r, g, b);
  var d = max - min;
  if (d < 0.0001) {
    return 0;
  }
  var h = 0;
  if (max === r) {
    h = ((g - b) / d) % 6;
  } else if (max === g) {
    h = (b - r) / d + 2;
  } else {
    h = (r - g) / d + 4;
  }
  h *= 60;
  if (h < 0) {
    h += 360;
  }
  return h;
}

function highlightBucketFromRgb(r, g, b) {
  var max = Math.max(r, g, b);
  var min = Math.min(r, g, b);
  if (max - min < 12) {
    return '';
  }
  var h = hueFromRgb(r, g, b);
  if (h < 18 || h >= 345) {
    return 'red';
  }
  if (h < 45) {
    return 'orange';
  }
  if (h < 70) {
    return 'yellow';
  }
  if (h < 165) {
    return 'green';
  }
  if (h < 255) {
    return 'blue';
  }
  return 'purple';
}

function highlightEmojiFromCssColor(color) {
  var bucket = NAMED_CSS_COLOR[String(color || '').trim().toLowerCase()];
  if (bucket) {
    return HIGHLIGHT_EMOJI[bucket];
  }
  var rgb = parseRgbFromCssColor(color);
  if (!rgb) {
    return '';
  }
  var name = highlightBucketFromRgb(rgb[0], rgb[1], rgb[2]);
  return name ? HIGHLIGHT_EMOJI[name] : '';
}

function highlightEmojiFromStyle(style, bgcolor) {
  var mso = firstColorToken(cssProp(style, 'mso-highlight'));
  if (mso && !/^none$/i.test(mso)) {
    var fromMso = highlightEmojiFromCssColor(mso);
    if (fromMso) {
      return fromMso;
    }
  }
  var bgc = firstColorToken(cssProp(style, 'background-color'));
  var fromBgc = highlightEmojiFromCssColor(bgc);
  if (fromBgc) {
    return fromBgc;
  }
  var bg = firstColorToken(cssProp(style, 'background'));
  var fromBg = highlightEmojiFromCssColor(bg);
  if (fromBg) {
    return fromBg;
  }
  return highlightEmojiFromCssColor(bgcolor);
}

function highlightEmojiFromAttrs(tag, attrs) {
  var a = String(attrs || '');
  var style = '';
  var sm = a.match(/style\s*=\s*["']([^"']*)["']/i);
  if (sm) {
    style = sm[1];
  }
  var bgcolor = '';
  var bm = a.match(/bgcolor\s*=\s*["']([^"']*)["']/i);
  if (bm) {
    bgcolor = bm[1];
  }
  var emoji = highlightEmojiFromStyle(style, bgcolor);
  if (emoji) {
    return emoji;
  }
  if (String(tag).toLowerCase() === 'mark') {
    return HIGHLIGHT_EMOJI.yellow;
  }
  return '';
}

function wrapHighlightMarkdown(text, emoji) {
  var t = String(text == null ? '' : text).replace(/^[ \t]+|[ \t]+$/g, '');
  if (!t) {
    return '';
  }
  if (/^==/.test(t) && /==$/.test(t)) {
    return t;
  }
  if (emoji) {
    return '==' + emoji + ' ' + t + '==';
  }
  return '==' + t + '==';
}

function htmlHasMarkerHighlight(html) {
  var s = String(html || '');
  if (!s) {
    return false;
  }
  if (/<mark[\s>]/i.test(s)) {
    return true;
  }
  if (/mso-highlight\s*:\s*(?!none\b)[^;]+/i.test(s)) {
    return true;
  }
  var re = /background(?:-color)?\s*:\s*([^;]+)/gi;
  var m;
  while ((m = re.exec(s))) {
    var token = firstColorToken(m[1]);
    if (highlightEmojiFromCssColor(token)) {
      return true;
    }
  }
  return false;
}

function convertHtmlHighlightTags(s) {
  var prev;
  var re = /<(mark|span|font)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
  do {
    prev = s;
    s = s.replace(re, function (_m, tag, attrs, inner) {
      var emoji = highlightEmojiFromAttrs(tag, attrs);
      if (!emoji) {
        return inner;
      }
      return wrapHighlightMarkdown(String(inner).replace(/<[^>]+>/g, ''), emoji);
    });
  } while (s !== prev);
  return s;
}

function joinSpacedSingles(s) {
  var prev;
  var re = /(^|[^0-9A-Za-z\u3040-\u30ff\u4e00-\u9fff])([0-9A-Za-z\u3040-\u30ff\u4e00-\u9fff])[ \t]+([0-9A-Za-z\u3040-\u30ff\u4e00-\u9fff])(?=$|[^0-9A-Za-z\u3040-\u30ff\u4e00-\u9fff])/g;
  do {
    prev = s;
    s = s.replace(re, '$1$2$3');
  } while (s !== prev);
  return s;
}

function tidyWordMarkdown(raw) {
  var s = String(raw == null ? '' : raw);
  s = s.replace(/^\uFEFF/, '');
  s = s.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  s = s.replace(/\u00a0/g, ' ').replace(/\u3000/g, ' ');

  var prev;
  do {
    prev = s;
    s = s.replace(/\*\*\*\*/g, '');
  } while (s !== prev);

  do {
    prev = s;
    s = s.replace(/\*\*([^\s*]{1,6})\*\*[ \t]+\*\*([^\s*]{1,6})\*\*/g, '**$1$2**');
  } while (s !== prev);

  var lines = s.split('\n');
  var i;
  for (i = 0; i < lines.length; i++) {
    var line = lines[i].replace(/^[ \t]+|[ \t]+$/g, '');
    if (line.indexOf('**') !== -1 && line.indexOf('`') === -1 && line.indexOf('==') === -1) {
      line = line.replace(/\*\*/g, '');
    }
    line = line.replace(/[ \t]{2,}/g, ' ');
    line = joinSpacedSingles(line);
    line = line.replace(/\[([^\[\]]*)\]/g, function (_m, inner) {
      return '[' + String(inner).replace(/\s+/g, '') + ']';
    });
    line = line.replace(/\](?=\S)/g, '] ');
    lines[i] = line;
  }
  s = lines.join('\n');
  s = s.replace(/\n{3,}/g, '\n\n');
  s = s.replace(/^\n+/, '').replace(/\n+$/, '');
  return s;
}

function looksLikeWordPaste(text) {
  var s = String(text || '');
  if (!s) {
    return false;
  }
  if (s.indexOf('****') !== -1) {
    return true;
  }
  if (/\u3000{2,}/.test(s)) {
    return true;
  }
  if (/^#{1,6}\s/m.test(s) || /\[[^\]]+\]\(https?:\/\//.test(s)) {
    return false;
  }
  var stars = s.split('**').length - 1;
  return stars >= 6;
}

function isWordHtml(html) {
  var s = String(html || '');
  return /schemas-microsoft-com:office|mso-|class=["']?Mso|Word\.Document/i.test(s);
}

function isWebHtml(html) {
  var s = String(html || '');
  if (!s || s.indexOf('<') === -1) {
    return false;
  }
  return !isWordHtml(s);
}

function cleanTrackingUrl(href) {
  var raw = String(href || '').trim();
  if (!raw) {
    return raw;
  }
  try {
    var u = new URL(raw);
    var names = [];
    u.searchParams.forEach(function (_v, k) {
      if (/^(utm_|fbclid|gclid|gbraid|wbraid|mc_cid|mc_eid|igshid|spm|ref_src)/i.test(k) || /^utm_/i.test(k)) {
        names.push(k);
      }
    });
    var i;
    for (i = 0; i < names.length; i++) {
      u.searchParams.delete(names[i]);
    }
    return u.toString();
  } catch (e) {
    return raw;
  }
}

function tidyWebMarkdown(raw) {
  var s = String(raw == null ? '' : raw);
  s = s.replace(/^\uFEFF/, '');
  s = s.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  s = s.replace(/\u00a0/g, ' ');
  s = convertHtmlHighlightTags(s);
  s = s.replace(/<\/?(span|div|font|meta)[^>]*>/gi, '');
  s = s.replace(/<br\s*\/?>/gi, '\n');
  s = s.replace(/<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, function (_m, href, text) {
    var label = String(text).replace(/<[^>]+>/g, '').trim();
    if (!label) {
      return '';
    }
    return '[' + label + '](' + cleanTrackingUrl(href) + ')';
  });
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_m, text, href) {
    return '[' + text + '](' + cleanTrackingUrl(href) + ')';
  });
  s = s.replace(/<[^>]+>/g, '');
  var lines = s.split('\n');
  var i;
  for (i = 0; i < lines.length; i++) {
    lines[i] = lines[i].replace(/[ \t]{2,}/g, ' ').replace(/^[ \t]+|[ \t]+$/g, '');
  }
  s = lines.join('\n');
  s = s.replace(/\n{3,}/g, '\n\n');
  s = s.replace(/^\n+/, '').replace(/\n+$/, '');
  return s;
}

function walkHtml(node) {
  if (!node) {
    return '';
  }
  if (node.nodeType === 3) {
    return String(node.nodeValue || '').replace(/[ \t\n\r]+/g, ' ');
  }
  if (node.nodeType !== 1) {
    return '';
  }
  var tag = String(node.tagName || '').toLowerCase();
  if (
    tag === 'script' ||
    tag === 'style' ||
    tag === 'noscript' ||
    tag === 'svg' ||
    tag === 'img' ||
    tag === 'picture' ||
    tag === 'video' ||
    tag === 'iframe'
  ) {
    return '';
  }
  var inner = '';
  var kids = node.childNodes;
  var i;
  for (i = 0; i < kids.length; i++) {
    inner += walkHtml(kids[i]);
  }
  inner = inner.replace(/[ \t]{2,}/g, ' ');
  if (tag === 'h1') {
    return '\n\n# ' + inner.trim() + '\n\n';
  }
  if (tag === 'h2') {
    return '\n\n## ' + inner.trim() + '\n\n';
  }
  if (tag === 'h3') {
    return '\n\n### ' + inner.trim() + '\n\n';
  }
  if (tag === 'h4') {
    return '\n\n#### ' + inner.trim() + '\n\n';
  }
  if (tag === 'h5') {
    return '\n\n##### ' + inner.trim() + '\n\n';
  }
  if (tag === 'h6') {
    return '\n\n###### ' + inner.trim() + '\n\n';
  }
  if (tag === 'p' || tag === 'div' || tag === 'section' || tag === 'article') {
    return '\n\n' + inner.trim() + '\n\n';
  }
  if (tag === 'br') {
    return '\n';
  }
  if (tag === 'li') {
    return '\n- ' + inner.trim();
  }
  if (tag === 'ul' || tag === 'ol') {
    return '\n\n' + inner.trim() + '\n\n';
  }
  if (tag === 'blockquote') {
    return '\n\n> ' + inner.trim().replace(/\n/g, '\n> ') + '\n\n';
  }
  if (tag === 'mark' || tag === 'span' || tag === 'font') {
    var style = '';
    var bgcolor = '';
    try {
      style = node.getAttribute('style') || '';
      bgcolor = node.getAttribute('bgcolor') || '';
    } catch (e) {
      style = '';
      bgcolor = '';
    }
    var hlEmoji = highlightEmojiFromStyle(style, bgcolor);
    if (tag === 'mark' && !hlEmoji) {
      hlEmoji = HIGHLIGHT_EMOJI.yellow;
    }
    if (hlEmoji) {
      return wrapHighlightMarkdown(inner, hlEmoji);
    }
  }
  if (tag === 'strong' || tag === 'b') {
    var bold = inner.trim();
    return bold ? '**' + bold + '**' : '';
  }
  if (tag === 'em' || tag === 'i') {
    var em = inner.trim();
    return em ? '*' + em + '*' : '';
  }
  if (tag === 'code') {
    return '`' + inner.trim() + '`';
  }
  if (tag === 'pre') {
    return '\n\n```\n' + inner.trim() + '\n```\n\n';
  }
  if (tag === 'a') {
    var href = '';
    try {
      href = node.getAttribute('href') || '';
    } catch (e) {
      href = '';
    }
    var label = inner.trim();
    if (!href || href.charAt(0) === '#') {
      return label;
    }
    if (/^(javascript:|data:)/i.test(href)) {
      return label;
    }
    return '[' + label + '](' + cleanTrackingUrl(href) + ')';
  }
  return inner;
}

function htmlToMarkdown(html) {
  var raw = String(html || '');
  if (!raw) {
    return '';
  }
  if (typeof DOMParser === 'undefined') {
    return tidyWebMarkdown(raw);
  }
  var frag = raw;
  var start = raw.indexOf('<!--StartFragment-->');
  var end = raw.indexOf('<!--EndFragment-->');
  if (start !== -1 && end !== -1) {
    frag = raw.slice(start + 20, end);
  }
  var doc;
  try {
    doc = new DOMParser().parseFromString('<div id="tp-root">' + frag + '</div>', 'text/html');
  } catch (e) {
    return '';
  }
  if (!doc) {
    return '';
  }
  var root = doc.getElementById('tp-root') || doc.body;
  if (!root) {
    return '';
  }
  return tidyWebMarkdown(walkHtml(root));
}

function looksLikePdfPaste(text) {
  var s = String(text || '');
  if (!s || looksLikeWordPaste(s)) {
    return false;
  }
  if (/^#{1,6}\s/m.test(s) || /\[[^\]]+\]\(https?:\/\//.test(s)) {
    return false;
  }
  var lines = s.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  if (lines.length < 4) {
    return false;
  }
  var short = 0;
  var listish = 0;
  var i;
  for (i = 0; i < lines.length; i++) {
    var t = lines[i].replace(/[ \t]+$/g, '');
    if (/^\s*([-*+]|\d+\.)\s/.test(t)) {
      listish++;
    }
    if (t.length > 0 && t.length <= 80) {
      short++;
    }
  }
  if (listish / lines.length > 0.3) {
    return false;
  }
  return short / lines.length >= 0.6;
}

function htmlLooksLikePdfDump(html) {
  var s = String(html || '');
  if (!s || isWordHtml(s)) {
    return false;
  }
  if (/<h[1-6][\s>]|<a\s+[^>]*href=/i.test(s)) {
    return false;
  }
  return /<br\s*\/?>/i.test(s);
}

function tidyPdfText(raw) {
  var lines = String(raw == null ? '' : raw)
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n');
  var out = [];
  var buf = '';

  function flush() {
    if (buf) {
      out.push(buf.replace(/[ \t]{2,}/g, ' ').replace(/^[ \t]+|[ \t]+$/g, ''));
      buf = '';
    }
  }

  var i;
  for (i = 0; i < lines.length; i++) {
    var line = lines[i].replace(/\u00a0/g, ' ').replace(/^[ \t]+|[ \t]+$/g, '');
    if (!line) {
      flush();
      continue;
    }
    if (!buf) {
      buf = line;
      continue;
    }
    if (/[A-Za-z0-9]-$/.test(buf) && /^[A-Za-z]/.test(line)) {
      buf = buf.replace(/-$/, '') + line;
      continue;
    }
    if (/[。．.！？!?]$/.test(buf)) {
      flush();
      buf = line;
      continue;
    }
    if (/[\u3040-\u30ff\u4e00-\u9fff]$/.test(buf) && /^[\u3040-\u30ff\u4e00-\u9fff]/.test(line)) {
      buf += line;
    } else {
      buf += ' ' + line;
    }
  }
  flush();
  return out.join('\n\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+/, '').replace(/\n+$/, '');
}

function tidyPastedMarkdown(raw) {
  if (looksLikeWordPaste(raw)) {
    return tidyWordMarkdown(raw);
  }
  if (looksLikePdfPaste(raw)) {
    return tidyPdfText(raw);
  }
  return tidyWebMarkdown(raw);
}

class TidyPastePlugin extends obsidian.Plugin {
  onload() {
    this.addCommand({
      id: 'tidy-active-note',
      name: t('ノートを整形', 'Tidy the note', 'Notiz bereinigen'),
      editorCallback: function (editor) {
        try {
          var next = tidyPastedMarkdown(editor.getValue());
          editor.setValue(next);
          new obsidian.Notice(t('整形しました', 'Tidied', 'Bereinigt'));
        } catch (e) {
          new obsidian.Notice(t('整形に失敗しました', 'Tidy failed', 'Bereinigen fehlgeschlagen'));
        }
      },
    });
    this.addCommand({
      id: 'tidy-selection',
      name: t('選択範囲を整形', 'Tidy the selection', 'Auswahl bereinigen'),
      editorCallback: function (editor) {
        try {
          var sel = editor.getSelection();
          if (!sel) {
            new obsidian.Notice(t('選択されていません', 'Nothing selected', 'Nichts ausgewählt'));
            return;
          }
          editor.replaceSelection(tidyPastedMarkdown(sel));
          new obsidian.Notice(t('整形しました', 'Tidied', 'Bereinigt'));
        } catch (e) {
          new obsidian.Notice(t('整形に失敗しました', 'Tidy failed', 'Bereinigen fehlgeschlagen'));
        }
      },
    });
    this.registerEvent(
      this.app.workspace.on('editor-paste', function (evt, editor) {
        if (!evt || !evt.clipboardData || evt.defaultPrevented) {
          return;
        }
        try {
          var html = evt.clipboardData.getData('text/html') || '';
          var text = evt.clipboardData.getData('text/plain') || '';
          var cleaned = '';
          if (isWordHtml(html) || looksLikeWordPaste(text)) {
            if (html && htmlHasMarkerHighlight(html)) {
              cleaned = tidyWordMarkdown(htmlToMarkdown(html) || text);
            } else {
              cleaned = tidyWordMarkdown(text);
            }
          } else if (isWebHtml(html) && !htmlLooksLikePdfDump(html)) {
            cleaned = htmlToMarkdown(html);
          } else if (looksLikePdfPaste(text) || htmlLooksLikePdfDump(html)) {
            cleaned = tidyPdfText(text);
          } else {
            return;
          }
          if (!cleaned || cleaned === text) {
            return;
          }
          evt.preventDefault();
          editor.replaceSelection(cleaned);
        } catch (e) {
          /* keep native paste */
        }
      }),
    );
    this.addSettingTab(new TidyPasteSettingTab(this.app, this));
  }
}

class TidyPasteSettingTab extends obsidian.PluginSettingTab {
  display() {
    var containerEl = this.containerEl;
    containerEl.empty();
    new obsidian.Setting(containerEl)
      .setName(t('応援', 'Support', 'Unterstützung'))
      .setHeading();
    new obsidian.Setting(containerEl)
      .setName('Buy Me a Coffee')
      .setDesc(
        t(
          '気に入っていただけたら、コーヒー1杯で応援してもらえると励みになります。',
          'If this plugin helps, a coffee is optional and appreciated.',
          'Wenn dieses Plugin hilft, ist ein Kaffee optional und willkommen.',
        ),
      )
      .addButton(function (btn) {
        btn.setButtonText(t('☕ Buy Me a Coffee', '☕ Buy Me a Coffee', '☕ Buy Me a Coffee'));
        btn.setCta();
        btn.onClick(function () {
          window.open(BMC_URL, '_blank');
        });
      });
  }
}

TidyPastePlugin._tidy = {
  highlightEmojiFromCssColor: highlightEmojiFromCssColor,
  wrapHighlightMarkdown: wrapHighlightMarkdown,
  htmlHasMarkerHighlight: htmlHasMarkerHighlight,
  convertHtmlHighlightTags: convertHtmlHighlightTags,
  tidyWebMarkdown: tidyWebMarkdown,
  tidyWordMarkdown: tidyWordMarkdown,
  htmlToMarkdown: htmlToMarkdown,
};

module.exports = TidyPastePlugin;
