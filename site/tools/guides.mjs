import { esc, p, h, code, table, list, note, external, details, filter, results } from './html.mjs';
import { racePage, relicPage, professionPage, rank, dropKinds, foodKinds, jpLang, card, image } from './catalog.mjs';

const main = 'GurimuRPG_BP/scripts/main.js';
const manifest = 'GurimuRPG_BP/manifest.json';
const activation = 'https://help.minecraft.net/hc/en-us/articles/24120525083533-How-to-activate-Minecraft-Add-On';
const combatLabels = {
  evasion: 'みかわし', parry: 'パリィ', sword_guard: '剣ガード', deflect: '受け流し',
  defense: '防御力と貫通', damage_spread: '損傷分散', indomitable: '不屈'
};
const ailments = { freeze: '凍結', bleed: '出血', stun: '気絶', fear: '恐怖' };
const enemyAbilities = {
  gravity: '重力', teleport: 'テレポート', shockwave: '衝撃波', bombard: '爆撃',
  fortified: '堅固', super_crit: '超会心', little_king: '小さな王', regeneration: '再生'
};
const skillKinds = { p: 'パッシブ', toggle: '切り替え', active: '発動操作あり' };
const xpActions = {
  logging: '原木を伐採する', mining: '鉱石を採掘する', farming: '耕す・植える・収穫する',
  fishing: '魚・宝・ゴミを釣る', ranching: '家畜を繁殖させる・倒す', smithing: '対象の装備を作る',
  cooking: '調理台で料理を作る', taming: '動物を手なずける・対象の動物を繁殖させる',
  enchanting: 'エンチャント台で経験値レベルを使う', brewing: 'ポーションを醸造する'
};
const groupSection = (txt) => txt.split('\n').filter(Boolean).map((line) => '<p>' + esc(line) + '</p>').join('');
const formatRange = (min, max, unit = '') => esc(min === max ? min + unit : min + '～' + max + unit);
const ticks = (n) => esc(n + ' tick（' + n / 20 + '秒相当）');
const actionLinks = (link, rows) => list(rows.map(([path, name]) => link(path, name)));

