/* Пиксельные спрайты: сетка 3×3 px, общая палитра, без файлов изображений. */
(function (root) {
  "use strict";
  const PX = 6;
  const C = { k: "#0b0b10", h: "#4a342c", s: "#d8b49a", d: "#a87f6d", c: "#4f6486", b: "#374764", p: "#2b2c3a",
    w: "#b9bccb", g: "#777b8c", e: "#f1ecd2", r: "#c2413b", W: "#80563d", M: "#5c3c2d", D: "#38251f", F: "#76505c", G: "#553944" };
  const BODY = ["...hhhh...", "..hhhhhh..", "..hhsssh..", "..hsssks..", "..dsssss..", "...dsss...", "....dd....", "..bccccb..",
    ".bbccccbc.", ".bbccccbc.", ".bbccccbs.", ".sbccccb..", "..bbbbbb..", "..pppppp.."];
  const HERO = [
    BODY.concat("..pp..pp..", "..pp..pp..", "..pp..pp..", "..pp..pp..", "..kk..kk..", "..kkk.kkk."),
    BODY.concat("..pppppp..", ".pp....pp.", ".pp....pp.", "pp......pp", "kk......kk", "kkk.....kk")
  ];
  const WATCHER = ["....kkkk....", "...kkkkkk...", "..kkkkkkkk..", "..kekkkkek..", "..kkkkkkkk..", "...kkkkkk...", "....kkkk...."]
    .concat(Array(6).fill("..kkkkkkkk.."), Array(14).fill(".k.kkkkkk.k."), Array(8).fill("k..kkkkkk..k"), Array(9).fill("...kk..kk..."));
  const HEAD = ["......................", "........kkkkk.........", ".....kkkkgkkkkk.......", "...kkkgkkkkgkkkkkkk...",
    "..kkkkkkkkkkkkkkkkrkk.", ".kk.kkkkkkkkkkk.kkkkkk"];
  const CRAWLER = [
    HEAD.concat("kk..kk...kk...kk..wwk.", "k...k.....k...k.......", "k..kk.....kk..kk......"),
    HEAD.concat(".kk..kk.kk...kk...wwk.", ".k....k.k.....k.......", "kk...kk.kk....kk......")
  ];
  // мебель: прямоугольники [цвет, x, y, w, h] от левого верхнего угла, в пикселях сетки
  const FURNITURE = {
    bed: [50, 18, "D0,0,3,18 D47,8,3,10 M3,11,44,4 w3,8,44,3 e5,5,11,3 F17,7,30,4 G17,11,30,2"],
    sofa: [44, 18, "G3,0,38,9 F4,1,17,7 F23,1,17,7 G0,5,5,11 G39,5,5,11 F5,9,34,4 G5,13,34,3 D2,16,3,2 D39,16,3,2"],
    table: [44, 15, "W0,0,44,2 M1,2,42,2 D3,4,3,11 D38,4,3,11 e19,-3,3,3 g18,-1,5,1"],
    desk: [44, 21, "W0,0,44,2 M1,2,42,2 M27,4,14,17 D29,6,10,4 D29,12,10,4 e33,8,2,1 D3,4,3,17 b8,-7,12,7 g13,-1,3,1"],
    kitchen: [44, 26, "w0,0,44,2 g0,2,44,1 M0,3,44,23 W2,6,12,18 W16,6,12,18 W30,6,12,18 e11,13,1,3 e18,13,1,3 e39,13,1,3 g6,-3,8,3"],
    shelf: [28, 35, "D0,0,28,35 M2,2,24,31 D2,11,24,2 D2,22,24,2 r4,4,3,7 c8,3,3,8 g12,5,2,6 e18,7,6,4 b5,15,4,7 F10,14,3,8 W16,17,8,5 w6,27,7,6 c18,25,3,8"],
    washer: [26, 24, "w0,0,26,24 g0,5,26,1 k3,2,8,2 r20,2,2,2 g7,8,12,14 g5,10,16,10 b8,10,10,10 c9,11,4,4"],
    chair: [14, 27, "W1,0,3,15 M4,2,8,3 M4,8,8,2 W1,15,13,3 D1,18,3,9 D11,18,3,9"]
  };
  const cache = new Map();
  function canvas(key, w, h, paint) {
    let c = cache.get(key);
    if (!c) { c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d")); cache.set(key, c); }
    return c;
  }
  // x — центр спрайта, y — линия пола
  function put(ctx, img, x, y, flip) {
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(x), Math.round(y));
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(img, -Math.round(img.width * PX / 2), -img.height * PX, img.width * PX, img.height * PX); ctx.restore();
  }
  function map(key, rows) {
    return canvas(key, rows[0].length, rows.length, g => rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (C[ch]) { g.fillStyle = C[ch]; g.fillRect(x, y, 1, 1); }
    })));
  }
  const api = {
    hero: (ctx, x, y, face, step) => put(ctx, map("hero" + step, HERO[step]), x, y, face < 0),
    watcher: (ctx, x, y) => put(ctx, map("watcher", WATCHER), x, y),
    crawler: (ctx, x, y, face, step) => put(ctx, map("crawler" + step, CRAWLER[step]), x, y, face < 0),
    furniture(ctx, kind, x, y) {
      const [w, h, rects] = FURNITURE[kind] || FURNITURE.chair;
      put(ctx, canvas(kind, w, h + 8, g => rects.split(" ").forEach(part => {
        const [a, b, c, d] = part.slice(1).split(",").map(Number);
        g.fillStyle = C[part[0]]; g.fillRect(a, b + 8, c, d);
      })), x, y);
    }
  };
  root.Sprites = api;
})(this);
