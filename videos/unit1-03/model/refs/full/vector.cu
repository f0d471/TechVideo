#include <cstdio>
extern "C" __global__ void vecAdd(const unsigned *A, const unsigned *B, unsigned *C, unsigned n) {
    unsigned i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i < n) C[i] = A[i] + B[i];
}
#define CHECK(x) do { cudaError_t e=(x); if(e) { puts(cudaGetErrorString(e)); return 1; } } while(0)
int main() {
    int access, limit;
    CHECK(cudaDeviceGetAttribute(&access,cudaDevAttrPageableMemoryAccess,0));
    CHECK(cudaDeviceGetAttribute(&limit,cudaDevAttrMaxThreadsPerBlock,0));
    printf("pageableMemoryAccess=%d maxThreadsPerBlock=%d\n",access,limit);
    unsigned hA[12], hB[12], result[12], *A, *B, *C;
    for (unsigned i=0;i<12;++i) { hA[i]=10+i; hB[i]=20+2*i; }
    CHECK(cudaMalloc(&A,sizeof hA));
    CHECK(cudaMalloc(&B,sizeof hB));
    CHECK(cudaMalloc(&C,sizeof result));
    CHECK(cudaMemcpy(A,hA,sizeof hA,cudaMemcpyHostToDevice));
    CHECK(cudaMemcpy(B,hB,sizeof hB,cudaMemcpyHostToDevice));
    for(unsigned n=8;n<=10;n+=2) {
        CHECK(cudaMemset(C,0xff,sizeof result));
        unsigned threads=n==8?8:4;
        vecAdd<<<(n+threads-1)/threads,threads>>>(A,B,C,n);
        CHECK(cudaGetLastError());
        CHECK(cudaDeviceSynchronize());
        CHECK(cudaMemcpy(result,C,sizeof result,cudaMemcpyDeviceToHost));
        printf("n=%u B=%u C =", n, threads);
        for(unsigned i=0;i<12;++i) {
            if (result[i]!=(i<n ? hA[i]+hB[i] : ~0u)) return 2;
            if (i<n) printf(" %u",result[i]); else printf(" %08X",result[i]);
        }
        puts("");
    }
    CHECK(cudaFree(A)); CHECK(cudaFree(B)); CHECK(cudaFree(C));
}
