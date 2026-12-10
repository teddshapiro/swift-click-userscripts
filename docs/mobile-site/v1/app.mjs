import {validateSnapshot,selectProfile,searchItems,TOOLS} from './core.mjs';
const root=document.getElementById('app');
const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const link=(title,url,cls)=>{const a=make('a',title,cls);a.setAttribute('href',url);a.rel='noreferrer';return a;};
let snapshot=null,selected=null,category=null,view='categories',query='';
function button(title,action,cls){const b=make('button',title,cls);b.type='button';b.addEventListener('click',action);return b;}
function render(){
  root.replaceChildren();
  for(const b of document.querySelectorAll('nav button')){if(b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
  if(view==='tools'){
    root.append(make('h2','ChatGPT Tools'));const grid=make('div',undefined,'grid');
    for(const [title,icon,url] of TOOLS){const a=link('',url,'tile');a.append(make('span',icon,'glyph'),make('span',title));grid.append(a);}
    root.append(grid);return;
  }
  if(!snapshot){root.append(make('h2','Welcome to My Organizer'),make('p','No synchronized snapshot yet. Your private Organizer starts empty.'),link('Set up or import snapshot','/sync'));return;}
  if(view==='quick'){
    root.append(make('h2','Quick Links'));const list=make('div',undefined,'links');
    for(const q of snapshot.quickLinks)list.append(q.kind==='heading'?make('h3',q.title):link(q.icon+' '+q.title,q.url));
    if(!snapshot.quickLinks.length)list.append(make('p','No saved Quick Links.'));
    root.append(list);return;
  }
  const profile=selectProfile(snapshot,selected);
  const label=make('label','Profile');label.htmlFor='profile';const picker=make('select');picker.id='profile';
  for(const p of snapshot.profiles){const opt=make('option',p.title);opt.value=p.id;picker.append(opt);}
  picker.value=profile.id;picker.addEventListener('change',()=>{selected=picker.value;category=null;query='';render();});root.append(label,picker);
  const current=profile.categories.find(c=>c.id===category);
  if(current){root.append(button('← All categories',()=>{category=null;query='';render();}),make('h2',current.icon+' '+current.title));}
  else root.append(make('h2','Categories'));
  const searchLabel=make('label','Search saved shortcuts');searchLabel.htmlFor='search';const input=make('input');input.id='search';input.type='search';input.value=query;
  const result=make('section');
  function renderResults(){
    result.replaceChildren();
    if(query.trim()||current){
      const items=current?current.items.filter(i=>i.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())):searchItems(profile,query);
      const list=make('div',undefined,'links');for(const i of items)list.append(link((i.type==='project'?'📁 Project: ':'💬 Chat: ')+i.title,i.url));
      if(!items.length)list.append(make('p','No matching shortcuts.'));result.append(list);return;
    }
    const grid=make('div',undefined,'grid');
    for(const c of profile.categories){const b=button('',()=>{category=c.id;query='';render();},'tile');b.append(make('span',c.icon,'glyph'),make('strong',c.title),make('span',c.items.filter(i=>i.type==='project').length+' projects | '+c.items.filter(i=>i.type==='chat').length+' chats','muted'));grid.append(b);}
    result.append(grid);
  }
  input.addEventListener('input',()=>{query=input.value;renderResults();});
  root.append(searchLabel,input,result);renderResults();
  root.append(make('p','Last snapshot: '+new Date(snapshot.generatedAt).toLocaleString(),'muted'),link('Sync or import','/sync'));
}
for(const b of document.querySelectorAll('nav button'))b.addEventListener('click',()=>{view=b.dataset.view;category=null;query='';render();});
try{
  const r=await fetch('/api/organizer/snapshot',{credentials:'same-origin',cache:'no-store',redirect:'error'});
  const data=await r.json();if(r.status!==200||data.ok!==true||(data.snapshot!==null&&!validateSnapshot(data.snapshot)))throw Error();
  snapshot=data.snapshot;render();
}catch{root.replaceChildren(make('p','Unable to load private Organizer. Check your sign-in and reload. No data was changed.'));for(const b of document.querySelectorAll('nav button'))b.disabled=true;}
