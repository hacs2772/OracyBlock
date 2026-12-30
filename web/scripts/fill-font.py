# 도현체(Do Hyeon)에 없는 한글 글자를 도현체 조각으로 만들어 작은 글꼴 하나로 묶어요 (concept 11-69)
# 화면에서 'Do Hyeon' 다음 글꼴로 쓰여서, 춋또 · 산쥽뿐 같은 말이 한 글자만 다른 글꼴로 보이지 않게 해요
#
# 다시 만들기 (npm run check가 "도현체에 없는 글자"를 알려 주면):
#   pip install fonttools brotli skia-pathops
#   cd web && python3 scripts/fill-font.py
# → src/fonts/oracy-fill.woff2 (화면) · scripts/display-chars.txt (검사용 글자 목록)
#
# 만드는 법: 목표 글자(초성 L · 중성 V · 종성 T)를
#   위 = 같은 L·V에 다른 받침이 있는 글자의 윗부분(받침 위 윤곽), 아래 = 같은 V·T에 다른 초성이 있는 글자의 받침 윤곽
# 으로 붙여요. 윤곽이 깔끔하게 나뉘지 않는 글자는 RECIPES에 손으로 적어요
import glob, os, re, sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools import subset

WEB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FILES = glob.glob(os.path.join(WEB, 'node_modules/@fontsource/do-hyeon/files/*.woff2'))
OUT_FONT = os.path.join(WEB, 'src/fonts/oracy-fill.woff2')
OUT_CHARS = os.path.join(WEB, 'scripts/display-chars.txt')

src, fonts = {}, {}
for f in FILES:
    t = TTFont(f); fonts[f] = t
    for c, g in t.getBestCmap().items(): src[c] = (f, g)