export function guides(data, d, add) {
  const {c, tr, source, target, ability, rarity, pool, profession, itemName, mobName} = d;
  const version = data.behavior.header.version.join('.');
  const engine = data.behavior.header.min_engine_version.join('.');
  const combat = c.combat;
  const tower = c.tower;
  const depths = c.depth;
  const enemies = c['enemy-scaling'];
  const relic = c.relics;
  const prod = c.production;
  const gear = c['gear-generation'];
  const caps = c['stat-caps'];
  const moduleList = data.behavior.dependencies.filter((dep) => dep.module_name);

  add('install.html', '導入方法', 'Minecraft Bedrock EditionのワールドにGurimuRPGを入れる手順です。', (link) =>
    h('必要なファイルとバージョン', table(['項目','配布パックで確認した値'], [
      ['アドオン', esc(version)], ['最低エンジンバージョンの宣言', esc(engine)],
      ['パック', 'GurimuRPG [BP]、GurimuRPG [RP]'],
      ...moduleList.map(({ module_name, version }) => [code(module_name), esc(version)])
    ]) + p('エンジンバージョンはマニフェストの値です。端末で表示される製品バージョンや、本体の動作確認結果とは別の情報です。')) +
    h('ワールドに適用する', list(['Windowsでは .mcaddon ファイルをMinecraftで開き、パックのインポート完了を待ちます。',
      '新規ワールドの作成画面、または既存ワールドの編集画面を開きます。',
      'ビヘイビアーパックでGurimuRPG [BP]を有効にします。リソースパックの有効一覧でGurimuRPG [RP]も有効になっていることを確認します。',
      'ワールドに入り、冒険手帳を手に持って使います。冒険メニューが開いたら、種族や生産の画面を確認できます。'].map(esc), true) +
      '<p>' + external(activation, 'Minecraft公式のワールド設定手順') + '</p>') +
    h('次に読む', actionLinks(link, [['controls.html','基本操作'],['start.html','初心者ガイド'],['faq.html','うまく読み込めない場合']])),
    { found: [manifest, 'GurimuRPG_RP/manifest.json', main + '（main.ts）'] });

  add('controls.html','基本操作','冒険手帳、戦闘中の入力、種族の印の使い方を確認できます。',(link, path) =>
    h('冒険メニュー', '<p>手に持った ' + target(path,'gurimu:codex') + ' を使うと冒険メニューが開きます。新規プロフィールには冒険手帳が配られます。</p>' +
      p('メニューには「種族」「装備の強化」「生産」「深度」が並びます。手帳が手元にないときは、作業台で作るか、プレイヤーとしてコマンドを入力します。') +
      '<p>' + code('/gurimu:menu') + ' · ' + link('recipes.html#gurimu-codex', '冒険手帳のレシピ') + '</p>') +
    h('よく使う操作', table(['操作','起きること'], [
      ['近接武器を持ち、盾をオフハンドに装備せずスニーク', link('combat.html#guard','剣ガード・パリィ')],
      ['ジャンプボタンを ' + combat.rolling.inputWindowTicks + ' tick以内に2回押す', link('combat.html#roll','ローリング')],
      ['種族の印を持って使う／スニークしながら使う', 'その種族と形態に登録された技を使います。操作は ' + link('races.html','種族ごとのページ') + ' を参照してください。'],
      ['調理台を操作', link('cooking.html','食材選択・調理')],
      ['次元の裂け目を操作するか、直接攻撃を当てる', link('tower.html','塔への移動を開始')]
    ])) + h('表示の切り替え', '<p>' + link('settings.html','ダメージ表示コマンド') + ' で、与ダメージや被ダメージをチャットで確認できます。</p>'),
    { found: [main + '（main.ts、runtime/guard.ts、runtime/rolling.ts、runtime/race.ts、runtime/tower/rift.ts）', jpLang] });

  add('start.html','初心者ガイド','初めてワールドに入ったときに、冒険メニューからできることを順に確認します。',(link) =>
    h('種族を選ぶ', '<p>最初に ' + link('races.html','種族一覧') + ' で特性と制約を確認し、「種族」から選びます。選択画面を閉じた場合も、冒険メニューから開き直せます。</p>') +
    h('普段の遊びで生産を伸ばす', '<p>木を切る、鉱石を掘る、魚を釣るなど、対象の行動で ' + link('production.html','生産熟練度') +
      ' が上がります。Lv10になると、該当する生産系統で最初のスキルを選べます。</p>') +
    h('深度と敵レベルを確認する', '<p>敵を倒すと ' + link('enemies.html#depth','深度') +
      ' の進行度が増えます。深度が上がると出現レベルの範囲も変わります。戦い方を確かめたいときは ' +
      link('combat.html','パリィとローリング') + ' を参照してください。</p>') +
    h('装備を強化する', '<p>敵から得た ' + link('drops.html','強化素材') + ' は、冒険メニューの「装備の強化」で使います。まず ' +
      link('forge.html','ポテンシャルと宝珠の使い方') + ' を確認してください。</p>') +
    h('塔へ向かう', '<p>次元の裂け目に表示される塔と深度を確認してから ' + link('tower.html','塔') +
      ' に入り、クリアした部屋で次の部屋に進むかリタイアするかを選びます。報酬の ' + link('relics.html','聖遺物') + ' はバッグで装備・強化できます。</p>'),
    { found: [main + '（ui/main-menu.ts、ui/race.ts、ui/production.ts、ui/tower.ts）', jpLang] });

  add('combat.html','戦闘','ダメージの処理順、パリィの入力、体勢崩し、状態異常を確認できます。',(link, path) => {
    const seconds = (frames) => Math.ceil(frames / 3);
    const stages = [['ローリング', combat.rolling],['ステップ回避', combat.dodgeStep],['位相ずらし', combat.dodgePhase]];
    const rollTable = stages.map(([name, v]) => {
      const first = seconds(v.startupFrames);
      const second = seconds(v.startupFrames + v.invulnerableFrames);
      const end = seconds(v.startupFrames + v.invulnerableFrames + v.recoveryFrames);
      return [esc(name), esc(v.startupFrames + ' / ' + first), esc(v.invulnerableFrames + ' / ' + (second - first)),
        esc(v.recoveryFrames + ' / ' + (end - second)), esc(v.distance + ' ブロック')];
    });
    const applied = c.ailments.ailments;
    return h('通常ダメージの計算', p('元のダメージに剛力を加え、攻勢、状況による補正、会心などを順に反映します。会心は攻撃側の会心率から相手の会心耐性を引いた値で判定します。') +
      p('防御段階まで届いたダメージに、次の倍率を掛けます。防御実数・防御割合のほか、状態異常、HPに応じた防御、貫通が計算に入ります。') +
      '<div class="formula"><p>D = max(0, (' + combat.baseDefense + ' + 防御実数) × (1 + 防御割合 ÷ 100) × 防御補正)</p>' +
      '<p>有効防御 = max(0, D × (1 − 貫通 ÷ 100))</p><p>倍率 = ' + (combat.baseDefense + combat.defenseK) + ' ÷ (有効防御 + ' + combat.defenseK + ')</p></div>' +
      '<p>' + link('calculators.html#defense','防御力計算機で試す') + '</p>', 'damage') +
      h('通常攻撃を受けたときの判定順', list(combat.defenseOrder.map((id) => esc(combatLabels[id] ?? id)), true) +
      p('みかわし、パリィ、剣ガード、受け流しは、近接攻撃と飛び道具が対象です。無効化が成立した場合は以降の判定に進みません。致命の一撃の倍率は、この並びの後に掛かります。') +
      p('損傷分散は ' + combat.damageSpread.intervalTicks / 20 + '秒間隔で ' + combat.damageSpread.parts + '回に分けます。不屈はHP1で耐え、再使用まで現実時間で ' + combat.indomitableCooldownMs / 60000 + '分かかります。'), 'order') +
      h('パリィと剣ガード', p('近接武器を手に持ち、オフハンドに盾を装備せずスニークします。スニーク開始から経過したフレームが猶予未満なら、対象の攻撃をパリィで無効化します。通常の猶予は ' +
        combat.parryWindowFrames + 'フレーム（判定は ' + Math.ceil(combat.parryWindowFrames / 3) + ' tick未満）です。') +
        p('剣ガードの倍率は ' + combat.swordGuardMultiplier + ' 倍です。パリィ・剣ガードの発動から ' + combat.guardChainTicks +
          ' tick以内に次の対象攻撃を受けると、同じ防御が続きます。パリィ時に相手へダメージを返す効果は、聖遺物「返す刃」にあります。') +
        '<p>' + link(relicPage('riposte'),'返す刃のセット効果') + '</p>', 'guard') +
      h('ローリング・ステップ回避・位相ずらし', p('ジャンプボタンを ' + combat.rolling.inputWindowTicks + ' tick以内に2回押すと発動します。水中、溶岩、滑空、乗り物、睡眠などでは発動できません。無敵中も奈落と自爆は例外です。') +
        table(['回避','発動遅延（フレーム / tick）','無敵（フレーム / tick）','硬直（フレーム / tick）','設定距離'], rollTable) +
        p('フレームは60fps換算の設定値です。ゲーム内処理では各区間の終点を累積し、3フレームごとに1 tickとして切り上げます。距離は押し出しの設定値です。') +
        actionLinks(link, [[racePage('beastfolk'),'獣人のステップ回避'],[racePage('void_walker'),'ヴォイドウォーカーの位相ずらし']]), 'roll') +
      h('体勢値と致命の一撃', p('敵の体勢値を削り切るとダウンします。基本のパリィ1回で ' + combat.posture.parryDamage +
        ' 削ります。回復は戦闘中に毎秒 ' + combat.posture.recoveryPerSecond + '。ダウンは ' + combat.posture.downTicks / 20 +
        '秒相当で、ダウン後の体勢値上限には基礎値の ' + combat.posture.increasePerDown * 100 +
        '% が加算されます。ダウンした敵に致命の一撃が通ると、ダウンが解除されます。致命の一撃の基本倍率は ' + combat.posture.fatalBasePercent / 100 + ' 倍です。') +
        table(['階級','初期の最大体勢値'],Object.entries(combat.posture.max).map(([id,v]) => [esc(rank[id]),esc(v)])), 'posture') +
      h('独自の状態異常', table(['状態異常','基礎持続','基礎効果','関連能力'], Object.entries(applied).map(([id, config]) => {
        const v = config.gear;
        const descriptions = {
          freeze: '移動速度 ' + v.movementMultiplier + ' 倍',
          bleed: '毎秒、装備由来では最大HPの ' + (v.dot?.amount ?? 0) + '%、敵由来では ' + (config.enemy.dot?.amount ?? 0) + ' ダメージ',
          stun: '移動を止め、通常攻撃を無効化',
          fear: '攻撃力・防御力 ' + v.attackMultiplier + ' 倍'
        };
        return [esc(ailments[id]), ticks(v.durationTicks), esc(descriptions[id]), Object.values(c.ailments.stats[id]).map((stat) => ability(path,stat)).join('、')];
      })) + p('同じ状態異常が続いている間は、通常の付与処理で重ねがけできません。装備能力によって付与率・持続・耐性が変わります。'), 'ailments');
  }, { found: [source('combat'), source('ailments'), main + '（core/combat/pipeline.ts、runtime/guard.ts、runtime/rolling.ts、runtime/posture.ts）'] });

  add('gear.html','装備・能力','装備のレア度、能力枠と装備ごとの抽選候補を確認できます。',(link, path) => {
    const rolls = c['affix-rolls'];
    return h('レア度と能力枠', table(['レア度','通常抽選の重み','能力枠','ソケット1～3個の重み倍率'],
      rolls.rarities.map((id,index) => [esc(rarity(id)),esc(gear.rarityWeights[id]),esc(rolls.slots[index]),esc(gear.socketRarityBonus[id])])) +
      p('ユニークの通常抽選の重みは0です。最初のポテンシャルは ' + gear.potential.min + '～' + gear.potential.max +
        ' から決まり、使える残量と最大値は同じ値で始まります。ソケット0個の基礎重みは ' + gear.socketWeights[0] +
        '、1〜3個の基礎重みは順に ' + gear.socketWeights[1] + '、' + gear.socketWeights[2] + '、' + gear.socketWeights[3] + ' です。')) +
      h('能力と呪いの抽選', p('能力は装備の種類ごとのプールから重み付きで選ばれます。数値のある同じ能力は1つの装備に最大 ' +
        rolls.maxDuplicates + ' 回まで重なります。数値のない効果は重複しません。呪いを許可する処理では、対象の候補があれば ' +
        rolls.curseItemChance + '% で能力枠のうち1つを呪いに使います。') +
        table(['装備の種類','能力プール'],Object.entries(c['affix-pools'].equipmentPools).map(([id, value]) => [
          esc(pool(id)), esc(pool(value))
        ])) +
        '<p>' + link('affixes.html','装備プール別に能力と抽選範囲を調べる') + '</p>') +
      h('よく使う上限', table(['能力','合算後の上限'], [[esc('最大HP'),esc(caps.maxHealth)],
        [esc('移動速度の増加'),esc(caps.moveSpeedPercent + '%')], ...Object.entries(caps.stats).map(([id, value]) => [
          ability(path,id), esc(value + (d.abilityBy.get(id)?.unit === 'percent' ? '%' : ''))
        ])]) + actionLinks(link,[['forge.html','装備強化'],['calculators.html#build','合算した能力を試算']]));
  }, { found: [source('gear-generation'),source('affix-pools'),source('affix-rolls'),source('stat-caps')] });

  add('forge.html','装備強化','ポテンシャルを使った再抽選と、宝石・紋章・刻印による強化を調べられます。',(link, path) => {
    const operations = {
      reroll_all:'gurimu:orb_reforge', reroll_single:'gurimu:orb_ability', reroll_value:'gurimu:orb_value', lock:'gurimu:orb_lock',
      unlock:'', change_rarity:'昇華先に対応する宝珠', add_socket:'gurimu:orb_socket', restore_potential:'精髄',
      install_gem:'宝石', install_emblem:'紋章', remove_socket:'gurimu:orb_extract', extract_inscription:'gurimu:orb_inscribe', apply_inscription:'刻印'
    };
    const gems = c.gems;
    const essence = data.values.ESSENCE_AMOUNT;
    return h('冒険メニューから強化する', p('「装備の強化」で、能力の付いた装備と操作を選びます。実行前に表示される素材とポテンシャルの消費量を確認してください。') +
      table(['操作','使う品','ポテンシャル消費','効果'],Object.entries(operations).map(([id, item]) => [
        esc(tr('gurimu.forge.op.' + id,id)), item.includes(':') ? target(path,item) : esc(item || '素材なし'),
        esc(data.values.POTENTIAL_COST[id]),
        esc(tr('gurimu.forge.desc.' + id, ''))
      ])) + p('精髄（小・中・大）は残りポテンシャルを順に ' + essence.small + '、' + essence.medium + '、' + essence.large +
        ' 回復します。最上位の精髄は最大値を1増やし、最大値まで回復します。上限は ' + data.values.POTENTIAL_LIMIT + ' です。'), 'operations') +
      h('宝石とソケット', p('ソケットは最大3個です。同じ種類の宝石を1つの装備に複数はめると、その種類の効果に補正が掛かります。2個は ' +
        gems.sameTypeMultiplier[2] + ' 倍、3個は ' + gems.sameTypeMultiplier[3] + ' 倍です。') +
        table(['宝石','効果','小','中','大'], gems.gems.map((gem) => [
          target(path,'gurimu:gem_' + gem.id + '_small'), gem.effects.map((id) => ability(path,id)).join('、'),
          ...gems.sizes.map((size) => target(path,'gurimu:gem_' + gem.id + '_' + size) + '<small class="block">' + esc(gem.values[size]) + '</small>')
        ])), 'gems') +
      h('紋章と刻印', p('紋章には対応する装備プールから通常能力が1つ付き、同じプールの装備にだけはめられます。刻印を付けられるのは、刻印化した装備と同じ種類・同じレア度の装備です。付けると対象の能力が刻印の能力に置き換わります。') +
        p('刻印化した元の装備は消え、はめていた宝石や紋章は返却されます。') +
        actionLinks(link,[['items.html','紋章・精髄・宝珠を探す'],['drops.html','強化素材の入手先'],['gear.html','装備能力の抽選']]), 'inscriptions');
  }, { found: [source('gems'),source('affix-pools'),main + '（runtime/forge.ts、ui/forge.ts）',jpLang] });

  productionPages(data, d, add, prod);
  expeditionPages(data, d, add, enemies, depths, tower, relic);
  supportPages(data, d, add, version, moduleList);
}

