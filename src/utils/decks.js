import data from '../data/decks.json'

export const { seriesNames, imageBase } = data

export const tierColors = {
  t0: '#94a3b8', t1: '#ef4444', t15: '#f97316', t2: '#eab308',
  t25: '#84cc16', t3: '#22c55e', t4: '#14b8a6', t5: '#64748b',
}

export const palette = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#14b8a6', '#22d3ee', '#3b82f6', '#7c5cff', '#d946ef', '#ec4899', '#94a3b8']

export const hue = s => [...s].reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % 360

// Chinese series titles (my best guesses from the site's URL slugs; unknown ones fall back to the English name)
export const seriesNamesZh = {
  uma: '赛马娘', steins: '命运石之门', bleach: '死神', gurren: '天元突破 红莲螺岩', dgray: 'D.Gray-man', monogatari: '物语系列',
  re0: 'Re：从零开始的异世界生活', madoka: '魔法少女小圆', macross: '超时空要塞', csm: '电锯人', solo: '我独自升级', kingdom: '王者天下',
  eva: '新世纪福音战士', arknights: '明日方舟', sakamoto: '坂本日常', kenshin: '浪客剑心', nikke: '胜利女神：妮姬', tolove: 'To LOVE-Ru',
  kamen: '假面骑士', opm: '一拳超人', kaiju: '怪兽8号', aot: '进击的巨人', yyh: '幽游白书', sao: '刀剑神域', mha: '我的英雄学院',
  slime: '关于我转生变成史莱姆这档事', fma: '钢之炼金术师', haikyu: '排球少年', gintama: '银魂', toriko: '美食的俘虏', drstone: '石纪元',
  tekken: '铁拳', demon: '鬼灭之刃', hxh: '全职猎人', ba: '蔚蓝档案', shinymas: '闪耀色彩', cindemas: '偶像大师 灰姑娘女孩',
  gakuen: '学园偶像大师', syndruality: '机战 Synduality', '100gf': '超超超超超喜欢你的100个女友',
}

export const deckName = (d, lang = 'en') => (lang === 'zh' && seriesNamesZh[d.series]) || seriesNames[d.series] || d.series.toUpperCase()
// text used by search boxes: matches English name, Chinese name, slug and id
export const deckSearchText = d => `${deckName(d, 'en')} ${deckName(d, 'zh')} ${d.series} ${d.id}`.toLowerCase()
export const deckStem = d => (d.id.includes('_') ? `${d.id}deck` : `${d.id}_deck`)
// images are copied into public/decks/ so they are served from this site (and can be drawn into the exported picture)
export const deckImage = d => `${import.meta.env.BASE_URL}decks/${deckStem(d)}.webp`
export const deckLabel = d => d.id.replace('_', '.')

// every IP (series) with its deck count, sorted by its name in the given language
export const seriesOptions = lang => {
  const counts = {}
  data.tiers.forEach(t => t.decks.forEach(d => { counts[d.series] = (counts[d.series] || 0) + 1 }))
  return Object.keys(counts)
    .map(slug => ({ slug, name: deckName({ series: slug }, lang), count: counts[slug] }))
    .sort((a, b) => a.name.localeCompare(b.name, lang === 'zh' ? 'zh-CN' : 'en'))
}

// flat list of every deck with a unique key
export const allDecks = data.tiers.flatMap(t => t.decks.map(d => ({ ...d, key: `${d.series}:${d.id}` })))
// no prototype, so look-ups of names like "constructor" or "__proto__" (e.g. from an imported file) find nothing
export const deckByKey = Object.assign(Object.create(null), Object.fromEntries(allDecks.map(d => [d.key, d])))
