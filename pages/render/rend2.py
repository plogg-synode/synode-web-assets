# rend2.py geo.json out.webp key=val...  (yaw pitch ex style=shaded|drawing tint=a:.5,b:.4 xray=a,b w h fit zoom shadow=1 q)
import sys, json, struct, subprocess, os, numpy as np
from PIL import Image, ImageFilter
RAST = os.environ.get('RAST', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rast2'))
def render(geo, out, **o):
    d = geo if isinstance(geo, dict) else json.load(open(geo))
    yaw = float(o.get('yaw', 0.7)); pitch = float(o.get('pitch', 0.3)); exT = float(o.get('ex', 0)); style = o.get('style', 'shaded')
    tint = o.get('tint') or {}; xray = set(o.get('xray') or []); hide = set(o.get('hide') or [])
    W, H = int(o.get('w', 1200)), int(o.get('h', 800)); SS = int(o.get('ss', 3)); FIT = float(o.get('fit', 0.9)); ZOOM = float(o.get('zoom', 1))
    line_col = np.array([0.039, 0.353, 0.314]) if style == 'drawing' else np.array([0.055, 0.1, 0.105])
    MINT = np.array([0.18, 0.83, 0.71])
    # bounds of visible, exploded geometry
    allp = []
    for p in d['parts']:
        if p['id'] in hide: continue
        off = np.array(p['ex']) * exT
        for g in p['geos']:
            if g['p']: allp.append(np.array(g['p']).reshape(-1, 3) + off)
    P_all = np.concatenate(allp); mn = P_all.min(0); mx = P_all.max(0); cen = (mn + mx) / 2; R = np.linalg.norm(mx - mn) / 2
    floor = mn[1]
    fov = 0.62; asp = W / H
    dist = R / np.sin(fov / 2)
    eye = cen + dist * np.array([np.sin(yaw) * np.cos(pitch), np.sin(pitch), np.cos(yaw) * np.cos(pitch)])
    z = (eye - cen) / np.linalg.norm(eye - cen); x = np.cross([0, 1, 0], z); x /= np.linalg.norm(x); y = np.cross(z, x); f = 1 / np.tan(fov / 2)
    sx = float(o.get('shift', 0)); sy = float(o.get('shiftY', 0))
    # auto-fit: scale distance and recentre so the projected model fills FIT of the frame in both directions
    for _ in range(3):
        r = P_all - eye; cx = r @ x; cy = r @ y; cz = -(r @ z)
        nx = cx / cz * f / asp; ny = cy / cz * f
        ex_ = max(nx.max() - nx.min(), 1e-6) / 2; ey_ = max(ny.max() - ny.min(), 1e-6) / 2
        k = max(ex_, ey_ * 1.0) / FIT
        mxn = (nx.max() + nx.min()) / 2; myn = (ny.max() + ny.min()) / 2
        tgt = cen + x * (mxn * cz.mean() * asp / f) + y * (myn * cz.mean() / f)
        cen = tgt; dist = dist * k
        eye = cen + dist * np.array([np.sin(yaw) * np.cos(pitch), np.sin(pitch), np.cos(yaw) * np.cos(pitch)])
        z = (eye - cen) / np.linalg.norm(eye - cen); x = np.cross([0, 1, 0], z); x /= np.linalg.norm(x); y = np.cross(z, x)
    dist *= ZOOM; eye = cen + dist * np.array([np.sin(yaw) * np.cos(pitch), np.sin(pitch), np.cos(yaw) * np.cos(pitch)])
    def proj(P):
        r = P - eye; cx = r @ x; cy = r @ y; cz = -(r @ z)
        return np.c_[((cx / cz * f / asp + sx) * 0.5 + 0.5) * W * SS, (1 - (cy / cz * f * 0.5 + 0.5 + sy)) * H * SS, cz]
    L1 = np.array([-.45, .85, .55]); L1 /= np.linalg.norm(L1); L2 = np.array([.75, .35, -.35]); L2 /= np.linalg.norm(L2); L3 = np.array([.2, .25, 1.]); L3 /= np.linalg.norm(L3)
    tris = []; lines = []; shadow = []
    for pid, p in enumerate(d['parts']):
        if p['id'] in hide: continue
        off = np.array(p['ex']) * exT; ta = float(tint.get(p['id'], 0)); xr = p['id'] in xray
        for g in p['geos']:
            P = np.array(g['p']).reshape(-1, 3) + off; N = np.array(g['n']).reshape(-1, 3); I = np.array(g['i'], int).reshape(-1, 3)
            m = d['mats'].get(g['m']) or {'c': [0.9, 0.9, 0.9]}; c = np.array(m['c'], float); a = m.get('a', 1.0); met = m.get('m', 0)
            if ta: c = c * (1 - ta) + MINT * ta
            if len(I):
                n = N[I].mean(1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
                V = P[I]; vd = eye - V.mean(1); vd /= np.linalg.norm(vd, axis=1, keepdims=True)
                n = np.where((np.einsum('ij,ij->i', n, vd) < 0)[:, None], -n, n)
                hemi = .5 + .5 * n[:, 1]; amb = (0.74 + 0.26 * hemi) * 0.5
                dif = amb + np.clip(n @ L1, 0, 1) * .5 + np.clip(n @ L2, 0, 1) * .16 + np.clip(n @ L3, 0, 1) * .14
                h = L1[None, :] + vd; h /= np.linalg.norm(h, axis=1, keepdims=True); sp = np.clip(np.einsum('ij,ij->i', n, h), 0, 1) ** (90 - 76 * m.get('r', 0.5))
                fr = (1 - np.clip(np.einsum('ij,ij->i', n, vd), 0, 1)) ** 3
                col = c[None, :] * dif[:, None] * (1 - met * .4) + sp[:, None] * (0.22 + 0.33 * met) + fr[:, None] * 0.08
                if style == 'drawing': col = col * 0 + (0.985 if not ta else 1.0) * (np.ones(3) * (1 - ta * 0.6) + MINT * ta * 0.6)
                aa = a
                if xr: col = col * 0.25 + 0.75 * 0.975; aa = 0.08
                S = proj(V.reshape(-1, 3)).reshape(-1, 3, 3)
                tris.append(np.c_[S.reshape(-1, 9), col, np.full(len(I), aa), np.full(len(I), pid if not xr else -2)])
                if not xr and a >= 0.99:
                    Vs = V.reshape(-1, 3).copy(); Vs[:, 1] = floor
                    shadow.append(proj(Vs).reshape(-1, 9))
            E = np.array(g['e']).reshape(-1, 6)
            if len(E):
                E = E.copy(); E[:, 0:3] += off; E[:, 3:6] += off
                Q = np.c_[proj(E[:, 0:3]), proj(E[:, 3:6])]
                al = (0.38 if style == 'shaded' else 0.75) * (0.2 if xr else 1)
                lines.append(np.c_[Q, np.tile(line_col, (len(E), 1)), np.full(len(E), al)])
    WW, HH = W * SS, H * SS
    def rast(T, Lw):
        fn = '/tmp/r2_in.bin'; fo = '/tmp/r2_out.bin'
        with open(fn, 'wb') as fh:
            fh.write(struct.pack('<ii', len(T), len(Lw))); fh.write(T.astype(np.float32).tobytes()); fh.write(Lw.astype(np.float32).tobytes())
        subprocess.run([RAST, fn, str(WW), str(HH), fo], check=True)
        B = np.fromfile(fo, np.float32); n = WW * HH
        Rr = B[:n * 3].reshape(HH, WW, 3); Aa = B[n * 3:n * 4].reshape(HH, WW); Zz = B[n * 4:n * 5].reshape(HH, WW); Ii = B[n * 5:].view(np.int32).reshape(HH, WW)
        return Rr, Aa, Zz, Ii
    T = np.concatenate(tris); Lw = np.concatenate(lines) if lines else np.zeros((0, 10))
    Rr, Aa, Zz, Ii = rast(T, Lw)
    # silhouettes / part boundaries from id + depth
    edge = np.zeros_like(Aa, bool)
    for dy, dx in ((0, 1), (1, 0), (1, 1)):
        i2 = np.roll(np.roll(Ii, -dy, 0), -dx, 1); z2 = np.roll(np.roll(Zz, -dy, 0), -dx, 1)
        e = (Ii != i2) & ((Ii >= 0) | (i2 >= 0))
        valid = (Zz < 1e8) & (z2 < 1e8)
        e |= valid & (np.abs(Zz - z2) > 0.012 * np.minimum(Zz, z2) * SS / 3)
        edge |= e
    edge &= ~((Ii == -2) & (np.roll(Ii, -1, 1) == -2))
    k = max(1, SS // 2)
    from scipy_free import dilate
    edge = dilate(edge, k)
    ea = 0.78 if style == 'drawing' else 0.6
    Rr = np.where(edge[..., None], Rr * (1 - ea) + line_col * ea, Rr); Aa = np.where(edge, np.maximum(Aa, ea), Aa)
    img = Image.fromarray((np.clip(np.dstack([Rr, Aa]), 0, 1) * 255).astype(np.uint8), 'RGBA')
    # soft ground shadow
    if o.get('shadow', 1) and shadow:
        S = np.concatenate(shadow)
        Ts = np.c_[S, np.zeros((len(S), 3)), np.ones(len(S)), np.zeros(len(S))]
        _, As, _, _ = rast(Ts, np.zeros((0, 10)))
        m = Image.fromarray((As * 255).astype(np.uint8), 'L')
        b1 = np.asarray(m.filter(ImageFilter.GaussianBlur(WW * 0.018)), float) / 255
        b2 = np.asarray(m.filter(ImageFilter.GaussianBlur(WW * 0.006)), float) / 255
        sa = np.clip(b1 * 0.13 + b2 * 0.12, 0, 1)
        sh = np.zeros((HH, WW, 4), np.uint8); sh[..., :3] = [14, 26, 27]; sh[..., 3] = (sa * 255).astype(np.uint8)
        base = Image.fromarray(sh, 'RGBA'); base.alpha_composite(img); img = base
    bl = o.get('balloons') or []
    if bl:
        from PIL import ImageDraw, ImageFont
        dr = ImageDraw.Draw(img); rad = int(WW * 0.017); lw = max(2, SS)
        try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', int(rad * 1.15))
        except Exception: font = ImageFont.load_default()
        ys, xs = np.nonzero(Aa > 0.5); c2 = np.array([xs.mean(), ys.mean()]) if len(xs) else np.array([WW / 2, HH / 2])
        byid = {p['id']: p for p in d['parts']}
        placed = []
        for n, pid in enumerate(bl, 1):
            p = byid.get(pid)
            if not p: continue
            a3 = np.array(p['anchor']) + np.array(p['ex']) * exT
            q = proj(a3[None, :])[0]; ax, ay = q[0], q[1]
            v = np.array([ax, ay]) - c2; v = v / (np.linalg.norm(v) + 1e-6)
            bx, by = ax + v[0] * WW * 0.07, ay + v[1] * WW * 0.05 - WW * 0.01
            for (px_, py_) in placed:
                if abs(px_ - bx) < rad * 2.6 and abs(py_ - by) < rad * 2.6: by += rad * 2.8
            bx = min(max(bx, rad * 1.5), WW - rad * 1.5); by = min(max(by, rad * 1.5), HH - rad * 1.5); placed.append((bx, by))
            ink = (14, 26, 27, 255)
            dr.line([(ax, ay), (bx, by)], fill=(14, 26, 27, 200), width=lw)
            dr.ellipse([ax - lw * 1.6, ay - lw * 1.6, ax + lw * 1.6, ay + lw * 1.6], fill=ink)
            dr.ellipse([bx - rad, by - rad, bx + rad, by + rad], fill=(255, 255, 255, 255), outline=ink, width=lw)
            t = str(n); tb = dr.textbbox((0, 0), t, font=font)
            dr.text((bx - (tb[2] - tb[0]) / 2 - tb[0], by - (tb[3] - tb[1]) / 2 - tb[1]), t, font=font, fill=ink)
    img = img.resize((W, H), Image.LANCZOS)
    if out.endswith('.webp'): img.save(out, 'WEBP', quality=int(o.get('q', 82)), method=6)
    else: img.save(out)
    return out
if __name__ == '__main__':
    a = dict(kv.split('=', 1) for kv in sys.argv[3:])
    if 'tint' in a: a['tint'] = {k: float(v) for k, v in (t.split(':') for t in a['tint'].split(','))}
    if 'xray' in a: a['xray'] = a['xray'].split(',')
    if 'hide' in a: a['hide'] = a['hide'].split(',')
    if 'balloons' in a: a['balloons'] = a['balloons'].split(',')
    print(render(sys.argv[1], sys.argv[2], **a))