function productionPages(data, d, add, prod) {
  const {c, tr, source, profession, target, affix, itemName} = d;
  const categories = Object.keys(prod.bonusMax);
  const food = c.foods;
  add('production.html','生産','生産系統ごとに経験値・レベル・選んだスキルを管理します。',(link) =>
    h('生産系統一覧', table(['生産系統','経験値が入る主な行動','Lv' + prod.maxLevel + 'の基礎ボーナス'],
      categories.map((id) => [link(professionPage(id), profession(id)),esc(xpActions[id]),
        esc(prod.bonusMax[id] + (id === 'smithing' ? ' 耐久値' : '%'))]))) +
    h('経験値とスキル', p('レベルは1から始まり、最大は ' + prod.maxLevel + ' です。次のレベルまでの必要経験値には、' +
      prod.experience.base + '×現在レベルの' + prod.experience.exponent + '乗を四捨五入した値を使います。') +
      p('Lv10・20・30・40・50で、それぞれ2つの候補から1つを選びます。選び直すときは、生産メニューを開いてください。種族の特性や一時効果は基礎ボーナスに別途反映されます。') +
      actionLinks(link,[['cooking.html','料理と食材'],['partner.html','手なずけ・相棒'],['calculators.html#production','必要経験値を計算']])) ,
    { found: [source('production'),main + '（core/production/levels.ts、core/production/skills.ts、runtime/production/store.ts）',jpLang] });
  for (const id of categories) {
    add(professionPage(id), profession(id), xpActions[id] + 'ことで育つ生産系統です。', (link) => {
      const skill = (entry) => '<strong>' + esc(tr('gurimu.skill.' + entry.id + '.name', entry.id)) +
        '</strong><small class="skill-type">' + esc(skillKinds[entry.kind]) + '</small><p>' +
        esc(tr('gurimu.skill.' + entry.id + '.desc', '配布版に説明文がありません。')) + '</p>';
      const bonus = tr('gurimu.production.bonus.' + id,'').replace(/^ボーナス:\s*/, '').replace(/%s/g, '（数値）');
      const P = prod.points;
      const xps = {
        logging: [['原木',P.logging]], mining: [...Object.entries(P.mining),['ほかの対象鉱石の既定値',P.miningDefault]],
        farming: [['耕す',P.farmingTill],['植える',P.farmingPlant],['収穫',P.farmingHarvest]],
        fishing: [['魚',P.fishingFish],['宝',P.fishingTreasure],['ゴミ',P.fishingJunk]],
        ranching: [['繁殖',P.ranchingBreed],['家畜を倒す',P.ranchingSlaughter]],
        smithing: Object.entries(P.smithingTier).map(([tier, value]) => ['制作時の装備ティア ' + tier,value]),
        enchanting: [['使った経験値レベル1あたり',P.enchantingPerLevel]],
        brewing: [...Object.entries(P.brewing),['修飾',P.brewingModifier]],
        cooking: [['食材1個あたり',P.cookingPerIngredient],['品質分',P.cookingPerQuality],['特殊効果分',P.cookingPerSpecial]],
        taming: [['手なずけ',P.tamingTame],['繁殖',P.tamingBreed]]
      };
      return h('熟練度とボーナス', p('画面の表示項目は「' + bonus + '」です。Lv' + prod.maxLevel + 'の基礎値は ' +
        prod.bonusMax[id] + (id === 'smithing' ? '（耐久値）' : '%') + ' です。') +
        table(['行動・区分','基礎経験値・加算値'],xps[id].map(([key,value]) => [esc(key),esc(value)])) +
        (id === 'smithing' ? p('装備制作の経験値には、制作した装備のレア度倍率も掛かります。') : '')) +
        h('スキル', table(['解放レベル','選択肢 A','選択肢 B'], (data.skills[id] ?? []).map(({level,options}) =>
          [esc('Lv' + level), ...options.map(skill)])) + note('スキル欄は配布版のゲーム内説明です。')) +
        h('関連ページ', actionLinks(link,[['production.html','生産系統一覧'],['calculators.html#production','生産経験値の計算'],
          ...(id === 'cooking' ? [['cooking.html','調理台と食材']] : []), ...(id === 'taming' ? [['partner.html','相棒の操作']] : [])]));
    }, { parent:'production.html',category:'生産',keywords:(data.skills[id] ?? []).flatMap(({options}) =>
      options.map(({id}) => tr('gurimu.skill.' + id + '.name', id))).join(' '),found:[source('production'), main + '（core/production/skills.ts）',jpLang] });
  }
  add('cooking.html','料理・調理台','調理台で選べる食材と、食材ごとの効果候補を調べられます。',(link,path) => {
    const types = [...new Set(Object.values(food.foods).map((entry) => entry.category))];
    const foodLabels = { crop:'作物', fish:'魚', meat:'肉', special:'特殊', other:'その他', monster:'モンスター由来' };
    const foods = Object.entries(food.foods).map(([id, entry]) => {
      const effect = (kind, id) => tr('gurimu.food_effect.' + kind + '.' + id, kind === 's' ? affix(id) : id);
      const poolRows = entry.pool.map(([kind, effectId, min, max, minSec, maxSec, weight]) =>
        [esc(foodKinds[kind] ?? kind),esc(effect(kind,effectId)),formatRange(min,max),formatRange(minSec,maxSec,'秒'),esc(weight)]);
      return { tags:[entry.category],keywords:id + ' ' + entry.pool.map(([k,x]) => effect(k,x)).join(' '),
        html:details(itemName(id) + ' · ' + id, p('食材の満腹度設定値 ' + entry.nutrition + '。食材1個から ' + (entry.picks ?? 1) +
          ' 回抽選します。') + table(['種類','候補','効果レベル','時間','重み'],poolRows)) };
    });
    return h('調理の手順',p('調理台を操作し、基本は食材を ' + food.limits.MIN_INGREDIENTS + '～' + food.limits.MAX_INGREDIENTS +
      ' 個選びます。食材ごとの候補から効果を抽選し、同じ効果が重なるとレベルを加算して長い方の効果時間を使います。') +
      p('基本の効果数は最大 ' + food.limits.MAX_EFFECTS + ' 種類です。料理スキルで効果数や再調理に使うレシピが変わります。') +
      list([link('recipes.html#gurimu-cooking_table','調理台の作り方'),link(professionPage('cooking'),'料理のスキル')])) +
      h('食材と抽選候補', filter('foods','食材の分類',types.map((id) => [id,foodLabels[id] ?? id])) + results('foods',foods),'ingredients');
  }, { parent:'production.html',category:'生産',found:[source('foods'),main + '（runtime/production/cooking.ts）'] });

  add('partner.html','手なずけ・相棒','自分が手なずけた動物を相棒に指定し、選んだスキルに応じて相棒の能力を使います。',(link,path) =>
    h('相棒を指定する','<p>' + target(path,'gurimu:partner_whistle') +
      ' を持ってスニークしながら、自分が手なずけた動物に使います。話しかける相手が自分の手なずけた動物か確かめてください。</p>' +
      '<p>' + link('recipes.html#gurimu-partner_whistle','相棒の笛のレシピ') + '</p>') +
    h('笛で呼び出す',p('呼び出しのスキルを選んでいる場合は、スニークせずに相棒の笛を使います。') +
      '<p>' + link(professionPage('taming'),'相棒のスキル一覧') + '</p>'),
    { parent:'production.html',category:'生産',found:[main + '（runtime/production/taming.ts）',jpLang] });
}

