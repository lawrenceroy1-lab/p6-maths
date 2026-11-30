# Why each wrong option is wrong: Unit 12 bank (content/bank12.json, same order).
from common import check, say


def part(x, what_en, what_th, work):
    return say(f"{x} is only {what_en}. Add all the parts: {work}.", f"{x} คือ{what_th}เท่านั้น ต้องรวมทุกส่วน: {work}")


W = [
 ("An L-shaped solid is 6 cm deep", {
   "432 cm³": say("432 is the front area (cm²). Multiply by the depth: 432 × 6 = 2,592 cm³.", "432 คือพื้นที่ด้านหน้า (cm²) ต้องคูณความลึก: 432 × 6 = 2,592 cm³"),
   "1,620 cm³": part("1,620 cm³", "the column (15 × 18 × 6)", "เสา (15 × 18 × 6)", "432 × 6 = 2,592 cm³"),
   "2,952 cm³": check("2,952 cm³", "432 × 6 = 2,592 cm³")}),
 ("A step solid", {
   "7,920 cm³": part("7,920 cm³", "the bottom block", "ก้อนล่าง", "7,920 + 3,960 = 11,880 cm³"),
   "3,960 cm³": part("3,960 cm³", "the top block", "ก้อนบน", "7,920 + 3,960 = 11,880 cm³"),
   "15,840 cm³": say("15,840 counts the big block twice. 7,920 + 3,960 = 11,880 cm³.", "15,840 นับก้อนใหญ่สองครั้ง 7,920 + 3,960 = 11,880 cm³")}),
 ("A 12 m × 18 m × 30 m block has", {
   "6,480 m³": say("6,480 m³ forgets the hole. Take it away: 6,480 - 3,360 = 3,120 m³.", "6,480 m³ ลืมช่องที่เจาะ ต้องลบออก: 6,480 - 3,360 = 3,120 m³"),
   "3,360 m³": say("3,360 m³ is the hole. The solid is what is left: 6,480 - 3,360 = 3,120 m³.", "3,360 m³ คือช่องที่เจาะ ส่วนที่เป็นเนื้อคือส่วนที่เหลือ: 6,480 - 3,360 = 3,120 m³"),
   "9,840 m³": say("9,840 adds the hole. Take it away: 6,480 - 3,360 = 3,120 m³.", "9,840 บวกช่องที่เจาะ ต้องลบออก: 6,480 - 3,360 = 3,120 m³")}),
 ("Tank A (30 × 10 × 20 cm) is full", {
   "6,000 cm³": say("6,000 cm³ is only the water from A. B already had 4,500: 6,000 + 4,500 = 10,500 cm³.", "6,000 cm³ คือน้ำจาก A เท่านั้น B มีอยู่แล้ว 4,500: 6,000 + 4,500 = 10,500 cm³"),
   "4,500 cm³": say("4,500 cm³ is what B had before. Add A: 6,000 + 4,500 = 10,500 cm³.", "4,500 cm³ คือน้ำที่ B มีอยู่ก่อน ต้องบวก A: 6,000 + 4,500 = 10,500 cm³"),
   "18,000 cm³": say("18,000 cm³ is B full (50 × 12 × 30). The water is 6,000 + 4,500 = 10,500 cm³.", "18,000 cm³ คือ B เมื่อเต็ม (50 × 12 × 30) น้ำมี 6,000 + 4,500 = 10,500 cm³")}),
 ("Tank B (base 50 cm × 12 cm) now holds", {
   "175 cm": say("175 cm has the decimal point in the wrong place. 10,500 ÷ 600 = 17.5 cm.", "175 cm วางจุดทศนิยมผิดที่ 10,500 ÷ 600 = 17.5 cm"),
   "21 cm": say("21 cm divides by 500, not by the base area. 10,500 ÷ (50 × 12) = 17.5 cm.", "21 cm หารด้วย 500 ไม่ใช่พื้นที่ฐาน 10,500 ÷ (50 × 12) = 17.5 cm"),
   "7.5 cm": say("7.5 cm is the old height (4,500 ÷ 600). Now: 10,500 ÷ 600 = 17.5 cm.", "7.5 cm คือความสูงเดิม (4,500 ÷ 600) ตอนนี้: 10,500 ÷ 600 = 17.5 cm")}),
 ("A solid has 14 unit cubes", {
   "7 cubic units": say("7 is half. Each cube is 1 cubic unit: 14 cubes = 14 cubic units.", "7 คือครึ่งหนึ่ง ลูกบาศก์แต่ละลูกคือ 1 ลูกบาศก์หน่วย: 14 ลูก = 14 ลูกบาศก์หน่วย"),
   "28 cubic units": say("28 is double. Each cube is 1 cubic unit: 14 cubic units.", "28 คือสองเท่า ลูกบาศก์แต่ละลูกคือ 1 ลูกบาศก์หน่วย: 14 ลูกบาศก์หน่วย"),
   "14 square units": say("Square units are for area. Volume is in cubic units: 14 cubic units.", "ตารางหน่วยใช้กับพื้นที่ ปริมาตรใช้ลูกบาศก์หน่วย: 14 ลูกบาศก์หน่วย")}),
 ("A cube is 2 cm by 2 cm by 2 cm", {
   "6 cm³": say("6 is 2 + 2 + 2. Volume multiplies: 2 × 2 × 2 = 8 cm³.", "6 คือ 2 + 2 + 2 ปริมาตรต้องคูณ: 2 × 2 × 2 = 8 cm³"),
   "4 cm³": say("4 is 2 × 2, one face. Multiply by the third 2: 2 × 2 × 2 = 8 cm³.", "4 คือ 2 × 2 เป็นหน้าเดียว ต้องคูณ 2 อีกครั้ง: 2 × 2 × 2 = 8 cm³"),
   "12 cm³": check("12 cm³", "2 × 2 × 2 = 8 cm³")}),
 ("A cuboid is 8 m by 4 m by 3 m", {
   "15 m³": say("15 is 8 + 4 + 3. Volume multiplies: 8 × 4 × 3 = 96 m³.", "15 คือ 8 + 4 + 3 ปริมาตรต้องคูณ: 8 × 4 × 3 = 96 m³"),
   "32 m³": say("32 is 8 × 4, only the base. Multiply by the height: 32 × 3 = 96 m³.", "32 คือ 8 × 4 เป็นแค่ฐาน ต้องคูณความสูง: 32 × 3 = 96 m³"),
   "88 m³": check("88 m³", "8 × 4 × 3 = 96 m³")}),
 ("A tank 32 × 18 × 20 cm is ⅔ full", {
   "11,520 cm³": say("11,520 cm³ is the full tank. Only ⅔ is water: 11,520 ÷ 3 × 2 = 7,680 cm³.", "11,520 cm³ คือถังเต็ม น้ำมีแค่ ⅔: 11,520 ÷ 3 × 2 = 7,680 cm³"),
   "3,840 cm³": say("3,840 cm³ is only ⅓. ⅔ is 3,840 × 2 = 7,680 cm³.", "3,840 cm³ คือ ⅓ เท่านั้น ⅔ คือ 3,840 × 2 = 7,680 cm³"),
   "5,760 cm³": say("5,760 cm³ is half. ⅔ is 11,520 ÷ 3 × 2 = 7,680 cm³.", "5,760 cm³ คือครึ่งหนึ่ง ⅔ คือ 11,520 ÷ 3 × 2 = 7,680 cm³")}),
 ("A cuboid has base area 70 cm² and volume 840 cm³", {
   "14 cm": check("14 cm", "840 ÷ 70 = 12 cm"),
   "910 cm": say("910 is 840 + 70. Height = volume ÷ base area: 840 ÷ 70 = 12 cm.", "910 คือ 840 + 70 ความสูง = ปริมาตร ÷ พื้นที่ฐาน: 840 ÷ 70 = 12 cm"),
   "770 cm": say("770 is 840 - 70. Divide: 840 ÷ 70 = 12 cm.", "770 คือ 840 - 70 ต้องหาร: 840 ÷ 70 = 12 cm")}),
 ("Volume 1,190 cm³, shaded face 85 cm²", {
   "1,105 cm": say("1,105 is 1,190 - 85. Divide: 1,190 ÷ 85 = 14 cm.", "1,105 คือ 1,190 - 85 ต้องหาร: 1,190 ÷ 85 = 14 cm"),
   "17 cm": check("17 cm", "1,190 ÷ 85 = 14 cm"), "12 cm": check("12 cm", "1,190 ÷ 85 = 14 cm")}),
 ("A cube's face has area 36 cm²", {
   "18 cm": say("18 is 36 ÷ 2. Which number times itself is 36? 6 × 6 = 36.", "18 คือ 36 ÷ 2 จำนวนใดคูณตัวเองได้ 36? 6 × 6 = 36"),
   "9 cm": say("9 is 36 ÷ 4. Which number times itself is 36? 6 × 6 = 36.", "9 คือ 36 ÷ 4 จำนวนใดคูณตัวเองได้ 36? 6 × 6 = 36"),
   "12 cm": say("12 is 36 ÷ 3. Which number times itself is 36? 6 × 6 = 36.", "12 คือ 36 ÷ 3 จำนวนใดคูณตัวเองได้ 36? 6 × 6 = 36")}),
 ("A cube has volume 512 m³", {
   "16 m": say("16 × 16 × 16 = 4,096, not 512. 8 × 8 × 8 = 512.", "16 × 16 × 16 = 4,096 ไม่ใช่ 512 แต่ 8 × 8 × 8 = 512"),
   "64 m": say("64 is 8 × 8, one face. The edge is 8 m: 8 × 8 × 8 = 512.", "64 คือ 8 × 8 เป็นหน้าเดียว ขอบยาว 8 m: 8 × 8 × 8 = 512"),
   "170.7 m": say("170.7 is 512 ÷ 3. Which number × itself × itself is 512? 8 × 8 × 8 = 512.", "170.7 คือ 512 ÷ 3 จำนวนใดคูณตัวเองสามครั้งได้ 512? 8 × 8 × 8 = 512")}),
 ("A solid: 12 × 1.5 × 4.5", {
   "81 cm³": part("81 cm³", "the first part", "ส่วนแรก", "81 + 57 = 138 cm³"),
   "57 cm³": part("57 cm³", "the second part", "ส่วนที่สอง", "81 + 57 = 138 cm³"),
   "128 cm³": check("128 cm³", "81 + 57 = 138 cm³")}),
 ("A container: column 5 × 4 × 15", {
   "640 m³": part("640 m³", "the base", "ฐาน", "300 + 640 = 940 m³"),
   "300 m³": part("300 m³", "the column", "เสา", "300 + 640 = 940 m³"),
   "760 m³": check("760 m³", "300 + 640 = 940 m³")}),
 ("Volume 6,480 cm³, shaded face 360 cm²", {
   "16 cm": check("16 cm", "6,480 ÷ 360 = 18 cm"),
   "6,120 cm": say("6,120 is 6,480 - 360. Divide: 6,480 ÷ 360 = 18 cm.", "6,120 คือ 6,480 - 360 ต้องหาร: 6,480 ÷ 360 = 18 cm"),
   "20 cm": check("20 cm", "6,480 ÷ 360 = 18 cm")}),
 ("Volume 7,644 cm³, shaded face 364 cm²", {
   "12 cm": check("12 cm", "7,644 ÷ 364 = 21 cm"),
   "7,280 cm": say("7,280 is 7,644 - 364. Divide: 7,644 ÷ 364 = 21 cm.", "7,280 คือ 7,644 - 364 ต้องหาร: 7,644 ÷ 364 = 21 cm"),
   "24 cm": check("24 cm", "7,644 ÷ 364 = 21 cm")}),
 ("A cube's face has area 169 cm²", {
   "84.5 cm": say("84.5 is 169 ÷ 2. Which number times itself is 169? 13 × 13 = 169.", "84.5 คือ 169 ÷ 2 จำนวนใดคูณตัวเองได้ 169? 13 × 13 = 169"),
   "16 cm": say("16 × 16 = 256, not 169. 13 × 13 = 169.", "16 × 16 = 256 ไม่ใช่ 169 แต่ 13 × 13 = 169"),
   "11 cm": say("11 × 11 = 121, not 169. 13 × 13 = 169.", "11 × 11 = 121 ไม่ใช่ 169 แต่ 13 × 13 = 169")}),
 ("A cube has volume 216 cm³", {
   "72 cm": say("72 is 216 ÷ 3. Which number × itself × itself is 216? 6 × 6 × 6 = 216.", "72 คือ 216 ÷ 3 จำนวนใดคูณตัวเองสามครั้งได้ 216? 6 × 6 × 6 = 216"),
   "36 cm": say("36 is 6 × 6, one face. The edge is 6 cm: 6 × 6 × 6 = 216.", "36 คือ 6 × 6 เป็นหน้าเดียว ขอบยาว 6 cm: 6 × 6 × 6 = 216"),
   "8 cm": say("8 × 8 × 8 = 512, not 216. 6 × 6 × 6 = 216.", "8 × 8 × 8 = 512 ไม่ใช่ 216 แต่ 6 × 6 × 6 = 216")}),
 ("Steps of 10 × 5 × 8", {
   "1,200 cm³": part("1,200 cm³", "the biggest step", "ขั้นที่ใหญ่ที่สุด", "400 + 800 + 1,200 = 2,400 cm³"),
   "4,800 cm³": say("4,800 is double. 400 + 800 + 1,200 = 2,400 cm³.", "4,800 คือสองเท่า 400 + 800 + 1,200 = 2,400 cm³"),
   "2,000 cm³": check("2,000 cm³", "400 + 800 + 1,200 = 2,400 cm³")}),
 ("A 10 × 4 × 15 m block with an 8 × 4 × 7 m hole", {
   "600 m³": say("600 m³ forgets the hole. 600 - 224 = 376 m³.", "600 m³ ลืมช่องที่เจาะ 600 - 224 = 376 m³"),
   "224 m³": say("224 m³ is the hole. The block is what is left: 600 - 224 = 376 m³.", "224 m³ คือช่องที่เจาะ ส่วนที่เหลือคือ: 600 - 224 = 376 m³"),
   "824 m³": say("824 adds the hole. Take it away: 600 - 224 = 376 m³.", "824 บวกช่องที่เจาะ ต้องลบออก: 600 - 224 = 376 m³")}),
 ("Water: 6 × 6 × 11 twice", {
   "858 cm³": say("858 cm³ has only one of the 2 side parts. 396 + 462 + 396 = 1,254 cm³.", "858 cm³ มีส่วนข้างแค่ส่วนเดียวจาก 2 ส่วน 396 + 462 + 396 = 1,254 cm³"),
   "1,650 cm³": check("1,650 cm³", "396 + 462 + 396 = 1,254 cm³"), "1,045 cm³": check("1,045 cm³", "396 + 462 + 396 = 1,254 cm³")}),
 ("A pool holds 28 m³", {
   "60 m³": say("60 is 32 + 28. The overflow is the extra: 32 - 28 = 4 m³.", "60 คือ 32 + 28 น้ำที่ล้นคือส่วนที่เกิน: 32 - 28 = 4 m³"),
   "28 m³": say("28 m³ is what the pool holds. The overflow is the extra: 32 - 28 = 4 m³.", "28 m³ คือความจุของสระ น้ำที่ล้นคือส่วนที่เกิน: 32 - 28 = 4 m³"),
   "2 m³": check("2 m³", "32 - 28 = 4 m³")}),
 ("You have 164 cm³ and need 424 cm³", {
   "588 cm³": say("588 is 424 + 164. How much more means take away: 424 - 164 = 260 cm³.", "588 คือ 424 + 164 ต้องการอีกเท่าไรหมายถึงการลบ: 424 - 164 = 260 cm³"),
   "160 cm³": check("160 cm³", "424 - 164 = 260 cm³"), "250 cm³": check("250 cm³", "424 - 164 = 260 cm³")}),
 ("A cuboid is 10 m long with volume 250 m³", {
   "25 m": say("25 is the area of the square face (m²). Its side: 5 × 5 = 25, so 5 m.", "25 คือพื้นที่ของหน้าสี่เหลี่ยมจัตุรัส (m²) ด้านของมัน: 5 × 5 = 25 จึงเป็น 5 m"),
   "15 m": say("15 is 25 - 10. The square face is 250 ÷ 10 = 25 m², and 5 × 5 = 25.", "15 คือ 25 - 10 หน้าสี่เหลี่ยมจัตุรัสคือ 250 ÷ 10 = 25 m² และ 5 × 5 = 25"),
   "2.5 m": say("2.5 m × 2.5 m = 6.25 m², not 25 m². 5 × 5 = 25.", "2.5 m × 2.5 m = 6.25 m² ไม่ใช่ 25 m² แต่ 5 × 5 = 25")}),
 ("Cube A is 27 cm³", {
   "108 cm³": say("108 is 27 × 4. The edge is 4 times, so the volume is 4 × 4 × 4 = 64 times: 12 × 12 × 12 = 1,728 cm³.", "108 คือ 27 × 4 ขอบยาวขึ้น 4 เท่า ปริมาตรจึงเพิ่ม 4 × 4 × 4 = 64 เท่า: 12 × 12 × 12 = 1,728 cm³"),
   "432 cm³": say("432 is 27 × 16. Use the new edge 12 cm: 12 × 12 × 12 = 1,728 cm³.", "432 คือ 27 × 16 ต้องใช้ขอบใหม่ 12 cm: 12 × 12 × 12 = 1,728 cm³"),
   "144 cm³": say("144 is 12 × 12, one face. Multiply by 12 again: 1,728 cm³.", "144 คือ 12 × 12 เป็นหน้าเดียว ต้องคูณ 12 อีกครั้ง: 1,728 cm³")}),
 ("A tank 38 cm × 24 cm has water 15 cm high", {
   "6 cm": say("6 cm is how much the water drops. What is left: 15 - 6 = 9 cm.", "6 cm คือระดับน้ำที่ลดลง ส่วนที่เหลือ: 15 - 6 = 9 cm"),
   "21 cm": say("21 is 15 + 6. Water was poured away, so take away: 15 - 6 = 9 cm.", "21 คือ 15 + 6 น้ำถูกเทออก จึงต้องลบ: 15 - 6 = 9 cm"),
   "12 cm": check("12 cm", "5,472 ÷ 912 = 6, 15 - 6 = 9 cm")}),
 ("A metal piece", {
   "30 m³": say("30 m³ has only one end piece. 10 + 20 + 10 = 40 m³.", "30 m³ มีชิ้นปลายแค่ชิ้นเดียว 10 + 20 + 10 = 40 m³"),
   "20 m³": part("20 m³", "the middle piece", "ชิ้นกลาง", "10 + 20 + 10 = 40 m³"),
   "50 m³": check("50 m³", "10 + 20 + 10 = 40 m³")}),
 ("A tank has base area 8 m² and holds 56 m³", {
   "48 m": say("48 is 56 - 8. Height = volume ÷ base area: 56 ÷ 8 = 7 m.", "48 คือ 56 - 8 ความสูง = ปริมาตร ÷ พื้นที่ฐาน: 56 ÷ 8 = 7 m"),
   "64 m": say("64 is 56 + 8. Divide: 56 ÷ 8 = 7 m.", "64 คือ 56 + 8 ต้องหาร: 56 ÷ 8 = 7 m"),
   "8 m": say("8 is the base area, not the height. 56 ÷ 8 = 7 m.", "8 คือพื้นที่ฐาน ไม่ใช่ความสูง 56 ÷ 8 = 7 m")}),
 ("17.64 ℓ in cm³", {
   "1,764 cm³": say("1,764 multiplies by 100. 1 ℓ = 1,000 cm³: 17.64 × 1,000 = 17,640 cm³.", "1,764 คูณด้วย 100 แต่ 1 ℓ = 1,000 cm³: 17.64 × 1,000 = 17,640 cm³"),
   "176.4 cm³": say("176.4 multiplies by 10. 17.64 × 1,000 = 17,640 cm³.", "176.4 คูณด้วย 10 17.64 × 1,000 = 17,640 cm³"),
   "17,640,000 cm³": say("17,640,000 multiplies by 1,000,000 (that is for m³). 17.64 × 1,000 = 17,640 cm³.", "17,640,000 คูณด้วย 1,000,000 (ใช้กับ m³) 17.64 × 1,000 = 17,640 cm³")}),
 ("A tank (base 980 cm²) holds 17,640 cm³", {
   "18 cm": say("18 cm is the full tank height. The water is ⅔ of it: 18 ÷ 3 × 2 = 12 cm.", "18 cm คือความสูงของถังเต็ม น้ำมี ⅔: 18 ÷ 3 × 2 = 12 cm"),
   "6 cm": say("6 cm is only ⅓. ⅔ is 6 × 2 = 12 cm.", "6 cm คือ ⅓ เท่านั้น ⅔ คือ 6 × 2 = 12 cm"),
   "27 cm": say("27 is 18 × 1.5. ⅔ of 18 is smaller: 18 ÷ 3 × 2 = 12 cm.", "27 คือ 18 × 1.5 แต่ ⅔ ของ 18 ต้องน้อยกว่า: 18 ÷ 3 × 2 = 12 cm")}),
 ("A tank with a 40 cm square base", {
   "22.5 cm": say("22.5 cm is the water height (⅓ of the tank). The tank is 3 times taller: 22.5 × 3 = 67.5 cm.", "22.5 cm คือความสูงของน้ำ (⅓ ของถัง) ถังสูงกว่า 3 เท่า: 22.5 × 3 = 67.5 cm"),
   "45 cm": say("45 is 22.5 × 2. The tank is ⅓ full, so × 3: 67.5 cm.", "45 คือ 22.5 × 2 ถังมีน้ำ ⅓ จึงต้อง × 3: 67.5 cm"),
   "90 cm": say("90 is 22.5 × 4. ⅓ full means × 3: 22.5 × 3 = 67.5 cm.", "90 คือ 22.5 × 4 มีน้ำ ⅓ หมายถึง × 3: 22.5 × 3 = 67.5 cm")}),
 ("A tap fills 12 ℓ a minute", {
   "8 cm": say("8 cm uses 36,000 cm³. 360 ℓ = 360,000 cm³: 360,000 ÷ 4,500 = 80 cm.", "8 cm ใช้ 36,000 cm³ แต่ 360 ℓ = 360,000 cm³: 360,000 ÷ 4,500 = 80 cm"),
   "360 cm": say("360 is the number of litres, not a height. 360,000 ÷ 4,500 = 80 cm.", "360 คือจำนวนลิตร ไม่ใช่ความสูง 360,000 ÷ 4,500 = 80 cm"),
   "48 cm": check("48 cm", "12 × 30 = 360 ℓ, 360,000 ÷ 4,500 = 80 cm")}),
 ("A marble cut: 2 cubes of 10 cm", {
   "2,160 cm³": part("2,160 cm³", "the slab", "แผ่นหิน", "1,000 + 2,160 + 1,000 = 4,160 cm³"),
   "3,160 cm³": say("3,160 cm³ has only one cube. 1,000 + 2,160 + 1,000 = 4,160 cm³.", "3,160 cm³ มีลูกบาศก์แค่ลูกเดียว 1,000 + 2,160 + 1,000 = 4,160 cm³"),
   "4,060 cm³": check("4,060 cm³", "1,000 + 2,160 + 1,000 = 4,160 cm³")}),
 ("A vase: 9 × 9 × 24", {
   "1,944 cm³": part("1,944 cm³", "the first part", "ส่วนแรก", "1,944 + 1,296 + 648 = 3,888 cm³"),
   "3,880 cm³": check("3,880 cm³", "1,944 + 1,296 + 648 = 3,888 cm³"), "4,212 cm³": check("4,212 cm³", "1,944 + 1,296 + 648 = 3,888 cm³")}),
 ("7.875 m³ in cm³", {
   "7,875 cm³": say("7,875 multiplies by 1,000. 1 m³ = 1,000,000 cm³: 7.875 × 1,000,000 = 7,875,000 cm³.", "7,875 คูณด้วย 1,000 แต่ 1 m³ = 1,000,000 cm³: 7.875 × 1,000,000 = 7,875,000 cm³"),
   "78,750 cm³": say("78,750 multiplies by 10,000. 7.875 × 1,000,000 = 7,875,000 cm³.", "78,750 คูณด้วย 10,000 7.875 × 1,000,000 = 7,875,000 cm³"),
   "787,500 cm³": say("787,500 multiplies by 100,000. 7.875 × 1,000,000 = 7,875,000 cm³.", "787,500 คูณด้วย 100,000 7.875 × 1,000,000 = 7,875,000 cm³")}),
 ("A water box of 3,200 cm³", {
   "4,400 cm³": say("4,400 is 3,200 + 1,200. The block takes up space, so take it away: 2,000 cm³.", "4,400 คือ 3,200 + 1,200 ก้อนไม้ใช้พื้นที่ จึงต้องลบ: 2,000 cm³"),
   "3,200 cm³": say("3,200 cm³ is the whole box. Take away the block: 3,200 - 1,200 = 2,000 cm³.", "3,200 cm³ คือกล่องทั้งใบ ต้องลบก้อนไม้: 3,200 - 1,200 = 2,000 cm³"),
   "1,200 cm³": say("1,200 cm³ is the block. The water is the rest: 3,200 - 1,200 = 2,000 cm³.", "1,200 cm³ คือก้อนไม้ น้ำคือส่วนที่เหลือ: 3,200 - 1,200 = 2,000 cm³")}),
 ("An E-shaped tank", {
   "5,670 cm³": say("5,670 cm³ has only 1 arm. There are 3: 1,620 × 3 + 4,050 = 8,910 cm³.", "5,670 cm³ มีแขนแค่ 1 แขน แต่มี 3 แขน: 1,620 × 3 + 4,050 = 8,910 cm³"),
   "4,860 cm³": say("4,860 cm³ is the 3 arms only. Add the back: 4,860 + 4,050 = 8,910 cm³.", "4,860 cm³ คือแขน 3 แขนเท่านั้น ต้องบวกด้านหลัง: 4,860 + 4,050 = 8,910 cm³"),
   "8,100 cm³": say("8,100 is the back twice. 1,620 × 3 + 4,050 = 8,910 cm³.", "8,100 คือด้านหลังสองครั้ง 1,620 × 3 + 4,050 = 8,910 cm³")}),
 ("Tank B (30 × 20 × 15 cm) is filled", {
   "9 min": say("9 is the number of litres. At 10 ℓ a minute: 9 ÷ 10 = 0.9 min (9/10 min).", "9 คือจำนวนลิตร เติมนาทีละ 10 ℓ: 9 ÷ 10 = 0.9 นาที (9/10 นาที)"),
   "90 min": say("90 multiplies by 10. Divide: 9 ÷ 10 = 0.9 min (9/10 min).", "90 คูณด้วย 10 ต้องหาร: 9 ÷ 10 = 0.9 นาที (9/10 นาที)"),
   "1 1/2 min": check("1 1/2 min", "9 ÷ 10 = 0.9 min (9/10 min)")}),
 ("Container X (base 800 cm²)", {
   "836 cm³": say("836 is 800 + 36. Volume = base area × height: 800 × 36 = 28,800 cm³.", "836 คือ 800 + 36 ปริมาตร = พื้นที่ฐาน × ความสูง: 800 × 36 = 28,800 cm³"),
   "22,800 cm³": check("22,800 cm³", "800 × 36 = 28,800 cm³"),
   "2,880 cm³": say("2,880 has one 0 too few. 800 × 36 = 28,800 cm³.", "2,880 มีเลข 0 ขาดไปหนึ่งตัว 800 × 36 = 28,800 cm³")}),
]
