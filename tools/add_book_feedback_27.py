"""Additional verified TM6B examples requested after initial review. Add-only."""
from pathlib import Path
from copy import deepcopy
from math import sin,cos,tan,radians,sqrt
import json
root=Path(__file__).resolve().parent.parent
def fig(pts,it,w=340,h=230):return dict(w=w,h=h,pts=pts,items=it)
def pol(p,fill='#C8E6C9'):return dict(t='poly',p=p,fill=fill)
def seg(a,b,**kw):return dict(t='seg',p=[a,b],**kw)
def pl(p,d):return dict(t='pl',p=p,d=d,size=15)
def txt(x,y,s,size=15):return dict(t='txt',at=[x,y],s=s,size=size,bold=True,color='#193451',halo=True)
def length(a,b,s,**kw):return dict(t='len',p=[a,b],s=s,size=14,**kw)
def ang(v,a,b,s,**kw):return dict(t='ang',v=v,a=a,b=b,s=s,r=18,size=14,**kw)
def ra(v,a,b):return dict(t='ra',v=v,a=a,b=b,size=9)
def tick(a,b,n=1):return dict(t='tick',p=[a,b],n=n)
def box(x,y,*lines):return dict(t='box',at=[x,y],lines=list(lines),size=14)
def label(pts):return [pl(k,[0,-10] if k in ('A','I','P','E','K','J','U','T') else [0,17]) for k in pts if len(k)==1 and k.isupper()]
def marked(f,edges=(),marks=(),append=()):
    g=deepcopy(f)
    j=0
    while j<len(g['items']) and g['items'][j]['t'] in ('poly','circle','grid'):j+=1
    g['items'][j:j]=[seg(a,b,color='#FFB74D',width=7) for a,b in edges]
    g['items'] += list(append)
    if marks:
      for x in g['items']:
        if x.get('s') in marks:x['color']='#C2185B';x['bold']=True
    return g
def triangle(pts,names,angles,fill='#BBDEFB',ticks=(),right=None):
    items=[pol(names,fill)]
    for v,a,b,t in angles:items.append(ang(v,a,b,t))
    if right:items.append(ra(*right))
    items += [tick(a,b) for a,b in ticks]+label(pts)
    return fig(pts,items)
def read(u):return json.loads((root/f'content/unit{u}.json').read_text()),json.loads((root/f'content/th{u}.json').read_text())
u,th=read('10'); s=u['sections']
def add(sec,p,title,tth,en,thai,f,steps,figs):
    assert len(steps)==len(figs)
    card=dict(tag='Example' if 'Activity' not in title and 'Pair and Share' not in title and 'Show and Say' not in title else 'Activity',title=title,html='<p>'+en+'</p>',fig=f,page=p,steps=[x[0] for x in steps],stepFigs=figs)
    if not any(x['title']==title for x in s[sec]['learn']):s[sec]['learn'].append(card)
    th[title]=tth;th[card['html']]='<p>'+thai+'</p>';th.update(steps)
# p105 floor plan: main 14×4m; top 5×3m; lower 6×3m.
P={k:[25+x*19,75+y*19]for k,(x,y) in dict(A=(0,0),B=(2,0),C=(2,-3),D=(7,-3),E=(7,0),F=(14,0),G=(14,4),H=(6,4),I=(6,7),J=(0,7)).items()}
f=fig(P,[pol(list(P),'#F3E9CA'),seg('B','E'),seg([25+5*19,18],[25+5*19,75]),seg([25+10*19,75],[25+10*19,151]),seg([25,151],[139,151]),
 txt(91,47,'Kitchen',12),txt(139,47,'Toilet',12),txt(120,117,'Living room',13),txt(253,117,'Bedroom',12),txt(82,182,'Bedroom',12),
 length('C',[120,18],'3 m'),length([120,18],'D','2 m'),length([215,75],'F','4 m'),length('A',[25,151],'4 m'),length([25,151],'J','3 m'),length('J','I','6 m'),length('H','G','8 m'),length('C','B','3 m')],340,245)