function expeditionPages(data, d, add, enemies, depths, tower, relic) {
  const {c, tr, rarity, source, target, ability, itemName, mobName} = d;
  const seriesBy = new Map(relic.series.map((entry) => [entry.id, entry]));
  add('enemies.html','敵・深度','敵の出現レベル、階級・レア度、深度の上げ方を確認できます。',(link) =>
    h('深度と敵レベル',p('深度は1から10までです。冒険メニューの「深度」で現在の深度、到達済みの深度、進行度を確認できます。到達済みの深度へ切り替えると、その時点の進行度は0に戻ります。') +
      table(['深度','通常抽選のレベル範囲','次の深度までの進行度'],enemies.levels.ranges.map(([min,max],index) =>
        [esc(index+1),formatRange(min,max),esc(depths.requiredProgress[index] ?? '最深')])) +
      p('敵の深度は同じ次元の半径 ' + depths.radius + ' ブロック以内にいる候補プレイヤーの最高深度を使います。範囲内に候補がいなければ、最寄りの候補を参照します。表は通常抽選の範囲で、ボスなどは別の補正を受けます。'), 'depth') +
    h('進行度の獲得',p('対象の敵を倒すと進行度を獲得します。とどめを刺した人には全量が入り、その敵にダメージを与えたことがあり、' +
      depths.assistCombatTicks / 20 + '秒以内にその敵と戦闘判定があった人に ' + depths.assistShare * 100 + '% が入ります。') +
      p('稼いだ進行度には敵のレア度倍率が掛かります。現在の自分より深度の高い敵はさらに ' + depths.higherDepthMultiplier + ' 倍。日ごとの加算値は ' +
        depths.perDay + ' です。') +
      table(['階級','撃破時の基礎進行度'],Object.entries(depths.rankKill).map(([id,n])=>[esc(rank[id]),esc(n)]))) +
    h('階級・レア度・特殊能力',p('階級は敵の体勢値、戦闘中の特性や技能枠に関わります。レア度は敵レベルと次元などによって抽選の重みが変わり、素材のドロップや深度の進行度にも関わります。') +
      table(['階級','抽選される最低レベル','非ボスの基礎確率'],enemies.ranks.chances.map(({rankId,chance,minLevel}) => [esc(rank[rankId]),esc(minLevel),esc(chance+'%')])) +
      p('チャンピオンの特殊能力の枠は ' + enemies.abilities.grants.champion.join('%・') + '%。ボスは ' +
        enemies.abilities.grants.boss.join('%・') + '% で、同じ能力は重複しません。') +
      table(['能力','設定値の例'],[
        ['gravity','半径 ' + enemies.abilities.gravity.radius + ' ブロックを引き寄せる'],
        ['teleport','処理間隔 ' + enemies.abilities.teleport.intervalTicks / 20 + '秒相当'],
        ['shockwave','発動率 ' + enemies.abilities.shockwave.chance + '%、半径 ' + enemies.abilities.shockwave.radius + ' ブロック'],
        ['bombard','範囲 ' + enemies.abilities.bombard.radius + ' ブロック、基礎ダメージ ' + enemies.abilities.bombard.damage],
        ['fortified','ダメージ軽減 ' + enemies.abilities.fortified.damageReductionPercent + '%'],
        ['super_crit','超会心判定 ' + enemies.abilities.superCrit.chance + '%'],
        ['little_king','対象を探す範囲 ' + enemies.abilities.littleKing.radius + ' ブロック'],
        ['regeneration','戦闘終了の待ち時間設定 ' + enemies.abilities.regeneration.idleTicks / 20 + '秒相当']
      ].map(([id,text]) => [esc(enemyAbilities[id]),esc(text)]))) +
    h('敵の情報を見る', p('バニラの望遠鏡を構えると、視線上の強化済みモブのレベル、レア度、階級、攻撃や防御の情報がチャットに表示されます。検索距離は設定上48ブロックです。') +
      actionLinks(link,[['drops.html','敵のドロップ'],['combat.html#posture','階級ごとの体勢値'],['tower.html#types','塔で出現する敵']])),
    { found:[source('enemy-scaling'),source('depth'),main + '（runtime/enemy-scaling.ts、runtime/depth.ts、runtime/spyglass.ts）'] });

  add('tower.html','塔','次元の裂け目から入り、部屋を進んで聖遺物や強化素材を集めます。',(link) => {
    const rules = data.rift['minecraft:spawn_rules'].conditions;
    return h('次元の裂け目',p('裂け目を操作するか、直接攻撃を当てると ' + tower.rift.countdownTicks / 20 +
      '秒相当のカウントダウンが始まります。起動した人と、移動時に裂け目から ' + tower.rift.gatherRadius +
      ' ブロック以内にいる人が挑戦に参加します。裂け目は設定上 ' + tower.rift.lifeTicks / 20 + '秒で消えます。') +
      table(['バイオームタグ','出現できる場所','距離フィルター'],rules.map((rule) => [
        esc(rule['minecraft:biome_filter'].value),
        rule['minecraft:spawns_underground'] ? '地表・地下' : '地表',
        esc(rule['minecraft:distance_filter'].min + '～' + rule['minecraft:distance_filter'].max + ' ブロック')
      ])) +
      p('自然出現で抽選される塔は ' + tower.riftTypes.length + ' 種類です。裂け目に表示される深度は、深度1から順に ' +
        tower.riftDepthWeights.join('、') + ' の重みで抽選します。'), 'rift') +
      h('塔と出現候補',Object.entries(tower.types).map(([id,type]) =>
        '<section class="subsection"><h3>' + esc(type.name) + '</h3>' + (id === 'white'
          ? p('通常の塔のクリア後に現れる選択肢から進み、聖遺物のシリーズか宝石を選びます。通常の塔の敵が候補になります。')
          : '<p>聖遺物 ' + type.series.map((name)=>link(relicPage(name),seriesBy.get(name)?.name ?? name)).join('、') + '</p>' +
            '<p>敵の候補 ' + type.enemies.map((name)=>esc(mobName(name)) + (name.startsWith('dungeons:') ? ' <small class="muted">外部</small>' : '')).join('、') + '</p>') +
        '</section>').join('') + '<p>' + link('compatibility.html','外部アドオンの敵と代替出現') + '</p>', 'types') +
      h('部屋と挑戦の終了',table(['部屋','抽選重み','戦闘','報酬回数の倍率'],Object.entries(tower.roomTypes).map(([id,value]) =>
        [esc(tr('gurimu.tower.room_type.' + id,id)),esc(value.weight),value.combat ? 'あり' : 'なし',esc(value.rewardScale)])) +
        p('最初の部屋は通常部屋です。通常の戦闘は ' + tower.enemy.waves + ' ウェーブです。モンスターハウスの設定は ' + tower.roomTypes.monster.waves +
          ' ウェーブ。休憩部屋ではHPが全回復し、この挑戦中に続く強化を選べます。') +
        p('クリア後は、次の部屋へ進むか、獲得した物を持ってリタイアするかを選べます。選択画面を閉じた場合は、スニークで開き直してください。塔で倒れると持ち物は入場時の内容に戻ります。'), 'rooms') +
      h('宝箱の報酬',p('基本の抽選回数は ' + tower.rewards.baseRolls + '＋部屋レア度の段階（コモンを0とする）＋切り捨て（（部屋番号−1）÷' +
        tower.rewards.perRooms + '）です。白の塔では先に ' + tower.rewards.whiteBonusRolls +
        ' 回を加算します。部屋の報酬倍率を掛けて四捨五入した回数だけ抽選します。') +
        table(['報酬候補','基準の重み'],Object.entries(tower.rewards.weights).map(([id,n]) => [esc(dropKinds[id] ?? id),esc(n)])) +
        p('宝石部屋、書斎、墓所などでは、対応する報酬候補の重みが変わります。') +
        actionLinks(link,[['relics.html','聖遺物のシリーズと育て方'],['drops.html','ドロップデータベース']]), 'rewards');
  }, { found:[source('tower'),'GurimuRPG_BP/spawn_rules/rift.json',main + '（runtime/tower/rift.ts、runtime/tower/run.ts、runtime/tower/rewards.ts）',jpLang] });

  add('relics.html','聖遺物','塔の報酬で得られる聖遺物を装備・強化し、同じシリーズのセット効果を発動します。',(link,path) =>
    h('聖遺物バッグ', '<p>' + target(path,'gurimu:relic_bag') + ' で聖遺物を部位ごとに装備し、強化できます。装備枠は ' +
      esc(relic.types.map(({name})=>name).join('、')) + ' です。</p>' +
      p('強化対象と素材を入れると、強化はすぐ処理されます。' + itemName('gurimu:relic_shard') + ' や別の聖遺物を素材にできます。') +
      '<p>' + link('recipes.html#gurimu-relic_bag','聖遺物バッグのレシピ') + '</p>') +
    h('レア度と強化',table(['聖遺物のレア度','初期の能力数','最大レベル','素材にしたときの基礎経験値'],relic.rarities.map((entry) =>
      [esc(tr('gurimu.relic.rarity.'+entry.id,entry.id)),formatRange(...entry.initialStats),esc(entry.maxLevel),esc(entry.fodderXp)])) +
      p('取得時はLv0です。次のレベルまでに必要な経験値は ' + relic.xp.base + '＋' + relic.xp.perLevel +
        '×現在Lv。Lv' + relic.rollEveryLevels + 'ごとに能力が1回抽選され、能力が ' + relic.maxStats +
        ' 種類に達していれば、既存の能力に値が加わります。欠片1個は ' + relic.xp.shard +
        ' 経験値です。素材にした聖遺物からは、基礎経験値に投入済み経験値の ' + relic.xp.inheritShare * 100 + '% を切り捨てて加えます。')) +
    h('部位ごとの能力候補',table(['部位','能力候補'],relic.types.map(({name,pool}) => [esc(name),pool.map((id)=>ability(path,id)).join('、')]))) +
    h('シリーズ一覧',results('relic-series',relic.series.map((entry) => ({
      html:card(link(relicPage(entry.id),entry.name),esc(tower.types[entry.tower]?.name ?? entry.tower),
        image(path,d.itemBy.get('gurimu:relic_' + entry.id + '_eye')?.image))
    }))) + '<p>' + link('tower.html','塔と出現する聖遺物') + '</p>'),
    { found:[source('relics'),main + '（runtime/relics/bag.ts、runtime/relics/sets.ts）',jpLang] });

  for (const entry of relic.series) {
    add(relicPage(entry.id), entry.name, '聖遺物シリーズ', (link,path) =>
      h('セット効果',table(['装備数','ゲーム内の効果説明'],['two','four'].map((count,index) => [
        esc(index === 0 ? '2セット' : '4セット'),esc(tr('gurimu.relic.set.'+entry.id+'.'+count, '配布版に説明文がありません。'))
      ]))) +
      h('入手先と部位','<p>' + link('tower.html#types',tower.types[entry.tower]?.name ?? entry.tower) + ' の報酬候補です。</p>' +
        list(relic.types.map((type) => target(path,'gurimu:relic_' + entry.id + '_' + type.id)))) +
      '<p>' + link('relics.html','聖遺物の装備と強化') + '</p>',
      { parent:'relics.html',category:'聖遺物シリーズ',image:d.itemBy.get('gurimu:relic_'+entry.id+'_eye')?.image,
        keywords:['two','four'].map((type)=>tr('gurimu.relic.set.'+entry.id+'.'+type,'')).join(' '),found:[source('relics'), source('tower'),jpLang] });
  }
}

