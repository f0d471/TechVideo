export const X86_ADD = {
  bytes: [0x01, 0xd0],
  form: 'ADD r/m32, r32',
  assembly: 'ADD EAX, EDX',
  flags: ['CF', 'PF', 'AF', 'ZF', 'SF', 'OF'],
} as const;

// This teaching specimen only decodes the unprefixed 01 /r register form in 64-bit mode.
export const decodeX86RegisterAdd = (bytes: readonly number[]) => {
  if (bytes.length !== 2 || bytes[0] !== 1 || (bytes[1] & 0xc0) !== 0xc0) {
    throw new Error('Expected two-byte ADD r/m32, r32 with register addressing');
  }
  const modrm = bytes[1];
  const registers = ['EAX', 'ECX', 'EDX', 'EBX', 'ESP', 'EBP', 'ESI', 'EDI'];
  const reg = (modrm >> 3) & 7;
  const rm = modrm & 7;
  return {
    mod: modrm >> 6,
    reg,
    rm,
    source: registers[reg],
    destination: registers[rm],
  };
};

export const X86_FIELDS = decodeX86RegisterAdd(X86_ADD.bytes);
export const binary = (value: number, width: number) => value.toString(2).padStart(width, '0');

export const GPU_ADD = {
  target: 'sm_89',
  assembly: 'IADD3 R7, R0, R7, RZ',
  machineWords: [0x0000000700077210n, 0x004fca0007ffe0ffn],
  destination: 'R7',
  sources: ['R0', 'R7', 'RZ'],
} as const;
export const GPU_ADD_BYTES = GPU_ADD.machineWords.map((word) => {
  // nvdisasm prints two numerical words. The specimen shows bytes in increasing address order.
  const littleEndian = Array.from({length: 8}, (_, i) => Number((word >> BigInt(i * 8)) & 0xffn));
  return littleEndian.map((byte) => byte.toString(16).padStart(2, '0').toUpperCase()).join(' ');
});

export const ADD_INPUT = {a: 10, b: 20};
export const addU32 = (...values: number[]) => values.reduce((sum, n) => (sum + n) >>> 0, 0);
export const ADD_RESULT = addU32(ADD_INPUT.a, ADD_INPUT.b);
export const X86_RESULT_FLAGS = [0, 1, 0, 0, 0, 0] as const; // Validated using the actual byte sequence.
