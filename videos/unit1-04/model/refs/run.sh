#!/bin/bash
set -eu
cd "$(dirname "$0")"
work=$(mktemp -d)
nvcc --version
nvidia-smi --query-gpu=name,driver_version --format=csv
nvcc -arch=sm_89 -O2 observe.cu -o "$work/observe"
cuobjdump -sass "$work/observe" > observed.sass.txt
"$work/observe"