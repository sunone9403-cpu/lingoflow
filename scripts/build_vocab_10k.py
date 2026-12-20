import csv
import json
import os
import re
from pathlib import Path

SCRATCH = Path(r"C:\Users\Administrator\.gemini\antigravity\brain\a97f69de-817e-4d8d-bc52-ec1cd3d89d00\scratch\ecdict")
OUT_PATH = Path(r"d:\反重力\lingoflow\public\vocab-10k.tsv")
CMU_PATH = Path(r"d:\反重力\lingoflow\public\cmu-dict.txt")

# High-frequency Chinese root/affix glossary to enrich English meanings from wordroot.txt
ROOT_ZH = {
    "spect": "看", "spic": "看", "vid": "看见", "vis": "看见", "scop": "观察",
    "port": "搬运/港口", "fer": "带来/承载", "duc": "引导", "duct": "引导",
    "dict": "说", "log": "言/学科", "loc": "地方", "loqu": "说话",
    "scrib": "写", "script": "写", "graph": "写/画", "gram": "写/文字",
    "fac": "做/制造", "fact": "做", "fect": "做", "fic": "做",
    "pos": "放置", "pon": "放置", "sta": "站立", "sist": "站立", "stat": "站/状态",
    "mit": "送/发出", "miss": "送/发出", "ced": "走/让步", "ceed": "走", "cess": "走",
    "ven": "来", "vent": "来", "grad": "步/级", "gress": "走/步",
    "tract": "拉/拖", "tend": "伸展/趋向", "tens": "伸展", "tent": "伸展",
    "tain": "握住/保持", "ten": "握住", "tin": "握住", "cap": "抓/头", "cept": "抓/拿", "ceiv": "拿",
    "struct": "建造", "form": "形状", "rupt": "破裂", "frag": "碎裂", "fract": "折断",
    "press": "压", "pel": "推动", "puls": "推动", "mov": "移动", "mot": "移动", "mob": "移动",
    "vert": "转", "vers": "转", "volv": "滚/转", "volut": "转",
    "sens": "感觉", "sent": "感觉", "path": "情感/痛苦", "pass": "感受/通过",
    "cred": "相信", "fid": "信任", "gnos": "知道", "cogn": "认知", "sci": "知道",
    "lum": "光", "luc": "光/清澈", "phot": "光", "clar": "清晰",
    "aud": "听", "phon": "声音", "son": "声音", "voc": "声音/叫喊", "vok": "叫喊",
    "bio": "生命", "viv": "活", "vit": "生命", "mort": "死", "nat": "出生/自然", "gen": "产生/种",
    "chron": "时间", "temp": "时间", "ann": "年", "nov": "新",
    "geo": "大地", "terr": "土地", "aqu": "水", "hydr": "水", "mar": "海", "aer": "空气",
    "man": "手", "manu": "手", "ped": "脚", "pod": "脚", "corp": "身体", "cord": "心", "card": "心",
    "psych": "心灵", "ment": "心智", "anim": "生命/气息", "spir": "呼吸/精神",
    "leg": "法律/读", "lect": "选/读", "jud": "判断", "jur": "法律/发誓", "just": "公正",
    "reg": "统治/直", "rect": "直/正", "arch": "统治/古老", "crac": "统治", "crat": "统治",
    "dem": "人民", "pop": "人民", "civ": "公民/城市", "pol": "城市/政治", "urb": "城市",
    "soci": "同伴/社会", "commun": "共同", "hom": "人类", "human": "人", "anthrop": "人类",
    "equ": "平等", "par": "对等", "simil": "相似", "uni": "单一", "mono": "单一", "multi": "多", "poly": "多",
    "magn": "大", "maj": "大", "max": "最大", "min": "小", "micro": "微", "macro": "宏",
    "bon": "好", "bene": "善/好", "mal": "坏/恶", "eu": "好/美", "phil": "爱", "am": "爱",
    "fin": "边界/结束", "term": "边界/期限", "clos": "关", "clud": "关", "clus": "关",
    "pend": "悬挂/衡量", "pens": "悬挂/花费", "val": "价值/强壮", "fort": "强壮", "pot": "力量",
    "flu": "流动", "flect": "弯曲", "flex": "弯曲", "cur": "跑/流", "curs": "跑", "cours": "跑",
    "plac": "平息/地方", "pac": "和平", "grat": "感激/愉悦", "merg": "沉没", "mers": "沉没",
    "sper": "希望", "opt": "选择/最好", "prim": "第一", "nov": "新", "alter": "改变/另一",
    "mut": "改变", "migr": "迁移", "sequ": "跟随", "secut": "跟随", "serv": "服务/保存",
    "sign": "记号", "not": "记号/知", "nom": "名字", "nym": "名字", "liter": "文字",
    "cult": "耕作/培养", "art": "技艺", "tech": "技术", "mech": "机械", "med": "中间/医",
    "centr": "中心", "circ": "圆环", "cycl": "圆/周期", "grad": "步", "grav": "重", "lev": "轻/举",
    "rad": "根/射线", "ord": "秩序", "norm": "规范", "mod": "方式/尺度", "metr": "测量", "meter": "测量",
    "neg": "否定", "vac": "空", "van": "空", "plen": "满", "plet": "填满", "sat": "满足",
    "strict": "拉紧", "string": "拉紧", "strain": "拉紧", "tact": "接触", "tang": "接触", "tig": "接触",
    "integr": "完整", "sol": "单独/太阳", "liber": "自由", "priv": "私人/剥夺", "prop": "合适/拥有",
}

