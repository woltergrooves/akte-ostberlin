import json,urllib.request as u,os,sys
H={'User-Agent':'akte-build/1.0'}
def g(url): return u.urlopen(u.Request(url,headers=H),timeout=60).read()
for a in sys.argv[1:]:
    d=json.loads(g(f"https://api.polyhaven.com/files/{a}")); f=d['gltf']['1k']['gltf']; os.makedirs(a,exist_ok=True)
    open(f"{a}/{a}.gltf",'wb').write(g(f['url']))
    for p,x in f['include'].items(): os.makedirs(os.path.dirname(f"{a}/{p}") or '.',exist_ok=True); open(f"{a}/{p}",'wb').write(g(x['url']))
    print(a,'ok')
