# Remove the empty 'free' padding atom from .m4a files and fix the chunk offsets that point into 'mdat'.
import struct, sys, os
def atoms(d, start, end):
    i = start
    while i + 8 <= end:
        sz, t = struct.unpack('>I4s', d[i:i+8]); yield i, sz, t; i += sz
def slim(path):
    d = bytearray(open(path, 'rb').read()); top = list(atoms(d, 0, len(d)))
    free = [(i, sz) for i, sz, t in top if t == b'free']; mdat = [i for i, sz, t in top if t == b'mdat']
    if not free or not mdat: return 0
    shift = sum(sz for i, sz in free if i < mdat[0])
    def walk(s, e):
        for i, sz, t in atoms(d, s, e):
            if t in (b'moov', b'trak', b'mdia', b'minf', b'stbl'): walk(i + 8, i + sz)
            elif t == b'stco':
                n = struct.unpack('>I', d[i+12:i+16])[0]
                for k in range(n):
                    o = i + 16 + 4 * k; d[o:o+4] = struct.pack('>I', struct.unpack('>I', d[o:o+4])[0] - shift)
            elif t == b'co64': raise SystemExit('co64 not handled')
    for i, sz, t in top:
        if t == b'moov': walk(i + 8, i + sz)
    for i, sz in sorted(free, reverse=True): del d[i:i+sz]
    open(path, 'wb').write(d); return shift
saved = sum(slim(os.path.join(sys.argv[1], f)) for f in os.listdir(sys.argv[1]) if f.endswith('.m4a'))
print(f'removed {saved/1e6:.1f} MB of padding')
