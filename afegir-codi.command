#!/bin/bash
# Doble clic en aquest fitxer per posar el codi de la Spartan Super a la web.
cd "$(dirname "$0")" || exit 1
echo ""
echo "🎁  Afegir el codi de la Spartan Super a la web"
echo "------------------------------------------------"
read -r -p "Escriu (o enganxa) el codi i prem Enter: " CODI
if [ -z "$CODI" ]; then
  echo "No has escrit cap codi. No he canviat res."
  read -r -p "Prem Enter per tancar..."
  exit 1
fi
node build.mjs --codi "$CODI" || { read -r -p "Hi ha hagut un error. Prem Enter per tancar..."; exit 1; }
git add index.html && git commit -q -m "Afegeix el codi del regal" && git push -q \
  && echo "" && echo "✅ Fet! En 1-2 minuts el codi ja sortirà a la web. El QR continua sent el mateix." \
  || echo "⚠️  No s'ha pogut pujar a GitHub. Torna-ho a provar o demana ajuda."
echo ""
read -r -p "Prem Enter per tancar..."
