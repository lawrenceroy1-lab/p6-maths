# Why each wrong option is wrong: Unit 11 bank (content/bank11.json, same order).
from common import check, say


def no2(x, work):
    return say(f"{x} is π × radius. Circumference needs 2 × π × radius: {work}.", f"{x} คือ π × รัศมี เส้นรอบวงต้องใช้ 2 × π × รัศมี: {work}")


def area_not_c(x):
    return say(f"{x} is the area (π × radius × radius). Circumference is 2 × π × radius.", f"{x} คือพื้นที่ (π × รัศมี × รัศมี) เส้นรอบวงคือ 2 × π × รัศมี")


def d_as_r(x):
    return say(f"{x} uses the diameter as the radius. Halve the diameter first.", f"{x} ใช้เส้นผ่านศูนย์กลางเป็นรัศมี ต้องหารครึ่งเส้นผ่านศูนย์กลางก่อน")


def circ_not_a(x):
    return say(f"{x} is the circumference. Area is π × radius × radius.", f"{x} คือเส้นรอบวง พื้นที่คือ π × รัศมี × รัศมี")


def r_only(x):
    return say(f"{x} is π × radius. Area multiplies by the radius twice: π × radius × radius.", f"{x} คือ π × รัศมี พื้นที่ต้องคูณรัศมีสองครั้ง: π × รัศมี × รัศมี")


