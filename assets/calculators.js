'use strict';

const rules = globalThis.wikiConstants;
const number = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 4 });
const format = (value) => Number.isFinite(value) ? number.format(value) : '計算できる範囲を超えています';
const formatPercent = (value) => format(value) + '%';

function defense(values, config) {
  // 配布版の defenseValue、defenseStep、defenseMultiplier と同じ順番で計算する。
  const raw = Math.max(0, (config.baseDefense + values.flat) * (1 + values.percent / 100) * values.buff);
  const effective = Math.max(0, raw * (1 - values.penetration / 100));
  const multiplier = (config.baseDefense + config.defenseK) / (effective + config.defenseK);
  return { effective, multiplier, damage: values.damage * multiplier };
}

function production(level, id, config) {
  const needAt = (current) => Math.round(config.experience.base * Math.pow(current, config.experience.exponent));
  let total = 0;
  for (let current = 1; current < level; current += 1) total += needAt(current);
  const ratio = Math.min(1, Math.max(0, (level - 1) / (config.maxLevel - 1)));
  return { next: level < config.maxLevel ? needAt(level) : null, total, bonus: Math.round(config.bonusMax[id] * ratio * 100) / 100 };
}

function materialDrops(level, rank, rarity, config) {
  const chance = (config.baseChance + Math.max(0, level) * config.perLevel) *
    (config.rankMultiplier[rank] ?? 1) * (config.rarityMultiplier[rarity] ?? 1);
  const rolls = Math.max(1, Math.floor(config.rankRolls[rank] ?? 1)) + (config.rarityExtraRolls[rarity] ?? 0);
  const effective = Math.max(0, Math.min(1, chance / 100));
  return { chance, rolls, any: 1 - Math.pow(1 - effective, rolls) };
}

function build(list, config) {
  const totals = new Map();
  for (const [id,value] of list) totals.set(id, (totals.get(id) ?? 0) + value);
  const cap = (id) => config.caps.stats[id] ?? Infinity;
  const get = (id) => Math.min(cap(id), totals.get(id) ?? 0);
  // 最大HP・移動速度の基礎式を試す。ゲーム内の属性刻みや種族固有処理は別に適用される。
  const health = Math.min(config.caps.maxHealth, (config.baseHealth + get('health_flat')) * (1 + get('health_percent') / 100));
  const movement = config.baseMovement * Math.min(1 + get('move_speed_percent') / 100, 1 + config.caps.moveSpeedPercent / 100);
  return { totals, cap, get, health, movement };
}

function show(form, rows) {
  const parts = rows.flatMap(([label, value]) => {
    const term = document.createElement('dt');
    term.textContent = label;
    const description = document.createElement('dd');
    description.textContent = value;
    return [term, description];
  });
  form.querySelector('.calc-result').replaceChildren(...parts);
}

const rowsOf = {
  defense(form) {
    const values = Object.fromEntries(Array.from(new FormData(form), ([key,value]) => [key, Number(value)]));
    const result = defense(values, rules.combat);
    return [['有効防御', format(result.effective)], ['ダメージ倍率', '×' + format(result.multiplier)],
      ['防御適用直後のダメージ', format(result.damage)]];
  },
  production(form) {
    const id = form.elements.profession.value;
    const result = production(form.elements.level.valueAsNumber, id, rules.production);
    return [['次のレベルまで', result.next === null ? '最大レベル' : format(result.next) + ' XP'],
      ['Lv1からの累計', format(result.total) + ' XP'], ['基礎ボーナス', id === 'smithing' ? format(result.bonus) + ' 耐久値' : formatPercent(result.bonus)]];
  },
  drops(form) {
    const result = materialDrops(form.elements.level.valueAsNumber, form.elements.rank.value, form.elements.rarity.value, rules.drops);
    return [['抽選回数', format(result.rolls) + '回'], ['1回ごとの抽選率（設定式）', formatPercent(result.chance)],
      ['少なくとも1回当選する確率', formatPercent(result.any * 100)]];
  },
  build(form) {
    const list = Array.from(form.querySelectorAll('.build-row'), (row) => [
      row.querySelector('select').value, row.querySelector('input').valueAsNumber
    ]);
    const result = build(list, rules);
    return [['最大HP（基礎式）', format(result.health)], ['移動速度（基礎式）', format(result.movement)],
      ...Array.from(result.totals, ([id,total]) => {
        const [label,unit] = rules.abilities[id];
        const render = unit === 'percent' ? formatPercent : format;
        const limit = result.cap(id);
        return [label, render(total) + (Number.isFinite(limit) ?
          ' · 上限 ' + render(limit) + ' · 適用値 ' + render(result.get(id)) + ' · 超過 ' + render(Math.max(0,total-limit)) : '')];
      })
    ];
  }
};

const buildRows = document.getElementById('build-rows');
const addButton = document.getElementById('add-build-row');
function addRow(id, value, focus = false) {
  const row = document.getElementById('build-row').content.cloneNode(true);
  const select = row.querySelector('select');
  if (id) select.value = id;
  row.querySelector('input').value = value;
  row.querySelector('.remove-row').addEventListener('click', (event) => {
    event.target.closest('.build-row').remove();
    addButton.focus();
    const form = addButton.closest('form');
    if (form.checkValidity()) show(form, rowsOf.build(form));
  });
  buildRows.append(row);
  if (focus) select.focus();
}
if (buildRows && addButton) {
  addRow('health_flat', 0);
  addRow('health_percent', 0);
  addButton.addEventListener('click', () => addRow('', 0, true));
}
for (const form of document.querySelectorAll('[data-calculator]')) {
  const compute = () => show(form, rowsOf[form.dataset.calculator](form));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (form.reportValidity()) compute();
  });
  compute();
}
