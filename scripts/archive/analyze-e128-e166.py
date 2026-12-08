# -*- coding: utf-8 -*-
"""Analyze extracted E1.28-2022 and E1.66-2026 text: scopes, sections, key requirements."""
import io, re, sys

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
BASE = "C:/Users/pbcar/Documents/Default Project/research_notes/ETCP Arena Rigging standards/"
t66 = open(BASE + "E1.66-2026-extracted.txt", encoding="utf-8").read()
t28 = open(BASE + "E1.28-2022-extracted.txt", encoding="utf-8").read()

HEAD = re.compile(r"^\s*(\d{1,2}(?:\.\d+)*\.?)\s+([A-Z][A-Za-z ,/\-']{3,70})$", re.M)

for name, t in [("E1.66-2026", t66), ("E1.28-2022", t28)]:
    print("####", name, f"({len(t)} chars)")
    # supersedes / foreword notes
    for kw in ("superse", "E1.66-2020", "E1.28-2011", "reaffirmed", "revised"):
        m = re.search(kw, t, re.I)
        if m:
            s = max(0, m.start() - 150)
            print(f"  [{kw}]", re.sub(r"\s+", " ", t[s:m.end() + 200])[:340])
    # scope section
    m = re.search(r"1\.1\s+Scope(.{0,1200})", t, re.S)
    if m:
        print("  SCOPE:", re.sub(r"\s+", " ", m.group(1))[:1100])
    # section headings
    seen = []
    for num, title in HEAD.findall(t):
        key = f"{num} {title.strip()}"
        if key not in seen and not re.match(r"^\d+(\.\d+)?\s+(PAGE|\d+$)", title.strip()):
            if num.count(".") <= 1:
                seen.append(key)
    print("  HEADINGS:")
    for h in seen[:40]:
        print("   ", h)
    print()