add(0,105,'My Dream Home: Sophie’s floor plan','บ้านในฝัน: แปลนบ้านของโซฟี','Sophie won first prize. Identify the shapes and find the outside perimeter of her floor plan.','โซฟีได้รางวัลชนะเลิศ จำแนกรูปทรงและหาความยาวรอบรูปด้านนอกของแปลนบ้าน',f,[
('The rooms are rectangles. The main strip is 6 + 8 = <b>14 m</b> across.','ห้องต่าง ๆ เป็นรูปสี่เหลี่ยมผืนผ้า ส่วนหลักกว้าง 6 + 8 = <b>14 เมตร</b>'),
('The top extension is 3 + 2 = 5 m wide and 3 m high. The bottom extension is 6 m wide and 3 m high.','ส่วนที่ยื่นด้านบนกว้าง 3 + 2 = 5 เมตร และสูง 3 เมตร ส่วนที่ยื่นด้านล่างกว้าง 6 เมตร และสูง 3 เมตร'),
('Count only the outside edges. The horizontal lengths total 14 + 14 = 28 m. The vertical lengths total 4 + 4 + 3 + 3 + 3 + 3 = 20 m.','นับเฉพาะขอบด้านนอก ความยาวแนวนอนรวม 14 + 14 = 28 เมตร ความยาวแนวตั้งรวม 4 + 4 + 3 + 3 + 3 + 3 = 20 เมตร'),
('Perimeter = 28 + 20 = <b>48 m</b>.','ความยาวรอบรูป = 28 + 20 = <b>48 เมตร</b>')],[f,f,marked(f,edges=list(zip(list(P),list(P)[1:]+list(P)[:1]))),marked(f,edges=list(zip(list(P),list(P)[1:]+list(P)[:1])))] )
# p109 all three actual triangle examples.
f=triangle({'A':[160,30],'B':[245,177.224],'C':[75,177.224]},['A','B','C'],[('A','B','C','60°'),('C','A','B','60°'),('B','C','A','b')], '#FFF59D',[('A','B'),('B','C'),('C','A')])
add(0,109,'See and Learn 1(a): equilateral ABC','ดูและเรียนรู้ 1(a): สามเหลี่ยมด้านเท่า ABC','ABC is an equilateral triangle. Find ∠b.','ABC เป็นรูปสามเหลี่ยมด้านเท่า จงหา ∠b',f,[('All 3 sides and all 3 angles are equal.','ด้านทั้ง 3 และมุมทั้ง 3 เท่ากัน'),('∠b = 180° − 60° − 60° = <b>60°</b>.','∠b = 180° − 60° − 60° = <b>60°</b>')],[f,marked(f,marks=['b','60°'])])
P={'D':[160,30],'E':[160+145*tan(radians(24)),175],'F':[160-145*tan(radians(24)),175]};f=triangle(P,['D','E','F'],[('D','E','F','48°'),('E','D','F','e'),('F','D','E','f')],'#BBDEFB',[('D','E'),('D','F')])
add(0,109,'See and Learn 1(b): isosceles DEF','ดูและเรียนรู้ 1(b): สามเหลี่ยมหน้าจั่ว DEF','DEF is isosceles, ∠FDE = 48° and ∠e = ∠f. Find ∠e.','DEF เป็นรูปสามเหลี่ยมหน้าจั่ว ∠FDE = 48° และ ∠e = ∠f จงหา ∠e',f,[('∠e + ∠f = 180° − 48° = <b>132°</b>.','∠e + ∠f = 180° − 48° = <b>132°</b>'),('The angles opposite the equal sides are equal. ∠e = 132° ÷ 2 = <b>66°</b>.','มุมตรงข้ามด้านที่เท่ากันมีขนาดเท่ากัน ∠e = 132° ÷ 2 = <b>66°</b>')],[f,marked(f,marks=['e','f'])])
P={'J':[80,35],'L':[80,185],'K':[80+150/tan(radians(55)),185]};f=triangle(P,['J','K','L'],[('J','K','L','j'),('K','J','L','55°')],'#FFE0B2',right=('L','J','K'))
add(0,109,'See and Learn 1(c): right triangle JKL','ดูและเรียนรู้ 1(c): สามเหลี่ยมมุมฉาก JKL','JKL is a right triangle and ∠JKL = 55°. Find ∠j.','JKL เป็นรูปสามเหลี่ยมมุมฉาก ∠JKL = 55° จงหา ∠j',f,[('The remaining 2 angles add to 90°.','มุมที่เหลือ 2 มุมรวมกันได้ 90°'),('∠j = 90° − 55° = <b>35°</b>.','∠j = 90° − 55° = <b>35°</b>')],[f,marked(f,marks=['j','55°'])])
# p110 rhombus and trapezium
P={'G':[50,160],'F':[170,160],'E':[230,160-60*sqrt(3)],'H':[110,160-60*sqrt(3)]}
f=fig(P,[pol(['E','F','G','H'],'#FFF59D')]+[tick(a,b) for a,b in [('G','F'),('F','E'),('E','H'),('H','G')]]+[ang('G','F','H','60°'),ang('E','F','H','e'),ang('F','E','G','f'),ang('H','E','G','h')]+label(P),300,200)
add(0,110,'See and Learn 2(b): rhombus EFGH','ดูและเรียนรู้ 2(b): รูปสี่เหลี่ยมขนมเปียกปูน EFGH','EFGH is a rhombus and ∠FGH = 60°. Find ∠e, ∠f and ∠h.','EFGH เป็นรูปสี่เหลี่ยมขนมเปียกปูน ∠FGH = 60° จงหา ∠e, ∠f และ ∠h',f,[('Opposite angles are equal. ∠e = <b>60°</b>.','มุมตรงข้ามเท่ากัน ∠e = <b>60°</b>'),('Adjacent angles total 180°. ∠f = 180° − 60° = <b>120°</b>.','มุมประชิดรวมกันได้ 180° ∠f = 180° − 60° = <b>120°</b>'),('∠h = ∠f = <b>120°</b>.','∠h = ∠f = <b>120°</b>')],[marked(f,marks=['e','60°']),marked(f,marks=['f','60°']),marked(f,marks=['f','h'])])
P={'K':[88,45],'L':[220,45],'N':[88-115/tan(radians(68)),160],'M':[267,160]};f=fig(P,[pol(['K','L','M','N'],'#BBDEFB'),ang('K','N','L','112°'),ang('N','K','M','n')]+label(P),330,200)
add(0,110,'See and Learn 2(c): trapezium KLMN','ดูและเรียนรู้ 2(c): รูปสี่เหลี่ยมคางหมู KLMN','KLMN is a trapezium. ∠NKL = 112°. Find ∠n.','KLMN เป็นรูปสี่เหลี่ยมคางหมู ∠NKL = 112° จงหา ∠n',f,[('KL and NM are parallel. The angles along KN total 180°.','KL และ NM ขนานกัน มุมตามด้าน KN รวมกันได้ 180°'),('∠n = 180° − 112° = <b>68°</b>.','∠n = 180° − 112° = <b>68°</b>')],[marked(f,edges=[('K','L'),('N','M')]),marked(f,marks=['n','112°'])])
# p111 Q4 rectangle diagonal gives 32°, 58°, 64°.
h=200*tan(radians(32));P={'E':[45,40],'F':[245,40],'G':[245,40+h],'H':[45,40+h],'O':[145,40+h/2]}
f=fig(P,[pol(['E','F','G','H'],'#C8E6C9'),seg('E','G'),seg('H','F'),ra('F','E','G'),ang('E','F','G','32°'),ang('G','E','F','a'),ang('O','F','G','b')]+[tick('O',a)for a in 'EFGH']+label(P),320,210)
add(0,111,'See and Learn 4: rectangle EFGH','ดูและเรียนรู้ 4: รูปสี่เหลี่ยมผืนผ้า EFGH','EFGH is a rectangle, EO = FO = GO = HO, and ∠GEF = 32°. Find ∠a and ∠b.','EFGH เป็นรูปสี่เหลี่ยมผืนผ้า EO = FO = GO = HO และ ∠GEF = 32° จงหา ∠a และ ∠b',f,[('In right triangle EFG, ∠a = 180° − 90° − 32° = <b>58°</b>.','ในรูปสามเหลี่ยมมุมฉาก EFG ∠a = 180° − 90° − 32° = <b>58°</b>'),('FGO is isosceles because FO = GO. The angle at F is also 58°.','FGO เป็นรูปสามเหลี่ยมหน้าจั่วเพราะ FO = GO มุมที่ F จึงเท่ากับ 58°'),('∠b = 180° − 58° − 58° = <b>64°</b>.','∠b = 180° − 58° − 58° = <b>64°</b>')],[marked(f,edges=[('E','G'),('F','G')]),marked(f,edges=[('O','F'),('O','G')]),marked(f,marks=['b'])])
P={'P':[115,115],'Q':[215,115],'T':[215-100*cos(radians(42)),115-100*sin(radians(42))],'S':[115-100*cos(radians(42)),115-100*sin(radians(42))],'R':[165,115+50*sqrt(3)]}
f=fig(P,[pol(['S','T','Q','P'],'#F8BBD0'),pol(['P','Q','R'],'#FFE0B2'),seg('S','R'),ang('Q','T','P','42°'),ang('P','S','R','?')]+[tick(a,b) for a,b in [('S','T'),('T','Q'),('Q','P'),('P','S'),('P','R'),('Q','R')]]+label(P),300,230)
add(0,111,'See and Learn 5: triangle and rhombus','ดูและเรียนรู้ 5: สามเหลี่ยมและสี่เหลี่ยมขนมเปียกปูน','PQR is equilateral. STQP is a rhombus and ∠TQP = 42°. Find ∠SPR.','PQR เป็นรูปสามเหลี่ยมด้านเท่า STQP เป็นรูปสี่เหลี่ยมขนมเปียกปูน ∠TQP = 42° จงหา ∠SPR',f,[('In the rhombus, ∠QPS = 180° − 42° = <b>138°</b>.','ในรูปสี่เหลี่ยมขนมเปียกปูน ∠QPS = 180° − 42° = <b>138°</b>'),('PQR is equilateral, so ∠RPQ = <b>60°</b>.','PQR เป็นรูปสามเหลี่ยมด้านเท่า ดังนั้น ∠RPQ = <b>60°</b>'),('Angles around P total 360°. ∠SPR = 360° − 138° − 60° = <b>162°</b>.','มุมรอบจุด P รวมกันได้ 360° ∠SPR = 360° − 138° − 60° = <b>162°</b>')],[marked(f,edges=[('P','S'),('P','Q')]),marked(f,edges=[('P','Q'),('P','R')]),marked(f,edges=[('P','S'),('P','R')])])
# p112 Q7. Construct exact interior-angle directions, including concave G.
E=[105,25];F=[E[0]+110*cos(radians(30)),E[1]+110*sin(radians(30))];G=[F[0]+60*cos(radians(160)),F[1]+60*sin(radians(160))];H=[G[0]+50*cos(radians(50)),G[1]+50*sin(radians(50))];I=[E[0]-(H[1]-E[1])/tan(radians(70)),H[1]]
P=dict(E=E,F=F,G=G,H=H,I=I)
f=fig(P,[pol(['E','F','G','H','I'],'#FFE0B2'),ang('E','I','F','80°'),ang('F','E','G','50°'),ang('H','G','I','50°'),ang('I','H','E','70°'),dict(t='sector',c='G',r=16,a0=50,a1=340,open=True,color='#C2185B'),txt(G[0]-27,G[1]+2,'y',15)]+[pl('E',[0,-10]),pl('F',[12,0]),pl('G',[14,1]),pl('H',[12,12]),pl('I',[-12,12])],280,200)
add(0,112,'See and Learn 7: concave pentagon EFGHI','ดูและเรียนรู้ 7: รูปห้าเหลี่ยมเว้า EFGHI','EFGHI is a pentagon. Find the reflex angle y.','EFGHI เป็นรูปห้าเหลี่ยม จงหามุมกลับ y',f,[('The interior angles of a pentagon total (5 − 2) × 180° = <b>540°</b>.','มุมภายในของรูปห้าเหลี่ยมรวมกันได้ (5 − 2) × 180° = <b>540°</b>'),('Add the four given angles: 80° + 50° + 50° + 70° = <b>250°</b>.','บวกมุมทั้งสี่ที่กำหนด 80° + 50° + 50° + 70° = <b>250°</b>'),('∠y = 540° − 250° = <b>290°</b>. It is a reflex angle.','∠y = 540° − 250° = <b>290°</b> เป็นมุมกลับ')],[f,marked(f,marks=['80°','50°','70°']),marked(f,marks=['y'])])
# p113 exact 94/40/90 trapezium.
A=[75,80];B=[225,80+150*tan(radians(4))];q=[cos(radians(40)),sin(radians(40))];t=(B[0]-A[0])*q[0]+(B[1]-A[1])*q[1];C=[A[0]+t*q[0],A[1]+t*q[1]]
P=dict(U=[75,20],V=[225,10],W=[225,235],X=[75,180],A=A,B=B,C=C)
f=fig(P,[pol(['U','V','W','X'],'#FFE0B2'),pol(['A','B','C'],'#C8E6C9'),ang('A','B','U','94°'),ang('A','C','B','a'),ang('B','C','W','40°'),ra('C','A','B')]+[pl('U',[-10,-8]),pl('V',[10,-8]),pl('W',[10,12]),pl('X',[-10,10]),pl('A',[-13,0]),pl('B',[14,0]),pl('C',[0,15])],310,260)
add(0,113,'See and Learn 10: triangle in trapezium','ดูและเรียนรู้ 10: สามเหลี่ยมในรูปสี่เหลี่ยมคางหมู','ABC is a right triangle in trapezium UVWX. ∠BAU = 94° and ∠CBW = 40°. Find ∠a.','ABC เป็นรูปสามเหลี่ยมมุมฉากในรูปสี่เหลี่ยมคางหมู UVWX ∠BAU = 94° และ ∠CBW = 40° จงหา ∠a',f,[('UX and VW are parallel. ∠VBA = 180° − 94° = <b>86°</b>.','UX และ VW ขนานกัน ∠VBA = 180° − 94° = <b>86°</b>'),('V, B and W are on a straight line. ∠ABC = 180° − 86° − 40° = <b>54°</b>.','V, B และ W อยู่บนเส้นตรง ∠ABC = 180° − 86° − 40° = <b>54°</b>'),('∠a = 180° − 90° − 54° = <b>36°</b>.','∠a = 180° − 90° − 54° = <b>36°</b>')],[marked(f,edges=[('U','X'),('V','W')]),marked(f,edges=[('V','W')]),marked(f,edges=[('A','C'),('A','B')])])
# p119 exact two perimeters: each shape drawn proportionally from printed equal sides.
def scaled(pts,s,x,y):return {k:[x+a*s,y+b*s]for k,(a,b)in pts.items()}
A=scaled(dict(A=(0,0),B=(11.6,0),C=(11.6,10.5),D=(23.2,10.5),E=(23.2,0),F=(26.2,0),G=(26.2,29.2),H=(0,29.2)),6.7,55,34)
B=scaled(dict(M=(0,0),N=(6,0),O=(6,8),P=(13.2,8),Q=(13.2,0),R=(19.2,0),S=(19.2,8),T=(26.4,8),U=(26.4,0),V=(32.4,0),W=(32.4,14),X=(0,14)),7.5,41,286)
a=fig(A,[pol(list(A),'#D1C4E9'),length('A','B','11.6 m'),length('B','C','10.5 m'),length('E','F','3 m'),length('F','G','29.2 m'),length('G','H','26.2 m'),tick('A','B'),tick('C','D'),tick('B','C',2),tick('D','E',2),tick('F','G',3),tick('H','A',3),txt(140,18,'Polygon A',16)],330,260)
b=fig(B,[pol(list(B),'#C8E6C9'),length('M','N','6 m'),length('N','O','8 m'),length('S','T','7.2 m'),length('V','W','14 m'),length('W','X','32.4 m')]+[tick(x,y) for x,y in [('M','N'),('Q','R'),('U','V')]]+[tick(x,y,2)for x,y in [('N','O'),('P','Q'),('R','S'),('T','U')]]+[tick('O','P',3),tick('S','T',3),tick('V','W',4),tick('X','M',4),txt(165,270,'Polygon B',16)],350,430)
ab=fig({**A,**B},a['items']+b['items'],350,430)
# Normalize second panel for its single-step card.
b2=deepcopy(b);b2['pts']={k:[v[0],v[1]-252]for k,v in b['pts'].items()};b2['h']=195;b2['items'][-1]['at'][1]-=252
# Replace existing incomplete comparison, keep index, richer complete step-by-step.
x=s[1]['learn'][5]
x.update(html='<p>Find the difference between perimeters of polygons A and B.</p>',fig=ab,steps=['Polygon A: (11.6 × 2) + (10.5 × 2) + (29.2 × 2) + 3 + 26.2.<br>23.2 + 21 + 58.4 + 3 + 26.2 = <b>131.8 m</b>.','Polygon B: (6 × 3) + (8 × 4) + (7.2 × 2) + (14 × 2) + 32.4.<br>18 + 32 + 14.4 + 28 + 32.4 = <b>124.8 m</b>.','Difference = 131.8 − 124.8 = <b>7 m</b>.'],stepFigs=[a,b2,ab])
th[x['html']]='<p>หาผลต่างระหว่างความยาวรอบรูปของรูปหลายเหลี่ยม A และ B</p>'
th.update(zip(x['steps'],['รูปหลายเหลี่ยม A: (11.6 × 2) + (10.5 × 2) + (29.2 × 2) + 3 + 26.2<br>23.2 + 21 + 58.4 + 3 + 26.2 = <b>131.8 เมตร</b>','รูปหลายเหลี่ยม B: (6 × 3) + (8 × 4) + (7.2 × 2) + (14 × 2) + 32.4<br>18 + 32 + 14.4 + 28 + 32.4 = <b>124.8 เมตร</b>','ผลต่าง = 131.8 − 124.8 = <b>7 เมตร</b>']))
# p120 pair-share example, original given labels. Schematic (not scale).
P=dict(A=[80,40],B=[140,100],C=[255,28],D=[255,84],E=[125,175],F=[25,100])
f=fig(P,[pol(['A','B','C','D','E','F'],'#FFE0B2')]+[length(a,b,t)for a,b,t in [('A','B','8 cm'),('B','C','7 cm'),('C','D','3 cm'),('D','E','13 cm'),('E','F','10 cm'),('F','A','5 cm')]]+label(P),320,215)
add(1,120,'Pair and Share: swap polygons','จับคู่และอธิบาย: แลกรูปหลายเหลี่ยม','Draw a polygon, exchange it with a partner, and check one another’s perimeter. The book gives this example.','วาดรูปหลายเหลี่ยม แลกกับคู่ของคุณ แล้วช่วยกันตรวจสอบความยาวรอบรูป หนังสือให้ตัวอย่างนี้',f,[('Add each outside edge once: 8 + 7 + 3 + 13 + 10 + 5 = <b>46 cm</b>.','บวกความยาวขอบด้านนอกแต่ละด้านหนึ่งครั้ง 8 + 7 + 3 + 13 + 10 + 5 = <b>46 ซม.</b>'),('Now draw a new polygon using your ruler. Label and exchange your measured side lengths. Answers will vary.','ลองวาดรูปหลายเหลี่ยมใหม่โดยใช้ไม้บรรทัด ระบุความยาวด้านที่วัดได้ แล้วแลกกับคู่ของคุณ คำตอบอาจแตกต่างกัน')],[f,f])
# p124 pentagon roof and rectangle.
P=scaled(dict(I=(8,0),M=(0,6),J=(16,6),L=(0,19.5),K=(16,19.5)),8.1,72,25)
f=fig(P,[pol(['I','J','K','L','M'],'#FFE0B2'),seg('M','J',dash=True),seg('I',[P['I'][0],P['M'][1]],dash=True),ra([P['I'][0],P['M'][1]],'I','J'),length('L','K','16 cm'),length('J','K','13.5 cm'),length('I','J','10 cm'),txt(P['I'][0]-25,P['M'][1]-9,'6 cm',13)]+label(P),320,230)
add(2,124,'See and Learn 2: pentagon IJKLM','ดูและเรียนรู้ 2: รูปห้าเหลี่ยม IJKLM','Find the area of pentagon IJKLM by separating the roof triangle and rectangle.','หาพื้นที่รูปห้าเหลี่ยม IJKLM โดยแยกสามเหลี่ยมด้านบนและสี่เหลี่ยมผืนผ้า',f,[('Triangle area = ½ × 16 × 6.<br>16 × 6 = 96; 96 ÷ 2 = <b>48 cm²</b>.','พื้นที่สามเหลี่ยม = ½ × 16 × 6<br>16 × 6 = 96; 96 ÷ 2 = <b>48 ซม.²</b>'),('Rectangle area = 13.5 × 16 = <b>216 cm²</b>.','พื้นที่สี่เหลี่ยมผืนผ้า = 13.5 × 16 = <b>216 ซม.²</b>'),('Total area = 48 + 216 = <b>264 cm²</b>.','พื้นที่รวม = 48 + 216 = <b>264 ซม.²</b>')],[marked(f,edges=[('I','M'),('I','J')]),marked(f,edges=[('M','L'),('L','K'),('K','J')]),f])
# p125 arrow heptagon exact triangle and stem.
P=scaled(dict(A=(12.5,0),G=(0,16),F=(6,16),E=(6,37.8),D=(19,37.8),C=(19,16),B=(25,16)),4.8,90,20)
f=fig(P,[pol(['A','B','C','D','E','F','G'],'#C8E6C9'),seg('G','B',dash=True),seg('A',[P['A'][0],P['G'][1]],dash=True),ra([P['A'][0],P['G'][1]],'A','B'),length('G','A','20.3 cm'),length('G','F','6 cm'),length('E','D','13 cm'),length('C','D','21.8 cm'),txt(P['A'][0]+22,(P['A'][1]+P['G'][1])/2,'16 cm',13)]+label(P),340,235)
add(2,125,'See and Learn 4: arrow-shaped heptagon','ดูและเรียนรู้ 4: รูปเจ็ดเหลี่ยมทรงลูกศร','Find the area of heptagon ABCDEFG. The triangle has two 6 cm extensions beside the 13 cm stem.','หาพื้นที่รูปเจ็ดเหลี่ยม ABCDEFG สามเหลี่ยมมีส่วนยื่น 6 ซม. สองด้านข้างส่วนก้านกว้าง 13 ซม.',f,[('Triangle base = 6 + 13 + 6 = <b>25 cm</b>.','ฐานสามเหลี่ยม = 6 + 13 + 6 = <b>25 ซม.</b>'),('Area of triangle = ½ × 25 × 16 = <b>200 cm²</b>.','พื้นที่สามเหลี่ยม = ½ × 25 × 16 = <b>200 ซม.²</b>'),('Area of rectangle = 21.8 × 13 = <b>283.4 cm²</b>.','พื้นที่สี่เหลี่ยมผืนผ้า = 21.8 × 13 = <b>283.4 ซม.²</b>'),('Total area = 200 + 283.4 = <b>483.4 cm²</b>.','พื้นที่รวม = 200 + 283.4 = <b>483.4 ซม.²</b>')],[marked(f,edges=[('G','B')]),marked(f,edges=[('G','A'),('A','B')]),marked(f,edges=[('F','E'),('E','D'),('D','C')]),f])
# p127 actual Show and Say four shapes. Derived solutions (the printed task is open).
cases=[
('a',[(0,0),(33,0),(33,24),(5,24)],[(0,0),(33,0),(33,24),(5,24)],5.6,'cm','33 cm, 28 cm, 24 cm','33 ซม., 28 ซม., 24 ซม.','A trapezium: parallel sides 33 cm and 28 cm; height 24 cm.','รูปสี่เหลี่ยมคางหมู ด้านคู่ขนาน 33 ซม. และ 28 ซม. สูง 24 ซม.',[
('Add the parallel sides: 33 + 28 = <b>61 cm</b>.','บวกด้านคู่ขนาน 33 + 28 = <b>61 ซม.</b>'),('Area = ½ × 61 × 24 = <b>732 cm²</b>.','พื้นที่ = ½ × 61 × 24 = <b>732 ซม.²</b>')]),
('b',[(0,0),(7,0),(9,2),(9,5),(1,5),(0,4)],[],24,'m','7 m + 2 m, 4 m + 1 m, 2 m + 3 m, 1 m + 8 m','7 ม. + 2 ม., 4 ม. + 1 ม., 2 ม. + 3 ม., 1 ม. + 8 ม.','A rectangle with two triangular corners removed. Use the printed dimensions.','รูปสี่เหลี่ยมผืนผ้าที่ตัดมุมสามเหลี่ยมออกสองมุม ใช้ขนาดที่กำหนดในหนังสือ',[
('Whole rectangle: (7 + 2) × (4 + 1) = 9 × 5 = <b>45 m²</b>.','สี่เหลี่ยมผืนผ้าทั้งหมด: (7 + 2) × (4 + 1) = 9 × 5 = <b>45 ม.²</b>'),('Removed corners: ½ × 2 × 2 = 2 m² and ½ × 1 × 1 = 0.5 m².','มุมที่ตัดออก: ½ × 2 × 2 = 2 ม.² และ ½ × 1 × 1 = 0.5 ม.²'),('Area = 45 − 2 − 0.5 = <b>42.5 m²</b>.','พื้นที่ = 45 − 2 − 0.5 = <b>42.5 ม.²</b>')]),
('c',[(6,0),(46,0),(46,15),(31,15),(31,30),(0,30)],[],4.7,'m','6 m, 40 m, 15 m, 31 m; equal ticked notch sides','6 ม., 40 ม., 15 ม., 31 ม.; ด้านของช่องเว้าที่มีขีดเท่ากัน','Use a rectangle, then subtract the left triangle and the square notch.','ใช้สี่เหลี่ยมผืนผ้า แล้วลบสามเหลี่ยมด้านซ้ายและช่องเว้าสี่เหลี่ยมจัตุรัส',[
('Whole width = 6 + 40 = 46 m. The ticked notch sides are 46 − 31 = 15 m, so height = 15 + 15 = <b>30 m</b>.','ความกว้างทั้งหมด = 6 + 40 = 46 ม. ด้านช่องเว้าที่มีขีดเท่ากันยาว 46 − 31 = 15 ม. ดังนั้นสูง = 15 + 15 = <b>30 ม.</b>'),('Rectangle = 46 × 30 = 1,380 m². Left triangle = ½ × 6 × 30 = 90 m². Notch = 15 × 15 = 225 m².','สี่เหลี่ยมผืนผ้า = 46 × 30 = 1,380 ม.² สามเหลี่ยมซ้าย = ½ × 6 × 30 = 90 ม.² ช่องเว้า = 15 × 15 = 225 ม.²'),('Area = 1,380 − 90 − 225 = <b>1,065 m²</b>.','พื้นที่ = 1,380 − 90 − 225 = <b>1,065 ม.²</b>')]),
('d',[(0,0),(5,0),(5,9),(14,9),(14,0),(24,0),(24,9),(33,9),(33,0),(38,0),(33,36),(0,36)],[],4.9,'cm','5 cm, 9 cm, 10 cm, 9 cm, 5 cm; height 36 cm, bottom 33 cm','5 ซม., 9 ซม., 10 ซม., 9 ซม., 5 ซม.; สูง 36 ซม. ฐานล่าง 33 ซม.','Use a rectangle, subtract two square notches and the right triangle.','ใช้สี่เหลี่ยมผืนผ้า ลบช่องเว้าสี่เหลี่ยมจัตุรัสสองช่องและสามเหลี่ยมด้านขวา',[
('Whole rectangle width = 5 + 9 + 10 + 9 + 5 = 38 cm; area = 38 × 36 = 1,368 cm².','ความกว้างสี่เหลี่ยมผืนผ้าทั้งหมด = 5 + 9 + 10 + 9 + 5 = 38 ซม.; พื้นที่ = 38 × 36 = 1,368 ซม.²'),('Two square notches = 2 × 9 × 9 = 162 cm². Right triangle = ½ × 5 × 36 = 90 cm².','ช่องเว้าสี่เหลี่ยมจัตุรัสสองช่อง = 2 × 9 × 9 = 162 ซม.² สามเหลี่ยมขวา = ½ × 5 × 36 = 90 ซม.²'),('Area = 1,368 − 162 − 90 = <b>1,116 cm²</b>.','พื้นที่ = 1,368 − 162 − 90 = <b>1,116 ซม.²</b>')])]
for name,pts,_,scale,unit,dim,dimth,q,qth,steps in cases:
    M=lambda p:[35+p[0]*scale,32+p[1]*scale]
    shape=[M(p) for p in pts];maxx=max(p[0] for p in pts);maxy=max(p[1]for p in pts)
    it=[pol(shape,{'a':'#F8BBD0','b':'#BBDEFB','c':'#C8E6C9','d':'#FFE0B2'}[name])]
    if name=='a':it += [length(M((0,0)),M((33,0)),'33 cm'),length(M((5,24)),M((33,24)),'28 cm'),length(M((33,0)),M((33,24)),'24 cm'),seg(M((0,0)),M((0,24)),dash=True)]
    elif name=='b':it += [length(M((0,0)),M((7,0)),'7 m'),length(M((0,0)),M((0,4)),'4 m'),length(M((9,2)),M((9,5)),'3 m'),length(M((1,5)),M((9,5)),'8 m'),seg(M((7,0)),M((9,0)),dash=True),length(M((7,0)),M((9,0)),'2 m'),seg(M((9,0)),M((9,2)),dash=True),length(M((9,0)),M((9,2)),'2 m'),seg(M((0,4)),M((0,5)),dash=True),length(M((0,4)),M((0,5)),'1 m'),seg(M((0,5)),M((1,5)),dash=True),length(M((0,5)),M((1,5)),'1 m')]
    elif name=='c':it += [length(M((6,0)),M((46,0)),'40 m'),length(M((0,0)),M((6,0)),'6 m'),seg(M((0,0)),M((0,30)),dash=True),seg(M((0,0)),M((6,0)),dash=True),length(M((46,0)),M((46,15)),'15 m'),length(M((0,30)),M((31,30)),'31 m'),tick(M((31,15)),M((46,15))),tick(M((31,15)),M((31,30)))]
    else:it += [length(M((0,0)),M((5,0)),'5 cm'),length(M((5,9)),M((14,9)),'9 cm'),length(M((14,0)),M((24,0)),'10 cm'),length(M((24,9)),M((33,9)),'9 cm'),length(M((33,0)),M((38,0)),'5 cm'),length(M((0,0)),M((0,36)),'36 cm'),length(M((0,36)),M((33,36)),'33 cm'),seg(M((33,36)),M((38,36)),dash=True),seg(M((38,36)),M((38,0)),dash=True),length(M((33,36)),M((38,36)),'5 cm')]+[tick(M(a),M(b))for a,b in [((5,0),(5,9)),((5,9),(14,9)),((14,9),(14,0)),((24,0),(24,9)),((24,9),(33,9)),((33,9),(33,0))]]
    f=fig({},it,340,245)
    # Make the working visible: compare with full rectangle and show precisely the pieces removed.
    full=deepcopy(f);full['items'].insert(0,pol([M((0,0)),M((maxx,0)),M((maxx,maxy)),M((0,maxy))],'#E8EFF7'))
    removed=deepcopy(full)
    cuts={
      'a':[[(0,0),(0,24),(5,24)]],
      'b':[[(7,0),(9,0),(9,2)],[(0,4),(0,5),(1,5)]],
      'c':[[(0,0),(6,0),(0,30)],[(31,15),(46,15),(46,30),(31,30)]],
      'd':[[(5,0),(14,0),(14,9),(5,9)],[(24,0),(33,0),(33,9),(24,9)],[(38,0),(38,36),(33,36)]]
    }[name]
    for cut in cuts:removed['items'].insert(1,pol([M(z) for z in cut],'#FFD2D2'))
    if name=='a':figs=[marked(f,edges=[(M((0,0)),M((33,0))),(M((5,24)),M((33,24)))]),f]
    else:figs=[full,removed,f]
    add(2,127,f'Show and Say ({name}): area of composite shape',f'แสดงและอธิบาย ({name}): พื้นที่รูปประกอบ',q+' Dimensions: '+dim+'.',qth+' ขนาด: '+dimth,f,steps,figs)
