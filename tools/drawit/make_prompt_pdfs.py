#!/usr/bin/env python3
"""Make one PDF per subject with the numbered Gemini / ChatGPT picture prompts (5 per page)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import prompts, tasks_maths, tasks_english, tasks_health
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import (BaseDocTemplate, Frame, PageTemplate, Paragraph, Spacer, Table, TableStyle,
                                KeepTogether, PageBreak)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

pdfmetrics.registerFont(TTFont("DV", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"))
pdfmetrics.registerFont(TTFont("DVB", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"))
from reportlab.lib.fonts import addMapping
addMapping("DV", 0, 0, "DV"); addMapping("DV", 1, 0, "DVB")

OUT = "/mnt/project-files/Claude Projects/School"
SUBJ = {
    "maths": ("P.6 Maths", "Maths", tasks_maths, "#2563eb", "p6-maths"),
    "english": ("P.6 English for Communication", "English", tasks_english, "#7c3aed", "p6-english"),
    "health": ("P.6 PE and Health", "PE and Health", tasks_health, "#059669", "p6-english/health"),
    "arts": ("P.6 Arts", "Art", None, "#db2777", "p6-arts"),
}
ARTS_UNITS = {"ball": ("03", "Two Dimensions (2D) to Three Dimensions (3D)"), "circle": ("03", "Two Dimensions (2D) to Three Dimensions (3D)"),
              "house": ("05", "Meaning in Pictures"), "story": ("05", "Meaning in Pictures"),
              "lotus": ("06", "Visual Arts Reflect Lives"), "lantern": ("06", "Visual Arts Reflect Lives")}
ARTS_TITLES = {"ball": "A shaded ball", "circle": "The circle becomes an orange", "house": "My dream house (plan)",
               "story": "The little worm (story pictures)", "lotus": "Lotus pattern", "lantern": "Yi Peng lantern"}
# Samples already on the sites that are good: their prompts are left out of the PDF.
DONE = {"health": {"respiratory", "heart"}}
REDO = {"maths": {"circle-parts": "Already on the site, but the circle outline has a small gap. Optional redo."}}

ink, muted, line = colors.HexColor("#1f2937"), colors.HexColor("#6b7280"), colors.HexColor("#e5e7eb")
H1 = ParagraphStyle("h1", fontName="DVB", fontSize=22, leading=27, textColor=ink, spaceAfter=4)
SUB = ParagraphStyle("sub", fontName="DV", fontSize=11.5, leading=15, textColor=muted, spaceAfter=14)
H2 = ParagraphStyle("h2", fontName="DVB", fontSize=13, leading=17, textColor=ink, spaceBefore=6, spaceAfter=6)
BODY = ParagraphStyle("b", fontName="DV", fontSize=10, leading=14, textColor=ink)
SMALL = ParagraphStyle("s", fontName="DV", fontSize=8.3, leading=11, textColor=ink)
CELL = ParagraphStyle("c", fontName="DV", fontSize=8.6, leading=11, textColor=ink)
CELLB = ParagraphStyle("cb", parent=CELL, fontName="DVB")


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def build(site):
    title, folder, mod, col, repo = SUBJ[site]
    accent = colors.HexColor(col)
    items = []
    for x in prompts.numbered(site):
        if x["id"] in DONE.get(site, set()):
            continue
        if mod:
            t = next(t for t in mod.T if t["id"] == x["id"])
            u = t["u"]; utitle = mod.UNIT_TITLES[u][0]; ttitle = t["title"][0]
        else:
            u, utitle = ARTS_UNITS[x["id"]]; ttitle = ARTS_TITLES[x["id"]]
        items.append(dict(x, unit=f"Unit {int(u)}: {utitle}", title=ttitle, note=REDO.get(site, {}).get(x["id"], "")))

    os.makedirs(os.path.join(OUT, folder), exist_ok=True)
    path = os.path.join(OUT, folder, f"Draw it picture prompts ({folder}).pdf")

    def deco(c, doc):
        c.saveState()
        c.setFillColor(accent); c.rect(0, A4[1] - 9 * mm, A4[0], 9 * mm, stroke=0, fill=1)
        c.setFillColor(colors.white); c.setFont("DVB", 9)
        c.drawString(18 * mm, A4[1] - 6 * mm, f"{title}  ·  Draw it picture prompts")
        c.setFillColor(muted); c.setFont("DV", 8.5)
        c.drawRightString(A4[0] - 18 * mm, 10 * mm, f"Page {doc.page}")
        c.drawString(18 * mm, 10 * mm, "T. Roy  ·  December 2026")
        c.restoreState()

    doc = BaseDocTemplate(path, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=16 * mm, bottomMargin=16 * mm,
                          title=f"{title}: Draw it picture prompts", author="T. Roy")
    doc.addPageTemplates([PageTemplate(id="p", frames=[Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="f")], onPage=deco)])
    W = doc.width
    s = []
    # ---- page 1: how to use + list ----
    s += [Paragraph(f"{title}: Draw it picture prompts", H1),
          Paragraph(f"{len(items)} numbered prompts for the sample pictures. Use Gemini (Nano Banana) or ChatGPT.", SUB)]
    steps = [
        "Copy one prompt (the grey box) into Gemini (choose Nano Banana or Create image) or ChatGPT (ask it to create an image).",
        "Check the picture: every word spelled right, every line and arrow pointing at the right part, nothing cartoonish. If something is wrong, tell it exactly what to fix, for example: Fix the spelling of trachea.",
        "Download the picture and name it with its number, for example M05.jpg.",
        "Send the pictures to Claude in the chat with their numbers. Each one goes onto its drawing task, and the task goes live.",
    ]
    rows = [[Paragraph(f"<b>{i}</b>", CELLB), Paragraph(esc(t), BODY)] for i, t in enumerate(steps, 1)]
    hb = Table(rows, colWidths=[9 * mm, W - 9 * mm - 8 * mm])
    hb.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f8fafc")), ("BOX", (0, 0), (-1, -1), 0.8, accent),
                            ("VALIGN", (0, 0), (-1, -1), "TOP"), ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                            ("LEFTPADDING", (0, 0), (-1, -1), 8), ("TEXTCOLOR", (0, 0), (0, -1), accent)]))
    s += [Paragraph("How to use", H2), hb, Spacer(1, 10), Paragraph("The prompts", H2)]
    trows = [[Paragraph("No.", CELLB), Paragraph("Unit", CELLB), Paragraph("Drawing task", CELLB), Paragraph("Page", CELLB)]]
    for k, x in enumerate(items):
        trows.append([Paragraph(f"<b>{x['num']}</b>", CELL), Paragraph(esc(x["unit"]), CELL),
                      Paragraph(esc(x["title"]) + (" (optional redo)" if x["note"] else ""), CELL), Paragraph(str(2 + k // 5), CELL)])
    tt = Table(trows, colWidths=[14 * mm, 62 * mm, W - 14 * mm - 62 * mm - 14 * mm, 14 * mm], repeatRows=1)
    tt.setStyle(TableStyle([("LINEBELOW", (0, 0), (-1, 0), 0.8, accent), ("LINEBELOW", (0, 1), (-1, -1), 0.3, line),
                            ("VALIGN", (0, 0), (-1, -1), "TOP"), ("TOPPADDING", (0, 0), (-1, -1), 1.5), ("BOTTOMPADDING", (0, 0), (-1, -1), 1.5)]))
    s += [tt, PageBreak()]
    # ---- prompt pages: 5 per page ----
    for k, x in enumerate(items):
        if k and k % 5 == 0:
            s.append(PageBreak())
        head = Table([[Paragraph(f"<b>{x['num']}</b>", ParagraphStyle("n", parent=CELLB, fontSize=11, textColor=colors.white, alignment=1)),
                       Paragraph(f"<b>{esc(x['title'])}</b>  <font color='#6b7280'>{esc(x['unit'])}</font>", CELL),
                       Paragraph(f"Save as <b>{x['num']}.jpg</b>", ParagraphStyle("r", parent=CELL, alignment=2))]],
                     colWidths=[14 * mm, W - 14 * mm - 34 * mm, 34 * mm])
        head.setStyle(TableStyle([("BACKGROUND", (0, 0), (0, 0), accent), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                                  ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3)]))
        body = esc(x["prompt"])
        if x["note"]:
            body = f"<font color='#b45309'><b>{esc(x['note'])}</b></font><br/>" + body
        box = Table([[Paragraph(body, SMALL)]], colWidths=[W])
        box.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f3f4f6")), ("BOX", (0, 0), (-1, -1), 0.4, line),
                                 ("LEFTPADDING", (0, 0), (-1, -1), 7), ("RIGHTPADDING", (0, 0), (-1, -1), 7),
                                 ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 6)]))
        s.append(KeepTogether([head, Spacer(1, 2), box, Spacer(1, 9)]))
    doc.build(s)
    return path, len(items)


if __name__ == "__main__":
    for site in sys.argv[1:] or ["maths", "english", "health", "arts"]:
        p, n = build(site)
        print(site, n, p)
