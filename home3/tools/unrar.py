import ctypes, sys, os
la = ctypes.CDLL('/usr/lib/aarch64-linux-gnu/libarchive.so.13')
la.archive_read_new.restype = ctypes.c_void_p
la.archive_entry_pathname.restype = ctypes.c_char_p
la.archive_entry_pathname.argtypes = [ctypes.c_void_p]
la.archive_entry_size.restype = ctypes.c_int64
la.archive_entry_size.argtypes = [ctypes.c_void_p]
la.archive_error_string.restype = ctypes.c_char_p
la.archive_error_string.argtypes = [ctypes.c_void_p]
for f in ['archive_read_support_format_all','archive_read_support_filter_all']:
    getattr(la,f).argtypes=[ctypes.c_void_p]
la.archive_read_open_filename.argtypes=[ctypes.c_void_p,ctypes.c_char_p,ctypes.c_size_t]
la.archive_read_next_header.argtypes=[ctypes.c_void_p,ctypes.POINTER(ctypes.c_void_p)]
la.archive_read_data.argtypes=[ctypes.c_void_p,ctypes.c_void_p,ctypes.c_size_t]
la.archive_read_data.restype=ctypes.c_ssize_t
src, out = sys.argv[1], sys.argv[2]
listonly = len(sys.argv) > 3 and sys.argv[3] == 'list'
a = la.archive_read_new()
la.archive_read_support_format_all(a); la.archive_read_support_filter_all(a)
r = la.archive_read_open_filename(a, src.encode(), 1 << 16)
if r != 0: print('open err', la.archive_error_string(a)); sys.exit(1)
e = ctypes.c_void_p()
buf = ctypes.create_string_buffer(1 << 20)
while True:
    r = la.archive_read_next_header(a, ctypes.byref(e))
    if r == 1: break
    if r < 0: print('hdr err', r, la.archive_error_string(a)); break
    name = la.archive_entry_pathname(e).decode('utf-8', 'replace')
    size = la.archive_entry_size(e)
    print(f'{size:>12} {name}')
    if listonly or name.endswith("/") or size == 0: continue
    safe = os.path.normpath(name).lstrip('/').replace('..', '_')
    p = os.path.join(out, safe); os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'wb') as fo:
        while True:
            n = la.archive_read_data(a, buf, len(buf))
            if n == 0: break
            if n < 0: print('data err', la.archive_error_string(a)); break
            fo.write(buf.raw[:n])
