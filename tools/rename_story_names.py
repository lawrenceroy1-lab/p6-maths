"""Display-only substitutions requested by teacher. Preserve numerical scoring and old IDs."""
from pathlib import Path
import json,re
root=Path(__file__).resolve().parent.parent
en={'Siti':'Sophie','Ravi':'Tom','Kumar':'James','Su Ling':'Lily'}
thai={'Siti':'โซฟี','Ravi':'ทอม','Kumar':'เจมส์','Su Ling':'ลิลี่'}
old_th={'ซิตี':'โซฟี','ซิติ':'โซฟี','ราวี':'ทอม','ราวิ':'ทอม','คูมาร์':'เจมส์','กุมาร์':'เจมส์','ซูหลิง':'ลิลี่','ซู ลิง':'ลิลี่'}
pat=re.compile(r'\b(?:Su Ling|Siti|Ravi|Kumar)\b')
def sub(s,th=False):
 s=pat.sub(lambda m:(thai if th else en)[m.group()],s)
 for a,b in old_th.items():s=s.replace(a,b)
 return s
def rec(x):
 if isinstance(x,str):return sub(x)
 if isinstance(x,list):return [rec(a) for a in x]
 if isinstance(x,dict):
  r={sub(k):rec(v)for k,v in x.items()}
  assert len(r)==len(x),'name replacement collided'
  return r
 return x
for path in sorted((root/'content').glob('*.json')):
 old=path.read_text()
 if not pat.search(old) and not any(k in old for k in old_th):continue
 data=json.loads(old)
 if path.name.startswith('th'):
  new={sub(k):sub(v,True) for k,v in data.items()}
  assert len(new)==len(data),path
 else:new=rec(data)
 # Use same compact format as current data, preserve dict order and unrelated content.
 path.write_text(json.dumps(new,ensure_ascii=False,separators=(',',':')))
 print(path.relative_to(root))
# Rename content builder literal examples so future unit generation does not silently restore old names.
for path in list((root/'tools').glob('build_unit*.py'))+list((root/'tools').glob('steps_unit*.py'))+[root/'tools/build_banks.py',root/'tools/build_review.py']+list((root/'tools/wrongwhy').glob('*.py')):
 if not path.exists():continue
 old=path.read_text();new=sub(old)
 if new!=old:path.write_text(new);print(path.relative_to(root))
# Any vector labels using old names should be replaced, while leaving geometry untouched.
for path in (root/'img').rglob('*.svg'):
 old=path.read_text();new=sub(old)
 if new!=old:path.write_text(new);print(path.relative_to(root))
