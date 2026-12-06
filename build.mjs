// Genera index.html (la web xifrada) a partir de src/app.html.
// Ús:  node build.mjs                 → torna a xifrar la web
//      node build.mjs --codi "XXXX"   → posa el codi del regal i torna a xifrar
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createCipheriv, createHash, randomBytes } from 'node:crypto';

const SRC = 'src/app.html', OUT = 'index.html', KEYFILE = '.clau';
const URL_BASE = 'https://marcsaezserra1-cmd.github.io/prova-espartana/';

// Clau: es crea un sol cop i es guarda a .clau (mai es puja a GitHub).
if (!existsSync(KEYFILE)) writeFileSync(KEYFILE, randomBytes(12).toString('base64url') + '\n');
const clau = readFileSync(KEYFILE, 'utf8').trim();

let app = readFileSync(SRC, 'utf8');
const i = process.argv.indexOf('--codi');
if (i > -1) {
  const codi = (process.argv[i + 1] || '').trim();
  if (!codi) { console.error('Falta el codi després de --codi'); process.exit(1); }
  const re = /codigo:\s*"(?:[^"\\]|\\.)*"/;
  if (!re.test(app)) { console.error('No trobo la línia "codigo:" a src/app.html'); process.exit(1); }
  app = app.replace(re, 'codigo: ' + JSON.stringify(codi));
  writeFileSync(SRC, app);
  console.log('Codi posat:', codi);
}

const key = createHash('sha256').update(clau).digest();
const iv = randomBytes(12);
const c = createCipheriv('aes-256-gcm', key, iv);
const data = Buffer.concat([iv, c.update(app, 'utf8'), c.final(), c.getAuthTag()]).toString('base64');

const loader = `<!DOCTYPE html>
<html lang="ca">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0b1430">
<meta name="robots" content="noindex, nofollow">
<title>🔒</title>
<style>
  html,body{height:100%;margin:0}
  body{display:grid;place-items:center;font-family:system-ui,sans-serif;color:#f4f7ff;text-align:center;padding:24px;box-sizing:border-box;
    background:radial-gradient(ellipse at 50% -10%,#2a3a7a 0%,#0b1430 45%,#060a1c 100%)}
  .lock{font-size:64px;margin-bottom:12px}
  h1{font-size:22px;color:#f2c14e;margin:0 0 10px}
  p{opacity:.8;max-width:320px;line-height:1.5;margin:0 auto}
  #box{display:none} #wait{opacity:.6}
</style>
</head>
<body>
<div id="wait">…</div>
<div id="box"><div class="lock">🔒</div><h1>Web tancada amb pany i clau</h1><p>Aquesta web només s’obre escanejant la targeta de Nadal. 🎄</p></div>
<script>
{
  const DATA = "${data}";
  const locked = () => { document.getElementById('wait').style.display = 'none'; document.getElementById('box').style.display = 'block'; };
  async function unlock(k){
    const raw = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(k));
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    const b = Uint8Array.from(atob(DATA), ch => ch.charCodeAt(0));
    const pt = await crypto.subtle.decrypt({ name:'AES-GCM', iv:b.slice(0,12) }, key, b.slice(12));
    return new TextDecoder().decode(pt);
  }
  let saved = null; try { saved = localStorage.getItem('mg-clau'); } catch(e){}
  const fromUrl = decodeURIComponent(location.hash.slice(1));
  const tries = [fromUrl, saved].filter(Boolean);
  (async () => {
    for (const k of tries){
      try {
        const html = await unlock(k);
        let kept = false; try { localStorage.setItem('mg-clau', k); kept = true; } catch(e){}
        if (kept && location.hash) history.replaceState(null, '', location.pathname + location.search);
        if (document.readyState !== 'complete') await new Promise(r => addEventListener('load', r, { once:true }));
        document.open(); document.write(html); document.close();
        return;
      } catch(e){}
    }
    locked();
  })();
}
</script>
</body>
</html>
`;
writeFileSync(OUT, loader);
console.log('index.html generat (web xifrada).');
console.log('Enllaç del QR:', URL_BASE + '#' + clau);