# p134 composite arrow 12 square, 8 rectangle height, 4 triangle altitude.
P=scaled(dict(A=(0,0),B=(12,0),H=(12,12),I=(0,12),C=(12,2),G=(12,10),D=(18,2),F=(18,10),J=(18,6),E=(22,6)),10,45,33)
f=fig(P,[pol(['A','B','H','I'],'#BBDEFB'),pol(['C','D','F','G'],'#C8E6C9'),pol(['D','E','F'],'#FFE0B2'),seg('C','G',dash=True),seg('D','F',dash=True),seg('J','E',dash=True),ra('J','D','E'),txt(102,86,'144 m²'),txt(242,89,'16 m²')]+label(P),320,200)
add(3,134,'Exercise 5: find length JE','แบบฝึกหัด 5: หาความยาว JE','A polygon is made of a square, rectangle and triangle. The square has area 144 m². CG is 4 m shorter than BH. The triangle has area 16 m². Find JE.','รูปหลายเหลี่ยมประกอบด้วยรูปสี่เหลี่ยมจัตุรัส รูปสี่เหลี่ยมผืนผ้า และรูปสามเหลี่ยม พื้นที่สี่เหลี่ยมจัตุรัส 144 ม.² CG สั้นกว่า BH 4 ม. และสามเหลี่ยมมีพื้นที่ 16 ม.² จงหา JE',f,[('Square side: 144 = 12 × 12. BH = <b>12 m</b>.','ด้านสี่เหลี่ยมจัตุรัส 144 = 12 × 12 ดังนั้น BH = <b>12 ม.</b>'),('CG = 12 − 4 = <b>8 m</b>. DF equals CG because CDFG is a rectangle.','CG = 12 − 4 = <b>8 ม.</b> DF เท่ากับ CG เพราะ CDFG เป็นสี่เหลี่ยมผืนผ้า'),('Triangle area = ½ × 8 × JE = 16 m².','พื้นที่สามเหลี่ยม = ½ × 8 × JE = 16 ม.²'),('JE = 16 ÷ (8 ÷ 2) = 16 ÷ 4 = <b>4 m</b>.','JE = 16 ÷ (8 ÷ 2) = 16 ÷ 4 = <b>4 ม.</b>')],[marked(f,edges=[('B','H')]),marked(f,edges=[('C','G'),('D','F')]),marked(f,edges=[('D','F'),('J','E')]),marked(f,edges=[('J','E')])])
# Write updated data and translations. Unit12 second method retains first method.
def save(uid,d,td):
 for f,ob in [(f'unit{uid}',d),(f'th{uid}',td)]:(root/f'content/{f}.json').write_text(json.dumps(ob,ensure_ascii=False,separators=(',',':')))
