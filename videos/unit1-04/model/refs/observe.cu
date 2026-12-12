#include <cstdio>
#include <cstdlib>
#include <chrono>
#include <algorithm>
#include <utility>
#define CHECK(x) do { cudaError_t e=(x); if(e) { puts(cudaGetErrorString(e)); exit(1); } } while(0)
extern "C" __global__ void vecAdd(const unsigned *A,const unsigned *B,unsigned *C,unsigned n){
  unsigned i=blockIdx.x*blockDim.x+threadIdx.x;
  if(i<n) C[i]=A[i]+B[i];
}
int main(){
  cudaDeviceProp dev; CHECK(cudaGetDeviceProperties(&dev,0));
  printf("%s, pageableMemoryAccess=%d\n",dev.name,dev.pageableMemoryAccess);
  unsigned a[12],b[12],result[12],*A,*B,*C;
  for(unsigned i=0;i<12;i++){a[i]=10+i;b[i]=20+2*i;}
  CHECK(cudaMalloc(&A,sizeof a)); CHECK(cudaMalloc(&B,sizeof b)); CHECK(cudaMalloc(&C,sizeof result));
  CHECK(cudaMemcpy(A,a,sizeof a,cudaMemcpyHostToDevice)); CHECK(cudaMemcpy(B,b,sizeof b,cudaMemcpyHostToDevice));
  for(unsigned n=8;n<=10;n+=2){
    CHECK(cudaMemset(C,0xff,sizeof result));
    unsigned threads=n==8?8:4;
    vecAdd<<<(n+threads-1)/threads,threads>>>(A,B,C,n);
    CHECK(cudaGetLastError()); CHECK(cudaDeviceSynchronize());
    if(n==10)printf("n=10 after synchronize before copy  result[9]=%08X\n",result[9]);
    CHECK(cudaMemcpy(result,C,sizeof result,cudaMemcpyDeviceToHost));
    printf("n=%u after copy result[9]=%08X (%u), guards=%08X %08X\n",n,result[9],result[9],result[10],result[11]);
    for(int i=0;i<12;i++)if(result[i]!=(i<n?a[i]+b[i]:~0u))return 2;
  }
  CHECK(cudaFree(A)); CHECK(cudaFree(B)); CHECK(cudaFree(C));
  constexpr unsigned N=4000000, K=8, bytes=N*4;
  unsigned *start,*delta,*out;
  CHECK(cudaMallocHost(&start,bytes)); CHECK(cudaMallocHost(&delta,bytes)); CHECK(cudaMallocHost(&out,bytes));
  CHECK(cudaMalloc(&A,bytes)); CHECK(cudaMalloc(&B,bytes)); CHECK(cudaMalloc(&C,bytes));
  for(unsigned i=0;i<N;++i){start[i]=10+i; delta[i]=20+2*i;}
  double samples[2][11];
  for(int r=-2;r<11;r++)for(int k=0;k<2;k++){
    bool stay=k^(r&1);
    auto t=std::chrono::steady_clock::now();
    for(int j=0;j<K;j++){
      if(!stay || !j){
        CHECK(cudaMemcpy(A,j?out:start,bytes,cudaMemcpyHostToDevice));
        CHECK(cudaMemcpy(B,delta,bytes,cudaMemcpyHostToDevice));
      }
      vecAdd<<<(N+255)/256,256>>>(A,B,C,N);
      CHECK(cudaGetLastError());
      if(!stay || j==K-1) CHECK(cudaMemcpy(out,C,bytes,cudaMemcpyDeviceToHost));
      if(stay)std::swap(A,C);
    }
    double ms=std::chrono::duration<double,std::milli>(std::chrono::steady_clock::now()-t).count();
    for(unsigned i=0;i<N;++i) if(out[i]!=start[i]+K*delta[i])return 3;
    if(r>=0){samples[stay][r]=ms; printf("%d %s %.4f ms value9=%u\n",r,stay?"resident":"roundtrip",ms,out[9]);}
  }
  for(auto &s:samples)std::sort(s,s+11);
  printf("median_ms %.4f %.4f ratio %.3f\n",samples[0][5],samples[1][5],samples[0][5]/samples[1][5]);
  CHECK(cudaFree(A));CHECK(cudaFree(B));CHECK(cudaFree(C));
  CHECK(cudaFreeHost(start));CHECK(cudaFreeHost(delta));CHECK(cudaFreeHost(out));
}