"""Token di stile condivisi: contorni, palette, font, formato video."""
FONT_PATH = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

# formato consegna
W, H, FPS = 720, 1280, 30          # canvas di rendering; ffmpeg scala a 1080x1920 in output
OUT_W, OUT_H = 1080, 1920          # consegna finale (Shorts/Reels/TikTok)

# contorni
OUT_C = (16, 14, 20)               # outline "nero" props/ambienti (mai nero puro su scuro)
CHOUT = (34, 28, 36)               # outline morbido personaggi (grigio-caldo)

# palette esempio (Leo) - massimo 6 colori per personaggio
PALETTE_LEO = {
    "skin": (242, 201, 160), "hair": (107, 66, 38), "shirt_a": (88, 179, 104),
    "shirt_b": (255, 217, 90), "pants": (74, 144, 217), "shoes": (240, 244, 248),
}
PALETTE_FOREMAN = {
    "skin": (240, 186, 140), "vest": (245, 158, 56), "cap": (226, 116, 40),
    "stripe": (250, 214, 90), "pants": (86, 90, 110), "boots": (96, 66, 44),
}
