import re, json, glob, hashlib, sys
def norm(t): return " ".join(t.split())
def scan(text, a=0, b=None, out=None):
    """qualified-rule spans (start,end) in text[a:b], recursing into @media/@supports"""
    if b is None: b=len(text)
    out=[] if out is None else out
    i=a
    while i<b:
        c=text[i]
        if text.startswith('/*',i): j=text.find('*/',i+2); i=(j+2) if j>=0 else b; continue
        if c.isspace(): i+=1; continue
        # find start of a statement
        st=i
        # scan to '{' or ';' at depth 0 (respect strings, comments, parens)
        depth=0; j=i
        while j<b:
            ch=text[j]
            if text.startswith('/*',j): k=text.find('*/',j+2); j=(k+2) if k>=0 else b; continue
            if ch in '"\'':
                q=ch; j+=1
                while j<b and text[j]!=q:
                    if text[j]=='\\': j+=1
                    j+=1
                j+=1; continue
            if ch=='(' : depth+=1
            elif ch==')': depth-=1
            elif ch==';' and depth==0: break
            elif ch=='{' and depth==0: break
            j+=1
        if j>=b: break
        if text[j]==';': i=j+1; continue
        # find matching '}'
        k=j+1; d=1
        while k<b and d:
            ch=text[k]
            if text.startswith('/*',k): m=text.find('*/',k+2); k=(m+2) if m>=0 else b; continue
            if ch in '"\'':
                q=ch; k+=1
                while k<b and text[k]!=q:
                    if text[k]=='\\': k+=1
                    k+=1
                k+=1; continue
            if ch=='{': d+=1
            elif ch=='}': d-=1
            k+=1
        prelude=text[st:j].strip()
        if prelude.startswith('@'):
            kw=prelude[1:].split()[0].lower() if len(prelude)>1 else ''
            if kw in ('media','supports','layer','container'): scan(text, j+1, k-1, out)
        else:
            out.append((st,k))
        i=k
    return out
if __name__=='__main__':
    used=set()
    for f in glob.glob('/tmp/cov/*.json'): used|=set(json.load(open(f)))
    mode=sys.argv[1] if len(sys.argv)>1 else 'report'
    tot=0; un=0; ub=0
    for f in sorted(glob.glob('css/*.css')):
        t=open(f).read(); spans=scan(t)
        dead=[(s,e) for s,e in spans if hashlib.md5(norm(t[s:e]).encode()).hexdigest() not in used]
        tot+=len(spans); un+=len(dead); b=sum(e-s for s,e in dead); ub+=b
        print(f"{f}: {len(spans)} rules, {len(dead)} never used, {b//1024} KB of {len(t)//1024} KB")
        if mode=='apply' and dead:
            out=[];last=0
            for s,e in dead: out.append(t[last:s]); last=e
            out.append(t[last:]); nt=''.join(out)
            nt=re.sub(r'@media[^{]*\{\s*\}','',nt); nt=re.sub(r'\n{3,}','\n\n',nt)
            open(f,'w').write(nt)
    print(f"TOTAL {tot} rules, {un} never used, {ub//1024} KB")
