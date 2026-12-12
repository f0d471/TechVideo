#!/bin/bash
set -euxo pipefail
work=$(mktemp -d)
nvcc --version
cuobjdump --version
nvidia-smi --query-gpu=name,driver_version --format=csv
nvcc -O2 -arch=sm_89 hello.cu -o "$work/hello"
cuobjdump -lelf "$work/hello" > hello-images.txt
cuobjdump -lptx "$work/hello" >> hello-images.txt
"$work/hello" > direct.txt
"$work/hello" sync > sync.txt
nvcc -O2 -arch=sm_89 vector.cu -o "$work/vector"
cuobjdump -sass -fun vecAdd "$work/vector" > vector.sass.txt
cuobjdump -ptx "$work/vector" > vector.ptx.txt
"$work/vector" > result.txt
cat direct.txt sync.txt result.txt
