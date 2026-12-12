#!/usr/bin/env python3
"""
SOẠN VÀ THU NHẠC HỘP NHẠC CHO THIỆP
Chạy:  python3 tools/lam-nhac.py
Kết quả: nhac/thu.mp3 (nhạc lúc đọc thư) và nhac/sinh-nhat.mp3 (nhạc lúc bắn pháo hoa).
Sau đó chạy lại: node tools/dung-thiep.js để nhúng nhạc vào thiệp.

Cả hai bản đều tự soạn hoặc dùng giai điệu thuộc phạm vi công cộng, không lấy từ bài hát có bản quyền:
- "Lá thư": giai điệu tự soạn, Rê trưởng, 76 nhịp mỗi phút, vòng hoà âm D, A/C#, Bm, G, D/F#, G, Em, A.
- "Sinh nhật": giai điệu Happy Birthday (Good Morning to All, 1893, đã thuộc phạm vi công cộng), nhịp 3/4.
Âm thanh tổng hợp bằng numpy: tiếng hộp nhạc (lưỡi thép gảy) cho giai điệu, tiếng đàn ấm cho bè trầm,
thêm vang phòng. Cần: numpy và ffmpeg (có libmp3lame).
"""
import os
import subprocess
import sys

import numpy as np

SR = 32000  # tần số lấy mẫu, đủ cho hộp nhạc và giữ file nhỏ
GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
RA = os.path.join(GOC, 'nhac')
rng = np.random.default_rng(20261201)  # hạt giống cố định: lần nào chạy cũng ra y hệt


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ---------- âm sắc ----------
def hop_nhac(m, luc):
    """Một nốt hộp nhạc: lưỡi thép gảy, tắt dần, cao thì tắt nhanh hơn. Bội âm lệch như thanh rung một đầu."""
    f = hz(m)
    dai = 3.2 if m < 84 else 2.4
    t = np.arange(int(SR * dai)) / SR
    tat = (523.0 / f) ** 0.45  # nốt cao tắt nhanh hơn
    y = np.zeros_like(t)
    for ti_le, bien, giam in [(1, 1.0, 1.25), (2, 0.16, 0.55), (3, 0.05, 0.35), (6.27, 0.11, 0.16), (17.55, 0.035, 0.05)]:
        if f * ti_le > SR * 0.45:
            continue
        y += bien * np.exp(-t / (giam * tat)) * np.sin(2 * np.pi * f * ti_le * t + rng.uniform(0, 6.28))
    vao = np.minimum(1, t / 0.0025)  # tiếng gảy: vào rất nhanh
    return y * vao * luc


def dan_am(m, luc, keo):
    """Tiếng đàn ấm cho bè trầm: vào mềm, ngân theo độ dài nốt rồi buông."""
    f = hz(m)
    dai = keo + 1.6
    t = np.arange(int(SR * dai)) / SR
    y = np.zeros_like(t)
    for bac, bien in [(1, 1.0), (2, 0.32), (3, 0.1), (4, 0.04)]:
        y += bien * np.sin(2 * np.pi * f * bac * t + rng.uniform(0, 6.28))
    bao = np.minimum(1, t / 0.012) * np.exp(-t / 2.6)
    buong = np.clip(1 - (t - keo) / 1.4, 0, 1)
    return y * bao * buong * luc


def vang(x, dai=2.2, uot=0.22):
    """Vang phòng: tích chập với xung đáp ứng là nhiễu tắt dần đã làm mềm."""
    n = int(SR * dai)
    t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t / 0.42)
    ir = np.convolve(ir, np.ones(6) / 6, mode='same')  # bớt chói
    ir[: int(SR * 0.012)] = 0  # khoảng lặng trước tiếng vang đầu
    ir /= np.sqrt(np.sum(ir ** 2))
    N = 1 << int(np.ceil(np.log2(len(x) + n)))
    w = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[: len(x)]
    return x * (1 - uot) + w * uot * 1.4


# ---------- hoà âm ----------
TEN_NOT = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}


def hop_am(ten):
    """'Bm' -> (gốc, các quãng, bè trầm). Hỗ trợ m, 7, m7, sus4 và hợp âm đảo dạng A/C#."""
    tram = None
    if '/' in ten:
        ten, tram = ten.split('/')
    goc = ten[:2] if len(ten) > 1 and ten[1] == '#' else ten[:1]
    kieu = ten[len(goc):]
    quang = {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], 'sus4': [0, 5, 7]}[kieu]
    g = TEN_NOT[goc]
    return g, quang, TEN_NOT[tram] if tram else g


