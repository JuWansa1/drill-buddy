"""Image sizing, boxes and the 3x3 annotation grid. Pure functions, pixel coordinates of the image sent to the model."""
import math

TIERS = {"standard": {"max_edge": 1568, "max_tokens": 1568}, "high": {"max_edge": 2576, "max_tokens": 4784}}


def visual_tokens(w, h):
    return math.ceil(w / 28) * math.ceil(h / 28)


def fit_to_tier(w, h, tier="high"):
    """Largest size (no upscaling, aspect kept) the model will not resize again, so returned pixel boxes map 1:1."""
    t = TIERS[tier]
    s = min(1.0, t["max_edge"] / max(w, h))
    while True:
        nw, nh = max(1, round(w * s)), max(1, round(h * s))
        if visual_tokens(nw, nh) <= t["max_tokens"] and max(nw, nh) <= t["max_edge"]:
            return nw, nh
        s *= 0.99


def box_area(b):
    return max(0.0, b[2] - b[0]) * max(0.0, b[3] - b[1])


def clamp_box(b, W, H):
    return [min(max(b[0], 0), W), min(max(b[1], 0), H), min(max(b[2], 0), W), min(max(b[3], 0), H)]


def iou(a, b):
    ix = max(0.0, min(a[2], b[2]) - max(a[0], b[0])); iy = max(0.0, min(a[3], b[3]) - max(a[1], b[1]))
    inter = ix * iy
    union = box_area(a) + box_area(b) - inter
    return inter / union if union > 0 else 0.0


def area_ratio(b, W, H):
    return box_area(b) / float(W * H)


def _cell_box(i, W, H):  # i = 1..9, row-major
    r, c = divmod(i - 1, 3)
    return [c * W / 3, r * H / 3, (c + 1) * W / 3, (r + 1) * H / 3]


def _inter(a, b):
    return max(0.0, min(a[2], b[2]) - max(a[0], b[0])) * max(0.0, min(a[3], b[3]) - max(a[1], b[1]))


def center_cell(b, W, H):
    cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
    c = min(2, int(cx / (W / 3))); r = min(2, int(cy / (H / 3)))
    return r * 3 + c + 1


def box_to_cells(b, W, H, min_cell_coverage=0.15, min_obj_share=0.25):
    """Cells this box occupies: cell covered >= 15%, or holding >= 25% of the box. The centre cell always counts."""
    a = box_area(b) or 1.0
    cell_area = W * H / 9.0
    cells = {center_cell(b, W, H)}
    for i in range(1, 10):
        x = _inter(b, _cell_box(i, W, H))
        if x / cell_area >= min_cell_coverage or x / a >= min_obj_share:
            cells.add(i)
    return sorted(cells)


def primary_cell(b, W, H):
    best, best_area = center_cell(b, W, H), -1.0
    for i in range(1, 10):
        x = _inter(b, _cell_box(i, W, H))
        if x > best_area + 1e-9:
            best, best_area = i, x
    # ties resolved toward the centre cell
    cc = center_cell(b, W, H)
    if abs(_inter(b, _cell_box(cc, W, H)) - best_area) < 1e-9:
        return cc
    return best
