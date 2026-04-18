/* ================================================================
   CALCULATOR.JS — Arc Length Integral (Purcell 9th Ed. §5.4)
   Formula: L = ∫ₐᵇ √[1 + (dy/dx)²] dx
   Semua segmen tali = garis lurus → L = √(1+m²)·(b−a)
================================================================ */
'use strict';

/* ── CONSTANTS ── */
const ARCH_LABELS  = ['','Flat (Datar)','Normal','High Arch (Tinggi)'];
const ARCH_FACTORS = [0, 0.95, 1.05, 1.18];
const ARCH_TIPS    = [
  '',
  'Pes planus — telapak hampir rata sempurna. Faktor koreksi k = 0.95',
  'Lengkungan normal — tipe paling umum. Faktor koreksi k = 1.05',
  'Pes cavus — lengkungan sangat tinggi. Faktor koreksi k = 1.18'
];
const SIZES = [45,60,75,90,100,120,140,160,180,200];

const MINFO = {
  criss: {
    name:  'Criss-Cross Lacing',
    color: '#C8960C',
    desc:  'Metode paling umum di dunia. Tali berjalan dari lubang bawah, lalu menyilang diagonal di setiap baris membentuk pola X berulang.',
    math:  'Setiap segmen diagonal: f(x) = mx + c, dengan slope m = Δy/W. Arc length per segmen: L = √(1+m²)·W. Integrand selalu > 1.',
    pros:  'Distribusi tekanan merata di seluruh kaki. Mudah dikencangkan dan dilepas. Paling estetis.',
    cons:  'Membutuhkan panjang tali lebih banyak dibanding Military.',
    ref:   'Polster, B. (2002). What is the best way to lace your shoes? Nature, 420, 476. doi:10.1038/420476a',
    ref2:  'Lam, I. (2006). Criss-Cross Lacing. IanxKnot.com. https://www.fieggen.com/shoelace/crisscrosslacing.htm'
  },
  military: {
    name:  'Military (Straight) Lacing',
    color: '#E05555',
    desc:  'Digunakan militer AS dan tenaga medis. Tali berjalan lurus horizontal di setiap baris lubang, dengan satu sisi bergerak vertikal.',
    math:  'Segmen horizontal: dy/dx = 0 → integrand = √(1+0²) = 1 → L = 1·W = W (minimum!). Ini satu-satunya metode dengan integrand = 1.',
    pros:  'Paling sedikit tekanan silang. Ideal kaki diabetes, bengkak, atau lebar. Mudah dilepas dalam kedaruratan medis.',
    cons:  'Tampilan kurang simetris. Satu sisi sepatu terlihat berbeda.',
    ref:   'Lam, I. (2006). Army/Military Lacing. IanxKnot.com. https://www.fieggen.com/shoelace/armylacing.htm',
    ref2:  'Ashford, R. L. (2002). Patient footwear education. Journal of Orthopaedic Nursing, 6(1), 12–17.'
  },
  sawtooth: {
    name:  'Sawtooth Lacing',
    color: '#E8B820',
    desc:  'Dinamakan "gigi gergaji" karena polanya menyerupai profil gigi gergaji. Setiap baris dihubungkan horizontal, lalu diagonal bergantian ke baris berikutnya membentuk pola N berulang.',
    math:  'Dua jenis segmen: (1) Horizontal — m=0, integrand=1, L=W. (2) Diagonal — m=Δy/W, integrand=√(1+m²)>1, L=√(W²+Δy²).',
    pros:  'Tampilan dekoratif dan unik. Distribusi tekanan sangat merata. Cocok untuk sepatu fashion.',
    cons:  'Lebih rumit diikat. Membutuhkan lebih banyak tali dari Military.',
    ref:   'Lam, I. (2006). Sawtooth Lacing. IanxKnot.com. https://www.fieggen.com/shoelace/sawtoothlacing.htm',
    ref2:  'Polster, B. (2002). What is the best way to lace your shoes? Nature, 420, 476.'
  }
};

/* ── SEGMENT LENGTH ── */
function sLen(x1,y1,x2,y2){ const dx=x2-x1,dy=y2-y1; return Math.sqrt(dx*dx+dy*dy); }

