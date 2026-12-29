import numpy as np
def dilate(m, k):
    out = m.copy()
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1):
            if dx * dx + dy * dy <= k * k + 1: out |= np.roll(np.roll(m, dy, 0), dx, 1)
    return out
