#!/bin/bash
# /blog/ altındaki yazı sayfalarını Node'a yönlendirir (panelden yazılan blog yazıları + /blog/sitemap.xml).
set -e
CONF=$(grep -lsE "location[[:space:]]+(\^~[[:space:]]+)?/api/?[[:space:]]*\{" /etc/nginx/sites-enabled/* /etc/nginx/snippets/* /etc/nginx/conf.d/* 2>/dev/null | grep -v yedek | head -1)
[ -z "$CONF" ] && { echo "location /api bulunamadı"; exit 1; }
UPSTREAM=$(grep -oE "proxy_pass[[:space:]]+[^;]+" "$CONF" | head -1 | awk '{print $2}'); [ -z "$UPSTREAM" ] && UPSTREAM="http://127.0.0.1:3001"
cp "$CONF" "/root/nginx-blog-oncesi-$(date +%Y%m%d-%H%M%S).conf"
python3 - "$CONF" "$UPSTREAM" <<'PY'
import sys, re
yol, up = sys.argv[1], sys.argv[2].rstrip('/')
if '/api' in up: up = up.split('/api')[0]
s = open(yol).read()
s = re.sub(r'[ \t]*# olivamore-blog baslangic.*?# olivamore-blog bitis\n', '', s, flags=re.S)
ek = ("    # olivamore-blog baslangic\n    location ^~ /blog/ {\n        proxy_pass %s;\n        proxy_set_header Host $host;\n"
      "        proxy_set_header X-Real-IP $remote_addr;\n        proxy_set_header X-Forwarded-Proto $scheme;\n    }\n    # olivamore-blog bitis\n") % up
m = re.search(r'[ \t]*location\s+(?:\^~\s+)?/api/?\s*\{', s)
if not m: raise SystemExit('location /api bulunamadı')
s = s[:m.start()] + ek + s[m.start():]
open(yol, 'w').write(s)
print('blog bloğu yazıldı:', yol)
PY
if nginx -t; then systemctl reload nginx; else echo "nginx testi başarısız — yedek geri yükleniyor"; cp "$(ls -t /root/nginx-blog-oncesi-*.conf | head -1)" "$CONF"; nginx -t && systemctl reload nginx; exit 1; fi
sleep 1
echo "Blog site haritası: $(curl -s -o /dev/null -w '%{http_code}' https://olivamore.com/blog/sitemap.xml) (200 olmalı)"
echo "BLOG-TAMAM"
