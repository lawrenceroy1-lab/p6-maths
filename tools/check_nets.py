"""Independent net verification: rotate faces about shared edges and require every
folded edge to have exactly two incident faces. Run from the project root.
Unlike face-count checks, this detects overlaps and holes.
"""
import math,runpy
from collections import Counter
D=runpy.run_path('tools/build_unit08.py')
def add(a,b): return tuple(x+y for x,y in zip(a,b))
def sub(a,b): return tuple(x-y for x,y in zip(a,b))
def mul(a,k): return tuple(x*k for x in a)
def dot(a,b): return sum(x*y for x,y in zip(a,b))
def cross(a,b): return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def rounded(p):return tuple(round(x,5) for x in p)
def fold(polys,mode):
 polys=[it['p'] for it in polys if it['t']=='poly']
 polys=[p if sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(p,p[1:]+p[:1]))>0 else p[::-1] for p in polys]
 def edges(p):return list(zip(p,p[1:]+p[:1]))
 maps={0:lambda p:(p[0],p[1],0)}; todo=[0]
 while todo:
  i=todo.pop();T=maps[i]
  for a,b in edges(polys[i]):
   for j,p in enumerate(polys):
    if j in maps:continue
    if not any(rounded(a)==rounded(d) and rounded(b)==rounded(c) for c,d in edges(p)):continue
    theta=(math.pi-math.acos(1/math.sqrt(3)) if 4 in (len(polys[i]),len(p)) else math.acos(1/3)) if mode=='sqpyr' else math.acos(-1/3) if mode=='tetra' else (2*math.pi/3 if mode=='prism' and len(polys[i])==len(p)==4 else math.pi/2)
    origin=T(a);axis=sub(T(b),origin);axis=mul(axis,1/math.sqrt(dot(axis,axis)))
    def N(p,T=T,o=origin,k=axis,t=theta):
     v=sub(T(p),o);return add(o,add(add(mul(v,math.cos(t)),mul(cross(k,v),math.sin(t))),mul(k,dot(k,v)*(1-math.cos(t)))))
    maps[j]=N;todo.append(j)
 if len(maps)!=len(polys):return False,('disconnected',len(maps))
 count=Counter(tuple(sorted((rounded(maps[i](a)),rounded(maps[i](b))))) for i,p in enumerate(polys) for a,b in edges(p))
 return all(v==2 for v in count.values()), sorted(Counter(count.values()).items())
def main():
    expected = {'fE': True, 'fF': False, 'fG': False, 'fH': False,
                'netP': True, 'netQ': True, 'netR': False, 'netS': False,
                'strip4': True, 'four_fan': False}
    for name, valid in expected.items():
        mode = 'prism' if name.startswith('net') else 'tetra' if name in ['strip4', 'four_fan'] else 'box'
        actual, detail = fold(D[name], mode)
        assert actual == valid, (name, actual, detail)
    # Test the drawn cube choices by folding their actual square faces in 3D.
    for cells, valid in zip(D['cube_choices'], [True, True, False, True, True, True]):
        faces = [D['rect'](x,y,1,1,'blue') for x,y in cells]
        assert fold(faces, 'box')[0] == valid, cells
    for _, extra in D['ex3']:
        assert fold([D['rect'](x,y,1,1,'blue') for x,y in D['blue']+extra], 'box')[0]
    # every per-figure answer shown on the site (Show the answer on each figure's slide) must match the folding
    for where, verdicts in D['PART_VERDICTS'].items():
        for name, valid in verdicts.items():
            mode = 'prism' if name.startswith('net') else 'tetra' if name in ['strip4', 'four_fan'] else 'box'
            assert fold(D[name], mode)[0] == valid, (where, name)
    # Do and Learn 3 (a) and (d) are drawn like the book: they must really fold up
    assert fold(D['sqpyr_dl3a'], 'sqpyr')[0], 'DL3 (a) square pyramid net'
    assert fold(D['netDL3d'], 'prism')[0], 'DL3 (d) prism net'
    assert not fold(D['sqpyr_dl3a'][:4] + [D['sqpyr_dl3a'][0]], 'sqpyr')[0]
    # p.66 Performance Task: the given net and the sample answer net both fold into the 8 x 4 x 3 cuboid
    assert fold(D['perf_given'], 'box')[0] and fold(D['perf_answer'], 'box')[0], 'p.66 nets'
    print('PASS: 24 net cases checked by 3D folding and paired closed edges; every per-figure answer matches.')

if __name__ == '__main__':
    main()
