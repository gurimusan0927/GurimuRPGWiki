import { posix } from 'node:path';

export const clean = (value) => String(value ?? '').replace(/§./g, '').replace(/\\n/g, '\n');
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
export const slug = (id) => id.replace(/[^a-z0-9_-]+/gi, '-');
export const p = (text) => '<p>' + esc(text) + '</p>';
export const h = (title, body, id = '') => '<section' + (id ? ' id="' + esc(id) + '"' : '') + '><h2>' + esc(title) + '</h2>' + body + '</section>';
export const list = (items, ordered = false) => {
  const tag = ordered ? 'ol' : 'ul';
  return '<' + tag + '>' + items.map((item) => '<li>' + item + '</li>').join('') + '</' + tag + '>';
};
export const code = (text) => '<code>' + esc(text) + '</code>';
export const note = (text) => '<p class="note">' + esc(text) + '</p>';
export const details = (title, body) => '<details><summary>' + esc(title) + '</summary>' + body + '</details>';
export const table = (headers, rows) => '<div class="table-wrap"><table><thead><tr>' +
  headers.map((header) => '<th scope="col">' + esc(header) + '</th>').join('') + '</tr></thead><tbody>' +
  rows.map((row) => '<tr>' + row.map((cell) => '<td>' + cell + '</td>').join('') + '</tr>').join('') +
  '</tbody></table></div>';
export const external = (url, label) => '<a href="' + esc(url) + '">' + esc(label) + '</a>';
export const filter = (id, facet, options, placeholder = '名前・説明・IDで絞り込む') =>
  '<div class="filters" data-filter="' + esc(id) + '"><label>検索<input type="search" aria-controls="' + esc(id) +
  '" placeholder="' + esc(placeholder) + '"></label>' + (options.length ? '<label>' + esc(facet) +
  '<select><option value="">すべて</option>' + options.map(([value, label]) => '<option value="' + esc(value) + '">' +
  esc(label) + '</option>').join('') + '</select></label>' : '') + '<output aria-live="polite"></output></div>';
export const results = (id, entries) => '<ul id="' + esc(id) + '" class="result-list">' + entries.map(({html, tags = [], keywords = ''}) =>
  '<li data-tags="' + esc(tags.join(' ')) + '" data-keywords="' + esc(keywords) + '">' + html + '</li>').join('') + '</ul>';

const menus = [
  ['はじめに', [['install.html', '導入方法'], ['controls.html', '基本操作'], ['start.html', '初心者ガイド']]],
  ['ゲームシステム', [['races.html', '種族・進化'], ['combat.html', '戦闘'], ['gear.html', '装備・能力'], ['forge.html', '装備強化'],
    ['production.html', '生産'], ['enemies.html', '敵・深度'], ['tower.html', '塔'], ['relics.html', '聖遺物']]],
  ['データ・計算', [['items.html', 'アイテム'], ['affixes.html', '能力'], ['recipes.html', 'レシピ'], ['drops.html', 'ドロップ'],
    ['calculators.html', '計算機・ビルド試算']]],
  ['サポート', [['settings.html', '設定'], ['compatibility.html', '対応アドオン'], ['faq.html', 'FAQ'], ['history.html', '更新履歴']]]
];
const groups = new Map(menus.flatMap(([group, pages]) => pages.map(([path, title]) => [path, { group, title }])));
export const navigation = menus;

export function relative(from, to) {
  const [file, fragment] = to.split('#');
  if (!file) return '#' + (fragment ?? '');
  const path = posix.relative(posix.dirname(from), file) || posix.basename(file);
  return (path.startsWith('.') ? path : './' + path) + (fragment ? '#' + fragment : '');
}

export function makeLink(from, to, label) {
  return '<a href="' + esc(relative(from, to)) + '">' + esc(label) + '</a>';
}

export function staticPage(page, body, version) {
  const { path, title, intro, parent, image, category, tools, found } = page;
  const link = (to, label) => makeLink(path, to, label);
  const rel = (to) => esc(relative(path, to));
  const home = path === 'index.html';
  const selected = parent ?? path;
  const nav = menus.map(([group, pages]) => '<div class="nav-group"><p>' + esc(group) + '</p>' + pages.map(([to, label]) =>
    '<a href="' + rel(to) + '"' + (to === selected ? ' aria-current="' + (to === path ? 'page' : 'location') + '"' : '') + '>' + esc(label) + '</a>'
  ).join('') + '</div>').join('');
  const breadcrumbs = home ? '' : '<p class="crumb">' + link('index.html', 'ホーム') + ' / ' +
    (parent ? link(parent, groups.get(parent)?.title ?? category) + ' / ' : '') + esc(title) + '</p>';
  const heading = '<header class="page-heading' + (home ? ' hero' : '') + '">' +
    (image ? '<img class="page-icon pixel" alt="" src="' + rel(image) + '">' : '') +
    '<div><p class="eyebrow">' + esc(home ? 'Minecraft Bedrock Edition · ' + version : category ?? groups.get(path)?.group ?? 'GurimuRPG') +
    '</p><h1>' + esc(title) + '</h1>' + (intro ? '<p class="intro">' + esc(intro) + '</p>' : '') + '</div></header>';
  const sources = found?.length ? '<aside class="sources"><h2>確認資料</h2>' +
    list(found.map((entry) => code(entry))) + '</aside>' : '';
  const skip = '<a class="skip" href="#main">本文へ移動</a>';
  return '<!doctype html>\n<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="description" content="' + esc(intro ?? title) + '"><title>' + esc(home ? title : title + ' | GurimuRPG Wiki') +
    '</title><link rel="stylesheet" href="' + rel('assets/style.css') + '"><script defer src="' + rel('assets/search-index.js') +
    '"></script><script defer src="' + rel('assets/app.js') + '"></script>' +
    (tools ? '<script defer src="' + rel('assets/constants.js') + '"></script><script defer src="' + rel('assets/calculators.js') + '"></script>' : '') +
    '</head><body data-root="' + rel('index.html').replace(/index\.html$/, '') + '">' + skip +
    '<header class="site-header"><div class="header-inner"><a class="brand" href="' + rel('index.html') +
    '"><img alt="" class="pixel" src="' + rel('assets/game/textures/items/gurimu/codex.png') + '">GurimuRPG Wiki</a>' +
    '<span class="version">' + esc(version) + '</span><form class="top-search" action="' + rel('search.html') +
    '"><label class="sr-only" for="top-query">Wikiを検索</label><input type="search" id="top-query" name="q" placeholder="Wikiを検索"><button>検索</button></form></div></header>' +
    '<div class="layout"><nav class="sidebar" aria-label="Wikiの目次"><details open><summary>Wikiの目次</summary>' +
    nav + '</details></nav><main id="main">' + breadcrumbs + heading + body + sources +
    '<footer>GurimuRPG ' + esc(version) + ' · ' + link('history.html', '資料と更新履歴') + '</footer></main></div></body></html>\n';
}
