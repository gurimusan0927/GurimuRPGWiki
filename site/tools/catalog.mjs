import { clean, esc, slug, p, h, list, code, note, details, table, filter, results, relative, makeLink } from './html.mjs';

const racePage = (id) => 'race/' + slug(id) + '.html';
const itemPage = (id) => 'item/' + slug(id) + '.html';
const abilityPage = (id) => 'ability/' + slug(id) + '.html';
const professionPage = (id) => 'production/' + slug(id) + '.html';
const relicPage = (id) => 'relic/' + slug(id) + '.html';
const itemGroups = {
  orb: '宝珠', essence: '精髄', gem: '宝石', emblem: '紋章', relic: '聖遺物', race: '種族',
  food: '食べ物・料理', block: 'ブロック', other: 'その他'
};
const units = { percent: '%', flat: '実数', flag: '有無', undecided: '定義上は未確定' };
const groups = { base: '基本能力', trigger: '発動能力', curse: '呪い' };
const rank = { normal: '通常', veteran: 'ベテラン', champion: 'チャンピオン', boss: 'ボス' };
const foodKinds = { v: 'バニラ効果', s: '能力値', p: '特殊', x: '経験値', i: '即時' };
const dropKinds = { gem: '宝石', emblem: '紋章', relic: '聖遺物', shard: '聖遺物の欠片', essence: '精髄', ascend: '昇華の宝珠', orb: '宝珠', vanilla: 'バニラアイテム' };
const vanilla = {
  book:'本', redstone:'レッドストーンダスト', emerald:'エメラルド', experience_bottle:'エンチャントの瓶',
  bone:'骨', leather:'革', flint:'火打石', sniffer_egg:'スニッファーの卵', oak_sapling:'オークの苗木',
  golden_apple:'金のリンゴ', torchflower_seeds:'トーチフラワーの種', gold_ingot:'金の延べ棒', ink_sac:'イカスミ',
  iron_block:'鉄ブロック', obsidian:'黒曜石', heavy_core:'ヘビーコア', bookshelf:'本棚', lapis_lazuli:'ラピスラズリ',
  amethyst_shard:'アメジストの欠片', diamond:'ダイヤモンド', rabbit_foot:'ウサギの足', glowstone_dust:'グロウストーンダスト',
  honey_bottle:'ハチミツ入りの瓶', phantom_membrane:'ファントムの皮膜', cod:'タラ', tropical_fish:'熱帯魚',
  string:'糸', name_tag:'名札', beef:'生の牛肉', armadillo_scute:'アルマジロのウロコ', tnt:'TNT',
  wither_skeleton_skull:'ウィザースケルトンの頭蓋骨', noteblock:'音符ブロック', red_dye:'赤色の染料', goat_horn:'ヤギの角',
  nether_wart:'ネザーウォート', crying_obsidian:'泣く黒曜石', totem_of_undying:'不死のトーテム', rotten_flesh:'腐った肉',
  zombie_head:'ゾンビの頭', oak_log:'オークの原木', moss_block:'苔ブロック', creaking_heart:'クリーキングの心臓',
  carrot:'ニンジン', poisonous_potato:'青くなったジャガイモ', open_eyeblossom:'開いたヒトミソウ', slime_ball:'スライムボール',
  gold_block:'金ブロック', magma_cream:'マグマクリーム', prismarine_shard:'プリズマリンの欠片', end_stone:'エンドストーン',
  blaze_rod:'ブレイズロッド', magma:'マグマブロック', fire_charge:'ファイヤーチャージ', soul_sand:'ソウルサンド',
  blue_ice:'青氷', ghast_tear:'ガストの涙', ender_pearl:'エンダーパール', chorus_fruit:'コーラスフルーツ',
  ender_eye:'エンダーアイ', dragon_breath:'ドラゴンの息', prismarine_crystals:'プリズマリンクリスタル', sponge:'スポンジ',
  copper_ingot:'銅の延べ棒', heart_of_the_sea:'海洋の心', web:'クモの巣', spider_eye:'クモの目',
  fermented_spider_eye:'発酵したクモの目', pufferfish:'フグ', sculk:'スカルク', echo_shard:'残響の欠片',
  sculk_shrieker:'スカルクシュリーカー', bone_meal:'骨粉', sculk_catalyst:'スカルクカタリスト',
  shulker_shell:'シュルカーの殻', purpur_block:'プルプァブロック', end_rod:'エンドロッド', nether_star:'ネザースター',
  planks:'板材', stick:'棒', bowl:'ボウル', paper:'紙', compass:'コンパス', leather_boots:'革のブーツ',
  apple:'リンゴ', potato:'ジャガイモ', baked_potato:'ベイクドポテト', wheat:'小麦', egg:'卵', kelp:'コンブ',
  chicken:'生の鶏肉', porkchop:'生の豚肉', salmon:'サケ', melon_slice:'スイカ', sweet_berries:'スイートベリー',
  glow_berries:'グロウベリー', beetroot:'ビートルート', bread:'パン', sugar:'砂糖', gold_nugget:'金塊',
  netherite_scrap:'ネザライトの欠片', cooked_beef:'ステーキ'
};
const abilityDescriptions = {
  attack_flat: '攻撃の元ダメージに加算します。攻撃力の割合補正や会心の前に適用します。',
  attack_percent: '剛力を加えた後の攻撃ダメージに、攻勢の割合に応じた倍率を掛けます。',
  defense_flat: '防御力を算出する際に、基礎防御力に加算します。',
  defense_percent: '基礎防御力と堅牢の合計に、守勢の割合に応じた倍率を掛けます。',
  health_flat: '最大HPの計算で、基本の最大HPに加算します。',
  health_percent: '基本の最大HPと生命の合計に、活力の割合に応じた倍率を掛けます。',
  crit_chance: '会心率です。相手の会心耐性を引いた値で判定します。',
  crit_damage: '会心が発生したときの追加ダメージ倍率に加算します。',
  crit_resist: '相手の会心率から差し引きます。',
  evasion: '近接・飛び道具の攻撃を確率で無効にします。',
  deflect: '近接・飛び道具の攻撃を確率で半減します。',
  penetration: '相手の補正後の防御力を指定の割合だけ下げます。',
  parry_window_extend: 'パリィが成立する猶予時間を割合で延ばします。',
  damage_spread: '受けるダメージを1秒間隔で5回に分けます。',
  indomitable: '致死ダメージを受けたときにHP1で耐えます。再使用まで現実時間で30分かかります。',
  fatal_boost: '致命の一撃のダメージ倍率に加算します。',
  roll_distance: 'ローリングの設定距離に割合補正を掛けます。',
  immovable: 'プレイヤーにノックバック耐性を適用します。',
  crit_damage_reduction: '受ける会心の追加ダメージ分を、指定の割合だけ軽減します。',
  super_crit: '会心が発生したときに抽選します。当選すると、会心の追加倍率を軽減前に2倍にします。',
  counter_damage: '反撃の基礎倍率に加算します。基礎は受けたダメージの50%です。',
  counter_resist: '受ける反撃を確率で無効化します。',
  counter_damage_reduction: '受ける反撃のダメージを指定の割合だけ軽減します。',
  posture_damage: 'パリィで削る体勢値を、指定の割合だけ増やします。',
  fall_immunity: 'プレイヤーの落下ダメージを無効にします。',
  move_speed_percent: '基礎移動速度に割合補正を掛けます。',
  sneak_speed_percent: 'スニーク中の移動速度に割合補正を掛けます。',
  lifesteal: '与えた最終ダメージに対し、指定の割合を自分のHPとして回復します。',
  knockback_increase: '近接攻撃で押し出す力を追加します。',
  grant_night_vision: '暗視Ⅰを付与します。',
  grant_fire_resistance: '火炎耐性Ⅰを付与します。',
  grant_invisibility: '透明化Ⅰを付与します。',
  grant_jump: '跳躍力上昇Ⅰを付与します。',
  magnet: '周囲8ブロックを対象に、落ちているアイテムを引き寄せます。',
  dispel: '攻撃命中時に確率で、相手に付いている対象の強化を1種類解除します。',
  seal: '攻撃命中時に確率で、相手に封印を付与します。'
};

