# Why each wrong option is wrong: Unit 8 Practice / Unit Test bank (content/bank08.json, same order).
PRISM = ("A prism has 2 matching ends joined by rectangles. This solid comes to a point.", "ปริซึมมีหน้าปลาย 2 ด้านที่เหมือนกันและมีสี่เหลี่ยมผืนผ้าเชื่อม รูปนี้มียอดแหลม")
CONE = ("A cone has a round base and a curved face. This solid has flat triangle faces.", "กรวยมีฐานกลมและหน้าโค้ง รูปนี้มีหน้าเป็นรูปสามเหลี่ยมแบน")
CUBOID = ("A cuboid has 6 rectangle faces and no point at the top.", "ทรงสี่เหลี่ยมมุมฉากมีหน้าเป็นสี่เหลี่ยมผืนผ้า 6 หน้า และไม่มียอดแหลม")
CUBE = ("A cube has 6 square faces and no point at the top.", "ลูกบาศก์มีหน้าเป็นสี่เหลี่ยมจัตุรัส 6 หน้า และไม่มียอดแหลม")
CYL = ("A cylinder has 2 flat circle faces and no point.", "ทรงกระบอกมีหน้าวงกลมแบน 2 หน้า และไม่มียอดแหลม")
SPH = ("A sphere is round all over with no flat face and no point.", "ทรงกลมกลมทุกด้าน ไม่มีหน้าแบนและไม่มียอดแหลม")
PYR = ("A pyramid has flat triangle faces. This solid has a curved face.", "พีระมิดมีหน้าเป็นรูปสามเหลี่ยมแบน รูปนี้มีหน้าโค้ง")
W = [
 ("Which solid is this?", {"Prism": PRISM, "Cone": CONE, "Cuboid": CUBOID}),
 ("Which solid is this?", {"Cylinder": ("A cylinder has 2 circle faces. This solid has 1 circle face and a point.", "ทรงกระบอกมีหน้าวงกลม 2 หน้า รูปนี้มีหน้าวงกลม 1 หน้าและมียอดแหลม"),
                           "Pyramid": PYR, "Sphere": ("A sphere has no flat face. This solid has a flat circle base.", "ทรงกลมไม่มีหน้าแบน รูปนี้มีฐานเป็นวงกลมแบน")}),
 ("Which solid is this?", {"Cone": ("A cone comes to a point. This solid has 2 circle faces and no point.", "กรวยมียอดแหลม รูปนี้มีหน้าวงกลม 2 หน้าและไม่มียอดแหลม"),
                           "Prism": ("A prism has flat faces only. This solid has a curved face.", "ปริซึมมีแต่หน้าแบน รูปนี้มีหน้าโค้ง"),
                           "Sphere": ("A sphere has no flat face. This solid has 2 flat circles.", "ทรงกลมไม่มีหน้าแบน รูปนี้มีวงกลมแบน 2 หน้า")}),
 ("Which solid is this?", {"Prism": PRISM, "Cone": CONE, "Cube": CUBE}),
 ("Which solid is this?", {"Cylinder": CYL, "Cone": ("A cone has a flat circle base and a point. This solid has neither.", "กรวยมีฐานวงกลมแบนและยอดแหลม รูปนี้ไม่มีทั้งสองอย่าง"),
                           "Hemisphere": ("A hemisphere is half a ball, with 1 flat face. This one is a whole ball.", "ครึ่งทรงกลมคือครึ่งลูกบอล มีหน้าแบน 1 หน้า รูปนี้เป็นลูกบอลเต็มลูก")}),
 ("Which solid is this?", {"Prism": PRISM, "Cylinder": CYL, "Cone": CONE}),
 ("A net has 1 square and 4 triangles", {
  "Triangular prism": ("A triangular prism net has 2 triangles and 3 rectangles.", "รูปคลี่ปริซึมสามเหลี่ยมมีสามเหลี่ยม 2 รูปและสี่เหลี่ยมผืนผ้า 3 รูป"),
  "Cube": ("A cube net has 6 squares and no triangles.", "รูปคลี่ลูกบาศก์มีสี่เหลี่ยมจัตุรัส 6 รูป ไม่มีสามเหลี่ยม"),
  "Triangular pyramid": ("A triangular pyramid net has 4 triangles and no square.", "รูปคลี่พีระมิดฐานสามเหลี่ยมมีสามเหลี่ยม 4 รูป ไม่มีสี่เหลี่ยมจัตุรัส")}),
 ("How many faces does a cube have?", {
  "4": ("4 is only the faces around the sides. Add the top and the bottom: 4 + 2 = 6.", "4 คือหน้ารอบข้างเท่านั้น ต้องบวกหน้าบนและหน้าล่าง: 4 + 2 = 6"),
  "8": ("8 is the number of vertices (corners), not faces.", "8 คือจำนวนจุดยอด (มุม) ไม่ใช่จำนวนหน้า"),
  "12": ("12 is the number of edges, not faces.", "12 คือจำนวนขอบ ไม่ใช่จำนวนหน้า")}),
 ("How many vertices (corners) does a cube have?", {
  "6": ("6 is the number of faces. Count corners: 4 on top and 4 at the bottom = 8.", "6 คือจำนวนหน้า นับมุม: ข้างบน 4 ข้างล่าง 4 = 8"),
  "12": ("12 is the number of edges, not corners.", "12 คือจำนวนขอบ ไม่ใช่มุม"),
  "4": ("4 is only the top corners. Add the 4 at the bottom: 8.", "4 คือมุมข้างบนเท่านั้น ต้องบวกอีก 4 มุมข้างล่าง: 8")}),
 ("How many edges does a cube have?", {
  "8": ("8 is the number of corners. Count edges: 4 on top, 4 at the bottom, 4 going up = 12.", "8 คือจำนวนมุม นับขอบ: ข้างบน 4 ข้างล่าง 4 ขอบตั้ง 4 = 12"),
  "6": ("6 is the number of faces, not edges.", "6 คือจำนวนหน้า ไม่ใช่ขอบ"),
  "24": ("24 counts every edge twice. Each edge is shared by 2 faces: 24 ÷ 2 = 12.", "24 นับขอบซ้ำสองครั้ง แต่ละขอบใช้ร่วมกัน 2 หน้า: 24 ÷ 2 = 12")}),
 ("How many faces does a triangular prism have?", {
  "6": ("6 faces is a cube or cuboid. A triangular prism has 2 triangles + 3 rectangles = 5.", "6 หน้าคือลูกบาศก์หรือทรงสี่เหลี่ยมมุมฉาก ปริซึมสามเหลี่ยมมี สามเหลี่ยม 2 + สี่เหลี่ยมผืนผ้า 3 = 5"),
  "3": ("3 is only the rectangles. Add the 2 triangle ends: 3 + 2 = 5.", "3 คือสี่เหลี่ยมผืนผ้าเท่านั้น ต้องบวกหน้าสามเหลี่ยม 2 หน้า: 3 + 2 = 5"),
  "9": ("9 is the number of edges, not faces.", "9 คือจำนวนขอบ ไม่ใช่จำนวนหน้า")}),
 ("How many edges does a triangular prism have?", {
  "6": ("6 is only the edges of the 2 triangles. Add the 3 long edges: 6 + 3 = 9.", "6 คือขอบของสามเหลี่ยม 2 รูปเท่านั้น ต้องบวกขอบยาว 3 เส้น: 6 + 3 = 9"),
  "5": ("5 is the number of faces, not edges.", "5 คือจำนวนหน้า ไม่ใช่ขอบ"),
  "12": ("12 is the edges of a cube. A triangular prism has 3 + 3 + 3 = 9.", "12 คือขอบของลูกบาศก์ ปริซึมสามเหลี่ยมมี 3 + 3 + 3 = 9")}),
 ("How many vertices does a square pyramid have?", {
  "4": ("4 is only the base corners. Add the point at the top: 4 + 1 = 5.", "4 คือมุมของฐานเท่านั้น ต้องบวกจุดยอดข้างบน: 4 + 1 = 5"),
  "8": ("8 is the number of edges, not vertices.", "8 คือจำนวนขอบ ไม่ใช่จุดยอด"),
  "6": ("Count again: 4 corners on the base and 1 at the top = 5.", "นับใหม่: มุมบนฐาน 4 และข้างบน 1 = 5")}),
 ("How many edges does a square pyramid have?", {
  "5": ("5 is the number of vertices (or faces). Edges: 4 on the base + 4 up to the top = 8.", "5 คือจำนวนจุดยอด (หรือหน้า) ขอบ: บนฐาน 4 + ขึ้นไปยอด 4 = 8"),
  "4": ("4 is only the base edges. Add the 4 edges up to the top: 8.", "4 คือขอบของฐานเท่านั้น ต้องบวกขอบที่ขึ้นไปยอดอีก 4: 8"),
  "12": ("12 is the edges of a cube. A square pyramid has 4 + 4 = 8.", "12 คือขอบของลูกบาศก์ พีระมิดฐานสี่เหลี่ยมมี 4 + 4 = 8")}),
 ("For a cube, a prism and a pyramid", {
  "0": ("Try a cube: 6 + 8 - 12 = 2, not 0.", "ลองกับลูกบาศก์: 6 + 8 - 12 = 2 ไม่ใช่ 0"),
  "1": ("Try a cube: 6 + 8 - 12 = 2, not 1.", "ลองกับลูกบาศก์: 6 + 8 - 12 = 2 ไม่ใช่ 1"),
  "4": ("Try a cube: 6 + 8 - 12 = 2, not 4.", "ลองกับลูกบาศก์: 6 + 8 - 12 = 2 ไม่ใช่ 4")}),
 ("A solid has 1 flat circle face, 1 curved face and 1 vertex", {
  "Cylinder": ("A cylinder has 2 circle faces and no vertex.", "ทรงกระบอกมีหน้าวงกลม 2 หน้าและไม่มีจุดยอด"),
  "Sphere": ("A sphere has no flat face and no vertex.", "ทรงกลมไม่มีหน้าแบนและไม่มีจุดยอด"),
  "Pyramid": ("A pyramid has flat triangle faces, not a curved face.", "พีระมิดมีหน้าสามเหลี่ยมแบน ไม่มีหน้าโค้ง")}),
 ("A solid has 2 flat circle faces and 1 curved face", {
  "Cone": ("A cone has only 1 circle face and a vertex.", "กรวยมีหน้าวงกลมแค่ 1 หน้าและมีจุดยอด"),
  "Sphere": ("A sphere has no flat face at all.", "ทรงกลมไม่มีหน้าแบนเลย"),
  "Prism": ("A prism has only flat faces, no curved face.", "ปริซึมมีแต่หน้าแบน ไม่มีหน้าโค้ง")}),
 ("Which solid has no flat face at all?", {
  "Cone": ("A cone has a flat circle base.", "กรวยมีฐานเป็นวงกลมแบน"),
  "Cylinder": ("A cylinder has 2 flat circle faces.", "ทรงกระบอกมีหน้าวงกลมแบน 2 หน้า"),
  "Pyramid": ("A pyramid has only flat faces.", "พีระมิดมีแต่หน้าแบน")}),
 ("A solid has the same shape and size at opposite ends", {
  "Pyramid": ("A pyramid has only 1 base and comes to a point.", "พีระมิดมีฐานแค่ 1 ฐานและมียอดแหลม"),
  "Cone": ("A cone has 1 round base and a curved face.", "กรวยมีฐานกลม 1 ฐานและหน้าโค้ง"),
  "Sphere": ("A sphere has no ends and no flat faces.", "ทรงกลมไม่มีปลายและไม่มีหน้าแบน")}),
 ("A pyramid's triangle faces all meet at one point", {
  "Base": ("The base is the flat face at the bottom.", "ฐานคือหน้าแบนข้างล่าง"),
  "Edge": ("An edge is a line where 2 faces meet, not a point.", "ขอบคือเส้นที่ 2 หน้ามาพบกัน ไม่ใช่จุด"),
  "Face": ("A face is a flat surface, not a point.", "หน้าคือพื้นผิวแบน ไม่ใช่จุด")}),
 ("A sandwich cut corner to corner", {
  "Pyramid": ("A pyramid comes to a point. The sandwich has 2 matching triangle ends.", "พีระมิดมียอดแหลม แต่แซนด์วิชมีปลายสามเหลี่ยม 2 ด้านที่เหมือนกัน"),
  "Cone": ("A cone is round. The sandwich has flat faces and straight edges.", "กรวยเป็นทรงกลม แต่แซนด์วิชมีหน้าแบนและขอบตรง"),
  "Cylinder": ("A cylinder has round ends. The sandwich has triangle ends.", "ทรงกระบอกมีปลายกลม แต่แซนด์วิชมีปลายเป็นสามเหลี่ยม")}),
 ("An ice cream cone", {
  "Pyramid": ("A pyramid has flat triangle faces. The wafer is round and curved.", "พีระมิดมีหน้าสามเหลี่ยมแบน แต่โคนเป็นทรงกลมโค้ง"),
  "Cylinder": ("A cylinder has 2 round ends and no point. The wafer has a point.", "ทรงกระบอกมีปลายกลม 2 ด้านและไม่มียอดแหลม แต่โคนมียอดแหลม"),
  "Prism": ("A prism has flat faces only. The wafer is curved.", "ปริซึมมีแต่หน้าแบน แต่โคนโค้ง")}),
 ("A solid has 2 pentagonal bases", {
  "Pentagonal pyramid": ("A pyramid has only 1 base and comes to a point.", "พีระมิดมีฐานแค่ 1 ฐานและมียอดแหลม"),
  "Cylinder": ("A cylinder has round bases, not pentagons.", "ทรงกระบอกมีฐานกลม ไม่ใช่ห้าเหลี่ยม"),
  "Cuboid": ("A cuboid has rectangle ends, not pentagons.", "ทรงสี่เหลี่ยมมุมฉากมีปลายเป็นสี่เหลี่ยมผืนผ้า ไม่ใช่ห้าเหลี่ยม")}),
 ("A solid has 1 hexagonal base", {
  "Hexagonal prism": ("A prism has 2 bases and no vertex at the top.", "ปริซึมมี 2 ฐานและไม่มียอดแหลม"),
  "Cone": ("A cone has a round base, not a hexagon.", "กรวยมีฐานกลม ไม่ใช่หกเหลี่ยม"),
  "Cube": ("A cube has 6 squares and no vertex at the top.", "ลูกบาศก์มีสี่เหลี่ยมจัตุรัส 6 หน้า และไม่มียอดแหลม")}),
 ("How many faces does a hexagonal pyramid have?", {
  "6": ("6 is only the triangle faces. Add the base: 6 + 1 = 7.", "6 คือหน้าสามเหลี่ยมเท่านั้น ต้องบวกฐาน: 6 + 1 = 7"),
  "12": ("12 is the number of edges (6 + 6), not faces.", "12 คือจำนวนขอบ (6 + 6) ไม่ใช่หน้า"),
  "8": ("Count again: 6 triangles + 1 hexagon = 7.", "นับใหม่: สามเหลี่ยม 6 + หกเหลี่ยม 1 = 7")}),
 ("How many faces does a pentagonal prism have?", {
  "5": ("5 is only the side faces. Add the 2 pentagon ends: 5 + 2 = 7.", "5 คือหน้าข้างเท่านั้น ต้องบวกหน้าห้าเหลี่ยม 2 หน้า: 5 + 2 = 7"),
  "10": ("10 is the number of vertices, not faces.", "10 คือจำนวนจุดยอด ไม่ใช่หน้า"),
  "6": ("Count again: 5 rectangles + 2 pentagons = 7.", "นับใหม่: สี่เหลี่ยมผืนผ้า 5 + ห้าเหลี่ยม 2 = 7")}),
 ("Can this net be folded into a cube?", {
  "Yes": ("Fold it in your head: 2 squares land on the same face, so one face stays open.", "ลองพับในใจ: สี่เหลี่ยม 2 รูปไปทับหน้าเดียวกัน จึงมีหน้าหนึ่งเปิดอยู่"),
  "Yes, it makes a cuboid": ("All the squares are the same size, so it cannot make a cuboid either. 2 squares overlap.", "สี่เหลี่ยมทุกรูปเท่ากัน จึงทำทรงสี่เหลี่ยมมุมฉากไม่ได้ และมี 2 รูปที่ทับกัน"),
  "Only if you cut it": ("A net must fold without cutting. As it is, 2 squares overlap.", "รูปคลี่ต้องพับได้โดยไม่ต้องตัด รูปนี้มีสี่เหลี่ยม 2 รูปทับกัน")}),
 ("Can this net be folded into a cube?", {
  "No, it has too many squares": ("It has exactly 6 squares, which is right for a cube.", "มีสี่เหลี่ยมพอดี 6 รูป ถูกต้องสำหรับลูกบาศก์"),
  "No, it makes a cuboid": ("All 6 squares are the same size, so it makes a cube.", "สี่เหลี่ยมทั้ง 6 รูปเท่ากัน จึงพับเป็นลูกบาศก์"),
  "No, 2 squares overlap": ("Fold it in your head: every square lands on a different face.", "ลองพับในใจ: สี่เหลี่ยมทุกรูปไปอยู่คนละหน้า")}),
 ("A net has 1 rectangle and 2 circles", {
  "Cone": ("A cone net has a fan shape and only 1 circle.", "รูปคลี่กรวยมีรูปพัดและวงกลมแค่ 1 วง"),
  "Prism": ("A prism net has no circles.", "รูปคลี่ปริซึมไม่มีวงกลม"),
  "Sphere": ("A sphere cannot be made from a flat net.", "ทรงกลมทำจากรูปคลี่แบน ๆ ไม่ได้")}),
 ("A net has a fan shape and 1 circle", {
  "Cylinder": ("A cylinder net has a rectangle and 2 circles.", "รูปคลี่ทรงกระบอกมีสี่เหลี่ยมผืนผ้าและวงกลม 2 วง"),
  "Pyramid": ("A pyramid net has triangles, not a fan shape.", "รูปคลี่พีระมิดมีสามเหลี่ยม ไม่ใช่รูปพัด"),
  "Sphere": ("A sphere cannot be made from a flat net.", "ทรงกลมทำจากรูปคลี่แบน ๆ ไม่ได้")}),
 ("A net has 3 rectangles and 2 triangles", {
  "Triangular pyramid": ("A triangular pyramid net has 4 triangles and no rectangles.", "รูปคลี่พีระมิดฐานสามเหลี่ยมมีสามเหลี่ยม 4 รูป ไม่มีสี่เหลี่ยมผืนผ้า"),
  "Square pyramid": ("A square pyramid net has 1 square and 4 triangles.", "รูปคลี่พีระมิดฐานสี่เหลี่ยมมีสี่เหลี่ยมจัตุรัส 1 รูปและสามเหลี่ยม 4 รูป"),
  "Cuboid": ("A cuboid net has 6 rectangles and no triangles.", "รูปคลี่ทรงสี่เหลี่ยมมุมฉากมีสี่เหลี่ยมผืนผ้า 6 รูป ไม่มีสามเหลี่ยม")}),
 ("A net has 1 hexagon and 6 triangles", {
  "Hexagonal prism": ("A hexagonal prism net has 2 hexagons and 6 rectangles.", "รูปคลี่ปริซึมหกเหลี่ยมมีหกเหลี่ยม 2 รูปและสี่เหลี่ยมผืนผ้า 6 รูป"),
  "Cube": ("A cube net has 6 squares.", "รูปคลี่ลูกบาศก์มีสี่เหลี่ยมจัตุรัส 6 รูป"),
  "Cone": ("A cone net has a fan shape and a circle.", "รูปคลี่กรวยมีรูปพัดและวงกลม")}),
 ("How many triangles are in a net of a triangular pyramid?", {
  "3": ("3 is only the side faces. The base is a triangle too: 3 + 1 = 4.", "3 คือหน้าข้างเท่านั้น ฐานก็เป็นสามเหลี่ยมด้วย: 3 + 1 = 4"),
  "5": ("5 is the faces of a square pyramid. A triangular pyramid has 4 faces.", "5 คือหน้าของพีระมิดฐานสี่เหลี่ยม พีระมิดฐานสามเหลี่ยมมี 4 หน้า"),
  "6": ("6 is the number of edges, not faces.", "6 คือจำนวนขอบ ไม่ใช่หน้า")}),
 ("A cuboid net has 6 rectangles in", {
  "6 different sizes": ("Opposite faces of a cuboid are the same, so the sizes come in pairs.", "หน้าตรงข้ามของทรงสี่เหลี่ยมมุมฉากเท่ากัน ขนาดจึงมาเป็นคู่"),
  "2 groups of 3": ("Each face matches the one opposite it, so they come in 2s, not 3s.", "แต่ละหน้าเท่ากับหน้าตรงข้าม จึงมาทีละ 2 ไม่ใช่ทีละ 3"),
  "1 size only": ("6 faces of 1 size is a cube, not a cuboid.", "6 หน้าที่มีขนาดเท่ากัน 1 ขนาดคือลูกบาศก์ ไม่ใช่ทรงสี่เหลี่ยมมุมฉาก")}),
 ("A net has 2 small squares and 4 long thin rectangles", {
  "A small cube": ("A cube net has 6 squares. This one has long rectangles.", "รูปคลี่ลูกบาศก์มีสี่เหลี่ยมจัตุรัส 6 รูป แต่รูปนี้มีสี่เหลี่ยมผืนผ้ายาว"),
  "A wide flat box": ("A wide flat box has big rectangles on top and bottom, not small squares.", "กล่องแบนกว้างมีสี่เหลี่ยมผืนผ้าใหญ่ข้างบนและข้างล่าง ไม่ใช่สี่เหลี่ยมจัตุรัสเล็ก"),
  "A tall box with rectangle ends": ("The ends are the 2 small squares, not rectangles.", "ปลายทั้ง 2 คือสี่เหลี่ยมจัตุรัสเล็ก ไม่ใช่สี่เหลี่ยมผืนผ้า")}),
 ("To complete a prism net with 2 rectangles and 2 triangles", {
  "2": ("A triangular prism has 3 rectangles. You have 2, so you need only 1 more.", "ปริซึมสามเหลี่ยมมีสี่เหลี่ยมผืนผ้า 3 รูป มีแล้ว 2 จึงต้องการอีกแค่ 1"),
  "0": ("The net needs 3 rectangles, one for each side of the triangle. 1 is missing.", "รูปคลี่ต้องมีสี่เหลี่ยมผืนผ้า 3 รูป หนึ่งรูปต่อหนึ่งด้านของสามเหลี่ยม ยังขาด 1"),
  "3": ("3 is the total number of rectangles. You already have 2: 3 - 2 = 1.", "3 คือจำนวนสี่เหลี่ยมผืนผ้าทั้งหมด มีแล้ว 2: 3 - 2 = 1")}),
 ("A cuboid net is 26 cm long across", {
  "6 cm": ("6 cm is both short sides together. Halve it: 6 ÷ 2 = 3 cm.", "6 cm คือด้านสั้นทั้งสองด้านรวมกัน ต้องหารครึ่ง: 6 ÷ 2 = 3 cm"),
  "13 cm": ("13 cm is half of 26 cm. Take away the 10 cm parts first: 26 - 10 - 10 = 6, then 6 ÷ 2 = 3 cm.", "13 cm คือครึ่งของ 26 cm ต้องลบส่วน 10 cm ก่อน: 26 - 10 - 10 = 6 แล้ว 6 ÷ 2 = 3 cm"),
  "16 cm": ("16 cm is 26 - 10. Take away the second 10 cm too, then halve: 3 cm.", "16 cm คือ 26 - 10 ต้องลบ 10 cm อีกส่วนด้วย แล้วหารครึ่ง: 3 cm")}),
 ("The cuboid from this net is 12 cm by 10 cm by 3 cm", {
  "25 cm³": ("25 is 12 + 10 + 3. Volume is multiplied: 12 × 10 × 3 = 360 cm³.", "25 คือ 12 + 10 + 3 ปริมาตรต้องคูณ: 12 × 10 × 3 = 360 cm³"),
  "120 cm³": ("120 is 12 × 10. Multiply by the 3 cm too: 120 × 3 = 360 cm³.", "120 คือ 12 × 10 ต้องคูณ 3 cm ด้วย: 120 × 3 = 360 cm³"),
  "36 cm³": ("36 is 12 × 3. Multiply by the 10 cm too: 36 × 10 = 360 cm³.", "36 คือ 12 × 3 ต้องคูณ 10 cm ด้วย: 36 × 10 = 360 cm³")}),
 ("A pyramid is cut straight across near the top", {
  "Prism": ("A prism has 2 matching ends. The top piece still comes to a point.", "ปริซึมมีปลาย 2 ด้านที่เหมือนกัน ชิ้นบนยังมียอดแหลมอยู่"),
  "Cube": ("A cube has 6 squares and no point. The top piece has a point.", "ลูกบาศก์มีสี่เหลี่ยมจัตุรัส 6 หน้าและไม่มียอด ชิ้นบนมียอดแหลม"),
  "Cylinder": ("A cylinder is round. The top piece has flat triangle faces.", "ทรงกระบอกเป็นทรงกลม ชิ้นบนมีหน้าสามเหลี่ยมแบน")}),
 ("Why is the bottom piece of a cut pyramid NOT a prism?", {
  "It has no faces": ("It does have faces: a top, a bottom and sides.", "มันมีหน้า: หน้าบน หน้าล่าง และหน้าข้าง"),
  "It is round": ("It has flat faces and straight edges. It is not round.", "มันมีหน้าแบนและขอบตรง ไม่ได้กลม"),
  "It has a vertex": ("The point was cut off, so the bottom piece has no top vertex.", "ยอดแหลมถูกตัดออกไปแล้ว ชิ้นล่างจึงไม่มีจุดยอดข้างบน")}),
]
