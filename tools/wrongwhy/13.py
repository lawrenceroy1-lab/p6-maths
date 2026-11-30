# Why each wrong option is wrong: Unit 13 bank (content/bank13.json, same order).
from common import check, say


def jumps_n(x, n, first, jump):
    a = first + (n - 1) * jump
    return say(f"{x} uses {n} jumps. Term {n} has only {n - 1} jumps: {first} + ({n - 1} × {jump}) = {a}.",
               f"{x} ใช้ {n} ช่วง แต่พจน์ที่ {n} มีแค่ {n - 1} ช่วง: {first} + ({n - 1} × {jump}) = {a}")


def times_only(x, n, jump, first):
    a = first + (n - 1) * jump
    return say(f"{x} is {n} × {jump}. Start from the first term and use {n - 1} jumps: {first} + ({n - 1} × {jump}) = {a}.",
               f"{x} คือ {n} × {jump} ต้องเริ่มจากพจน์แรกและใช้ {n - 1} ช่วง: {first} + ({n - 1} × {jump}) = {a}")


def no_first(x, n, jump, first):
    a = first + (n - 1) * jump
    return say(f"{x} is only the jumps ({n - 1} × {jump}). Add the first term: {first} + {x} = {a}.",
               f"{x} คือผลของช่วงเท่านั้น ({n - 1} × {jump}) ต้องบวกพจน์แรก: {first} + {x} = {a}")