PREFIX_ZH = {
    "un-": "否定/反向", "re-": "再/回", "in-": "向内/否定", "im-": "向内/否定",
    "dis-": "分开/否定", "pre-": "提前/在前", "pro-": "向前/支持", "ex-": "向外/前任",
    "sub-": "在下/次级", "inter-": "在…之间", "trans-": "跨过/转换", "con-": "共同/完全",
    "com-": "共同/完全", "de-": "向下/去除", "anti-": "反对/抗", "auto-": "自动/自我",
    "co-": "共同", "mis-": "错误地", "over-": "过度/在上方", "under-": "在下方/不足",
    "super-": "超级/之上", "out-": "超出/向外", "non-": "非/无", "post-": "在…之后",
    "fore-": "预先/在前", "counter-": "反向/对抗", "multi-": "多", "semi-": "半",
    "micro-": "微", "tele-": "远距离", "bio-": "生命", "ad-": "朝向/加强",
    "ab-": "离开", "ob-": "面对/反对", "per-": "贯穿/彻底", "sym-": "共同", "syn-": "共同",
}

SUFFIX_ZH = {
    "-tion": "行为/状态(名词)", "-sion": "行为/状态(名词)", "-ment": "行为/结果(名词)",
    "-ness": "抽象性质(名词)", "-ity": "抽象性质(名词)", "-ance": "状态/行为(名词)",
    "-ence": "状态/行为(名词)", "-ship": "关系/身份(名词)", "-hood": "时期/状态(名词)",
    "-able": "能够…的(形容词)", "-ible": "能够…的(形容词)", "-ous": "充满…的(形容词)",
    "-ful": "充满…的(形容词)", "-less": "没有…的(形容词)", "-ive": "有…倾向的(形容词)",
    "-al": "…的(形容词)", "-ic": "…的(形容词)", "-ary": "与…有关的", "-ory": "场所/…的",
    "-ize": "使…化(动词)", "-ify": "使成为(动词)", "-ate": "使/做(动词)", "-ly": "…地(副词)",
    "-er": "做…的人/物", "-or": "做…的人/物", "-ist": "…家/主义者", "-ism": "…主义/体系",
    "-logy": "…学/研究",
}

ORIGIN_ZH = {
    "Latin": "拉丁语", "Greek": "希腊语", "Old English": "古英语",
    "French": "法语", "Germanic": "日耳曼语", "Proto-Indo-European": "印欧语源",
}

def load_cmu_words():
    s = set()
    if CMU_PATH.exists():
        with CMU_PATH.open("r", encoding="utf-8") as f:
            for line in f:
                tab = line.find("\t")
                if tab > 0:
                    s.add(line[:tab])
    return s

