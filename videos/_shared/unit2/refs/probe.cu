#include <cuda_runtime.h>
#include <cstdio>
#include <algorithm>
#include <set>
#define CK(f) do{cudaError_t e=(f);if(e!=cudaSuccess){puts(cudaGetErrorString(e));return 1;}}while(0)
extern "C" __global__ void mapBlocks(unsigned *out){
 if(!threadIdx.x){unsigned sm;asm volatile("mov.u32 %0, %%smid;":"=r"(sm));out[blockIdx.x]=sm;}
}
extern "C" __global__ void coords(unsigned *out){
 int t=threadIdx.y*blockDim.x+threadIdx.x;unsigned lane;
 asm volatile("mov.u32 %0, %%laneid;":"=r"(lane));out[t]=lane;
}
extern "C" __global__ void choose(unsigned *out,unsigned *a,int mode){
 unsigned t=threadIdx.x;
 bool take=mode==0?t<32:mode==1?t%2==0:t<10;
 unsigned mask=__ballot_sync(0xffffffff,take);
 unsigned x=a[t];
 out[t]=take?x+20:x*3;
 out[t+64]=mask;
}
extern "C" __global__ void exchange(unsigned *out){
 unsigned i=threadIdx.x;
 unsigned v=10+i;
 for(int k=16;k;k>>=1)v+=__shfl_down_sync(0xffffffff,v,k);
 out[i]=v;
}
extern "C" __global__ void sum(unsigned *out,unsigned *a,unsigned *b){
 int i=blockIdx.x*blockDim.x+threadIdx.x;
 out[i]=a[i]+b[i];
}
int main(){
 cudaDeviceProp p; CK(cudaGetDeviceProperties(&p,0));
 printf("%s sm_%d%d SM=%d warp=%d maxThreadSM=%d regsSM=%d sharedSM=%zu maxBlockSM=%d\n",p.name,p.major,p.minor,p.multiProcessorCount,p.warpSize,p.maxThreadsPerMultiProcessor,p.regsPerMultiprocessor,p.sharedMemPerMultiprocessor,p.maxBlocksPerMultiProcessor);
 unsigned *out,*a,*b,h[256],x[256],y[256];
 for(int i=0;i<256;i++){x[i]=10+i;y[i]=20+2*i;}
 CK(cudaMalloc(&a,sizeof x));CK(cudaMalloc(&b,sizeof y));CK(cudaMalloc(&out,sizeof h));
 CK(cudaMemcpy(a,x,sizeof x,cudaMemcpyHostToDevice)); CK(cudaMemcpy(b,y,sizeof y,cudaMemcpyHostToDevice));
 for(int j=0;j<3;j++){
 mapBlocks<<<128,128>>>(out); CK(cudaMemcpy(h,out,512,cudaMemcpyDeviceToHost));
 std::set<unsigned> seen(h,h+128);
 printf("run %d unique %zu\n",j,seen.size());for(int i=0;i<128;i++)printf("%u%c",h[i],i==127?'\n':' ');
 }
 coords<<<1,dim3(20,4)>>>(out); CK(cudaMemcpy(h,out,320,cudaMemcpyDeviceToHost));
 for(int i=0;i<80;i++){if(h[i]!=i%32)return 2;printf("%u%c",h[i],i%20==19?'\n':' ');}
 cudaFuncAttributes f; CK(cudaFuncGetAttributes(&f,sum));printf("sum regs=%d static=%zu local=%zu\n",f.numRegs,f.sharedSizeBytes,f.localSizeBytes);
 for(int n:{32,48,64,128,256,512})for(int sm:{0,16384,32768,49152}){
 int active; CK(cudaOccupancyMaxActiveBlocksPerMultiprocessor(&active,sum,n,sm));
 printf("budget %d %d %d %d\n",n,sm,active,active*((n+31)/32));}
 for(int m=0;m<3;m++){
 choose<<<1,64>>>(out,a,m); CK(cudaMemcpy(h,out,512,cudaMemcpyDeviceToHost));
 for(int i=0;i<64;i++){bool t=m==0?i<32:m==1?i%2==0:i<10;if(h[i]!=(t?x[i]+20:x[i]*3))return 3;}
 printf("vote %d %08X %08X sample %u %u\n",m,h[64],h[96],h[0],h[1]);
 }
 exchange<<<1,32>>>(out);CK(cudaMemcpy(h,out,128,cudaMemcpyDeviceToHost));
 printf("reduce %u\n",h[0]);if(h[0]!=816)return 4;
 sum<<<1,256>>>(out,a,b);CK(cudaMemcpy(h,out,sizeof h,cudaMemcpyDeviceToHost));
 for(int i=0;i<256;i++)if(h[i]!=x[i]+y[i])return 5;
 printf("sum[9]=%u\n",h[9]); CK(cudaFree(out));CK(cudaFree(a));CK(cudaFree(b));
}