function supportPages(data, d, add, version, moduleList) {
  const { tr, c, source } = d;
  add('settings.html','設定','プレイヤーが使えるチャットコマンドと、確認できた設定項目です。',(link) =>
    h('チャットで使えるコマンド',table(['コマンド','操作'],[
      [code('/gurimu:menu'),'冒険メニューを開きます。'],
      [code('/gurimu:showdamage'),'与ダメージのチャット表示を切り替えます。'],
      [code('/gurimu:showguard'),'被ダメージのチャット表示を切り替えます。']
    ]) + p('3つとも、配布スクリプトではプレイヤーが実行するコマンドとして、チートなしで登録されます。')) +
    h('冒険メニューから変更する',actionLinks(link,[['enemies.html#depth','到達済みの深度に切り替える'],['production.html','生産スキルを選ぶ'],['races.html','種族を変更する']])),
    { found:[main+'（runtime/commands.ts、ui/main-menu.ts）'] });
  add('compatibility.html','対応アドオン','パックの依存関係と、外部の装備・モブを参照する箇所を確認できます。',(link) =>
    h('マニフェストの依存関係',p('ビヘイビアーパックは同梱リソースパックと下記のScript APIに依存します。') +
      table(['モジュール','バージョン'],moduleList.map(({module_name,version}) => [code(module_name),esc(version)]))) +
    h('外部コンテンツへの参照','<p>' + code('dungeons:') + ' で始まるモブが ' + link('tower.html#types','塔の候補') +
      ' に含まれます。候補の敵の出現に失敗した場合、代わりに出そうとするのはゾンビです。戦闘スクリプトにはこの名前空間を扱う分岐があり、装備情報にも対応する定義があります。</p>' +
      note('外部アドオンの正式名称・対応バージョン・読み込み順は、配布ファイルのマニフェストで確認できません。併用時の動作は未検証です。')) +
    h('確認資料の範囲',p('ビヘイビアーパックにはプレイヤーや一部バニラ動物の定義が含まれます。同じ定義を書き換えるパックとの併用結果は、組み合わせごとに確認が必要です。')),
    { found:[manifest,'GurimuRPG_BP/entities/player.json',source('tower'),source('gear-info'),main+'（runtime/attribution.ts、runtime/tower/run.ts）'] });
  add('faq.html','FAQ','導入直後やプレイ中によく参照する操作をまとめています。',(link) =>
    h('導入と操作',details('冒険手帳が手元にありません。','<p>' + link('recipes.html#gurimu-codex','手帳を作る') + ' か、プレイヤーとして ' +
      code('/gurimu:menu') + ' を使ってください。</p>') +
      details('見た目や名前が反映されません。','<p>' + link('install.html','導入方法') + ' に沿って、ワールドの有効一覧にBPとRPの両方があるか確認してください。</p>') +
      details('種族の選択画面を閉じました。',p(tr('gurimu.race.select_later')))) +
    h('進行とアイテム',details('深度を変えると進行度はどうなりますか？',p(tr('gurimu.depth.change_hint'))) +
      details('装備の強化ができません。','<p>選んだ操作に必要な素材、ポテンシャル、ソケットの条件を ' + link('forge.html','装備強化') + ' で確認してください。</p>') +
      details('塔で次の部屋を選ぶ画面を閉じました。',p(tr('gurimu.tower.reopen'))) +
      details('相棒の笛で相棒を設定できません。',p(tr('gurimu.production.partner_not_tamed')) + '<p>' + link('partner.html','相棒の操作') + '</p>')),
    { found:[jpLang,main+'（ui/depth.ts、ui/forge.ts、ui/tower.ts）'] });
  add('history.html','更新履歴と資料','このWikiが使った配布版と、更新内容の確認範囲です。',() =>
    h('対象の配布版',p('GurimuRPG ' + version + '。アドオンのバージョンはBPとRPのマニフェストで一致しています。') +
      p('配布ファイル内に独立した更新履歴を確認できなかったため、以前の版との差分や正式な公開日は掲載していません。') +
      table(['資料','確認した内容'],[
        ['マニフェスト','対象バージョン・エンジン要件・依存関係'],
        ['ビヘイビアーパック','アイテム・ブロック定義、レシピ、次元とスポーンの設定'],
        ['リソースパック','日本語の名前と説明、ファイル内で対応が取れた画像'],
        ['配布スクリプト','実行時の設定、数式、入力に対する処理']
      ]) + details('照合に使ったスクリプトのSHA-256', '<p>' + code(data.scriptHash) + '</p>')) +
    h('記載の確認範囲',p('この版はファイルを調べて作成しました。ゲーム内での全項目の実機確認は行っていません。') +
      p('「ゲーム内説明」とした項目は配布された日本語表示を掲載しています。資料から判断できない仕様は各ページに記載しています。')),
    { found:[manifest,'GurimuRPG_RP/manifest.json',jpLang,main] });
}
