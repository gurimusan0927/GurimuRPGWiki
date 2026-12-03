'use strict';

const normalize = (value) => value.normalize('NFKC').toLocaleLowerCase('ja').replace(/[ァ-ヶ]/g,
  (letter) => String.fromCharCode(letter.charCodeAt(0) - 0x60));
const wordsOf = (query) => normalize(query.trim()).split(/\s+/).filter(Boolean);
const navigation = document.querySelector('.sidebar details');
if (navigation && matchMedia('(max-width: 49rem)').matches) navigation.open = false;

// 一覧は最初からHTMLに含める。絞り込みでは各項目の表示だけを切り替える。
for (const controls of document.querySelectorAll('[data-filter]')) {
  const input = controls.querySelector('input');
  const select = controls.querySelector('select');
  const count = controls.querySelector('output');
  const list = document.getElementById(controls.dataset.filter);
  const entries = Array.from(list.children, (node) => ({
    node,
    text: normalize(node.textContent + ' ' + node.dataset.keywords),
    tags: node.dataset.tags.split(' ')
  }));
  function filter() {
    const words = wordsOf(input.value);
    const tag = select?.value;
    let visible = 0;
    for (const entry of entries) {
      const match = (!tag || entry.tags.includes(tag)) && words.every((word) => entry.text.includes(word));
      entry.node.hidden = !match;
      if (match) visible += 1;
    }
    count.textContent = visible === 0 ? '該当する項目がありません。' : visible + '件';
  }
  input.addEventListener('input', filter);
  select?.addEventListener('change', filter);
  filter();
}

const search = document.getElementById('wiki-search');
if (search) {
  const entries = globalThis.wikiSearchIndex ?? [];
  const params = new URLSearchParams(location.search);
  const input = search.elements.q;
  const select = search.elements.category;
  const output = document.getElementById('search-results');
  const summary = document.getElementById('search-summary');
  const categories = [...new Set(entries.map((entry) => entry.category))].sort((a,b) => a.localeCompare(b,'ja'));
  for (const category of categories) select.add(new Option(category,category));
  input.value = params.get('q') ?? '';
  select.value = categories.includes(params.get('category')) ? params.get('category') : '';
  function show() {
    const words = wordsOf(input.value);
    const category = select.value;
    const matches = entries.flatMap((entry) => {
      if (category && entry.category !== category) return [];
      const title = normalize(entry.title);
      const text = normalize(entry.intro + ' ' + entry.keywords + ' ' + entry.category);
      if (!words.every((term) => title.includes(term) || text.includes(term))) return [];
      const score = words.reduce((total, term) => total + (title === term ? 12 : title.startsWith(term) ? 6 : title.includes(term) ? 4 : 1), 0);
      return [{ ...entry, score }];
    }).sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, 'ja'));
    summary.textContent = matches.length ? matches.length + '件' : '該当するページがありません。';
    output.replaceChildren(...matches.map((entry) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = document.body.dataset.root + entry.path;
      link.textContent = entry.title;
      const description = document.createElement('div');
      description.className = 'muted';
      description.textContent = entry.category + (entry.intro ? ' · ' + entry.intro : '');
      item.append(link, description);
      return item;
    }));
  }
  input.addEventListener('input', show);
  select.addEventListener('change', show);
  show();
}
