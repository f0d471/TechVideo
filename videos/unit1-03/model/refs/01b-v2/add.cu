extern "C" __global__ void add_gpu(const volatile unsigned *input, unsigned *out) {
    unsigned a = input[0];
    unsigned b = input[1];
    *out = a + b;
}
