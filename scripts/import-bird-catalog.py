"""Import the CC0 Swedish Red List 2025 species-level bird records only.
Do not import contributor names, assessment prose, or non-bird rows.
Source: SLU Artdatabanken (2026), DOI 10.5878/ffrv-6x57.
"""
import csv, io, json, os, re, sys, unicodedata, urllib.request
from pathlib import Path
URL="https://api.researchdata.se/dataset/2026-64/1/file/data/Rodlistearbete_2025.csv"
DOI="https://doi.org/10.5878/ffrv-6x57"
OUT=Path("bird-catalog.json")
def norm(x):
    return "".join(c for c in unicodedata.normalize("NFKD",str(x).lower().strip()) if not unicodedata.combining(c) and c.isalnum())
def read_csv(raw):
    for enc in ("utf-8-sig","cp1252"):
        try: return raw.decode(enc)
        except UnicodeDecodeError: pass
    raise ValueError("Unexpected source encoding")
def run():
    req=urllib.request.Request(URL,headers={"User-Agent":"Naturkoll/0.7 (https://github.com/Miksve74/naturkoll)"})
    with urllib.request.urlopen(req,timeout=60) as response:
        raw=response.read(60_000_001)
    if len(raw)>60_000_000: raise ValueError("Source exceeds bounded download size")
    t=read_csv(raw)
    dialect=csv.Sniffer().sniff(t[:12000],delimiters=";,\t")
    reader=csv.DictReader(io.StringIO(t),dialect=dialect)
    fields=reader.fieldnames or []
    cols={norm(f):f for f in fields}
    print("Source fields:",fields)
    rows=list(reader)
    def field(options, pred=None):
        for name in options:
            if norm(name) in cols: return cols[norm(name)]
        if pred:
            return next((f for f in fields if pred(norm(f))),None)
        return None
    scientific=field(["Vetenskapligt namn","Scientific name","VetenskapligtNamn","ScientificName","Taxon scientific name"],lambda n:"vetenskaplig" in n or n=="scientificname")
    swedish=field(["Svenskt namn","Swedish name","Vernacular name","SvensktNamn"],lambda n:"svensktnamn" in n or "vernacularname" in n)
    rank=field(["Taxonkategori","Taxonrank","Taxon rank","Taxonnivå","Taxon category","Taxonomisk nivå"],lambda n:("taxon" in n and ("kategori" in n or "rank" in n or "niva" in n)))
    cat=field(["Rödlistekategori","Kategori","Red List category","Kategori 2025","Rödlistekategori 2025"],lambda n:("kategori" in n and ("rodlist" in n or "2025" in n)) or "redlistcategory" in n)
    family=field(["Familj","Family","Family name"])
    order=field(["Ordning","Order","Order name"])
    occurrence=field(["Svensk förekomst","Swedish occurrence","Förekomst i Sverige","Förekomst"],lambda n:"forekomst" in n and ("svensk" in n or "sverige" in n))
    group_candidates=[f for f in fields if any(norm(row.get(f,"")) in ("aves","faglar","birds","faglaraves") for row in rows[:])]
    if not scientific or not swedish or not cat or not group_candidates: raise ValueError("Cannot identify required taxonomic and assessment fields")
    if len(group_candidates)>1: print("Bird group columns:",group_candidates)
    accepted={"EX","EW","RE","CR","EN","VU","NT","DD","LC","NE","NA"}
    words={"utdod":"EX","nationelltutdod":"RE","akuthotad":"CR","starkthotad":"EN","sarbar":"VU","narahotad":"NT","kunskapsbrist":"DD","livskraftig":"LC","ejbedomd":"NE","ejtillamplig":"NA"}
    data={}
    for row in rows:
        if not any(norm(row.get(f,"")) in ("aves","faglar","birds","faglaraves") for f in group_candidates): continue
        name=(row.get(scientific) or "").strip()
        sv=(row.get(swedish) or "").strip()
        if not re.fullmatch(r"[A-Z][a-z]+ [a-z][a-z-]+",name) or not sv: continue
        if rank and norm(row.get(rank,"")) not in ("art","species"): continue
        rawcat=(row.get(cat) or "").strip()
        code=rawcat.upper() if rawcat.upper() in accepted else words.get(norm(rawcat))
        if not code:
            m=re.search(r"\b(EX|EW|RE|CR|EN|VU|NT|DD|LC|NE|NA)\b",rawcat)
            code=m.group(1) if m else None
        # A missing category is not converted into LC or NE.
        if not code: continue
        record={"name":sv[:1].upper()+sv[1:],"status":code}
        raw_id=(row.get(cols.get("taxonid","")) or "").strip()
        if raw_id.isdigit() and int(raw_id)>0: record["taxonId"]=int(raw_id)
        for key,col in (("family",family),("order",order),("occurrence",occurrence)):
            if col and row.get(col): record[key]=row[col].strip()
        if name in data and data[name]["status"]!=code:
            raise ValueError("Conflicting species assessments: "+name)
        data[name]=record
    if not 200<=len(data)<=900: raise ValueError("Unexpected number of bird species: "+str(len(data)))
    if not any(x["status"] in ("CR","EN","VU") for x in data.values()) or not any(x["status"]=="LC" for x in data.values()):
        raise ValueError("Expected assessed categories missing")
    if data.get("Parus major",{}).get("taxonId")!=103026 or sum("taxonId" in v for v in data.values())<.95*len(data):
        raise ValueError("Missing or unexpected Dyntaxa IDs")
    # Keep only species-level fields; never overwrite existing file on validation failure.
    output={"schema":1,"source":"SLU Artdatabanken – Rödlistearbete 2025, publicerat 24 mars 2026","doi":DOI,"license":"CC0 1.0","species":data}
    temp=OUT.with_suffix(".tmp")
    temp.write_text(json.dumps(output,ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
    os.replace(temp,OUT)
    print("Imported",len(data),"species; status counts:",{k:sum(r["status"]==k for r in data.values()) for k in sorted(accepted)})
if __name__=="__main__": run()
