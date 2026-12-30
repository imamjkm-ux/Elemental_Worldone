/* earth_map.js - V2.16.0: denah The Forgotten Sanctuary (baris 0 = selatan/pintu masuk). Muat sebelum earth_world.js.
   #=dinding .=lantai ~=jurang c=batu runtuh m=jalur platform w=air  A,B,C,D=pintu
   r=akar mati  p,q=akar hidup berdenyut  s,t=akar labirin bergantian  u,v=dinding batu bergerak  k=gerbang pelat */
(function (root) {
'use strict';
const S15 = [
/* 0 aula masuk */ '###.........###', '###.........###', '###.........###', '###.........###',
/* 4 The Broken Path */ '~~~~~~~.~~~~~~~', '~~~~~~~.cc~~~~~', '~~~~~~~~~c~~~~~', '~~~~~~~~...~~~~', '~~~~~mmmmmm~~~~', '~~~~~.~~~~~~~~~', '~~~cccc~~~~~~~~', '~~~.~~~~~~~~~~~',
/* 12 The Living Roots */ '...............', '######rr#######', '...............', '##pp#######qq##', '...............', '######pp#######', '...............',
/* 19 Three Ancient Seals */ '######...######', '#..###...###..#', '#.............#', '#..###...###..#', '###.......#####', '###.##...######', '#######A#######',
/* 26 Path of Roots */ '#.............#', '#.###.###.###.#', '#.#.....#...#.#', '#.#.###s###.#.#', '....#.....#....', '###.#.###.#.###', '#...t.#.#.t...#', '#.###.#.#.###.#', '#.#...s.s...#.#', '#.#.###.###.#.#', '#...#.....#...#', '###.#.#s#.#.###', '#.....#.#.....#', '#.###.....###.#', '#######B#######',
/* 41 Path of Stone */ '#.............#', '#.###uu.uu###.#', '#.#.........#.#', '#.#.###k###.#.#', '#o..#.....#...#', '#####..#..#####', '#...v.....v...#', '#.##########..#', '#.....#.#.....#', '##.##.....##.##', '#...u.....u...#', '#.............#', '#.#.#.....#.#.#', '#.............#', '#######C#######',
/* 56 Path of Balance */ '#.............#', '#wwwwww.wwwwww#', '#...www.www...#', '#...mmm.mmm...#', '#...www.www...#', '#wwwwww.wwwwww#', '#.............#', '#wwwmmmmmmmwww#', '#.............#', '###.........###', '#.............#', '#.............#', '#.............#', '#######D#######'
];
const rows = S15.map(r => '####' + r + '####');
/* 70..88 Ruang Inti: segitiga (lebar di selatan, meruncing ke utara) */
for (let i = 0; i < 19; i++) { const half = Math.round(11 - i * 8 / 18); let s = ''; for (let c = 0; c < 23; c++) s += Math.abs(c - 11) <= half ? '.' : '#'; rows.push(s); }
rows.push('#'.repeat(23));
const P = (c, r) => [c + 4, r];
const MAP = {
  rows, W: 23, H: rows.length, CELL: 4, CX: -4200, CZ: 0, R: 205, FLOOR: 14, PIT: 8,
  sections: [{ id: 'hall', r: [0, 3] }, { id: 'broken', r: [4, 11] }, { id: 'roots', r: [12, 18] }, { id: 'seals', r: [19, 25] }, { id: 'lab1', r: [26, 40] }, { id: 'lab2', r: [41, 55] }, { id: 'lab3', r: [56, 69] }, { id: 'heart', r: [70, 89] }],
  /* titik penting: [kolom, baris] */
  pt: {
    es_in: P(7, 1), es_exit: P(4, 1), es_c1: P(7, 12), es_c2: P(7, 18), es_c3: P(7, 20),
    es_deadroot: P(6, 12), es_tab: P(7, 21), seal_benih: P(1, 20), seal_daun: P(13, 22), seal_akar: P(3, 24),
    es_lab1: P(7, 26), src1: P(1, 38), src2: P(13, 38), src3: P(7, 33), st1: P(3, 28), st2: P(11, 32), st3: P(7, 36),
    es_lab2: P(7, 41), pil_w: P(2, 52), pil_e: P(12, 52), pil_n: P(7, 53), es_altar: P(7, 52), es_mural: P(5, 41), plate: P(1, 45),
    cr1: P(3, 43), cr2: P(11, 47), cr3: P(7, 49), sen: P(7, 51),
    es_lab3: P(7, 56), cryA: P(2, 59), cryB: P(12, 59), cryC: P(7, 68), es_tab3: P(5, 56), war: P(7, 66),
    es_heart: [11, 71], es_center: [11, 77], es_boss: [11, 80], es_tree: [11, 85], es_portal: [11, 76],
    hr_life: [6, 74], hr_nature: [16, 74], hr_balance: [11, 83],
    life_benih: [4, 75], life_akar: [6, 77], life_daun: [8, 75],
    spr1: [14, 77], spr2: [17, 77], spr3: [15, 72],
    bal1: [9, 82], bal2: [11, 80], bal3: [13, 82]
  }
};
MAP.pos = (c, r) => ({ x: MAP.CX + (c - 11) * MAP.CELL, z: MAP.CZ + 178 - r * MAP.CELL });
MAP.cell = (x, z) => [Math.round((x - MAP.CX) / MAP.CELL) + 11, Math.round((MAP.CZ + 178 - z) / MAP.CELL)];
MAP.at = (c, r) => (r < 0 || r >= MAP.H || c < 0 || c >= MAP.W) ? '#' : MAP.rows[r][c];
if (typeof module !== 'undefined') module.exports = MAP; else (root.JKM = root.JKM || {}).EarthMap = MAP;
})(this);
