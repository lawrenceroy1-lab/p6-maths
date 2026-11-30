# Why each wrong option is wrong: Unit 7 Practice / Unit Test bank (content/bank07.json, same order).
# Each entry: (start of the question, {wrong option: (English, Thai)}). Checked by tools/build_wrongwhy.py.
W = [
 ("Which statement about triangles is TRUE?", {
  "All sides of an isosceles triangle are equal": ("Only 2 sides of an isosceles triangle are equal. 3 equal sides is an equilateral triangle.", "รูปสามเหลี่ยมหน้าจั่วมีด้านเท่ากันแค่ 2 ด้าน ถ้าเท่ากัน 3 ด้านคือรูปสามเหลี่ยมด้านเท่า"),
  "The interior angles of an obtuse triangle are all obtuse": ("An obtuse triangle has only 1 obtuse angle. The other 2 are acute.", "รูปสามเหลี่ยมมุมป้านมีมุมป้านแค่ 1 มุม อีก 2 มุมเป็นมุมแหลม"),
  "A right triangle has 2 right angles": ("2 right angles make 180° already, so there is no room for a third angle. A right triangle has 1 right angle.", "มุมฉาก 2 มุมรวมกันได้ 180° แล้ว ไม่เหลือให้มุมที่สาม รูปสามเหลี่ยมมุมฉากมีมุมฉากแค่ 1 มุม")}),
 ("Which statement about triangles is FALSE?", {
  "An isosceles triangle has 2 equal sides": ("This is true, so it is not the answer. We want the FALSE one.", "ข้อนี้ถูก จึงไม่ใช่คำตอบ เราต้องหาข้อที่ผิด"),
  "There is 1 right angle inside a right triangle": ("This is true, so it is not the answer. We want the FALSE one.", "ข้อนี้ถูก จึงไม่ใช่คำตอบ เราต้องหาข้อที่ผิด"),
  "The interior angles of an equilateral triangle are equal": ("This is true (each is 60°), so it is not the answer.", "ข้อนี้ถูก (แต่ละมุม 60°) จึงไม่ใช่คำตอบ")}),
 ("ABC is an equilateral triangle. What is", {
  "90°": ("90° is a right angle. An equilateral triangle has 3 equal angles: 180° ÷ 3 = 60°.", "90° คือมุมฉาก รูปสามเหลี่ยมด้านเท่ามีมุมเท่ากัน 3 มุม: 180° ÷ 3 = 60°"),
  "120°": ("120° is too big. 3 angles of 120° would make 360°, not 180°.", "120° ใหญ่เกินไป 3 มุมมุมละ 120° รวมได้ 360° ไม่ใช่ 180°"),
  "180°": ("180° is all 3 angles together, not one angle.", "180° คือผลรวมของทั้ง 3 มุม ไม่ใช่มุมเดียว")}),
 ("ABC is an equilateral triangle and BC = 10 cm", {
  "5 cm": ("5 cm is half of 10 cm. All 3 sides are equal, so AB is the same as BC.", "5 cm คือครึ่งหนึ่งของ 10 cm ทั้ง 3 ด้านยาวเท่ากัน AB จึงเท่ากับ BC"),
  "20 cm": ("20 cm is 2 sides added. AB is just one side, the same as BC.", "20 cm คือ 2 ด้านรวมกัน AB เป็นด้านเดียว ยาวเท่ากับ BC"),
  "30 cm": ("30 cm is all 3 sides added (the perimeter), not one side.", "30 cm คือ 3 ด้านรวมกัน (ความยาวรอบรูป) ไม่ใช่ด้านเดียว")}),
 ("DEF is an isosceles triangle", {
  "140°": ("140° is both base angles together. Halve it: 140° ÷ 2 = 70°.", "140° คือมุมที่ฐานทั้งสองรวมกัน ต้องหารครึ่ง: 140° ÷ 2 = 70°"),
  "40°": ("40° is the vertex angle at D, not the angle at E.", "40° คือมุมยอดที่ D ไม่ใช่มุมที่ E"),
  "50°": ("50° comes from 90° - 40°. But the angles add up to 180°, not 90°.", "50° มาจาก 90° - 40° แต่มุมทั้งหมดรวมกันได้ 180° ไม่ใช่ 90°")}),
 ("JKL is a right triangle", {
  "50°": ("50° is ∠KJL, the angle we were given.", "50° คือ ∠KJL ซึ่งโจทย์ให้มาแล้ว"),
  "130°": ("130° is 180° - 50°. You forgot to take away the right angle: 130° - 90° = 40°.", "130° คือ 180° - 50° ลืมลบมุมฉาก: 130° - 90° = 40°"),
  "90°": ("90° is ∠JKL, the right angle. A triangle has only 1 right angle.", "90° คือ ∠JKL ซึ่งเป็นมุมฉาก รูปสามเหลี่ยมมีมุมฉากได้แค่ 1 มุม")}),
 ("An isosceles triangle has a vertex angle of 70°", {
  "110°": ("110° is both base angles together. Halve it: 110° ÷ 2 = 55°.", "110° คือมุมที่ฐานทั้งสองรวมกัน ต้องหารครึ่ง: 110° ÷ 2 = 55°"),
  "70°": ("70° is the vertex angle. The other 2 angles share 180° - 70° = 110°.", "70° คือมุมยอด อีก 2 มุมแบ่ง 180° - 70° = 110°"),
  "35°": ("35° is half of 70°. Take 70° away from 180° first, then halve: 110° ÷ 2 = 55°.", "35° คือครึ่งของ 70° ต้องเอา 180° ลบ 70° ก่อน แล้วหารครึ่ง: 110° ÷ 2 = 55°")}),
 ("An isosceles triangle has a vertex angle of 24°", {
  "156°": ("156° is both base angles together. Halve it: 156° ÷ 2 = 78°.", "156° คือมุมที่ฐานทั้งสองรวมกัน ต้องหารครึ่ง: 156° ÷ 2 = 78°"),
  "66°": ("66° comes from 90° - 24°. Use 180°: (180° - 24°) ÷ 2 = 78°.", "66° มาจาก 90° - 24° ต้องใช้ 180°: (180° - 24°) ÷ 2 = 78°"),
  "24°": ("24° is the vertex angle, not one of the other 2 angles.", "24° คือมุมยอด ไม่ใช่อีก 2 มุม")}),
 ("An isosceles triangle has a vertex angle of 110°", {
  "70°": ("70° is both base angles together. Halve it: 70° ÷ 2 = 35°.", "70° คือมุมที่ฐานทั้งสองรวมกัน ต้องหารครึ่ง: 70° ÷ 2 = 35°"),
  "55°": ("55° is half of 110°. Take 110° away from 180° first: 70° ÷ 2 = 35°.", "55° คือครึ่งของ 110° ต้องเอา 180° ลบ 110° ก่อน: 70° ÷ 2 = 35°"),
  "110°": ("110° is the vertex angle. A triangle cannot have 2 obtuse angles.", "110° คือมุมยอด รูปสามเหลี่ยมมีมุมป้าน 2 มุมไม่ได้")}),
 ("ABC is a triangle with", {
  "An equilateral triangle": ("An equilateral triangle has 3 angles of 60°. This one has a 90° angle.", "รูปสามเหลี่ยมด้านเท่ามีมุม 60° ทั้ง 3 มุม รูปนี้มีมุม 90°"),
  "An obtuse triangle": ("An obtuse triangle has an angle more than 90°. Here the biggest angle is exactly 90°.", "รูปสามเหลี่ยมมุมป้านมีมุมที่ใหญ่กว่า 90° รูปนี้มุมใหญ่สุดคือ 90° พอดี"),
  "A scalene triangle": ("A scalene triangle has no equal sides. Here AC = CB.", "รูปสามเหลี่ยมด้านไม่เท่าไม่มีด้านที่เท่ากัน แต่รูปนี้ AC = CB")}),
 ("Triangle EFG has EF = EG", {
  "Equilateral": ("Equilateral needs 3 equal sides. GF is 4 cm, not 5 cm.", "ด้านเท่าต้องมี 3 ด้านเท่ากัน แต่ GF ยาว 4 cm ไม่ใช่ 5 cm"),
  "Scalene": ("Scalene has no equal sides. Here EF = EG.", "ด้านไม่เท่าไม่มีด้านที่เท่ากัน แต่ EF = EG"),
  "Right": ("Nothing tells us there is a 90° angle. We only know 2 sides are equal.", "โจทย์ไม่ได้บอกว่ามีมุม 90° รู้แค่ว่ามี 2 ด้านเท่ากัน")}),
 ("A straight line from the center of a circle to its circumference", {
  "Diameter": ("A diameter goes all the way across, through the center.", "เส้นผ่านศูนย์กลางลากผ่านจุดศูนย์กลางจากขอบถึงขอบ"),
  "Chord": ("A chord joins 2 points on the edge. It does not have to touch the center.", "คอร์ดเชื่อม 2 จุดบนขอบ ไม่จำเป็นต้องผ่านจุดศูนย์กลาง"),
  "Center": ("The center is a point, not a line.", "จุดศูนย์กลางเป็นจุด ไม่ใช่เส้น")}),
 ("A straight line joining any two points on the circumference", {
  "Radius": ("A radius starts at the center, not on the edge.", "รัศมีเริ่มที่จุดศูนย์กลาง ไม่ได้เริ่มที่ขอบ"),
  "Center": ("The center is a point in the middle, not a line.", "จุดศูนย์กลางเป็นจุดตรงกลาง ไม่ใช่เส้น"),
  "Circumference": ("The circumference is the curved line all the way round, not a straight line.", "เส้นรอบวงคือเส้นโค้งรอบวงกลม ไม่ใช่เส้นตรง")}),
 ("To draw circle J with diameter 4 cm", {
  "4 cm": ("4 cm is the diameter. The compass is opened to the radius: 4 ÷ 2 = 2 cm.", "4 cm คือเส้นผ่านศูนย์กลาง วงเวียนต้องกางเท่ารัศมี: 4 ÷ 2 = 2 cm"),
  "8 cm": ("8 cm is double the diameter. You need half of it: 4 ÷ 2 = 2 cm.", "8 cm คือสองเท่าของเส้นผ่านศูนย์กลาง ต้องใช้ครึ่งหนึ่ง: 4 ÷ 2 = 2 cm"),
  "1 cm": ("1 cm is half of the radius. The radius is 4 ÷ 2 = 2 cm.", "1 cm คือครึ่งหนึ่งของรัศมี รัศมีคือ 4 ÷ 2 = 2 cm")}),
 ("Circles K and O each have radius 3 cm", {
  "3 cm": ("3 cm is only from K to where they touch. Add 3 cm more to reach O.", "3 cm คือระยะจาก K ถึงจุดที่สัมผัสกันเท่านั้น ต้องบวกอีก 3 cm ถึง O"),
  "9 cm": ("9 cm adds 3 radii. From K to O is only 2 radii: 3 + 3 = 6 cm.", "9 cm คือรัศมี 3 ครั้ง จาก K ถึง O มีแค่ 2 รัศมี: 3 + 3 = 6 cm"),
  "12 cm": ("12 cm is the 2 diameters. From K to O is 2 radii: 3 + 3 = 6 cm.", "12 cm คือเส้นผ่านศูนย์กลาง 2 เส้น จาก K ถึง O มีแค่ 2 รัศมี: 3 + 3 = 6 cm")}),
 ("Find the unknown marked angle.", {
  "110°": ("110° is 180° - 70°. You must take away both angles: 180° - 70° - 40° = 70°.", "110° คือ 180° - 70° ต้องลบทั้งสองมุม: 180° - 70° - 40° = 70°"),
  "80°": ("Check the subtraction: 180° - 70° - 40° = 70°, not 80°.", "ตรวจการลบ: 180° - 70° - 40° = 70° ไม่ใช่ 80°"),
  "40°": ("40° is one of the angles we were given.", "40° คือมุมที่โจทย์ให้มาแล้ว")}),
 ("Find the unknown marked angle.", {
  "58°": ("58° is just 30° + 28°. Take that away from 180°: 180° - 58° = 122°.", "58° คือ 30° + 28° เท่านั้น ต้องเอา 180° ลบ: 180° - 58° = 122°"),
  "152°": ("152° is 180° - 28°. You must also take away 30°: 152° - 30° = 122°.", "152° คือ 180° - 28° ต้องลบ 30° ด้วย: 152° - 30° = 122°"),
  "28°": ("28° is one of the angles we were given.", "28° คือมุมที่โจทย์ให้มาแล้ว")}),
 ("Find the unknown marked angle.", {
  "107°": ("107° is 62° + 45°. Take it away from 180°: 180° - 107° = 73°.", "107° คือ 62° + 45° ต้องเอา 180° ลบ: 180° - 107° = 73°"),
  "17°": ("17° is 62° - 45°. The angles add up to 180°: 180° - 62° - 45° = 73°.", "17° คือ 62° - 45° มุมทั้งหมดรวมกันได้ 180°: 180° - 62° - 45° = 73°"),
  "63°": ("Check the subtraction: 180° - 62° - 45° = 73°, not 63°.", "ตรวจการลบ: 180° - 62° - 45° = 73° ไม่ใช่ 63°")}),
 ("Find the unknown marked angle.", {
  "122°": ("122° is 90° + 32°. Take it away from 180°: 180° - 122° = 58°.", "122° คือ 90° + 32° ต้องเอา 180° ลบ: 180° - 122° = 58°"),
  "32°": ("32° is one of the angles we were given.", "32° คือมุมที่โจทย์ให้มาแล้ว"),
  "68°": ("Check the subtraction: 180° - 90° - 32° = 58°, not 68°.", "ตรวจการลบ: 180° - 90° - 32° = 58° ไม่ใช่ 68°")}),
 ("ACD is an equilateral triangle and BCD", {
  "60°": ("60° is ∠ACD inside the triangle. ∠b is next to it on the straight line: 180° - 60° = 120°.", "60° คือ ∠ACD ในรูปสามเหลี่ยม ∠b อยู่ข้าง ๆ บนเส้นตรง: 180° - 60° = 120°"),
  "90°": ("Nothing here is a right angle. Use the straight line: 180° - 60° = 120°.", "ไม่มีมุมฉากในรูปนี้ ใช้เส้นตรง: 180° - 60° = 120°"),
  "30°": ("30° is half of 60°. Use the straight line: 180° - 60° = 120°.", "30° คือครึ่งของ 60° ใช้เส้นตรง: 180° - 60° = 120°")}),
 ("ACD is equilateral. ABC is isosceles", {
  "72°": ("72° is only ∠ACB. Add the 60° of the equilateral triangle: 72° + 60° = 132°.", "72° คือ ∠ACB เท่านั้น ต้องบวก 60° ของรูปสามเหลี่ยมด้านเท่า: 72° + 60° = 132°"),
  "96°": ("96° comes from 36° + 60°. ∠ACB is (180° - 36°) ÷ 2 = 72°, so ∠BCD = 72° + 60° = 132°.", "96° มาจาก 36° + 60° แต่ ∠ACB = (180° - 36°) ÷ 2 = 72° จึงได้ ∠BCD = 72° + 60° = 132°"),
  "144°": ("144° is 180° - 36°, both base angles together. Halve it first: 72° + 60° = 132°.", "144° คือ 180° - 36° คือมุมที่ฐานทั้งสองรวมกัน ต้องหารครึ่งก่อน: 72° + 60° = 132°")}),
 ("JK = JL and MK = ML", {
  "55°": ("55° is the whole ∠JLK. Take away ∠MLK: 55° - 25° = 30°.", "55° คือ ∠JLK ทั้งมุม ต้องลบ ∠MLK: 55° - 25° = 30°"),
  "25°": ("25° is ∠MLK, the angle we were given.", "25° คือ ∠MLK ซึ่งโจทย์ให้มาแล้ว"),
  "80°": ("80° is 55° + 25°. ∠JLM is the part left: 55° - 25° = 30°.", "80° คือ 55° + 25° แต่ ∠JLM คือส่วนที่เหลือ: 55° - 25° = 30°")}),
 ("STW is equilateral", {
  "20°": ("20° is ∠VSU, the small angle at S. ∠SUV is a base angle: (180° - 20°) ÷ 2 = 80°.", "20° คือ ∠VSU มุมเล็กที่ S แต่ ∠SUV เป็นมุมที่ฐาน: (180° - 20°) ÷ 2 = 80°"),
  "60°": ("60° is an angle of the equilateral triangle, not of triangle SUV.", "60° เป็นมุมของรูปสามเหลี่ยมด้านเท่า ไม่ใช่มุมของรูปสามเหลี่ยม SUV"),
  "160°": ("160° is both base angles together. Halve it: 160° ÷ 2 = 80°.", "160° คือมุมที่ฐานทั้งสองรวมกัน ต้องหารครึ่ง: 160° ÷ 2 = 80°")}),
 ("ABC is a right triangle with", {
  "52°": ("52° is the whole ∠CAB. ∠DAB is half of it: 52° ÷ 2 = 26°.", "52° คือ ∠CAB ทั้งมุม ∠DAB เป็นครึ่งหนึ่ง: 52° ÷ 2 = 26°"),
  "38°": ("38° is ∠ABC, the angle we were given.", "38° คือ ∠ABC ซึ่งโจทย์ให้มาแล้ว"),
  "19°": ("19° is half of 38°. Halve ∠CAB instead: 52° ÷ 2 = 26°.", "19° คือครึ่งของ 38° ต้องหารครึ่ง ∠CAB แทน: 52° ÷ 2 = 26°")}),
 ("ABC is isosceles with", {
  "70°": ("70° is the whole ∠ACB. Take away the 60° of the equilateral triangle: 70° - 60° = 10°.", "70° คือ ∠ACB ทั้งมุม ต้องลบ 60° ของรูปสามเหลี่ยมด้านเท่า: 70° - 60° = 10°"),
  "60°": ("60° is an angle of the equilateral triangle DBC.", "60° คือมุมของรูปสามเหลี่ยมด้านเท่า DBC"),
  "20°": ("Check the subtraction: 70° - 60° = 10°, not 20°.", "ตรวจการลบ: 70° - 60° = 10° ไม่ใช่ 20°")}),
 ("ABC and AED are straight lines", {
  "74°": ("74° is ∠CBD. ∠ABE is on the straight line: 180° - 38° - 74° = 68°.", "74° คือ ∠CBD ∠ABE อยู่บนเส้นตรง: 180° - 38° - 74° = 68°"),
  "42°": ("42° is ∠BDC, a step on the way, not ∠ABE.", "42° คือ ∠BDC เป็นขั้นระหว่างทาง ไม่ใช่ ∠ABE"),
  "38°": ("38° is ∠EBD (BE = ED, so it equals ∠BDE). It is not ∠ABE.", "38° คือ ∠EBD (BE = ED จึงเท่ากับ ∠BDE) ไม่ใช่ ∠ABE")}),
 ("A triangle has angles 47°, 53° and 80°", {
  "Obtuse triangle": ("Obtuse needs an angle bigger than 90°. The biggest here is 80°.", "มุมป้านต้องมีมุมที่ใหญ่กว่า 90° มุมใหญ่สุดที่นี่คือ 80°"),
  "Right triangle": ("A right triangle needs a 90° angle. There is none.", "รูปสามเหลี่ยมมุมฉากต้องมีมุม 90° รูปนี้ไม่มี"),
  "Equilateral triangle": ("Equilateral needs 3 angles of 60°. These angles are all different.", "ด้านเท่าต้องมีมุม 60° ทั้ง 3 มุม มุมของรูปนี้ไม่เท่ากันเลย")}),
 ("A triangle has angles 40°, 115° and 25°", {
  "Acute triangle": ("Acute needs all angles less than 90°. 115° is more than 90°.", "มุมแหลมต้องมีทุกมุมน้อยกว่า 90° แต่ 115° มากกว่า 90°"),
  "Right triangle": ("A right triangle needs a 90° angle. There is none.", "รูปสามเหลี่ยมมุมฉากต้องมีมุม 90° รูปนี้ไม่มี"),
  "Isosceles triangle": ("Isosceles needs 2 equal angles. These are all different.", "หน้าจั่วต้องมี 2 มุมเท่ากัน มุมของรูปนี้ไม่เท่ากันเลย")}),
 ("In triangle ABC, CB is the base", {
  "∠ACB": ("∠ACB is at C, on the base. The vertex angle is opposite the base, at A.", "∠ACB อยู่ที่ C บนฐาน มุมยอดอยู่ตรงข้ามกับฐาน ที่จุด A"),
  "∠CBA": ("∠CBA is at B, on the base. The vertex angle is at A.", "∠CBA อยู่ที่ B บนฐาน มุมยอดอยู่ที่จุด A"),
  "∠ABC": ("∠ABC is at B, on the base. The vertex angle is at A.", "∠ABC อยู่ที่ B บนฐาน มุมยอดอยู่ที่จุด A")}),
 ("A square is cut in half along a diagonal", {
  "An equilateral triangle": ("The diagonal is longer than the sides, so the 3 sides are not equal.", "เส้นทแยงมุมยาวกว่าด้าน ทั้ง 3 ด้านจึงไม่เท่ากัน"),
  "An obtuse triangle": ("The square's corner is 90°, and the other 2 angles are 45°. No angle is more than 90°.", "มุมของจัตุรัสคือ 90° อีก 2 มุมเป็น 45° ไม่มีมุมไหนใหญ่กว่า 90°"),
  "A scalene triangle": ("2 sides are sides of the square, so they are equal.", "2 ด้านเป็นด้านของจัตุรัส จึงยาวเท่ากัน")}),
 ("A rectangle (not a square) is cut in half", {
  "An isosceles triangle": ("The 2 sides of a rectangle (not a square) are different lengths, so no 2 sides are equal.", "ด้าน 2 ด้านของสี่เหลี่ยมผืนผ้า (ที่ไม่ใช่จัตุรัส) ยาวไม่เท่ากัน จึงไม่มี 2 ด้านเท่ากัน"),
  "An equilateral triangle": ("The diagonal is the longest side, so the sides are not all equal.", "เส้นทแยงมุมยาวที่สุด ด้านจึงไม่เท่ากันทั้งหมด"),
  "An obtuse triangle": ("The rectangle's corner gives a 90° angle, and the others are smaller.", "มุมของสี่เหลี่ยมผืนผ้าให้มุม 90° มุมอื่นเล็กกว่า")}),
 ("Which triangle is impossible to draw?", {
  "One with 1 obtuse and 2 acute angles": ("This is possible. It is an obtuse triangle.", "แบบนี้วาดได้ เป็นรูปสามเหลี่ยมมุมป้าน"),
  "One with 3 acute angles": ("This is possible. It is an acute triangle.", "แบบนี้วาดได้ เป็นรูปสามเหลี่ยมมุมแหลม"),
  "One with 1 right angle and 2 acute angles": ("This is possible. It is a right triangle.", "แบบนี้วาดได้ เป็นรูปสามเหลี่ยมมุมฉาก")}),
 ("You draw triangle KLM", {
  "70°": ("70° is ∠KLM and ∠LMK. The third angle is 180° - 70° - 70° = 40°.", "70° คือ ∠KLM และ ∠LMK มุมที่สามคือ 180° - 70° - 70° = 40°"),
  "110°": ("110° is 180° - 70°. Take away the second 70° too: 110° - 70° = 40°.", "110° คือ 180° - 70° ต้องลบ 70° อีกมุมด้วย: 110° - 70° = 40°"),
  "140°": ("140° is 70° + 70°. Take it away from 180°: 180° - 140° = 40°.", "140° คือ 70° + 70° ต้องเอา 180° ลบ: 180° - 140° = 40°")}),
 ("You know all 3 sides of a triangle", {
  "Protractor": ("A protractor measures angles. Here you only know lengths.", "ไม้โปรแทรกเตอร์ใช้วัดมุม แต่ข้อนี้รู้แค่ความยาว"),
  "Set square": ("A set square makes right angles. Nothing says there is a right angle.", "ไม้ฉากใช้สร้างมุมฉาก โจทย์ไม่ได้บอกว่ามีมุมฉาก"),
  "Ruler only": ("A ruler draws the first side, but it cannot find where the other 2 sides meet. A compass can.", "ไม้บรรทัดลากด้านแรกได้ แต่หาจุดที่อีก 2 ด้านมาพบกันไม่ได้ วงเวียนทำได้")}),
 ("OR is the radius of a circle", {
  "7.25 cm": ("7.25 cm is half of the radius. The diameter is double: 14.5 × 2 = 29 cm.", "7.25 cm คือครึ่งหนึ่งของรัศมี เส้นผ่านศูนย์กลางเป็นสองเท่า: 14.5 × 2 = 29 cm"),
  "14.5 cm": ("14.5 cm is the radius itself. The diameter is 2 radii: 14.5 × 2 = 29 cm.", "14.5 cm คือรัศมี เส้นผ่านศูนย์กลางคือ 2 รัศมี: 14.5 × 2 = 29 cm"),
  "28 cm": ("Check: 14.5 × 2 = 29 cm, not 28 cm. Do not forget the 0.5.", "ตรวจ: 14.5 × 2 = 29 cm ไม่ใช่ 28 cm อย่าลืม 0.5")}),
 ("CD is the diameter of a circle", {
  "50 cm": ("50 cm is double the diameter. The radius is half: 25 ÷ 2 = 12.5 cm.", "50 cm คือสองเท่าของเส้นผ่านศูนย์กลาง รัศมีคือครึ่งหนึ่ง: 25 ÷ 2 = 12.5 cm"),
  "12 cm": ("Half of 25 is 12.5, not 12. Keep the 0.5.", "ครึ่งของ 25 คือ 12.5 ไม่ใช่ 12 อย่าลืม 0.5"),
  "25 cm": ("25 cm is the diameter. The radius is half of it: 12.5 cm.", "25 cm คือเส้นผ่านศูนย์กลาง รัศมีเป็นครึ่งหนึ่ง: 12.5 cm")}),
 ("ABCD is a square inside a circle", {
  "30 cm": ("30 cm is the diagonal, which is a diameter. The radius is half: 15 cm.", "30 cm คือเส้นทแยงมุมซึ่งเป็นเส้นผ่านศูนย์กลาง รัศมีเป็นครึ่งหนึ่ง: 15 cm"),
  "60 cm": ("60 cm is double the diagonal. The radius is half of 30 cm: 15 cm.", "60 cm คือสองเท่าของเส้นทแยงมุม รัศมีคือครึ่งของ 30 cm: 15 cm"),
  "7.5 cm": ("7.5 cm is a quarter of 30 cm. Halve only once: 30 ÷ 2 = 15 cm.", "7.5 cm คือหนึ่งในสี่ของ 30 cm หารครึ่งครั้งเดียว: 30 ÷ 2 = 15 cm")}),
 ("A wheel is 60 cm tall", {
  "60 cm": ("60 cm is how tall the wheel is: the diameter. The radius is half: 30 cm.", "60 cm คือความสูงของล้อ คือเส้นผ่านศูนย์กลาง รัศมีเป็นครึ่งหนึ่ง: 30 cm"),
  "120 cm": ("120 cm is double. The radius is half of 60 cm: 30 cm.", "120 cm คือสองเท่า รัศมีคือครึ่งของ 60 cm: 30 cm"),
  "15 cm": ("15 cm is a quarter of 60 cm. Halve only once: 30 cm.", "15 cm คือหนึ่งในสี่ของ 60 cm หารครึ่งครั้งเดียว: 30 cm")}),
 ("A circle has radius 9.5 cm", {
  "18 cm": ("Check: 9.5 × 2 = 19 cm, not 18 cm. Do not forget the 0.5.", "ตรวจ: 9.5 × 2 = 19 cm ไม่ใช่ 18 cm อย่าลืม 0.5"),
  "4.75 cm": ("4.75 cm is half of the radius. The diameter is double: 19 cm.", "4.75 cm คือครึ่งหนึ่งของรัศมี เส้นผ่านศูนย์กลางเป็นสองเท่า: 19 cm"),
  "9.5 cm": ("9.5 cm is the radius. The diameter is 2 radii: 19 cm.", "9.5 cm คือรัศมี เส้นผ่านศูนย์กลางคือ 2 รัศมี: 19 cm")}),
 ("A square has diagonals of 4 cm", {
  "4 cm": ("4 cm is the whole diagonal, a diameter. The radius is half: 2 cm.", "4 cm คือเส้นทแยงมุมทั้งเส้น เป็นเส้นผ่านศูนย์กลาง รัศมีเป็นครึ่งหนึ่ง: 2 cm"),
  "8 cm": ("8 cm is double the diagonal. The radius is half of 4 cm: 2 cm.", "8 cm คือสองเท่าของเส้นทแยงมุม รัศมีคือครึ่งของ 4 cm: 2 cm"),
  "1 cm": ("1 cm is a quarter of 4 cm. Halve only once: 2 cm.", "1 cm คือหนึ่งในสี่ของ 4 cm หารครึ่งครั้งเดียว: 2 cm")}),
]