def tron(chuoi_not, nhip, dai_them=3.5):
    """chuoi_not: danh sách (phách bắt đầu, hàm âm sắc, tham số). Trả về sóng âm đã trộn."""
    cuoi = max(p * nhip for p, _, _ in chuoi_not) + dai_them
    x = np.zeros(int(SR * cuoi) + SR * 4)
    for p, ham, ts in chuoi_not:
        y = ham(*ts)
        i = int(p * nhip * SR)
        x[i: i + len(y)] += y[: len(x) - i]
    return x


def them_giai_dieu(ds, giai_dieu, phach0, luc=0.62, ha_quang=None):
    p = phach0
    for not_, dai in giai_dieu:
        if not_ != 'r':
            ds.append((p, hop_nhac, (not_, luc)))
            if ha_quang:
                ds.append((p, hop_nhac, (not_ - 12, luc * ha_quang)))
        p += dai
    return p


def them_dem_4_4(ds, o, phach0, nhip_s):
    """Đệm cho nhịp 4/4: bè trầm ngân đầu ô, rải hợp âm móc đơn bằng hộp nhạc ở quãng giữa."""
    p = phach0
    for ten, so_phach in o:
        g, quang, tram = hop_am(ten)
        bt = 38 + (tram - 2) % 12  # bè trầm từ Rê 2 trở lên
        ds.append((p, dan_am, (bt, 0.34, so_phach * nhip_s)))
        ds.append((p, dan_am, (bt + 12, 0.16, so_phach * nhip_s)))
        # rải: gốc, năm, tám, ba (trên quãng tám) ... trong khoảng Rê 4 tới La 4
        g4 = 62 + (g - 2) % 12
        nots = [g4, g4 + quang[2], g4 + 12, g4 + 12 + quang[1]]
        mau = [0, 1, 2, 3, 2, 1, 2, 1]
        for k in range(int(so_phach * 2)):
            ds.append((p + k * 0.5, hop_nhac, (nots[mau[k % 8]], 0.2 if k % 2 else 0.24)))
        p += so_phach
    return p


def ban_la_thu():
    nhip = 60 / 76
    O = lambda *a: [(c, 4) for c in a]  # mỗi ô một hợp âm 4 phách
    mo = O('D', 'G', 'A', 'A')
    a_hoa = O('D', 'A/C#', 'Bm', 'G', 'D/F#', 'G', 'Em7', 'A')
    a2_hoa = O('D', 'A/C#', 'Bm', 'G', 'D/F#', 'G') + [('Em7', 2), ('A7', 2), ('D', 4)]
    b_hoa = O('G', 'A', 'F#m', 'Bm', 'G', 'A') + [('Bm', 2), ('A/C#', 2), ('Asus4', 2), ('A', 2)]
    ket_hoa = O('G', 'A', 'D', 'D')

    a_dau = [(78, 1.5), (76, .5), (74, 1), (81, 1), (76, 1.5), (78, .5), (76, 1), (73, 1),
             (74, 1.5), (73, .5), (71, 1), (78, 1), (79, 2), (78, 1), (76, 1),
             (78, 1.5), (81, .5), (86, 1), (85, .5), (83, .5), (83, 1.5), (81, .5), (79, 1), (83, 1)]
    a1 = a_dau + [(81, 1), (79, 1), (78, 1), (76, 1), (76, 3), ('r', 1)]
    a2 = a_dau + [(79, 1), (78, 1), (76, 1), (73, 1), (74, 3), ('r', 1)]
    b = [(83, 1), (86, 1), (83, 1), (81, 1), (85, 1.5), (83, .5), (81, 2),
         (81, 1), (85, 1), (81, 1), (78, 1), (83, 2), (81, 1), (83, 1),
         (86, 1.5), (85, .5), (83, 1), (86, 1), (88, 2), (86, 1), (85, 1),
         (86, 1), (83, 1), (85, 1), (81, 1), (81, 3), ('r', 1)]
    ket = [(83, 2), (79, 2), (81, 2), (85, 2), (86, 4), ('r', 4)]

    ds = []
    p = 0
    them_dem_4_4(ds, mo, p, nhip); p += 16
    them_dem_4_4(ds, a_hoa, p, nhip); them_giai_dieu(ds, a1, p); p += 32
    them_dem_4_4(ds, a2_hoa, p, nhip); them_giai_dieu(ds, a2, p); p += 32
    them_dem_4_4(ds, b_hoa, p, nhip); them_giai_dieu(ds, b, p, luc=0.66); p += 32
    them_dem_4_4(ds, a2_hoa, p, nhip); them_giai_dieu(ds, a2, p, luc=0.66, ha_quang=0.4); p += 32
    them_dem_4_4(ds, ket_hoa[:3], p, nhip); them_giai_dieu(ds, ket, p)
    # nốt cuối: rải hợp âm Rê từ thấp lên cao rồi ngân
    for k, m in enumerate([62, 66, 69, 74, 78, 81, 86]):
        ds.append((p + 12 + k * 0.25, hop_nhac, (m, 0.3)))
    ds.append((p + 12, dan_am, (38, 0.34, 4 * nhip)))
    return tron(ds, nhip, 4.0)


