#include <cstdio>
#include <cuda_runtime.h>
extern __device__ unsigned index_in_block();
__global__ void fill(unsigned *c){const unsigned i=index_in_block();c[i]=30+3*i;}
#define CK(x) do{cudaError_t s=(x); if(s!=cudaSuccess){puts(cudaGetErrorString(s));return 1;}}while(0)
int main(){
 cudaStream_t calc,copy;
 cudaEvent_t done;
 unsigned *c,*r;
 CK(cudaMalloc(&c,40));CK(cudaMallocHost(&r,40));
 CK(cudaStreamCreateWithFlags(&calc,cudaStreamNonBlocking));
 CK(cudaStreamCreateWithFlags(&copy,cudaStreamNonBlocking));
 CK(cudaEventCreateWithFlags(&done,cudaEventDisableTiming));
 fill<<<1,10,0,calc>>>(c); CK(cudaGetLastError());
 CK(cudaEventRecord(done,calc));
 CK(cudaStreamWaitEvent(copy,done,0));
 CK(cudaMemcpyAsync(r,c,40,cudaMemcpyDeviceToHost,copy));
 CK(cudaStreamSynchronize(copy));
 for(int i=0;i<10;i++){if(r[i]!=30+3*i)return 2;printf("%u ",r[i]);}puts("");
 CK(cudaEventDestroy(done));CK(cudaStreamDestroy(calc));CK(cudaStreamDestroy(copy));
 CK(cudaFree(c));CK(cudaFreeHost(r));
}
