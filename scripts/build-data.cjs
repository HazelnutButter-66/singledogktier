const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');
const m=html.match(/const N=(\{.*?\});\s*const raw=(\[[\s\S]*?\n\]);/);
const N=eval('('+m[1]+')'), raw=eval(m[2]);
const colors={'--t0':'slate','--t1':'red','--t15':'orange','--t2':'yellow','--t25':'lime','--t3':'green','--t4':'teal','--t5':'gray'};
const tiers=raw.map(([name,desc,c,s])=>({
  id:name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,''),
  name,desc,color:c.slice(2),
  decks:s.split(' ').flatMap(g=>{const [series,ids]=g.split(':');return ids.split(',').map(id=>({series,id}))})
}));
fs.writeFileSync(process.argv[3],JSON.stringify({updated:'2026-12-06',version:'1.7.0',imageBase:'https://behdeck.com/webp/',seriesNames:N,tiers},null,1));
console.log(tiers.reduce((a,t)=>a+t.decks.length,0));