/* ── MAIN CALCULATION ── */
function calc(p, method) {
  const n=p.holes, W=p.lebar;
  const usable=p.panjang*0.72;
  const dRow=n>1?usable/(n-1):usable;
  const archK=ARCH_FACTORS[p.arch];
  const eyD=p.eyelet/10;

  let total=0, segs=[], slope=0, intg=1;

  if(method==='criss'){
    total+=W; segs.push({t:'h',lbl:'Anchor horizontal (baris 1)',len:W,m:0,i:1});
    slope=dRow/W; intg=Math.sqrt(1+slope*slope);
    for(let i=0;i<n-1;i++){
      const L=sLen(0,0,W,dRow);
      total+=L*2;
      segs.push({t:'d',lbl:`Diagonal baris ${i+1} (×2 sisi)`,len:L*2,m:slope,i:intg});
    }
  } else if(method==='military'){
    const vL=(n-1)*dRow; total+=vL;
    segs.push({t:'v',lbl:'Vertikal sisi kanan',len:vL,m:Infinity,i:null});
    slope=0; intg=1;
    for(let i=0;i<n;i++){
      total+=W;
      segs.push({t:'h',lbl:`Horizontal baris ${i+1}`,len:W,m:0,i:1});
    }
  } else { // sawtooth
    total+=W; segs.push({t:'h',lbl:'Anchor horizontal (baris 1)',len:W,m:0,i:1});
    slope=dRow/W; intg=Math.sqrt(1+slope*slope);
    for(let i=0;i<n-1;i++){
      const L=sLen(0,0,W,dRow);
      total+=L*2;
      segs.push({t:'d',lbl:`Diagonal sawtooth baris ${i+1} (×2)`,len:L*2,m:slope,i:intg});
      if(i<n-2){ total+=W; segs.push({t:'h',lbl:`Horizontal baris ${i+2}`,len:W,m:0,i:1}); }
    }
  }

  const raw=total;
  total*=archK;
  const eyC=n*2*Math.PI*(eyD/2)*0.5;
  total+=eyC;
  const add=p.knot+p.tip*2;
  const fin=total+add;

  return { lacing:total, raw, add, fin, segs, n, W, dRow, archK, eyC, eyD, slope, intg, method, mi:MINFO[method] };
}

/* ── NEAREST SIZE ── */
function nearest(v){ for(let s of SIZES){ if(s>=v) return s; } return Math.ceil(v/10)*10; }

