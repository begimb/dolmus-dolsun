# Atölye eşyaları: yıldız toplandıkça odaya konan sekiz parça. Kullanım: python esya.py çıktı-klasörü [hali saksi raf lamba pencere semaver sedir cikrik]
from ortak import *
from nesne import yunTopu, saksi as saksi_, duzRenk
P = math.pi
def don(o, x=0, y=0, z=0): o.rotation_euler = (x, y, z); return o
def sahne(genis, bak=(0, 0, .8), egim=14, k=.7, olcek=1.8): sifirla(360, 360, genis, bak, egim); isiklar(k, olcek, (0, 0, bak[2]))
def hali():
    sahne(3.9, (0, 0, .1), 38); k = mal('h', '#d8142f', .8, .1, 0, .6); kutu((3.2, 2, .08), (0, 0, 0), k, .03); kutu((2.7, 1.5, .09), (0, 0, .005), mal('h2', '#1f62e6', .8, .1, 0, .6), .03); kutu((2.3, 1.1, .1), (0, 0, .01), mal('h3', '#fff0d0', .8, .1, 0, .6), .03)
    for x in (-.7, 0, .7): don(kutu((.5, .5, .11), (x, 0, .015), mal('b', ['#ffbe0a', '#12a856', '#ff7a1c'][int(x / .7) + 1], .8, .1, 0, .6), .03), 0, 0, P / 4)
    for e in (-1, 1): [kutu((.03, .05, .03), (e * 1.66, -.94 + i * .135, 0), mal('s', '#fff0d0', .9, 0)) for i in range(15)]
def saksi():
    sahne(4.4, (0, 0, 1.55)); saksi_(0, 0, 0, 1.5, 11)
def raf():
    sahne(3.3, (0, 0, .9), 10); w = ahsap('#ffb45a', '#d9822b', 2, (6, 1, 1), .6)
    for z in (.1, .95, 1.75): kutu((2.7, .7, .12), (0, 0, z), w, .04)
    for e in (-1, 1): kutu((.14, .7, 1.8), (e * 1.3, 0, .92), w, .04)
    for x, z, r, b in ((-.85, .42, 1, .3), (-.2, .42, 4, .3), (.5, .4, 2, .28), (-.6, 1.27, 5, .28), (.1, 1.29, 6, .3), (.78, 1.27, 7, .28), (0, 2.08, 3, .27)): yunTopu(b, (x, 0, z), r)
def lamba():
    sahne(2.6, (0, 0, .2), 6); g = altin(.2); ip([(0, 0, 1.4), (0, 0, .9)], .03, g, derece=1); silindir(.16, .12, (0, 0, .86), g, .03)
    torna([(.02, .8), (.34, .62), (.52, .2), (.5, -.2), (.3, -.52), (.02, -.6)], mal('cam', '#ff9a2e', .2, 1, isima=.45)); [halka(r, .035, (0, 0, z), g) for r, z in ((.36, .6), (.53, .05), (.32, -.5))]
    [ip([(.36 * math.cos(a), .36 * math.sin(a), .6), (.55 * math.cos(a), .55 * math.sin(a), .05), (.32 * math.cos(a), .32 * math.sin(a), -.5)], .025, g, derece=2) for a in [i * P / 4 for i in range(8)]]
    silindir(.1, .14, (0, 0, -.62), g, .03); yunTopu(.13, (0, 0, -.84), 1)
def pencere():
    sahne(3.7, (0, 0, 1)); w = ahsap('#fff0d0', '#e8c89a', 2, (1, 1, 6), .6); kutu((2, .06, 2), (0, .1, 1), duzRenk('#7fd0ff', 1.1)); silindir(.42, .05, (.45, .08, 1.45), duzRenk('#fff3a0', 1.6), .01, (P / 2, 0, 0))
    [kure((b, .05, .22), (x, .07, z), duzRenk('#ffffff', 1.2)) for b, x, z in ((.45, -.45, .7), (.3, -.15, .78), (.36, .5, .55))]
    for e in (-1, 1): kutu((.18, .22, 2.3), (e * 1.06, 0, 1), w, .05); kutu((2.3, .22, .18), (0, 0, 1 + e * 1.06), w, .05)
    kutu((.1, .16, 2), (0, 0, 1), w, .03); kutu((2, .16, .1), (0, 0, 1), w, .03); kutu((2.7, .5, .14), (0, -.12, -.16), w, .05)
    for e in (-1, 1): k = kutu((.5, .12, 2.1), (e * 1.3, -.2, 1.05), mal('p', '#e3122b', .7, .2, 0, .5), .05); don(k, 0, e * .06, 0); halka(.2, .05, (e * 1.3, -.22, .55), altin(), (P / 2, 0, 0))
