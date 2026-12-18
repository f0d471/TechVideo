"""Run from the repository root on x86-64 Linux / WSL. No network or toolkit required."""
import ctypes as ct
import hashlib
import runpy
import subprocess
import tempfile
from pathlib import Path

refs = Path("videos/unit1-03/model/refs")
old = refs / "01b-v2"
with tempfile.TemporaryDirectory() as d:
    exe = d + "/add"
    subprocess.run(["gcc", "-O0", "-mno-red-zone", old / "observe-x86.c", old / "add.c", "-o", exe], check=True)
    subprocess.run([exe], check=True)
    check = r"""
#include <stdio.h>
#include <assert.h>
int main(void) {
    for(unsigned i=0;i<2;++i) {
        unsigned input=i?0x7fffffff:0xffffffff, result=input;
        unsigned char carry,zero,overflow;
        __asm__ volatile("addl $1, %0" : "+r"(result), "=@ccc"(carry), "=@ccz"(zero), "=@cco"(overflow));
        assert(result==(i?0x80000000:0) && carry==!i && zero==!i && overflow==i);
        printf("%08X + 1 = %08X CF=%d ZF=%d OF=%d\n",input,result,carry,zero,overflow);
    }
    unsigned a=10,d=20;
    __asm__ volatile(".byte 0x01,0xc2" : "+d"(d) : "a"(a) : "cc");
    printf("01 C2: EAX=%u EDX=%u\n", a,d);
    assert(a==10 && d==30);
    a=19; d=38;
    __asm__ volatile(".byte 0x01,0xd0" : "+a"(a) : "d"(d) : "cc");
    printf("01 D0: EAX=%u EDX=%u\n", a,d);
    assert(a==57 && d==38);
}"""
    subprocess.run(["gcc","-x","c","-","-o",exe], input=check, text=True, check=True)
    subprocess.run([exe], check=True)

helper = runpy.run_path(str(old / "observe-gpu.py"))
call = helper["call"]
binary = old / "add.sm89.cubin"
print("cubin",hashlib.sha256(binary.read_bytes()).hexdigest())
helper["main"](binary)
source=(refs / "full/vector.ptx.txt").read_bytes()
ptx=source[source.index(b".version"):].strip()
print("driver JIT",hashlib.sha256(ptx).hexdigest())
ctx,mod,fn = ct.c_void_p(),ct.c_void_p(),ct.c_void_p()
device=ct.c_int()
call("cuDeviceGet",ct.byref(device),0)
call("cuDevicePrimaryCtxRetain",ct.byref(ctx),device)
vectors=[ct.c_uint64() for _ in range(3)]
try:
    call("cuCtxSetCurrent",ctx)
    call("cuModuleLoadData",ct.byref(mod),ct.c_char_p(ptx))
    call("cuModuleGetFunction",ct.byref(fn),mod,b"vecAdd")
    size=ct.c_size_t(48)
    for p in vectors:
        call("cuMemAlloc_v2",ct.byref(p),size)
    array=ct.c_uint32*12
    for p,b in zip(vectors,[array(*range(10,22)),array(*range(20,44,2))]):
        call("cuMemcpyHtoD_v2",p,b,size)
    out=array()
    for n,w in [(8,8),(10,4)]:
        length=ct.c_uint32(n)
        call("cuMemsetD8_v2",vectors[2],255,size)
        args=(ct.c_void_p*4)(*[ct.addressof(v) for v in [*vectors,length]])
        call("cuLaunchKernel",fn,(n+w-1)//w,1,1,w,1,1,0,None,args,None)
        call("cuCtxSynchronize")
        if n==10:
            print("before D2H %08X"%out[9])
            assert out[9]==0xffffffff
            for k in range(36,41):
                sample=array(*out)
                call("cuMemcpyDtoH_v2",sample,vectors[2],ct.c_size_t(k))
                print("D2H %d B: %08X"%(k,sample[9]))
                expected=int.from_bytes((57).to_bytes(4,'little')[:k-36]+bytes([255])*(40-k),'little')
                assert sample[9]==expected
        call("cuMemcpyDtoH_v2",out,vectors[2],size)
        print(n,"elements",list(out))
        assert list(out)==[30+3*i if i<n else 0xffffffff for i in range(12)]
finally:
    for p in vectors:
        if p.value:
            call("cuMemFree_v2",p)
    if mod:
        call("cuModuleUnload",mod)
    call("cuDevicePrimaryCtxRelease_v2",device)
