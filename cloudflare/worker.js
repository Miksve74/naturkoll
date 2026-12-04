// Naturkoll v0.8.2 – Cloudflare Worker. SLU_API_KEY is a Cloudflare secret.
// Allowlisted Dyntaxa IDs from SLU Artdatabanken's CC0 Red List 2025 dataset.
const allowedBirds=new Set([100001,100003,100004,100006,100007,100008,100010,100011,100012,100014,100018,100019,100020,100027,100028,100030,100031,100032,100033,100034,100035,100037,100038,100039,100043,100044,100045,100046,100047,100048,100049,100050,100052,100054,100055,100056,100058,100059,100060,100061,100062,100063,100065,100067,100072,100075,100076,100078,100079,100081,100082,100090,100091,100093,100094,100095,100096,100097,100099,100100,100102,100103,100107,100108,100109,100110,100112,100113,100114,100115,100116,100122,100123,100124,100125,100129,100132,100133,100134,100135,100136,100137,100138,100142,100143,100144,102104,102105,102106,102107,102108,102109,102110,102111,102112,102113,102114,102115,102116,102117,102118,102119,102120,102121,102122,102123,102124,102125,102126,102610,102611,102612,102613,102615,102616,102617,102618,102619,102620,102621,102622,102623,102624,102625,102626,102925,102927,102928,102929,102930,102931,102932,102933,102934,102935,102936,102937,102939,102940,102941,102942,102943,102944,102945,102946,102947,102948,102949,102950,102951,102952,102954,102955,102956,102957,102958,102959,102960,102961,102962,102963,102964,102966,102967,102969,102971,102972,102973,102974,102975,102976,102977,102978,102979,102980,102981,102982,102983,102984,102986,102987,102988,102989,102990,102991,102992,102993,102994,102995,102996,102997,102998,102999,103000,103001,103002,103003,103004,103005,103006,103007,103008,103009,103010,103011,103012,103013,103014,103015,103016,103017,103018,103019,103020,103021,103022,103023,103024,103025,103026,103027,103028,103030,103031,103032,103033,103034,103035,103036,103037,103038,103039,103040,103041,103042,103043,103044,103045,103046,103049,103050,103051,103052,103053,103054,103055,103056,103057,103058,103059,103060,103061,103062,103063,103064,103065,103066,103067,103068,103069,103070,103071,103072,103073,103074,103076,103077,205478,205479,205481,205482,205483,205485,205486,205487,205489,205490,205492,205493,205495,205496,205497,205499,205502,205503,205538,205539,205540,205543,205548,205550,205552,205553,205555,205557,205562,205563,205576,205578,205583,205584,205587,205589,205590,205591,205592,205597,205599,205600,205603,205604,205607,205610,205611,205612,205613,205614,205615,205617,205618,205620,205625,205631,205636,205637,205638,205641,205643,205645,205647,205648,205651,205653,205654,205656,205657,205660,205662,205663,205664,205665,205667,205669,205670,205673,205676,205677,205679,205683,205685,205687,205689,205690,205696,205697,205700,205713,205714,205715,205717,205718,205719,205720,205722,205735,205736,205737,205738,205746,205750,205751,205753,205755,205759,205761,205769,205770,205771,205774,205777,205782,205784,205786,205787,205788,205789,205790,205791,205792,205793,205796,205803,205804,205805,205806,205810,205812,205817,205818,205819,205820,205822,205823,205825,205826,205834,205835,205836,205837,205838,205839,205840,205842,205844,205848,205851,205862,205866,205871,205872,205875,205876,205882,205887,205903,205908,205913,205916,205918,205924,205928,205946,205956,205960,205962,205969,225226,232125,232268,232269,232270,232271,233137,233138,233139,233140,233141,233142,233143,233177,233178,233179,233777,233778,233782,233783,233784,233785,233786,233787,233789,233790,233791,233792,233794,233797,233798,233799,233800,233801,233802,233803,233804,233805,233806,233807,233808,233809,233810,233811,233812,233813,233814,233815,233816,233817,233818,233819,233820,233821,233822,233823,233824,233825,233826,233827,233828,233829,233830,233831,233832,233849,233872,234080,234081,234082,234083,234084,264918,264919,266242,266243,266244,266245,266748,266754,266757,266761,266763,266764,266765,266769,266770,266771,266772,266773,266776,266778,266779,266784,266785,266786,266787,266788,266790,266791,266792,266793,266795,266796,266797,266798,266799,266800,266801,266802,266803,266804,266805,266806,266807,266812,266814,266817,266818,266819,266820,266822,266824,266826,266827,266828,266829,266830,266831,266832,266834,266835,266836,266837,266843,266844,266847,266848,266849,266850,266852,266853,266854,266855,266860,266861,266862,266865,266866,266868,266869,266870,266871,266872,266874,266875,266876,266880,266881,266884,266885,266887,266888,266889,266890,266891,266893,266894,266895,266896,266897,266898,266899,266900,266901,266902,266904,266905,266906,266907,266908,266913,266917,266929,266930,266945,266947,1016735,6000325,6000538,6001949,6001986,6001987,6002013,6002017,6003690,6003698,6003773,6003775,6003892,6003894,6003896,6003897,6006149,6006169,6006875,6006876,6008416,6010653,6011194,6011827,6011829,6011855,6011857,6011858,6021562,6033471,6037409,6037569,6040170,6040171,6045531,6047728,6051055,6051315,6052423,6053289,6321895,6321896,6321897,6321898,6321899,6321958,6322444,6324139,6324140,6324519,6324741,6324742,6324743,6324744,6324773,6324899,6327624,6330303,6331086,6331089,6331442,6331444,6331446,6331447,6331448,6331451,6331452,6331455,6331457,6331458,6331460,6331461,6331464,6331465,6331468,6331469,6331471,6331473,6331475,6331829,6332433,6332434,6332438,6332441,6332453,6332513,6332514]);
const regions = {
 se:null,gotland:[18.05,56.85,19.5,58.05],stockholm:[17.2,58.75,19.3,60.25],
 skane:[12.35,55.25,14.65,56.55],halland:[11.7,56.25,13.55,57.65],north:[12,63,25,69.2]
};
const origin="https://naturkoll.web.app";
const source="SLU Artdatabanken / Artportalen";
const endpoint="https://api.artdatabanken.se/species-observation-system/v1/Observations/Search?skip=0&take=300";
const inFlight=new Map();
const headers={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"GET, OPTIONS","X-Content-Type-Options":"nosniff"};
function reply(data,status=200,ttl=0){return Response.json(data,{status,headers:{...headers,"Cache-Control":ttl?"public, max-age="+ttl:"no-store"}})}
function dates(days){const today=new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Stockholm"});const start=new Date(today+"T12:00:00Z");start.setUTCDate(start.getUTCDate()-days+1);return{startDate:start.toISOString().slice(0,10),endDate:today}}
function safeString(v,max=160){return typeof v==="string"?v.slice(0,max):undefined}
function cleanRecord(r,requested,startDate,endDate,detailed,bounds){
 const id=r.taxon?.id,category=r.taxon?.attributes?.sensitivityCategory;
 const sensitivity=typeof category==="object"?category?.id:category;
 const occLevel=r.occurrence?.sensitivityCategory?.id??r.occurrence?.sensitivityCategory;
 if(r.sensitive===true||Number(sensitivity)>1||Number(occLevel)>1)return null;
 const withheld=[r.informationWithheld,r.dataGeneralizations,r.location?.georeferenceRemarks].some(v=>v!=null&&v!==false&&String(v).trim()!=="");
 const publicPosition=r.sensitive===false&&Number(sensitivity)===1&&Number(occLevel)===1&&!withheld;

 if(!Number.isInteger(id)||!allowedBirds.has(id)||(requested&&id!==requested))return null;
 const scientificName=safeString(r.taxon?.scientificName),date=safeString(r.event?.startDate,10);
 if(!scientificName||!/^\d{4}-\d{2}-\d{2}$/.test(date||"")||date<startDate||date>endDate)return null;
 const lat=r.location?.decimalLatitude,lon=r.location?.decimalLongitude;
 const mapped=Number.isFinite(lat)&&Number.isFinite(lon)&&lat>=54&&lat<=70&&lon>=10&&lon<=25;
 if(bounds&&(!mapped||lon<bounds[0]||lon>bounds[2]||lat<bounds[1]||lat>bounds[3]))return null;
 const precise=detailed&&mapped&&publicPosition;
 const uncertainty=r.location?.coordinateUncertaintyInMeters;
 const time=safeString(r.event?.plainStartTime,5);
 const count=String(r.occurrence?.individualCount??"");

 return{taxonId:id,scientificName,name:safeString(r.taxon?.vernacularName)||scientificName,date,
 latitude:precise?lat:(!detailed&&mapped&&!withheld?Math.round(lat*2)/2:null),longitude:precise?lon:(!detailed&&mapped&&!withheld?Math.round(lon):null),
 precise,uncertainty:precise&&Number.isFinite(uncertainty)&&uncertainty>0?uncertainty:null,
 locality:precise?safeString(r.location?.locality):undefined,
 time:precise&&/^\d{2}:\d{2}$/.test(time||"")?time:undefined,
 individualCount:/^\d{1,8}$/.test(count)?Number(count):null,
 county:safeString(r.location?.county?.name),license:safeString(r.license)};
}
async function search(env,days,region,taxonId,startDate,endDate,bounds,version,detailed){
 const filter={taxon:{ids:[taxonId||4000104],includeUnderlyingTaxa:true},dataProvider:{ids:[1]},occurrenceStatus:"present",
 date:{startDate,endDate,dateFilterType:"OnlyStartDate"},
 output:{fields:["taxon.id","taxon.scientificName","taxon.vernacularName","taxon.attributes.sensitivityCategory","event.startDate","location.decimalLatitude","location.decimalLongitude","location.county","sensitive","occurrence.sensitivityCategory","dataGeneralizations","informationWithheld","location.georeferenceRemarks","license",...(detailed?["location.coordinateUncertaintyInMeters","location.locality","event.plainStartTime","occurrence.individualCount"]:[])]}};
 if(bounds){const[w,s,e,n]=bounds;filter.geographics={geometries:[{type:"polygon",coordinates:[[[w,s],[e,s],[e,n],[w,n],[w,s]]]}],considerObservationAccuracy:false}}
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),18000);
 try{
 const response=await fetch(endpoint,{method:"POST",headers:{"Ocp-Apim-Subscription-Key":env.SLU_API_KEY,"Content-Type":"application/json","X-Requesting-System":"Naturkoll"},body:JSON.stringify(filter),signal:c.signal});
 if(!response.ok)return reply({connected:false,sluStatus:response.status,error:"SLU search failed"},502);
 const data=await response.json();
 if(!Array.isArray(data.records)||!Number.isInteger(data.totalCount)||data.totalCount<0)return reply({connected:false,error:"Unexpected source response"},502);
 const records=data.records.map(r=>cleanRecord(r,taxonId,startDate,endDate,detailed,region==="viewport"?bounds:null)).filter(Boolean);
 return reply({apiVersion:version,detailed,connected:true,source,updatedAt:new Date().toISOString(),startDate,endDate,days,region,taxonId,
 totalCount:data.totalCount,returnedCount:records.length,rawReturnedCount:data.records.length,records},200,300);
 }catch{return reply({connected:false,error:"SLU unavailable"},502)}finally{clearTimeout(timer)}
}
export default {async fetch(request,env,ctx){
 const url=new URL(request.url),incoming=request.headers.get("Origin");
 if(incoming&&incoming!==origin)return reply({error:"Origin not allowed"},403);
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(request.method!=="GET")return reply({error:"Method not allowed"},405);
 if(!env.SLU_API_KEY)return reply({error:"API key missing"},500);
 const enabled=String(env.SLU_DETAILED_MAP_APPROVED||"").toLowerCase()==="true";
 if(url.pathname==="/"&&!url.search)return reply({service:"Naturkoll API",apiVersion:3,allowedBirds:allowedBirds.size,detailedMap:enabled,source});
 if(!["/","/v1/observations","/v2/observations"].includes(url.pathname))return reply({error:"Not found"},404);
 const version=url.pathname==="/v2/observations"?3:2,detailed=version===3&&enabled;
 const days=Number(url.searchParams.get("days")||1),region=url.searchParams.get("region")||"se";
 const raw=url.searchParams.get("taxonId")|| (url.searchParams.get("species")==="talgoxe"?"103026":"0");
 const taxonId=Number(raw);
 if(![1,7,30].includes(days)||!(Object.hasOwn(regions,region)||(region==="viewport"&&version===3&&enabled))||!/^\d{1,10}$/.test(raw)||!Number.isInteger(taxonId)||(taxonId!==0&&!allowedBirds.has(taxonId)))return reply({error:"Invalid filter"},400);
 let bounds=regions[region]||null;
 if(region==="viewport"){
   const rawBox=url.searchParams.get("bbox")||"";
   if(!/^\d{2}(?:\.\d{1,2})?,\d{2}(?:\.\d{1,2})?,\d{2}(?:\.\d{1,2})?,\d{2}(?:\.\d{1,2})?$/.test(rawBox))return reply({error:"Invalid map bounds"},400);
   const [w,s,e,n]=rawBox.split(",").map(Number);
   if(w<10||e>25||s<54||n>70||e-w<.019||n-s<.019||e-w>6||n-s>4)return reply({error:"Zoom in before map search"},400);
   bounds=[w,s,e,n];
 }
 const {startDate,endDate}=dates(days);
 const cacheUrl=new URL("/cache-v3-"+version+"-"+(detailed?"detailed":"coarse"),url.origin);
 cacheUrl.search=new URLSearchParams({days:String(days),region,taxonId:String(taxonId),endDate,bbox:bounds?.join(",")||""}).toString();
 const key=new Request(cacheUrl.toString());
 try{const cached=await caches.default.match(key);if(cached)return cached}catch{}
 const k=key.url;if(inFlight.has(k))return (await inFlight.get(k)).clone();
 const job=search(env,days,region,taxonId,startDate,endDate,bounds,version,detailed);
 inFlight.set(k,job);
 try{const result=await job;if(result.ok)ctx.waitUntil(caches.default.put(key,result.clone()).catch(()=>{}));return result.clone()}
 finally{inFlight.delete(k)}
}};
