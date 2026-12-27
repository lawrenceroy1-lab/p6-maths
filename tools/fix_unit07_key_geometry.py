"""Unit 7 precise diagrams verified against teacher-supplied TM6B answer key.
Run against current enriched content, not as a replacement for the base generator.
"""
from copy import deepcopy
from math import sin,cos,tan,radians,sqrt,dist
from pathlib import Path
import json
def poly(p,fill):return dict(t='poly',p=p,fill=fill)
def seg(a,b,**kw):return dict(t='seg',p=[a,b],**kw)
def txt(x,y,s,size=15,**kw):return dict(t='txt',at=[x,y],s=s,size=size,bold=True,color='#193451',halo=True,**kw)
def ra(v,a,b,size=9):return dict(t='ra',v=v,a=a,b=b,size=size)
def ang(v,a,b,s,**kw):return dict(t='ang',v=v,a=a,b=b,s=s,r=18,size=13,**kw)
def tick(a,b):return dict(t='tick',p=[a,b])
def length(a,b,s,**kw):return dict(t='len',p=[a,b],s=s,size=13,**kw)
def pl(p,d):return dict(t='pl',p=p,d=d,size=15)
def fig(pts,items,w=400,h=410):return dict(w=w,h=h,pts=pts,items=items)
def rotate_points(center,points,theta):
    a=radians(theta);x,y=center
    return [[round(x+u*cos(a)-v*sin(a),4),round(y+u*sin(a)+v*cos(a),4)] for u,v in points]
