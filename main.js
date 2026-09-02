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
    if (line.indexOf('**') !== -1 && line.indexOf('`') === -1) {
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
    return tidyWebMarkdown(raw.replace(/<[^>]+>/g, ' '));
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
            cleaned = tidyWordMarkdown(text);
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

module.exports = TidyPastePlugin;
