# Why each wrong option is wrong: Unit 10 bank (content/bank10.json, same order).
from common import check, say

W = [
 ("Each interior angle of hexagon", {
   "540°": say("540° is the sum for a pentagon (5 sides). A hexagon has 6 angles: 120° × 6 = 720°.", "540° คือผลรวมของรูปห้าเหลี่ยม (5 ด้าน) รูปหกเหลี่ยมมี 6 มุม: 120° × 6 = 720°"),
   "360°": say("360° is the sum for a 4-sided shape. A hexagon: 120° × 6 = 720°.", "360° คือผลรวมของรูป 4 เหลี่ยม รูปหกเหลี่ยม: 120° × 6 = 720°"),
   "600°": say("600° is 120° × 5. A hexagon has 6 angles: 120° × 6 = 720°.", "600° คือ 120° × 5 รูปหกเหลี่ยมมี 6 มุม: 120° × 6 = 720°")}),
 ("Pentagon IJKLM is a triangle", {
   "360°": say("360° is only the rectangle. Add the triangle: 180° + 360° = 540°.", "360° คือรูปสี่เหลี่ยมผืนผ้าเท่านั้น ต้องบวกรูปสามเหลี่ยม: 180° + 360° = 540°"),
   "720°": say("720° is the sum for a hexagon. A pentagon has 180° + 360° = 540°.", "720° คือผลรวมของรูปหกเหลี่ยม รูปห้าเหลี่ยมมี 180° + 360° = 540°"),
   "180°": say("180° is only the triangle. Add the rectangle: 180° + 360° = 540°.", "180° คือรูปสามเหลี่ยมเท่านั้น ต้องบวกรูปสี่เหลี่ยมผืนผ้า: 180° + 360° = 540°")}),
 ("A figure is a 15 cm square with a triangle", {
   "76.2 cm": say("76.2 cm misses one 16.2 cm side. Go all the way round: 15 + 16.2 + 16.2 + 15 + 15 + 15 = 92.4 cm.", "76.2 cm ขาดด้าน 16.2 cm ไปหนึ่งด้าน ต้องเดินรอบรูป: 15 + 16.2 + 16.2 + 15 + 15 + 15 = 92.4 cm"),
   "108.6 cm": say("108.6 cm counts the inside line too. Only add the outside edges: 92.4 cm.", "108.6 cm นับเส้นข้างในด้วย ต้องบวกเฉพาะเส้นรอบนอก: 92.4 cm"),
   "92 cm": check("92 cm", "15 + 16.2 + 16.2 + 15 + 15 + 15 = 92.4 cm")}),
 ("A polygon has sides of 18 cm, 16 cm, 18 cm", {
   "59 cm": say("59 cm uses only one 7 cm side. There are 6: 6 × 7 = 42, and 52 + 42 = 94 cm.", "59 cm ใช้ด้าน 7 cm แค่ด้านเดียว แต่มีถึง 6 ด้าน: 6 × 7 = 42 และ 52 + 42 = 94 cm"),
   "87 cm": check("87 cm", "52 + 42 = 94 cm"), "101 cm": check("101 cm", "52 + 42 = 94 cm")}),
 ("A figure is made of a 7 cm square and an 11 cm square", {
   "77 cm²": say("77 is 7 × 11. Find each square: 7 × 7 = 49 and 11 × 11 = 121, then 49 + 121 = 170 cm².", "77 คือ 7 × 11 ต้องหาแต่ละรูป: 7 × 7 = 49 และ 11 × 11 = 121 แล้ว 49 + 121 = 170 cm²"),
   "36 cm²": say("36 is a perimeter-style sum (7 + 7 + 11 + 11). Area multiplies: 49 + 121 = 170 cm².", "36 มาจากการบวกด้าน (7 + 7 + 11 + 11) พื้นที่ต้องคูณ: 49 + 121 = 170 cm²"),
   "324 cm²": say("324 is 18 × 18, one big square. These are 2 separate squares: 49 + 121 = 170 cm².", "324 คือ 18 × 18 เป็นสี่เหลี่ยมใหญ่รูปเดียว แต่นี่คือ 2 รูปแยกกัน: 49 + 121 = 170 cm²")}),
 ("HG = FE = DC", {
   "17 cm": say("17 cm takes away only one 7 cm. Take away both: 24 - 7 - 7 = 10 cm.", "17 cm ลบ 7 cm แค่ครั้งเดียว ต้องลบทั้งสอง: 24 - 7 - 7 = 10 cm"),
   "14 cm": say("14 cm is 7 + 7. That is what you take away: 24 - 14 = 10 cm.", "14 cm คือ 7 + 7 ซึ่งต้องเอาไปลบ: 24 - 14 = 10 cm"),
   "7 cm": say("7 cm is HG, FE or DC, not FG.", "7 cm คือ HG, FE หรือ DC ไม่ใช่ FG")}),
 ("The figure is 3 rectangles", {
   "345 cm²": check("345 cm²", "147 + 98 + 70 = 315 cm²"),
   "245 cm²": say("245 cm² is only 2 rectangles (147 + 98). Add the third: 315 cm².", "245 cm² คือสี่เหลี่ยม 2 รูปเท่านั้น (147 + 98) ต้องบวกรูปที่สาม: 315 cm²"),
   "504 cm²": check("504 cm²", "21 × 7 + 14 × 7 + 10 × 7 = 315 cm²")}),
 ("Rectangle ADEF is 20 cm × 18 cm", {
   "258 cm²": say("258 cm² takes away triangle BCD too. BCD is added: 360 - 84 + 18 = 294 cm².", "258 cm² ลบรูปสามเหลี่ยม BCD ด้วย แต่ BCD ต้องบวก: 360 - 84 + 18 = 294 cm²"),
   "360 cm²": say("360 cm² is the whole rectangle. Take away ABG and add BCD: 294 cm².", "360 cm² คือสี่เหลี่ยมผืนผ้าทั้งรูป ต้องลบ ABG และบวก BCD: 294 cm²"),
   "462 cm²": say("462 cm² adds both triangles. ABG must be taken away: 360 - 84 + 18 = 294 cm².", "462 cm² บวกรูปสามเหลี่ยมทั้งสอง แต่ ABG ต้องลบ: 360 - 84 + 18 = 294 cm²")}),
 ("The interior angles of a pentagon add up to", {
   "360°": say("360° is for 4 sides. A pentagon splits into 3 triangles: 3 × 180° = 540°.", "360° เป็นของรูป 4 เหลี่ยม รูปห้าเหลี่ยมแบ่งได้ 3 รูปสามเหลี่ยม: 3 × 180° = 540°"),
   "720°": say("720° is for 6 sides. A pentagon: 3 × 180° = 540°.", "720° เป็นของรูป 6 เหลี่ยม รูปห้าเหลี่ยม: 3 × 180° = 540°"),
   "500°": say("500° is not a multiple of 180°. A pentagon: 3 × 180° = 540°.", "500° ไม่ใช่ผลคูณของ 180° รูปห้าเหลี่ยม: 3 × 180° = 540°")}),
 ("The interior angles of an octagon add up to", {
   "720°": say("720° is for 6 sides. An octagon splits into 6 triangles: 6 × 180° = 1,080°.", "720° เป็นของรูป 6 เหลี่ยม รูปแปดเหลี่ยมแบ่งได้ 6 รูปสามเหลี่ยม: 6 × 180° = 1,080°"),
   "1,440°": say("1,440° is 8 × 180°. An octagon makes 6 triangles, not 8: 6 × 180° = 1,080°.", "1,440° คือ 8 × 180° รูปแปดเหลี่ยมแบ่งได้ 6 รูปสามเหลี่ยม ไม่ใช่ 8: 6 × 180° = 1,080°"),
   "900°": say("900° is 5 × 180°, for 7 sides. An octagon: 6 × 180° = 1,080°.", "900° คือ 5 × 180° เป็นของรูป 7 เหลี่ยม รูปแปดเหลี่ยม: 6 × 180° = 1,080°")}),
 ("A quadrilateral has angles 90°, 120° and 120°", {
   "60°": check("60°", "360° - 90° - 120° - 120° = 30°"),
   "330°": say("330° is the 3 angles added. Take them away from 360°: 360° - 330° = 30°.", "330° คือผลบวก 3 มุม ต้องเอา 360° ลบ: 360° - 330° = 30°"),
   "150°": say("150° uses 180°. A 4-sided shape adds up to 360°: 360° - 330° = 30°.", "150° ใช้ 180° แต่รูป 4 เหลี่ยมรวมได้ 360°: 360° - 330° = 30°")}),
 ("ABCD is a parallelogram with", {
   "140°": say("140° is ∠DAB. The next angle adds to it to make 180°: 180° - 140° = 40°.", "140° คือ ∠DAB มุมถัดไปรวมกับมันได้ 180°: 180° - 140° = 40°"),
   "220°": say("220° is 360° - 140°. Next angles add up to 180°: 180° - 140° = 40°.", "220° คือ 360° - 140° มุมที่อยู่ติดกันรวมกันได้ 180°: 180° - 140° = 40°"),
   "50°": check("50°", "180° - 140° = 40°")}),
 ("A rhombus has an angle of 60°", {
   "60°": say("60° is the opposite angle. The angle next to it: 180° - 60° = 120°.", "60° คือมุมตรงข้าม มุมที่อยู่ติดกัน: 180° - 60° = 120°"),
   "30°": say("30° is 90° - 60°. Next angles add up to 180°: 180° - 60° = 120°.", "30° คือ 90° - 60° มุมที่อยู่ติดกันรวมได้ 180°: 180° - 60° = 120°"),
   "300°": say("300° is 360° - 60°. Next angles add up to 180°: 120°.", "300° คือ 360° - 60° มุมที่อยู่ติดกันรวมได้ 180°: 120°")}),
 ("A trapezium has", {
   "112°": say("112° is the angle we were given. The other one: 180° - 112° = 68°.", "112° คือมุมที่โจทย์ให้มา อีกมุม: 180° - 112° = 68°"),
   "248°": say("248° is 360° - 112°. Angles on the same side add up to 180°: 68°.", "248° คือ 360° - 112° มุมที่อยู่ด้านเดียวกันรวมได้ 180°: 68°"),
   "78°": check("78°", "180° - 112° = 68°")}),
 ("ABCD is a parallelogram. ∠BCD = 108°", {
   "72°": say("72° is the whole ∠ABC. Take away ∠DBC: 72° - 53° = 19°.", "72° คือ ∠ABC ทั้งมุม ต้องลบ ∠DBC: 72° - 53° = 19°"),
   "55°": check("55°", "180° - 108° = 72°, 72° - 53° = 19°"),
   "37°": check("37°", "72° - 53° = 19°")}),
 ("An isosceles triangle has a vertex angle of 105°", {
   "75°": say("75° is both base angles together. Halve it: 75° ÷ 2 = 37.5°.", "75° คือมุมที่ฐานทั้งสองรวมกัน ต้องหารครึ่ง: 75° ÷ 2 = 37.5°"),
   "52.5°": say("52.5° is half of 105°. Take 105° from 180° first: 75° ÷ 2 = 37.5°.", "52.5° คือครึ่งของ 105° ต้องเอา 180° ลบ 105° ก่อน: 75° ÷ 2 = 37.5°"),
   "42.5°": check("42.5°", "(180° - 105°) ÷ 2 = 37.5°")}),
 ("A rhombus has an angle of 69°", {
   "69°": say("69° is the opposite angle. The angles next to it: 180° - 69° = 111°.", "69° คือมุมตรงข้าม มุมที่อยู่ติดกัน: 180° - 69° = 111°"),
   "21°": say("21° is 90° - 69°. Next angles add up to 180°: 111°.", "21° คือ 90° - 69° มุมที่อยู่ติดกันรวมได้ 180°: 111°"),
   "291°": say("291° is 360° - 69°. Next angles add up to 180°: 111°.", "291° คือ 360° - 69° มุมที่อยู่ติดกันรวมได้ 180°: 111°")}),
 ("The outside angle at a corner is 114°", {
   "66°": say("66° is 180° - 114°. Angles at a point add up to 360°: 360° - 114° = 246°.", "66° คือ 180° - 114° มุมรอบจุดรวมได้ 360°: 360° - 114° = 246°"),
   "114°": say("114° is the outside angle we were given.", "114° คือมุมด้านนอกที่โจทย์ให้มา"),
   "156°": check("156°", "360° - 114° = 246°")}),
 ("Each angle of a regular octagon is 135°", {
   "35°": check("35°", "135° - 90° = 45°"), "90°": say("90° is the rectangle corner. What is left: 135° - 90° = 45°.", "90° คือมุมของสี่เหลี่ยมผืนผ้า ส่วนที่เหลือ: 135° - 90° = 45°"),
   "225°": say("225° is 135° + 90°. Take away: 135° - 90° = 45°.", "225° คือ 135° + 90° ต้องลบ: 135° - 90° = 45°")}),
 ("∠BCF = 143° and ∠FCD = 130°", {
   "93°": check("93°", "360° - 143° - 130° = 87°"),
   "273°": say("273° is 143° + 130°. Take it from 360°: 360° - 273° = 87°.", "273° คือ 143° + 130° ต้องเอา 360° ลบ: 360° - 273° = 87°"),
   "107°": check("107°", "360° - 143° - 130° = 87°")}),
 ("A rhombus ECFD has", {
   "70°": say("70° is both equal angles together. Halve it: 70° ÷ 2 = 35°.", "70° คือมุมที่เท่ากันทั้งสองรวมกัน ต้องหารครึ่ง: 70° ÷ 2 = 35°"),
   "55°": say("55° is half of 110°. Take 110° from 180° first: (180° - 110°) ÷ 2 = 35°.", "55° คือครึ่งของ 110° ต้องเอา 180° ลบ 110° ก่อน: (180° - 110°) ÷ 2 = 35°"),
   "110°": say("110° is ∠CFD, the angle we were given.", "110° คือ ∠CFD ซึ่งโจทย์ให้มาแล้ว")}),
 ("DBEC is a rectangle", {
   "35°": say("35° is ∠CBE, the angle we were given. ∠DBC is the rest of the right angle: 90° - 35° = 55°.", "35° คือ ∠CBE ซึ่งโจทย์ให้มา ∠DBC คือส่วนที่เหลือของมุมฉาก: 90° - 35° = 55°"),
   "145°": say("145° uses 180°. The corner of a rectangle is 90°: 90° - 35° = 55°.", "145° ใช้ 180° แต่มุมของสี่เหลี่ยมผืนผ้าคือ 90°: 90° - 35° = 55°"),
   "65°": check("65°", "90° - 35° = 55°")}),
 ("A pentagon has sides 9, 12, 21, 13.5 and 12 cm", {
   "55.5 cm": say("55.5 cm misses one 12 cm side. Add all 5: 9 + 12 + 21 + 13.5 + 12 = 67.5 cm.", "55.5 cm ขาดด้าน 12 cm ไปหนึ่งด้าน ต้องบวกทั้ง 5 ด้าน: 9 + 12 + 21 + 13.5 + 12 = 67.5 cm"),
   "66.5 cm": check("66.5 cm", "9 + 12 + 21 + 13.5 + 12 = 67.5 cm"), "57 cm": check("57 cm", "9 + 12 + 21 + 13.5 + 12 = 67.5 cm")}),
 ("A regular hexagon has sides of 3.5 m", {
   "21 cm": say("21 is in metres. Change to cm: 21 × 100 = 2,100 cm.", "21 เป็นเมตร ต้องเปลี่ยนเป็น cm: 21 × 100 = 2,100 cm"),
   "210 cm": say("210 cm multiplies by 10. 1 m = 100 cm: 21 × 100 = 2,100 cm.", "210 cm คูณด้วย 10 แต่ 1 m = 100 cm: 21 × 100 = 2,100 cm"),
   "1,750 cm": say("1,750 cm uses 5 sides. A hexagon has 6: 3.5 × 6 = 21 m = 2,100 cm.", "1,750 cm ใช้ 5 ด้าน รูปหกเหลี่ยมมี 6 ด้าน: 3.5 × 6 = 21 m = 2,100 cm")}),
 ("A regular octagon has sides of 2.9 m", {
   "17.4 m": say("17.4 m is 6 sides. An octagon has 8: 2.9 × 8 = 23.2 m.", "17.4 m คือ 6 ด้าน รูปแปดเหลี่ยมมี 8 ด้าน: 2.9 × 8 = 23.2 m"),
   "20.3 m": say("20.3 m is 7 sides. An octagon has 8: 2.9 × 8 = 23.2 m.", "20.3 m คือ 7 ด้าน รูปแปดเหลี่ยมมี 8 ด้าน: 2.9 × 8 = 23.2 m"),
   "29 m": say("29 m is 10 sides. An octagon has 8: 2.9 × 8 = 23.2 m.", "29 m คือ 10 ด้าน รูปแปดเหลี่ยมมี 8 ด้าน: 2.9 × 8 = 23.2 m")}),
 ("A star has 10 equal sides of 2 m", {
   "200 cm": say("200 cm is only 1 side. 10 sides: 2 × 10 = 20 m = 2,000 cm.", "200 cm คือ 1 ด้านเท่านั้น 10 ด้าน: 2 × 10 = 20 m = 2,000 cm"),
   "1,000 cm": say("1,000 cm is 5 sides. There are 10: 20 m = 2,000 cm.", "1,000 cm คือ 5 ด้าน แต่มี 10 ด้าน: 20 m = 2,000 cm"),
   "20 cm": say("20 is in metres. Change to cm: 20 × 100 = 2,000 cm.", "20 เป็นเมตร ต้องเปลี่ยนเป็น cm: 20 × 100 = 2,000 cm")}),
 ("Polygon A has perimeter 42.7 m", {
   "82.1 m": say("82.1 m is 42.7 + 39.4. Difference means take away: 42.7 - 39.4 = 3.3 m.", "82.1 m คือ 42.7 + 39.4 ผลต่างหมายถึงการลบ: 42.7 - 39.4 = 3.3 m"),
   "13.3 m": check("13.3 m", "42.7 - 39.4 = 3.3 m"), "3.7 m": check("3.7 m", "42.7 - 39.4 = 3.3 m")}),
 ("A figure is a triangle", {
   "66 m²": say("66 m² forgets the triangle. Add all 3 parts: 10 + 30 + 36 = 76 m².", "66 m² ลืมรูปสามเหลี่ยม ต้องบวกทั้ง 3 ส่วน: 10 + 30 + 36 = 76 m²"),
   "86 m²": say("86 m² uses 20 for the triangle and forgets the ½. Triangle = ½ × 5 × 4 = 10: 10 + 30 + 36 = 76 m².", "86 m² ใช้รูปสามเหลี่ยม 20 ลืมคูณ ½ รูปสามเหลี่ยม = ½ × 5 × 4 = 10: 10 + 30 + 36 = 76 m²"),
   "96 m²": check("96 m²", "10 + 30 + 36 = 76 m²")}),
 ("A trapezium has height 5 m", {
   "225 m²": say("225 m² forgets the ½. ½ × 5 × 45 = 112.5 m².", "225 m² ลืมคูณ ½: ½ × 5 × 45 = 112.5 m²"),
   "50 m²": say("50 is 19 + 26 + 5. Area: ½ × 5 × (19 + 26) = 112.5 m².", "50 คือ 19 + 26 + 5 พื้นที่: ½ × 5 × (19 + 26) = 112.5 m²"),
   "120 m²": check("120 m²", "½ × 5 × 45 = 112.5 m²")}),
 ("A 12 m square has white parts", {
   "108 m²": say("108 m² is the white parts (36 + 72). The shaded part is what is left: 144 - 108 = 36 m².", "108 m² คือส่วนสีขาว (36 + 72) ส่วนแรเงาคือส่วนที่เหลือ: 144 - 108 = 36 m²"),
   "144 m²": say("144 m² is the whole square. Take away the white parts: 144 - 36 - 72 = 36 m².", "144 m² คือสี่เหลี่ยมทั้งรูป ต้องลบส่วนสีขาว: 144 - 36 - 72 = 36 m²"),
   "72 m²": say("72 m² is one white part. Shaded: 144 - 36 - 72 = 36 m².", "72 m² คือส่วนสีขาวส่วนหนึ่ง ส่วนแรเงา: 144 - 36 - 72 = 36 m²")}),
 ("A square has area 81 cm²", {
   "40.5 cm": say("40.5 is 81 ÷ 2. Which number times itself is 81? 9 × 9 = 81.", "40.5 คือ 81 ÷ 2 จำนวนใดคูณตัวเองได้ 81? 9 × 9 = 81"),
   "8 cm": say("8 × 8 = 64, not 81. 9 × 9 = 81.", "8 × 8 = 64 ไม่ใช่ 81 แต่ 9 × 9 = 81"),
   "27 cm": say("27 is 81 ÷ 3. Which number times itself is 81? 9 × 9 = 81.", "27 คือ 81 ÷ 3 จำนวนใดคูณตัวเองได้ 81? 9 × 9 = 81")}),
 ("Squares of 81 cm² and 49 cm²", {
   "63 cm²": say("63 cm² forgets the ½. ½ × 9 × 7 = 31.5 cm².", "63 cm² ลืมคูณ ½: ½ × 9 × 7 = 31.5 cm²"),
   "65 cm²": say("65 is 81 - 16. Find the sides first (9 cm, 7 cm): ½ × 9 × 7 = 31.5 cm².", "65 คือ 81 - 16 ต้องหาด้านก่อน (9 cm, 7 cm): ½ × 9 × 7 = 31.5 cm²"),
   "16 cm²": say("16 is 9 + 7. Area: ½ × 9 × 7 = 31.5 cm².", "16 คือ 9 + 7 พื้นที่: ½ × 9 × 7 = 31.5 cm²")}),
 ("A regular hexagonal tray has perimeter 144 cm", {
   "36 cm": say("36 cm is 144 ÷ 4. A hexagon has 6 sides: 144 ÷ 6 = 24 cm.", "36 cm คือ 144 ÷ 4 รูปหกเหลี่ยมมี 6 ด้าน: 144 ÷ 6 = 24 cm"),
   "18 cm": say("18 cm is 144 ÷ 8. A hexagon has 6 sides: 144 ÷ 6 = 24 cm.", "18 cm คือ 144 ÷ 8 รูปหกเหลี่ยมมี 6 ด้าน: 144 ÷ 6 = 24 cm"),
   "864 cm": say("864 is 144 × 6. Share it: 144 ÷ 6 = 24 cm.", "864 คือ 144 × 6 ต้องแบ่ง: 144 ÷ 6 = 24 cm")}),
 ("A square of area 144 m²", {
   "72 m": say("72 is 144 ÷ 2. Which number times itself is 144? 12 × 12 = 144.", "72 คือ 144 ÷ 2 จำนวนใดคูณตัวเองได้ 144? 12 × 12 = 144"),
   "36 m": say("36 is 144 ÷ 4. Which number times itself is 144? 12 × 12 = 144.", "36 คือ 144 ÷ 4 จำนวนใดคูณตัวเองได้ 144? 12 × 12 = 144"),
   "14 m": say("14 × 14 = 196, not 144. 12 × 12 = 144.", "14 × 14 = 196 ไม่ใช่ 144 แต่ 12 × 12 = 144")}),
 ("A 12 cm square paper has two corners cut off", {
   "126 cm²": say("126 cm² takes away only one corner. Take away both: 144 - 18 - 18 = 108 cm².", "126 cm² ลบมุมแค่มุมเดียว ต้องลบทั้งสอง: 144 - 18 - 18 = 108 cm²"),
   "36 cm²": say("36 cm² is the 2 corners cut off. The pentagon is what is left: 144 - 36 = 108 cm².", "36 cm² คือ 2 มุมที่ตัดออก รูปห้าเหลี่ยมคือส่วนที่เหลือ: 144 - 36 = 108 cm²"),
   "144 cm²": say("144 cm² is the whole square before cutting. 144 - 18 - 18 = 108 cm².", "144 cm² คือสี่เหลี่ยมทั้งรูปก่อนตัด 144 - 18 - 18 = 108 cm²")}),
 ("A plot of 156 m² costs", {
   "187,200 baht": say("187,200 has one 0 too few. 156 × 12,000 = 1,872,000 baht.", "187,200 มีเลข 0 ขาดไปหนึ่งตัว 156 × 12,000 = 1,872,000 baht"),
   "168,000 baht": say("168,000 is 156 + 12 then × 1,000. Multiply: 156 × 12,000 = 1,872,000 baht.", "168,000 มาจาก 156 + 12 แล้ว × 1,000 ต้องคูณ: 156 × 12,000 = 1,872,000 baht"),
   "18,720,000 baht": say("18,720,000 has one 0 too many. 156 × 12,000 = 1,872,000 baht.", "18,720,000 มีเลข 0 เกินมาหนึ่งตัว 156 × 12,000 = 1,872,000 baht")}),
 ("A 150 cm wire makes 5 long and 5 short sides", {
   "15 cm": say("15 cm is 150 ÷ 10, one side. One long + one short: 150 ÷ 5 = 30 cm.", "15 cm คือ 150 ÷ 10 เป็นด้านเดียว ด้านยาวหนึ่งด้าน + ด้านสั้นหนึ่งด้าน: 150 ÷ 5 = 30 cm"),
   "75 cm": say("75 cm is 150 ÷ 2. There are 5 pairs: 150 ÷ 5 = 30 cm.", "75 cm คือ 150 ÷ 2 แต่มี 5 คู่: 150 ÷ 5 = 30 cm"),
   "60 cm": say("60 cm is 2 pairs. One pair: 150 ÷ 5 = 30 cm.", "60 cm คือ 2 คู่ คู่เดียว: 150 ÷ 5 = 30 cm")}),
 ("A fence is 1,500 m all round", {
   "117.5 m": check("117.5 m", "1,500 - 1,392.5 = 107.5 m"),
   "2,892.5 m": say("2,892.5 m is 1,500 + 1,392.5. Left over means take away: 107.5 m.", "2,892.5 m คือ 1,500 + 1,392.5 ส่วนที่เหลือหมายถึงการลบ: 107.5 m"),
   "100 m": say("100 m forgets the 7.5. 1,500 - 1,392.5 = 107.5 m.", "100 m ลืม 7.5 1,500 - 1,392.5 = 107.5 m")}),
 ("8 right triangles", {
   "96 cm²": say("96 cm² forgets the ½. One triangle is ½ × 3 × 4 = 6, so 6 × 8 = 48 cm².", "96 cm² ลืมคูณ ½ รูปเดียวคือ ½ × 3 × 4 = 6 จึงได้ 6 × 8 = 48 cm²"),
   "24 cm²": say("24 cm² is only 4 triangles. There are 8: 6 × 8 = 48 cm².", "24 cm² คือรูปสามเหลี่ยม 4 รูปเท่านั้น มี 8 รูป: 6 × 8 = 48 cm²"),
   "84 cm²": check("84 cm²", "6 × 8 = 48 cm²")}),
 ("Janice used the slanted side", {
   "15 cm²": say("15 cm² is Janice's mistake: it uses the slanted 5 cm side. Use the height 4 cm: ½ × 6 × 4 = 12 cm².", "15 cm² คือที่ Janice คิดผิด ใช้ด้านเอียง 5 cm ต้องใช้ความสูง 4 cm: ½ × 6 × 4 = 12 cm²"),
   "24 cm²": say("24 cm² forgets the ½. ½ × 6 × 4 = 12 cm².", "24 cm² ลืมคูณ ½: ½ × 6 × 4 = 12 cm²"),
   "30 cm²": say("30 cm² uses the slanted side and forgets the ½. ½ × 6 × 4 = 12 cm².", "30 cm² ใช้ด้านเอียงและลืมคูณ ½: ½ × 6 × 4 = 12 cm²")}),
]