W = [
 ("O is the center. Find the circumference", {"8π cm": no2("8π cm", "2 × π × 8 = 16π cm"), "64π cm": area_not_c("64π"), "32π cm": d_as_r("32π cm")}),
 ("O is the center. Find the circumference", {"7π cm": no2("7π cm", "2 × π × 7 = 14π cm"), "49π cm": area_not_c("49π"), "28π cm": d_as_r("28π cm")}),
 ("O is the center. Find the circumference", {
   "62π cm": say("62π cm is 2 × π × 31, but 31 cm is the diameter. Circumference = π × diameter = 31π cm.", "62π cm คือ 2 × π × 31 แต่ 31 cm คือเส้นผ่านศูนย์กลาง เส้นรอบวง = π × เส้นผ่านศูนย์กลาง = 31π cm"),
   "15.5π cm": say("15.5π cm is π × radius. Circumference = π × diameter = 31π cm.", "15.5π cm คือ π × รัศมี เส้นรอบวง = π × เส้นผ่านศูนย์กลาง = 31π cm"),
   "961π cm": say("961 is 31 × 31. That is not a circumference. π × 31 = 31π cm.", "961 คือ 31 × 31 ไม่ใช่เส้นรอบวง π × 31 = 31π cm")}),
 ("O is the center. Find the circumference", {"8.5π cm": no2("8.5π cm", "2 × π × 8.5 = 17π cm"), "72.25π cm": area_not_c("72.25π"), "34π cm": d_as_r("34π cm")}),
 ("Radius 42 cm. Find the circumference", {"132 cm": no2("132 cm", "2 × 22/7 × 42 = 264 cm"), "5,544 cm": area_not_c("5,544"),
   "528 cm": say("528 cm doubles twice. 2 × 22/7 × 42 = 264 cm.", "528 cm คูณสองถึงสองครั้ง 2 × 22/7 × 42 = 264 cm")}),
 ("Radius 35 m. Find the circumference", {"110 m": no2("110 m", "2 × 22/7 × 35 = 220 m"), "3,850 m": area_not_c("3,850"),
   "440 m": say("440 m doubles twice. 2 × 22/7 × 35 = 220 m.", "440 m คูณสองถึงสองครั้ง 2 × 22/7 × 35 = 220 m")}),
 ("Radius 6 m. Find the area", {"37.68 m²": circ_not_a("37.68"), "18.84 m²": r_only("18.84"),
   "452.16 m²": say("452.16 uses 12 m (the diameter). Area uses the radius: 3.14 × 6 × 6 = 113.04 m².", "452.16 ใช้ 12 m (เส้นผ่านศูนย์กลาง) พื้นที่ต้องใช้รัศมี: 3.14 × 6 × 6 = 113.04 m²")}),
 ("A semicircle has diameter 32 cm", {
   "803.84 cm²": say("803.84 cm² is the whole circle. A semicircle is half: 803.84 ÷ 2 = 401.92 cm².", "803.84 cm² คือวงกลมทั้งวง ครึ่งวงกลมเป็นครึ่งหนึ่ง: 803.84 ÷ 2 = 401.92 cm²"),
   "1,607.68 cm²": d_as_r("1,607.68 cm²"),
   "50.24 cm²": say("50.24 is 3.14 × 16. Area multiplies by the radius twice: ½ × 3.14 × 16 × 16 = 401.92 cm².", "50.24 คือ 3.14 × 16 พื้นที่ต้องคูณรัศมีสองครั้ง: ½ × 3.14 × 16 × 16 = 401.92 cm²")}),
 ("An acrylic sheet is 2 quarter circles", {
   "39.7 cm": say("39.7 cm forgets the two 5 cm sides. 15.7 + 12 + 12 + 5 + 5 = 49.7 cm.", "39.7 cm ลืมด้าน 5 cm ทั้งสองด้าน 15.7 + 12 + 12 + 5 + 5 = 49.7 cm"),
   "31.4 cm": say("31.4 cm is a whole circle. 2 quarter arcs are only half: 15.7 cm, then add the straight sides: 49.7 cm.", "31.4 cm คือวงกลมทั้งวง ส่วนโค้ง 2 ส่วนสี่เป็นแค่ครึ่งวง: 15.7 cm แล้วบวกด้านตรง: 49.7 cm"),
   "44.7 cm": say("44.7 cm forgets one 5 cm side. 15.7 + 12 + 12 + 5 + 5 = 49.7 cm.", "44.7 cm ลืมด้าน 5 cm ไปหนึ่งด้าน 15.7 + 12 + 12 + 5 + 5 = 49.7 cm")}),
 ("A wire forms 2 semicircles and 2 quarter circles", {
   "31.4 cm": say("31.4 cm is only the 2 semicircles. Add the 2 quarter circles too: 3 half circles = 47.1 cm.", "31.4 cm คือครึ่งวงกลม 2 ส่วนเท่านั้น ต้องบวกเสี้ยววงกลม 2 ส่วนด้วย: ครึ่งวงกลม 3 ส่วน = 47.1 cm"),
   "62.8 cm": say("62.8 cm counts the quarter circles as halves. 2 halves + 2 quarters = 3 halves: 47.1 cm.", "62.8 cm นับเสี้ยววงกลมเป็นครึ่งวงกลม ครึ่ง 2 + เสี้ยว 2 = ครึ่ง 3 ส่วน: 47.1 cm"),
   "94.2 cm": say("94.2 cm is 3 whole circles. It is 3 half circles: 47.1 cm.", "94.2 cm คือวงกลมเต็ม 3 วง แต่ที่ถูกคือครึ่งวงกลม 3 ส่วน: 47.1 cm")}),
 ("Radius 7 m. Circumference?", {"22 m": no2("22 m", "2 × 22/7 × 7 = 44 m"), "154 m": area_not_c("154"),
   "88 m": say("88 m doubles twice. 2 × 22/7 × 7 = 44 m.", "88 m คูณสองถึงสองครั้ง 2 × 22/7 × 7 = 44 m")}),
 ("Diameter 21 cm. Circumference?", {
   "33 cm": say("33 cm is π × radius. With the diameter it is π × 21: 22/7 × 21 = 66 cm.", "33 cm คือ π × รัศมี ถ้าใช้เส้นผ่านศูนย์กลางคือ π × 21: 22/7 × 21 = 66 cm"),
   "132 cm": say("132 cm is 2 × π × 21, but 21 cm is the diameter. π × 21 = 66 cm.", "132 cm คือ 2 × π × 21 แต่ 21 cm คือเส้นผ่านศูนย์กลาง π × 21 = 66 cm"),
   "1,386 cm": say("1,386 is 22/7 × 21 × 21: an area, using the diameter. Circumference: 22/7 × 21 = 66 cm.", "1,386 คือ 22/7 × 21 × 21 เป็นพื้นที่และใช้เส้นผ่านศูนย์กลาง เส้นรอบวง: 22/7 × 21 = 66 cm")}),
 ("Semicircle, diameter 10 cm. Perimeter?", {
   "15.7 cm": say("15.7 cm is only the curved part. Add the straight diameter: 15.7 + 10 = 25.7 cm.", "15.7 cm คือส่วนโค้งเท่านั้น ต้องบวกเส้นผ่านศูนย์กลางที่เป็นเส้นตรง: 15.7 + 10 = 25.7 cm"),
   "31.4 cm": say("31.4 cm is the whole circle. A semicircle has half the curve plus the diameter: 25.7 cm.", "31.4 cm คือวงกลมทั้งวง ครึ่งวงกลมมีส่วนโค้งครึ่งเดียวบวกเส้นผ่านศูนย์กลาง: 25.7 cm"),
   "20.7 cm": say("20.7 cm adds the radius (5 cm). The straight side is the diameter: 15.7 + 10 = 25.7 cm.", "20.7 cm บวกรัศมี (5 cm) แต่ด้านตรงคือเส้นผ่านศูนย์กลาง: 15.7 + 10 = 25.7 cm")}),
 ("Quarter circle, radius 5 cm. Perimeter?", {
   "7.85 cm": say("7.85 cm is only the curved part. Add the 2 straight radii: 7.85 + 5 + 5 = 17.85 cm.", "7.85 cm คือส่วนโค้งเท่านั้น ต้องบวกรัศมี 2 เส้น: 7.85 + 5 + 5 = 17.85 cm"),
   "12.85 cm": say("12.85 cm adds only one radius. There are 2: 7.85 + 5 + 5 = 17.85 cm.", "12.85 cm บวกรัศมีแค่เส้นเดียว แต่มี 2 เส้น: 7.85 + 5 + 5 = 17.85 cm"),
   "31.4 cm": say("31.4 cm is the whole circle. A quarter circle: 7.85 + 5 + 5 = 17.85 cm.", "31.4 cm คือวงกลมทั้งวง เสี้ยววงกลม: 7.85 + 5 + 5 = 17.85 cm")}),
 ("Radius 40 cm. Circumference?", {"125.6 cm": no2("125.6 cm", "2 × 3.14 × 40 = 251.2 cm"), "5,024 cm": area_not_c("5,024"),
   "502.4 cm": say("502.4 cm doubles twice. 2 × 3.14 × 40 = 251.2 cm.", "502.4 cm คูณสองถึงสองครั้ง 2 × 3.14 × 40 = 251.2 cm")}),
 ("Diameter 20.5 cm. Circumference?", {
   "128.74 cm": say("128.74 cm is 2 × π × 20.5, but 20.5 cm is the diameter. 3.14 × 20.5 = 64.37 cm.", "128.74 cm คือ 2 × π × 20.5 แต่ 20.5 cm คือเส้นผ่านศูนย์กลาง 3.14 × 20.5 = 64.37 cm"),
   "32.19 cm": say("32.19 cm is π × radius. Use the diameter: 3.14 × 20.5 = 64.37 cm.", "32.19 cm คือ π × รัศมี ต้องใช้เส้นผ่านศูนย์กลาง: 3.14 × 20.5 = 64.37 cm"),
   "41 cm": say("41 cm is 2 × 20.5. Multiply by π: 3.14 × 20.5 = 64.37 cm.", "41 cm คือ 2 × 20.5 ต้องคูณด้วย π: 3.14 × 20.5 = 64.37 cm")}),
 ("Estimate the circumference", {
   "About 13 cm": say("13 cm is the diameter. The way round is about 3 times longer: 3 × 13 = 39 cm.", "13 cm คือเส้นผ่านศูนย์กลาง เส้นรอบวงยาวประมาณ 3 เท่า: 3 × 13 = 39 cm"),
   "About 26 cm": say("26 cm is only 2 × the diameter. It is about 3 ×: 3 × 13 = 39 cm.", "26 cm คือ 2 เท่าของเส้นผ่านศูนย์กลาง ต้องประมาณ 3 เท่า: 3 × 13 = 39 cm"),
   "About 169 cm": say("169 is 13 × 13. That is not a length round a circle. About 3 × 13 = 39 cm.", "169 คือ 13 × 13 ไม่ใช่ความยาวรอบวงกลม ประมาณ 3 × 13 = 39 cm")}),
 ("Radius 8.4 cm. Circumference?", {"26.4 cm": no2("26.4 cm", "2 × 22/7 × 8.4 = 52.8 cm"), "221.76 cm": area_not_c("221.76"),
   "16.8 cm": say("16.8 cm is the diameter (2 × 8.4). Multiply by π: 22/7 × 16.8 = 52.8 cm.", "16.8 cm คือเส้นผ่านศูนย์กลาง (2 × 8.4) ต้องคูณด้วย π: 22/7 × 16.8 = 52.8 cm")}),
 ("Diameter 18 cm. Circumference?", {
   "113.04 cm": say("113.04 cm is 2 × π × 18, but 18 cm is the diameter. 3.14 × 18 = 56.52 cm.", "113.04 cm คือ 2 × π × 18 แต่ 18 cm คือเส้นผ่านศูนย์กลาง 3.14 × 18 = 56.52 cm"),
   "28.26 cm": say("28.26 cm is π × radius. Use the diameter: 3.14 × 18 = 56.52 cm.", "28.26 cm คือ π × รัศมี ต้องใช้เส้นผ่านศูนย์กลาง: 3.14 × 18 = 56.52 cm"),
   "254.34 cm": area_not_c("254.34")}),
 ("3 quarter circles of radius 21 cm", {
   "99 cm": say("99 cm is only the curved part. Add the 2 radii: 99 + 21 + 21 = 141 cm.", "99 cm คือส่วนโค้งเท่านั้น ต้องบวกรัศมี 2 เส้น: 99 + 21 + 21 = 141 cm"),
   "132 cm": say("132 cm is a whole circle. Take ¾ of it (99 cm), then add the 2 radii: 141 cm.", "132 cm คือวงกลมทั้งวง ต้องเอา ¾ ของมัน (99 cm) แล้วบวกรัศมี 2 เส้น: 141 cm"),
   "174 cm": say("174 cm uses the whole circle: 132 + 21 + 21. Only ¾ of the circle: 99 + 21 + 21 = 141 cm.", "174 cm ใช้วงกลมทั้งวง: 132 + 21 + 21 ต้องใช้แค่ ¾ ของวงกลม: 99 + 21 + 21 = 141 cm")}),
 ("A coaster has diameter 6 cm", {
   "36π cm²": say("36π uses the diameter: 6 × 6. Use the radius: π × 3 × 3 = 9π cm².", "36π ใช้เส้นผ่านศูนย์กลาง: 6 × 6 ต้องใช้รัศมี: π × 3 × 3 = 9π cm²"),
   "6π cm²": say("6π is π × diameter, the circumference. Area: π × 3 × 3 = 9π cm².", "6π คือ π × เส้นผ่านศูนย์กลาง เป็นเส้นรอบวง พื้นที่: π × 3 × 3 = 9π cm²"),
   "3π cm²": say("3π is π × radius. Multiply by the radius twice: π × 3 × 3 = 9π cm².", "3π คือ π × รัศมี ต้องคูณรัศมีสองครั้ง: π × 3 × 3 = 9π cm²")}),
 ("Radius 14 cm. Area?", {"88 cm²": circ_not_a("88"),
   "308 cm²": say("308 cm² is half the circle. The whole area: 22/7 × 14 × 14 = 616 cm².", "308 cm² คือครึ่งวงกลม พื้นที่ทั้งวง: 22/7 × 14 × 14 = 616 cm²"),
   "1,232 cm²": say("1,232 cm² is double. 22/7 × 14 × 14 = 616 cm².", "1,232 cm² คือสองเท่า 22/7 × 14 × 14 = 616 cm²")}),
 ("Diameter 42 m. Area?", {"5,544 m²": d_as_r("5,544 m²"), "132 m²": circ_not_a("132"),
   "693 m²": say("693 m² is half the circle. The whole area: 22/7 × 21 × 21 = 1,386 m².", "693 m² คือครึ่งวงกลม พื้นที่ทั้งวง: 22/7 × 21 × 21 = 1,386 m²")}),
 ("Radius 18 cm. Area?", {"113.04 cm²": circ_not_a("113.04"),
   "254.34 cm²": say("254.34 uses 9 cm, half the radius. Area: 3.14 × 18 × 18 = 1,017.36 cm².", "254.34 ใช้ 9 cm ซึ่งเป็นครึ่งของรัศมี พื้นที่: 3.14 × 18 × 18 = 1,017.36 cm²"),
   "56.52 cm²": r_only("56.52")}),
 ("Diameter 26 m. Area?", {"2,122.64 m²": d_as_r("2,122.64 m²"), "81.64 m²": circ_not_a("81.64"), "40.82 m²": r_only("40.82")}),
 ("Radius 9.2 cm. Area in terms of π?", {"18.4π cm²": circ_not_a("18.4π"), "9.2π cm²": r_only("9.2π"),
   "42.32π cm²": say("42.32π is half. π × 9.2 × 9.2 = 84.64π cm².", "42.32π คือครึ่งหนึ่ง π × 9.2 × 9.2 = 84.64π cm²")}),
 ("Diameter 38 m. Area in terms of π?", {"1,444π m²": d_as_r("1,444π m²"), "38π m²": circ_not_a("38π"), "19π m²": r_only("19π")}),
 ("Radius 4 m. Area?", {"25.12 m²": circ_not_a("25.12"), "12.56 m²": r_only("12.56"), "200.96 m²": d_as_r("200.96 m²")}),
 ("Diameter 34 cm. Area?", {"3,629.84 cm²": d_as_r("3,629.84 cm²"), "106.76 cm²": circ_not_a("106.76"),
   "453.73 cm²": say("453.73 cm² is half the circle. 3.14 × 17 × 17 = 907.46 cm².", "453.73 cm² คือครึ่งวงกลม 3.14 × 17 × 17 = 907.46 cm²")}),
 ("Semicircle with diameter 28 cm", {
   "616 cm²": say("616 cm² is the whole circle. A semicircle is half: 616 ÷ 2 = 308 cm².", "616 cm² คือวงกลมทั้งวง ครึ่งวงกลมเป็นครึ่งหนึ่ง: 616 ÷ 2 = 308 cm²"),
   "1,232 cm²": d_as_r("1,232 cm²"),
   "44 cm²": say("44 is 22/7 × 14, a length round the circle. Area: ½ × 22/7 × 14 × 14 = 308 cm².", "44 คือ 22/7 × 14 เป็นความยาวรอบวง พื้นที่: ½ × 22/7 × 14 × 14 = 308 cm²")}),
 ("Quarter circle with radius 21 cm", {
   "1,386 cm²": say("1,386 cm² is the whole circle. A quarter: 1,386 ÷ 4 = 346.5 cm².", "1,386 cm² คือวงกลมทั้งวง หนึ่งในสี่: 1,386 ÷ 4 = 346.5 cm²"),
   "693 cm²": say("693 cm² is half the circle. A quarter: 1,386 ÷ 4 = 346.5 cm².", "693 cm² คือครึ่งวงกลม หนึ่งในสี่: 1,386 ÷ 4 = 346.5 cm²"),
   "33 cm²": say("33 is a quarter of the circumference (132 ÷ 4). Area: 1,386 ÷ 4 = 346.5 cm².", "33 คือหนึ่งในสี่ของเส้นรอบวง (132 ÷ 4) พื้นที่: 1,386 ÷ 4 = 346.5 cm²")}),
 ("A circular paper has diameter 14 cm", {"615.44 cm²": d_as_r("615.44 cm²"), "43.96 cm²": circ_not_a("43.96"), "21.98 cm²": r_only("21.98")}),
 ("A circular field has diameter 12.5 m", {
   "78.5 m": say("78.5 m is 2 × π × 12.5, but 12.5 m is the diameter. 3.14 × 12.5 = 39.25 m.", "78.5 m คือ 2 × π × 12.5 แต่ 12.5 m คือเส้นผ่านศูนย์กลาง 3.14 × 12.5 = 39.25 m"),
   "122.66 m": say("122.66 is the area (π × radius × radius). We want the length round: 3.14 × 12.5 = 39.25 m.", "122.66 คือพื้นที่ (π × รัศมี × รัศมี) แต่โจทย์ถามความยาวรอบวง: 3.14 × 12.5 = 39.25 m"),
   "19.63 m": say("19.63 m is π × radius. Use the diameter: 3.14 × 12.5 = 39.25 m.", "19.63 m คือ π × รัศมี ต้องใช้เส้นผ่านศูนย์กลาง: 3.14 × 12.5 = 39.25 m")}),
 ("A semicircle (radius 10 cm) has a triangle", {
   "157.14 cm²": say("157.14 cm² is the whole semicircle. Take away the triangle: 157.14 - 100 = 57.14 cm².", "157.14 cm² คือครึ่งวงกลมทั้งหมด ต้องลบรูปสามเหลี่ยม: 157.14 - 100 = 57.14 cm²"),
   "100 cm²": say("100 cm² is the triangle. The shaded part is what is left: 157.14 - 100 = 57.14 cm².", "100 cm² คือรูปสามเหลี่ยม ส่วนแรเงาคือส่วนที่เหลือ: 157.14 - 100 = 57.14 cm²"),
   "214.29 cm²": say("214.29 cm² uses the whole circle (314.29 - 100). It is a semicircle: 157.14 - 100 = 57.14 cm².", "214.29 cm² ใช้วงกลมทั้งวง (314.29 - 100) แต่เป็นครึ่งวงกลม: 157.14 - 100 = 57.14 cm²")}),
 ("A table has radius 26.5 cm", {
   "83.29 cm": no2("83.29 cm", "2 × π × 26.5 ≈ 166.57 cm"), "2,207.07 cm": area_not_c("2,207.07"),
   "53 cm": say("53 cm is the diameter (2 × 26.5). Multiply by π to go round: about 166.57 cm.", "53 cm คือเส้นผ่านศูนย์กลาง (2 × 26.5) ต้องคูณด้วย π: ประมาณ 166.57 cm")}),
 ("A wheel of radius 25 cm makes 50 turns", {
   "7,850 m": say("7,850 is in cm. Change to metres: 7,850 ÷ 100 = 78.5 m.", "7,850 เป็น cm ต้องเปลี่ยนเป็นเมตร: 7,850 ÷ 100 = 78.5 m"),
   "157 m": say("157 m uses 50 cm as the radius. 1 turn = 2 × 3.14 × 25 = 157 cm, 50 × 157 = 7,850 cm = 78.5 m.", "157 m ใช้ 50 cm เป็นรัศมี 1 รอบ = 2 × 3.14 × 25 = 157 cm, 50 × 157 = 7,850 cm = 78.5 m"),
   "39.25 m": say("39.25 m forgets the 2 in 2 × π × radius. 1 turn = 157 cm, so 50 turns = 78.5 m.", "39.25 m ลืม 2 ใน 2 × π × รัศมี 1 รอบ = 157 cm จึงได้ 50 รอบ = 78.5 m")}),
 ("A wheel of diameter 49 cm rolls 924 cm", {
   "154": say("154 cm is the length of 1 turn. Turns = 924 ÷ 154 = 6.", "154 cm คือระยะทาง 1 รอบ จำนวนรอบ = 924 ÷ 154 = 6"),
   "19": say("19 comes from 924 ÷ 49, the diameter. Divide by the length of 1 turn: 924 ÷ 154 = 6.", "19 มาจาก 924 ÷ 49 ซึ่งเป็นเส้นผ่านศูนย์กลาง ต้องหารด้วยระยะ 1 รอบ: 924 ÷ 154 = 6"),
   "3": say("3 uses 49 cm as the radius (1 turn = 308 cm). 1 turn = 22/7 × 49 = 154 cm, so 924 ÷ 154 = 6.", "3 ใช้ 49 cm เป็นรัศมี (1 รอบ = 308 cm) 1 รอบ = 22/7 × 49 = 154 cm จึงได้ 924 ÷ 154 = 6")}),
 ("⅓ of a circle with radius 9 cm", {
   "18.84 cm": say("18.84 cm is only the curved part. Add the 2 radii: 18.84 + 9 + 9 = 36.84 cm.", "18.84 cm คือส่วนโค้งเท่านั้น ต้องบวกรัศมี 2 เส้น: 18.84 + 9 + 9 = 36.84 cm"),
   "56.52 cm": say("56.52 cm is the whole circle. Take ⅓ of it (18.84 cm), then add 9 + 9: 36.84 cm.", "56.52 cm คือวงกลมทั้งวง ต้องเอา ⅓ ของมัน (18.84 cm) แล้วบวก 9 + 9: 36.84 cm"),
   "27.84 cm": say("27.84 cm adds only one radius. There are 2: 18.84 + 9 + 9 = 36.84 cm.", "27.84 cm บวกรัศมีแค่เส้นเดียว แต่มี 2 เส้น: 18.84 + 9 + 9 = 36.84 cm")}),
 ("A 28 cm square handkerchief", {
   "784 cm²": say("784 cm² is only the square. Add the semicircles: 784 + 616 = 1,400 cm².", "784 cm² คือสี่เหลี่ยมจัตุรัสเท่านั้น ต้องบวกครึ่งวงกลม: 784 + 616 = 1,400 cm²"),
   "2,016 cm²": say("2,016 cm² counts each semicircle as a whole circle. 8 semicircles = 4 circles: 784 + 616 = 1,400 cm².", "2,016 cm² นับครึ่งวงกลมแต่ละอันเป็นวงกลมเต็ม ครึ่งวงกลม 8 อัน = วงกลม 4 วง: 784 + 616 = 1,400 cm²"),
   "1,092 cm²": say("1,092 cm² adds only 2 circles (308). 8 semicircles = 4 circles: 784 + 616 = 1,400 cm².", "1,092 cm² บวกวงกลมแค่ 2 วง (308) ครึ่งวงกลม 8 อัน = วงกลม 4 วง: 784 + 616 = 1,400 cm²")}),
 ("2 wheels (radius 7 cm)", {
   "8 seconds": say("8 is the number of turns. Each takes 2 seconds: 8 × 2 = 16 seconds.", "8 คือจำนวนรอบ แต่ละรอบใช้ 2 วินาที: 8 × 2 = 16 วินาที"),
   "32 seconds": say("32 seconds counts 4 seconds a turn. It is 2 seconds: 8 × 2 = 16 seconds.", "32 วินาทีนับรอบละ 4 วินาที แต่ที่ถูกคือ 2 วินาที: 8 × 2 = 16 วินาที"),
   "4 seconds": say("4 is 8 ÷ 2. Multiply: 8 turns × 2 seconds = 16 seconds.", "4 คือ 8 ÷ 2 ต้องคูณ: 8 รอบ × 2 วินาที = 16 วินาที")}),
]
