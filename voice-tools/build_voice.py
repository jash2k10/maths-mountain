# Convert recorded clips to small AAC files in the game's voice/ folder and write voice/index.json
import json, os, subprocess, sys
jobs = json.load(open('jobs.json')); out = sys.argv[1]; os.makedirs(out, exist_ok=True)
keys = []
for j in jobs:
    w = f"clips/{j['file']}.wav"; m = f"{out}/{j['file']}.m4a"
    if not os.path.exists(w): continue
    if not os.path.exists(m):
        subprocess.run(['afconvert', w, m, '-f', 'm4af', '-d', 'aac@24000', '-b', '32000', '-c', '1', '-q', '127'], check=True)
    keys.append(j['key'])
json.dump({'v': 1, 'keys': keys}, open(f'{out}/index.json', 'w'), ensure_ascii=False, separators=(',', ':'))
tot = sum(os.path.getsize(f'{out}/{f}') for f in os.listdir(out))
print(f'{len(keys)} clips, {tot/1e6:.1f} MB')
