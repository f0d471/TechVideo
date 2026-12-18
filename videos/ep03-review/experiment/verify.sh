set -eu
cd "$(dirname "$0")"
d=$(mktemp -d)
trap 'rm -f "$d"/{add.s,main.o,add.o,run}; rmdir "$d"' EXIT
g++ --version
g++ -E -P add.cpp
g++ -S -masm=intel -O0 add.cpp -o "$d/add.s"
cat "$d/add.s"
g++ -c "$d/add.s" -o "$d/add.o"
g++ -O0 -c main.cpp -o "$d/main.o"
objdump -drC -Mintel "$d/main.o" "$d/add.o"
g++ "$d/main.o" "$d/add.o" -o "$d/run"
objdump -dC -Mintel "$d/run" | grep -A12 '<main>:'
"$d/run"
