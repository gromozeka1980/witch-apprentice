// Prints every line that can appear before the letter is read.
const fs=require('fs'),vm=require('vm'),dir=require('path').join(__dirname, '..', 'game') + '/',c={console};c.window=c;vm.createContext(c);
vm.runInContext(['story.js','town.js','engine.js'].map(f=>fs.readFileSync(dir+f,'utf8')).join('\n')+';window.Game=Game',c);
const {STORY,Game}=c,seen=new Set(),out=new Set(),key=g=>JSON.stringify([g.s.room,Object.keys(g.s.flags).sort(),[...g.s.items].sort(),g.s.spells]);
const clone=g=>new Game(STORY,JSON.parse(JSON.stringify(g.s)));
const g0=new Game(STORY);STORY.intro.forEach(a=>g0.apply(a));const q=[g0];
const say=(w,t)=>out.add(w+': '+t);
const run=(g,acts,w)=>{const a=[...acts];while(a.length){const s=a.shift();if(s[0]==='if')a.unshift(...((g.is(s[1])?s[2]:s[3])||[]));else if(s[0]==='choose'){say(w,'CHOICE '+s[1]);for(const o of s[2])run(clone(g),[...o[1],...a],w);return}else{if(s[0]==='think')say(w,s[1]);if(s[0]==='say')say(w,'['+s[1]+'] '+s[2]);if(s[0]==='read')say(w,'READ '+s[1]);g.apply(s)}}
 if(!g.is('letter')){const k=key(g);if(!seen.has(k)&&seen.size<60000){seen.add(k);q.push(g)}}};
while(q.length){const g=q.shift();for(const s of g.spots()){if(s.id==='letter')continue;const w=g.s.room+'/'+s.id;
 for(const u of [null,...g.s.items.map(i=>({item:i})),...Object.keys(g.s.spells).map(i=>({spell:i}))]){const h=clone(g);run(h,h.use(s.id,u),w)}}
 for(const i of g.s.items){const r=clone(g),d=r.useOnSelf(i);if(d)run(r,d,'self')}
 if(g.s.items.includes('cup')&&g.s.items.includes('tin')){const h=clone(g);run(h,h.combine('cup','tin'),'combine')}}
console.log(seen.size,'situations');console.log([...out].sort().join('\n'));
