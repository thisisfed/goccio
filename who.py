import sys,re,html; sys.path.insert(0,"scripts"); import scan
from concurrent.futures import ThreadPoolExecutor
H="""ammonitecoffee.com andarcafetero.com aseelsplty.com balispecialtycoffee.com cafemachin.com cardenal.coffee channelroasterscoffee.com coffeeselection.com coffeetherapyroasters.com colorwaycoffeeroasters.com goldfeathercoffee.com gpr.coffee groundedroasterie.com jeludes.com kavahausroasters.com kuriyacoffee.com modbeans.co mokannti.com newcreationcoffee.com nimbusroasters.com nuancecoffeeroasters.com promisecoffees.com pureficoffee.com rainforestroasters.com reddrumroasters.com redsandroastery.com rensspresso.com rosthaus.com silverfoxcoffeeroasters.com snowdriftcoffee.com soulbeanroasters.com tucksters.com vertigocoffee.com alcoffeeroasters.co.uk laminillacafe.com monstercoffee.com.au thecoffeeexchange.com torrefactiondunoise.fr""".split()
ST="Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming|Canada|Ontario|Alberta|British Columbia|Quebec|Australia|New Zealand"
RX=re.compile(r"[^.|\n]{0,60}(?:\b(?:"+ST+r")\b|,\s*[A-Z]{2}\.?\s+\d{5}\b|\b[A-Z]\d[A-Z] ?\d[A-Z]\d\b|\+\d{2,3}[ \d]{6,}|\b(?:Madrid|Barcelona|España|Deutschland|GmbH|Impressum|Sverige|Norge|Belgique|Suisse|France|Dubai|Riyadh|Saudi|Tokyo|Japan|UAE)\b)[^.|\n]{0,60}")
def one(h):
    out=[]; T=""
    for p in ("","/meta.json","/contact","/pages/contact","/pages/contact-us","/contact-us","/about","/pages/about","/pages/about-us","/about-us","/pages/our-story","/policies/terms-of-service","/policies/contact-information","/impressum","/aviso-legal","/visit","/shipping","/faq"):
        try: t=scan.get_text("https://"+h+p,tries=1,limit=500000) or ""
        except Exception as e: continue
        if not p:
            m=re.search(r"<title[^>]*>(.*?)</title>",t,re.S|re.I); T=html.unescape(m.group(1).strip())[:90] if m else ""; out+=re.findall(r'"address(?:Country|Region|Locality)":\s*"[^"]{2,40}"',t)[:3]+re.findall(r'og:site_name"[^>]*content="[^"]{2,50}',t)[:1]
        x=re.sub(r"(?s)<(script|style).*?</\1>"," ",t); x=html.unescape(re.sub(r"<[^>]+>","|",x)); x=re.sub(r"[ \t\xa0]+"," ",x)
        if p=="/meta.json": out.append(t[:200])
        out+=[p+": "+m.group(0).strip()[:130] for m in RX.finditer(x)][:3]
    return h,T,out
for h,T,o in ThreadPoolExecutor(12).map(one,H):
    print("WHO",h,"|",T,"|"," ## ".join(dict.fromkeys(o))[:900].replace("\n"," "),flush=True)
