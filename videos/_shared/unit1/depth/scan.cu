#include <cuda_runtime.h>
#include <cstdio>
#include <algorithm>
#include <chrono>
#include <vector>
#define CHECK(f) do{auto e=(f);if(e!=cudaSuccess){puts(cudaGetErrorString(e));return 1;}}while(0)
__global__ void step(unsigned*a,unsigned*b,unsigned*c,int n){
 int i=blockIdx.x*blockDim.x+threadIdx.x;
 if(i<n)c[i]=a[i]+b[i];
}
int main(){
 constexpr int M=4000000;
 unsigned *h,*d,*r,*a,*b,*c;
 for(auto p:{&h,&d,&r})CHECK(cudaMallocHost(p,M*4));
 for(auto p:{&a,&b,&c})CHECK(cudaMalloc(p,M*4));
 for(int i=0;i<M;i++){h[i]=10+i;d[i]=20+2*i;}
 for(int n:{40000,4000000})for(int k:{1,4,8}){
 std::vector<double> time[3];
 for(int run=0;run<13;run++)for(int j=0;j<3;j++){
 int mode=(run+j)%3;
 auto start=std::chrono::steady_clock::now();
 for(int t=0;t<k;t++){
 if(t==0||mode!=2)CHECK(cudaMemcpy(a,t?r:h,4*n,cudaMemcpyHostToDevice));
 if(t==0||mode==0)CHECK(cudaMemcpy(b,d,4*n,cudaMemcpyHostToDevice));
 step<<<(n+255)/256,256>>>(a,b,c,n);
 CHECK(cudaGetLastError());
 if(t==k-1||mode!=2)CHECK(cudaMemcpy(r,c,4*n,cudaMemcpyDeviceToHost));
 if(mode==2)std::swap(a,c);
 }
 double ms=std::chrono::duration<double,std::milli>(std::chrono::steady_clock::now()-start).count();
 for(int i=0;i<n;i++)if(r[i]!=h[i]+k*d[i])return 2;
 if(run>=2){time[mode].push_back(ms);printf("sample %d %d %d %d %.6f %u\n",n,k,mode,run-2,ms,r[9]);}
 }
 for(int p=0;p<3;p++){std::sort(time[p].begin(),time[p].end());printf("median %d %d %d %.6f\n",n,k,p,time[p][5]);}
 }
 for(auto p:{h,d,r})CHECK(cudaFreeHost(p));
 for(auto p:{a,b,c})CHECK(cudaFree(p));
}
