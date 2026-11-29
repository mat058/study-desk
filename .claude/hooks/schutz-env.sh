#!/bin/bash
# PreToolUse-Hook: verhindert, dass der Agent .env (Secrets) liest, ändert oder per Shell ausgibt.
# .env.example ist erlaubt. Exit 2 = Aufruf blockieren, Text auf stderr geht als Begründung an den Agent.
EINGABE=$(cat)
TREFFER=$(printf '%s' "$EINGABE" | node -e '
let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{
  let j={};try{j=JSON.parse(s)}catch{}
  const t=j.tool_input||{};
  const pfad=String(t.file_path||"");
  const befehl=String(t.command||"");
  const istEnv=/(^|\/)\.env(\.(?!example$)[\w.-]+)?$/.test(pfad);
  const befehlEnv=/(^|[\s\/"\x27=])\.env(?!\.example)(\b|$)/.test(befehl);
  console.log(istEnv||befehlEnv?"ja":"nein");
});')
if [ "$TREFFER" = "ja" ]; then
  echo "Blockiert: .env enthält Secrets (DB_URI) und darf vom Agent nicht gelesen, geändert oder ausgegeben werden. Nutze .env.example oder frag Matteo." >&2
  exit 2
fi
exit 0
