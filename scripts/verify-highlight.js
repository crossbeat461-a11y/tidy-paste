'use strict';

var Module = require('module');
var origLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === 'obsidian') {
    return {
      Plugin: function Plugin() {},
      PluginSettingTab: function PluginSettingTab() {},
      Setting: function Setting() {
        this.setName = function () {
          return this;
        };
        this.setHeading = function () {
          return this;
        };
        this.setDesc = function () {
          return this;
        };
        this.addButton = function () {
          return this;
        };
      },
      Notice: function Notice() {},
      getLanguage: function () {
        return 'en';
      },
    };
  }
  return origLoad.call(this, request, parent, isMain);
};

var plugin = require('../main.js');
var tidy = plugin._tidy;
var failed = 0;

function assertEqual(name, actual, expected) {
  if (actual !== expected) {
    failed += 1;
    console.error('FAIL ' + name);
    console.error('  expected: ' + JSON.stringify(expected));
    console.error('  actual:   ' + JSON.stringify(actual));
    return;
  }
  console.log('ok   ' + name);
}

function assert(name, cond) {
  if (!cond) {
    failed += 1;
    console.error('FAIL ' + name);
    return;
  }
  console.log('ok   ' + name);
}

assertEqual('yellow name', tidy.highlightEmojiFromCssColor('yellow'), '🟡');
assertEqual('gold name', tidy.highlightEmojiFromCssColor('Gold'), '🟡');
assertEqual('hex red', tidy.highlightEmojiFromCssColor('#ff0000'), '🔴');
assertEqual('hex orange', tidy.highlightEmojiFromCssColor('#ffa500'), '🟠');
assertEqual('hex green', tidy.highlightEmojiFromCssColor('#00ff00'), '🟢');
assertEqual('rgb blue', tidy.highlightEmojiFromCssColor('rgb(0, 0, 255)'), '🔵');
assertEqual('hex purple', tidy.highlightEmojiFromCssColor('#800080'), '🟣');
assertEqual('white skipped', tidy.highlightEmojiFromCssColor('#ffffff'), '');
assertEqual('gray skipped', tidy.highlightEmojiFromCssColor('#eeeeee'), '');

assertEqual('wrap yellow', tidy.wrapHighlightMarkdown('hello', '🟡'), '==🟡 hello==');
assertEqual('wrap keeps existing', tidy.wrapHighlightMarkdown('==🟡 hello==', '🔴'), '==🟡 hello==');
assertEqual('wrap empty', tidy.wrapHighlightMarkdown('  ', '🟡'), '');

assert('has mark', tidy.htmlHasMarkerHighlight('<p><mark>x</mark></p>'));
assert('has mso', tidy.htmlHasMarkerHighlight('<span style="mso-highlight:yellow">x</span>'));
assert(
  'white bg is not a marker',
  !tidy.htmlHasMarkerHighlight('<span style="background:white">x</span>'),
);

assertEqual(
  'mark tag',
  tidy.tidyWebMarkdown('<p><mark>note</mark></p>'),
  '==🟡 note==',
);
assertEqual(
  'span yellow',
  tidy.tidyWebMarkdown('<span style="background-color:#ffff00">note</span>'),
  '==🟡 note==',
);
assertEqual(
  'span red',
  tidy.tidyWebMarkdown('<span style="background:red">note</span>'),
  '==🔴 note==',
);
assertEqual(
  'plain span stays text',
  tidy.tidyWebMarkdown('<span>note</span>'),
  'note',
);
assertEqual(
  'mso highlight',
  tidy.tidyWebMarkdown('<span style="mso-highlight:green">note</span>'),
  '==🟢 note==',
);

assertEqual(
  'word tidy keeps highlight bold',
  tidy.tidyWordMarkdown('==🟡 **ab**=='),
  '==🟡 **ab**==',
);

assertEqual(
  'htmlToMarkdown mark fallback',
  tidy.htmlToMarkdown('<mark style="background:blue">sky</mark>').trim(),
  '==🔵 sky==',
);

assertEqual(
  'tracking still stripped',
  tidy.tidyWebMarkdown('[x](https://example.com/?utm_source=a)'),
  '[x](https://example.com/)',
);

if (failed) {
  console.error('\n' + failed + ' failed');
  process.exit(1);
}
console.log('\nall checks passed');
