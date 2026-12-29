# Static QR SVGs (reportlab encoder), verified by OpenCV's detector.
from reportlab.graphics.barcode import qrencoder
def matrix(text, level="M"):
    L = getattr(qrencoder.QRErrorCorrectLevel, level)
    for v in range(1, 15):
        try:
            q = qrencoder.QRCode(v, L); q.addData(text); q.make()
        except Exception:
            continue
        n = q.getModuleCount()
        return [[bool(q.isDark(r, c)) for c in range(n)] for r in range(n)]
    raise ValueError("too long")
def svg(text, px=180, label=None, level="M"):
    m = matrix(text, level); n = len(m); q = 4; N = n + 2 * q
    d = "".join(f"M{c+q} {r+q}h1v1h-1z" for r in range(n) for c in range(n) if m[r][c])
    t = f"<title>{label}</title>" if label else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {N} {N}" width="{px}" height="{px}" role="img"'
            + (f' aria-label="{label}"' if label else "") + f' shape-rendering="crispEdges">{t}<rect width="{N}" height="{N}" fill="#fff"/><path d="{d}" fill="#000"/></svg>')
def verify(text, level="M"):
    import numpy as np, cv2
    m = matrix(text, level); n = len(m); s = 8; q = 4
    img = np.full(((n + 2*q) * s, (n + 2*q) * s), 255, np.uint8)
    for r in range(n):
        for c in range(n):
            if m[r][c]: img[(r+q)*s:(r+q+1)*s, (c+q)*s:(c+q+1)*s] = 0
    val, pts, _ = cv2.QRCodeDetector().detectAndDecode(img)
    return val
if __name__ == "__main__":
    for u in ["https://ndovu.org.uk/cs/music-maker/", "https://ndovu.org.uk/cs/music-maker/#draw", "https://ndovu.org.uk/cs/music-maker/#rhythm", "https://ndovu.org.uk/cs/music-maker/#song"]:
        print(u, "->", verify(u), len(matrix(u)))
