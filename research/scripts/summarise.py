"""Turn the raw audit files into research/audit/summary.json (one record per site)."""
import json, re, html, os

def text_of(s):
    s = re.sub(r"<(script|style|noscript|svg)[^>]*>.*?</\1>", " ", s, flags=re.S | re.I)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()

def first(p, s):
    m = re.search(p, s, re.S | re.I)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", m.group(1)))).strip() if m else ""

sites = json.load(open("research/sites.json"))
out = []
for site in sites:
    d = site["domain"]; rec = dict(site)
    rp, hp = f"research/audit/raw/{d}.report.json", f"research/audit/raw/{d}.html"
    if os.path.exists(rp) and os.path.getsize(rp):
        r = json.load(open(rp)); a = r["audits"]
        rec["lighthouse"] = {k: (round(c["score"] * 100) if c["score"] is not None else None) for k, c in r["categories"].items() if k != "agentic-browsing"}
        rec["lcp_s"] = round(a["largest-contentful-paint"].get("numericValue", 0) / 1000, 1)
        rec["cls"] = round(a["cumulative-layout-shift"].get("numericValue", 0), 2)
        rec["page_mb"] = round(a["total-byte-weight"].get("numericValue", 0) / 1048576, 1)
        rec["final_url"] = r.get("finalDisplayedUrl")
        rec["lh_error"] = (r.get("runtimeError") or {}).get("code")
        rec["seo_fails"] = [x["id"] for x in r["categories"]["seo"]["auditRefs"] if a[x["id"]].get("score") == 0]
    if os.path.exists(hp) and os.path.getsize(hp) > 2000:
        s = open(hp, encoding="utf-8", errors="ignore").read(); t = text_of(s); low = t.lower()
        rec["title"] = first(r"<title[^>]*>(.*?)</title>", s)
        rec["meta_description"] = first(r'<meta[^>]+name=["\']description["\'][^>]+content=["\']([^"\']*)', s)
        rec["h1"] = [re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", x))).strip() for x in re.findall(r"<h1[^>]*>(.*?)</h1>", s, re.S | re.I)][:3]
        rec["h2_count"] = len(re.findall(r"<h2[\s>]", s, re.I))
        rec["words"] = len(t.split())
        rec["schema_types"] = sorted(set(re.findall(r'"@type"\s*:\s*"([A-Za-z]+)"', s)))[:12]
        links = set(re.findall(r'href=["\']([^"\'#]+)', s))
        rec["internal_links"] = len([l for l in links if l.startswith("/") or d in l])
        rec["location_links"] = len([l for l in links if re.search(r"(bathroom|renovation)s?[-/].*(sydney|shire|suburbs|north|west|inner|hills|newtown|bondi|parramatta|ryde|mosman|manly)|/(locations?|areas?|suburbs?)/", l, re.I)])
        rec["tel_link"] = bool(re.search(r'href=["\']tel:', s))
        rec["form"] = bool(re.search(r"<form[\s>]", s, re.I))
        rec["images"] = len(re.findall(r"<img[\s>]", s, re.I))
        rec["video"] = bool(re.search(r"<video[\s>]|youtube\.com/embed|vimeo\.com", s, re.I))
        rec["mentions"] = {k: bool(re.search(p, low)) for k, p in {
            "price_dollar": r"\$\s?\d{1,3}[,\d]{2,}", "licence": r"licen[cs]e\s*(no|number|#|:)|lic\.?\s*(no)?\.?\s*\d{4,}", "abn": r"\babn\b",
            "warranty": r"warranty|guarantee", "google_reviews": r"google review|reviews on google|\d+\+?\s*(5[- ]star|five[- ]star|google)",
            "before_after": r"before\s*(and|&|/)\s*after", "years_experience": r"\d+\+?\s*years", "fixed_price": r"fixed[- ]price",
            "3d_design": r"3d (design|render)", "showroom": r"showroom", "terrace": r"terrace", "heritage": r"heritage",
            "strata_apartment": r"strata|apartment", "waterproof": r"waterproof", "finance": r"finance|payment plan|afterpay|interest[- ]free"}.items()}
    out.append(rec)
json.dump(out, open("research/audit/summary.json", "w"), ensure_ascii=False, indent=1)
print(len(out), "sites;", sum(1 for r in out if "lighthouse" in r), "with lighthouse;", sum(1 for r in out if "title" in r), "with html")