def semaver():
    sahne(2.6, (0, 0, .95)); g = mal('pirinc', '#ffb93a', .22, .7, .85); k = mal('tutac', '#5a2a14', .4, .5)
    kutu((1, 1, .14), (0, 0, .07), g, .04); silindir(.3, .2, (0, 0, .24), g, .04); torna([(.02, .34), (.44, .36), (.58, .7), (.56, 1.15), (.4, 1.42), (.02, 1.44)], g); silindir(.2, .2, (0, 0, 1.52), g, .04)
    torna([(.02, 1.62), (.3, 1.64), (.36, 1.84), (.26, 2.02), (.02, 2.04)], mal('demlik', '#fff6e2', .2, .9)); kure(.07, (0, 0, 2.08), mal('t', '#e3122b', .2, .9)); halka(.3, .025, (0, 0, 1.75), mal('cz', '#1f62e6', .3, .6))
    for e in (-1, 1): ip([(e * .56, 0, 1.1), (e * .86, 0, 1.1), (e * .86, 0, .7), (e * .58, 0, .7)], .05, g, derece=1); silindir(.07, .3, (e * .86, 0, .9), k, .03)
    silindir(.05, .34, (0, -.66, .58), g, .02, (P / 2, 0, 0)); kutu((.2, .05, .08), (0, -.8, .66), k, .02)
def sedir():
    sahne(3.7, (0, 0, .7), 16); w = ahsap('#b5662f', '#8a451c', 2, (6, 1, 1), .5); kutu((3, 1.1, .3), (0, 0, .2), w, .06); [kutu((.2, .2, .2), (x, y, .05), w, .04) for x in (-1.3, 1.3) for y in (-.4, .4)]
    kutu((2.9, 1.05, .32), (0, -.02, .5), mal('m', '#1f62e6', .8, .1, 0, .7), .14); kutu((3, .3, 1), (0, .5, .9), w, .08)
    for x, r in ((-.95, '#e3122b'), (0, '#ffbe0a'), (.95, '#12a856')): don(kutu((.8, .28, .7), (x, .26, 1.02), mal('y', r, .8, .1, 0, .7), .13), -.2, 0, 0); don(kutu((.3, .05, .3), (x, .1, 1.04), mal('n', '#fff0d0', .8, .1, 0, .6), .02), -.2 + P / 2, P / 4, 0)
def cikrik():
    sahne(3.3, (0, 0, .95), 10); w = ahsap('#ffb45a', '#d9822b', 2, (1, 1, 6), .6); kutu((2.6, .6, .14), (0, 0, .5), w, .05); [don(kutu((.14, .14, .62), (x, y, .24), w, .04), y * .5, x * .12, 0) for x in (-1.1, 1.1) for y in (-.2, .2)]
    c = (-.45, 0, 1.3); [kutu((.13, .13, .9), (c[0], y, .98), w, .04) for y in (-.26, .26)]; halka(.72, .07, c, w, (P / 2, 0, 0)); silindir(.13, .5, c, w, .03, (P / 2, 0, 0))
    [don(kutu((.07, .07, 1.36), c, w, .02), 0, i * P / 4, 0) for i in range(4)]
    kutu((.12, .12, .62), (1, 0, .86), w, .04); silindir(.05, .9, (1, 0, 1.16), altin(), .02, (P / 2, 0, 0)); yunTopu(.2, (1, -.05, 1.16), 1); ip([(-.45, -.2, 2.02), (.3, -.2, 1.6), (1, -.2, 1.34)], .018, mal('ip', '#e3122b', .7, .2), derece=2)
IS = dict(hali=hali, saksi=saksi, raf=raf, lamba=lamba, pencere=pencere, semaver=semaver, sedir=sedir, cikrik=cikrik)
if __name__ == '__main__':
    for a in sys.argv[2:] or IS: IS[a](); cek(f'{sys.argv[1]}/e-{a}.png', koyu='#4a1c0c')