has = lambda ch: ord(ch) in src
dec = lambda ch: ((ord(ch) - 0xAC00) // 588, ((ord(ch) - 0xAC00) % 588) // 28, (ord(ch) - 0xAC00) % 28)
enc = lambda l, v, t: chr(0xAC00 + l * 588 + v * 28 + t)

def contours(ch):
    f, g = src[ord(ch)]
    p = RecordingPen(); fonts[f].getGlyphSet()[g].draw(p)
    out, cur = [], []
    for op, args in p.value:
        cur.append((op, args))
        if op in ('closePath', 'endPath'):
            bp = BoundsPen(None)
            for o, a in cur: getattr(bp, o)(*a)
            out.append((bp.bounds, cur)); cur = []
    return out

def compose(target):
    l, v, t = dec(target)
    tops = [enc(l, v, x) for x in range(1, 28) if x != t and has(enc(l, v, x))]
    bots = [enc(x, v, t) for x in range(19) if x != l and has(enc(x, v, t))]
    best = None
    for a in tops:
        ca = contours(a)
        for b in bots:
            cb = contours(b)
            for cut in range(100, 500, 4):
                if any(bb[1] < cut < bb[3] for bb, _ in ca + cb): continue
                top = [c for bb, c in ca if bb[1] >= cut]; bot = [c for bb, c in cb if bb[3] <= cut]
                botA = [bb for bb, c in ca if bb[3] <= cut]; botB = [bb for bb, c in cb if bb[3] <= cut]
                if not (top and bot and botA and [1 for bb, c in cb if bb[1] >= cut]): continue
                score = abs(max(bb[3] for bb in botA) - max(bb[3] for bb in botB))
                if best is None or score < best[0]: best = (score, top + bot, f'{a} 위 + {b} 받침')
                break
    return best

def path_of(cs):
    import pathops
    p = pathops.Path(); pen = p.getPen()
    for c in cs:
        for op, args in c: getattr(pen, op)(*args)
    return p

def rect(x0, y0, x1, y1):
    import pathops
    p = pathops.Path(); pen = p.getPen()
    pen.moveTo((x0, y0)); pen.lineTo((x1, y0)); pen.lineTo((x1, y1)); pen.lineTo((x0, y1)); pen.closePath()
    return p

def gyut():  # 귯 = 굿의 ㄱ(ㅜ 가로획 위만) + 윳의 ㅠ · ㅅ 받침
    import pathops
    g = [c for bb, c in contours('굿') if bb[3] > 700]
    rest = [c for bb, c in contours('윳') if bb[3] <= 388]
    ga = pathops.op(path_of(g), rect(-100, 388, 900, 900), pathops.PathOp.INTERSECTION)
    return pathops.op(ga, path_of(rest), pathops.PathOp.UNION)

def chyat():  # 챳 = 찻의 ㅊ · ㅅ 받침 + 샷의 ㅑ
    import pathops
    keep = [c for bb, c in contours('찻') if bb[0] <= 540]
    ya = [c for bb, c in contours('샷') if bb[0] > 540]
    return pathops.op(path_of(keep), path_of(ya), pathops.PathOp.UNION)

def myan():  # 먄 = 만의 ㅁ + 얀의 ㅑ·ㄴ 받침 (둘 다 ㄴ 받침이라 자리가 같아요)
    import pathops
    m = [c for bb, c in contours('만') if bb[1] > 300]
    ya = [c for bb, c in contours('얀') if bb[1] < 0]
    return pathops.op(path_of(m), path_of(ya), pathops.PathOp.UNION)

def kyap():  # 캽 = 캅의 ㅋ + 얍의 ㅑ·ㅂ 받침
    import pathops
    k = [c for bb, c in contours('캅') if bb[1] > 300]
    ya = [c for bb, c in contours('얍') if bb[1] < 100]
    return pathops.op(path_of(k), path_of(ya), pathops.PathOp.UNION)

def hyak():  # 햑 = 학의 ㅎ + 약의 ㅑ·ㄱ 받침 (모음과 받침이 한 덩어리예요)
    import pathops
    h = [c for bb, c in contours('학') if bb[1] >= 300]
    ya = [c for bb, c in contours('약') if bb[1] < 0]
    return pathops.op(path_of(h), path_of(ya), pathops.PathOp.UNION)

RECIPES = {'햑': hyak, '귯': gyut, '챳': chyat, '먄': myan, '캽': kyap}

# 앱에서 쓰는 한글 중 도현체에 없는 글자
used = set()
for f in glob.glob(os.path.join(WEB, 'src/**/*.js*'), recursive=True):
    used |= set(re.findall('[가-힣]', re.sub('[가-힣]-[가-힣]', '', open(f, encoding='utf8').read())))
need = sorted(ch for ch in used if not has(ch))

made = {}
for ch in need:
    if ch in RECIPES:
        pen = TTGlyphPen(None); RECIPES[ch]().draw(Cu2QuPen(pen, 1.0, reverse_direction=False))
        made[ch] = pen.glyph(); print(ch, '= 손으로 적은 방법'); continue
    r = compose(ch)
    if not r: sys.exit(f'{ch}: 깔끔하게 나뉘는 조각이 없어요. RECIPES에 만드는 법을 적어 주세요')
    pen = TTGlyphPen(None)
    for c in r[1]:
        for op, args in c: getattr(pen, op)(*args)
    made[ch] = pen.glyph(); print(ch, '=', r[2])

base = TTFont(src[ord('가')][0])
opts = subset.Options(); opts.notdef_outline = True; opts.name_IDs = ['*']; opts.layout_features = []
s = subset.Subsetter(opts); s.populate(unicodes=[0x20]); s.subset(base)
order = base.getGlyphOrder()
for ch, g in made.items():
    name = 'uni%04X' % ord(ch)
    order.append(name); base['glyf'][name] = g
    g.recalcBounds(base['glyf']); base['hmtx'][name] = (768, g.xMin)
base.setGlyphOrder(order); base['maxp'].numGlyphs = len(order)
for t in base['cmap'].tables:
    if t.isUnicode():
        for ch in made: t.cmap[ord(ch)] = 'uni%04X' % ord(ch)
# 고친 글꼴은 원래 이름(Do Hyeon)을 쓰지 않아요 (OFL). 저작권 줄(이름 0번)은 그대로 둬요
for rec in base['name'].names:
    if rec.nameID in (1, 4, 16): rec.string = 'OracyBlock Fill'
    if rec.nameID in (3, 6): rec.string = 'OracyBlockFill-Regular'
base.flavor = 'woff2'; base.save(OUT_FONT)

hangul = sorted(chr(c) for c in src if 0xAC00 <= c <= 0xD7A3) + sorted(made)
open(OUT_CHARS, 'w', encoding='utf8').write(
    '# 화면 큰 글씨(도현체 + OracyBlock Fill)에 있는 한글. scripts/fill-font.py가 만들어요. 손으로 고치지 않아요\n'
    '# fill: ' + ''.join(sorted(made)) + '\n' + ''.join(hangul) + '\n')
print(f'{len(made)}글자 → {os.path.relpath(OUT_FONT, WEB)} · {os.path.relpath(OUT_CHARS, WEB)}')
