import re,urllib.request,html
UA={'User-Agent':'Mozilla/5.0 (compatible; GoccioBot; +https://www.goccio.co.uk)'}
def g(u):
    try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=20).read().decode('utf8','replace')
    except Exception as e: return ''
import time
for s,t in [("peacockscoffee.com","Lissone"),("happybarista.com","Durham"),("batchcoffeeroasters.co.uk","Durham"),("donsalazar.com","Marca"),("www.montagocoffee.com","Helena"),("mahacoffeeroaster.com","Dijon"),("woodgrousecoffee.com","Hanover|Hannover"),("nightschoolcoffee.com","Waterford"),("eckernfoerder-kaffeeroesterei.de","Rendsburg"),("no13.coffee","London"),("editionroasters.com","Sydney"),("hrovatsroestet.at","Goisern"),("www.25coffee.sk","Kálna"),("beanrockcoffee.com","Singapore"),("longwalkco.com","Aberdeen"),("overdosekitten.com","Kembangan"),("www.breakofdawncoffee.co.uk","London"),("9thstroasters.com","Riyadh"),("elobraje.com","Nariño"),("cultcaffe.at","Bergland"),("randomscoffee.com","Belton"),("fussyfellas.com","Tychy"),("somos-cafe.ch","Basel"),("indigocoffee.com","Hong Kong")]:
    b='https://'+s; h=g(b+'/'); L=[]
    for m in re.findall(r'href="([^"#]+)"',h):
        if re.search(r'(?i)contact|kontakt|about|ueber|impressum|privacy|policy|legal|terms|conditions|visit|mentions',m):
            u=m if m.startswith('http') else b+'/'+m.lstrip('/')
            if s.replace('www.','') in u and u not in L: L.append(u)
    f=[]
    for u in ['']+L[:7]:
        if u: time.sleep(2)
        x=re.sub(r'\s+',' ',html.unescape(re.sub(r'(?s)<(script|style).*?</\1>|<[^>]+>',' ',g(u) if u else h)))
        f+=[x[max(0,m.start()-70):m.end()+30] for m in re.finditer(t,x)][:2]
    print('ZZ',s,t,f[:4])