def ban_sinh_nhat():
    nhip = 60 / 92
    # giai điệu Happy Birthday, Rê trưởng, nhịp 3/4, có phách lấy đà
    lay_da = [(81, .75), (81, .25)]
    o_giai = [[(83, 1), (81, 1), (86, 1)], [(85, 2), (81, .75), (81, .25)], [(83, 1), (81, 1), (88, 1)],
              [(86, 2), (81, .75), (81, .25)], [(93, 1), (90, 1), (86, 1)], [(85, 1), (83, 1), (91, .75), (91, .25)],
              [(90, 1), (86, 1), (88, 1)], [(86, 3)]]
    o_hoa = [[('D', 3)], [('A', 3)], [('A7', 3)], [('D', 3)], [('D7', 3)], [('G', 3)], [('D/A', 2), ('A7', 1)], [('D', 3)]]

    def dem_3_4(ds, p):
        """Đệm kiểu valse: bè trầm phách một, hợp âm hộp nhạc phách hai và ba."""
        for o in o_hoa:
            q = p
            for ten, so_phach in o:
                g, quang, tram = hop_am(ten)
                ds.append((q, dan_am, (38 + (tram - 2) % 12, 0.34, so_phach * nhip)))
                g4 = 62 + (g - 2) % 12
                for k in range(1, so_phach) if so_phach > 1 else []:
                    for m in (g4 + quang[1], g4 + quang[2]):
                        ds.append((q + k, hop_nhac, (m, 0.17)))
                q += so_phach
            p += 3
        return p

    ds = []
    p = 0
    # lượt một: giản dị
    them_giai_dieu(ds, lay_da, p)
    p += 1
    q = p
    for o in o_giai:
        them_giai_dieu(ds, o, q, luc=0.6)
        q += 3
    dem_3_4(ds, p)
    p += 24
    # lượt hai: bè quãng tám dưới cho ấm, thêm tiếng chuông lấp lánh đầu mỗi ô
    q = p
    for i, o in enumerate(o_giai):
        them_giai_dieu(ds, o, q, luc=0.66, ha_quang=0.42)
        ds.append((q, hop_nhac, ([98, 102, 105, 98, 102, 105, 103, 110][i], 0.12)))
        q += 3
    dem_3_4(ds, p)
    p += 24
    # kết: rải hợp âm Rê lên cao
    for k, m in enumerate([62, 66, 69, 74, 78, 81, 86, 90, 93]):
        ds.append((p + k * 0.22, hop_nhac, (m, 0.3)))
    ds.append((p, dan_am, (38, 0.34, 3 * nhip)))
    return tron(ds, nhip, 4.0)


def ghi(x, ten):
    x = vang(x)
    # cắt phần lặng cuối, chừa 1,2 giây cho tiếng vang tắt hẳn, rồi vuốt nhỏ dần
    con = np.nonzero(np.abs(x) > 1e-4)[0]
    x = x[: con[-1] + int(SR * 1.2)] if len(con) else x
    vao = int(SR * 0.4)
    x[:vao] *= np.linspace(0, 1, vao)
    ra = int(SR * 1.0)
    x[-ra:] *= np.linspace(1, 0, ra)
    x = x / np.max(np.abs(x)) * 0.86  # chừa chỗ, không bị rè
    pcm = (x * 32767).astype('<i2').tobytes()
    os.makedirs(RA, exist_ok=True)
    duong = os.path.join(RA, ten)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-c:a', 'libmp3lame', '-b:a', '80k', duong], input=pcm, check=True)
    print(f'Đã thu xong nhac/{ten}: {len(x) / SR:.1f} giây, {os.path.getsize(duong) / 1024:.0f} KB')


if __name__ == '__main__':
    if subprocess.run(['ffmpeg', '-version'], capture_output=True).returncode != 0:
        sys.exit('Cần cài ffmpeg.')
    ghi(ban_la_thu(), 'thu.mp3')
    ghi(ban_sinh_nhat(), 'sinh-nhat.mp3')
