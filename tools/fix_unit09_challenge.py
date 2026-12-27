"""Textbook-key checked geometry for Unit 9 Challenge (pp. 99, 100, 101, 104)."""
from copy import deepcopy
import json
from pathlib import Path
PURPLE, YELLOW, ORANGE, BLUE, GREEN = "#D1C4E9", "#FFF59D", "#FFE0B2", "#BBDEFB", "#C8E6C9"
def fig(items,w=320,h=260): return dict(w=w,h=h,pts={},items=items)
def poly(p,fill): return dict(t='poly',p=p,fill=fill)
def txt(x,y,s,size=15): return dict(t='txt',at=[x,y],s=s,size=size,bold=True,color='#193451',halo=True)
def seg(a,b,dash=False): return dict(t='seg',p=[a,b],dash=dash)
def ra(v,a,b): return dict(t='ra',v=v,a=a,b=b)
def square(x,y,s,fill): return poly([[x,y],[x+s,y],[x+s,y+s],[x,y+s]],fill)
def c99(cx,cy,r,mode=0):
    t=[cx,cy-r]; l=[cx-r,cy]; b=[cx,cy+r]; rr=[cx+r,cy]; m=[cx,cy]; u=[cx-r,cy-r]
    its=[poly([t,rr,b,l],YELLOW),poly([u,t,l],PURPLE)]
    if mode in (2,3):
        its += [poly([t,m,l],"#ECE1FA"),seg(t,b,True),seg(l,rr,True)]
    elif mode==4:
        its += [seg(t,m,True),seg(m,l,True)]
    its += [txt(cx-r*.65,cy-r*.66,'D',17)]
    if mode in (0,2):
        its += [txt(cx+r*.7,cy-r*.66,'8 cm'),txt(cx+r*.7,cy+r*.80,'8 cm')]
    elif mode==3:
        its += [txt(cx-r*.76,cy-r*.48,'¼ of B',12),txt(cx-r*.19,cy-r*.15,'same',12)]
    elif mode==4:
        its += [txt(cx,cy+r*.44,'64 cm²',17),txt(cx-r*.75,cy-r*.48,'16 cm²',13)]
    return its
p99fig=fig([square(45,22,60,PURPLE),square(185,12,84.853,YELLOW),txt(75,98,'Square A'),txt(227,112,'Square B'),txt(227,10,'8 cm',12),txt(284,55,'8 cm',13)]+c99(160,203,60)+[txt(160,290,'Figure C')],h=304)
p99steps=[fig([square(100,45,120,YELLOW),txt(160,28,'Square B',18),txt(160,185,'8 cm'),txt(245,108,'8 cm')],h=205),fig(c99(160,133,90,2),h=245),fig(c99(160,133,90,3),h=245),fig(c99(160,133,90,4),h=245)]
p99hint='Draw both diagonals of square B. Its covered part is one of 4 equal triangles. The uncovered half D is the same size.'
p99step='The 2 diagonals of square B divide it into 4 equal triangles. The covered half of square A is one of these. The uncovered half D has the same area.'
p99why='Figure C is square B plus the uncovered triangle D. The two halves of square A are equal, so square A has area 16 × 2 = 32 cm².'
def b101(x,y,k,mode=0):
    def P(a,b): return [x+a*k,y+b*k]
    corners=[P(0,0),P(10,0),P(10,10),P(0,10)]
    inner=[P(6.4,4.8),P(5.2,6.4),P(3.6,5.2),P(4.8,3.6)]
    its=[poly([corners[i],corners[(i+1)%4],inner[i]],'#FFB775' if mode==2 else ORANGE) for i in range(4)]
    its+=[poly(inner,'#D1C4E9' if mode==1 else '#ffffff')]
    its+=[ra(inner[i],corners[i],corners[(i+1)%4]) for i in range(4)]
    if mode==1: its += [txt(x+5*k,y+5*k+4,'2',12),txt(x+5*k,y+10*k+22,'Small square: 8 − 6 = 2 cm',14)]
    if mode==2: its += [txt(x+5*k,y+1.5*k,'24',14),txt(x+8.5*k,y+5*k,'24',14),txt(x+5*k,y+8.5*k,'24',14),txt(x+1.5*k,y+5*k,'24',14)]
    if mode==3: its += [txt(x+5*k,y+10*k+22,'4 + 96 = 100 cm²',15)]
    if mode==4: its += [txt(x+5*k,y+10*k+22,'Each side: 10 cm',15)]
    return its
p101fig=fig([poly([[30,24],[30,144],[120,144]],ORANGE),ra([30,144],[30,24],[120,144]),txt(18,88,'8 cm',10),txt(75,163,'6 cm',14),txt(75,184,'Figure A')]+b101(145,24,15)+[txt(220,194,'Figure B')],h=214)
p101steps=[fig(b101(70,22,18,i),h=245) for i in (1,2,3,4,4)]
# p100 small shapes and exact sample assembled in key: all positions are proportional to cm.
p100fig=fig([poly([[40,15],[40,75],[100,75]],GREEN),poly([[40,75],[100,75],[160,135],[40,135]],BLUE),square(40,135,60,GREEN),square(100,135,60,GREEN),seg([40,135],[100,195]),seg([100,135],[160,195]),poly([[160,135],[160,195],[220,195]],GREEN),ra([40,195],[40,15],[220,195]),txt(19,106,'12 cm'),txt(130,217,'12 cm'),txt(77,62,'Green',12),txt(85,110,'Blue',14)],h=230)
p104fig=fig([poly([[60,22],[60,157],[240,157]],ORANGE),ra([60,157],[60,22],[240,157]),txt(31,91,'6 cm'),txt(150,182,'8 cm'),txt(167,75,'?',18)],h=200)
p100=dict(tag='Activity',title='Performance Task (p.100)',html='<p>Arrange the given pieces to make a right triangle. Colour one third blue and two thirds green. The completed triangle has a base and height of 12 cm.</p><p>Area = ½ × 12 × 12<br>12 × 12 = 144<br>144 ÷ 2 = <b>72 cm²</b>.</p><p>Blue area = 72 ÷ 3 = 24 cm². Green area = 72 − 24 = 48 cm².</p>',fig=p100fig,page=100)
p104=dict(tag='Example',title='Math in Real Life: your turn (p.104)',html='<p>The two sides at the right angle measure 6 cm and 8 cm. Find the missing long side and the perimeter.</p><p>6² = 6 × 6 = 36<br>8² = 8 × 8 = 64<br>36 + 64 = 100<br>10 × 10 = 100, so the long side is <b>10 cm</b>.</p><p>Perimeter = 6 + 8 + 10 = <b>24 cm</b>.</p>',fig=p104fig,page=104)
def patch(unit):
    s=unit['sections'][3]; q=s['questions']
    q[0].update(fig=p99fig,slideFigs=p99steps,hint=p99hint,why=p99why)
    q[0]['steps'][1]=p99step
    q[0].pop('stepNoFocus',None); q[1].pop('stepNoFocus',None)
    q[1].update(fig=p101fig,slideFigs=p101steps)
    # Existing secondary diagram at p101 is mathematically invalid; use the corrected measured native figure instead.
    q[1].pop('contextArt',None)
    for l in (p100,p104):
        if not any(x['title']==l['title'] for x in s['learn']): s['learn'].append(deepcopy(l))
if __name__=='__main__':
    path=Path(__file__).resolve().parent.parent/'content/unit09.json'
    data=json.loads(path.read_text());patch(data)
    path.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