W = [
 ("5, 14, 23, 32, 41, … What is term 62?", {"563": jumps_n("563", 62, 5, 9), "558": times_only("558", 62, 9, 5), "549": no_first("549", 62, 9, 5)}),
 ("5, 14, 23, 32, 41, … What is the rule?", {
   "Add 5 each time": say("5 is the first term, not the jump. 14 - 5 = 9.", "5 คือพจน์แรก ไม่ใช่ระยะที่เพิ่ม 14 - 5 = 9"),
   "Add 7 each time": say("5 + 7 = 12, not 14. The jump is 14 - 5 = 9.", "5 + 7 = 12 ไม่ใช่ 14 ระยะที่เพิ่มคือ 14 - 5 = 9"),
   "Multiply by 3": say("5 × 3 = 15, not 14. The pattern adds: 14 - 5 = 9.", "5 × 3 = 15 ไม่ใช่ 14 แบบรูปนี้เป็นการบวก: 14 - 5 = 9")}),
 ("1 triangle needs 3 toothpicks", {"81": say("81 is 27 × 3. There are 28 triangles: 28 × 3 = 84.", "81 คือ 27 × 3 แต่มีรูปสามเหลี่ยม 28 รูป: 28 × 3 = 84"),
   "31": say("31 is 28 + 3. Multiply: 28 × 3 = 84.", "31 คือ 28 + 3 ต้องคูณ: 28 × 3 = 84"),
   "56": say("56 is 28 × 2. Each triangle needs 3: 28 × 3 = 84.", "56 คือ 28 × 2 แต่ละรูปใช้ 3 อัน: 28 × 3 = 84")}),
 ("Separate toothpick triangles", {"27": say("27 is 9 × 3. There are 10 triangles: 10 × 3 = 30.", "27 คือ 9 × 3 แต่มี 10 รูป: 10 × 3 = 30"),
   "33": say("33 is 11 × 3. There are 10 triangles: 10 × 3 = 30.", "33 คือ 11 × 3 แต่มี 10 รูป: 10 × 3 = 30"),
   "13": say("13 is 10 + 3. Multiply: 10 × 3 = 30.", "13 คือ 10 + 3 ต้องคูณ: 10 × 3 = 30")}),
 ("Circles in rows of 1, 3, 5", {"2,120": check("2,120", "65 × 65 = 4,225"), "3,225": check("3,225", "65 × 65 = 4,225"),
   "130": say("130 is 65 × 2. The figures are square numbers: 65 × 65 = 4,225.", "130 คือ 65 × 2 รูปเหล่านี้เป็นจำนวนกำลังสอง: 65 × 65 = 4,225")}),
 ("4, 10, 16, 22, 28, … What is term 38?", {"232": jumps_n("232", 38, 4, 6), "228": times_only("228", 38, 6, 4), "222": no_first("222", 38, 6, 4)}),
 ("What is the sum of all even numbers smaller than 100?", {
   "2,550": say("2,550 includes 100. 100 is not smaller than 100: 2,550 - 100 = 2,450.", "2,550 รวม 100 ด้วย แต่ 100 ไม่น้อยกว่า 100: 2,550 - 100 = 2,450"),
   "2,500": say("2,500 is the sum of the odd numbers. The even numbers add up to 2,450.", "2,500 คือผลรวมของจำนวนคี่ ผลรวมของจำนวนคู่คือ 2,450"),
   "2,352": say("2,352 is only the 24 pairs. Add the 98 left over: 2,352 + 98 = 2,450.", "2,352 คือ 24 คู่เท่านั้น ต้องบวก 98 ที่เหลือ: 2,352 + 98 = 2,450")}),
 ("How many even numbers are smaller than 100?", {
   "50": say("50 counts 100 too. 100 is not smaller than 100: 50 - 1 = 49.", "50 นับ 100 ด้วย แต่ 100 ไม่น้อยกว่า 100: 50 - 1 = 49"),
   "48": check("48", "50 - 1 = 49"), "51": check("51", "50 - 1 = 49")}),
 ("Peter's toothpicks: 1, 4, 7, 10, … How many in Figure 5?", {
   "14": check("14", "10 + 3 = 13"), "16": say("16 adds 3 twice. Figure 5 is one jump after 10: 10 + 3 = 13.", "16 บวก 3 สองครั้ง รูปที่ 5 อยู่ถัดจาก 10 เพียงช่วงเดียว: 10 + 3 = 13"),
   "12": check("12", "10 + 3 = 13")}),
 ("Peter's toothpicks: 1, 4, 7, 10, … How many in Figure 10?", {"31": jumps_n("31", 10, 1, 3), "30": times_only("30", 10, 3, 1), "27": no_first("27", 10, 3, 1)}),
 ("Henry's toothpick triangles", {"23": jumps_n("23", 10, 3, 2), "20": times_only("20", 10, 2, 3),
   "30": say("30 is 10 × 3. The jump is 2, not 3: 3 + (9 × 2) = 21.", "30 คือ 10 × 3 ระยะที่เพิ่มคือ 2 ไม่ใช่ 3: 3 + (9 × 2) = 21")}),
 ("5, 11, 17, 23, 29, … What is term 50?", {"305": jumps_n("305", 50, 5, 6), "300": times_only("300", 50, 6, 5),
   "250": say("250 is 50 × 5. The jump is 6: 5 + (49 × 6) = 299.", "250 คือ 50 × 5 ระยะที่เพิ่มคือ 6: 5 + (49 × 6) = 299")}),
 ("18, 23, 28, 33, 38, … What is term 99?", {"513": jumps_n("513", 99, 18, 5), "495": times_only("495", 99, 5, 18), "500": check("500", "18 + (98 × 5) = 508")}),
 ("Tiles: 1, 3, 5", {"21": jumps_n("21", 10, 1, 2), "20": times_only("20", 10, 2, 1),
   "10": say("10 is the figure number. 1 + (9 × 2) = 19.", "10 คือหมายเลขรูป 1 + (9 × 2) = 19")}),
 ("8, 15, 22, 29, 36, … What is the 20th term?", {"148": jumps_n("148", 20, 8, 7), "140": times_only("140", 20, 7, 8),
   "160": say("160 is 20 × 8. The jump is 7: 8 + (19 × 7) = 141.", "160 คือ 20 × 8 ระยะที่เพิ่มคือ 7: 8 + (19 × 7) = 141")}),
 ("13, 21, 29, 37, 45, … What is the 25th term?", {"213": jumps_n("213", 25, 13, 8), "200": times_only("200", 25, 8, 13),
   "325": say("325 is 25 × 13. The jump is 8: 13 + (24 × 8) = 205.", "325 คือ 25 × 13 ระยะที่เพิ่มคือ 8: 13 + (24 × 8) = 205")}),
 ("13, 21, 29, 37, 45, … What is the rule?", {
   "Add 13 each time": say("13 is the first term, not the jump. 21 - 13 = 8.", "13 คือพจน์แรก ไม่ใช่ระยะที่เพิ่ม 21 - 13 = 8"),
   "Add 6 each time": say("13 + 6 = 19, not 21. The jump is 21 - 13 = 8.", "13 + 6 = 19 ไม่ใช่ 21 ระยะที่เพิ่มคือ 21 - 13 = 8"),
   "Multiply by 2": say("13 × 2 = 26, not 21. The pattern adds 8.", "13 × 2 = 26 ไม่ใช่ 21 แบบรูปนี้บวก 8")}),
 ("What is the sum of all odd numbers smaller than 100?", {
   "2,450": say("2,450 is the sum of the even numbers. The odd numbers: 25 × 100 = 2,500.", "2,450 คือผลรวมของจำนวนคู่ จำนวนคี่: 25 × 100 = 2,500"),
   "5,000": say("5,000 uses 50 pairs. 50 odd numbers make only 25 pairs: 25 × 100 = 2,500.", "5,000 ใช้ 50 คู่ แต่จำนวนคี่ 50 ตัวจับได้แค่ 25 คู่: 25 × 100 = 2,500"),
   "2,550": say("2,550 is the even numbers up to 100. The odd numbers: 25 × 100 = 2,500.", "2,550 คือจำนวนคู่ถึง 100 จำนวนคี่: 25 × 100 = 2,500")}),
 ("Odd numbers 1 to 99 are paired", {
   "50": say("50 is how many odd numbers there are. 2 numbers make a pair: 50 ÷ 2 = 25.", "50 คือจำนวนของจำนวนคี่ 2 ตัวเป็นหนึ่งคู่: 50 ÷ 2 = 25"),
   "49": check("49", "50 ÷ 2 = 25"), "24": check("24", "50 ÷ 2 = 25")}),
 ("Square tables joined in a row", {
   "120": say("120 is 30 × 4, as if the tables were apart. Joined tables share sides: 2 + (30 × 2) = 62.", "120 คือ 30 × 4 เหมือนโต๊ะแยกกัน แต่โต๊ะต่อกันใช้ด้านร่วม: 2 + (30 × 2) = 62"),
   "60": say("60 is 30 × 2. Add the 2 end seats: 2 + 60 = 62.", "60 คือ 30 × 2 ต้องบวกที่นั่งตรงหัวท้าย 2 ที่: 2 + 60 = 62"),
   "64": check("64", "2 + (30 × 2) = 62")}),
 ("Joined tables: rule 2 + (tables × 2)", {
   "24": say("24 is 12 × 2. Add the 2 end seats: 2 + 24 = 26.", "24 คือ 12 × 2 ต้องบวกที่นั่งหัวท้าย 2 ที่: 2 + 24 = 26"),
   "48": say("48 is 12 × 4. Use the rule: 2 + (12 × 2) = 26.", "48 คือ 12 × 4 ต้องใช้กฎ: 2 + (12 × 2) = 26"),
   "28": check("28", "2 + (12 × 2) = 26")}),
 ("Ravi's toothpicks: 3, 9, 18, 30, 45, … How many in Figure 10?", {
   "135": say("135 is Figure 9. One more jump of 30: 135 + 30 = 165.", "135 คือรูปที่ 9 ต้องเพิ่มอีกหนึ่งช่วงคือ 30: 135 + 30 = 165"),
   "150": check("150", "135 + 30 = 165"), "195": say("195 is one jump too far. Figure 10: 135 + 30 = 165.", "195 ไปเกินหนึ่งช่วง รูปที่ 10: 135 + 30 = 165")}),
 ("Ravi's toothpicks: 3, 9, 18, 30, … How many in Figure 5?", {
   "42": say("42 adds 12 again. The jumps grow by 3, so the next is 15: 30 + 15 = 45.", "42 บวก 12 ซ้ำ ระยะที่เพิ่มโตขึ้นทีละ 3 ครั้งต่อไปคือ 15: 30 + 15 = 45"),
   "40": check("40", "30 + 15 = 45"), "48": check("48", "30 + 15 = 45")}),
 ("Siti's boxes", {
   "Day 64": say("64 is the number of boxes. Box numbers are square numbers: 8 × 8 = 64, so Day 8.", "64 คือจำนวนกล่อง จำนวนกล่องเป็นจำนวนกำลังสอง: 8 × 8 = 64 จึงเป็นวันที่ 8"),
   "Day 16": say("16 is 64 ÷ 4. Find the day: which number times itself is 64? 8 × 8 = 64.", "16 คือ 64 ÷ 4 หาวัน: จำนวนใดคูณตัวเองได้ 64? 8 × 8 = 64"),
   "Day 32": say("32 is 64 ÷ 2. Which number times itself is 64? 8 × 8 = 64.", "32 คือ 64 ÷ 2 จำนวนใดคูณตัวเองได้ 64? 8 × 8 = 64")}),
 ("Mike's cross tiles: 1, 5, 9, 13, … How many in Figure 5?", {
   "16": check("16", "13 + 4 = 17"), "20": check("20", "13 + 4 = 17"),
   "21": say("21 adds 4 twice. Figure 5 is one jump after 13: 13 + 4 = 17.", "21 บวก 4 สองครั้ง รูปที่ 5 อยู่ถัดจาก 13 เพียงช่วงเดียว: 13 + 4 = 17")}),
 ("Mike's cross tiles: 1, 5, 9, 13, … How many in Figure 10?", {"40": times_only("40", 10, 4, 1), "41": jumps_n("41", 10, 1, 4), "36": no_first("36", 10, 4, 1)}),
 ("John had 100 baht", {
   "10": say("10 comes from 420 ÷ 40. He started with 100: 420 - 100 = 320, and 320 ÷ 40 = 8.", "10 มาจาก 420 ÷ 40 แต่เขามีอยู่แล้ว 100: 420 - 100 = 320 และ 320 ÷ 40 = 8"),
   "11": check("11", "320 ÷ 40 = 8"), "7": check("7", "320 ÷ 40 = 8")}),
 ("Square patterns: 1, 4, 9, 16, … How many in Figure 100?", {
   "1,000": say("1,000 is 100 × 10. Square numbers: 100 × 100 = 10,000.", "1,000 คือ 100 × 10 จำนวนกำลังสอง: 100 × 100 = 10,000"),
   "200": say("200 is 100 × 2. Square numbers: 100 × 100 = 10,000.", "200 คือ 100 × 2 จำนวนกำลังสอง: 100 × 100 = 10,000"),
   "400": say("400 is 100 × 4. Square numbers: 100 × 100 = 10,000.", "400 คือ 100 × 4 จำนวนกำลังสอง: 100 × 100 = 10,000")}),
 ("Dean has 50 baht", {
   "350 baht": say("350 counts 10 days of saving. He saves from Day 2, so 9 times: 50 + (9 × 30) = 320 baht.", "350 นับการออม 10 วัน แต่เขาเริ่มออมวันที่ 2 จึงออม 9 ครั้ง: 50 + (9 × 30) = 320 บาท"),
   "300 baht": say("300 is 10 × 30. Start with 50 and save 9 times: 50 + (9 × 30) = 320 baht.", "300 คือ 10 × 30 ต้องเริ่มจาก 50 และออม 9 ครั้ง: 50 + (9 × 30) = 320 บาท"),
   "800 baht": say("800 is 10 × 80 (adding 50 and 30 each day). 50 + (9 × 30) = 320 baht.", "800 คือ 10 × 80 (บวก 50 กับ 30 ทุกวัน) 50 + (9 × 30) = 320 บาท")}),
 ("3, 7, 11, 15, … What is term 10?", {"43": jumps_n("43", 10, 3, 4), "40": times_only("40", 10, 4, 3), "35": check("35", "3 + (9 × 4) = 39")}),
 ("2, 7, 12, 17, … What is term 20?", {"102": jumps_n("102", 20, 2, 5), "100": times_only("100", 20, 5, 2), "95": no_first("95", 20, 5, 2)}),
 ("7, 10, 13, 16, … What is term 30?", {"97": jumps_n("97", 30, 7, 3), "90": times_only("90", 30, 3, 7), "100": check("100", "7 + (29 × 3) = 94")}),
 ("6, 15, 24, 33, … What is term 12?", {"114": jumps_n("114", 12, 6, 9), "108": times_only("108", 12, 9, 6), "99": no_first("99", 12, 9, 6)}),
 ("How many jumps are there from term 1 to term 45?", {
   "45": say("45 is the term number. The jumps are 1 less: 45 - 1 = 44.", "45 คือหมายเลขพจน์ จำนวนช่วงน้อยกว่า 1: 45 - 1 = 44"),
   "46": say("46 is 1 more. The jumps are 1 less than the term: 45 - 1 = 44.", "46 มากกว่า 1 แต่จำนวนช่วงน้อยกว่าหมายเลขพจน์ 1: 45 - 1 = 44"),
   "90": say("90 is 45 × 2. The jumps: 45 - 1 = 44.", "90 คือ 45 × 2 จำนวนช่วง: 45 - 1 = 44")}),
 ("Which number pattern adds 7 each time?", {
   "7, 14, 21, 29": say("The last jump is 29 - 21 = 8, not 7.", "ช่วงสุดท้ายคือ 29 - 21 = 8 ไม่ใช่ 7"),
   "4, 11, 17, 24": say("The second jump is 17 - 11 = 6, not 7.", "ช่วงที่สองคือ 17 - 11 = 6 ไม่ใช่ 7"),
   "1, 7, 49, 343": say("This multiplies by 7 (7 × 7 = 49). It does not add 7.", "แบบนี้คูณด้วย 7 (7 × 7 = 49) ไม่ได้บวก 7")}),
 ("Peter's toothpick squares", {
   "Figure 10": say("10 is the number of jumps (30 ÷ 3 = 10). The figure is 1 more: Figure 11.", "10 คือจำนวนช่วง (30 ÷ 3 = 10) หมายเลขรูปมากกว่า 1: รูปที่ 11"),
   "Figure 31": say("31 is the number of toothpicks, not the figure. 31 - 1 = 30, 30 ÷ 3 = 10 jumps: Figure 11.", "31 คือจำนวนไม้จิ้มฟัน ไม่ใช่หมายเลขรูป 31 - 1 = 30, 30 ÷ 3 = 10 ช่วง: รูปที่ 11"),
   "Figure 12": say("Figure 12 has 1 + (11 × 3) = 34 toothpicks, not 31. Figure 11 has 31.", "รูปที่ 12 มีไม้ 1 + (11 × 3) = 34 อัน ไม่ใช่ 31 รูปที่ 11 มี 31 อัน")}),
 ("10, 20, 30, 40, … What is term 15?", {
   "140": no_first("140", 15, 10, 10), "160": jumps_n("160", 15, 10, 10),
   "25": say("25 is 10 + 15. Term 15 is 15 tens: 10 + (14 × 10) = 150.", "25 คือ 10 + 15 พจน์ที่ 15 คือสิบ 15 ครั้ง: 10 + (14 × 10) = 150")}),
 ("Square numbers: 1, 4, 9, 16, 25, … What is the 12th", {
   "24": say("24 is 12 × 2. A square number is 12 × 12 = 144.", "24 คือ 12 × 2 จำนวนกำลังสองคือ 12 × 12 = 144"),
   "121": say("121 is the 11th square number (11 × 11). The 12th: 12 × 12 = 144.", "121 คือจำนวนกำลังสองตัวที่ 11 (11 × 11) ตัวที่ 12: 12 × 12 = 144"),
   "132": say("132 is 12 × 11. The 12th square: 12 × 12 = 144.", "132 คือ 12 × 11 กำลังสองตัวที่ 12: 12 × 12 = 144")}),
 ("Lily saves 20 baht on Day 1", {
   "140 baht": say("140 counts 8 savings of 15. After Day 1 there are 7: 20 + (7 × 15) = 125 baht.", "140 นับการออม 15 บาท 8 ครั้ง แต่หลังวันที่ 1 มีแค่ 7 ครั้ง: 20 + (7 × 15) = 125 บาท"),
   "120 baht": say("120 is 8 × 15. Start with 20: 20 + (7 × 15) = 125 baht.", "120 คือ 8 × 15 ต้องเริ่มจาก 20: 20 + (7 × 15) = 125 บาท"),
   "160 baht": check("160 baht", "20 + (7 × 15) = 125 baht")}),
 ("1 + 2 + 3 + … + 20", {
   "200": say("200 is 10 × 20. Each pair adds to 21: 10 × 21 = 210.", "200 คือ 10 × 20 แต่ละคู่รวมได้ 21: 10 × 21 = 210"),
   "420": say("420 uses 20 pairs. 20 numbers make 10 pairs: 10 × 21 = 210.", "420 ใช้ 20 คู่ แต่ 20 จำนวนจับได้ 10 คู่: 10 × 21 = 210"),
   "220": check("220", "10 × 21 = 210")}),
]