for (const [id, trigger] of Object.entries({
  kill: '敵を倒したとき', crit: '会心が出たとき', ailment: '対象に状態異常を付与したとき',
  parry: 'パリィが成立したとき', dodge: 'ジャスト回避が成立したとき'
})) {
  abilityDescriptions[id + '_heal'] = trigger + '、最大HPに対して指定の割合を回復します。';
  for (const [effect, label] of [['attack','攻撃力'],['speed','移動速度']]) {
    abilityDescriptions[id + '_' + effect] = trigger + '、' + label + 'に5秒相当の割合補正を掛けます。持続中に再発動すると補正を重ね、残り時間を更新します。';
  }
}
for (const [id, status] of Object.entries({ freeze:'凍結', bleed:'出血', stun:'気絶', fear:'恐怖' })) {
  abilityDescriptions[id + '_chance'] = '攻撃で' + status + 'を付与する確率に使います。';
  abilityDescriptions[id + '_extend'] = '自分が付与する' + status + 'の持続時間を延ばします。';
  abilityDescriptions[id + '_resist'] = status + 'の付与を受ける際の耐性です。';
  abilityDescriptions[id + '_bonus'] = '相手が' + status + '中なら、攻撃ダメージに割合補正を掛けます。';
}

export function dataset(data) {
  const { configs: c, ja, items } = data;
  const abilityBy = new Map(c.affixes.affixes.map((entry) => [entry.id, entry]));
  const itemBy = new Map(items.map((entry) => [entry.id, entry]));
  const tr = (key, fallback = key) => clean(ja[key] ?? fallback);
  const race = (id) => tr('gurimu.race.' + id + '.name', id);
  const affix = (id) => tr(abilityBy.get(id)?.nameKey ?? 'gurimu.affix.' + id, id);
  const rarity = (id) => tr('gurimu.rarity.' + id, id);
  const pool = (id) => tr('gurimu.pool.' + id, id);
  const profession = (id) => tr('gurimu.profession.' + id, id);
  const itemName = (id) => itemBy.get(id)?.name ?? (id.startsWith('minecraft:') ? vanilla[id.slice(10)] : null) ?? id;
  const mobName = (id) => clean(c['mob-names']['entity.' + id + '.name'] ?? c['mob-names']['entity.' + id.replace(/^minecraft:/, '') + '.name'] ?? id);
  const target = (path, id) => itemBy.has(id) ? makeLink(path, itemPage(id), itemName(id)) : esc(itemName(id));
  const ability = (path, id) => abilityBy.has(id) ? makeLink(path, abilityPage(id), affix(id)) : esc(affix(id));
  const source = (name) => 'GurimuRPG_BP/' + data.mainPath + ':' + cLocation(name) + ' · ' + name + '.json';
  const cLocation = (name) => data.locations[name] ?? '?';
  return { c, tr, race, affix, rarity, pool, profession, itemName, mobName, target, ability, source, itemBy, abilityBy };
}

