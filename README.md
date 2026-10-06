# TidyPaste

[![GitHub release](https://img.shields.io/github/v/release/crossbeat461-a11y/tidy-paste?style=for-the-badge&display_name=tag)](https://github.com/crossbeat461-a11y/tidy-paste/releases/latest)
[![License: MIT](https://img.shields.io/github/license/crossbeat461-a11y/tidy-paste?style=for-the-badge)](https://github.com/crossbeat461-a11y/tidy-paste/blob/main/LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/crossbeat461-a11y/tidy-paste?style=for-the-badge)](https://github.com/crossbeat461-a11y/tidy-paste/stargazers)
[![GitHub downloads](https://img.shields.io/github/downloads/crossbeat461-a11y/tidy-paste/total?style=for-the-badge)](https://github.com/crossbeat461-a11y/tidy-paste/releases)
[![Obsidian downloads](https://img.shields.io/badge/dynamic/json?style=for-the-badge&logo=obsidian&color=%23483699&label=downloads&query=%24%5B%22tidy-paste%22%5D.downloads&url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json)](https://obsidian.md/plugins?id=tidy-paste)
[![Release](https://img.shields.io/github/actions/workflow/status/crossbeat461-a11y/tidy-paste/release.yml?style=for-the-badge&label=Release)](https://github.com/crossbeat461-a11y/tidy-paste/actions/workflows/release.yml)
![Obsidian](https://img.shields.io/badge/Obsidian-1.8.7%2B-483699?style=for-the-badge&logo=obsidian&logoColor=white)
[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/k_tech_studio)

**[English](#readme-en)** · **[日本語](#readme-ja)** · **[Deutsch](#readme-de)**

---

<a id="readme-en"></a>

## English

Clean text you copy from Word, a web selection, or a PDF viewer, and paste it as readable Markdown. The plugin does not open office or PDF files.

### Features

- **Word:** fix broken bold, letter-spacing, and extra blank lines. Keep marker colors as six-color Markdown highlights
- **Web selection:** keep headings, lists, links, and marker colors; drop tracking URLs; do not insert images; do not clip a whole page
- **PDF copy:** join hard line wraps into paragraphs (no OCR — scanned pages will not work)
- Commands: **Tidy the note** and **Tidy the selection**
- Regular paste keeps links. Paste as plain text keeps characters only
- UI follows the app language (Japanese, English, or German)
- Works offline (no network requests)

### How to use

1. Install **TidyPaste** from Community plugins and enable it yourself
2. Open the source in Word, a browser, or a PDF viewer. Copy a range
3. Paste into a note with `Ctrl+V` / `Cmd+V`. Use `Ctrl+Shift+V` / `Cmd+Shift+V` for plain text
4. To clean text already in a note, run **Tidy the note** or **Tidy the selection**

### Tips

- Copy the range yourself. This is not a web clipper and not a file importer
- Do not expect Word center/right alignment or PDF layout to be preserved
- Scanned (image-only) PDFs have no selectable text

### Changelog

See [CHANGELOG.md](./CHANGELOG.md). Latest: **1.1.0**.

### Author

K-Tech Studio

### Support

[Buy Me a Coffee](https://buymeacoffee.com/k_tech_studio)

### Disclaimer (no warranty)

This software is provided **as is**, without warranty of any kind. The developer does not guarantee that it will work in every environment. Use at your own risk. See the [MIT License](LICENSE).

### License

MIT

---

<a id="readme-ja"></a>

<details open>
<summary><strong>日本語</strong>（クリックで開閉）</summary>

Word・ウェブの選択・PDF ビューアからコピーした文を、読める Markdown として貼ります。`.doc` / `.docx` / `.pdf` は開きません。

### 機能

- **Word:** 太字の途切れ、字間、余分な空行を直す。マーカーの色は6色の Markdown ハイライトとして残す
- **ウェブの選択:** 見出し・リスト・リンクとマーカーの色を残す。追跡 URL と画像は入れない。ページ全体は取らない
- **PDF のコピー:** 行ごとの改行を段落に戻す（OCR なし。スキャン画像は対象外）
- コマンド: **ノートを整形** / **選択範囲を整形**
- 普通の貼り付けはリンク付き。プレーンテキストは文字だけ
- UI はアプリの言語設定に従う（日本語・英語・ドイツ語）
- オフライン（通信しない）

### 使い方

1. コミュニティプラグインから **TidyPaste** を入れ、自分で有効にする
2. Word / ブラウザ / PDF ビューアで元を開き、範囲をコピーする
3. ノートに `Ctrl+V` / `Cmd+V` で貼る。文字だけなら `Ctrl+Shift+V` / `Cmd+Shift+V`
4. すでに貼った文を直すときは **ノートを整形** または **選択範囲を整形**

### ヒント

- コピーは自分で行う。ページ全体の Clipper でも、ファイル取り込みでもない
- Word の中央揃え・右揃えや PDF のレイアウトは残らない
- 文字を選べないスキャン PDF は対象外

### 更新履歴

[CHANGELOG.md](./CHANGELOG.md) を参照。最新は **1.1.0**。

### 作者

K-Tech Studio

### サポート

[Buy Me a Coffee](https://buymeacoffee.com/k_tech_studio)

### 免責（無保証）

本ソフトウェアは **現状有姿（無保証）** で提供します。あらゆる環境での動作を保証しません。利用は自己責任です。詳細は [MIT ライセンス](LICENSE) を参照してください。

### ライセンス

MIT

</details>

---

<a id="readme-de"></a>

<details>
<summary><strong>Deutsch</strong> (aufklappen)</summary>

Bereinigt Text aus Word, einer Web-Auswahl oder einem PDF-Viewer und fügt ihn als lesbares Markdown ein. Öffnet keine Office- oder PDF-Dateien.

### Funktionen

- **Word:** kaputte Fettung, Zeichenabstand, leere Zeilen. Markerfarben bleiben als Markdown-Hervorhebungen (sechs Farben)
- **Web-Auswahl:** Überschriften, Listen, Links und Markerfarben; keine Tracking-URLs, keine Bilder, keine ganze Seite
- **PDF-Kopie:** harte Umbrüche zu Absätzen (kein OCR)
- Befehle: **Notiz bereinigen** / **Auswahl bereinigen**
- Die Oberfläche folgt der App-Sprache (Japanisch, Englisch, Deutsch)
- Offline (keine Netzwerkanfragen)

### Versionshinweise

Siehe [CHANGELOG.md](./CHANGELOG.md). Aktuell: **1.1.0**.

### Support

[Buy Me a Coffee](https://buymeacoffee.com/k_tech_studio)

### Lizenz

MIT

</details>
