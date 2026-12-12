#include <assert.h>
#include <inttypes.h>
#include <stdint.h>
#include <stdio.h>

unsigned add_cpu(unsigned a, unsigned b);

int main(void) {
    uint64_t rax = UINT64_C(0xaaaaaaaa0000000a);
    uint64_t flags;
    uint32_t edx = 20;

    // Execute the exact two bytes from the disassembled function.
    __asm__ volatile(".byte 0x01, 0xd0\n\tpushfq\n\tpop %1"
                     : "+a"(rax), "=r"(flags) : "d"(edx) : "cc");
    const unsigned mask = 1u | 4u | 16u | 64u | 128u | 2048u;
    printf("add_cpu(10,20)=%u\n", add_cpu(10, 20));
    printf("RAX=0x%016" PRIx64 ", arithmetic flags mask=0x%03" PRIx64 "\n", rax, flags & mask);
    assert(add_cpu(10, 20) == 30 && rax == 30 && (flags & mask) == 0x4);
}
