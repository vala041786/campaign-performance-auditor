#!/usr/bin/env python3
"""Generate coherent sample audit files for the Campaign Performance Auditor."""

from __future__ import annotations

import csv
from datetime import date
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

ROOT = Path(__file__).resolve().parent.parent

PERFORMANCE_ROWS = [
    # date, campaign_name, channel, impressions, clicks, conversions, spend, cpa
    ("2026-04-01", "Q2_Brand_Awareness", "Social", 150000, 3000, 45, 5000, 111.11),
    ("2026-04-01", "Q2_Performance_Search", "Search", 20000, 1500, 120, 4000, 33.33),
    ("2026-04-15", "Q2_Brand_Awareness", "Social", 145000, 2800, 30, 5000, 166.67),
    ("2026-04-15", "Q2_Performance_Search", "Search", 25000, 1600, 135, 4200, 31.11),
    ("2026-05-01", "Q2_Brand_Awareness", "Social", 130000, 2200, 20, 5000, 250.00),
    ("2026-05-01", "Q2_Performance_Search", "Search", 28000, 1800, 140, 4500, 32.14),
    ("2026-05-15", "Q2_Brand_Awareness", "Social", 128000, 2100, 18, 5000, 277.78),
    ("2026-05-15", "Q2_Performance_Search", "Search", 31000, 1950, 138, 4800, 34.78),
    ("2026-06-01", "Q2_Brand_Awareness", "Social", 135000, 2600, 32, 5000, 156.25),
    ("2026-06-01", "Q2_Performance_Search", "Search", 29500, 1880, 142, 4700, 33.10),
]

INTERNAL_EMAILS = """From: sarah.mktg@company.com
To: james.okonkwo@company.com
Subject: Q2 Campaign Brief — Final Approval
Date: 2026-03-28

James — attached is the final Q2 brief for NovaPulse. Key targets for the team:
- Social CPA at or below $100 with $5K/month cap on Q2_Brand_Awareness
- Search CPA at or below $35 on Q2_Performance_Search
- 300+ qualified conversions by June 30

We launch April 1. Creative Set A (Product Demo video) goes live first; Set B (Minimalist/Abstract) rotates in April 10 as a refresh test. Dev confirmed mobile QA on /trial-q2 before the 10th.

---

From: sarah.mktg@company.com
To: dev.team@company.com
Subject: RE: Social Campaign Performance
Date: 2026-04-16

Team, I'm looking at the mid-April numbers. Social CPA has jumped to $167 against our $100 target.
I suspect the 'Minimalist/Abstract' creative set we launched on April 10th is confusing our audience.
Also, the lead designer mentioned that the CTA button on the landing page is slightly misaligned on mobile devices,
which might be killing our conversion rate. Let's pivot back to the 'Product Demo' video set if we don't see
improvement by Friday.

---

From: dev.team@company.com
To: sarah.mktg@company.com
Subject: RE: Mobile landing page fix — /trial-q2
Date: 2026-04-19

Sarah — we shipped the mobile CTA alignment fix on /trial-q2 late Friday. Page load is now 1.8s on 4G.
Please monitor Social conversions over the next snapshot; the misalignment was affecting iOS Safari most.

---

From: ops.lead@company.com
To: marketing.team@company.com
Subject: Search Campaign — Branded Term Defense
Date: 2026-05-02

Regarding the Search campaign, conversion rates are steady, but our bidding costs are creeping up because
Competitor X has doubled their spend on our branded terms. We are winning the clicks but paying a
premium to defend our own brand name. May 15 snapshot shows Search CPA at $34.78 — still within the $35 brief target
but trending the wrong direction. Recommend a 10% budget reallocation review at mid-quarter.

---

From: sarah.mktg@company.com
To: marketing.team@company.com
Subject: Q2 Mid-Quarter Review — Action Items
Date: 2026-05-16

Mid-quarter summary:
1. Social: CPA hit $278 on May 15 — well above the $100 cap in the brief. Reverted to Product Demo creative May 8; early June recovery to $156.
2. Search: Holding near target despite Competitor X; impression share on branded terms still above 85%.
3. Portfolio: 393 conversions YTD through June 1 — on track for 300+ Q2 goal if Social stabilizes.

Immediate actions: pause Set B creative permanently, weekly Social landing page QA, escalate branded bid strategy with Ops.
"""


