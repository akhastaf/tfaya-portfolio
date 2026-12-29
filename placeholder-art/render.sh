#!/bin/zsh
# usage: ./render.sh scene[:WxH] ...   paints scenes to PNG in $OUT (default ./png), three at a time
cd "${0:A:h}"; OUT="${OUT:-$PWD/png}"; mkdir -p "$OUT"
CH=$(ls -d ~/.cache/puppeteer/chrome-headless-shell/*/*/chrome-headless-shell 2>/dev/null | tail -1); [[ -x $CH ]] || CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
one(){ local n=$1 wh; wh=$(node -e 'const fs=require("fs"),vm=require("vm");const c={};vm.createContext(c);vm.runInContext(fs.readFileSync("paint.js","utf8").split("// --- cast")[0]+"\nconst INK=0;"+fs.readFileSync("scenes.js","utf8")+";this.S=SCENES",c);const s=c.S[process.argv[1]];console.log(s.w+","+s.h)' "$n")
  "$CH" --headless --disable-gpu --allow-file-access-from-files --hide-scrollbars --force-device-scale-factor=1 --default-background-color=00000000 --timeout=40000 --window-size=$wh --screenshot="$OUT/$n.png" "file://$PWD/paint.html#$n" >/dev/null 2>"$OUT/$n.log" || { echo "FAILED $n"; cat "$OUT/$n.log"; }; grep -h "Uncaught" "$OUT/$n.log" && echo "FAILED $n"; echo "$n $wh"; }
i=0; for s in "$@"; do one $s & (( ++i % 3 == 0 )) && wait; done; wait