def load_wordroot_map():
    wr_path = SCRATCH / "wordroot.txt"
    data = json.loads(wr_path.read_text(encoding="utf-8"))
    word_to_hints = {}
    for key, info in data.items():
        if not isinstance(info, dict):
            continue
        examples = info.get("example") or []
        cls = info.get("class", "")
        meaning = (info.get("meaning") or "").strip()
        origin = ORIGIN_ZH.get(info.get("origin", ""), info.get("origin", ""))
        clean_key = re.sub(r"\d+$", "", key)
        bare = clean_key.strip("-").lower()

        if clean_key.endswith("-") and clean_key in PREFIX_ZH:
            label = f"前缀 {clean_key}({PREFIX_ZH[clean_key]})"
            prio = 2
        elif clean_key.startswith("-") and clean_key in SUFFIX_ZH:
            label = f"后缀 {clean_key}({SUFFIX_ZH[clean_key]})"
            prio = 3
        elif "root" in cls or (not clean_key.startswith("-") and not clean_key.endswith("-")):
            tokens = [t.strip("- ") for t in bare.split(",") if t.strip("- ")]
            zh_m = next((ROOT_ZH[t] for t in tokens if t in ROOT_ZH), None)
            clean_m = meaning.split(";")[0].split(",")[0].strip()
            m_str = f"{zh_m}（{clean_m}）" if zh_m and clean_m else (zh_m or clean_m)
            short_root = "/".join(tokens[:2]) if tokens else bare
            orig_prefix = f"{origin}" if origin else ""
            label = f"{orig_prefix}词根 {short_root} = {m_str}" if m_str else f"{orig_prefix}词根 {short_root}"
            prio = 1
        else:
            if not meaning:
                continue
            clean_m = meaning.split(";")[0].split(",")[0].strip()
            short_k = clean_key.split(",")[0].strip()
            label = f"构词 {short_k}（{clean_m}）"
            prio = 2

        for ex in examples:
            w = ex.strip().lower()
            if re.fullmatch(r"[a-z]{2,18}", w):
                word_to_hints.setdefault(w, []).append((prio, label))
    # Deduplicate and keep up to 2 highest-value etymology hints per word
    final = {}
    for w, items in word_to_hints.items():
        items.sort(key=lambda x: x[0])
        seen = []
        for _, lbl in items:
            if lbl not in seen:
                seen.append(lbl)
            if len(seen) >= 2:
                break
        final[w] = " + ".join(seen)
    return final

def fallback_affix_hint(word: str) -> str:
    parts = []
    if len(word) >= 6:
        for p, zh in sorted(PREFIX_ZH.items(), key=lambda x: -len(x[0])):
            raw_p = p[:-1]
            if word.startswith(raw_p) and len(word) - len(raw_p) >= 3:
                parts.append(f"前缀 {p}({zh})")
                break
    for r, zh in sorted(ROOT_ZH.items(), key=lambda x: -len(x[0])):
        if len(r) >= 4 and r in word and word != r:
            parts.append(f"词根 {r}({zh})")
            break
    if len(word) >= 6:
        for s, zh in sorted(SUFFIX_ZH.items(), key=lambda x: -len(x[0])):
            raw_s = s[1:]
            if word.endswith(raw_s) and len(word) - len(raw_s) >= 3:
                parts.append(f"后缀 {s}({zh})")
                break
    return " + ".join(parts[:2])

def clean_translation(raw: str) -> str:
    if not raw:
        return ""
    lines = [ln.strip() for ln in raw.replace("\\n", "\n").split("\n") if ln.strip()]
    kept = []
    for ln in lines:
        if ln.startswith("[网络]") or ln.startswith("[") or "人名)" in ln or "(英)" in ln or "姓氏" in ln:
            continue
        # Remove parenthetical noise if overly long
        kept.append(ln)
        if len(kept) >= 2:
            break
    if not kept and lines:
        kept = [lines[0]]
    text = "；".join(kept)
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) > 54:
        text = text[:53].rstrip("；，,; ") + "…"
    return text.replace("\t", " ")

KEEP_SPECIAL_INFLECTIONS = {
    "better", "best", "worse", "worst", "less", "least", "more", "most",
    "left", "right", "light", "building", "feeling", "morning", "evening",
    "meaning", "writing", "reading", "understanding", "living", "working",
    "thinking", "learning", "teaching", "painting", "meeting", "wedding",
    "beginning", "ending", "opening", "closing", "setting", "training",
    "interesting", "exciting", "amazing", "surprising", "boring", "tired",
    "worried", "pleased", "broken", "spoken", "written", "hidden", "frozen",
    "chosen", "fallen", "forgotten", "known", "unknown", "born", "children",
    "people", "women", "men", "feet", "teeth", "mice", "leaves", "lives",
    "him", "her", "them", "us", "my", "your", "his", "our", "their",
    "was", "were", "been", "being", "am", "is", "are", "had", "has", "did", "does",
    "could", "would", "should", "might", "must",
}

