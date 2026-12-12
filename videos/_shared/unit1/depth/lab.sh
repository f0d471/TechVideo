set -eu
cd videos/_shared/unit1/depth
tmp=$(mktemp -d)
nvcc --version > device.txt
nvidia-smi --query-gpu=name,driver_version --format=csv >> device.txt
nvcc -O2 -arch=sm_89 scan.cu -o "$tmp/scan"
"$tmp/scan" > samples.txt
grep median samples.txt
for target in sm_89 compute_89 sm_89,compute_89; do
 nvcc -O2 -gencode "arch=compute_89,code=[$target]" ../../../unit1-03/model/refs/full/hello.cu -o "$tmp/hello"
 echo "$target" >> "$tmp/images"
 stat -c %s "$tmp/hello" >> "$tmp/images"
 cuobjdump -lelf "$tmp/hello" >> "$tmp/images" 2>&1 || true
 cuobjdump -lptx "$tmp/hello" >> "$tmp/images" 2>&1 || true
 "$tmp/hello" sync >> "$tmp/images"
done
cp "$tmp/images" images.txt
cat images.txt
echo '#include <stdio.h>
int main(void){puts("GPU");return 0;}' >symbol.c
gcc -O0 -c symbol.c -o "$tmp/a.o"
{ gcc --version | head -1; nm "$tmp/a.o"; objdump -dr -Mintel "$tmp/a.o"; objdump -s -j .rodata "$tmp/a.o"; } > link.txt