/* ── STEP-BY-STEP HTML ── */
function stepsHTML(r, p) {
  const W=r.W.toFixed(1), dR=r.dRow.toFixed(3);
  const m=r.slope.toFixed(4), m2=(r.slope*r.slope).toFixed(4);
  const ig=r.intg.toFixed(4), k=r.archK.toFixed(2), ey=r.eyC.toFixed(3);
  const arch=ARCH_LABELS[p.arch];
  const hTot=r.segs.filter(s=>s.t==='h').reduce((a,b)=>a+b.len,0);
  const dTot=r.segs.filter(s=>s.t==='d').reduce((a,b)=>a+b.len,0);
  const vTot=r.segs.filter(s=>s.t==='v').reduce((a,b)=>a+b.len,0);
  const segD=r.method!=='military'?Math.sqrt(r.W*r.W+r.dRow*r.dRow).toFixed(3):'—';

  let h=`
  <div class="cstep">
    <div class="csn">Langkah 1 — Landasan Teori (Purcell §5.4, hlm. 302–308)</div>
    <div class="csf">L = ∫<sub>a</sub><sup>b</sup> √[ 1 + (dy/dx)² ] dx</div>
    <div class="csv">
      Panjang busur kurva y=f(x) pada interval [a,b].<br>
      Elemen panjang busur: <em>ds</em> = √(dx²+dy²) = √(1+(dy/dx)²)·dx<br>
      Untuk <strong style="color:var(--kg)">segmen garis lurus</strong> f(x)=mx+c → f'(x)=m (konstan):<br>
      <span style="color:var(--kgl)">L = √(1+m²) · (b−a)</span> &nbsp;← integral terselesaikan eksak
    </div>
  </div>

  <div class="cstep">
    <div class="csn">Langkah 2 — Parameter Geometri Sepatu (${r.mi.name})</div>
    <div class="csf">Zona lacing = 72% panjang kaki</div>
    <div class="csv">
      Panjang kaki: <strong style="color:var(--kg)">${p.panjang} cm</strong><br>
      Zona lacing efektif: ${p.panjang} × 0.72 = <strong style="color:var(--kg)">${(p.panjang*0.72).toFixed(2)} cm</strong><br>
      Lebar sepatu (W): <strong style="color:var(--kg)">${W} cm</strong><br>
      Jumlah pasang lubang (n): <strong style="color:var(--kg)">${r.n}</strong><br>
      Jarak antar baris lubang: Δy = ${(p.panjang*0.72).toFixed(2)} ÷ (${r.n}−1) = <strong style="color:var(--kg)">${dR} cm</strong>
    </div>
  </div>`;

  if(r.method==='military'){
    h+=`
  <div class="cstep">
    <div class="csn">Langkah 3 — Integrand Segmen Horizontal (Military)</div>
    <div class="csf">dy/dx = 0 → integrand = √(1+0²) = 1</div>
    <div class="csv">
      Military menggunakan tali horizontal → kemiringan m = 0.<br>
      Integrand = √(1+0²) = <strong style="color:var(--kgl)">1 (nilai minimum yang mungkin!)</strong><br>
      Artinya Military = metode paling hemat tali per segmen horizontal.<br>
      L<sub>horizontal</sub> = 1 × ${W} = <strong style="color:var(--kg)">${W} cm</strong> per baris (×${r.n} = ${(r.n*parseFloat(W)).toFixed(2)} cm)
    </div>
  </div>
  <div class="cstep">
    <div class="csn">Langkah 4 — Segmen Vertikal</div>
    <div class="csf">L<sub>vert</sub> = (n−1) × Δy</div>
    <div class="csv">
      Sisi kanan bergerak vertikal dari lubang 1 s/d ${r.n}.<br>
      L<sub>vert</sub> = (${r.n}−1) × ${dR} = <strong style="color:var(--kg)">${vTot.toFixed(3)} cm</strong>
    </div>
  </div>`;
  } else {
    h+=`
  <div class="cstep">
    <div class="csn">Langkah 3 — Slope Segmen Diagonal</div>
    <div class="csf">m = dy/dx = Δy ÷ W = ${dR} ÷ ${W} = ${m}</div>
    <div class="csv">
      Tali bergerak diagonal: naik Δy = ${dR} cm, melebar W = ${W} cm.<br>
      Kemiringan slope: m = ${dR} / ${W} = <strong style="color:var(--kg)">${m}</strong>
    </div>
  </div>
  <div class="cstep">
    <div class="csn">Langkah 4 — Integrand & Panjang Satu Segmen Diagonal</div>
    <div class="csf">√(1+m²) = √(1+${m}²) = √(1+${m2}) = ${ig}</div>
    <div class="csv">
      L<sub>diag</sub> = integrand × W = ${ig} × ${W} = <strong style="color:var(--kg)">${(parseFloat(ig)*parseFloat(W)).toFixed(3)} cm</strong><br>
      Verifikasi Pythagoras: √(${W}²+${dR}²) = √(${(parseFloat(W)**2).toFixed(2)}+${(parseFloat(dR)**2).toFixed(3)}) = <strong style="color:var(--kgl)">${segD} cm</strong> ✓
    </div>
  </div>`;
  }

  h+=`
  <div class="cstep">
    <div class="csn">Langkah 5 — Penjumlahan Total Semua Segmen</div>
    <div class="csf">L<sub>raw</sub> = Σ (semua segmen)</div>
    <div class="csv">
      ${hTot>0?`Σ Horizontal : <strong style="color:var(--kg)">${hTot.toFixed(3)} cm</strong><br>`:''}
      ${dTot>0?`Σ Diagonal   : <strong style="color:var(--kg)">${dTot.toFixed(3)} cm</strong><br>`:''}
      ${vTot>0?`Σ Vertikal   : <strong style="color:var(--kg)">${vTot.toFixed(3)} cm</strong><br>`:''}
    </div>
    <div class="csr">L<sub>raw</sub> = ${r.raw.toFixed(3)} cm</div>
  </div>

  <div class="cstep">
    <div class="csn">Langkah 6 — Koreksi Faktor Lengkungan Kaki (Arch Factor)</div>
    <div class="csf">L<sub>lacing</sub> = L<sub>raw</sub> × k = ${r.raw.toFixed(3)} × ${k}</div>
    <div class="csv">
      Kaki dengan lengkungan lebih tinggi → tali melewati lintasan lebih panjang.<br>
      Jenis arch: <strong style="color:var(--kg)">${arch}</strong><br>
      • Flat (pes planus) k=0.95 &nbsp;|&nbsp; Normal k=1.05 &nbsp;|&nbsp; High arch (pes cavus) k=1.18<br>
      <em>Referensi: Ashford, R.L. (2002). Journal of Orthopaedic Nursing, 6(1), 12–17.</em>
    </div>
    <div class="csr">L<sub>lacing</sub> = ${r.lacing.toFixed(3)} cm</div>
  </div>

  <div class="cstep">
    <div class="csn">Langkah 7 — Kontribusi Keliling Eyelet</div>
    <div class="csf">L<sub>eyelet</sub> = n × ½π × d = ${r.n} × ½π × ${r.eyD.toFixed(2)}</div>
    <div class="csv">
      Saat tali masuk/keluar lubang, ia melingkari setengah keliling eyelet.<br>
      d<sub>eyelet</sub> = ${p.eyelet} mm = ${r.eyD.toFixed(2)} cm<br>
      L<sub>eyelet</sub> = ${r.n} × ½ × π × ${r.eyD.toFixed(2)} = <strong style="color:var(--kg)">${ey} cm</strong>
    </div>
    <div class="csr">Ditambahkan: +${ey} cm</div>
  </div>

  <div class="cstep">
    <div class="csn">Langkah 8 — Panjang Ikatan & Ujung Tali</div>
    <div class="csf">L<sub>extra</sub> = L<sub>ikatan</sub> + 2 × L<sub>ujung</sub></div>
    <div class="csv">
      <strong style="color:var(--kg)">Panjang ikatan (${p.knot} cm):</strong><br>
      Panjang tali ekstra yang dibutuhkan untuk membuat simpul di ujung setelah semua lubang terlacing. Bow standar = 25 cm, double bow = 35 cm.<br><br>
      <strong style="color:var(--kg)">Panjang ujung per sisi (${p.tip} cm):</strong><br>
      Sisa tali yang menggantung keluar dari lubang paling bawah (kiri & kanan), tempat aglet/ujung plastik tali berada.<br>
      Total ujung = 2 × ${p.tip} = <strong style="color:var(--kg)">${p.tip*2} cm</strong>
    </div>
    <div class="csr">Ditambahkan: +${r.add} cm</div>
  </div>

  <div class="cstep final">
    <div class="csn">Langkah 9 — Total Akhir & Ukuran Komersial</div>
    <div class="csf">L<sub>total</sub> = L<sub>lacing</sub> + L<sub>eyelet</sub> + L<sub>extra</sub></div>
    <div class="csv">
      = ${r.lacing.toFixed(3)} + ${ey} + ${r.add} = 
      <span style="color:var(--kgl); font-size:19px; font-family:var(--fd)">${r.fin.toFixed(2)} cm</span><br><br>
      <strong style="color:var(--kg)">Pembulatan ke ukuran komersial:</strong><br>
      Tali sepatu dijual dalam ukuran standar: <em>45, 60, 75, 90, 100, 120, 140, 160, 180, 200 cm</em><br>
      Nilai kalkulasi <strong>${r.fin.toFixed(1)} cm</strong> dibulatkan ke atas ke ukuran terdekat.
    </div>
    <div class="csr" style="font-size:17px;">
      → Beli tali: <strong style="color:var(--kgl); font-size:22px;">${nearest(r.fin)} cm</strong>
    </div>
  </div>`;

  return h;
}

/* ── EXPORTS ── */
window.SC = { calc, nearest, stepsHTML, ARCH_LABELS, ARCH_FACTORS, ARCH_TIPS, MINFO, SIZES };