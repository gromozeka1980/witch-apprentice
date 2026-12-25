# Paints pictures with OpenAI. Descriptions are in jobs.py; run it from this folder: python run.py ../../openai_key.txt NAME
# A finished NAME.png stays here and is not painted again; cost.txt counts the dollars and CAP is the limit.
import sys, json, base64, uuid, pathlib, time, threading, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
from jobs import J
S = pathlib.Path('.'); key = pathlib.Path(sys.argv[1]).read_text(encoding='utf-8-sig').strip(); CAP = 10.0
cost_f = S/'cost.txt'; lock = threading.Lock(); spent = [float(cost_f.read_text()) if cost_f.exists() else 0.0]
def edit(name):
    if (S/f'{name}.png').exists(): return name, 'have'
    if spent[0] > CAP: return name, 'CAP'
    files, size, bg, prompt = J[name]; b = uuid.uuid4().hex; body = b''
    for k, v in dict(model='gpt-image-2.6-sunburst', prompt=prompt, size=size, quality='high', output_format='png', background=bg).items(): body += f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    for i, f in enumerate(files): body += f'--{b}\r\nContent-Disposition: form-data; name="image[]"; filename="{i}.png"\r\nContent-Type: image/png\r\n\r\n'.encode() + (S/f).read_bytes() + b'\r\n'
    body += f'--{b}--\r\n'.encode(); err = None
    for n in range(5):
        t = time.time()
        try:
            r = json.load(urllib.request.urlopen(urllib.request.Request('https://api.openai.com/v1/images/edits', body, {'Authorization': 'Bearer ' + key, 'Content-Type': 'multipart/form-data; boundary=' + b}), timeout=240))
            (S/f'{name}.png').write_bytes(base64.b64decode(r['data'][0]['b64_json'])); u = r['usage']
            with lock: spent[0] += (u['input_tokens']*8 + u['output_tokens']*30)/1e6; cost_f.write_text(str(spent[0]))
            return name, round(time.time()-t), f'${spent[0]:.2f}'
        except urllib.error.HTTPError as e:
            err = (e.code, json.loads(e.read() or b'{}').get('error', {}).get('message', '')[:300])
            if e.code == 429 or e.code >= 500: time.sleep(12*(n+1)); continue
            break
        except Exception as e: err = (type(e).__name__, str(e)[:200])
    return name, 'FAILED', err
names = [n for a in sys.argv[2:] for n in (J if a == 'all' else [k for k in J if k == a or (a.endswith('*') and k.startswith(a[:-1]))])]
with ThreadPoolExecutor(8) as ex:
    for r in ex.map(edit, names): print(*r, flush=True)
