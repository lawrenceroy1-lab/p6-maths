// Original worked examples for the Learn tab only. Each image is drawn from exact geometry.
// Each picture highlights only the quantity being used in that step.
const Worked = (() => {
  const N = "#17355a", B = "#1263ab", P = "#a02361", G = "#087a67", Y = "#8a4a08", fade = "#b7c6da";
  const water = "#b8e3ff", pink = "#ffd9ea", mint = "#d4f2e9", amber = "#ffe6b9";
  const text = (x,y,s,c=N,size=21) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="${size}" font-weight="750" fill="${c}">${s}</text>`;
  const line = (x,y,X,Y,c=N,w=3,d="") => `<path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${d?' stroke-dasharray="'+d+'"':''}/>`;
  const rect = (x,y,w,h,fill="none",stroke=N,sw=2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const poly = (p,fill="none",stroke=N,sw=2) => `<polygon points="${p}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  const dot = (x,y,c=N,r=3.8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const circle = (x,y,r,f="none",c=N,w=2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
  const eq = (a,c=N) => text(210,174,a,c,24);
  const bar = (x,y,parts,shade,w=300,h=46) => Array.from({length:parts},(_,i)=>rect(x+w*i/parts,y,w/parts,h,shade.includes(i)?water:"#fff",B)).join("");
  const frac = (x,y,n,d,c=N) => text(x,y-12,n,c,21)+line(x-13,y,x+13,y,c,2)+text(x,y+15,d,c,21);
  const slot = (en,th,diagram,alt,altTh) => ({en,th,diagram,alt,altTh});
  const ex = (title,thai,question,questionTh,...steps) => ({title,thai,question,questionTh,steps});

  const missing = k => {
    // Equal-length sides make the 65°, 65°, 50° triangle exact.
    const h=80*Math.tan(65*Math.PI/180); // scale the base and height together below
    const ratio=.67, x=210, y=141, r=80*ratio, yy=y-h*ratio;
    const a=(65*Math.PI/180), o=23, L=x-r, R=x+r;
    const arc = (d,c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="3"/>`;
    return poly(`${L},${y} ${x},${yy} ${R},${y}`,"#f5f9ff")
      +arc(`M${L+o} ${y} A${o} ${o} 0 0 0 ${L+o*Math.cos(a)} ${y-o*Math.sin(a)}`,B)
      +arc(`M${R-o} ${y} A${o} ${o} 0 0 1 ${R-o*Math.cos(a)} ${y-o*Math.sin(a)}`,B)
      +text(114,136,"65°",B)+text(306,136,"65°",B)+text(210,yy+30,k===3?"50°":"?",P)
      +(k===1?eq("180°"):eq(k===2?"65° + 65° = 130°":"180° − 130° = 50°",P));
  };
  const circleParts = k => circle(210,82,63,k===3?water:"none",k===2?P:N,k===2?5:2)
    +(k===0?line(210,82,273,82,B,5)+text(244,65,"6 cm",B,17):"")
    +(k===1?line(147,82,273,82,B,5)+text(210,61,"12 cm",B):"")
    +dot(210,82)+ (k===0?eq("r = 6 cm",B):k===1?eq("d = 2 × 6 = 12 cm",B):"");
  const isoTile = (x,y,s,top="#d4f2e9",front="#b5dfd4",side="#99ccbd") => {
    let a=s*.44,b=s*.27;
    return poly(`${x},${y} ${x+s},${y} ${x+s+a},${y-b} ${x+a},${y-b}`,top)
      +poly(`${x},${y} ${x+s},${y} ${x+s},${y+s} ${x},${y+s}`,front)
      +poly(`${x+s},${y} ${x+s+a},${y-b} ${x+s+a},${y+s-b} ${x+s},${y+s}`,side);
  };
  const cubePlane = (startX,startY,cols,rows,layers,s) => {
    let inn="";
    for(let z=0;z<layers;z++) for(let y=rows-1;y>=0;y--) for(let x=0;x<cols;x++) inn+=isoTile(startX+s*x+s*.44*y,startY-s*.27*y-s*z,s);
    return inn;
  };
  const net = (count=6) => [[1,0],[0,1],[1,1],[2,1],[3,1],[1,2]].slice(0,count).map(([x,y],i)=>rect(113+46*x,13+46*y,46,46,["#d4f2e9",water,pink,water,pink,"#d4f2e9"][i],N,2)).join("");
  const track = k => {
    const L=[132,119], R=[288,119], x=(6*6+8*8-7*7)/(2*8), A=[132+x*19.5,119-Math.sqrt(6*6-x*x)*19.5];
    return poly(`${L} ${R} ${A}`,"#f8fbff")
      +line(...L,...R,k>=1?B:fade,k>=1?4:2)
      +line(...R,...A,k>=2?B:fade,k>=2?4:2)
      +line(...A,...L,k>=3?B:fade,k>=3?4:2)
      +text(208,137,"8 cm",B,17)+text(265,55,"7 cm",B,17)+text(141,55,"6 cm",B,17)
      +eq(k<2?"8 cm":k===2?"8 + 7 = 15 cm":"8 + 7 + 6 = 21 cm",B);
  };
  const tri = (k,out=false) => {
    const x=110,y=129,w=176,h=88, v=out?72:176;
    const pts=out?`${x},${y} ${x+w},${y} ${v},${y-h}`:`${x},${y} ${x+w},${y} ${v},${y-h}`;
    return (k===3&&!out?rect(x,y-h,w,h,"none",fade,2):"")+poly(pts,k===3?mint:"#f5f9ff")
      +line(x,y,x+w,y,B,5)+text(x+w/2,149,"8 cm",B,17)
      +(k>=2?(out?line(v,y,x,y,G,2,"5 5"):"")+line(v,y,v,y-h,G,4,"6 5")
        +`<path d="M${v} ${y-11} h11 v11" fill="none" stroke="${G}" stroke-width="2.5"/>`
        +text(v+(out?-29:28),y-h/2,"4 cm",G,16):"")
      +(k===3?eq("8 × 4 ÷ 2 = 16 cm²",G):"");
  };
  const split = (k,perim=false) => {
    const x=126,y=22,w=160,h=112; // exact 10 by 7, with 4 by 3 lower-right removed
    const p=`${x},${y} ${x+w},${y} ${x+w},${y+64} ${x+96},${y+64} ${x+96},${y+h} ${x},${y+h}`;
    const lit=k>1;
    return poly(p,perim?"#fff":mint,perim?P:N,perim&&lit?5:2)
      +(k>1&&!perim?rect(x+96,y+64,64,48,pink,P,2):"")
      +text(x+w/2,y-9,"10 cm",B,15)+text(x-31,y+h/2,"7 cm",B,15)
      +(lit?text(x+w+28,y+88,"3 cm",P,15)+text(x+128,y+127,"4 cm",P,15):"")
      +(k===3?eq(perim?"10 + 4 + 4 + 3 + 6 + 7 = 34 cm":"70 − 12 = 58 cm²",perim?P:G):"");
  };
  const radiusCalc = (k,area) => circle(208,83,62,k>1&&area?water:"none",k>1&&!area?P:N,k>1&&!area?5:2)
      +(k===1?line(146,83,270,83,B,4)+text(208,60,"10 cm",B):line(208,83,270,83,B,4)+text(244,64,"5 cm",B,17))
      +dot(208,83)+(k===2?eq("10 ÷ 2 = 5 cm",B):k===3?eq(area?"3.14 × 5 × 5 = 78.5 cm²":"3.14 × 10 = 31.4 cm",area?G:P):"");
  const tank = k => {
    const x=115,y=29,w=190,h=110; // on-screen view shows the front cross-section only
    const fill=k===1?66:k===2?66:77;
    return rect(x,y,w,h,"#f8fbff",N,3)
      +rect(x,y+h-fill,w,fill,water,B,2)
      +line(x,y+h-66,x+w,y+h-66,P,2,"5 5")
      +(k===1?text(x-31,102,"6 cm",B,16):k===3?text(x-33,99,"7 cm",B,16):"")
      +text(210,150,"20 cm",B,16)+(k===1?"":eq(k===2?"20 × 10 = 200 cm²":"200 × 1 = 200 cm³",G));
  };
  const sticks = (x,y,n) => {
    let p="";
    for(let i=0;i<n;i++){let z=x+i*34;p+=line(z,y,z+34,y,B,4)+line(z,y+34,z+34,y+34,B,4)+line(z,y,z,y+34,B,4);}
    return p+line(x+n*34,y,x+n*34,y+34,n>1?P:B,4);
  };
  const pie = (k, x=210, y=81, r=62) => circle(x,y,r,"#f8fbff")
    +`<path d="M${x} ${y}L${x} ${y-r} A${r} ${r} 0 0 1 ${x+r} ${y}Z" fill="${water}" stroke="${B}" stroke-width="2"/>`
    +line(x-r,y,x+r,y,N,2)+line(x,y-r,x,y+r,N,2)
    +(k===1?eq("24"):k===2?frac(x,165,1,4,B):eq("24 ÷ 4 = 6",B));
  const fraction = k => {
    const mul = k===1?[]:[0,1,2,3];
    return bar(54,26,6,mul,312,44)+line(158,26,158,70,N,4)+line(262,26,262,70,N,4)
      +(k===3?Array.from({length:7},(_,i)=>line(54+i*52,83,54+i*52,133,fade,2)).join("")+bar(54,87,6,[0,1],312,43):"")
      +(k===1?line(54,82,366,82,N,2)+line(54,76,54,88,N,2)+line(366,76,366,88,N,2):k===2?frac(210,148,2,3,B):frac(210,165,1,3,G));
  };
  const right = k => poly("153,135 153,36 252,135","#f8fbff")
    +(k>0?line(153,36,153,135,B,5)+line(153,135,252,135,B,5)
      +line(145,85,160,85,B,2)+line(202,128,202,143,B,2):"")
    +(k!==1?`<path d="M153 117 h18 v18" fill="none" stroke="${P}" stroke-width="4"/>`: "")
    +(k===2?eq("90° • 2 equal sides",P):k===1?eq("2 equal sides",B):eq("90°",P));
  const types = ex("One triangle, two names","สามเหลี่ยมรูปเดียวเรียกได้สองชื่อ","Can a triangle be right-angled and isosceles?","สามเหลี่ยมหนึ่งรูปเป็นทั้งสามเหลี่ยมมุมฉากและสามเหลี่ยมหน้าจั่วได้ไหม",
    slot("Look at the little square in the corner. It marks 90°, so this is a right-angled triangle.","ดูสี่เหลี่ยมเล็กตรงมุม เครื่องหมายนี้แสดงมุม 90° จึงเป็นสามเหลี่ยมมุมฉาก",right(0),"A square marks the 90-degree angle","สี่เหลี่ยมเล็กแสดงมุม 90 องศา"),
    slot("Now compare the two blue sides. One matching tick on each means they are equal, so the triangle is isosceles.","เปรียบเทียบด้านสีน้ำเงินสองด้าน ขีดเหมือนกันด้านละหนึ่งขีดแสดงว่ายาวเท่ากัน จึงเป็นสามเหลี่ยมหน้าจั่ว",right(1),"One tick on each of two equal sides","ด้านที่ยาวเท่ากันมีขีดด้านละหนึ่งขีด"),
    slot("Both names fit. Right-angled tells you about an angle; isosceles tells you about two sides.","ใช้ได้ทั้งสองชื่อ มุมฉากบอกชนิดของมุม ส่วนหน้าจั่วบอกว่าด้านสองด้านยาวเท่ากัน",right(2),"Both the right angle and the equal sides are marked","แสดงทั้งมุมฉากและด้านที่ยาวเท่ากัน"));
  const angle = ex("Find a missing angle","หามุมที่ไม่ทราบค่า","A triangle has two angles of 65°. Find the third angle.","รูปสามเหลี่ยมมีมุมขนาด 65° สองมุม จงหามุมที่สาม",
    slot("Start with 180°. That is the total inside every triangle.","เริ่มจาก 180° ซึ่งเป็นผลรวมของมุมภายในรูปสามเหลี่ยมทุกแบบ",missing(1),"Two 65° angles and one unknown angle","มุม 65° สองมุม และมุมที่ยังไม่ทราบ"),
    slot("Add the two angles you know: 65° + 65° = 130°.","บวกมุมที่ทราบทั้งสองมุม: 65° + 65° = 130°",missing(2),"The two known angles add to 130°","มุมที่ทราบทั้งสองรวมกันได้ 130°"),
    slot("Subtract 130° from 180°. The last angle is 50°. Check: 65° + 65° + 50° = 180°.","นำ 130° ไปลบออกจาก 180° มุมสุดท้ายคือ 50° ตรวจคำตอบ: 65° + 65° + 50° = 180°",missing(3),"The unknown angle is 50°","มุมที่ไม่ทราบมีค่า 50°"));
  const parts = ex("Radius or diameter?","รัศมีหรือเส้นผ่านศูนย์กลาง","A circle has a radius of 6 cm. Find the diameter.","วงกลมมีรัศมี 6 ซม. จงหาเส้นผ่านศูนย์กลาง",
    slot("Trace the blue segment. It goes from the centre dot to the edge. That is one radius.","ดูเส้นสีน้ำเงิน จากจุดศูนย์กลางไปถึงขอบวงกลม เส้นนี้คือรัศมีหนึ่งเส้น",circleParts(0),"A 6 cm radius runs from centre to edge","รัศมี 6 ซม. จากจุดศูนย์กลางถึงขอบ"),
    slot("Across the whole circle through the centre is two radii. Double 6 cm to get 12 cm.","เส้นพาดผ่านจุดศูนย์กลางจากขอบถึงขอบยาวเท่ากับรัศมีสองเส้น นำ 6 ซม. คูณ 2 ได้ 12 ซม.",circleParts(1),"Diameter runs through the centre and is 12 cm","เส้นผ่านศูนย์กลางยาว 12 ซม."),
    slot("Check: the centre must be on the line. A line from edge to edge that misses the centre is not a diameter.","ตรวจสอบ: เส้นต้องผ่านจุดศูนย์กลาง ถ้าขอบถึงขอบแต่ไม่ผ่านจุดศูนย์กลาง จะไม่ใช่เส้นผ่านศูนย์กลาง",circle(210,82,63)+dot(210,82)+line(210-Math.sqrt(63*63-38*38),44,210+Math.sqrt(63*63-38*38),44,P,5)+text(210,27,"?",P),"A chord above the centre misses the dot","คอร์ดอยู่เหนือจุดศูนย์กลางและไม่ผ่านจุด"));
  const solid = ex("Face, edge or vertex?","หน้า สัน หรือจุดยอด","Point to one face, one edge and one vertex on a cube.","ชี้หน้าหนึ่งหน้า สันหนึ่งสัน และจุดยอดหนึ่งจุดของลูกบาศก์",
    slot("A face is a flat surface. Trace the whole blue square.","หน้าคือพื้นผิวแบน ลากนิ้วรอบสี่เหลี่ยมสีน้ำเงินทั้งหน้า",isoTile(155,65,95,mint,water,mint),"The front square face is blue","หน้าสี่เหลี่ยมด้านหน้าเป็นสีน้ำเงิน"),
    slot("An edge is where two faces meet. Follow the pink line, not the whole face.","สันคือแนวที่หน้าสองหน้ามาบรรจบกัน ดูเส้นสีชมพู ไม่ใช่ทั้งหน้า",isoTile(155,65,95)+line(250,65,250,160,P,6),"A pink edge joins two faces","สันสีชมพูเป็นแนวที่หน้าสองหน้ามาบรรจบกัน"),
    slot("A vertex is a corner point. The pink dot marks one vertex, where three edges meet.","จุดยอดคือจุดที่มุม จุดสีชมพูคือจุดยอดหนึ่งจุดที่สันสามสันมาบรรจบกัน",isoTile(155,65,95)+dot(250,65,P,8),"A dot marks one corner point","จุดสีชมพูแสดงจุดยอดหนึ่งจุด"));
  const folds = ex("From flat net to cube","จากรูปคลี่สู่ลูกบาศก์","Which flat arrangement can fold into a cube?","ต้องจัดแผ่นสี่เหลี่ยมอย่างไรจึงพับเป็นลูกบาศก์ได้",
    slot("Count six equal squares. Four lie in one row. The other two touch the same square above and below.","นับสี่เหลี่ยมจัตุรัสขนาดเท่ากันหกแผ่น สี่แผ่นอยู่ในแถวเดียวกัน อีกสองแผ่นติดอยู่ด้านบนและล่างของแผ่นเดียวกัน",net(),"Six linked squares, with four squares in a row","สี่เหลี่ยมหกแผ่นติดกัน มีสี่แผ่นเรียงแถวเดียว"),
    slot("Keep the pink square flat as a base. Fold the squares directly above, below, left and right of it upwards.","ให้แผ่นสีชมพูตรงกลางเป็นฐาน แล้วพับแผ่นที่ติดกับฐานด้านบน ล่าง ซ้าย และขวาขึ้น",net(6)+rect(159,59,46,46,"none",P,5)+[[182,36],[136,82],[228,82],[182,128]].map(([x,y])=>dot(x,y,B,7)).join(""),"Four dots mark the squares directly beside the base","จุดสี่จุดแสดงแผ่นที่ติดกับฐาน"),
    slot("The last square closes the cube. Check: every face has a place and none overlap.","พับแผ่นสุดท้ายปิดลูกบาศก์ ตรวจว่าทุกหน้ามีตำแหน่งและไม่มีหน้าซ้อนกัน",isoTile(145,64,100,water,mint,pink),"The folded cube has square faces","ลูกบาศก์ที่พับแล้วมีหน้าเป็นสี่เหลี่ยมจัตุรัส"));
  const perimeter = ex("Trace the outside","ลากนิ้วตามขอบนอก","A triangle has sides of 8 cm, 7 cm and 6 cm. Find its perimeter.","รูปสามเหลี่ยมมีด้านยาว 8, 7 และ 6 ซม. จงหาความยาวรอบรูป",
    slot("Start on the 8 cm side. Perimeter means the distance all the way round.","เริ่มที่ด้าน 8 ซม. ความยาวรอบรูปคือระยะทางครบหนึ่งรอบ",track(1),"First side highlighted: 8 cm","ด้านแรกที่เน้นยาว 8 ซม."),
    slot("Follow the next side and add 7 cm. You have gone 15 cm so far.","ตามไปด้านถัดไปแล้วบวก 7 ซม. ตอนนี้รวมได้ 15 ซม.",track(2),"Two sides total 15 cm","สองด้านรวมกันยาว 15 ซม."),
    slot("Add the final 6 cm to get 21 cm. You are back at the start, so stop.","บวกด้านสุดท้าย 6 ซม. ได้ 21 ซม. เมื่อกลับมาที่จุดเริ่มต้นแล้วให้หยุด",track(3),"All three outer sides total 21 cm","ความยาวรอบนอกทั้งสามด้านรวม 21 ซม."));
  const area = (out=false) => ex(out?"Height can be outside":"Use the perpendicular height",out?"ส่วนสูงอาจอยู่นอกรูป":"ใช้ส่วนสูงที่ตั้งฉาก","Find the area: base 8 cm, perpendicular height 4 cm.","หาพื้นที่ เมื่อฐานยาว 8 ซม. และส่วนสูงตั้งฉากยาว 4 ซม.",
    slot("Find the base first. For this triangle, use the blue 8 cm side.","หาฐานก่อน รูปนี้ใช้ด้านสีน้ำเงินยาว 8 ซม. เป็นฐาน",tri(1,out),"The blue 8 cm segment is the base","เส้นสีน้ำเงินยาว 8 ซม. คือฐาน"),
    slot(out?"Extend the base past the triangle. The dashed height meets that line at 90°.":"Find the green dashed height. It makes a 90° angle with the base. Do not use the sloping side.",out?"ต่อแนวฐานออกไปนอกรูปสามเหลี่ยม เส้นประที่แสดงส่วนสูงตัดกับแนวฐานเป็นมุม 90°":"ดูเส้นประสีเขียวซึ่งเป็นส่วนสูง เส้นนี้ทำมุม 90° กับฐาน อย่าใช้ด้านเอียง",tri(2,out),"The 4 cm dashed height is perpendicular to the base line","ส่วนสูงเส้นประยาว 4 ซม. ตั้งฉากกับแนวฐาน"),
    slot("Multiply base × height, then divide by 2. Area = 16 cm². The answer counts square centimetres.","คูณฐาน × ส่วนสูง แล้วหารด้วย 2 พื้นที่เท่ากับ 16 ตร.ซม. คำตอบใช้หน่วยตารางเซนติเมตร",tri(3,out),"Eight times four divided by two is sixteen square centimetres","แปดคูณสี่หารสองเท่ากับสิบหกตารางเซนติเมตร"));
  const polygon = (p) => ex(p?"Walk the L-shape boundary":"Subtract the missing corner",p?"หาความยาวรอบรูปตัวแอล":"ลบพื้นที่มุมที่หายไป",p?"Find the perimeter of the L-shape in centimetres.":"Find the area of an L-shape cut from a 10 cm by 7 cm rectangle.",p?"หาความยาวรอบรูปตัวแอลเป็นเซนติเมตร":"หาพื้นที่รูปตัวแอลที่ตัดออกจากสี่เหลี่ยมผืนผ้าขนาด 10 ซม. คูณ 7 ซม.",
    slot(p?"Start with the full top and left sides: 10 cm and 7 cm.":"Imagine the full rectangle: 10 × 7 = 70 cm².",p?"เริ่มจากด้านบนและด้านซ้ายที่ยาวเต็มด้าน: 10 ซม. และ 7 ซม.":"นึกภาพสี่เหลี่ยมเต็มรูป: 10 × 7 = 70 ตร.ซม.",split(1,p),"The large dimensions are 10 cm and 7 cm","ด้านเต็มยาว 10 ซม. และ 7 ซม."),
    slot(p?"Use the notch: 4 cm across, 3 cm down. The other two sides are 10 − 4 = 6 cm and 7 − 3 = 4 cm.":"Find the missing pink rectangle: 4 × 3 = 12 cm².",p?"ใช้ขนาดรอยเว้า กว้าง 4 ซม. ลึก 3 ซม. อีกสองด้านยาว 10 − 4 = 6 ซม. และ 7 − 3 = 4 ซม.":"หาพื้นที่สี่เหลี่ยมสีชมพูที่หายไป: 4 × 3 = 12 ตร.ซม.",split(2,p),"The notch measures 4 cm by 3 cm","รอยเว้ากว้าง 4 ซม. สูง 3 ซม."),
    slot(p?"Add all six outer sides once. The total is 34 cm. Do not cross the missing corner.":"Subtract 12 cm² from 70 cm². The green part left has area 58 cm².",p?"บวกความยาวด้านรอบรูปทั้งหกด้านอย่างละหนึ่งครั้ง ได้ 34 ซม. ไม่ลากตัดผ่านส่วนเว้า":"นำ 12 ตร.ซม. ไปลบออกจาก 70 ตร.ซม. ส่วนสีเขียวที่เหลือมีพื้นที่ 58 ตร.ซม.",split(3,p),p?"Six boundary segments total 34 cm":"The green region is 58 square centimetres",p?"ขอบทั้งหกด้านรวม 34 ซม.":"พื้นที่สีเขียวเท่ากับ 58 ตร.ซม."));
  const circleMeasure = (a) => ex(a?"Cover the inside":"Go once around the edge",a?"หาพื้นที่ด้านใน":"วัดความยาวรอบขอบวงกลม",a?"Find the area of a circle with diameter 10 cm. Use π ≈ 3.14.":"Find the circumference of a circle with diameter 10 cm. Use π ≈ 3.14.",a?"หาพื้นที่วงกลมที่มีเส้นผ่านศูนย์กลาง 10 ซม. ใช้ π ≈ 3.14":"หาความยาวเส้นรอบวงของวงกลมที่มีเส้นผ่านศูนย์กลาง 10 ซม. ใช้ π ≈ 3.14",
    slot("The 10 cm line goes through the centre from edge to edge. It is the diameter.","เส้นยาว 10 ซม. จากขอบด้านหนึ่งถึงอีกด้านและผ่านจุดศูนย์กลาง คือเส้นผ่านศูนย์กลาง",radiusCalc(1,a),"The diameter is 10 cm","เส้นผ่านศูนย์กลางยาว 10 ซม."),
    slot(a?"Area uses the radius. Half of 10 cm is 5 cm. The blue fill shows the space inside.":"Circumference means the pink edge. The formula π × diameter already uses the full width.",a?"สูตรพื้นที่ใช้รัศมี ครึ่งหนึ่งของ 10 ซม. คือ 5 ซม. สีฟ้าแสดงพื้นที่ด้านใน":"ความยาวเส้นรอบวงคือความยาวตามขอบสีชมพู สูตร π × เส้นผ่านศูนย์กลาง ใช้ความกว้างเต็มอยู่แล้ว",a?radiusCalc(2,true):circleParts(2),"The highlighted part is what you measure","ส่วนที่เน้นคือส่วนที่ต้องวัด"),
    slot(a?"Multiply 3.14 × 5 × 5. The inside covers about 78.5 cm².":"Multiply 3.14 × 10. One trip around the edge is about 31.4 cm.",a?"คูณ 3.14 × 5 × 5 พื้นที่ด้านในประมาณ 78.5 ตร.ซม.":"คูณ 3.14 × 10 ระยะทางรอบขอบหนึ่งรอบประมาณ 31.4 ซม.",radiusCalc(3,a),a?"Area is approximately 78.5 cm²":"Circumference is approximately 31.4 cm",a?"พื้นที่ประมาณ 78.5 ตร.ซม.":"ความยาวเส้นรอบวงประมาณ 31.4 ซม."));
  const compare = ex("Edge or inside?","ขอบหรือด้านใน","Would you use circumference or area to measure tape around a round lid? What about paper to cover it?","ใช้ความยาวเส้นรอบวงหรือพื้นที่เพื่อหาความยาวเทปรอบฝาทรงกลม แล้วถ้าใช้กระดาษปิดฝาล่ะ",
    slot("Tape follows the edge. Trace the pink outline: this is circumference. Its unit can be cm.","เทปติดไปตามขอบ ใช้นิ้วลากตามเส้นสีชมพู นี่คือเส้นรอบวง ใช้หน่วยเป็นเซนติเมตรได้",circleParts(2),"Only the circular outline is highlighted","เน้นเฉพาะเส้นขอบวงกลม"),
    slot("Paper covers the inside. Point to the blue fill: this is area. Its unit can be cm².","กระดาษใช้ปิดด้านใน ชี้ไปที่ส่วนสีฟ้า นี่คือพื้นที่ ใช้หน่วยเป็นตารางเซนติเมตรได้",circleParts(3),"The whole inside is shaded","ระบายสีพื้นที่ด้านในทั้งหมด"),
    slot("Check the question first. Does it ask how far around, or how much surface to cover?","ตรวจโจทย์ก่อนว่าโจทย์ถามระยะทางรอบขอบ หรือถามขนาดของพื้นผิวที่ต้องปิด",circle(130,86,55,"none",P,6)+circle(290,86,55,water,B,2)+text(130,166,"cm",P)+text(290,166,"cm²",B),"Outline uses cm; shaded surface uses cm²","เส้นขอบใช้ ซม. พื้นที่แรเงาใช้ ตร.ซม."));
  const volume = ex("Build volume in layers","หาปริมาตรด้วยการนับชั้น","A cuboid is 4 cm long, 3 cm wide and 2 cm high. Find its volume.","ทรงสี่เหลี่ยมมุมฉากยาว 4 ซม. กว้าง 3 ซม. สูง 2 ซม. จงหาปริมาตร",
    slot("Start with one layer. Count 4 cubes along the length and 3 along the width: 4 × 3 = 12 cubes.","เริ่มจากหนึ่งชั้น นับตามแนวยาวได้ 4 ลูก และตามแนวกว้างได้ 3 ลูก: 4 × 3 = 12 ลูก",cubePlane(139,85,4,3,1,28)+eq("4 × 3 = 12",B),"One layer of twelve one-centimetre cubes","หนึ่งชั้นมีลูกบาศก์ด้านละหนึ่งเซนติเมตร 12 ลูก"),
    slot("The cuboid is 2 cm high, so there are two identical layers of 1 cm cubes.","ทรงนี้สูง 2 ซม. จึงมีลูกบาศก์ด้านละ 1 ซม. วางซ้อนกันสองชั้นเหมือนกัน",cubePlane(139,113,4,3,2,28)+eq("2 layers",G),"Two layers, twelve cubes in each layer","สองชั้น ชั้นละสิบสองลูก"),
    slot("Multiply 12 × 2 = 24. Each small cube is 1 cm³, so the volume is 24 cm³.","คูณ 12 × 2 = 24 ลูกบาศก์เล็กแต่ละลูกมีปริมาตร 1 ลบ.ซม. ปริมาตรรวมคือ 24 ลบ.ซม.",cubePlane(139,113,4,3,2,28)+eq("12 × 2 = 24 cm³",G),"The full cuboid has volume 24 cubic centimetres","ทรงเต็มมีปริมาตร 24 ลบ.ซม."));
  const waterRise = ex("Measure only the added water","หาปริมาตรเฉพาะน้ำที่เพิ่มขึ้น","A tank has a 20 cm by 10 cm base. The water rises from 6 cm deep to 7 cm deep. How much water was added?","ถังมีฐานขนาด 20 ซม. คูณ 10 ซม. ระดับน้ำเพิ่มจาก 6 ซม. เป็น 7 ซม. เติมน้ำเท่าไร",
    slot("Mark the old water line at 6 cm. Do not count the water already there.","ทำเครื่องหมายระดับน้ำเดิมที่ 6 ซม. ไม่ต้องนับน้ำที่มีอยู่แล้ว",tank(1),"The old water level is 6 cm","ระดับน้ำเดิมอยู่ที่ 6 ซม."),
    slot("Find the flat area of the tank base: 20 × 10 = 200 cm².","หาพื้นที่ฐานของถัง: 20 × 10 = 200 ตร.ซม.",rect(125,26,170,85,mint,B,2)+text(210,124,"20 cm",B,16)+text(94,69,"10 cm",B,16)+eq("20 × 10 = 200 cm²",G),"A rectangle 20 cm by 10 cm is the base","ฐานเป็นสี่เหลี่ยมผืนผ้า 20 ซม. คูณ 10 ซม."),
    slot("The water rose only 1 cm. Multiply the base area by that rise: 200 × 1 = 200 cm³.","น้ำสูงขึ้นเพียง 1 ซม. คูณพื้นที่ฐานด้วยความสูงที่เพิ่มขึ้น: 200 × 1 = 200 ลบ.ซม.",tank(3)+rect(115,62,190,11,mint,G,2),"The narrow strip above the old water is 1 cm high","แถบเหนือระดับน้ำเดิมสูง 1 ซม."));
  const pattern = ex("Count what changes","นับส่วนที่เพิ่มขึ้น","Make a line of squares from toothpicks, with neighbouring squares sharing a side. How many toothpicks for 4 squares?","เรียงรูปสี่เหลี่ยมจัตุรัสด้วยไม้จิ้มฟัน โดยรูปที่ติดกันใช้ด้านร่วมกัน ต้องใช้กี่ไม้สำหรับสี่รูป",
    slot("The first square uses 4 sticks. Point to all four sides.","สี่เหลี่ยมรูปแรกใช้ไม้ 4 อัน ชี้ให้ครบทั้งสี่ด้าน",sticks(193,65,1)+eq("4",B),"One square uses four sticks","สี่เหลี่ยมหนึ่งรูปใช้ไม้สี่อัน"),
    slot("The next square shares the middle stick. Add only 3 new sticks, not 4.","รูปถัดไปใช้ไม้ตรงกลางร่วมกัน เพิ่มไม้ใหม่เพียง 3 อัน ไม่ใช่ 4 อัน",sticks(176,65,2)+line(210,65,244,65,P,4)+line(210,99,244,99,P,4)+eq("4 + 3 = 7",P),"The second square adds three pink sticks","รูปที่สองเพิ่มไม้สีชมพูสามอัน"),
    slot("To build 4 squares, add three new sticks three times: 4 + 3 + 3 + 3 = 13.","หากต่อให้ครบสี่รูป ให้เพิ่มไม้ทีละสามอันสามครั้ง: 4 + 3 + 3 + 3 = 13",sticks(142,65,4)+eq("4 + 3 + 3 + 3 = 13",P),"Four linked squares use thirteen sticks","สี่เหลี่ยมสี่รูปที่ต่อกันใช้ไม้สิบสามอัน"));
  const pieExample = ex("Read a fraction of the whole","อ่านเศษส่วนของทั้งหมด","24 pupils answered a survey. A quarter chose blue. How many chose blue?","นักเรียน 24 คนตอบแบบสำรวจ หนึ่งในสี่เลือกสีฟ้า มีกี่คนที่เลือกสีฟ้า",
    slot("The whole pie represents 24 pupils, not just the blue slice.","วงกลมทั้งวงแทนนักเรียน 24 คน ไม่ใช่เฉพาะส่วนสีฟ้า",pie(1),"The whole chart represents twenty-four pupils","แผนภูมิทั้งวงแทนนักเรียนยี่สิบสี่คน"),
    slot("The blue slice is one of four equal parts. It represents one quarter.","ส่วนสีฟ้าเป็นหนึ่งในสี่ส่วนที่เท่ากัน จึงแทนหนึ่งในสี่",pie(2),"One of four equal slices is shaded","ระบายสีหนึ่งในสี่ส่วนเท่า ๆ กัน"),
    slot("Share 24 equally into four parts. One part has 24 ÷ 4 = 6 pupils.","แบ่ง 24 ออกเป็นสี่ส่วนเท่า ๆ กัน หนึ่งส่วนมี 24 ÷ 4 = 6 คน",pie(3),"One quarter of twenty-four is six","หนึ่งในสี่ของยี่สิบสี่เท่ากับหก"));
  const fractionExample = ex("Multiply fractions by taking a part of a part","คูณเศษส่วนโดยหาส่วนของอีกส่วน","What is one half of two thirds?","ครึ่งหนึ่งของสองในสามเท่ากับเท่าไร",
    slot("Start with one whole bar. Split it into three equal groups with two small cells in each group.","เริ่มด้วยแถบเต็มหนึ่งแถบ แบ่งเป็นสามกลุ่มเท่า ๆ กัน กลุ่มละสองช่อง",fraction(1),"One whole bar can be grouped into three equal pairs","แถบเต็มหนึ่งแถบแบ่งเป็นสามคู่เท่า ๆ กันได้"),
    slot("Shade two of the three groups. Those four small cells are two thirds of the whole.","ระบายสีสองในสามกลุ่ม ช่องเล็กสี่ช่องนี้คือสองในสามของทั้งหมด",fraction(2),"Two thirds covers four of six cells","สองในสามครอบคลุมสี่จากหกช่อง"),
    slot("Now take half of the four shaded cells. Keep two cells: that is one third of the original whole.","หาครึ่งหนึ่งของสี่ช่องที่ระบายสี เหลือสองช่อง ซึ่งเท่ากับหนึ่งในสามของทั้งหมดเดิม",fraction(3),"Half of the four shaded cells is two cells, or one third of the original bar","ครึ่งหนึ่งของสี่ช่องคือสองช่อง หรือหนึ่งในสามของแถบเดิม"));

  const picks = {
    "7-1": {"Parts of a triangle":types,"One triangle, two names":types},
    "7-2": {"Angles of a triangle add up to 180°":angle, "Finding a missing angle":angle},
    "7-4": {"Parts of a circle":parts,"Radius and diameter":parts},
    "8-1": {"Cubes (Let's Recall)":solid},
    "8-2": {"What is a net?":folds,"A net of a cube":folds},
    "9-1": {"What is perimeter?":perimeter},
    "9-2": {"Related rectangle":area(),"The area formula":area(),"Height outside the triangle":area(true)},
    "9-3": {"Lily's triangular wood":area()},
    "10-2": {"Perimeter of a polygon":polygon(true)},
    "10-3": {"Split it into shapes you know":polygon(false),"Take away":polygon(false)},
    "11-1": {"Circumference formula":circleMeasure(false)},
    "11-2": {"Area of a circle":circleMeasure(true),"Watch out: radius, not diameter!":circleMeasure(true)},
    "11-3": {"Circumference or area?":compare},
    "12-1": {"Volume":volume,"Volume of a cube and a cuboid":volume},
    "12-2": {"Water in tanks":waterRise},
    "13-1": {"Shape patterns":pattern,"Peter's toothpick squares":pattern},
    "14-1": {"What is a pie chart?":pieExample,"Tarts: pie charts with fractions":pieExample},
    "R-07": {"Unit 7 in one look":angle},
    "R-08": {"Unit 8 in one look":folds},
    "R-09": {"Unit 9 in one look":area()},
    "R-10": {"Unit 10 in one look":polygon(false)},
    "R-11": {"Unit 11 in one look":compare},
    "R-12": {"Unit 12 in one look":volume},
    "R-13": {"Unit 13 in one look":pattern},
    "R-14": {"Unit 14 in one look":pieExample}
  };
  // The fractions example lives with fraction applications; it is separate from the pie-chart worked steps.
  picks["14-1"]["Numbers, fractions or percentages"] = fractionExample;

  function entry(secId, title) { return picks[secId]?.[title] || null; }

  function mount(root, d) {
    if (!root || !d) return;
    root.innerHTML = `<details class="worked">
      <summary><span>${U("See it step by step", "ดูภาพทีละขั้น")}</span><span class="worked-count">${U(d.steps.length + " steps", d.steps.length + " ขั้น")}</span></summary>
      <div class="worked-content">
        <h4>${U(d.title,d.thai)}</h4>
        <p class="worked-question">${U(d.question,d.questionTh)}</p>
        <div class="worked-progress" aria-live="polite"></div>
        <p class="worked-instruction"></p>
        <div class="worked-frame"></div>
        <div class="worked-controls no-print">
          <button class="bigbtn grey" type="button" data-worked-prev>${U("⬅ Step back","ย้อนขั้น")}</button>
          <button class="bigbtn" type="button" data-worked-next>${U("Next step ➡","ขั้นต่อไป")}</button>
          <button class="linkbtn" type="button" data-worked-restart>${U("Start example again","เริ่มตัวอย่างใหม่")}</button>
        </div>
      </div>
    </details>`;
    const get = x => root.querySelector(x);
    let i = 0;
    const update = () => {
      const s = d.steps[i], label = thaiOn() ? s.alt + " · " + s.altTh : s.alt;
      get(".worked-progress").innerHTML = U(`Step ${i+1} of ${d.steps.length}`, `ขั้นที่ ${i+1} จาก ${d.steps.length}`);
      get(".worked-frame").innerHTML = `<svg viewBox="0 0 420 196" role="img" aria-label="${esc(label)}"><title>${esc(label)}</title>${s.diagram}</svg>`;
      get(".worked-instruction").innerHTML = U(s.en,s.th);
      get("[data-worked-prev]").disabled = i===0;
      get("[data-worked-next]").disabled = i===d.steps.length-1;
      get("[data-worked-restart]").hidden = i===0;
    };
    get("[data-worked-prev]").onclick = () => { if(i>0) { i--; update(); if (typeof bringStepIntoView === "function") bringStepIntoView(get(".worked-instruction")); if(i===0)get("[data-worked-next]").focus(); } };
    get("[data-worked-next]").onclick = () => { if(i<d.steps.length-1) { i++; update(); if (typeof bringStepIntoView === "function") bringStepIntoView(get(".worked-instruction")); if(i===d.steps.length-1)get("[data-worked-restart]").focus(); } };
    get("[data-worked-restart]").onclick = () => {i=0;update(); if (typeof bringStepIntoView === "function") bringStepIntoView(get(".worked-instruction"));get("[data-worked-next]").focus();};
    update();
  }
  return { entry, mount };
})();
