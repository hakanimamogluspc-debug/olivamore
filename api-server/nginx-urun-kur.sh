#!/bin/bash
# /p ve /p-en ürün sayfalarını Node'a yönlendirir (sunucuda hazır içerik). API yanıt vermezse statik p.html / p-en.html sunulur.
set -e
CONF=$(grep -lsE "location[[:space:]]+(\^~[[:space:]]+)?/api/?[[:space:]]*\{" /etc/nginx/sites-enabled/* /etc/nginx/snippets/* /etc/nginx/conf.d/* 2>/dev/null | grep -v yedek | head -1)
[ -z "$CONF" ] && { echo "location /api bulunamadı"; exit 1; }
UPSTREAM=$(grep -oE "proxy_pass[[:space:]]+[^;]+" "$CONF" | head -1 | awk '{print $2}'); [ -z "$UPSTREAM" ] && UPSTREAM="http://127.0.0.1:3001"
cp "$CONF" "/root/nginx-urun-oncesi-$(date +%Y%m%d-%H%M%S).conf"
python3 - "$CONF" "$UPSTREAM" <<'PY'
import sys, re
yol, up = sys.argv[1], sys.argv[2].rstrip('/')
if '/api' in up: up = up.split('/api')[0]
s = open(yol).read()
s = re.sub(r'[ \t]*# olivamore-urun-ssr baslangic.*?# olivamore-urun-ssr bitis\n', '', s, flags=re.S)
def blok(ad, statik):
    return ("    location = /%s {\n        proxy_pass %s;\n        proxy_set_header Host $host;\n        proxy_set_header X-Real-IP $remote_addr;\n"
            "        proxy_set_header X-Forwarded-Proto $scheme;\n        proxy_intercept_errors on;\n        error_page 502 503 504 = @%s_statik;\n    }\n"
            "    location @%s_statik { try_files /%s =404; }\n") % (ad, up, ad.replace('-', '_'), ad.replace('-', '_'), statik)
ek = "    # olivamore-urun-ssr baslangic\n" + blok('p', 'p.html') + blok('p-en', 'p-en.html') + "    # olivamore-urun-ssr bitis\n"
m = re.search(r'[ \t]*location\s+(?:\^~\s+)?/api/?\s*\{', s)
if not m: raise SystemExit('location /api bulunamadı')
s = s[:m.start()] + ek + s[m.start():]
open(yol, 'w').write(s)
print('ürün sayfası bloğu yazıldı:', yol)
PY
if nginx -t; then systemctl reload nginx; else echo "nginx testi başarısız — yedek geri yükleniyor"; cp "$(ls -t /root/nginx-urun-oncesi-*.conf | head -1)" "$CONF"; nginx -t && systemctl reload nginx; exit 1; fi
sleep 1
echo "Ürün sayfası (sunucuda hazır mı): $(curl -s 'https://olivamore.com/p?id=ces-mand' | grep -c 'OM_URUN')"
echo "Başlık: $(curl -s 'https://olivamore.com/p?id=ces-mand' | grep -o '<title>[^<]*')"
echo "URUN-SSR-TAMAM"
