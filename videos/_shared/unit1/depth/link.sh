set -eu
cd videos/_shared/unit1/depth
target=$PWD
work=$(mktemp -d)
cp kernel.cu helper.cu "$work/"
cd "$work"
nvcc -arch=sm_89 -dc kernel.cu helper.cu
if nvcc -arch=sm_89 kernel.o -o missing > missing.log 2>&1; then exit 1; fi
grep -i 'undefined' missing.log
nvcc -arch=sm_89 kernel.o helper.o -o demo
./demo > events.txt
cat events.txt
cp missing.log events.txt "$target/"
