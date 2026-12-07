import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const dict = {
  en: {
    'nav.list': 'Tier List', 'nav.maker': 'Tier Maker', 'nav.ban': 'Ban Pick', 'nav.changelog': 'Changelog',
    'nav.saved': 'My Saved Lists', 'saved.title': 'My Saved Lists', 'saved.note': 'Saved in this browser only. Clearing browser data removes them.', 'saved.current': 'Editing', 'saved.stats': '{tiers} tiers · {decks} decks placed', 'saved.open': 'Open', 'saved.dup': 'Duplicate',
    'nav.login': 'Log in', 'nav.register': 'Register', 'nav.lang': '中文',

    'hero.updated': 'Updated {date} · v{v}',
    'hero.brand': 'SingleDogK',
    'hero.title': 'Union Arena Malaysia Tier List',
    'hero.sub': 'Clean, fast, up-to-date meta rankings for the Malaysian community. Pick your deck, prep for tournaments, and plan your bans.',
    'hero.decks': 'decks ranked', 'hero.tiers': 'tiers', 'hero.weekly': 'Weekly', 'hero.review': 'meta review',

    'toolbar.search': 'Search deck or series…', 'toolbar.all': 'All',
    'filter.allIp': 'All IPs', 'filter.ipLabel': 'Filter by IP',
    'tier.decks': '{n} decks',
    'tier.under-observation': 'Under Observation', 'tier.under-observation.short': 'Under Observation', 'tier.under-observation.desc': 'New / unproven',
    'tier.tier-1': 'Tier 1', 'tier.tier-1.short': 'T1', 'tier.tier-1.desc': 'Dominant',
    'tier.tier-1-5': 'Tier 1.5', 'tier.tier-1-5.short': 'T1.5', 'tier.tier-1-5.desc': 'Very strong',
    'tier.tier-2': 'Tier 2', 'tier.tier-2.short': 'T2', 'tier.tier-2.desc': 'Strong',
    'tier.tier-2-5': 'Tier 2.5', 'tier.tier-2-5.short': 'T2.5', 'tier.tier-2-5.desc': 'Solid',
    'tier.tier-3': 'Tier 3', 'tier.tier-3.short': 'T3', 'tier.tier-3.desc': 'Playable',
    'tier.tier-4': 'Tier 4', 'tier.tier-4.short': 'T4', 'tier.tier-4.desc': 'Weak',
    'tier.tier-5': 'Tier 5', 'tier.tier-5.short': 'T5', 'tier.tier-5.desc': 'Niche',
    'tier.not-released-in-asia': 'Not Released in Asia', 'tier.not-released-in-asia.short': 'Not Released in Asia', 'tier.not-released-in-asia.desc': 'Preview',
    'list.empty': 'No decks match your search.',
    'footer.copy': '© 2026 SingleDogK · Fan-made, not affiliated with Bandai',
    'footer.version': 'Version {v} · Release notes',
    'support': '♥ Support',

    'maker.title1': 'Tier List', 'maker.title2': 'Maker',
    'maker.intro': 'Drag decks between tiers to build your own ranking. Rename tiers, change colors, add or remove rows. Your list is saved in this browser automatically.',
    'maker.hint': 'Tap (or long-press) a deck to choose which tier to move it to. On a computer you can also drag and drop.',
    'maker.hintSel': 'Selected: {name} — now tap a tier or another deck to move it (tap it again to cancel).',
    'maker.add': '+ Add tier', 'maker.fromCurrent': 'Start from current tier list', 'maker.blank': 'Blank list', 'maker.download': 'Download JSON',
    'maker.confirmCurrent': 'Replace your list with a copy of the current tier list?',
    'maker.confirmBlank': 'Clear everything and start from a blank S–C list?',
    'maker.confirmDelete': 'Delete "{name}"? Its {n} decks go back to the pool.',
    'maker.newTier': 'New tier', 'maker.noTiers': 'No tiers yet. Click “Add tier”.',
    'maker.dropHere': 'Drop decks here',
    'maker.pool': 'Deck pool', 'maker.poolCount': '{left} left, {placed} placed',
    'maker.searchPool': 'Search pool…',
    'maker.poolNoMatch': 'No decks match your search.', 'maker.poolEmpty': 'Every deck is placed. Drag one here to take it out of a tier.',
    'maker.tierName': 'Tier name', 'maker.up': 'Move tier up', 'maker.down': 'Move tier down', 'maker.color': 'Change color', 'maker.delete': 'Delete tier',
    'maker.moveTo': 'Move to', 'maker.toPool': 'Back to deck pool', 'maker.cancel': 'Cancel', 'maker.current': '(current)',
    'maker.lists': 'My lists', 'maker.rename': 'Rename', 'maker.duplicate': 'Duplicate', 'maker.deleteList': 'Delete list',
    'maker.newBlank': '+ New blank list', 'maker.newOfficial': '+ New from current tier list',
    'maker.defaultName': 'List {n}', 'maker.copySuffix': '{name} (copy)', 'maker.promptName': 'Name for this list:',
    'maker.confirmDeleteList': 'Delete the list "{name}"? This cannot be undone.',
    'maker.import': 'Import JSON', 'maker.importBad': 'This file is not a valid tier list file.',
    'maker.banner': 'Add banner picture', 'maker.bannerChange': 'Change banner', 'maker.bannerRemove': 'Remove banner',
    'maker.avatar': 'Add profile picture', 'maker.avatarChange': 'Change picture', 'maker.avatarRemove': 'Remove picture',
    'maker.avatarBad': 'Please choose an image file (JPG, PNG, WebP…) under 15 MB.',
    'img.building': 'Building your image… large lists can take a few seconds.',
    'maker.preview': 'Preview', 'maker.openTab': 'Open in new tab',
    'maker.buildImage': 'Build image', 'maker.building': 'Building…',
    'maker.imgEmpty': 'Place at least one deck in a tier first.', 'maker.imgFail': 'Could not build the image. Please try again.',
    'img.credit': 'SingleDogK · Union Arena Malaysia Tier List', 'img.hint': 'Right-click the image (or long-press on a phone) and choose “Save image as…”.', 'img.download': 'Download PNG',
  },
  zh: {
    'nav.list': '梯队榜', 'nav.maker': '梯队制作', 'nav.ban': 'BP 禁选', 'nav.changelog': '更新日志',
    'nav.saved': '我的榜单', 'saved.title': '我的榜单', 'saved.note': '仅保存在此浏览器中，清除浏览器数据会丢失。', 'saved.current': '编辑中', 'saved.stats': '{tiers} 个梯队 · 已放置 {decks} 套牌', 'saved.open': '打开', 'saved.dup': '复制',
    'nav.login': '登录', 'nav.register': '注册', 'nav.lang': 'EN',

    'hero.updated': '更新于 {date} · v{v}',
    'hero.brand': 'SingleDogK',
    'hero.title': 'Union Arena 马来西亚梯队榜',
    'hero.sub': '为马来西亚社群提供简洁、快速、实时更新的环境排名。挑选你的套牌，备战比赛，规划禁选。',
    'hero.decks': '套牌已收录', 'hero.tiers': '个梯队', 'hero.weekly': '每周', 'hero.review': '环境评估',

    'toolbar.search': '搜索套牌或系列…', 'toolbar.all': '全部',
    'filter.allIp': '全部 IP', 'filter.ipLabel': '按 IP 筛选',
    'tier.decks': '{n} 套牌',
    'tier.under-observation': '观察中', 'tier.under-observation.short': '观察中', 'tier.under-observation.desc': '新套牌 / 尚待验证',
    'tier.tier-1': '第 1 梯队', 'tier.tier-1.short': 'T1', 'tier.tier-1.desc': '环境霸主',
    'tier.tier-1-5': '第 1.5 梯队', 'tier.tier-1-5.short': 'T1.5', 'tier.tier-1-5.desc': '非常强势',
    'tier.tier-2': '第 2 梯队', 'tier.tier-2.short': 'T2', 'tier.tier-2.desc': '强势',
    'tier.tier-2-5': '第 2.5 梯队', 'tier.tier-2-5.short': 'T2.5', 'tier.tier-2-5.desc': '稳定',
    'tier.tier-3': '第 3 梯队', 'tier.tier-3.short': 'T3', 'tier.tier-3.desc': '可玩',
    'tier.tier-4': '第 4 梯队', 'tier.tier-4.short': 'T4', 'tier.tier-4.desc': '偏弱',
    'tier.tier-5': '第 5 梯队', 'tier.tier-5.short': 'T5', 'tier.tier-5.desc': '冷门',
    'tier.not-released-in-asia': '亚洲未发售', 'tier.not-released-in-asia.short': '亚洲未发售', 'tier.not-released-in-asia.desc': '预览',
    'list.empty': '没有符合搜索的套牌。',
    'footer.copy': '© 2026 SingleDogK · 粉丝自制，与 Bandai 无关',
    'footer.version': '版本 {v} · 更新说明',
    'support': '♥ 支持我们',

    'maker.title1': '梯队榜', 'maker.title2': '制作器',
    'maker.intro': '拖动套牌到不同梯队，做出你自己的排名。可以重命名梯队、改颜色、增加或删除行。你的榜单会自动保存在此浏览器中。',
    'maker.hint': '点一下（或长按）套牌，选择要移到哪个梯队。在电脑上也可以用鼠标拖放。',
    'maker.hintSel': '已选择：{name} — 现在点一个梯队或另一张套牌来移动（再点一次取消）。',
    'maker.add': '+ 新增梯队', 'maker.fromCurrent': '以当前梯队榜为起点', 'maker.blank': '空白榜单', 'maker.download': '下载 JSON',
    'maker.confirmCurrent': '用当前梯队榜的副本替换你的榜单？',
    'maker.confirmBlank': '清空所有内容，改为空白的 S–C 榜单？',
    'maker.confirmDelete': '删除“{name}”？其中的 {n} 套牌会回到套牌池。',
    'maker.newTier': '新梯队', 'maker.noTiers': '还没有梯队。请点击“新增梯队”。',
    'maker.dropHere': '把套牌拖到这里',
    'maker.pool': '套牌池', 'maker.poolCount': '剩余 {left}，已放置 {placed}',
    'maker.searchPool': '搜索套牌池…',
    'maker.poolNoMatch': '没有符合搜索的套牌。', 'maker.poolEmpty': '所有套牌都已放置。把套牌拖到这里可从梯队中移出。',
    'maker.tierName': '梯队名称', 'maker.up': '上移梯队', 'maker.down': '下移梯队', 'maker.color': '更改颜色', 'maker.delete': '删除梯队',
    'maker.moveTo': '移动到', 'maker.toPool': '放回套牌池', 'maker.cancel': '取消', 'maker.current': '（当前）',
    'maker.lists': '我的榜单', 'maker.rename': '重命名', 'maker.duplicate': '复制', 'maker.deleteList': '删除榜单',
    'maker.newBlank': '+ 新建空白榜单', 'maker.newOfficial': '+ 以当前梯队榜新建',
    'maker.defaultName': '榜单 {n}', 'maker.copySuffix': '{name}（副本）', 'maker.promptName': '为这个榜单命名：',
    'maker.confirmDeleteList': '删除榜单“{name}”？此操作无法撤销。',
    'maker.import': '导入 JSON', 'maker.importBad': '这个文件不是有效的梯队榜文件。',
    'maker.banner': '添加横幅图片', 'maker.bannerChange': '更换横幅', 'maker.bannerRemove': '移除横幅',
    'maker.avatar': '添加头像', 'maker.avatarChange': '更换头像', 'maker.avatarRemove': '移除头像',
    'maker.avatarBad': '请选择小于 15 MB 的图片文件（JPG、PNG、WebP…）。',
    'img.building': '正在生成图片…列表较大时可能需要几秒钟。',
    'maker.preview': '预览', 'maker.openTab': '在新标签页打开',
    'maker.buildImage': '生成图片', 'maker.building': '生成中…',
    'maker.imgEmpty': '请先把至少一张套牌放进梯队。', 'maker.imgFail': '无法生成图片，请重试。',
    'img.credit': 'SingleDogK · Union Arena 马来西亚梯队榜', 'img.hint': '在图片上点右键（手机上长按），选择“图片另存为…”即可保存。', 'img.download': '下载 PNG',
  },
}

const LangCtx = createContext(null)
const KEY = 'singledogk-lang'

const initial = () => {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'en' || saved === 'zh') return saved
  } catch { /* storage blocked */ }
  return (navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en'
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(initial)
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
    try { localStorage.setItem(KEY, lang) } catch { /* ignore */ }
  }, [lang])
  const value = useMemo(() => {
    const t = (key, vars = {}) =>
      (dict[lang][key] ?? dict.en[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`)
    return { lang, setLang, toggle: () => setLang(l => (l === 'en' ? 'zh' : 'en')), t }
  }, [lang])
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>
}

export const useLang = () => useContext(LangCtx)
