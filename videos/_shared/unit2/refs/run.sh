set -eu
cd videos/_shared/unit2/refs
tmp=$(mktemp -d)
nvcc --version > build.txt
nvcc -O2 -arch=sm_89 -Xptxas=-v probe.cu -o "$tmp/probe" 2>>build.txt
"$tmp/probe" > observed.txt
for k in choose sum exchange mapBlocks coords; do cuobjdump -sass -fun "$k" "$tmp/probe" > "$k.sass"; done
cat observed.txt
echo 'typedef unsigned vec __attribute__((vector_size(16)));
vec add4(vec a,vec b){return a+b;}
unsigned add1(unsigned a,unsigned b){return a+b;}' > vec.c
gcc -O2 -msse2 -mno-avx -c vec.c -o "$tmp/vec.o"
objdump -d -Mintel "$tmp/vec.o" > vec.txt
