"""Reason helpers for tools/wrongwhy/XX.py. Each returns (English, Thai). Numbers are written the same in both."""


def nohalf(x, ans):
    return (f"{x} is base × height. You forgot the ½. Halve it: {ans}.",
            f"{x} คือ ฐาน × สูง ลืมคูณ ½ ต้องหารครึ่ง: {ans}")


def isarea(x):
    return (f"{x} is the area. The perimeter is the sides added together.",
            f"{x} คือพื้นที่ ความยาวรอบรูปคือผลบวกของด้านทั้งหมด")


def isper(x):
    return (f"{x} is the perimeter (the sides added). Area = ½ × base × height.",
            f"{x} คือความยาวรอบรูป (ผลบวกของด้าน) พื้นที่ = ½ × ฐาน × สูง")


def check(x, work):
    """work = the right working, for example '6 + 6 + 6 = 18 cm'."""
    return (f"Check your working: {work}, not {x}.", f"ตรวจการคิดอีกครั้ง: {work} ไม่ใช่ {x}")


def sumsides(x, work):
    return (f"{x} adds the wrong numbers. Use the numbers given: {work}.", f"{x} ใช้ตัวเลขผิด ต้องใช้ตัวเลขที่โจทย์ให้: {work}")


def unit_wrong(x, right):
    return (f"{x} has the wrong unit. Area is in square units: {right}.", f"{x} ใช้หน่วยผิด พื้นที่ใช้หน่วยตารางหน่วย: {right}")


def say(en, th):
    return (en, th)