function itemGroup(item) {
  const key = item.id.split(':')[1].split('_')[0];
  if (item.category === 'block') return 'block';
  if (['orb', 'essence', 'gem', 'emblem', 'relic'].includes(key)) return key;
  if (['race', 'evolution', 'devolution', 'rebirth'].includes(key)) return 'race';
  if (item.food || /^gurimu:(dish|recipe|golden_(fish|egg))/.test(item.id)) return 'food';
  return 'other';
}

function image(path, asset, size = 'item-icon') {
  return asset ? '<img class="pixel ' + size + '" alt="" loading="lazy" src="' + esc(relative(path, asset)) + '">' : '';
}

function card(link, description, icon = '') {
  return '<div class="entry">' + icon + '<div class="entry-body">' + link +
    (description ? '<div class="muted">' + description + '</div>' : '') + '</div></div>';
}

const jpLang = 'GurimuRPG_RP/texts/ja_JP.lang';

export function catalogs(data, d, add) {
  const { c, tr, race, rarity, pool, profession, target, ability, source } = d;
  const sortedItems = [...data.items].sort((a, b) => a.name.localeCompare(b.name, 'ja') || a.id.localeCompare(b.id));
  const groupsFound = Object.entries(itemGroups).filter(([key]) => sortedItems.some((item) => itemGroup(item) === key));
  add('items.html', 'アイテムデータベース', '配布版のアイテム・ブロック定義から、名前や入手先を調べられます。', (link, path) =>
    filter('items', '分類', groupsFound) + results('items', sortedItems.map((item) => ({
      tags: [itemGroup(item)], keywords: item.id,
      html: card(target(path, item.id), esc(itemGroups[itemGroup(item)]) + ' · ' + code(item.id), image(path, item.image))
    }))), { found: ['GurimuRPG_BP/items/', 'GurimuRPG_BP/blocks/', jpLang, 'GurimuRPG_RP/textures/item_texture.json'] });
  for (const item of sortedItems) {
    const path = itemPage(item.id);
    const recipes = data.recipes.filter((entry) => entry.result?.item === item.id);
    const mat = c.drops.materials.table.find((entry) => entry.id === item.id);
    const raceDrop = c.drops.raceRewards[item.id];
    const towerSeries = c.relics.series.find((series) => item.id.startsWith('gurimu:relic_' + series.id + '_'));
    const group = itemGroup(item);
    const related = [];
    if (recipes.length) related.push(makeLink(path, 'recipes.html#' + slug(item.id), '作業台レシピ'));
    if (mat || raceDrop || ['gem', 'emblem', 'orb'].includes(group)) related.push(makeLink(path, 'drops.html', '敵からのドロップと抽選'));
    if (['gem', 'emblem', 'essence', 'orb'].includes(group)) related.push(makeLink(path, 'forge.html', '装備強化での使い方'));
    if (group === 'race') related.push(makeLink(path, 'races.html', '種族と進化'));
    if (towerSeries) related.push(makeLink(path, relicPage(towerSeries.id), towerSeries.name + 'のセット効果'));
    if (group === 'food') related.push(makeLink(path, 'cooking.html', '料理と食材'));
    if (item.id === 'gurimu:codex') related.push(makeLink(path, 'controls.html', '冒険メニューの開き方'));
    if (item.id === 'gurimu:partner_whistle') related.push(makeLink(path, 'partner.html', '相棒の指定と笛の使い方'));
    if (item.id === 'gurimu:cooking_table') related.push(makeLink(path, 'cooking.html', '調理台の使い方'));
    if (item.id === 'gurimu:relic_bag') related.push(makeLink(path, 'relics.html', '聖遺物バッグの使い方'));
    add(path, item.name, item.id, () => {
      const rows = [['分類', esc(itemGroups[group])]];
      if (item.stack !== undefined) rows.push(['最大スタック数', esc(item.stack)]);
      if (item.durability !== undefined) rows.push(['耐久値', esc(item.durability)]);
      if (item.food?.nutrition !== undefined) rows.push(['定義上の満腹度回復量', esc(item.food.nutrition)]);
      if (mat) rows.push(['敵の素材抽選', 'Lv' + mat.minLevel + '以上。候補内での重み ' + mat.weight]);
      if (raceDrop) rows.push(['広域の階級別抽選', Object.entries(raceDrop).map(([id, chance]) => esc(rank[id] + ' ' + chance + '%')).join('、')]);
      return h('定義', table(['項目', '値'], rows)) + (related.length ? h('使い方・入手方法', list(related)) :
        note('配布ファイル上の定義を掲載しています。このページでは用途や入手条件を確認できていません。'));
    }, { parent: 'items.html', category: itemGroups[group], image: item.image, found: ['GurimuRPG_BP/' + (item.category === 'block' ? 'blocks/' : 'items/') + item.path.replaceAll('\\', '/'), jpLang] });
  }

  const races = c.races.races;
  const raceCount = races.reduce((count, base) => count + base.evolutions.length, 0);
  add('races.html', '種族・進化', races.length + '種族から選び、素材を揃えると ' + raceCount + '種類の進化先に進めます。', (link, path) => {
    const evolution = races.map((base) => '<li class="tree-branch"><div class="tree-base">' + link(racePage(base.id), race(base.id)) +
      '</div><ul>' + base.evolutions.map((form) => '<li><small>' + esc(tr('gurimu.race.theme.' + form.theme, form.theme)) +
      '</small>' + link(racePage(form.id), race(form.id)) + '</li>').join('') + '</ul></li>').join('');
    return h('進化系統図', '<ul class="tree">' + evolution + '</ul>', 'evolution') + h('進化先の変更・退化・生まれ直し',
      p('同じ系統のもう一方へ進化し直すときも、移る先の素材を消費します。退化の石を1個使うと基本種族へ戻ります。進化に使った素材は戻りません。') +
      p('別の種族に変える場合は生まれ直しの秘宝を1個使います。選んだ種族の進化前から始まります。') +
      list([target(path, c.races.items.evolutionStone), target(path, c.races.items.devolutionStone), target(path, c.races.items.rebirthRelic)]));
  }, { found: [source('races'), jpLang] });
  for (const base of races) {
    for (const form of [base, ...base.evolutions]) {
      const path = racePage(form.id);
      const described = ['traits_plus', 'traits_minus', 'unique'].map((key) => tr('gurimu.race.' + form.id + '.' + key, ''));
      add(path, race(form.id), tr('gurimu.race.' + form.id + '.catch', ''), (link) => {
        const traitBlock = (text) => '<dl class="traits">' + text.split('\n').reduce((out, row, index, rows) =>
          out + (index % 2 === 0 ? '<dt>' + esc(row.replace(/^[＋－]/, '')) + '</dt>' +
            '<dd>' + esc(rows[index + 1] ?? '') + '</dd>' : ''), '') + '</dl>';
        const blocks = [['特性', described[0]], ['制約', described[1]], ['固有能力・種族の技', described[2]]]
          .filter(([, value]) => value).map(([label, value]) => h(label, traitBlock(value))).join('');
        const cost = form.id === base.id
          ? h('進化先', list(base.evolutions.map((next) => link(racePage(next.id), race(next.id)))))
          : h('進化に必要な素材', '<p>進化前の種族は ' + link(racePage(base.id), race(base.id)) + ' です。</p>' +
            (form.items === null ? note('この進化先の素材は未設定のため、進化できません。') :
              table(['素材', '個数', 'ID'], [...(form.stones ? [{ typeId: c.races.items.evolutionStone, amount: form.stones }] : []), ...form.items]
                .map(({ typeId, amount }) => [target(path, typeId), esc(amount), code(typeId)]))));
        const values = c['race-traits'].forms[form.id];
        return cost + blocks +
          (values?.powers?.length ? details('設定にある特性と効果', list(values.powers.map((value) =>
            '<strong>' + esc(value.name) + '</strong> ' + esc(value.desc)))) : '') +
          note('特性・制約・固有能力の本文は、配布版の日本語表示に基づきます。');
      }, { parent: 'races.html', category: form.id === base.id ? '基本種族' : '進化先', keywords: form.id + ' ' + described.join(' '), found: [source('races'), source('race-traits'), jpLang] });
    }
  }

  const rolls = c['affix-rolls'];
  const abilities = c.affixes.affixes.map((entry) => ({
    ...entry, name: d.affix(entry.id),
    candidates: Object.entries(c['affix-pools'].pools).flatMap(([poolId, entries]) =>
      [...entries.normal, ...entries.curses].filter(({ id }) => id === entry.id).map(({ weight }) => ({ poolId, weight })))
  })).sort((a, b) => a.name.localeCompare(b.name, 'ja'));
  const unitsUsed = [...new Set(abilities.map((entry) => entry.unit))].map((unit) => [unit, units[unit] ?? unit]);
  add('affixes.html', '能力データベース', '装備能力と呪いの抽選範囲、対応する装備プール、能力ごとの上限を調べられます。', (link, path) =>
    filter('affixes', '絞り込み', [...unitsUsed, ['curse', '呪い'], ...Object.keys(c['affix-pools'].pools).map((id) => [id, pool(id)])]) +
    results('affixes', abilities.map((entry) => ({
      tags: [entry.unit, ...(entry.curse ? ['curse'] : []), ...entry.candidates.map(({poolId}) => poolId)],
      keywords: entry.id + ' ' + (abilityDescriptions[entry.id] ?? ''),
      html: card(ability(path, entry.id), esc([entry.curse ? '呪い' : (units[entry.unit] ?? entry.unit), ...entry.candidates.map(({poolId}) => pool(poolId))].join(' · ')))
    }))), { found: [source('affixes'), source('affix-rolls'), source('affix-pools'), source('stat-caps')] });
  for (const entry of abilities) {
    const path = abilityPage(entry.id);
    const definition = rolls.affixes[entry.id];
    const cap = c['stat-caps'].stats[entry.id];
    const valueUnit = entry.unit === 'percent' ? '%' : '';
    add(path, entry.name, entry.id, (link) =>
      h('効果と上限', (abilityDescriptions[entry.id] ? p(abilityDescriptions[entry.id]) : '') + list([
        esc('分類 ' + (entry.curse ? '呪い' : groups[entry.group] ?? entry.group)),
        esc('値の種類 ' + (units[entry.unit] ?? entry.unit)),
        ...(cap === undefined ? [] : [esc('合算後の上限 ' + cap + valueUnit)])
      ]) + (!abilityDescriptions[entry.id] ? note('このページでは名前、設定値、抽選候補を確認できます。発動条件と効果の詳細は確認できていません。') : '')) +
      h('レア度ごとの抽選範囲', definition?.ranges ?
        table(['レア度', '設定上の最小値', '設定上の最大値', '抽選の刻み'], definition.ranges.map(([min,max], index) => {
          const midpoint = (min + max) / 2;
          const step = midpoint >= 10 ? 1 : midpoint >= 2 ? 0.5 : 0.1;
          return [esc(rarity(rolls.rarities[index])), esc(min + valueUnit), esc(max + valueUnit), esc(step + valueUnit)];
        })) + p('最小値を起点に、最大値以下で表の刻みに合う値が出ます。') :
        p(definition?.kind === 'flag' ? '抽選されると効果が有効になります。数値の抽選はありません。' : '数値抽選の範囲は設定されていません。')) +
      h('抽選に出る装備プール', entry.candidates.length ? table(['プール', '重み'], entry.candidates.map(({ poolId, weight }) =>
        [esc(pool(poolId)), esc(weight)])) : p('装備能力の通常・呪いプールに登録されていません。')) +
      h('関連ページ', list([link('gear.html', '装備の抽選'), link('forge.html', '装備強化'), link('calculators.html#build', 'ビルド試算')])),
    { parent: 'affixes.html', category: entry.curse ? '呪い' : '装備能力', keywords: entry.id + ' ' + (abilityDescriptions[entry.id] ?? ''), found: [source('affixes'), source('affix-rolls'), source('affix-pools'), source('stat-caps')] });
  }

  add('recipes.html', 'レシピデータベース', '作業台で作れるアイテムと、調理台で使える食材を探せます。', (link, path) => {
    const names = [ ['craft', '作業台'], ['cook', '調理台'] ];
    const recipes = data.recipes.map((entry) => {
      const id = entry.result.item;
      const shape = entry.pattern ?? [];
      const keys = Object.entries(entry.key ?? {});
      const ingredients = keys.map(([letter, input]) => {
        const amount = shape.join('').split(letter).length - 1;
        const text = input.item ? target(path, input.item) : code(input.tag);
        return code(letter) + ' ' + text + ' × ' + amount;
      });
      const grid = shape.length ? '<div class="craft-grid" aria-label="作業台での素材の配置">' +
        shape.map((row) => Array.from(row, (cell) => '<span>' + esc(cell === ' ' ? '' : cell) + '</span>').join('')).join('') + '</div>' : '';
      return { tags: ['craft'], keywords: id, html: '<section id="' + esc(slug(id)) + '" class="catalog-section"><h2>' +
        target(path, id) + '</h2>' + grid + list(ingredients) + p('完成数 ' + (entry.result.count ?? 1)) + '</section>' };
    });
    return filter('recipes', '種類', names) + results('recipes', [...recipes, {
      tags: ['cook'], keywords: '料理 レシピ 食材 調理台',
      html: card(link('cooking.html', '調理台のレシピと効果'), '料理は食材とスキルに応じて効果を抽選します。食材ごとの候補も確認できます。')
    }]);
  }, { found: ['GurimuRPG_BP/recipes/', source('foods')] });

  add('drops.html', 'ドロップデータベース', '敵の素材抽選、階級報酬、次元の塔の報酬を確認できます。', (link, path) => {
    const materials = c.drops.materials;
    const dropName = (id) => id.includes(':') ? target(path, id) : esc(dropKinds[id] ?? id);
    const blocks = materials.table.map(({id, minLevel, weight}) => ({
      tags: ['enemy'], keywords: id, html: card(dropName(id), '敵の素材抽選 · Lv' + minLevel + '以上 · 候補内の重み ' + weight)
    }));
    for (const [id, chances] of Object.entries(c.drops.raceRewards)) {
      blocks.push({ tags: ['race'], keywords: id, html: card(dropName(id),
        esc(Object.entries(chances).map(([key, value]) => rank[key] + ' ' + value + '%').join(' · '))) });
    }
    for (const [id, weight] of Object.entries(c.tower.rewards.weights)) {
      blocks.push({ tags: ['tower'], keywords: id, html: card(link('tower.html#rewards', dropKinds[id] ?? id), '塔の報酬 · 基準の重み ' + weight) });
    }
    return h('敵の素材抽選', p('1回あたりの抽選率（%）は（' + materials.baseChance + '＋敵Lv×' + materials.perLevel +
      '）×階級倍率×レア度倍率です。当選した回ごとに、その敵Lvで出る候補の中から重み付きで1種類を選びます。') +
      table(['階級', '倍率', '基本の抽選回数', '昇華の宝珠の基礎確率', '当選時の個数', '下限レア度'], Object.keys(materials.rankMultiplier).map((id) => {
        const reward = c.drops.rankRewards[id];
        return [esc(rank[id]), esc(materials.rankMultiplier[id]), esc(materials.rankRolls[id]), esc(reward.chance + '%'), esc(reward.count), esc(rarity(reward.minimumRarity))];
      })) + table(['敵のレア度', '素材の倍率', '追加の抽選回数', '昇華の宝珠の確率倍率'], Object.keys(materials.rarityMultiplier).map((id) =>
        [esc(rarity(id)), esc(materials.rarityMultiplier[id]), esc(materials.rarityExtraRolls[id]), esc(c.drops.rewardChanceMultiplier[id])])) +
      p('ユニークのボスで昇華の宝珠の抽選に当たった場合、宝珠1個ごとに ' + c.drops.uniqueBossUniqueOrbChance + '% でユニーク用になります。種族のアイテムは、素材・昇華とは別にアイテムごとに判定します。') +
      '<p>' + link('calculators.html#drops', '素材の抽選率を計算する') + '</p>') +
      h('入手先から探す', filter('drops', '入手先', [['enemy','敵の素材抽選'],['race','種族アイテムの抽選'],['tower','塔の報酬']]) + results('drops', blocks));
  }, { found: [source('drops'), source('tower'), 'GurimuRPG_BP/loot_tables/empty.json'] });
}

export { itemPage, racePage, abilityPage, relicPage, professionPage, rank, dropKinds, foodKinds, jpLang, card, image };