def write_performance_csv(path: Path) -> None:
    headers = [
        "date",
        "campaign_name",
        "channel",
        "impressions",
        "clicks",
        "conversions",
        "spend",
        "cpa",
    ]
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(headers)
        writer.writerows(PERFORMANCE_ROWS)


def write_internal_emails(path: Path) -> None:
    path.write_text(INTERNAL_EMAILS, encoding="utf-8")


def write_marketing_brief_pdf(path: Path) -> None:
    doc = SimpleDocTemplate(
        str(path),
        pagesize=letter,
        rightMargin=0.75 * inch,
        leftMargin=0.75 * inch,
        topMargin=0.75 * inch,
        bottomMargin=0.75 * inch,
        title="Q2 2026 Campaign Marketing Brief",
        author="Sarah Chen, NovaPulse",
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "BriefTitle",
        parent=styles["Title"],
        fontSize=18,
        spaceAfter=6,
        textColor=colors.HexColor("#1e293b"),
    )
    subtitle_style = ParagraphStyle(
        "BriefSubtitle",
        parent=styles["Normal"],
        fontSize=10,
        textColor=colors.HexColor("#64748b"),
        spaceAfter=14,
    )
    heading_style = ParagraphStyle(
        "BriefHeading",
        parent=styles["Heading2"],
        fontSize=12,
        spaceBefore=12,
        spaceAfter=6,
        textColor=colors.HexColor("#0f172a"),
    )
    body_style = ParagraphStyle(
        "BriefBody",
        parent=styles["Normal"],
        fontSize=10,
        leading=14,
        spaceAfter=8,
    )

    story = [
        Paragraph("Q2 2026 Campaign Marketing Brief", title_style),
        Paragraph(
            "<b>Brand:</b> NovaPulse SaaS &nbsp;|&nbsp; "
            "<b>Owner:</b> Sarah Chen, Director of Growth Marketing &nbsp;|&nbsp; "
            "<b>Version:</b> 1.0 &nbsp;|&nbsp; <b>Date:</b> March 28, 2026",
            subtitle_style,
        ),
        Paragraph(
            "<b>Campaign Period:</b> April 1 – June 30, 2026",
            subtitle_style,
        ),
        Paragraph("1. Executive Summary", heading_style),
        Paragraph(
            "NovaPulse is launching its Q2 integrated demand generation program to increase qualified "
            "pipeline for our mid-market analytics platform. The campaign combines upper-funnel brand "
            "awareness on Social with lower-funnel conversion capture on Search. Success will be measured "
            "primarily by cost per acquisition (CPA) and return on ad spend (ROAS).",
            body_style,
        ),
        Paragraph("2. Campaign Objectives", heading_style),
    ]

    objectives_data = [
        ["Objective", "Description", "Success Criteria"],
        ["Primary", "Generate qualified conversions", "≥300 conversions by June 30"],
        ["Secondary", "Efficient Search acquisition", "Search CPA ≤ $35"],
        ["Brand", "IT decision-maker awareness", "≥400K Social impressions/month"],
        ["Defensive", "Branded search protection", "≥85% impression share on branded keywords"],
    ]
    obj_table = Table(objectives_data, colWidths=[1.1 * inch, 2.4 * inch, 2.8 * inch])
    obj_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#f1f5f9")),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#cbd5e1")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
                ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    story.extend([obj_table, Spacer(1, 0.15 * inch)])

    story.extend(
        [
            Paragraph("3. Target KPIs", heading_style),
            Paragraph(
                "<b>Social (Q2_Brand_Awareness):</b> Monthly spend cap $5,000; target CPA ≤ $100; "
                "target CTR ≥ 1.8%; rotate two creative sets per month.",
                body_style,
            ),
            Paragraph(
                "<b>Search (Q2_Performance_Search):</b> Monthly spend $4,000–$4,800; target CPA ≤ $35; "
                "target conversion rate ≥ 6%; defend branded keywords without exceeding 120% of baseline CPC.",
                body_style,
            ),
            Paragraph(
                "<b>Portfolio:</b> Blended ROAS target 3.5x; maximum acceptable blended CPA $75.",
                body_style,
            ),
            Paragraph("4. Audience &amp; Positioning", heading_style),
            Paragraph(
                "<b>Primary audience:</b> VP/Director of Operations and IT leaders at companies with "
                "200–2,000 employees in North America.",
                body_style,
            ),
            Paragraph(
                "<b>Positioning:</b> NovaPulse turns fragmented operational data into actionable insights "
                "in minutes—not weeks. Built for mid-market teams who have outgrown spreadsheets but cannot "
                "afford enterprise complexity.",
                body_style,
            ),
            Paragraph("5. Channel Strategy &amp; Budget Allocation", heading_style),
        ]
    )

    channel_data = [
        ["Channel", "Campaign", "Monthly Budget", "Funnel Role"],
        ["Social (LinkedIn + Meta)", "Q2_Brand_Awareness", "$5,000", "Awareness, retargeting pool"],
        ["Search (Google Ads)", "Q2_Performance_Search", "$4,000–$4,800", "High-intent capture, brand defense"],
    ]
    channel_table = Table(channel_data, colWidths=[1.5 * inch, 1.6 * inch, 1.2 * inch, 2.2 * inch])
    channel_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#f1f5f9")),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#cbd5e1")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
                ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    story.extend([channel_table, Spacer(1, 0.15 * inch)])

    story.extend(
        [
            Paragraph(
                "<b>Creative approach (Social):</b> Set A — Product Demo video (60-second walkthrough, "
                "CTA: Start Free Trial). Set B — Minimalist/Abstract static/carousel refresh launching "
                "<b>April 10</b>. Revert to Set A if CPA exceeds $120 for two consecutive weeks.",
                body_style,
            ),
            Paragraph(
                "<b>Landing page:</b> Dedicated Q2 trial page (/trial-q2), mobile-first design. "
                "Dev team committed to mobile QA and sub-2s load time before April 10 launch.",
                body_style,
            ),
            Paragraph("6. Key Assumptions &amp; Dependencies", heading_style),
            Paragraph(
                "• April 1: Campaign launch (both channels).<br/>"
                "• April 10: Social creative refresh (Set B).<br/>"
                "• May 1: Mid-quarter performance review.<br/>"
                "• Competitor X expected to increase branded search spend in Q2; budget includes defensive bidding.<br/>"
                "• Weekly Monday reviews; escalate if any channel CPA exceeds target by &gt;25% for 5 consecutive days.",
                body_style,
            ),
            Paragraph("7. Approval", heading_style),
            Paragraph(
                "Sarah Chen, Director of Growth Marketing — March 28, 2026<br/>"
                "James Okonkwo, VP Marketing — March 29, 2026",
                body_style,
            ),
        ]
    )

    doc.build(story)


def main() -> None:
    write_performance_csv(ROOT / "q2_performance_data.csv")
    write_internal_emails(ROOT / "internal_emails.txt")
    write_marketing_brief_pdf(ROOT / "marketing_brief.pdf")
    print(f"Generated sample files in {ROOT}")
    print(f"  - marketing_brief.pdf")
    print(f"  - q2_performance_data.csv ({len(PERFORMANCE_ROWS)} data rows)")
    print(f"  - internal_emails.txt")


if __name__ == "__main__":
    main()
