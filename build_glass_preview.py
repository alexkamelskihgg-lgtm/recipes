"""Build a standalone, test-only version of the integrated RecipeBook (no server required)."""
from pathlib import Path
import json
root=Path(__file__).resolve().parent
page=(root/'index.html').read_text()
for filename,href in [('terminal.css','terminal.css?v=1.2'),('recipebook-glass.css','recipebook-glass.css?v=2.0.4')]:
    page=page.replace(f'<link rel="stylesheet" href="{href}">','<style>'+ (root/filename).read_text()+'</style>')
data={n:json.loads((root/n).read_text(encoding='utf-8-sig')) for n in ['recipes.json','recipes-terminal.json','terminal-legacy.json']}
encoded=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
# Use a separate storage namespace even when this preview is hosted under the real domain.
# On restrictive local-file viewers preserve data in memory for the current page only.
prelude="""const previewData=%s;
const previewMemory=new Map();
let previewPersistent=true;
try{localStorage.setItem('recipebook:preview:test','1');localStorage.removeItem('recipebook:preview:test')}catch(e){previewPersistent=false}
const previewStore={getItem:k=>{if(previewPersistent){try{return localStorage.getItem('recipebook:preview:'+k)}catch(e){previewPersistent=false}}return previewMemory.get(k)??null},setItem:(k,v)=>{previewMemory.set(k,String(v));if(previewPersistent){try{localStorage.setItem('recipebook:preview:'+k,v)}catch(e){previewPersistent=false}}}};
const fetch=async path=>{if(!Object.hasOwn(previewData,path))throw Error('Файл не входит в прототип');return {json:async()=>structuredClone(previewData[path])}};
if(!previewPersistent){const n=document.createElement('p');n.textContent='Тестовый просмотрщик: данные сохраняются только до закрытия страницы.';n.style.cssText='margin:8px 12px;color:#736486;font-size:12px';document.body.prepend(n)}
"""%encoded
page=page.replace('<script>','<script>\n'+prelude,1).replace("localStorage.getItem(MODE_KEY)","previewStore.getItem(MODE_KEY)").replace("localStorage.getItem(TERMINAL?","previewStore.getItem(TERMINAL?").replace("localStorage.setItem(TERMINAL?","previewStore.setItem(TERMINAL?").replace("localStorage.setItem(MODE_KEY,","previewStore.setItem(MODE_KEY,")
# No profile change after reload on a viewer that blocks all storage.
page=page.replace("if(t.closest('#profile-mode')){","if(t.closest('#profile-mode')){\n    if(!previewPersistent){alert('Для смены режима откройте тестовую страницу в браузере с поддержкой локального хранения.');return;}")
target=root/'glass-preview'/'full.html'
target.parent.mkdir(exist_ok=True)
target.write_text(page,encoding='utf-8')
print(target, target.stat().st_size)