def patch(root):
    p=root/'content/unit07.json'; tp=root/'content/th07.json'
    u=json.loads(p.read_text()); th=json.loads(tp.read_text()); sections=u['sections']
    # p2: book shows interior AND exterior perpendicular heights.
    x=sections[0]['learn'][0]
    x['fig']=fig({},[poly([[45,152],[100,43],[210,152]],'#FAD7C6'),seg([100,43],[100,152],dash=True),ra([100,152],[100,43],[210,152]),
      txt(100,28,'vertex angle',13),txt(69,173,'base',13),txt(131,109,'height',13),txt(46,190,'base angle',12),txt(210,190,'base angle',12),
      poly([[310,43],[365,152],[470,152]],'#D5EAF8'),seg([310,43],[310,152],dash=True),seg([310,152],[365,152],dash=True),ra([310,152],[310,43],[365,152]),txt(310,28,'vertex angle',13),txt(281,106,'height',13),txt(420,173,'base',13),txt(365,190,'base angle',12),txt(470,190,'base angle',12)],500,205)
    newhtml=x['html'].replace('meets the base at a right angle (90°).','meets the base or its extension at a right angle (90°). The height may be inside or outside the triangle.')
    x['html']=newhtml
    th[newhtml]='<p><b>ฐาน</b> คือด้านที่เลือกใช้ในการคำนวณ มักวาดไว้ด้านล่าง แต่เลือกด้านใดเป็นฐานก็ได้ <b>มุมยอด</b> คือมุมตรงข้ามฐาน มุม 2 มุมบนฐานคือ<b>มุมฐาน</b> <b>ความสูง</b> คือเส้นจากจุดยอดที่ตั้งฉากกับฐานหรือส่วนต่อของฐาน (90°) ความสูงอาจอยู่ภายในหรือภายนอกรูปสามเหลี่ยม</p>'
    # p13: a triangle and the three angles placed next to one another as a straight line.
    x=sections[1]['learn'][0]
    base1=[40,140];base2=[170,140];top=[119.6,2.1]
    # Exact geometry for 60/70/50: apex from two rays.
    height=130/(1/tan(radians(60))+1/tan(radians(70)))
    top=[40+height/tan(radians(60)),140-height]
    x['fig']=fig({},[poly([base1,base2,top],'#FFF59D'),ang(top,base1,base2,'50°'),ang(base1,top,base2,'60°'),ang(base2,top,base1,'70°'),
      txt(105,164,'Original triangle',13),dict(t='sector',c=[305,140],r=65,a0=180,a1=230,fill='#F8BBD0'),
      dict(t='sector',c=[305,140],r=65,a0=230,a1=290,fill='#BBDEFB'),
      dict(t='sector',c=[305,140],r=65,a0=290,a1=360,fill='#C8E6C9'),
      seg([230,140],[380,140]),txt(261,120,'50°',13),txt(298,103,'60°',13),txt(346,116,'70°',13),
      txt(305,164,'Straight line = 180°',13),txt(201,86,'→',25)],410,190)
    newhtml='<p>Cut out a paper triangle. Mark its 3 angles. Fold the 3 corners until they meet at one point along a side. They form a <b>straight line</b>.</p><p>A straight line is 180°. So the <b>3 angles of a triangle always add up to 180°</b>.</p>'
    x['html']=newhtml;th[newhtml]='<p>ตัดรูปสามเหลี่ยมจากกระดาษ ทำเครื่องหมายมุม 3 มุม พับมุมทั้ง 3 ให้มาบรรจบกันที่จุดเดียวบนด้านหนึ่ง มุมทั้งสามจะเรียงเป็น<b>เส้นตรง</b></p><p>มุมบนเส้นตรงเท่ากับ 180° ดังนั้น<b>ผลบวกของมุม 3 มุมในรูปสามเหลี่ยมเท่ากับ 180° เสมอ</b></p>'
    # p10: exact rotated geometry for all eight independent examples.
    # Shared scale only within a figure with given side lengths, not between unrelated figures.
    shapes={
      'A':rotate_points((38,38),[(0,0),(94,0),(0,108)],5),
      'B':rotate_points((216,70),[(-93,0),(0,-40),(93,0)],18),
      'C':rotate_points((363,43),[(-22,0),(22,0),(0,sqrt(110**2-22**2))],18),
      'D':rotate_points((47,190),[(0,0),(90,0),(45,45*sqrt(3))],27),
      'E':rotate_points((209,257),[(-98,0),(0,0),(0,70)],-38),
      'F':rotate_points((308,220),[(0,0),(105,0),(52.5,52.5*sqrt(3))],-20),
      'G':[[73,331],[73-56*tan(radians(30)),387],[73,443]],
      'H':rotate_points((343,439),[(-96,0),(0,-72),(0,0)],-15)}
    # Two roomy columns, four rows, with enough clearance for all measurements
    # on a narrow phone screen. The source shapes remain exactly similar.
    for i,(n,arr) in enumerate(shapes.items()):
      lo=[min(p[k] for p in arr) for k in (0,1)]; hi=[max(p[k] for p in arr) for k in (0,1)]
      scale=min(112/max(hi[0]-lo[0],1),112/max(hi[1]-lo[1],1))
      cx=90+(i%2)*180;cy=83+(i//2)*164
      shapes[n]=[[cx+(a[0]-(lo[0]+hi[0])/2)*scale,cy+(a[1]-(lo[1]+hi[1])/2)*scale] for a in arr]
    pts={f'{n}{i}':pt for n,arr in shapes.items() for i,pt in enumerate(arr)}
    colors=dict(A='#FFF59D',B='#D1C4E9',C='#F8BBD0',D='#BBDEFB',E='#FFE0B2',F='#C8E6C9',G='#F8BBD0',H='#D1C4E9')
    items=[poly([f'{n}{i}' for i in range(3)],colors[n]) for n in shapes]
    # Position each letter well inside its polygon, except G which is deliberately narrow.
    labels={n:[sum(p[0] for p in arr)/3,sum(p[1] for p in arr)/3+4] for n,arr in shapes.items()}
    labels={n:[90+(i%2)*180,18+(i//2)*164] for i,n in enumerate(shapes)}
    items += [ra('A0','A1','A2'),tick('B0','B1'),tick('B1','B2'),
      length('C0','C1','6 cm'),length('C2','C0','15 cm'),length('C1','C2','15 cm'),
      ang('D0','D1','D2','60°',lr=20),ang('D1','D0','D2','60°',lr=20),ang('D2','D0','D1','60°',lr=20),ra('E1','E0','E2'),
      tick('F0','F1'),tick('F1','F2'),tick('F2','F0'),
      ang('G0','G1','G2','30°',lr=20),ang('G1','G0','G2','120°',lr=19),ang('G2','G0','G1','30°',lr=20),
      ra('H2','H0','H1'),length('H0','H1','10 cm'),length('H1','H2','6 cm'),length('H2','H0','8 cm')]
    items += [txt(*labels[n],n,18) for n in shapes]
    sections[0]['questions'][8]['fig']=fig(pts,items,360,656)
    # p11: reproduce owl topology with geometrically accurate triangle classes.
    top=[235,137]; L=[111,67]; R=[359,67]; BL=[88,105]; BR=[382,105]
    # B/C equal legs from outer shoulder joint: one side goes to top, other to outer tip.
    # rotate that vector away by 120 degrees so shoulder angle is obtuse.
    def outward(pivot,target,theta):
      dx,dy=target[0]-pivot[0],target[1]-pivot[1]
      return rotate_points(pivot,[(dx,dy)],theta)[0]
    btip=outward(BL,top,-140);ctip=outward(BR,top,140)
    # K, equilateral; D/E right-triangle legs on each side of the owl.
    kw=152; ktop=210; ky=ktop+kw*sqrt(3)/2
    kL=[235-kw/2,ktop];kR=[235+kw/2,ktop];kP=[235,ky]
    d0=[104,113];d1=[104,ky];e0=[366,113];e1=[366,ky]
    # F and G: equal arms on a 110-degree angle (same mirror shape).
    f0=[153,177]; f1=outward(f0,[153+48,177],-110);f2=[201,177]
    # Rotate F's final two points as a group to slope downward-right, mirroring the source.
    F=rotate_points(f0,[(0,0),(f1[0]-f0[0],f1[1]-f0[1]),(48,0)],5)
    G=[[470-a[0],a[1]] for a in F]
    H=[[214,137],[256,137],[235,210]]
    owl={'A':[L,R,top],'B':[btip,BL,top],'C':[ctip,BR,top],'D':[d0,d1,kP],'E':[e0,e1,kP],'F':F,'G':G,'H':H,'K':[kL,kR,kP]}
    items=[poly([[120,107],[350,107],kR,kL],'#C8E6C9')]
    for n in ['D','E','K','A','B','C','F','G','H']: items.append(poly(owl[n],dict(A='#FFF59D',B='#F8BBD0',C='#F8BBD0',D='#FFE0B2',E='#BBDEFB',F='#D1C4E9',G='#D1C4E9',H='#D1C4E9',K='#C8E6C9')[n]))
    items += [ra(d1,d0,kP),ra(e1,e0,kP)]
    for n,arr in owl.items():items.append(txt(sum(a[0] for a in arr)/3,sum(a[1] for a in arr)/3+5,n,18))
    owlf=fig({},items,470,360)
    sections[0]['questions'][9]['fig']=owlf
    sections[0]['questions'][10]['fig']=deepcopy(owlf)
    # p18 exercise 3: model exact 26/64 right triangle and perpendicular QS.
    Q=[230,220]; R=[135,220]; P=[230,220-95*tan(radians(64))]
    rp=[P[0]-R[0],P[1]-R[1]]
    t=((Q[0]-R[0])*rp[0]+(Q[1]-R[1])*rp[1])/(rp[0]**2+rp[1]**2)
    S=[R[0]+t*rp[0],R[1]+t*rp[1]]
    q=sections[1]['questions'][11];q['fig']['pts']={n:[round(x,4) for x in z] for n,z in dict(P=P,Q=Q,R=R,S=S).items()};q['fig']['h']=250
    for it in q['fig']['items']:
      if it.get('t')=='ang' and it.get('s') in ('c','d','26°'):it.pop('s',None)
    q['fig']['items'] += [txt(153,204,'c',13),txt(190,212,'26°',13),txt(220,70,'d',13)]
    # p15 example: include the given 26 degree angle in the question, as in the book.
    x=sections[1]['learn'][9];new=x['html'].replace('and ∠ADC = 48°.','∠ADC = 48° and ∠ABC = 26°.')
    th[new]='<p>BCD เป็นเส้นตรง ∠DAC = 72°, ∠ADC = 48° และ ∠ABC = 26° จงหา ∠x</p><p>กด <b>ดูขั้นตอนที่ 1</b> เพื่อดูวิธีทำ</p>';x['html']=new
    # p21 show square grids inside all coloured drawing steps.
    for x in sections[2]['learn'][:2]:
      for f in [x.get('fig')]+x.get('stepFigs',[]):
        if f and any(y['t']=='grid' for y in f.get('items',[])):
          for y in f['items']:
            if y['t']=='poly' and str(y.get('fill','')).startswith('#') and len(y['fill'])==7:y['fill']+='88'
    # p28 key: AB vertical and CD horizontal both diameters. EF is a chord.
    circ={'O':[160,120],'A':[160,30],'B':[160,210],'C':[70,120],'D':[250,120],
        'E':[183.2937,33.0667],'F':[247.9558,100.4932]}
    # use exact circumference coordinates
    circ['E']=[160+90*cos(radians(-75)),120+90*sin(radians(-75))]
    circ['F']=[160+90*cos(radians(-15)),120+90*sin(radians(-15))]
    citems=[dict(t='circle',c='O',r=90,fill='#D9ECFA'),seg('A','B',color='#2E7D32',width=3),
      seg('C','O',color='#305CA0',width=2.5),seg('O','D',color='#D32F2F',width=3),
      seg('E','F',color='#EF6C00',width=3),dict(t='dot',p='O'),
      pl('A',[0,-10]),pl('B',[0,16]),pl('C',[-12,2]),pl('D',[12,2]),pl('O',[10,17]),pl('E',[9,-9]),pl('F',[12,-6]),
      txt(67,16,'circumference',13),seg([83,21],[96.4,56.4],width=1.5)]
    cf=fig(circ,citems,320,245)
    sections[3]['learn'][0]['fig']=deepcopy(cf)
    x=sections[3]['learn'][1];x['fig']=deepcopy(cf)
    english=[
      'Find the centre <b>O</b>. A diameter must go through O.',
      '<b>AB</b> joins 2 points on the edge through O. AB is a <b>diameter</b>.',
      '<b>OD</b> joins O to the edge. OD is a <b>radius</b>. One radius, two <b>radii</b>.',
      '<b>CD</b> also joins 2 points on the edge and goes <b>through O</b>. CD is a <b>diameter</b>.',
      'The diameter is the <b>longest chord</b> of a circle. CD and AB have equal lengths. EF is shorter because it does not pass through O.',
      '<b>Answer</b><br><b>Yes.</b> CD passes through the centre O, so it is a <b>diameter</b>.<br>AB is also a diameter and OD is a radius.'
    ]
    thai=[
      'หาจุดศูนย์กลาง <b>O</b> เส้นผ่านศูนย์กลางต้องผ่านจุด O',
      '<b>AB</b> เชื่อม 2 จุดบนเส้นรอบวงผ่าน O ดังนั้น AB เป็น<b>เส้นผ่านศูนย์กลาง</b>',
      '<b>OD</b> เชื่อม O ไปยังเส้นรอบวง OD เป็น<b>รัศมี</b> รัศมีหนึ่งเส้นคือ radius หลายเส้นคือ <b>radii</b>',
      '<b>CD</b> เชื่อม 2 จุดบนเส้นรอบวงและ<b>ผ่าน O</b> ดังนั้น CD เป็น<b>เส้นผ่านศูนย์กลาง</b>',
      'เส้นผ่านศูนย์กลางเป็น<b>คอร์ดที่ยาวที่สุด</b>ของวงกลม CD และ AB ยาวเท่ากัน EF สั้นกว่าเพราะไม่ผ่าน O',
      '<b>คำตอบ</b><br><b>ใช่</b> CD ผ่านจุดศูนย์กลาง O จึงเป็น<b>เส้นผ่านศูนย์กลาง</b><br>AB ก็เป็นเส้นผ่านศูนย์กลาง และ OD เป็นรัศมี'
    ]
    x['steps']=english;th.update(zip(english,thai))
    x['stepFigs']=[]
    for pairs in [[],[('A','B')],[('O','D')],[('C','D')],[('A','B'),('C','D'),('E','F')],[('C','D')]]:
      step=deepcopy(cf)
      for a,b in pairs:step['items'].insert(1,seg(a,b,color='#FFB74D',width=10))
      if not pairs:step['items'].append(dict(t='circle',c='O',r=12,fill='none',color='#FFB74D',width=3))
      x['stepFigs'].append(step)
    # p42 genuine performance task from the key. Add learning-only, preserving old IDs.
    W=[55,50];Y=[275,50];X=[W[0]+154*cos(radians(75)),W[1]+154*sin(radians(75))]
    pts=dict(W=W,Y=Y,X=X)
    initial=fig(pts,[seg('W','Y'),length('W','Y','10 cm',off=-12),pl('W',[-11,-8]),pl('Y',[11,-8])],330,245)
    stage2=deepcopy(initial);stage2['items'] += [seg('W','X',dash=True),ang('W','Y','X','75°',lr=23)]
    stage3=deepcopy(stage2);stage3['items'][-2]=seg('W','X');stage3['items'] += [length('W','X','7 cm',off=14),pl('X',[0,17])]
    stage4=deepcopy(stage3);stage4['items'].insert(0,poly(['W','Y','X'],'#DCEFCB'))
    new=dict(tag='Activity',title='Performance Task: draw triangle WXY (p.42)',page=42,
      html='<p>WY = 10 cm, WX = 7 cm, and ∠XWY = 75°. Draw triangle WXY using your ruler and protractor.</p>',
      fig=initial,steps=['Draw the given line WY = <b>10 cm</b>.','Place your protractor at W. Draw a ray making <b>75°</b> with WY.','Measure <b>7 cm</b> along this ray from W. Mark X.','Join X to Y. Triangle WXY is complete. Check WY = 10 cm, WX = 7 cm and ∠XWY = 75°.'],stepFigs=[initial,stage2,stage3,stage4])
    th[new['title']]='ภาระงานปฏิบัติ: วาดรูปสามเหลี่ยม WXY (หน้า 42)'
    th[new['html']]='<p>WY = 10 ซม., WX = 7 ซม. และ ∠XWY = 75° จงวาดรูปสามเหลี่ยม WXY โดยใช้ไม้บรรทัดและไม้โปรแทรกเตอร์</p>'
    for key,val in zip(new['steps'],['ลากเส้น WY ที่กำหนดให้ยาว <b>10 ซม.</b>','วางไม้โปรแทรกเตอร์ที่ W ลากรังสีทำมุม <b>75°</b> กับ WY','วัดระยะ <b>7 ซม.</b> ตามรังสีจาก W ทำเครื่องหมาย X','ลากเส้นเชื่อม X กับ Y ได้รูปสามเหลี่ยม WXY ตรวจสอบว่า WY = 10 ซม., WX = 7 ซม. และ ∠XWY = 75°']):th[key]=val
    if not any(a['title']==new['title'] for a in sections[5]['learn']):sections[5]['learn'].append(new)
    # p16 printed Pair and Share: three marked-angle problems. Original key leaves
    # them open for partners; we derive the values without adding scored questions.
    def add_learn(sec,card,title_th,html_th,steps_th=()):
      th[card['title']]=title_th;th[card['html']]=html_th
      th.update(zip(card.get('steps',[]),steps_th))
      if not any(a['title']==card['title'] for a in sections[sec]['learn']):sections[sec]['learn'].append(card)
    # PQR: equal PR/PQ, apex 120 degrees.
    R=[50,140];Q=[270,140];P=[160,140-110*tan(radians(30))]
    pfig=fig(dict(P=P,R=R,Q=Q),[poly(['P','R','Q'],'#D1C4E9'),tick('P','R'),tick('P','Q'),ang('P','R','Q','120°'),ang('R','P','Q','a'),pl('P',[0,-9]),pl('R',[-11,11]),pl('Q',[11,11])],320,185)
    pst=[deepcopy(pfig) for _ in range(2)];pst[0]['items'].insert(1,seg('P','R',color='#FFB74D',width=8));pst[0]['items'].insert(2,seg('P','Q',color='#FFB74D',width=8))
    pst[1]['items']=[dict(it,s='30°') if it.get('t')=='ang' and it.get('s')=='a' else it for it in pst[1]['items']]
    add_learn(1,dict(tag='Activity',title='Pair and Share: find angle a (p.16)',page=16,html='<p>PQR is isosceles. PR = PQ and ∠P = 120°. Find ∠a at R.</p>',fig=pfig,steps=['The angles at R and Q are equal. Their sum is 180° − 120° = <b>60°</b>.','Divide by 2: 60° ÷ 2 = <b>30°</b>.'],stepFigs=pst),
      'จับคู่และอธิบาย: หามุม a (หน้า 16)','<p>PQR เป็นสามเหลี่ยมหน้าจั่ว PR = PQ และ ∠P = 120° จงหา ∠a ที่ R</p>',
      ['มุมที่ R และ Q เท่ากัน ผลรวมคือ 180° − 120° = <b>60°</b>','หารด้วย 2: 60° ÷ 2 = <b>30°</b>'])
    # STU: SU = UT; ∠S = ∠T = 28°, therefore angle U is 124°.
    U=[125,160];T=[265,160];S=[125+140*cos(radians(236)),160+140*sin(radians(236))]
    sfig=fig(dict(S=S,U=U,T=T),[poly(['S','U','T'],'#FFE0B2'),tick('S','U'),tick('U','T'),ang('S','U','T','28°'),ang('U','S','T','b'),pl('S',[-11,-7]),pl('U',[0,15]),pl('T',[11,9])],320,195)
    sst=[deepcopy(sfig) for _ in range(2)];sst[0]['items'].append(ang('T','S','U','28°'));sst[1]['items'].append(ang('T','S','U','28°'))
    sst[1]['items']=[dict(it,s='124°') if it.get('t')=='ang' and it.get('s')=='b' else it for it in sst[1]['items']]
    add_learn(1,dict(tag='Activity',title='Pair and Share: find angle b (p.16)',page=16,html='<p>STU is isosceles. SU = UT and ∠S = 28°. Find ∠b at U.</p>',fig=sfig,steps=['The equal sides SU and UT give equal angles at T and S. So ∠T = <b>28°</b>.','Add the known angles: 28° + 28° = 56°. Then 180° − 56° = <b>124°</b>.'],stepFigs=sst),
      'จับคู่และอธิบาย: หามุม b (หน้า 16)','<p>STU เป็นสามเหลี่ยมหน้าจั่ว SU = UT และ ∠S = 28° จงหา ∠b ที่ U</p>',
      ['ด้าน SU และ UT เท่ากัน มุมที่ T และ S จึงเท่ากัน ดังนั้น ∠T = <b>28°</b>','บวกมุมที่ทราบ 28° + 28° = 56° แล้ว 180° − 56° = <b>124°</b>'])
    # ABC isosceles AC = CB, BCD straight. At A and B 35°, interior C 110°, exterior x 70°.
    A=[70,35];D=[70,190];C=[70+155/tan(radians(70)),190];B=[C[0]+dist(A,C),190]
    xfig=fig(dict(A=A,D=D,C=C,B=B),[poly(['A','D','B'],'#C8E6C9'),seg('A','C'),tick('A','C'),tick('C','B'),ra('D','A','C'),ang('A','C','B','35°'),ang('C','D','A','x'),pl('A',[-9,-8]),pl('D',[-9,12]),pl('C',[0,15]),pl('B',[10,10])],330,225)
    xst=[deepcopy(xfig) for _ in range(3)]
    xst[0]['items'].append(ang('B','A','C','35°'))
    xst[1]['items'].append(ang('C','A','B','110°'))
    xst[2]['items']=[dict(it,s='70°') if it.get('t')=='ang' and it.get('s')=='x' else it for it in xst[2]['items']]
    add_learn(1,dict(tag='Activity',title='Pair and Share: find angle x (p.16)',page=16,html='<p>BCD is a straight line. ABC is isosceles, AC = CB, and ∠CAB = 35°. Find the exterior angle x at C.</p>',fig=xfig,steps=['AC = CB, so the opposite angles are equal. ∠ABC = <b>35°</b>.','∠ACB = 180° − 35° − 35° = <b>110°</b>.','Angles on the straight line BCD total 180°. x = 180° − 110° = <b>70°</b>.'],stepFigs=xst),
      'จับคู่และอธิบาย: หามุม x (หน้า 16)','<p>BCD เป็นเส้นตรง ABC เป็นสามเหลี่ยมหน้าจั่ว AC = CB และ ∠CAB = 35° จงหามุมภายนอก x ที่ C</p>',
      ['AC = CB ดังนั้นมุมตรงข้ามด้านเท่ากันจึงเท่ากัน ∠ABC = <b>35°</b>','∠ACB = 180° − 35° − 35° = <b>110°</b>','มุมบนเส้นตรง BCD รวมกันได้ 180° ดังนั้น x = 180° − 110° = <b>70°</b>'])
    # Geometry invariants.
    assert abs(dist(shapes['D'][0],shapes['D'][1])-dist(shapes['D'][2],shapes['D'][1]))<.001
    assert abs(dist(shapes['B'][0],shapes['B'][1])-dist(shapes['B'][2],shapes['B'][1]))<.001
    pp,ss,qq=[q['fig']['pts'][k] for k in ('P','S','Q')]
    assert abs(dist(pp,ss)**2+dist(ss,qq)**2-dist(pp,qq)**2)<.05
    assert abs(dist(circ['C'],circ['D'])-2*dist(circ['O'],circ['D']))<.001
    assert abs(dist(W,Y)/dist(W,X)-10/7)<.00001
    p.write_text(json.dumps(u,ensure_ascii=False,separators=(',',':')))
    tp.write_text(json.dumps(th,ensure_ascii=False,separators=(',',':')))
if __name__=='__main__':patch(Path(__file__).resolve().parent.parent)
