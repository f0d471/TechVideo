"""Launch add_gpu from the supplied CUBIN once on device 0 using the CUDA Driver API."""

import ctypes as ct
import sys
from pathlib import Path

driver = ct.CDLL("libcuda.so.1")


def call(name, *args):
    status = getattr(driver, name)(*args)
    if status:
        raise RuntimeError(f"{name} failed: CUDA driver error {status}")


def main(cubin):
    device = ct.c_int()
    context, module, kernel = ct.c_void_p(), ct.c_void_p(), ct.c_void_p()
    pointer_in, pointer_out = ct.c_uint64(), ct.c_uint64()
    call("cuInit", 0)
    call("cuDeviceGet", ct.byref(device), 0)
    name = ct.create_string_buffer(128)
    call("cuDeviceGetName", name, len(name), device)
    call("cuDevicePrimaryCtxRetain", ct.byref(context), device)
    call("cuCtxSetCurrent", context)
    try:
        call("cuModuleLoad", ct.byref(module), str(cubin.resolve()).encode())
        call("cuModuleGetFunction", ct.byref(kernel), module, b"add_gpu")
        call("cuMemAlloc_v2", ct.byref(pointer_in), ct.c_size_t(8))
        call("cuMemAlloc_v2", ct.byref(pointer_out), ct.c_size_t(4))
        inputs = (ct.c_uint32 * 2)(10, 20)
        result = ct.c_uint32()
        call("cuMemcpyHtoD_v2", pointer_in, inputs, ct.c_size_t(8))
        args = (ct.c_void_p * 2)(ct.addressof(pointer_in), ct.addressof(pointer_out))
        call("cuLaunchKernel", kernel, 1, 1, 1, 1, 1, 1, 0, None, args, None)
        call("cuCtxSynchronize")
        call("cuMemcpyDtoH_v2", ct.byref(result), pointer_out, ct.c_size_t(4))
        print(f"{name.value.decode()}: add_gpu(10,20)={result.value}")
        assert result.value == 30
    finally:
        if pointer_out:
            call("cuMemFree_v2", pointer_out)
        if pointer_in:
            call("cuMemFree_v2", pointer_in)
        if module:
            call("cuModuleUnload", module)
        call("cuDevicePrimaryCtxRelease_v2", device)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