def main():
    cmu_words = load_cmu_words()
    root_map = load_wordroot_map()
    print(f"Loaded CMU words: {len(cmu_words)}, wordroot direct entries: {len(root_map)}")

    candidates = []
    ecdict_path = SCRATCH / "ecdict.csv"
    with ecdict_path.open("r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            w = (row.get("word") or "").strip()
            # Pure lowercase alpha words only (drops proper nouns, acronyms, phrases)
            if not re.fullmatch(r"[a-z]{2,18}", w):
                continue
            zh = clean_translation(row.get("translation") or "")
            if not zh:
                continue
            phonetic = (row.get("phonetic") or "").strip().replace("\t", " ")
            if not phonetic and w not in cmu_words:
                continue

            collins = int(row.get("collins") or 0) if (row.get("collins") or "").isdigit() else 0
            oxford = 1 if (row.get("oxford") or "").strip() == "1" else 0
            tags = set((row.get("tag") or "").split())
            bnc = int(row.get("bnc") or 0) if (row.get("bnc") or "").isdigit() else 0
            frq = int(row.get("frq") or 0) if (row.get("frq") or "").isdigit() else 0
            exchange = row.get("exchange") or ""

            # Skip pure inflections (0:lemma) unless high-value standalone word
            is_inflection = "0:" in exchange
            if is_inflection and w not in KEEP_SPECIAL_INFLECTIONS:
                # Allow if explicitly tagged oxford or collins >= 4 and not trivial -s/-ed/-ing plural/tense
                if not (oxford == 1 and not w.endswith(("s", "ed"))):
                    continue

            # Compute composite frequency rank (lower = learn earlier!)
            ranks = [r for r in (bnc, frq) if r > 0]
            freq_rank = min(ranks) if ranks else 35000

            # Must have genuine learning value (in exam tags, oxford, collins, or top 16k frequency)
            exam_tags = tags & {"zk", "gk", "cet4", "cet6", "ky", "ielts", "toefl", "gre"}
            if not exam_tags and not oxford and collins == 0 and freq_rank > 16000:
                continue

            # Tier score: lower comes earlier in the 100-day progression
            tier = 4
            if oxford or collins >= 4 or "zk" in tags or (0 < freq_rank <= 1500):
                tier = 1
            elif collins == 3 or "gk" in tags or "cet4" in tags or (0 < freq_rank <= 4000):
                tier = 2
            elif collins == 2 or "cet6" in tags or "ielts" in tags or "toefl" in tags or (0 < freq_rank <= 8500):
                tier = 3
            else:
                tier = 4

            # Secondary sort within tier: real frequency rank first, then collins descending
            sort_key = (tier, freq_rank, -collins, -oxford, len(w), w)

            # Friendly exam badge
            if oxford:
                tag_label = "牛津核心"
            elif "zk" in tags or "gk" in tags:
                tag_label = "基础高频"
            elif "cet4" in tags:
                tag_label = "四级"
            elif "cet6" in tags:
                tag_label = "六级"
            elif "ielts" in tags or "toefl" in tags:
                tag_label = "雅思托福"
            elif "gre" in tags or "ky" in tags:
                tag_label = "专八/GRE"
            else:
                tag_label = "原版高频"

            root_hint = root_map.get(w) or fallback_affix_hint(w)
            phonetic_norm = phonetic.replace("ә", "ə").replace("ɡ", "g").replace(":", "ː")
            ipa_clean = f"/{phonetic_norm}/" if phonetic_norm and not phonetic_norm.startswith("/") else phonetic_norm

            candidates.append((sort_key, w, ipa_clean, zh, tag_label, root_hint))

    candidates.sort(key=lambda x: x[0])
    top10k = candidates[:10000]

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with OUT_PATH.open("w", encoding="utf-8", newline="\n") as out:
        for idx, (_, w, ipa, zh, tag_label, root_hint) in enumerate(top10k):
            # Band 1 (1-1000), Band 2 (1001-3000), Band 3 (3001-6000), Band 4 (6001-10000)
            if idx < 1000:
                band = "1"
            elif idx < 3000:
                band = "2"
            elif idx < 6000:
                band = "3"
            else:
                band = "4"
            out.write(f"{w}\t{ipa}\t{zh}\t{band}\t{tag_label}\t{root_hint}\n")

    size_kb = OUT_PATH.stat().st_size / 1024
    rooted = sum(1 for x in top10k if x[5])
    print(f"WROTE {len(top10k)} words to {OUT_PATH} ({size_kb:.1f} KB), with etymology/affix hints: {rooted}")
    for sample_idx in [0, 10, 500, 1500, 2999, 4500, 7500, 9999]:
        _, w, ipa, zh, tag_label, rh = top10k[sample_idx]
        print(f"  #{sample_idx+1}: {w} {ipa} [{tag_label}] {zh} | {rh}")

if __name__ == "__main__":
    main()
