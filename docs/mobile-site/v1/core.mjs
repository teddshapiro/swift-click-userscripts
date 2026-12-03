// Portable snapshot protocol v1. No host, storage or DOM dependencies.
export const FORMAT = 'swiftclick-mobile-site-snapshot';
export const MAX_BYTES = 16 * 1024 * 1024;
export const TOOLS = Object.freeze([
  ['New chat','✏️','https://chatgpt.com/'],
  ['Scheduled','📅','https://chatgpt.com/scheduled'],
  ['Dots','🎯','https://chatgpt.com/dots'],
  ['Space','📚','https://chatgpt.com/space?tab=suggested'],
  ['Plugins','🛠️','https://chatgpt.com/plugins'],
  ['Maps','🧭','https://chatgpt.com/maps'],
  ['Images','📸','https://chatgpt.com/images/'],
  ['GPTs','🤖','https://chatgpt.com/gpts'],
  ['Sites','🌍','https://chatgpt.com/sites'],
  ['Health','🩺','https://chatgpt.com/health'],
  ['Finances','💵','https://chatgpt.com/finances'],
  ['Personalization','✧','https://chatgpt.com/settings/personalization'],
  ['Profile','👤','https://chatgpt.com/profile'],
  ['Settings','⚙️','https://chatgpt.com/settings'],
  ['Help Center','🔖','https://help.openai.com/en/']
].map(Object.freeze));
const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const exact = (x, keys) => obj(x) && Object.keys(x).length === keys.length && keys.every(k=>Object.hasOwn(x,k));
const str = (x,n) => typeof x === 'string' && x.length <= n && x.trim().length > 0;
const array = (x,n) => Array.isArray(x) && x.length <= n;
const id = x => str(x,100) && /^[a-zA-Z0-9-]+$/.test(x);
function url(raw, chat=false) {
  if (!str(raw,chat?8192:2048) || raw !== raw.trim() || /[\u0000-\u0020\u007f\\]/.test(raw)) return null;
  try {
    const u=new URL(raw);
    if (u.username || u.password || !u.hostname) return null;
    if (!chat) return ['http:','https:'].includes(u.protocol)?u:null;
    if (u.protocol !== 'https:' || u.port || u.search || u.hash ||
      !['chatgpt.com','www.chatgpt.com','chat.openai.com'].includes(u.hostname)) return null;
    return u;
  } catch { return null; }
}
function itemValid(x) {
  if (!exact(x,['key','type','title','url']) || !str(x.title,140)) return false;
  const u=url(x.url,true); if(!u)return false;
  const chat=u.pathname.match(/(?:^|\/)c\/([a-zA-Z0-9-]+)(?:\/|$)/);
  const project=u.pathname.match(/^\/g\/(g-p-[a-zA-Z0-9-]+)\/project$/);
  return x.type==='chat' ? !!chat && x.key==='chat:'+chat[1] :
    x.type==='project' && !chat && !!project && x.key==='project:'+project[1];
}
export function validateSnapshot(x) {
  if (!exact(x,['format','schemaVersion','generatedAt','activeProfileId','defaultProfileId','profiles','quickLinks']) ||
      x.format!==FORMAT || x.schemaVersion!==1 ||
      !str(x.generatedAt,30) || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(x.generatedAt) ||
      !Number.isFinite(Date.parse(x.generatedAt)) || new Date(x.generatedAt).toISOString()!==x.generatedAt ||
      !array(x.profiles,100) || !x.profiles.length || !array(x.quickLinks,100)) return false;
  const profiles=new Set();
  for (const p of x.profiles) {
    if (!exact(p,['id','title','categories']) || !id(p.id) || profiles.has(p.id) ||
      !str(p.title,60) || !array(p.categories,40) || !p.categories.length) return false;
    profiles.add(p.id);
    const categories=new Set(),items=new Set();
    for (const c of p.categories) {
      if (!exact(c,['id','title','icon','items']) || !id(c.id) || categories.has(c.id) ||
        !str(c.title,50) || !str(c.icon,64) || !array(c.items,1000)) return false;
      categories.add(c.id);
      for (const item of c.items) {
        if (!itemValid(item) || items.has(item.key)) return false;
        items.add(item.key);
      }
    }
    if (!categories.has('uncategorized') || items.size>1000) return false;
  }
  if (!profiles.has(x.activeProfileId) || !profiles.has(x.defaultProfileId)) return false;
  return x.quickLinks.every(q=>q?.kind==='heading' ?
    exact(q,['kind','title']) && str(q.title,80) :
    exact(q,['kind','title','icon','url']) && q.kind==='link' && str(q.title,100) && str(q.icon,64) && !!url(q.url));
}
export function selectProfile(snapshot, selected) {
  return snapshot?.profiles.find(p=>p.id===selected) ||
    snapshot?.profiles.find(p=>p.id===snapshot.activeProfileId) ||
    snapshot?.profiles.find(p=>p.id===snapshot.defaultProfileId) || null;
}
export function searchItems(profile, query) {
  const q=query.trim().toLocaleLowerCase();
  return profile ? profile.categories.flatMap(c=>c.items.filter(i=>i.title.toLocaleLowerCase().includes(q))) : [];
}
