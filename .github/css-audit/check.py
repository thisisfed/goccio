# old run vs new run: for every element, pseudo-element and property seen in both, the winning value must be the same
import sys, json
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from load import load, rank_orig
Co, Lo = load(sys.argv[1]); Cn, Ln = load(sys.argv[2])
def val(C,lst):
    w=max(lst,key=lambda x: rank_orig(C,x))
    import re
    return (re.sub(r'\s*!\s*important\s*$','',C[w]["v"]).strip(), C[w]["r"][:60]) if w in C else (w,)
common=set(Lo)&set(Ln); bad=[]
for k in common:
    a=val(Co,Lo[k].split("\t")); b=val(Cn,Ln[k].split("\t"))
    if a[0]!=b[0]: bad.append((k,a,b))
print("old keys",len(Lo),"new keys",len(Ln),"common",len(common),"different winning values",len(bad))
from collections import Counter
print(Counter(k.split("|")[-1] for k,a,b in bad).most_common(15))
json.dump(bad[:2000],open('bad.json','w'))
import random; random.seed(1)
for k,a,b in random.sample(bad,min(60,len(bad))): print(k,"|",a,"|",b)
print("by element (first 20 elements with most changes):")
print(Counter(k.split("|")[0] for k,a,b in bad).most_common(20))
