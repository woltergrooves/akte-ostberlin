import json,urllib.request as u,sys
H={'User-Agent':'akte-build/1.0'}
def g(x): return u.urlopen(u.Request(x,headers=H),timeout=90).read()
for a in sys.argv[1:]:
    d=json.loads(g(f"https://api.polyhaven.com/files/{a}"))
    for k,n in (('Diffuse','c'),('nor_gl','n'),('AO','a')):
        if k in d: open(f"{a}_{n}.jpg",'wb').write(g(d[k]['1k']['jpg']['url']))
    print(a)
