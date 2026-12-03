import { readFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';

const read = (file) => readFile(file, 'utf8');
export function literal(source) {
  // バンドルされた設定を値として読む。アドオンのスクリプトは実行しない。
  const token = /\s+|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|"(?:[^"\\]|\\.)*"|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|[A-Za-z_$][\w$]*|[{}\[\]:,]/gy;
  const tokens = [];
  while (token.lastIndex < source.length) {
    const start = token.lastIndex;
    const match = token.exec(source);
    if (!match) throw new Error('設定に未対応の構文があります: ' + source.slice(start, start + 70));
    if (!/^\s|^\//.test(match[0])) tokens.push(match[0]);
  }
  return JSON.parse(tokens.map((value, index) => {
    if (value === ',' && [']', '}'].includes(tokens[index + 1])) return '';
    if (/^[A-Za-z_$]/.test(value) && tokens[index + 1] === ':') return JSON.stringify(value);
    return value;
  }).join(' '));
}

export function linesOf(source, start, end = '\n// BP/') {
  const index = source.indexOf(start);
  if (index === -1) return '';
  const finish = source.indexOf(end, index + start.length);
  return source.slice(index, finish < 0 ? undefined : finish);
}

function configurationVariable(source, name) {
  const match = source.match(new RegExp('^var ' + name + ' = ([\\s\\S]*?);$', 'm'));
  if (!match) throw new Error('配布版で設定を確認できません: ' + name);
  return literal(match[1]);
}

function translations(source) {
  return Object.fromEntries(source.split(/\r?\n/).flatMap((line) => {
    const index = line.indexOf('=');
    return line[0] !== '#' && index > 0 ? [[line.slice(0, index).trim(), line.slice(index + 1).trim()]] : [];
  }));
}

async function jsonFiles(directory) {
  return (await readdir(directory, { recursive: true })).filter((file) => file.endsWith('.json')).sort();
}

export async function extract(root) {
  const folders = (await readdir(root, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  const bp = join(root, folders.find((name) => name.endsWith('_BP')) ?? 'GurimuRPG_BP');
  const rp = join(root, folders.find((name) => name.endsWith('_RP')) ?? 'GurimuRPG_RP');
  const behavior = literal(await read(join(bp, 'manifest.json')));
  const resource = literal(await read(join(rp, 'manifest.json')));
  const mainPath = behavior.modules.find((module) => module.type === 'script').entry;
  const source = (await read(join(bp, mainPath))).replace(/\r\n/g, '\n');
  const ja = { ...translations(await read(join(bp, 'texts/ja_JP.lang'))), ...translations(await read(join(rp, 'texts/ja_JP.lang'))) };
  const configs = {};
  const locations = {};
  for (const match of source.matchAll(/^\/\/ BP\/data\/(?:config|generated)\/([\w-]+)\.json\nvar \w+ = ([\s\S]*?);\n(?=\n\/\/ BP\/)/gm)) {
    const [, name, value] = match;
    configs[name] = literal(value);
    locations[name] = source.slice(0, match.index).split('\n').length;
  }
  const atlas = literal(await read(join(rp, 'textures/item_texture.json'))).texture_data;
  const bundledTextures = new Set((await readdir(join(rp, 'textures'), { recursive:true }))
    .map((file) => 'textures/' + file.replaceAll('\\', '/')));
  const assets = new Map();
  function texture(file) {
    if (!file || typeof file !== 'string' || !/^textures\/[\w/-]+$/.test(file) || !bundledTextures.has(file + '.png')) return '';
    const output = `assets/game/${file}.png`;
    assets.set(output, join(rp, file + '.png'));
    return output;
  }
  const items = [];
  for (const path of await jsonFiles(join(bp, 'items'))) {
    const item = literal(await read(join(bp, 'items', path)))['minecraft:item'];
    if (!item) continue;
    const c = item.components ?? {};
    const id = item.description.identifier;
    const icon = c['minecraft:icon'];
    const key = icon?.textures?.default ?? icon?.texture ?? icon;
    const blockIcon = icon && typeof icon === 'object' ? icon.textures?.icon : null;
    const image = texture(atlas[key ?? blockIcon]?.textures);
    const display = c['minecraft:display_name']?.value;
    items.push({
      id, path, image, category: item.description.menu_category?.category,
      name: ja[display] ?? ja[`item.${id}.name`] ?? ja[`tile.${id}.name`] ?? (display?.startsWith('item.') ? id : display) ?? id,
      stack: c['minecraft:max_stack_size'], food: c['minecraft:food'], durability: c['minecraft:durability']?.max_durability
    });
  }
  const recipes = [];
  for (const path of await jsonFiles(join(bp, 'recipes'))) {
    const definition = literal(await read(join(bp, 'recipes', path)));
    const [type, data] = Object.entries(definition).find(([key]) => key.startsWith('minecraft:recipe_'));
    recipes.push({ type, path, ...data });
  }
  const raceIcons = {};
  const icons = linesOf(source, 'var RACE_ICONS = ');
  if (icons) {
    const data = literal(icons.match(/= ([\s\S]*?);\n/)[1]);
    for (const [id, file] of Object.entries(data)) raceIcons[id] = texture(file);
  }
  const blocks = await jsonFiles(join(bp, 'blocks'));
  const terrain = literal(await read(join(rp, 'textures/terrain_texture.json'))).texture_data;
  for (const path of blocks) {
    const block = literal(await read(join(bp, 'blocks', path)))['minecraft:block'];
    const id = block.description.identifier;
    const components = block.components ?? {};
    const key = components['minecraft:material_instances']?.['*']?.texture;
    items.push({ id, path, category: 'block', name: ja[`tile.${id}.name`] ?? id, image: texture(terrain[key]?.textures) });
  }
  const entities = await jsonFiles(join(bp, 'entities'));
  const riftPath = join(bp, 'spawn_rules/rift.json');
  const values = Object.fromEntries([
    'POTENTIAL_COST', 'ESSENCE_AMOUNT', 'POTENTIAL_LIMIT', 'PLAYER_BASE_HEALTH', 'PLAYER_BASE_MOVEMENT'
  ].map((name) => [name, configurationVariable(source, name)]));
  const skillSection = linesOf(source, '// BP/scripts/core/production/skills.ts');
  const skills = {};
  const table = skillSection.match(/var TABLE = \{([\s\S]*?)\n\};/)?.[1] ?? '';
  for (const section of table.matchAll(/  (\w+): \[\n([\s\S]*?)\n  \]/g)) {
    skills[section[1]] = Array.from(section[2].matchAll(/\["(\d+)", (.*)\]/g), ([, level, row]) => ({
      level: Number(level),
      options: Array.from(row.matchAll(/(p|active|toggle)\("([^"]+)"(?:, "([^"]+)")?\)/g), ([, kind, id, item]) => ({ kind, id, item }))
    }));
  }
  return {
    configs, locations, ja, items, recipes, raceIcons, assets, texture, behavior, resource, source, mainPath, skills, values,
    rift: literal(await read(riftPath)),
    blocks, entities, scriptHash: createHash('sha256').update(await readFile(join(bp, mainPath))).digest('hex'),
    sourceRoot: relative(process.cwd(), root)
  };
}
