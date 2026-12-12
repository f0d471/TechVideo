#include <cstdio>
__host__ void hello_cpu() { printf("Hello from CPU\n"); }
__device__ unsigned local_id() { return threadIdx.x; }
__global__ void hello_gpu() { printf("GPU %u\n", local_id()); }
int main(int argc, char**) {
    hello_cpu();
    hello_gpu<<<1, 4>>>();
    if (cudaGetLastError() != cudaSuccess) return 1;
    if (argc > 1) return cudaDeviceSynchronize() == cudaSuccess ? 0 : 2;
    return 0;
}
