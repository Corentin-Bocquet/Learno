"""Injecte la couche de design Arcade dans index.html.

Sources : design/arcade/arcade.css et design/arcade/arcade.js.
Le bloc vit entre <!-- DESIGN:ARCADE:DEBUT --> et <!-- DESIGN:ARCADE:FIN -->,
tout a la fin du fichier, apres toutes les autres couches (il les enveloppe).
On n edite jamais ce bloc a la main : on modifie les sources puis on relance
  python3 tools/design.py
"""
import io, os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
P = os.path.join(R, 'index.html')
css = '\n'.join(io.open(os.path.join(R, 'design/arcade', f), encoding='utf-8').read().strip() for f in ('arcade.css', 'exprat.css', 'mindmap.css', 'telecommande.css', 'telequiz.css', 'telearena.css'))
# glossaire (donnees) puis la couche Arcade, puis la couche confort qui l enveloppe
lire = lambda f: io.open(os.path.join(R, 'design/arcade', f), encoding='utf-8').read().strip()
js = '\n'.join(lire(f) for f in ('glossaire.js', 'multi_faux.js', 'arcade.js', 'extras.js', 'exprat.js', 'mindmap.js', 'telecommande.js', 'telequiz.js', 'telearena.js'))
# couche Duo (21/12/2026) : posee en dernier, elle enveloppe tout le reste
duo = lambda f: io.open(os.path.join(R, 'design/duo', f), encoding='utf-8').read().strip()
css += '\n' + '\n'.join(duo(f) for f in ('duo.css', 'lecon.css', 'interieur.css'))
js += '\n' + '\n'.join(duo(f) for f in ('art.js', 'duo.js', 'ecrans.js', 'lecon.js', 'interieur.js'))
for nom, txt in (('css', css), ('js', js)):
    assert '\u2014' not in txt, 'tiret cadratin interdit dans ' + nom
    assert not re.search('[\U0001F300-\U0001FAFF☀-➿]', txt), 'emoji litteral interdit dans ' + nom
s = io.open(P, encoding='utf-8').read()
s = re.sub(r'\n?<!-- DESIGN:ARCADE:DEBUT -->.*?<!-- DESIGN:ARCADE:FIN -->\n?', '\n', s, flags=re.S)
s = s.rstrip('\n') + '\n'
# tete de page : tout le contenu reste masque tant que la couche Arcade n a pas
# fini de s installer, sinon l ancien design s affiche quelques secondes au
# lancement (fichier de 5 Mo sur un reseau mobile). Si l attente depasse
# 0,3 s, l ecran vert de lancement cligne des yeux.
# Filets de securite : 4 s apres l evenement load, puis 30 s quoi qu il arrive.
s = re.sub(r'<!-- DESIGN:ARCADE:TETE:DEBUT -->.*?<!-- DESIGN:ARCADE:TETE:FIN -->\n?', '', s, flags=re.S)
tete = ('<!-- DESIGN:ARCADE:TETE:DEBUT -->\n'
        '<style>html.arc-wait body{background:#00C590}html.arc-wait body>*{visibility:hidden!important}'
        'html.arc-wait body::before{content:"learno";position:fixed;inset:0;z-index:2147483646;display:flex;align-items:flex-end;justify-content:center;'
        'padding-bottom:calc(env(safe-area-inset-bottom) + 46px);font:700 38px/1 "Signika","Nunito",system-ui,sans-serif;letter-spacing:-.5px;color:#fff;background:#00C590}'
        'html.arc-wait body::after{content:"";position:fixed;left:50%;top:44%;width:300px;height:170px;margin:-85px 0 0 -150px;z-index:2147483647;'
        'background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 300 170\'%3E%3Cg fill=\'%23fff\'%3E%3Cellipse cx=\'84\' cy=\'70\' rx=\'66\' ry=\'64\'/%3E%3Cellipse cx=\'216\' cy=\'70\' rx=\'66\' ry=\'64\'/%3E%3C/g%3E%3Cg fill=\'%233C3C3C\'%3E%3Cellipse cx=\'98\' cy=\'78\' rx=\'35\' ry=\'39\'/%3E%3Cellipse cx=\'202\' cy=\'78\' rx=\'35\' ry=\'39\'/%3E%3Cpath d=\'M150 88c24 0 34 16 34 38s-14 42-34 42-34-20-34-42 10-38 34-38z\'/%3E%3C/g%3E%3Cg fill=\'%23fff\'%3E%3Ccircle cx=\'84\' cy=\'62\' r=\'13\'/%3E%3Ccircle cx=\'188\' cy=\'62\' r=\'13\'/%3E%3Cellipse cx=\'139\' cy=\'108\' rx=\'9\' ry=\'6\' opacity=\'.35\'/%3E%3C/g%3E%3C/svg%3E") center/contain no-repeat;animation:arcLY 2.6s .5s infinite}'
        '@keyframes arcLY{0%,40%,50%,100%{transform:none}45%{transform:scaleY(.12)}}'
        '@media (prefers-reduced-motion:reduce){html.arc-wait body::after{animation:none}}</style>\n'
        '<script>(function(){var d=document.documentElement;d.classList.add("arc-wait");'
        'var off=function(){d.classList.remove("arc-wait")};'
        'window.addEventListener("load",function(){setTimeout(off,4000)});setTimeout(off,30000);'
        'var m=document.getElementById("meta-theme");if(m)m.setAttribute("content","#00C590");})();</script>\n'
        '<!-- DESIGN:ARCADE:TETE:FIN -->\n')
# pas de zoom au double toucher ni a la saisie d un nombre (iPhone)
s = re.sub(r'<meta name="viewport" content="[^"]*">',
           '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover">', s, count=1)
assert s.count('</head>') == 1
s = s.replace('</head>', tete + '</head>', 1)
bloc ='<!-- DESIGN:ARCADE:DEBUT -->\n<style>\n' + css + '\n</style>\n<script>\n' + js + '\n</script>\n<!-- DESIGN:ARCADE:FIN -->\n'
s += bloc
# police des titres
ancien = 'family=Nunito:wght@600;700;800;900&display=swap'
if 'family=Signika' not in s and ancien in s:
    s = s.replace(ancien, 'family=Nunito:wght@600;700;800;900&family=Signika:wght@400;500;600;700&display=swap', 1)
    ancien = 'family=Nunito:wght@600;700;800;900&family=Signika'
if 'family=Baloo+2' not in s and ancien in s:
    s = s.replace(ancien, 'family=Baloo+2:wght@600;700;800&family=Nunito:wght@600;700;800;900&display=swap', 1)
io.open(P, 'w', encoding='utf-8').write(s)
print('design arcade injecte :', len(css), 'car. de CSS,', len(js), 'car. de JS')
