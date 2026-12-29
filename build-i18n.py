# Erzeugt /de, /en … aus index.html und verify.html. Nach Änderungen: python3 build-i18n.py
# Zeile: Originaltext|en|fr|es|tr   (Deutsch = Original, Ausnahmen in DE)
import re, json, os
LANGS=['de','en','fr','es','tr']
T='''Über uns|About us|À propos|Sobre nosotros|Hakkımızda
Legit Dice ist ein Online-Farbwürfel auf legitdice.com. Du kannst kostenlos und ohne Download direkt im Browser würfeln, mit den Farben Rot, Orange, Gelb, Grün, Blau und Lila.|Legit Dice is an online color dice on legitdice.com. Roll for free in your browser, no download, with red, orange, yellow, green, blue and purple.|Legit Dice est un dé de couleurs en ligne sur legitdice.com. Lancez gratuitement dans le navigateur, sans téléchargement : rouge, orange, jaune, vert, bleu et violet.|Legit Dice es un dado de colores en línea en legitdice.com. Tira gratis en el navegador, sin descargas: rojo, naranja, amarillo, verde, azul y morado.|Legit Dice, legitdice.com adresinde çevrim içi bir renk zarıdır. İndirmeden, tarayıcıda ücretsiz zar at: kırmızı, turuncu, sarı, yeşil, mavi ve mor.
So funktioniert’s|How it works|Comment ça marche|Cómo funciona|Nasıl çalışır
Wähle beim Color Dice 1 bis 6 Würfel und klicke auf „Roll again!“. Außerdem gibt es Coinflip (Kopf oder Zahl).|In Color Dice, pick 1 to 6 dice and click “Roll again!”. There is also Coinflip (heads or tails).|Dans Color Dice, choisissez de 1 à 6 dés et cliquez sur « Relancer ». Il y a aussi Coinflip (pile ou face).|En Color Dice, elige de 1 a 6 dados y pulsa «Tirar otra vez». También hay Coinflip (cara o cruz).|Color Dice’ta 1–6 zar seç ve “Tekrar at” düğmesine bas. Ayrıca yazı tura da var.
Fairness und Verify|Fairness and Verify|Équité et vérification|Equidad y verificación|Adalet ve doğrulama
Die Ergebnisse werden auf dem Server ausgelost und gespeichert, bevor du sie siehst. Mit deinem Verify Code kann jeder deine letzten Würfe auf der|Results are drawn and saved on the server before you see them. With your Verify Code anyone can check your latest rolls on the|Les résultats sont tirés et enregistrés sur le serveur avant leur affichage. Avec votre Verify Code, chacun peut vérifier vos derniers lancers sur la|Los resultados se sortean y guardan en el servidor antes de que los veas. Con tu Verify Code cualquiera puede revisar tus últimas tiradas en la|Sonuçlar sen görmeden önce sunucuda çekilip kaydedilir. Verify Code’unla herkes son atışlarını kontrol edebilir:
Verify-Seite|Verify page|page de vérification|página de verificación|Doğrulama sayfası
nachprüfen.|.|.|.|.
Häufige Fragen|FAQ|Questions fréquentes|Preguntas frecuentes|Sık sorulan sorular
Kostet Legit Dice etwas?|Does Legit Dice cost anything?|Legit Dice est-il payant ?|¿Legit Dice cuesta algo?|Legit Dice ücretli mi?
Nein, das Würfeln ist kostenlos.|No, rolling is free.|Non, lancer les dés est gratuit.|No, tirar es gratis.|Hayır, zar atmak ücretsiz.
Muss ich etwas installieren?|Do I need to install anything?|Faut-il installer quelque chose ?|¿Tengo que instalar algo?|Bir şey yüklemem gerekir mi?
Nein, Legit Dice läuft im Browser.|No, Legit Dice runs in the browser.|Non, Legit Dice fonctionne dans le navigateur.|No, Legit Dice funciona en el navegador.|Hayır, tarayıcıda çalışır.
Woher kommt mein Verify Code?|Where does my Verify Code come from?|D’où vient mon Verify Code ?|¿De dónde sale mi Verify Code?|Verify Code nereden geliyor?
Er wird beim ersten Besuch aus deiner IP-Adresse berechnet und dann in deinem Browser gespeichert. So bleibt er gleich, auch wenn deine IP wechselt. Die IP-Adresse selbst wird nicht gespeichert.|It is calculated from your IP address on your first visit and then saved in your browser. It stays the same even if your IP changes. The IP address itself is not stored.|Il est calculé à partir de votre adresse IP lors de votre première visite, puis enregistré dans votre navigateur. Il reste le même si votre IP change. L’adresse IP elle-même n’est pas enregistrée.|Se calcula a partir de tu dirección IP en tu primera visita y se guarda en tu navegador. Sigue igual aunque cambie tu IP. La dirección IP no se guarda.|İlk ziyaretinde IP adresinden hesaplanır ve tarayıcında saklanır. IP değişse de kod aynı kalır. IP adresinin kendisi saklanmaz.
Was ist Verify History?|What is Verify History?|Qu’est-ce que Verify History ?|¿Qué es Verify History?|Verify History nedir?
Hier prüfst du Würfe von|Check rolls from|Vérifiez ici les lancers de|Aquí revisas tiradas de|Burada şuranın atışlarını kontrol edersin:
. Gib den Verify Code eines Spielers ein und du siehst bis zu 50 seiner letzten Würfe, so wie sie auf dem Server gespeichert sind.|. Enter a player’s Verify Code to see up to 50 of their latest rolls as saved on the server.|. Saisissez le Verify Code d’un joueur pour voir jusqu’à 50 de ses derniers lancers enregistrés.|. Introduce el Verify Code de un jugador para ver hasta 50 de sus últimas tiradas guardadas.|. Oyuncunun Verify Code’unu girerek sunucuda kayıtlı son 50 atışını gör.
So prüfst du einen Wurf|How to check a roll|Vérifier un lancer|Cómo revisar una tirada|Atış nasıl kontrol edilir
Lass dir den Verify Code geben, trage ihn oben ein und klicke auf „Prüfen“. Vergleiche dann Farben und Uhrzeit mit dem, was dir gezeigt wurde.|Ask for the Verify Code, enter it above and click “Check”. Then compare colors and time.|Demandez le Verify Code, saisissez-le ci-dessus et cliquez sur « Vérifier ». Comparez couleurs et heure.|Pide el Verify Code, introdúcelo arriba y pulsa «Comprobar». Compara colores y hora.|Verify Code’u iste, yukarıya yaz ve “Kontrol et”e bas. Renkleri ve saati karşılaştır.
Wo finde ich meinen Code?|Where is my code?|Où trouver mon code ?|¿Dónde está mi código?|Kodum nerede?
Auf der Spielseite unter den Würfeln und hier auf dieser Seite.|Below the dice on the game page and here.|Sous les dés sur la page de jeu et ici.|Debajo de los dados y en esta página.|Oyun sayfasında zarların altında ve burada.
Warum fehlt ein Wurf?|Why is a roll missing?|Pourquoi un lancer manque-t-il ?|¿Por qué falta una tirada?|Bir atış neden eksik?
Würfe anderer Spieler erscheinen erst nach etwa 10 Sekunden.|Other players’ rolls appear after about 10 seconds.|Les lancers des autres apparaissent après environ 10 secondes.|Las tiradas de otros aparecen tras unos 10 segundos.|Başkalarının atışları yaklaşık 10 saniye sonra görünür.
Legit Dice ist ein kostenloser Online-Farbwürfel.|Legit Dice is a free online color dice.|Legit Dice est un dé de couleurs en ligne gratuit.|Legit Dice es un dado de colores gratuito.|Legit Dice ücretsiz bir renk zarıdır.
ROLL AGAIN !|ROLL AGAIN !|RELANCER !|¡TIRAR OTRA VEZ!|TEKRAR AT !
DEINE WÜRFEL STATISTIK|YOUR DICE STATS|VOS STATISTIQUES|TUS ESTADÍSTICAS|ZAR İSTATİSTİĞİN
Deine Würfel Statistik|Your dice stats|Vos statistiques|Tus estadísticas|Zar istatistiğin
Würfel Statistik des Spielers|Player’s dice stats|Statistiques du joueur|Estadísticas del jugador|Oyuncunun istatistiği
THIS ROLL:|THIS ROLL:|CE LANCER :|ESTA TIRADA:|BU ATIŞ:
PREVIOUS ROLLS:|PREVIOUS ROLLS:|LANCERS PRÉCÉDENTS :|TIRADAS ANTERIORES:|ÖNCEKİ ATIŞLAR:
Noch keine Würfe.|No rolls yet.|Aucun lancer.|Aún no hay tiradas.|Henüz atış yok.
Possible colors are:|Possible colors are:|Couleurs possibles :|Colores posibles:|Olası renkler:
Gib einen Verify Code ein, um die letzten 50 Würfe dieses Spielers zu prüfen.|Enter a Verify Code to check this player’s last 50 rolls.|Saisissez un Verify Code pour vérifier les 50 derniers lancers.|Introduce un Verify Code para revisar las últimas 50 tiradas.|Son 50 atışı kontrol etmek için Verify Code gir.
Prüfen|Check|Vérifier|Comprobar|Kontrol et
Zurück zum Spiel|Back to the game|Retour au jeu|Volver al juego|Oyuna dön
History anzeigen|Show history|Afficher l’historique|Ver historial|Geçmişi göster
Dein Verify Code|Your Verify Code|Votre Verify Code|Tu Verify Code|Verify Code’un
✔ Letzter Wurf vom Server|✔ Last roll from server|✔ Dernier lancer du serveur|✔ Última tirada del servidor|✔ Sunucudaki son atış
Link kopieren|Copy link|Copier le lien|Copiar enlace|Bağlantıyı kopyala
Red|Red|Rouge|Rojo|Kırmızı
Orange|Orange|Orange|Naranja|Turuncu
Yellow|Yellow|Jaune|Amarillo|Sarı
Green|Green|Vert|Verde|Yeşil
Blue|Blue|Bleu|Azul|Mavi
Purple|Purple|Violet|Morado|Mor
, and|, and|, et|, y|, ve
and|and|et|y|ve
Server nicht erreichbar – kein Wurf|Server unreachable – no roll|Serveur injoignable – pas de lancer|Servidor no disponible: sin tirada|Sunucuya ulaşılamıyor – atış yok'''
D={l.split('|')[0]:l.split('|') for l in T.split('\n')}
DE={'ROLL AGAIN !':'NOCHMAL WÜRFELN !','THIS ROLL:':'DIESER WURF:','PREVIOUS ROLLS:':'FRÜHERE WÜRFE:','Possible colors are:':'Mögliche Farben:','Red':'Rot','Yellow':'Gelb','Green':'Grün','Blue':'Blau','Purple':'Lila',', and':' und','and':'und'}
MAPS={l:{k:(DE.get(k,k) if l=='de' else v[LANGS.index(l)]) for k,v in D.items()} for l in LANGS}
json.dump(MAPS,open('i18n.json','w',encoding='utf-8'),ensure_ascii=False)
SITE='https://legitdice.com/'
for page,tail in [('index.html',''),('verify.html','verify.html')]:
    src=open(page,encoding='utf-8').read()
    alt=''.join(f'<link rel="alternate" hreflang="{l}" href="{SITE}{l}/{tail}">\n' for l in LANGS)+f'<link rel="alternate" hreflang="x-default" href="{SITE}{tail}">\n'
    if 'hreflang' not in src:
        src=src.replace('</head>',alt+'<script src="/lang.js"></script>\n</head>',1)
        open(page,'w',encoding='utf-8').write(src)
    for l in LANGS:
        def tr(m):
            raw=m.group(1); k=raw.strip()
            return '>'+(raw.replace(k,MAPS[l][k]) if k in MAPS[l] else raw)+'<'
        parts=re.split(r'(<script.*?</script>|<style.*?</style>)',src,flags=re.S)
        out=''.join(p if i%2 else re.sub(r'>([^<>]+)(?=<)',lambda m:tr(m)[:-1],p) for i,p in enumerate(parts))
        out=re.sub(r'<html[^>]*>',f'<html lang="{l}">',out,count=1).replace(' lang="de">\n<article',f' lang="{l}">\n<article')
        out=re.sub(r'<head>',f'<head>\n<base href="/">\n<script>window.LEGIT_LANG="{l}"</script>',out,count=1)
        out=out.replace(f'rel="canonical" href="{SITE}{tail}"',f'rel="canonical" href="{SITE}{l}/{tail}"')
        out=out.replace('href="verify.html"',f'href="{l}/verify.html"').replace('href="index.html"',f'href="{l}/"')
        d=MAPS[l]['Legit Dice ist ein kostenloser Online-Farbwürfel.']
        out=re.sub(r'<meta[^>]*name="description"[^>]*>',f'<meta name="description" content="{d}">',out)
        os.makedirs(l,exist_ok=True); open(f'{l}/{page}','w',encoding='utf-8').write(out)
urls=[SITE+p+t for p in ['']+[l+'/' for l in LANGS] for t in ['','verify.html']]
open('sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{u}</loc></url>\n' for u in urls)+'</urlset>\n')

# Alle weiteren Sprachen: Kopie der englischen Seite, lang.js übersetzt sie im Browser
MORE=re.search(r"H\.concat\('([^']+)'",open('lang.js',encoding='utf-8').read()).group(1).split()
for l in MORE:
    os.makedirs(l,exist_ok=True)
    for page in ['index.html','verify.html']:
        out=open(f'en/{page}',encoding='utf-8').read()
        out=out.replace('LEGIT_LANG="en"',f'LEGIT_LANG="{l}"').replace('href="en/',f'href="{l}/')
        open(f'{l}/{page}','w',encoding='utf-8').write(out)
