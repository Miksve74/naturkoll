// Naturkoll: bounded one-off image metadata index; no image files downloaded.
import fs from 'node:fs/promises';
const html=await fs.readFile('index.html','utf8');
const names=JSON.parse(html.match(/const names = (\{[^\n]*\});/)[1]);
const aliases=JSON.parse(html.match(/const aliases=(\{[^\n]*\});/)[1]);
const keys=Object.keys(names);
let old={photos:{}};try{old=JSON.parse(await fs.readFile('photo-index.json','utf8'))}catch{}
const refresh=process.argv.includes('--refresh');
const photos=Object.fromEntries(Object.entries(old.photos||{}).filter(([k,v])=>keys.includes(k)&&Array.isArray(v)&&v.length));
const pending=keys.filter(k=>refresh||!photos[k]?.length);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const headers={'User-Agent':'Naturkoll/0.6 (https://github.com/Miksve74/naturkoll; public bird guide image metadata index)','Accept':'application/json'};
const strip=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const safe=(s,hosts)=>{try{const u=new URL(s);return u.protocol==='https:'&&hosts.includes(u.hostname)}catch{return false}};
let requests=0,errors=0;const deadline=Date.now()+150000;
async function api(url){if(requests>=100||Date.now()>=deadline)throw Error('Request/time cap reached');requests++;const r=await fetch(url,{headers,signal:AbortSignal.timeout(18000)});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
function chunks(a,n){return Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,i*n+n))}
for(const batch of chunks(pending,25)){
 if(Date.now()>=deadline)break;
 try{
  const variants=[...new Set(batch.flatMap(k=>[k,...(aliases[k]||[])]))];
  const query='SELECT DISTINCT ?name ?image WHERE { VALUES ?name { '+variants.map(v=>JSON.stringify(v)).join(' ')+' } ?taxon wdt:P225 ?name; wdt:P105 wd:Q7432; wdt:P18 ?image. }';
  const d=await api('https://query.wikidata.org/sparql?'+new URLSearchParams({query,format:'json'}));
  const candidates=new Map();
  for(const row of d.results?.bindings||[]){const name=row.name?.value,img=row.image?.value;if(!name||!img)continue;let filename;try{filename=decodeURIComponent(new URL(img).pathname.split('/').pop()).replaceAll('_',' ')}catch{continue}if(!/\.(jpe?g|png|webp)$/i.test(filename))continue;for(const k of batch.filter(k=>k===name||(aliases[k]||[]).includes(name))){const a=candidates.get(k)||[];if(!a.includes(filename)&&a.length<3)a.push(filename);candidates.set(k,a)}}
  const files=[...new Set([...candidates.values()].flat())],meta=new Map();
  for(const group of chunks(files,20)){
    if(Date.now()>=deadline)break;
    try{
      const data=await api('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',formatversion:'2',prop:'imageinfo',iiprop:'url|extmetadata|mime',iiurlwidth:'640',titles:group.map(x=>'File:'+x).join('|')}));
      for(const page of data.query?.pages||[]){const i=page.imageinfo?.[0],m=i?.extmetadata||{},lic=strip(m.LicenseShortName?.value),author=strip(m.Artist?.value||m.Credit?.value);if(!i||!/^image\/(jpeg|png|webp)$/.test(i.mime||'')||!(/^(CC BY(?:-SA)? [0-9.]+|CC0(?: 1\.0)?|Public domain)$/i.test(lic))||!author||!safe(i.thumburl||i.url,['upload.wikimedia.org'])||!safe(i.descriptionurl,['commons.wikimedia.org']))continue;const key=page.title.replace(/^File:/,'').replaceAll('_',' ');meta.set(key,{url:i.thumburl||i.url,author,license:lic,source:i.descriptionurl,licenseUrl:safe(m.LicenseUrl?.value,['creativecommons.org','www.creativecommons.org'])?m.LicenseUrl.value:null,provider:'Wikimedia Commons'})}
    }catch(e){errors++;console.warn('Commons batch:',e.message)}
    await wait(600)
  }
  for(const k of batch){const a=(candidates.get(k)||[]).map(x=>meta.get(x)).filter(Boolean);if(a.length)photos[k]=a}
 }catch(e){errors++;console.warn('Wikidata batch:',e.message)}
 await wait(1000)
}
// A bounded second source for missing taxa; exact scientific names and open photo licenses only.
for(const k of keys.filter(k=>!photos[k]?.length).slice(0,20)){
 if(Date.now()>=deadline||requests>=95)break;
 try{const variants=[k,...(aliases[k]||[])],data=await api('https://api.inaturalist.org/v1/taxa?'+new URLSearchParams({q:k,rank:'species',per_page:'10',is_active:'true'}));const tax=data.results?.find(x=>x.rank==='species'&&x.iconic_taxon_name==='Aves'&&variants.includes(x.name));const p=tax?.default_photo,lic=String(p?.license_code||'').toLowerCase();if(p?.id&&p.attribution&&['cc0','cc-by','cc-by-sa'].includes(lic)){let url=p.medium_url||p.url;if(url&&/\/square\.(jpg|jpeg|png|webp)(\?.*)?$/i.test(url))url=url.replace(/\/square\./,'/medium.');if(safe(url,['inaturalist-open-data.s3.amazonaws.com','static.inaturalist.org','inaturalist-open-data.s3.us-east-1.amazonaws.com']))photos[k]=[{url,author:p.attribution,license:lic.toUpperCase(),source:'https://www.inaturalist.org/photos/'+p.id,provider:'iNaturalist'}]}}catch(e){errors++;console.warn('iNaturalist:',e.message)}await wait(850)
}
const missing=keys.filter(k=>!photos[k]?.length);
// Never overwrite a working index with an empty result from an unavailable service.
if(!Object.keys(photos).length&&errors)throw Error('No image metadata could be retrieved; check upstream services');
const out={schema:1,generatedAt:new Date().toISOString(),catalogSize:keys.length,verified:Object.keys(photos).length,missing,requests,errors,photos};
await fs.writeFile('photo-index.json',JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify({catalogSize:keys.length,verified:out.verified,missing:missing.length,requests,errors}));
if(process.env.GITHUB_STEP_SUMMARY)await fs.appendFile(process.env.GITHUB_STEP_SUMMARY,'## Naturkoll image index\n\n'+out.verified+' / '+keys.length+' species have license-checked photo metadata.\n\nMissing: '+missing.map(k=>names[k]).join(', ')+'\n\nRequests: '+requests+'; errors: '+errors+'\n');