save('10',u,th)
u,th=read('12');s=u['sections'];base=s[1]['learn'][1]
f=base['fig'];pics=deepcopy(base['stepFigs'])
remain=deepcopy(pics[-1]);remain['items']=[x for x in remain['items'] if x.get('s') not in ['9 cm','6 cm']]
remain['items'].append(txt(166,223,'8,208 cm³ left',15))
finalpic=deepcopy(pics[-1]);finalpic['items']=[x for x in finalpic['items'] if x.get('s')!='6 cm']
add(1,198,'Emma pours water away: Method 2','เอ็มมาเทน้ำออก: วิธีที่ 2','The same rectangular tank measures 38 cm by 24 cm. Water was 15 cm deep, then 5,472 cm³ was poured away. Find the remaining water height.','ตู้ทรงสี่เหลี่ยมมุมฉากเดิมขนาด 38 ซม. × 24 ซม. น้ำลึก 15 ซม. แล้วเทน้ำออก 5,472 ซม.³ จงหาความสูงของน้ำที่เหลือ',f,[
('Original water volume = 38 × 24 × 15.<br>38 × 24 = 912; 912 × 15 = <b>13,680 cm³</b>.','ปริมาตรน้ำเดิม = 38 × 24 × 15<br>38 × 24 = 912; 912 × 15 = <b>13,680 ซม.³</b>'),
('Remaining volume = 13,680 − 5,472 = <b>8,208 cm³</b>.','ปริมาตรน้ำที่เหลือ = 13,680 − 5,472 = <b>8,208 ซม.³</b>'),
('Water height = remaining volume ÷ base area.<br>8,208 ÷ 912 = <b>9 cm</b>.','ความสูงของน้ำ = ปริมาตรที่เหลือ ÷ พื้นที่ฐาน<br>8,208 ÷ 912 = <b>9 ซม.</b>')],[pics[0],remain,finalpic])
save('12',u,th)
