# Why each wrong option is wrong: Unit 14 bank (content/bank14.json, same order).
from common import check, say

W = [
 ("Chicken floss buns are 1/4", {
   "25%": say("25% is the chicken floss buns (1/4). The others are the rest: 100% - 25% = 75%.", "25% คือขนมปังหมูหยอง (1/4) ส่วนอื่นคือส่วนที่เหลือ: 100% - 25% = 75%"),
   "70%": check("70%", "100% - 25% = 75%"), "80%": check("80%", "100% - 25% = 75%")}),
 ("Coconut buns are 1/3 of all the buns. 140", {
   "280": say("280 is 2/3 (140 × 2). The whole is 3 thirds: 140 × 3 = 420.", "280 คือ 2/3 (140 × 2) ทั้งหมดคือ 3 ส่วน: 140 × 3 = 420"),
   "143": say("143 is 140 + 3. Multiply: 140 × 3 = 420.", "143 คือ 140 + 3 ต้องคูณ: 140 × 3 = 420"),
   "560": say("560 is 140 × 4. 1/3 means 3 parts: 140 × 3 = 420.", "560 คือ 140 × 4 แต่ 1/3 หมายถึง 3 ส่วน: 140 × 3 = 420")}),
 ("420 buns were sold. Chicken floss", {
   "140": say("140 is 1/3 of 420. Chicken floss is 1/4: 420 ÷ 4 = 105.", "140 คือ 1/3 ของ 420 หมูหยองคือ 1/4: 420 ÷ 4 = 105"),
   "84": say("84 is 1/5 of 420. 1/4 means 420 ÷ 4 = 105.", "84 คือ 1/5 ของ 420 แต่ 1/4 คือ 420 ÷ 4 = 105"),
   "315": say("315 is 3/4 of 420, the other buns. Chicken floss: 420 ÷ 4 = 105.", "315 คือ 3/4 ของ 420 เป็นขนมปังชนิดอื่น หมูหยอง: 420 ÷ 4 = 105")}),
 ("Coconut buns are 1/3 and chicken floss buns are 1/4. What fraction", {
   "7/12": say("7/12 is coconut + chicken floss (4/12 + 3/12). The rest: 12/12 - 7/12 = 5/12.", "7/12 คือมะพร้าว + หมูหยอง (4/12 + 3/12) ส่วนที่เหลือ: 12/12 - 7/12 = 5/12"),
   "2/7": say("2/7 adds the tops and bottoms. Make twelfths first: 1 - 4/12 - 3/12 = 5/12.", "2/7 บวกเศษกับเศษและส่วนกับส่วน ต้องทำเป็นส่วนสิบสองก่อน: 1 - 4/12 - 3/12 = 5/12"),
   "1/2": say("1/2 = 6/12. Check: 12/12 - 4/12 - 3/12 = 5/12.", "1/2 = 6/12 ตรวจ: 12/12 - 4/12 - 3/12 = 5/12")}),
 ("Jam buns : chicken floss buns = 5 : 7", {
   "147": say("147 is 7 × 21. 7 units = 105, so 1 unit = 15 and 5 units = 75.", "147 คือ 7 × 21 แต่ 7 ส่วน = 105 จึงได้ 1 ส่วน = 15 และ 5 ส่วน = 75"),
   "15": say("15 is 1 unit. Jam buns are 5 units: 5 × 15 = 75.", "15 คือ 1 ส่วน ขนมปังแยมคือ 5 ส่วน: 5 × 15 = 75"),
   "35": check("35", "105 ÷ 7 = 15, 5 × 15 = 75")}),
 ("Mr Kumar spent 1/9", {
   "5/45": say("5/45 = 1/9. 5 times as much: 5 × 1/9 = 5/9.", "5/45 = 1/9 5 เท่า: 5 × 1/9 = 5/9"),
   "1/5": say("1/5 turns the 5 into a fraction. 5 times 1/9 is 5/9.", "1/5 เปลี่ยน 5 เป็นเศษส่วน 5 เท่าของ 1/9 คือ 5/9"),
   "4/9": check("4/9", "5 × 1/9 = 5/9")}),
 ("Transport is 1/9 and rent is 5/9", {
   "3/9": say("3/9 is right, but it is not in simplest form. 3/9 = 1/3.", "3/9 ถูก แต่ยังไม่เป็นเศษส่วนอย่างต่ำ 3/9 = 1/3"),
   "4/9": say("4/9 takes away only the rent. 9/9 - 5/9 - 1/9 = 3/9 = 1/3.", "4/9 ลบแค่ค่าเช่า 9/9 - 5/9 - 1/9 = 3/9 = 1/3"),
   "2/3": say("2/3 is transport + rent (6/9). Food is the rest: 1/3.", "2/3 คือค่าเดินทาง + ค่าเช่า (6/9) ค่าอาหารคือส่วนที่เหลือ: 1/3")}),
 ("Chocolate is half of the pie chart", {
   "150": say("150 is only the half for chocolate. The whole: 150 × 2 = 300.", "150 คือครึ่งหนึ่งที่ชอบช็อกโกแลตเท่านั้น ทั้งหมด: 150 × 2 = 300"),
   "75": say("75 is half of 150. The whole is double: 150 × 2 = 300.", "75 คือครึ่งของ 150 ทั้งหมดคือสองเท่า: 150 × 2 = 300"),
   "450": say("450 is 150 × 3. Half means 2 parts: 150 × 2 = 300.", "450 คือ 150 × 3 ครึ่งหนึ่งหมายถึง 2 ส่วน: 150 × 2 = 300")}),
 ("300 students took part. Strawberry", {
   "150": say("150 is half. 1/4 is 300 ÷ 4 = 75.", "150 คือครึ่งหนึ่ง 1/4 คือ 300 ÷ 4 = 75"),
   "100": say("100 is 1/3. 1/4 is 300 ÷ 4 = 75.", "100 คือ 1/3 แต่ 1/4 คือ 300 ÷ 4 = 75"),
   "60": say("60 is 1/5. 1/4 is 300 ÷ 4 = 75.", "60 คือ 1/5 แต่ 1/4 คือ 300 ÷ 4 = 75")}),
 ("300 students took part and 12% like mint", {
   "12": say("12 is the percentage, not the number of students. 12% of 300: 3 × 12 = 36.", "12 คือร้อยละ ไม่ใช่จำนวนนักเรียน 12% ของ 300: 3 × 12 = 36"),
   "30": say("30 is 10% of 300. 12% is a bit more: 3 × 12 = 36.", "30 คือ 10% ของ 300 แต่ 12% มากกว่านิดหน่อย: 3 × 12 = 36"),
   "48": check("48", "3 × 12 = 36")}),
 ("Comedy 30%, Documentary 15%, Drama 15%", {
   "30%": check("30%", "100% - 30% - 15% - 15% = 40%"),
   "60%": say("60% is the 3 given parts added. Cartoon is the rest: 100% - 60% = 40%.", "60% คือผลรวม 3 ส่วนที่โจทย์ให้ การ์ตูนคือส่วนที่เหลือ: 100% - 60% = 40%"),
   "45%": check("45%", "100% - 30% - 15% - 15% = 40%")}),
 ("Comedy is 30% and documentary is 15%. How many times", {
   "15": say("15 is the difference (30 - 15). How many times means divide: 30 ÷ 15 = 2.", "15 คือผลต่าง (30 - 15) กี่เท่าหมายถึงการหาร: 30 ÷ 15 = 2"),
   "3": check("3", "30 ÷ 15 = 2"),
   "45": say("45 is 30 + 15. Divide: 30 ÷ 15 = 2.", "45 คือ 30 + 15 ต้องหาร: 30 ÷ 15 = 2")}),
 ("Cartoon is 40% and 240 children", {
   "960": say("960 is 240 × 4. 40% is 240, so 1% is 240 ÷ 40 = 6 and 100% is 600.", "960 คือ 240 × 4 แต่ 40% คือ 240 จึงได้ 1% = 240 ÷ 40 = 6 และ 100% = 600"),
   "340": say("340 is 240 + 100. 1% is 240 ÷ 40 = 6, so 100% is 6 × 100 = 600.", "340 คือ 240 + 100 1% คือ 240 ÷ 40 = 6 จึงได้ 100% = 6 × 100 = 600"),
   "400": check("400", "240 ÷ 40 = 6, 6 × 100 = 600")}),
 ("Drama 15%, Cartoon 40%", {
   "8 : 3": say("8 : 3 is the wrong way round. Drama comes first: 3 : 8.", "8 : 3 กลับลำดับ ละครต้องมาก่อน: 3 : 8"),
   "15 : 55": say("55 is 15 + 40. Compare drama with cartoon only: 15 : 40 = 3 : 8.", "55 คือ 15 + 40 ต้องเทียบละครกับการ์ตูนเท่านั้น: 15 : 40 = 3 : 8"),
   "3 : 4": say("3 : 4 divides 40 by 10 but 15 by 5. Divide both by 5: 3 : 8.", "3 : 4 หาร 40 ด้วย 10 แต่หาร 15 ด้วย 5 ต้องหารทั้งคู่ด้วย 5: 3 : 8")}),
 ("What is another name for a pie chart?", {
   "Bar graph": say("A bar graph uses bars, not slices of a circle.", "กราฟแท่งใช้แท่ง ไม่ใช่ส่วนของวงกลม"),
   "Line graph": say("A line graph joins points with lines.", "กราฟเส้นใช้เส้นเชื่อมจุด"),
   "Picture graph": say("A picture graph uses small pictures.", "แผนภูมิรูปภาพใช้รูปภาพเล็ก ๆ")}),
 ("T-shirts: Yellow 15, Green 15, Blue 10", {
   "Green and Blue": say("Green is 15 and Blue is 10, so their slices are different.", "สีเขียว 15 สีน้ำเงิน 10 ส่วนของวงกลมจึงไม่เท่ากัน"),
   "Yellow and Blue": say("Yellow is 15 and Blue is 10, so their slices are different.", "สีเหลือง 15 สีน้ำเงิน 10 ส่วนของวงกลมจึงไม่เท่ากัน"),
   "All three": say("Blue is 10, not 15, so its slice is smaller.", "สีน้ำเงิน 10 ไม่ใช่ 15 ส่วนของมันจึงเล็กกว่า")}),
 ("Strawberry tarts 1/4, chocolate tarts 1/4", {
   "1/4": say("1/4 is only one of the given parts. Two quarters are used: 1 - 1/4 - 1/4 = 1/2.", "1/4 คือส่วนที่โจทย์ให้ส่วนเดียว ใช้ไปสองส่วนสี่แล้ว: 1 - 1/4 - 1/4 = 1/2"),
   "1/3": say("There are no thirds here. 1 - 1/4 - 1/4 = 1/2.", "ข้อนี้ไม่มีเศษหนึ่งส่วนสาม 1 - 1/4 - 1/4 = 1/2"),
   "3/4": say("3/4 takes away only one quarter. Take away both: 1/2.", "3/4 ลบแค่หนึ่งส่วนสี่ ต้องลบทั้งสอง: 1/2")}),
 ("Janice: food 40%, transport 20%", {
   "60%": say("60% is what she spent (40% + 20%). She saved the rest: 100% - 60% = 40%.", "60% คือที่ใช้ไป (40% + 20%) เงินออมคือส่วนที่เหลือ: 100% - 60% = 40%"),
   "20%": say("20% is transport. Saved: 100% - 40% - 20% = 40%.", "20% คือค่าเดินทาง เงินออม: 100% - 40% - 20% = 40%"),
   "80%": say("80% takes away only transport. 100% - 40% - 20% = 40%.", "80% ลบแค่ค่าเดินทาง 100% - 40% - 20% = 40%")}),
 ("60 adults out of 160 people", {
   "3/5": say("3/5 uses 100 people (60/100). There are 160: 60/160 = 3/8.", "3/5 ใช้คน 100 คน (60/100) แต่มี 160 คน: 60/160 = 3/8"),
   "1/4": say("1/4 of 160 is 40, not 60. 60/160 = 3/8.", "1/4 ของ 160 คือ 40 ไม่ใช่ 60 60/160 = 3/8"),
   "6/10": say("6/10 = 3/5, which uses 100 people. 60/160 = 3/8.", "6/10 = 3/5 ซึ่งใช้คน 100 คน 60/160 = 3/8")}),
 ("40 boys out of 160 people", {
   "40%": say("40 is the number of boys, not the percentage. 40/160 = 1/4 = 25%.", "40 คือจำนวนเด็กชาย ไม่ใช่ร้อยละ 40/160 = 1/4 = 25%"),
   "4%": say("4% is far too small. 40/160 = 1/4 = 25%.", "4% น้อยเกินไปมาก 40/160 = 1/4 = 25%"),
   "20%": say("20% uses 200 people. There are 160: 40/160 = 1/4 = 25%.", "20% ใช้คน 200 คน แต่มี 160 คน: 40/160 = 1/4 = 25%")}),
 ("Beef burgers are a quarter", {
   "1,500 baht": say("1,500 is only half (2 quarters). The whole is 4 quarters: 750 × 4 = 3,000 baht.", "1,500 คือครึ่งเดียว (2 ส่วน) ทั้งหมดคือ 4 ส่วน: 750 × 4 = 3,000 บาท"),
   "750 baht": say("750 is only the beef burgers. All burgers: 750 × 4 = 3,000 baht.", "750 คือเบอร์เกอร์เนื้อเท่านั้น ทั้งหมด: 750 × 4 = 3,000 บาท"),
   "2,250 baht": say("2,250 is 3 quarters. The whole is 4: 750 × 4 = 3,000 baht.", "2,250 คือ 3 ส่วน ทั้งหมดคือ 4 ส่วน: 750 × 4 = 3,000 บาท")}),
 ("Chicken and fish burgers made 1,500 baht", {
   "750 baht": say("750 is half, as if both made the same. Chicken is 2 units, fish 1: 1,500 ÷ 3 = 500 baht.", "750 คือครึ่งหนึ่ง เหมือนขายได้เท่ากัน ไก่ 2 ส่วน ปลา 1 ส่วน: 1,500 ÷ 3 = 500 บาท"),
   "1,000 baht": say("1,000 is the chicken (2 units). Fish is 1 unit: 500 baht.", "1,000 คือไก่ (2 ส่วน) ปลา 1 ส่วน: 500 บาท"),
   "300 baht": check("300 baht", "1,500 ÷ 3 = 500 baht")}),
 ("Theater: Men 60, Women 45", {
   "105": say("105 is 60 + 45. How many more means take away: 60 - 45 = 15.", "105 คือ 60 + 45 มากกว่าเท่าไรหมายถึงการลบ: 60 - 45 = 15"),
   "25": check("25", "60 - 45 = 15"), "5": check("5", "60 - 45 = 15")}),
 ("Women (45) is a quarter", {
   "90": say("90 is 2 quarters (half). The whole is 4 quarters: 45 × 4 = 180.", "90 คือ 2 ส่วน (ครึ่งหนึ่ง) ทั้งหมดคือ 4 ส่วน: 45 × 4 = 180"),
   "135": say("135 is 3 quarters. The whole: 45 × 4 = 180.", "135 คือ 3 ส่วน ทั้งหมด: 45 × 4 = 180"),
   "225": say("225 is 45 × 5. A quarter means 4 parts: 45 × 4 = 180.", "225 คือ 45 × 5 หนึ่งในสี่หมายถึง 4 ส่วน: 45 × 4 = 180")}),
 ("180 people: Men 60", {
   "30": check("30", "180 - 60 - 45 - 55 = 20"),
   "160": say("160 is the men, women and boys added. Girls are the rest: 180 - 160 = 20.", "160 คือผลรวมของผู้ชาย ผู้หญิง และเด็กชาย เด็กหญิงคือส่วนที่เหลือ: 180 - 160 = 20"),
   "25": check("25", "180 - 60 - 45 - 55 = 20")}),
 ("Blue 10, Green 15, Red 10, Yellow 5", {
   "1/4": say("1/4 is 10 out of 40 (Blue or Red). Green is 15/40 = 3/8.", "1/4 คือ 10 จาก 40 (สีน้ำเงินหรือสีแดง) สีเขียวคือ 15/40 = 3/8"),
   "15/25": say("15/25 uses 25 as the total. There are 40 students: 15/40 = 3/8.", "15/25 ใช้ 25 เป็นจำนวนทั้งหมด แต่มีนักเรียน 40 คน: 15/40 = 3/8"),
   "1/8": say("1/8 is 5 out of 40 (Yellow). Green is 15/40 = 3/8.", "1/8 คือ 5 จาก 40 (สีเหลือง) สีเขียวคือ 15/40 = 3/8")}),
 ("Primary 4 and Primary 6 are quarters", {
   "28": say("28 is one quarter. Half is 2 quarters: 28 + 28 = 56.", "28 คือหนึ่งส่วนสี่ ครึ่งหนึ่งคือ 2 ส่วนสี่: 28 + 28 = 56"),
   "84": say("84 is 3 quarters. Half is 28 + 28 = 56.", "84 คือ 3 ส่วนสี่ ครึ่งหนึ่งคือ 28 + 28 = 56"),
   "112": say("112 is the whole school (4 quarters). Half: 56.", "112 คือทั้งโรงเรียน (4 ส่วนสี่) ครึ่งหนึ่ง: 56")}),
 ("Angelfish 30 + goldfish 20", {
   "50": say("50 is the whole half. Take away the swordfish: 50 - 16 = 34.", "50 คือครึ่งหนึ่งทั้งหมด ต้องลบปลาฉนาก: 50 - 16 = 34"),
   "16": say("16 is the swordfish. Guppies are the rest of the half: 50 - 16 = 34.", "16 คือปลาฉนาก ปลาหางนกยูงคือส่วนที่เหลือของครึ่งนั้น: 50 - 16 = 34"),
   "66": say("66 is 50 + 16. Take away: 50 - 16 = 34.", "66 คือ 50 + 16 ต้องลบ: 50 - 16 = 34")}),
 ("34 out of 100 fish are guppies", {
   "34/50": say("34/50 halves only the bottom. Halve both: 34/100 = 17/50.", "34/50 หารครึ่งแค่ตัวส่วน ต้องหารครึ่งทั้งคู่: 34/100 = 17/50"),
   "1/3": say("1/3 is about 33 out of 100, not 34. 34/100 = 17/50.", "1/3 ประมาณ 33 จาก 100 ไม่ใช่ 34 34/100 = 17/50"),
   "17/100": say("17/100 halves only the top. Halve both: 17/50.", "17/100 หารครึ่งแค่ตัวเศษ ต้องหารครึ่งทั้งคู่: 17/50")}),
 ("Blue 10% + green 40% = 100 buttons", {
   "100": say("100 buttons is only 50%. 100% is double: 100 × 2 = 200.", "100 เม็ดคือ 50% เท่านั้น 100% คือสองเท่า: 100 × 2 = 200"),
   "150": check("150", "100 × 2 = 200"),
   "500": say("500 uses 20% as 100 buttons. Blue + green = 50%, so 100% = 200.", "500 ใช้ 20% เป็น 100 เม็ด แต่สีน้ำเงิน + สีเขียว = 50% จึงได้ 100% = 200")}),
 ("Green 40%, yellow 30%", {
   "3 : 4": say("3 : 4 is the wrong way round. Green comes first: 4 : 3.", "3 : 4 กลับลำดับ สีเขียวต้องมาก่อน: 4 : 3"),
   "40 : 70": say("70 is 40 + 30. Compare green with yellow only: 40 : 30 = 4 : 3.", "70 คือ 40 + 30 ต้องเทียบสีเขียวกับสีเหลืองเท่านั้น: 40 : 30 = 4 : 3"),
   "2 : 1": say("2 : 1 would be 40 : 20. Yellow is 30: 40 : 30 = 4 : 3.", "2 : 1 จะเป็น 40 : 20 แต่สีเหลืองคือ 30: 40 : 30 = 4 : 3")}),
 ("Mary: Books 1/3", {
   "7/12": say("7/12 is books + transport + food (4/12 + 2/12 + 1/12). Clothes: 12/12 - 7/12 = 5/12.", "7/12 คือหนังสือ + ค่าเดินทาง + อาหาร (4/12 + 2/12 + 1/12) เสื้อผ้า: 12/12 - 7/12 = 5/12"),
   "4/12": say("4/12 is the books (1/3). Clothes: 12/12 - 4/12 - 2/12 - 1/12 = 5/12.", "4/12 คือหนังสือ (1/3) เสื้อผ้า: 12/12 - 4/12 - 2/12 - 1/12 = 5/12"),
   "1/2": say("1/2 = 6/12. Check: 12/12 - 4/12 - 2/12 - 1/12 = 5/12.", "1/2 = 6/12 ตรวจ: 12/12 - 4/12 - 2/12 - 1/12 = 5/12")}),
 ("Food is 1/12 = 60 baht", {
   "60 baht": say("60 baht is food (1 unit). Clothes is 5 units: 5 × 60 = 300 baht.", "60 บาทคืออาหาร (1 ส่วน) เสื้อผ้าคือ 5 ส่วน: 5 × 60 = 300 บาท"),
   "120 baht": say("120 is 2 units. Clothes is 5 units: 5 × 60 = 300 baht.", "120 คือ 2 ส่วน เสื้อผ้าคือ 5 ส่วน: 5 × 60 = 300 บาท"),
   "500 baht": say("500 is 5 × 100. One unit is 60, not 100: 5 × 60 = 300 baht.", "500 คือ 5 × 100 หนึ่งส่วนคือ 60 ไม่ใช่ 100: 5 × 60 = 300 บาท")}),
 ("100 out of 320 children", {
   "5/32": say("5/32 divides the top by 20 but the bottom by 10. Divide both by 20: 5/16.", "5/32 หารตัวเศษด้วย 20 แต่หารตัวส่วนด้วย 10 ต้องหารทั้งคู่ด้วย 20: 5/16"),
   "1/3": say("1/3 of 320 is about 107, not 100. 100/320 = 5/16.", "1/3 ของ 320 ประมาณ 107 ไม่ใช่ 100 100/320 = 5/16"),
   "10/16": say("10/16 divides the top by 10 but the bottom by 20. Divide both by 20: 5/16.", "10/16 หารตัวเศษด้วย 10 แต่หารตัวส่วนด้วย 20 ต้องหารทั้งคู่ด้วย 20: 5/16")}),
 ("Pineapples 50 + papayas 30 + pears 40", {
   "240": say("240 is the whole half. Take away the pineapples: 240 - 50 = 190.", "240 คือครึ่งหนึ่งทั้งหมด ต้องลบสับปะรด: 240 - 50 = 190"),
   "120": say("120 is the quarter. The half is 240: 240 - 50 = 190.", "120 คือหนึ่งส่วนสี่ ครึ่งหนึ่งคือ 240: 240 - 50 = 190"),
   "70": say("70 uses the quarter: 120 - 50. The half is 240: 240 - 50 = 190.", "70 ใช้หนึ่งส่วนสี่: 120 - 50 แต่ครึ่งหนึ่งคือ 240: 240 - 50 = 190")}),
 ("Sandals and boots are the same size slices", {
   "different heights": say("Same size slices mean the same amount, so the bars are the same height.", "ส่วนที่เท่ากันหมายถึงจำนวนเท่ากัน แท่งจึงสูงเท่ากัน"),
   "the tallest bars": say("Same size does not mean biggest. They are just equal.", "ขนาดเท่ากันไม่ได้แปลว่าใหญ่ที่สุด แค่เท่ากัน"),
   "not shown": say("Every slice in a pie chart can be shown as a bar.", "ทุกส่วนในแผนภูมิวงกลมแสดงเป็นแท่งได้")}),
 ("A pie chart shows 60 boys and 40 girls", {
   "60%": say("60% is the boys. Girls: 40 out of 100 = 40%.", "60% คือเด็กชาย เด็กหญิง: 40 จาก 100 = 40%"),
   "4%": say("4% is far too small. 40 out of 100 = 40%.", "4% น้อยเกินไปมาก 40 จาก 100 = 40%"),
   "66%": say("66% compares 40 with 60. Compare with all 100: 40%.", "66% เทียบ 40 กับ 60 ต้องเทียบกับทั้งหมด 100: 40%")}),
 ("Emma spends 25%", {
   "25 baht": say("25 is the percentage, not the baht. 25% of 200: 200 ÷ 4 = 50 baht.", "25 คือร้อยละ ไม่ใช่จำนวนบาท 25% ของ 200: 200 ÷ 4 = 50 บาท"),
   "75 baht": check("75 baht", "200 ÷ 4 = 50 baht"),
   "150 baht": say("150 is what is left (75%). Lunch is 200 ÷ 4 = 50 baht.", "150 คือเงินที่เหลือ (75%) ค่าอาหารกลางวันคือ 200 ÷ 4 = 50 บาท")}),
 ("In a class, 3/8 like football", {
   "5/8": say("5/8 is football + swimming (3/8 + 2/8). Running is the rest: 8/8 - 5/8 = 3/8.", "5/8 คือฟุตบอล + ว่ายน้ำ (3/8 + 2/8) วิ่งคือส่วนที่เหลือ: 8/8 - 5/8 = 3/8"),
   "1/2": say("1/2 = 4/8. Check: 8/8 - 3/8 - 2/8 = 3/8.", "1/2 = 4/8 ตรวจ: 8/8 - 3/8 - 2/8 = 3/8"),
   "1/8": check("1/8", "8/8 - 3/8 - 2/8 = 3/8")}),
 ("A slice is 1/2 of a pie chart of 80", {
   "20": say("20 is 1/4 of 80. Half: 80 ÷ 2 = 40.", "20 คือ 1/4 ของ 80 ครึ่งหนึ่ง: 80 ÷ 2 = 40"),
   "80": say("80 is all the children. Half: 80 ÷ 2 = 40.", "80 คือเด็กทั้งหมด ครึ่งหนึ่ง: 80 ÷ 2 = 40"),
   "160": say("160 is 80 × 2. Half means divide: 80 ÷ 2 = 40.", "160 คือ 80 × 2 ครึ่งหนึ่งหมายถึงการหาร: 80 ÷ 2 = 40")}),
]
