import io, json, hashlib, zipfile, urllib.request
from PIL import Image
import numpy as np
url='https://ambientcg.com/get?file=Metal053A_1K-JPG.zip'
req=urllib.request.Request(url,headers={'User-Agent':'MaterialLaboratory/1.0'})
with urllib.request.urlopen(req,timeout=90) as response: raw=response.read()
z=zipfile.ZipFile(io.BytesIO(raw))
name=next(n for n in z.namelist() if n.lower().endswith('_color.jpg'))
data=z.read(name)
target=np.asarray(Image.open(io.BytesIO(data)).convert('RGB').resize((256,256)),dtype=float)
# Fit first-order appearance statistics, not pixel registration or physical properties.
# Baseline sampled from exact JS material implementation.
import subprocess
baseline=np.array(json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {createIron} from './jit/material-lab/iron.mjs'; console.log(JSON.stringify(Array.from(createIron().maps().out.Albedo)))"]))).reshape(256,256,4)[:,:,:3].astype(float)
train=np.s_[0:128,:,:]; test=np.s_[128:256,:,:]
def stats(a): return np.stack([a.mean(axis=(0,1)),a.std(axis=(0,1))])
def score(a,b): return float(np.mean((stats(a)-stats(b))**2))
scale=target[train].std(axis=(0,1))/np.maximum(baseline[train].std(axis=(0,1)),1e-6)
offset=target[train].mean(axis=(0,1))-scale*baseline[train].mean(axis=(0,1))
fit=np.clip(baseline*scale+offset,0,255)
result={'reference':url,'archive_sha256':hashlib.sha256(raw).hexdigest(),'color_sha256':hashlib.sha256(data).hexdigest(),'map':name,'scale':scale.tolist(),'offset':offset.tolist(),'baseline_holdout':score(baseline[test],target[test]),'fitted_holdout':score(fit[test],target[test]),'metric':'MSE of RGB mean and standard deviation in 8-bit sRGB; spatial holdout lower half','limits':'Procedural reference, not measured iron; no roughness or normal fit; affine color only'}
print(json.dumps(result,indent=2))
assert result['fitted_holdout'] < result['baseline_holdout']
open('fit-result.json','w').write(json.dumps(result,indent=2))
