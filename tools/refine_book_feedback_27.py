"""Final visual review refinements: answer-specific angle labels, uncluttered arrow, transparent grids."""
from pathlib import Path
import json
root=Path(__file__).resolve().parent.parent
def read(u):return json.loads((root/f'content/unit{u}.json').read_text())
def write(u,d):(root/f'content/unit{u}.json').write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
def card(d,page,prefix):return next(x for s in d['sections'] for x in s['learn'] if x.get('page')==page and x['title'].startswith(prefix))
def allfig(q):return [q['fig']]+q['stepFigs']
def replace(g,table):
 for x in g['items']:
  if x.get('s') in table:x['s']=table[x['s']]
def pos(g,over):
 for x in g['items']:
  if x.get('t')=='pl'and isinstance(x.get('p'),str) and x['p'] in over:x['d']=over[x['p']]
def txt(x,y,s,size=13):return dict(t='txt',at=[x,y],s=s,size=size,bold=True,color='#193451',halo=True)
d=read('10')
for page,prefix,stages in [
 (109,'See and Learn 1(a)',[{}, {'b':'60°'}]),
 (109,'See and Learn 1(b)',[{}, {'e':'66°','f':'66°'}]),
 (109,'See and Learn 1(c)',[{}, {'j':'35°'}]),
 (110,'See and Learn 2(b)',[{'e':'60°'},{'e':'60°','f':'120°'},{'e':'60°','f':'120°','h':'120°'}]),
 (110,'See and Learn 2(c)',[{}, {'n':'68°'}]),
 (111,'See and Learn 4',[{'a':'58°'},{'a':'58°'},{'a':'58°','b':'64°'}]),
 (111,'See and Learn 5',[{},{},{'?':'162°'}]),
 (112,'See and Learn 7',[{},{},{'y':'290°'}]),
 (113,'See and Learn 10',[{},{},{'a':'36°'}])]:
 q=card(d,page,prefix)
 for i,table in enumerate(stages):replace(q['stepFigs'][i],table)
 if page==109 and '(b)' in prefix:
  for g in allfig(q):pos(g,{'D':[0,-10],'E':[12,8],'F':[-12,8]})
 if page==110 and '(b)' in prefix:
  for g in allfig(q):pos(g,{'H':[-12,-8],'E':[10,-8],'F':[9,12],'G':[-11,12]})
 if page==110 and '(c)' in prefix:
  for g in allfig(q):pos(g,{'K':[-10,-10],'L':[10,-10],'M':[10,10],'N':[-10,10]})
 if page==111 and '4' in prefix:
  for g in allfig(q):pos(g,{'E':[-8,-10],'F':[10,-10],'G':[12,8],'H':[-12,8],'O':[-3,13]})
 if page==112:
  for it in q['stepFigs'][-1]['items']:
   if it.get('s')=='290°':it['at'][0]-=9
q=card(d,134,'Exercise 5:')
for g in allfig(q):
 pos(g,{'A':[-8,-10],'B':[3,-10],'C':[3,-8],'D':[0,-10],'E':[10,2],'F':[8,13],'G':[3,13],'H':[3,15],'I':[-12,13],'J':[-12,-4]})
 for it in g['items']:
  if it.get('s')=='16 m²':it['at']=[275,24];it['size']=13
 g['items'].append(dict(t='seg',p=[[275,29],[245,77]],width=1.4))
for k,g in enumerate(q['stepFigs']):
 if k>=0:g['items'].append(txt(147,89,'12 m',12))
 if k>=1:g['items'].append(txt(208,114,'8 m',12))
 if k==3:g['items'].append(txt(270,119,'4 m',13))
write('10',d)
d=read('12');q=card(d,198,'Emma pours water away: Method 2')
for x in q['stepFigs'][1]['items']:
 if x.get('s')=='8,208 cm³ left':x['at']=[164,244];x['size']=14
write('12',d)
d=read('07')
for q in d['sections'][2]['learn']:
 if q.get('page')==21 and q['title'].startswith('Pair and Share'):
  for g in allfig(q):
   for x in g['items']:
    if x.get('t')=='poly' and isinstance(x.get('fill'),str) and x['fill'].startswith('#') and len(x['fill'])==7:x['fill']+='88'
write('07',d)
