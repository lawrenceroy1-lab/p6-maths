/* 3D shapes for Unit 12 (T. Roy, 31 Dec 2026): turn a solid around, fill it with unit cubes layer by layer,
   then find the volume in numbered steps. Page: solids.html, one solid: solids.html?s=e4a
   Solids, sizes and wording follow the book (p.182 to 194). Drawn on a plain canvas: no library, and it only
   draws when something changes, so it stays light on the school laptops. Nothing is scored or sent. */
(function () {
  "use strict";
  // ---------- The solids. x = length, y = width (going back), z = height. A box is [x, y, z, length, width, height]. ----------
  const cm = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const B = 1, O = 2, G = 3, RED = 4, B2 = 5;      // blue, orange (look here), green, red (take away), second blue (every other layer)
  const FIND = ["Find the volume of the solid.", "หาปริมาตรของรูปทรง"];
  const COUNT = ["The following solid is made up of unit cubes. Find the number of unit cubes and the volume of the solid.", "รูปทรงต่อไปนี้ประกอบด้วยลูกบาศก์หน่วย หาจำนวนลูกบาศก์หน่วยและปริมาตรของรูปทรง"];
  const prod = (a, b, c, u) => `${a} × ${b} × ${c}<br>${a} × ${b} = ${cm(a * b)}<br>${cm(a * b)} × ${c} = <b>${cm(a * b * c)} ${u}</b>`;
  // Measuring lines: kind L (length), D (width going back), H (height)
  const L = (x0, x1, z, s, up) => ({ k: "L", x0, x1, z, s, up });
  const H = (z0, z1, x, s, right) => ({ k: "H", z0, z1, x, s, right });
  const D = (z, s) => ({ k: "D", z, s });

  function cuboid(id, page, name, q, l, w, h, u, answer) {
    const row = [0, 0, 0, l, 1, 1], base = [0, 0, 0, l, w, 1], all = [0, 0, 0, l, w, h], cube = l === w && w === h;
    const layers = Array.from({ length: h }, (_, k) => [[0, 0, k, l, w, 1], k % 2 ? B2 : B]);
    return {
      id, page, name, q, size: [l, w, h], parts: [all], u,
      dims: [L(0, l, 0, `${l} ${u}`), D(0, `${w} ${u}`), H(0, h, 0, `${h} ${u}`)],
      steps: [
        { q: ["Look at the orange row. How many cubes fit along the length?", "ดูแถวสีส้ม วางลูกบาศก์ตามความยาวได้กี่ลูก"], a: String(l), paint: [[row, O]],
          hint: [`The length is ${l} ${u}. Each cube is 1 ${u} long.`, `ความยาวคือ ${l} ${u} ลูกบาศก์แต่ละลูกยาว 1 ${u}`],
          work: [`The length is ${l} ${u}, so <b>${l}</b> cubes fit in one row.`, `ความยาว ${l} ${u} จึงวางได้แถวละ <b>${l}</b> ลูก`] },
        { q: ["Look at the orange layer. How many cubes are in one layer?", "ดูชั้นสีส้ม หนึ่งชั้นมีลูกบาศก์กี่ลูก"], a: String(l * w), paint: [[base, O]],
          hint: [`There are ${w} rows. Each row has ${l} cubes.`, `มี ${w} แถว แถวละ ${l} ลูก`],
          work: [`One layer = ${l} × ${w} = <b>${l * w}</b> cubes.<br>Base area = ${l} × ${w} = <b>${l * w} ${u}²</b>`, `หนึ่งชั้น = ${l} × ${w} = <b>${l * w}</b> ลูก<br>พื้นที่ฐาน = ${l} × ${w} = <b>${l * w} ${u}²</b>`] },
        { q: ["Now stack the layers. How many layers fill it?", "วางซ้อนทีละชั้น ต้องใช้กี่ชั้นจึงเต็ม"], a: String(h), paint: layers,
          hint: [`The height is ${h} ${u}. Each layer is 1 ${u} high.`, `ความสูงคือ ${h} ${u} แต่ละชั้นสูง 1 ${u}`],
          work: [`The height is ${h} ${u}, so there are <b>${h}</b> layers.`, `ความสูง ${h} ${u} จึงมี <b>${h}</b> ชั้น`] },
        { q: ["What is the volume?", "ปริมาตรเท่าไร"], a: `${l * w * h} ${u}³`, paint: [[all, O]],
          hint: cube ? ["Volume of a cube = length × length × length.", "ปริมาตรลูกบาศก์ = ยาว × ยาว × ยาว"] : ["Volume of a cuboid = length × width × height.", "ปริมาตรทรงสี่เหลี่ยมมุมฉาก = ยาว × กว้าง × สูง"],
          work: [`Volume = ${l} × ${w} × ${h}<br>${l} × ${w} = ${l * w}, ${l * w} × ${h} = <b>${l * w * h} ${u}³</b>`, `ปริมาตร = ${l} × ${w} × ${h}<br>${l} × ${w} = ${l * w}, ${l * w} × ${h} = <b>${l * w * h} ${u}³</b>`] }
      ],
      answer: answer || [`${l * w * h} ${u}³`, ""],
      rule: cube ? ["length × length × length = cubes in one layer × layers", "ยาว × ยาว × ยาว = จำนวนลูกบาศก์ในหนึ่งชั้น × จำนวนชั้น"]
        : ["length × width × height = cubes in one layer × layers", "ยาว × กว้าง × สูง = จำนวนลูกบาศก์ในหนึ่งชั้น × จำนวนชั้น"]
    };
  }
  // One part of a solid made of cuboids
  const partStep = (no, box, u, paint) => ({
    q: [`Part ${no} is orange. What is its volume?`, `ส่วน ${no} คือสีส้ม มีปริมาตรเท่าไร`], a: `${box[3] * box[4] * box[5]} ${u}`, paint,
    hint: [`Part ${no} is ${box[3]} × ${box[4]} × ${box[5]}.`, `ส่วน ${no} คือ ${box[3]} × ${box[4]} × ${box[5]}`],
    work: [`Part ${no}: ${prod(box[3], box[4], box[5], u)}`, `ส่วน ${no}: ${prod(box[3], box[4], box[5], u)}`]
  });
  const unitStep = n => ({
    q: ["Each unit cube is 1 cubic unit. What is the volume of the solid?", "ลูกบาศก์หน่วยแต่ละลูกคือ 1 ลูกบาศก์หน่วย รูปทรงนี้มีปริมาตรเท่าไร"], a: `${n} cubic units`,
    hint: ["The volume is the number of unit cubes.", "ปริมาตรคือจำนวนลูกบาศก์หน่วย"],
    work: [`Each unit cube is 1 cubic unit, so the volume = <b>${n} cubic units</b>.`, `ลูกบาศก์หน่วยแต่ละลูกคือ 1 ลูกบาศก์หน่วย ดังนั้นปริมาตร = <b>${n} ลูกบาศก์หน่วย</b>`]
  });

  const SOLIDS = [
    { id: "r1a", page: 182, name: ["Let's Recall 1 (a)", "ทบทวน 1 (a)"], q: COUNT, size: [3, 2, 3], parts: [[0, 0, 0, 3, 2, 2], [0, 0, 2, 1, 2, 1]], u: "", full: true, dims: [],
      steps: [
        { q: ["The orange block has 3 columns and 2 rows, and it is 2 cubes deep. How many cubes?", "ก้อนสีส้มมี 3 คอลัมน์ 2 แถว และลึก 2 ลูก มีกี่ลูก"], a: "12", paint: [[[0, 0, 2, 1, 2, 1], B], [[0, 0, 0, 3, 2, 2], O]],
          hint: ["3 × 2 × 2. Don't forget the cubes hidden at the back!", "3 × 2 × 2 อย่าลืมลูกบาศก์ที่ซ่อนอยู่ด้านหลัง!"], work: ["3 × 2 × 2<br>3 × 2 = 6<br>6 × 2 = <b>12</b>", "3 × 2 × 2<br>3 × 2 = 6<br>6 × 2 = <b>12</b>"] },
        { q: ["Look at the orange cubes on top at the left. How many unit cubes are there altogether?", "ดูลูกบาศก์สีส้มด้านบนทางซ้าย รวมทั้งหมดมีลูกบาศก์หน่วยกี่ลูก"], a: "14", paint: [[[0, 0, 0, 3, 2, 2], B], [[0, 0, 2, 1, 2, 1], O]],
          hint: ["12 cubes and 2 more on top.", "12 ลูก กับด้านบนอีก 2 ลูก"], work: ["On top at the left there are 2 more cubes: 12 + 2 = <b>14</b>", "ด้านบนทางซ้ายมีอีก 2 ลูก: 12 + 2 = <b>14</b>"] },
        unitStep(14)],
      answer: ["14 unit cubes, volume = 14 cubic units", "ลูกบาศก์หน่วย 14 ลูก ปริมาตร = 14 ลูกบาศก์หน่วย"] },
    { id: "r1b", page: 182, name: ["Let's Recall 1 (b)", "ทบทวน 1 (b)"], q: COUNT, size: [4, 3, 3], parts: [[0, 0, 0, 2, 2, 2], [0, 1, 2, 2, 1, 1], [2, 1, 0, 2, 2, 2]], u: "", full: true, dims: [],
      steps: [
        { q: ["Look at the orange block on the left. How many cubes?", "ดูก้อนสีส้มทางซ้าย มีกี่ลูก"], a: "8", paint: [[[0, 1, 2, 2, 1, 1], B], [[2, 1, 0, 2, 2, 2], B], [[0, 0, 0, 2, 2, 2], O]],
          hint: ["The left block is 2 × 2 × 2.", "ก้อนซ้ายคือ 2 × 2 × 2"], work: ["The left block is 2 × 2 × 2<br>2 × 2 = 4<br>4 × 2 = <b>8</b>", "ก้อนซ้ายคือ 2 × 2 × 2<br>2 × 2 = 4<br>4 × 2 = <b>8</b>"] },
        { q: ["On top of it at the back there are more cubes. How many?", "ด้านบนด้านหลังมีลูกบาศก์อีก กี่ลูก"], a: "2", paint: [[[0, 0, 0, 2, 2, 2], B], [[2, 1, 0, 2, 2, 2], B], [[0, 1, 2, 2, 1, 1], O]],
          hint: ["Turn the solid to see them.", "หมุนรูปทรงเพื่อดู"], work: ["On top of it at the back are <b>2</b> more.", "ด้านบนด้านหลังมีอีก <b>2</b> ลูก"] },
        { q: ["Now the right block. How many unit cubes are there altogether?", "ต่อไปดูก้อนขวา รวมทั้งหมดมีลูกบาศก์หน่วยกี่ลูก"], a: "18", paint: [[[0, 0, 0, 2, 2, 2], B], [[0, 1, 2, 2, 1, 1], B], [[2, 1, 0, 2, 2, 2], O]],
          hint: ["The right block is 2 × 2 × 2. Add it to 8 and 2.", "ก้อนขวาคือ 2 × 2 × 2 แล้วบวกกับ 8 และ 2"], work: ["The right block is 2 × 2 × 2<br>2 × 2 = 4<br>4 × 2 = 8<br>8 + 2 + 8 = <b>18</b>", "ก้อนขวาคือ 2 × 2 × 2<br>2 × 2 = 4<br>4 × 2 = 8<br>8 + 2 + 8 = <b>18</b>"] },
        unitStep(18)],
      answer: ["18 unit cubes, volume = 18 cubic units", "ลูกบาศก์หน่วย 18 ลูก ปริมาตร = 18 ลูกบาศก์หน่วย"] },
    { id: "r1c", page: 182, name: ["Let's Recall 1 (c)", "ทบทวน 1 (c)"], q: COUNT, size: [4, 1, 4], parts: [[0, 0, 0, 4, 1, 4]], cut: [[1, 0, 1, 2, 1, 2]], u: "", full: true, dims: [],
      steps: [
        { q: ["Imagine the hole is filled in. How many cubes are in the full square?", "ลองคิดว่ารูถูกเติมเต็ม สี่เหลี่ยมจัตุรัสเต็มมีกี่ลูก"], a: "16", paint: [[[0, 0, 0, 4, 1, 4], O]],
          hint: ["It is a 4 by 4 square of cubes.", "ลูกบาศก์เรียงเป็นสี่เหลี่ยมจัตุรัส 4 × 4"], work: ["It is a 4 by 4 square of cubes: 4 × 4 = <b>16</b>", "ลูกบาศก์เรียงเป็นสี่เหลี่ยมจัตุรัส 4 × 4 = <b>16</b>"] },
        { q: ["The red cubes are the hole in the middle. How many?", "ลูกบาศก์สีแดงคือรูตรงกลาง มีกี่ลูก"], a: "4", paint: [["all", B], [[1, 0, 1, 2, 1, 2], RED]],
          hint: ["The hole is 2 by 2.", "รูขนาด 2 × 2"], work: ["There is a 2 by 2 hole in the middle: 2 × 2 = <b>4</b>", "มีรูตรงกลาง 2 × 2 = <b>4</b>"] },
        { q: ["Take the hole away. How many unit cubes are there?", "นำรูออก มีลูกบาศก์หน่วยกี่ลูก"], a: "12", paint: [["all", O]],
          hint: ["16 take away 4.", "16 ลบ 4"], work: ["16 - 4 = <b>12</b>", "16 - 4 = <b>12</b>"] },
        unitStep(12)],
      answer: ["12 unit cubes, volume = 12 cubic units", "ลูกบาศก์หน่วย 12 ลูก ปริมาตร = 12 ลูกบาศก์หน่วย"] },
    cuboid("r2", 183, ["Cube, 2 cm", "ลูกบาศก์ 2 cm"], ["A cube measures 2 cm by 2 cm by 2 cm. What is the volume of the cube?", "ลูกบาศก์ขนาด 2 cm × 2 cm × 2 cm มีปริมาตรเท่าไร"], 2, 2, 2, "cm"),
    cuboid("r3", 183, ["Cuboid, 8 m", "ทรงสี่เหลี่ยมมุมฉาก 8 m"], ["A cuboid measures 8 m by 4 m by 3 m. What is the volume of the cuboid?", "ทรงสี่เหลี่ยมมุมฉากขนาด 8 m × 4 m × 3 m มีปริมาตรเท่าไร"], 8, 4, 3, "m"),
    { id: "b24", page: 184, name: ["Build with 24 cubes", "สร้างด้วยลูกบาศก์ 24 ลูก"], build: true, size: [4, 3, 2], u: "cm", dims: [],
      q: ["Use 24 unit cubes, each 1 cm on every edge. Build a cuboid, then change its shape without changing the total number of cubes.", "ใช้ลูกบาศก์หน่วย 24 ลูก แต่ละลูกยาวด้านละ 1 cm สร้างทรงสี่เหลี่ยมมุมฉาก แล้วเปลี่ยนรูปร่างโดยไม่เปลี่ยนจำนวนลูกบาศก์"] },
    cuboid("c432", 185, ["Base area × height", "พื้นที่ฐาน × ความสูง"], ["A cuboid is 4 cm long, 3 cm wide and 2 cm high. Find its volume.", "ทรงสี่เหลี่ยมมุมฉากยาว 4 cm กว้าง 3 cm สูง 2 cm หาปริมาตร"], 4, 3, 2, "cm",
      ["Base area = 4 × 3 = 12 cm²<br>Volume = 12 × 2 = 24 cm³", "พื้นที่ฐาน = 4 × 3 = 12 cm²<br>ปริมาตร = 12 × 2 = 24 cm³"]),
    { id: "stair", page: 190, name: ["Staircase", "ทรงขั้นบันได"], size: [3, 1, 3], parts: [[0, 0, 0, 1, 1, 3], [1, 0, 0, 1, 1, 2], [2, 0, 0, 1, 1, 1]], u: "m", edge: "0.5 m",
      q: ["There are three columns: 1, 2 and 3 cubes. Each small cube has a 0.5 m edge. Find the volume of the solid.", "มีสามหลัก คือ 1, 2 และ 3 ลูกบาศก์ แต่ละลูกมีด้านยาว 0.5 m หาปริมาตรของรูปทรง"],
      dims: [L(0, 3, 0, "1.5 m"), D(0, "0.5 m"), H(0, 3, 0, "1.5 m")],
      steps: [
        { q: ["How many cubes are in the staircase?", "ขั้นบันไดมีลูกบาศก์กี่ลูก"], a: "6", paint: [["all", O]], hint: ["Count each column: 1, 2 and 3.", "นับทีละหลัก: 1, 2 และ 3"],
          work: ["Number of cubes = 1 + 2 + 3 = <b>6</b>", "จำนวนลูกบาศก์ = 1 + 2 + 3 = <b>6</b>"] },
        { q: ["Look at one orange cube. What is its volume?", "ดูลูกบาศก์สีส้มหนึ่งลูก มีปริมาตรเท่าไร"], a: "0.125 m³", paint: [["all", B], [[2, 0, 0, 1, 1, 1], O]], hint: ["Every edge is 0.5 m: 0.5 × 0.5 × 0.5", "ทุกด้านยาว 0.5 m: 0.5 × 0.5 × 0.5"],
          work: ["Volume per cube = 0.5 × 0.5 × 0.5<br>0.5 × 0.5 = 0.25<br>0.25 × 0.5 = <b>0.125 m³</b>", "ปริมาตรต่อลูก = 0.5 × 0.5 × 0.5<br>0.5 × 0.5 = 0.25<br>0.25 × 0.5 = <b>0.125 m³</b>"] },
        { q: ["What is the volume of the solid?", "รูปทรงมีปริมาตรเท่าไร"], a: "0.75 m³", paint: [["all", O]], hint: ["6 cubes, each 0.125 m³.", "6 ลูก ลูกละ 0.125 m³"],
          work: ["Total = 6 × 0.125 = <b>0.75 m³</b>", "รวม = 6 × 0.125 = <b>0.75 m³</b>"] }],
      answer: ["Total = 6 × 0.125 = 0.75 m³", "รวม = 6 × 0.125 = 0.75 m³"] },
    { id: "cshape", page: 191, name: ["C-shaped solid", "ทรงรูปตัว C"], size: [18, 6, 24], parts: [[0, 0, 0, 18, 6, 24]], cut: [[4, 0, 12, 14, 6, 6]], u: "cm",
      q: ["Imagine the complete outer cuboid. Subtract the empty notch.", "จินตนาการถึงทรงสี่เหลี่ยมมุมฉากภายนอกเต็มรูป แล้วลบส่วนเว้า"],
      dims: [L(0, 18, 0, "18 cm"), D(0, "6 cm"), H(0, 24, 0, "24 cm"), H(0, 12, 18, "12 cm", 1), H(18, 24, 18, "6 cm", 1), L(4, 18, 18, "14 cm")],
      steps: [
        { q: ["The notch is filled in. What is the volume of the whole orange cuboid?", "เติมส่วนเว้าให้เต็ม ทรงสี่เหลี่ยมมุมฉากสีส้มทั้งหมดมีปริมาตรเท่าไร"], a: "2592 cm³", paint: [[[0, 0, 0, 18, 6, 24], O]], hint: ["18 × 6 × 24", "18 × 6 × 24"],
          work: [`Whole volume = ${prod(18, 6, 24, "cm³")}`, `ปริมาตรทั้งหมด = ${prod(18, 6, 24, "cm³")}`] },
        { q: ["Red is the empty notch. How high is the notch?", "สีแดงคือส่วนเว้า ส่วนเว้าสูงเท่าไร"], a: "6 cm", paint: [["all", B], [[4, 0, 12, 14, 6, 6], RED]], hint: ["The whole height is 24 cm. Take away the 12 cm part and the 6 cm part.", "ความสูงทั้งหมด 24 cm ลบส่วนที่สูง 12 cm และ 6 cm"],
          work: ["Notch height = 24 - 12 - 6 = <b>6 cm</b>", "ส่วนเว้าสูง = 24 - 12 - 6 = <b>6 cm</b>"] },
        { q: ["What is the volume of the red notch?", "ส่วนเว้าสีแดงมีปริมาตรเท่าไร"], a: "504 cm³", paint: [["all", B], [[4, 0, 12, 14, 6, 6], RED]], hint: ["14 × 6 × 6", "14 × 6 × 6"],
          work: [`Notch volume = ${prod(14, 6, 6, "cm³")}`, `ปริมาตรส่วนเว้า = ${prod(14, 6, 6, "cm³")}`] },
        { q: ["Take the notch away. What is the volume of the solid?", "นำส่วนเว้าออก รูปทรงมีปริมาตรเท่าไร"], a: "2088 cm³", paint: [["all", O]], hint: ["Whole volume take away notch volume.", "ปริมาตรทั้งหมดลบปริมาตรส่วนเว้า"],
          work: ["Volume = 2,592 - 504 = <b>2,088 cm³</b>", "ปริมาตร = 2,592 - 504 = <b>2,088 cm³</b>"] }],
      answer: ["Volume = 2,592 - 504 = 2,088 cm³", "ปริมาตร = 2,592 - 504 = 2,088 cm³"] },
    { id: "tshape", page: 191, name: ["T-shaped solid", "ทรงรูปตัว T"], size: [16, 3, 14], parts: [[0, 0, 10, 16, 3, 4], [6, 0, 0, 4, 3, 10]], u: "cm",
      q: ["Split the T shape into its top bar and lower stem.", "แบ่งทรงรูปตัว T เป็นแถบด้านบนและแกนด้านล่าง"],
      dims: [L(0, 16, 14, "16 cm", 1), D(10, "3 cm"), H(10, 14, 0, "4 cm"), H(0, 10, 6, "10 cm"), L(6, 10, 0, "4 cm")],
      steps: [
        { q: ["Look at the orange top bar. What is its volume?", "ดูแถบด้านบนสีส้ม มีปริมาตรเท่าไร"], a: "192 cm³", paint: [["all", B], [[0, 0, 10, 16, 3, 4], O]], hint: ["16 × 3 × 4", "16 × 3 × 4"],
          work: [`Top = ${prod(16, 3, 4, "cm³")}`, `ส่วนบน = ${prod(16, 3, 4, "cm³")}`] },
        { q: ["Look at the orange stem. What is its volume?", "ดูแกนสีส้ม มีปริมาตรเท่าไร"], a: "120 cm³", paint: [["all", B], [[6, 0, 0, 4, 3, 10], O]], hint: ["4 × 3 × 10", "4 × 3 × 10"],
          work: [`Stem = ${prod(4, 3, 10, "cm³")}`, `แกน = ${prod(4, 3, 10, "cm³")}`] },
        { q: ["Add the two parts. What is the volume of the solid?", "บวกสองส่วน รูปทรงมีปริมาตรเท่าไร"], a: "312 cm³", paint: [[[0, 0, 10, 16, 3, 4], O], [[6, 0, 0, 4, 3, 10], G]], hint: ["Top + stem", "ส่วนบน + แกน"],
          work: ["Total = 192 + 120 = <b>312 cm³</b>", "รวม = 192 + 120 = <b>312 cm³</b>"] }],
      answer: ["Total = 192 + 120 = 312 cm³", "รวม = 192 + 120 = 312 cm³"] },
    (() => { const p1 = [0, 0, 12, 12, 9, 12], p2 = [0, 0, 0, 28, 9, 12]; return { id: "e4a", page: 194, name: ["Exercise 4 (a)", "แบบฝึกหัด 4 (a)"], q: FIND, size: [28, 9, 24], parts: [p1, p2], u: "cm", marks: ["①", "②"],
      dims: [L(0, 28, 0, "28 cm"), D(0, "9 cm"), H(0, 24, 0, "24 cm"), H(0, 12, 28, "12 cm", 1), L(0, 12, 24, "12 cm", 1)],
      steps: [partStep("①", p1, "cm³", [[p2, B], [p1, O]]), partStep("②", p2, "cm³", [[p1, B], [p2, O]]),
        { q: ["Add the parts. What is the volume of the solid?", "บวกทุกส่วน รูปทรงมีปริมาตรเท่าไร"], a: "4320 cm³", paint: [[p1, O], [p2, G]], hint: ["Part ① + Part ②", "ส่วน ① + ส่วน ②"],
          work: ["Add the parts: 1,296 + 3,024 = <b>4,320 cm³</b>", "บวกทุกส่วน: 1,296 + 3,024 = <b>4,320 cm³</b>"] }],
      answer: ["4,320 cm³", ""] }; })(),
    (() => { const p1 = [10, 0, 16, 10, 5, 8], p2 = [5, 0, 8, 20, 5, 8], p3 = [0, 0, 0, 30, 5, 8]; return { id: "e4b", page: 194, name: ["Exercise 4 (b)", "แบบฝึกหัด 4 (b)"], q: FIND, size: [30, 5, 24], parts: [p1, p2, p3], u: "cm", marks: ["①", "②", "③"],
      dims: [L(0, 30, 0, "30 cm"), D(0, "5 cm"), H(0, 8, 30, "8 cm", 1), L(10, 20, 24, "10 cm", 1), L(0, 5, 8, "5 cm", 1)],
      steps: [partStep("①", p1, "cm³", [["all", B], [p1, O]]), partStep("②", p2, "cm³", [["all", B], [p2, O]]), partStep("③", p3, "cm³", [["all", B], [p3, O]]),
        { q: ["Add the parts. What is the volume of the solid?", "บวกทุกส่วน รูปทรงมีปริมาตรเท่าไร"], a: "2400 cm³", paint: [[p1, O], [p2, G], [p3, B]], hint: ["Part ① + Part ② + Part ③", "ส่วน ① + ส่วน ② + ส่วน ③"],
          work: ["Add the parts: 400 + 800 + 1,200 = <b>2,400 cm³</b>", "บวกทุกส่วน: 400 + 800 + 1,200 = <b>2,400 cm³</b>"] }],
      answer: ["2,400 cm³", ""] }; })(),
    (() => { const whole = [0, 0, 0, 10, 4, 15], hole = [1, 0, 4, 8, 4, 7]; return { id: "e4c", page: 194, name: ["Exercise 4 (c)", "แบบฝึกหัด 4 (c)"], q: FIND, size: [10, 4, 15], parts: [whole], cut: [hole], u: "m",
      dims: [L(0, 10, 0, "10 m"), D(0, "4 m"), H(0, 15, 0, "15 m"), L(1, 9, 4, "8 m"), H(4, 11, 9, "7 m")],
      steps: [
        { q: ["The hole is filled in. What is the volume of the whole orange block?", "เติมรูให้เต็ม ก้อนสีส้มทั้งหมดมีปริมาตรเท่าไร"], a: "600 m³", paint: [[whole, O]], hint: ["10 × 4 × 15", "10 × 4 × 15"],
          work: [`Whole block: ${prod(10, 4, 15, "m³")}`, `ก้อนทั้งหมด: ${prod(10, 4, 15, "m³")}`] },
        { q: ["Red is the hole. What is the volume of the hole?", "สีแดงคือรู รูมีปริมาตรเท่าไร"], a: "224 m³", paint: [["all", B], [hole, RED]], hint: ["8 × 4 × 7", "8 × 4 × 7"],
          work: [`Hole: ${prod(8, 4, 7, "m³")}`, `ส่วนที่เป็นรู: ${prod(8, 4, 7, "m³")}`] },
        { q: ["Take away the hole. What is the volume of the solid?", "ลบส่วนที่เป็นรูออก รูปทรงมีปริมาตรเท่าไร"], a: "376 m³", paint: [["all", O]], hint: ["Whole block take away the hole.", "ก้อนทั้งหมดลบส่วนที่เป็นรู"],
          work: ["Take away the hole: 600 - 224 = <b>376 m³</b>", "ลบส่วนที่เป็นรูออก: 600 - 224 = <b>376 m³</b>"] }],
      answer: ["376 m³", ""] }; })()
  ];

  // ---------- Cells ----------
  const inBox = (b, x, y, z) => x >= b[0] && y >= b[1] && z >= b[2] && x < b[0] + b[3] && y < b[1] + b[4] && z < b[2] + b[5];
  const inSolid = (s, x, y, z) => s.parts.some(b => inBox(b, x, y, z)) && !(s.cut || []).some(b => inBox(b, x, y, z));
  function gridOf(s, colour) {        // colour(x, y, z) gives 0 for "no cube here"
    const [l, w, h] = s.size, g = new Uint8Array(l * w * h);
    for (let z = 0, i = 0; z < h; z++) for (let y = 0; y < w; y++) for (let x = 0; x < l; x++, i++) g[i] = colour(x, y, z);
    return g;
  }
  function paintGrid(s, paint) {
    return gridOf(s, (x, y, z) => { let c = 0; for (const [b, k] of paint) if (b === "all" ? inSolid(s, x, y, z) : inBox(b, x, y, z)) c = k; return c; });
  }
  const countCells = s => gridOf(s, (x, y, z) => inSolid(s, x, y, z) ? 1 : 0).reduce((a, b) => a + b, 0);
  // Real edges of the solid (where two of its faces meet), joined into long lines
  function edgesOf(s) {
    const [l, w, h] = s.size, N = [l, w, h], keys = new Set(), has = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < l && y < w && z < h && inSolid(s, x, y, z), out = [];
    for (let a = 0; a < 3; a++) {
      const b = (a + 1) % 3, c = (a + 2) % 3;
      for (let i = 0; i <= N[b]; i++) for (let j = 0; j <= N[c]; j++) {
        let start = -1;
        for (let t = 0; t <= N[a]; t++) {
          let edge = false;
          if (t < N[a]) {
            const at = (p, q) => { const v = []; v[a] = t; v[b] = i + p; v[c] = j + q; return has(v[0], v[1], v[2]) ? 1 : 0; };
            const A = at(-1, -1), B1 = at(0, -1), C = at(-1, 0), E = at(0, 0), n = A + B1 + C + E;
            edge = n === 1 || n === 3 || (n === 2 && A === E);
            if (edge) { const v = []; v[a] = t; v[b] = i; v[c] = j; keys.add(a + "," + v); }
          }
          if (edge && start < 0) start = t;
          if (!edge && start >= 0) { const p = [], q = []; p[a] = start; q[a] = t; p[b] = q[b] = i; p[c] = q[c] = j; out.push([p, q]); start = -1; }
        }
      }
    }
    out.keys = keys;
    return out;
  }

  // ---------- Drawing ----------
  const TONES = {                       // top, front or back, sides
    1: ["#d9ecff", "#a9d2fb", "#7fb6ec"], 2: ["#ffe0ad", "#ffb74d", "#ee9a24"], 3: ["#d7f2d9", "#a3d9a8", "#79bf80"],
    4: ["#ffd3d0", "#f59a94", "#de746d"], 5: ["#eef6ff", "#cfe5fb", "#a5cbef"], 9: ["#fbfdff", "#edf4fb", "#dbe7f2"]
  };
  // book: 1 = drawn flat-on like the book's pictures; it melts to 0 as soon as the solid is turned
  const BOOK = { yaw: 0.5, pitch: 0.4, book: 1 }, SLANT = [0.53, 0.36];
  function drawSolid(ctx, W, Ht, s, cam, grid, opt) {
    opt = opt || {};
    const [l, w, h] = s.size, cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const flat = Math.hypot(l, w), padX = s.dims.length || opt.dims ? 62 : 24, padY = s.dims.length || opt.dims ? 34 : 18;
    const f = cam.book || 0, mix = (p, q) => p + (q - p) * f;
    const wide = mix(flat, l + w * SLANT[0]), tall = mix(h * cp + flat * Math.abs(sp), h + w * SLANT[1]);
    const k = Math.min((W - 2 * padX) / wide, (Ht - 2 * padY) / tall, 78);
    const VX = [mix(cy, 1) * k, mix(sy * sp, 0) * k], VY = [mix(sy, SLANT[0]) * k, mix(-cy * sp, -SLANT[1]) * k], VZ = [0, mix(-cp, -1) * k];
    const P = (x, y, z) => { x -= l / 2; y -= w / 2; z -= h / 2; return [W / 2 + x * VX[0] + y * VY[0], Ht / 2 + x * VX[1] + y * VY[1] + z * VZ[1]]; };
    const away = [-sy * cp, cy * cp, -sp];                 // how much each axis goes away from the eye
    const quad = (p, a, b) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + a[0], p[1] + a[1]); ctx.lineTo(p[0] + a[0] + b[0], p[1] + a[1] + b[1]); ctx.lineTo(p[0] + b[0], p[1] + b[1]); ctx.closePath(); };
    // Far cubes first, near cubes last, so near ones cover far ones
    const order = (n, far) => Array.from({ length: n }, (_, i) => far > 0 ? n - 1 - i : i);
    const X = order(l, away[0]), Y = order(w, away[1]), Z = order(h, away[2]);
    const nx = away[0] < 0 ? 1 : 0, ny = away[1] < 0 ? 1 : 0, nz = away[2] < 0 ? 1 : 0;   // which side of a cube faces the eye
    function cubes(g, line) {
      const get = (x, y, z) => x < 0 || y < 0 || z < 0 || x >= l || y >= w || z >= h ? 0 : g[(z * w + y) * l + x];
      ctx.lineJoin = "round";
      for (const z of Z) for (const y of Y) for (const x of X) {
        const c = get(x, y, z); if (!c) continue;
        const t = TONES[c];
        const face = (tone, p, a, b) => { quad(p, a, b); ctx.fillStyle = tone; ctx.fill(); ctx.strokeStyle = line || tone; ctx.lineWidth = line ? Math.max(.5, Math.min(1.5, k * .05)) : .8; ctx.stroke(); };
        // Empty solid: only its real edges are drawn, and nearer faces cover the ones behind
        const real = (a, x0, y0, z0, v) => { if (line || !opt.edges.keys.has(a + "," + [x0, y0, z0])) return; const p = P(x0, y0, z0); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + v[0], p[1] + v[1]); ctx.strokeStyle = "#1f2a44"; ctx.lineWidth = 1.7; ctx.stroke(); };
        if (Math.abs(away[2]) > .001 && !get(x, y, z + (nz ? 1 : -1))) { face(nz ? t[0] : t[2], P(x, y, z + nz), VX, VY); const e = z + nz; real(0, x, y, e, VX); real(0, x, y + 1, e, VX); real(1, x, y, e, VY); real(1, x + 1, y, e, VY); }
        if (Math.abs(away[1]) > .001 && !get(x, y + (ny ? 1 : -1), z)) { face(t[1], P(x, y + ny, z), VX, VZ); const e = y + ny; real(0, x, e, z, VX); real(0, x, e, z + 1, VX); real(2, x, e, z, VZ); real(2, x + 1, e, z, VZ); }
        if (Math.abs(away[0]) > .001 && !get(x + (nx ? 1 : -1), y, z)) { face(t[2], P(x + nx, y, z), VY, VZ); const e = x + nx; real(1, e, y, z, VY); real(1, e, y, z + 1, VY); real(2, e, y, z, VZ); real(2, e, y + 1, z, VZ); }
      }
    }
    const lines = (alpha, dash, width) => { ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = "#1f2a44"; ctx.lineWidth = width; ctx.setLineDash(dash); ctx.beginPath(); for (const [a, b] of opt.edges) { const p = P(...a), q = P(...b); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); } ctx.stroke(); ctx.restore(); };
    ctx.clearRect(0, 0, W, Ht);
    const empty = !grid.some(Boolean);
    const part = !empty && opt.glass.some((c, i) => c && !grid[i]);        // some cubes in, some still to come
    if (empty) { cubes(opt.glass, null); lines(.4, [5, 4], 1.2); }
    else { if (part) lines(.6, [5, 4], 1.3); cubes(grid, k < 12 ? "rgba(31,42,68,.5)" : "#1f2a44"); if (part) lines(.3, [5, 4], 1.1); }
    // Measuring lines, moved to the side that is clear when the solid turns
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const unit = v => { const n = Math.hypot(v[0], v[1]); return n < .001 ? [0, 0] : [v[0] / n, v[1] / n]; };
    const font = Math.max(13, Math.min(16, W / 30));
    for (const d of s.dims) {
      let ends, off;
      const best = (dir, list) => list.reduce((m, e) => { const c = [(e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2], v = c[0] * dir[0] + c[1] * dir[1]; return !m || v > m.v ? { v, e } : m; }, null).e;
      if (d.k === "L") { off = [0, d.up ? -1 : 1]; ends = best(off, [0, w].map(y => [P(d.x0, y, d.z), P(d.x1, y, d.z)])); }
      else if (d.k === "H") { const u = unit(VX), side = d.right ? 1 : -1; off = [u[0] * side, 0]; if (Math.abs(off[0]) < .3) off = [side, 0]; off = [Math.sign(off[0]), 0]; ends = best(off, [0, w].map(y => [P(d.x, y, d.z0), P(d.x, y, d.z1)])); }
      else { const x = nx ? l : 0, u = unit(VX); off = nx ? u : [-u[0], -u[1]]; if (off[1] < 0) off = [off[0], -off[1]]; if (!off[0] && !off[1]) off = [0, 1]; ends = [P(x, 0, d.z), P(x, w, d.z)]; }
      const [p, q] = ends, real = (d.k === "L" ? d.x1 - d.x0 : d.k === "H" ? d.z1 - d.z0 : w) * k, seen = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (seen < 10 || seen < real * .42) continue;          // end-on from here: the label would only confuse
      const g = 9, a = [p[0] + off[0] * g, p[1] + off[1] * g], b = [q[0] + off[0] * g, q[1] + off[1] * g];
      ctx.strokeStyle = "#1565c0"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
      const t = unit([b[1] - a[1], a[0] - b[0]]); for (const e of [a, b]) { ctx.moveTo(e[0] - t[0] * 4, e[1] - t[1] * 4); ctx.lineTo(e[0] + t[0] * 4, e[1] + t[1] * 4); } ctx.stroke();
      ctx.font = `700 ${font}px system-ui, sans-serif`;
      const tw = ctx.measureText(d.s).width + 8, m = [(a[0] + b[0]) / 2 + off[0] * (tw / 2 + 3), (a[1] + b[1]) / 2 + off[1] * (font / 2 + 5)];
      m[0] = Math.max(tw / 2 + 2, Math.min(W - tw / 2 - 2, m[0])); m[1] = Math.max(font / 2 + 3, Math.min(Ht - font / 2 - 3, m[1]));
      ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.fillRect(m[0] - tw / 2, m[1] - font / 2 - 2, tw, font + 4);
      ctx.fillStyle = "#0d47a1"; ctx.fillText(d.s, m[0], m[1] + .5);
    }
    if (s.marks && !empty && Math.abs(cy) > .4 && cp > .4) s.marks.forEach((n, i) => {
      const b = s.parts[i], c = P(b[0] + b[3] / 2, ny ? b[1] + b[4] : b[1], b[2] + b[5] / 2), r = font * .85;
      ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.strokeStyle = "#1f2a44"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = "#1f2a44"; ctx.font = `800 ${font}px system-ui, sans-serif`; ctx.fillText(String(i + 1), c[0], c[1] + 1);
    });
  }

  window.Solids3D = { SOLIDS, countCells, paintGrid, gridOf, edgesOf, inSolid, drawSolid, BOOK };
  if (typeof document === "undefined" || !document.getElementById("sdPage")) return;

  // ---------- The page ----------
  const $ = id => document.getElementById(id);
  const BACK = new URLSearchParams(location.search).get("b") || "";      // the lesson card the pupil came from
  const T = p => U(p[0], p[1] && p[1] !== p[0] ? p[1] : "").replace('<span class="th" lang="th"></span>', "");
  // Working: the sums are the same in both languages, so the Thai part keeps only the lines with Thai words
  const TW = p => { const en = p[0].split("<br>"); return T([p[0], p[1].split("<br>").filter(x => !en.includes(x)).join("<br>")]); };
  const cv = $("sdCanvas"), ctx = cv.getContext("2d");
  let s, at = 0, open = -1, grid, edges, glass, layer = 0, cam = { ...BOOK }, tries = 0, finished = false, found = [], raf = 0, tween = 0;
  const done = new Set(store.get("solids_done", []) || []);

  function redraw() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; const W = cv.clientWidth, h = cv.clientHeight, r = Math.min(2, window.devicePixelRatio || 1); if (!W) return; if (cv.width !== Math.round(W * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(W * r); cv.height = Math.round(h * r); } ctx.setTransform(r, 0, 0, r, 0, 0); drawSolid(ctx, W, h, s, cam, grid, { edges, glass }); }); }
  function setGrid(g) { grid = g; redraw(); }
  const emptyGrid = () => new Uint8Array(s.size[0] * s.size[1] * s.size[2]);
  function showLayers(n) {
    layer = Math.max(0, Math.min(s.size[2], n));
    setGrid(gridOf(s, (x, y, z) => z < layer && inSolid(s, x, y, z) ? (z === layer - 1 ? O : z % 2 ? B2 : B) : 0));
    layerLine();
  }
  function layerLine() {
    const h = s.size[2];
    $("sdLayer").innerHTML = U(`Layer <b>${layer}</b> of ${h}`, `ชั้นที่ <b>${layer}</b> จาก ${h}`);
    $("sdLess").disabled = layer <= 0; $("sdMore").disabled = layer >= h;
  }
  function turn(dy, dp) {
    const from = { ...cam }, to = { yaw: cam.yaw + dy, pitch: Math.max(.05, Math.min(1.3, cam.pitch + dp)), book: 0 };
    glide(from, to);
  }
  function glide(from, to) {                 // six quick frames, then it stops
    const id = ++tween; let i = 0; const n = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 6;
    (function go() { if (id !== tween) return; i++; cam = { yaw: from.yaw + (to.yaw - from.yaw) * i / n, pitch: from.pitch + (to.pitch - from.pitch) * i / n, book: from.book + (to.book - from.book) * i / n }; redraw(); if (i < n) requestAnimationFrame(go); })();
  }
  cv.addEventListener("pointerdown", e => {
    if (e.button) return; tween++;
    let px = e.clientX, py = e.clientY; const id = e.pointerId;
    try { cv.setPointerCapture(id); } catch (x) { }
    const mv = v => { if (v.pointerId !== id) return; cam.yaw += (v.clientX - px) * .011; cam.pitch = Math.max(.05, Math.min(1.3, cam.pitch + (v.clientY - py) * .009)); cam.book = Math.max(0, cam.book - (Math.abs(v.clientX - px) + Math.abs(v.clientY - py)) * .035); px = v.clientX; py = v.clientY; redraw(); };
    const up = v => { if (v.pointerId !== id) return; cv.removeEventListener("pointermove", mv); cv.removeEventListener("pointerup", up); cv.removeEventListener("pointercancel", up); };
    cv.addEventListener("pointermove", mv); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  });
  cv.addEventListener("keydown", e => { const m = { ArrowLeft: [-.35, 0], ArrowRight: [.35, 0], ArrowUp: [0, -.2], ArrowDown: [0, .2] }[e.key]; if (m) { e.preventDefault(); turn(...m); } });
  $("sdLeft").onclick = () => turn(-.45, 0); $("sdRight").onclick = () => turn(.45, 0);
  $("sdUp").onclick = () => turn(0, .28); $("sdDown").onclick = () => turn(0, -.28);
  $("sdBook").onclick = () => { const y = Math.round((cam.yaw - BOOK.yaw) / (2 * Math.PI)) * 2 * Math.PI + BOOK.yaw; glide({ ...cam }, { yaw: y, pitch: BOOK.pitch, book: 1 }); };
  $("sdMore").onclick = () => showLayers(layer + 1); $("sdLess").onclick = () => showLayers(layer - 1);
  window.addEventListener("resize", redraw);

  function renderList() {
    $("sdList").innerHTML = SOLIDS.map(x => `<a class="sd-pick${x === s ? " on" : ""}" href="?s=${x.id}" data-s="${x.id}"${x === s ? ' aria-current="page"' : ""}><b>${done.has(x.id) ? "✓ " : ""}${T(x.name)}</b><small>p.${x.page}</small></a>`).join("");
    $("sdList").querySelectorAll("a").forEach(a => a.onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); history.pushState(null, "", "?s=" + a.dataset.s); pick(a.dataset.s, true); });
    const on = $("sdList").querySelector(".on"), box = $("sdList"); if (on && box.scrollWidth > box.clientWidth) box.scrollLeft = on.offsetLeft - 40;
  }
  function pick(id, user) {
    s = SOLIDS.find(x => x.id === id) || SOLIDS.find(x => x.id === "c432");
    at = 0; open = -1; tries = 0; finished = false; found = []; tween++; cam = { ...BOOK };
    if (s.build) s.size = [4, 3, 2];
    prepare(); if (!s.build) showStep(0); renderList(); renderText();
    if (user && typeof trackUse === "function") trackUse("3D shapes");
  }
  function prepare() {
    if (s.build) { const [l, w, h] = s.size; s.parts = [[0, 0, 0, l, w, h]]; s.dims = [L(0, l, 0, `${l} cm`), D(0, `${w} cm`), H(0, h, 0, `${h} cm`)]; }
    edges = edgesOf(s); glass = gridOf(s, (x, y, z) => inSolid(s, x, y, z) ? 9 : 0);
    if (s.build || s.full) { layer = s.size[2]; setGrid(gridOf(s, (x, y, z) => inSolid(s, x, y, z) ? (s.build && z % 2 ? B2 : B) : 0)); } else { layer = 0; setGrid(emptyGrid()); }
    layerLine();
    cv.setAttribute("aria-label", `${s.name[0]}, page ${s.page}. A solid you can turn. Use the arrow keys or the turn buttons.`);
  }
  function showStep(i) { open = i; const st = s.steps[i]; setGrid(paintGrid(s, st.paint || [["all", O]])); layer = 0; layerLine(); $("sdLayer").innerHTML = U(`Picture for step <b>${i + 1}</b>`, `ภาพขั้นที่ <b>${i + 1}</b>`); }
  function renderText() {
    $("sdQ").innerHTML = `<span class="sd-page">📖 p.${s.page}</span> ${T(s.q)}`;
    $("sdKey").innerHTML = s.edge ? U("1 small cube: every edge is 0.5 m", "ลูกบาศก์เล็ก 1 ลูก: ทุกด้านยาว 0.5 m") : s.u ? U(`1 small cube = 1 ${s.u}³`, `ลูกบาศก์เล็ก 1 ลูก = 1 ${s.u}³`) : U("1 small cube = 1 cubic unit", "ลูกบาศก์เล็ก 1 ลูก = 1 ลูกบาศก์หน่วย");
    $("sdLayers").hidden = !!s.build;
    s.build ? renderBuild() : renderSteps();
    if (!s.build && open >= 0 && !layer) showStep(open);
  }
  function renderSteps(focus) {
    const n = s.steps.length;
    let h = "";
    s.steps.forEach((st, i) => {
      if (i < at) h += `<li class="sd-step ok${open === i ? " on" : ""}"><button type="button" data-step="${i}" aria-label="Show step ${i + 1} in the picture"><span class="sd-n">${i + 1}</span><span>${TW(st.work)}</span></button></li>`;
      else if (i === at) h += `<li class="sd-step now"><div class="sd-ask"><span class="sd-n">${i + 1}</span><div><label for="sdIn">${T(st.q)}</label>
        <form id="sdForm"><input id="sdIn" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="decimal" enterkeyhint="go" aria-describedby="sdMsg"><button class="bigbtn green" type="submit">${U("Check", "ตรวจ")}</button></form>
        <div id="sdMsg" role="status"></div><button class="linkish" type="button" id="sdShow">${U("Show this step", "ดูขั้นนี้")}</button></div></div></li>`;
      else h += `<li class="sd-step later"><span class="sd-n">${i + 1}</span></li>`;
    });
    const end = at >= n ? `<div class="sd-answer"><b>${U("Answer", "คำตอบ")}</b><div>${T(s.answer)}</div></div>${s.rule ? `<p class="sd-rule">${T(s.rule)}</p>` : ""}` : "";
    const nx = SOLIDS[(SOLIDS.indexOf(s) + 1) % SOLIDS.length];
    $("sdSteps").innerHTML = `<ol class="sd-ol">${h}</ol>${end}<div class="sd-end">${at < n ? `<button class="bigbtn grey" type="button" id="sdAns">${U("Show answer", "ดูคำตอบ")}</button>` : `<button class="bigbtn grey" type="button" id="sdAgain">${U("Try again", "ลองอีกครั้ง")}</button><button class="bigbtn" type="button" id="sdNext">${U("Next shape", "รูปถัดไป")} ➡</button>`}</div>`;
    $("sdSteps").querySelectorAll("[data-step]").forEach(b => b.onclick = () => { showStep(+b.dataset.step); $("sdSteps").querySelectorAll(".sd-step.ok").forEach((x, k) => x.classList.toggle("on", k === open)); });
    if (at < n) {
      const st = s.steps[at], inp = $("sdIn");
      if (focus) inp.focus({ preventScroll: false });
      inp.onfocus = () => { if (open !== at || layer) showStep(at); };
      $("sdForm").onsubmit = e => {
        e.preventDefault(); const v = inp.value.trim(), m = $("sdMsg");
        if (!v) { m.className = ""; m.innerHTML = U("Type your answer first.", "พิมพ์คำตอบก่อน"); return; }
        if (AnswerCheck.match(v, st.a)) return next(false);
        tries++; m.className = "no"; m.innerHTML = `${U("Not yet.", "ยังไม่ถูก")} ${T(st.hint)}`; inp.select();
      };
      $("sdShow").onclick = () => next(true);
      $("sdAns").onclick = () => { at = n; finish(false); };
    } else {
      $("sdAgain").onclick = () => pick(s.id); $("sdNext").onclick = () => { history.pushState(null, "", "?s=" + nx.id); pick(nx.id, true); };
    }
  }
  function next(shown) {
    at++; tries = 0;
    if (at >= s.steps.length) return finish(!shown);
    showStep(at); open = at; renderSteps(true);
  }
  function finish(own) {
    showStep(s.steps.length - 1); finished = true;
    if (own) { done.add(s.id); store.set("solids_done", [...done]); renderList(); }
    renderSteps();
    const a = $("sdSteps").querySelector(".sd-answer"); if (a && a.scrollIntoView) a.scrollIntoView({ block: "nearest" });
  }
  // Build with 24 cubes (book p.184)
  function renderBuild() {
    const [l, w, h] = s.size, n = l * w * h, key = [l, w, h].slice().sort((a, b) => b - a).join(" × ");
    let msg;
    if (n === 24) {
      const old = found.includes(key); if (!old) found.push(key);
      const here = `${l} × ${w} × ${h}`;
      msg = `<div class="yes">✓ ${old && here !== key ? U("24 cubes. Turn the cuboid and the volume stays the same.", "24 ลูก เมื่อหมุนทรง ปริมาตรยังเท่าเดิม") : U("24 cubes!", "24 ลูก!")}</div>`;
      if (found.length === 3 && !done.has(s.id)) { done.add(s.id); store.set("solids_done", [...done]); renderList(); }
    } else msg = `<div class="no">${n < 24 ? U(`${24 - n} more to reach 24.`, `อีก ${24 - n} ลูกจะครบ 24`) : U(`${n - 24} too many.`, `เกินมา ${n - 24} ลูก`)}</div>`;
    const row = (i, en, th, max) => `<div class="sd-size"><span>${U(en, th)}</span><button type="button" data-i="${i}" data-d="-1" aria-label="${en} less"${s.size[i] <= 1 ? " disabled" : ""}>−</button><b>${s.size[i]} cm</b><button type="button" data-i="${i}" data-d="1" aria-label="${en} more"${s.size[i] >= max ? " disabled" : ""}>+</button></div>`;
    $("sdSteps").innerHTML = `<div class="sd-sizes">${row(0, "Length", "ความยาว", 12)}${row(1, "Width", "ความกว้าง", 6)}${row(2, "Height", "ความสูง", 6)}</div>
      <p class="sd-work">${l} × ${w} × ${h}<br>${l} × ${w} = ${l * w}, ${l * w} × ${h} = <b>${n} ${U("cubic units", "ลูกบาศก์หน่วย")}</b></p><div id="sdMsg" role="status">${msg}</div>
      <p><b>${U("Find 3 different cuboids with 24 cubes:", "หาทรงสี่เหลี่ยมมุมฉาก 3 แบบที่ใช้ 24 ลูก:")}</b></p>
      <div class="sd-found">${[0, 1, 2].concat(found.length > 3 ? found.slice(3).map((_, i) => i + 3) : []).map(i => `<span class="${found[i] ? "got" : ""}">${found[i] || "?"}</span>`).join("")}</div>
      ${finished ? `<div class="sd-answer"><b>${U("Answer", "คำตอบ")}</b><div>4 × 3 × 2 = 12 × 2 = 24 ${U("cubic units", "ลูกบาศก์หน่วย")}<br>6 × 2 × 2 = 12 × 2 = 24 ${U("cubic units", "ลูกบาศก์หน่วย")}<br>8 × 3 × 1 = 24 ${U("cubic units", "ลูกบาศก์หน่วย")}</div></div>` : ""}
      <div class="sd-end">${finished ? "" : `<button class="bigbtn grey" type="button" id="sdAns">${U("Show answer", "ดูคำตอบ")}</button>`}<button class="bigbtn" type="button" id="sdNext">${U("Next shape", "รูปถัดไป")} ➡</button></div>`;
    $("sdSteps").querySelectorAll("[data-i]").forEach(b => b.onclick = () => { const i = b.dataset.i, d = b.dataset.d; s.size = s.size.slice(); s.size[+i] += +d; prepare(); renderBuild(); const again = $("sdSteps").querySelector(`[data-i="${i}"][data-d="${d}"]`); if (again) again.focus(); });
    if ($("sdAns")) $("sdAns").onclick = () => { finished = true; renderBuild(); };
    $("sdNext").onclick = () => { const nx = SOLIDS[SOLIDS.indexOf(s) + 1]; history.pushState(null, "", "?s=" + nx.id); pick(nx.id, true); };
  }

  function chrome() {
    document.body.classList.toggle("no-th", !thaiOn());
    $("sdTitle").innerHTML = U("3D shapes: fill them with cubes", "รูปทรงสามมิติ: เติมด้วยลูกบาศก์");
    const b = /^(learn|guided)\.(\d+)$/.exec(BACK); if (b) $("sdBack").href = `unit.html?u=12#s=0&a=${b[1]}&c=${b[2]}`;
    $("sdBack").innerHTML = "⬅ " + U("Back to volume lessons", "กลับไปบทเรียนปริมาตร");
    $("sdUnits").innerHTML = "⬅ " + U("Back to all units", "กลับไปทุกหน่วย");
    $("sdTh").textContent = thaiOn() ? "🇹🇭 ไทย: on" : "🇹🇭 ไทย: off"; $("sdTh").setAttribute("aria-pressed", String(thaiOn()));
    $("sdLeft").innerHTML = "↶ " + U("Turn", "หมุน"); $("sdRight").innerHTML = U("Turn", "หมุน") + " ↷";
    $("sdUp").innerHTML = "▲ " + U("Top", "บน"); $("sdDown").innerHTML = "▼ " + U("Low", "ล่าง"); $("sdBook").innerHTML = "📖 " + U("Book view", "มุมในหนังสือ");
    $("sdMore").innerHTML = "+ " + U("Add a layer", "เพิ่มหนึ่งชั้น"); $("sdLess").innerHTML = "− " + U("Take off", "เอาออก");
    $("sdDrag").innerHTML = U("Drag the shape to turn it.", "ลากเพื่อหมุนรูปทรง");
  }
  $("sdTh").onclick = () => { const v = $("sdIn") ? $("sdIn").value : ""; store.set("thai", !thaiOn()); chrome(); renderList(); renderText(); if ($("sdIn")) $("sdIn").value = v; };
  window.addEventListener("popstate", () => pick(new URLSearchParams(location.search).get("s")));
  if (typeof renderStudentBar === "function") renderStudentBar();
  chrome();
  pick(new URLSearchParams(location.search).get("s"));
})();
