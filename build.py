import json, os
emb = lambda o: json.dumps(o, separators=(',', ':'), ensure_ascii=False).replace('</', '<\\/')
s = open('nc_src.html', encoding='utf-8').read()
for k, f in [('{{NC_DATA}}', 'nc250_static.json'), ('{{REV_DATA}}', 'revision.json'), ('{{SEED_DATA}}', 'seed.json')]:
    assert s.count(k) == 1, k
    s = s.replace(k, emb(json.load(open(f, encoding='utf-8'))))
os.makedirs('dist', exist_ok=True)
open('dist/index.html', 'w', encoding='utf-8').write(s)
print('built dist/index.html', len(s))
