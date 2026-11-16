"""Build contact sheets (6 home-page screenshots per image) in research/audit/sheets/ for side-by-side style review."""
import json, os, subprocess
C = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
os.makedirs("research/audit/sheets", exist_ok=True)
sites = json.load(open("research/sites.json"))
for group in ("sydney", "newtown", "terrace"):
    g = [s for s in sites if s["group"] == group and os.path.exists(f"research/audit/screens/{s['domain']}.jpg")]
    for i in range(0, len(g), 6):
        cells = "".join(f'<figure><img src="../screens/{s["domain"]}.jpg"><figcaption>{s["position"]} · {s["domain"]}</figcaption></figure>' for s in g[i:i + 6])
        html = f'<meta charset="utf-8"><style>body{{margin:0;background:#222;font:15px -apple-system;color:#fff}}.g{{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:8px}}figure{{margin:0}}img{{width:100%;display:block}}figcaption{{padding:4px 2px}}</style><div class="g">{cells}</div>'
        name = f"{group}-{i // 6 + 1}"
        open(f"research/audit/sheets/{name}.html", "w").write(html)
        subprocess.run([C, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--window-size=1500,720", f"--screenshot=research/audit/sheets/{name}.png",
                        "file://" + os.path.abspath(f"research/audit/sheets/{name}.html")], capture_output=True)
        subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "75", f"research/audit/sheets/{name}.png", "--out", f"research/audit/sheets/{name}.jpg"], capture_output=True)
        os.remove(f"research/audit/sheets/{name}.png"); os.remove(f"research/audit/sheets/{name}.html")
        print(name, len(g[i:i + 6]))
