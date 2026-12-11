#!/bin/bash
# Paraşüt (DevHub) bağlantı teşhisi: değer göstermez; anahtar/bağlantı durumunu ve jeton yenilemeyi dener.
node - <<'EOF'
const fs = require('fs');
const env = JSON.parse(fs.readFileSync('/var/www/olivamore-data/env.json', 'utf8'));
let b = {}; try { b = JSON.parse(fs.readFileSync('/var/www/olivamore-data/parasut-baglanti.json', 'utf8')); } catch (e) {}
const eksik = ['parasutClientId','parasutClientSecret','parasutFirmaId'].filter(k => !env[k]);
if (eksik.length) { console.log('EKSİK ALANLAR:', eksik.join(', ')); process.exit(0); }
console.log('clientId uzunluk:', String(env.parasutClientId).length, '| secret uzunluk:', String(env.parasutClientSecret).length, '| firmaId:', env.parasutFirmaId, '| redirect:', env.parasutRedirect || 'https://olivamore.com');
if (!b.refresh) { console.log('BAĞLANTI YOK: Panel → Fatura → "Paraşüt\'e bağlan" ile bir kez bağlanın.', b.hata ? '(son hata: ' + b.hata + ')' : ''); process.exit(0); }
const g = new URLSearchParams({ grant_type: 'refresh_token', refresh_token: b.refresh, client_id: env.parasutClientId, client_secret: env.parasutClientSecret }).toString();
const r = require('https').request({ hostname: 'id.parasut.com', path: '/realms/parasut/protocol/openid-connect/token', method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(g) } }, s => {
  let p = ''; s.on('data', d => p += d); s.on('end', () => {
    let v = {}; try { v = JSON.parse(p); } catch (e) {}
    if (v.access_token) { if (v.refresh_token) { b.refresh = v.refresh_token; b.sonYenileme = new Date().toISOString(); fs.writeFileSync('/var/www/olivamore-data/parasut-baglanti.json', JSON.stringify(b, null, 2)); } console.log('JETON YENİLEME: BAŞARILI ✓'); }
    else console.log('JETON YENİLEME: HTTP', s.statusCode, '|', v.error || '-', '|', (v.error_description || '').slice(0, 100));
  });
});
r.on('error', e => console.log('BAĞLANTI HATASI', e.message)); r.end(g);
EOF
chown www-data:www-data /var/www/olivamore-data/parasut-baglanti.json 2>/dev/null; chmod 640 /var/www/olivamore-data/parasut-baglanti.json 2>/dev/null; true
