import { cp, copyFile, mkdir, mkdtemp, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { basename, dirname, join, resolve } from 'node:path';
import { extract } from './extract.mjs';
import { esc, p, h, list, makeLink, staticPage } from './html.mjs';
import { catalogs, dataset, image, itemPage, racePage, relicPage } from './catalog.mjs';
import { guides } from './guides.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const root = process.argv[2];
if (!root) throw new Error('展開済みのアドオンのフォルダーを指定してください。');
const output = resolve(process.argv[3] ?? join(project, 'site'));
const outputParent = dirname(output);
const data = await extract(resolve(root));
if (data.behavior.header.version.join('.') !== data.resource.header.version.join('.')) {
  throw new Error('ビヘイビアーパックとリソースパックのバージョンが異なります。');
}
const d = dataset(data);
const version = data.behavior.header.version.join('.');
const pages = new Map();

function add(path, title, intro, render, options = {}) {
  if (pages.has(path)) throw new Error('ページが重複しています: ' + path);
  pages.set(path, { path, title, intro, render, ...options });
}

const tiles = [
  ['install.html','導入方法','パックの有効化と対応バージョン','gurimu:codex'],
  ['races.html','種族・進化','特性、種族の技、進化素材','gurimu:race_sigil'],
  ['combat.html','戦闘','ダメージ、パリィ、体勢値','gurimu:orb_ability'],
  ['forge.html','装備強化','宝珠、宝石、紋章、刻印','gurimu:gem_garnet_large'],
  ['production.html','生産','熟練度、料理、相棒','gurimu:cooking_table'],
  ['tower.html','塔・聖遺物','次元の裂け目、塔の報酬','gurimu:relic_bag']
];

add('index.html', 'GurimuRPG Wiki', '種族の進化素材から、装備能力の抽選、塔で手に入る聖遺物まで。配布版のデータで遊び方を調べられます。', (link, path) =>
  '<div class="home-actions">' + link('start.html','初心者ガイドを読む') + link('search.html','Wiki内を検索') + '</div>' +
  h('遊び方を調べる','<div class="tile-grid">' + tiles.map(([url,title,description,icon]) =>
    '<a class="tile" href="./' + esc(url) + '">' + image(path,d.itemBy.get(icon)?.image,'tile-icon') +
    '<span><strong>' + esc(title) + '</strong><small>' + esc(description) + '</small></span></a>').join('') + '</div>') +
  h('データベース','<div class="quick-links">' + [['items.html','アイテム'],['affixes.html','能力'],['recipes.html','レシピ'],
    ['drops.html','ドロップ'],['calculators.html','計算機・ビルド試算']].map(([url,title]) => link(url,title)).join('') + '</div>') +
  h('すぐに開けるページ','<div class="quick-links">' + [
    [racePage('human'),'人間の進化先'],[itemPage('gurimu:evolution_stone'),'進化の石の入手先'],
    [relicPage('riposte'),'返す刃のセット効果'],['enemies.html#depth','深度と敵レベル']
  ].map(([url,title]) => link(url,title)).join('') + '</div>'),
  { image:d.itemBy.get('gurimu:codex').image });

add('search.html','Wiki内検索','ゲーム内の名前、ID、効果の一部で検索できます。',(link) =>
  '<form id="wiki-search" class="filters" action="./search.html"><label>検索語<input name="q" type="search" placeholder="例 進化の石、パリィ、attack_flat"></label>' +
  '<label>分類<select name="category"><option value="">すべて</option></select></label><button>検索</button></form>' +
  '<output id="search-summary" aria-live="polite"></output><ul class="result-list" id="search-results"></ul>' +
  '<noscript>' + p('検索にはJavaScriptが必要です。目次から各ページを開けます。') + '</noscript>');

catalogs(data, d, add);
guides(data, d, add);

const input = (label, name, value, attributes = '') => '<label>' + esc(label) + '<input name="' + name +
  '" type="number" required value="' + value + '" ' + attributes + '></label>';
const select = (label, name, options) => '<label>' + esc(label) + '<select name="' + name + '">' + options.map(([id,text]) =>
  '<option value="' + esc(id) + '">' + esc(text) + '</option>').join('') + '</select></label>';
const calculator = (id, fields) => '<form data-calculator="' + id + '" class="calculator"><div class="calculator-fields">' + fields +
  '</div><button type="submit">計算する</button><dl class="calc-result" aria-live="polite"></dl><noscript>計算にはJavaScriptが必要です。</noscript></form>';

add('calculators.html','計算機・ビルド試算','0.18.114の配布スクリプトにある式で、防御、熟練度、素材抽選、能力の合算を試せます。',(link) => {
  const caps = d.c['stat-caps'];
  const drops = d.c.drops.materials;
  const prod = d.c.production;
  const option = (id) => [id,d.affix(id)];
  return h('防御力計算機',p('防御の判定に入る時点のダメージを入力します。入力した防御補正と貫通を反映し、防御力が適用された直後のダメージを求めます。') +
    calculator('defense',input('防御判定前のダメージ','damage',20,'min="0" step="any"') +
      input('防御実数','flat',0,'step="any"') + input('防御割合（%）','percent',0,'step="any"') +
      input('防御補正（倍率）','buff',1,'min="0" step="any"') + input('貫通（%）','penetration',0,'step="any"')) +
    '<p>' + link('combat.html#damage','防御の式と判定順') + '</p>','defense') +
    h('生産熟練度の経験値',p('次のレベルまでに必要な経験値、そのレベルへ到達するためにLv1から必要な累計、基礎ボーナスを表示します。') +
      calculator('production',input('現在レベル','level',10,'min="1" max="' + prod.maxLevel + '" step="1"') +
      select('生産系統','profession',Object.keys(prod.bonusMax).map((id)=>[id,d.profession(id)]))) +
      '<p>' + link('production.html','熟練度とスキル') + '</p>','production') +
    h('敵の素材抽選',p('敵のLv・階級・レア度から、素材プールを引く回数と1回ごとの素材抽選率を求めます。抽選後に選ばれる品目ごとの確率は、ドロップページで候補の重みを確認してください。') +
      calculator('drops',input('敵Lv','level',30,'min="1" max="' + d.c['enemy-scaling'].maxLevel + '" step="1"') +
        select('階級','rank', [['normal','通常'],['veteran','ベテラン'],['champion','チャンピオン'],['boss','ボス']]) +
        select('レア度','rarity',Object.keys(drops.rarityMultiplier).map((id)=>[id,d.rarity(id)]))) +
      '<p>' + link('drops.html','ドロップ候補と階級報酬') + '</p>','drops') +
    h('ビルド試算',p('装備などから加わる能力値を、能力と値の組で入力してください。複数行で同じ能力を選ぶと合算します。割合の能力は「25%」なら「25」と入力します。') +
      p('指定した能力の合計、設定上の上限、上限を超えた値を表示します。最大HP・移動速度の試算は基礎値と入力した能力の範囲です。種族固有処理やセット条件、装備の抽選・装備可否は反映しません。') +
      '<form data-calculator="build" class="calculator"><div id="build-rows"></div>' +
      '<template id="build-row"><div class="build-row">' + select('能力','stat',Object.keys(Object.fromEntries(d.abilityBy))
        .filter((id)=>['flat','percent'].includes(d.abilityBy.get(id).unit)).sort((a,b)=>d.affix(a).localeCompare(d.affix(b),'ja')).map(option)) +
      input('加算する値','value',0,'step="any"') + '<button class="secondary remove-row" type="button">削除</button></div></template>' +
      '<div class="build-actions"><button class="secondary" id="add-build-row" type="button">能力を追加</button><button type="submit">計算する</button></div>' +
      '<dl class="calc-result" aria-live="polite"></dl><noscript>計算にはJavaScriptが必要です。</noscript></form>' +
      '<p>設定上の最大HPは ' + caps.maxHealth + '、加速に使う移動速度の増加上限は ' + caps.moveSpeedPercent + '% です。</p>' +
      '<p>' + link('affixes.html','能力の抽選範囲と上限') + '</p>','build');
}, {tools:true,found:[d.source('combat'), d.source('production'),d.source('drops'),d.source('stat-caps')]});

// 全ページを作成してから置き換え、設定の読み込みに失敗したときは既存サイトを保つ。
await mkdir(outputParent, { recursive:true });
const staging = await mkdtemp(join(outputParent, '.wiki-build-'));
async function cleanTemporary(path, prefix) {
  // 削除できるのは、この実行が出力先と同じ親フォルダーに作った一時フォルダーだけ。
  if (dirname(resolve(path)) !== outputParent || !basename(path).startsWith(prefix)) throw new Error('一時フォルダーの場所が不正です。');
  await rm(path, { recursive:true, force:true });
}
try {
  await cp(join(project,'assets'), join(staging,'assets'), { recursive:true });
  for (const [name, file] of data.assets) {
    const area = join(staging, name);
    await mkdir(dirname(area), { recursive:true });
    await copyFile(file, area);
  }
  const searchIndex = [];
  for (const page of pages.values()) {
    const link = (to, label) => makeLink(page.path, to, label);
    const generated = page.render(link, page.path);
    await mkdir(dirname(join(staging,page.path)), { recursive:true });
    await writeFile(join(staging,page.path), staticPage(page, generated,version),'utf8');
    searchIndex.push({ path:page.path,title:page.title,intro:page.intro,category:page.category ?? 'Wikiページ',
      keywords:page.keywords ?? '' });
  }
  await writeFile(join(staging,'assets','search-index.js'), 'globalThis.wikiSearchIndex = ' + JSON.stringify(searchIndex) + ';\n');
  const {combat, production, drops, 'stat-caps': statCaps} = d.c;
  const constants = { combat, production, drops:drops.materials, caps:statCaps,
    baseHealth:data.values.PLAYER_BASE_HEALTH, baseMovement:data.values.PLAYER_BASE_MOVEMENT,
    abilities:Object.fromEntries([...d.abilityBy].map(([id,entry])=>[id,[d.affix(id),entry.unit]])) };
  await writeFile(join(staging,'assets','constants.js'), 'globalThis.wikiConstants = ' + JSON.stringify(constants) + ';\n');
  await writeFile(join(staging,'.nojekyll'), '');
  const existing = await readdir(output).catch((error) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (existing?.length && !existing.includes('.gurimurpg-wiki')) {
    throw new Error('生成先に別のファイルがあるため、空のフォルダーを指定してください。');
  }
  await writeFile(join(staging,'.gurimurpg-wiki'), 'GurimuRPG Wiki\n');
  let backup;
  if (existing) {
    backup = await mkdtemp(join(outputParent,'.wiki-previous-'));
    await rename(output, join(backup,'site'));
  }
  try {
    await rename(staging,output);
  } catch (error) {
    if (backup) await rename(join(backup,'site'),output);
    throw error;
  }
  if (backup) await cleanTemporary(backup, '.wiki-previous-');
  console.log(JSON.stringify({version, output, pages:pages.size, images:data.assets.size, items:data.items.length, abilities:d.abilityBy.size}));
} finally {
  await cleanTemporary(staging, '.wiki-build-');
}
