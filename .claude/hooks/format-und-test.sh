#!/bin/bash
# PostToolUse-Hook (Edit|Write): formatiert die geänderte Datei mit Prettier
# und lässt die Tests laufen, wenn Logik in src/lib geändert wurde.
# Exit 2 = Fehler werden dem Agent gemeldet, damit er sie sofort behebt.
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
DATEI=$(node -e '
let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{
  try{console.log(String((JSON.parse(s).tool_input||{}).file_path||""))}catch{console.log("")}
});')
case "$DATEI" in
  */src/*.svelte|*/src/*.js|*/src/*.css|*/src/*.html) ;;
  *) exit 0 ;;
esac
[ -f "$DATEI" ] || exit 0

# 1. Formatieren (Fehler hier sind meist Syntaxfehler → dem Agent melden)
if ! AUSGABE=$(npx --no-install prettier --write "$DATEI" 2>&1); then
  echo "Prettier meldet einen Fehler in $DATEI:" >&2
  echo "$AUSGABE" >&2
  exit 2
fi

# 2. Tests, nur wenn Vitest eingerichtet ist und Logik in src/lib betroffen ist
case "$DATEI" in
  */src/lib/*.js)
    if [ -x node_modules/.bin/vitest ]; then
      if ! AUSGABE=$(npx --no-install vitest run 2>&1); then
        echo "Tests schlagen nach der Änderung an $DATEI fehl:" >&2
        echo "$AUSGABE" | tail -40 >&2
        exit 2
      fi
    fi ;;
esac
exit 0
