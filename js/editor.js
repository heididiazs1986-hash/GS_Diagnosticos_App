/* Editor de fotos: encuadre (arrastrar), zoom, giro, brillo y contraste. Devuelve un JPEG listo para el informe. */
(function (root) {
  'use strict';
  const ASP = [['3:2 (informe)', 1.5], ['4:3', 4 / 3], ['1:1', 1], ['16:9', 16 / 9]];
  function abrir(src) {
    return new Promise(res => {
      const img = new Image();
      img.onload = () => {
        const st = { z: 1, x: 0, y: 0, rot: 0, br: 100, ct: 100, asp: 1.5 };
        const m = document.createElement('div'); m.className = 'ed-bg';
        m.innerHTML = `<div class="ed"><canvas></canvas><div class="ed-ctl">
<label>Proporción<select data-k="asp">${ASP.map(a => `<option value="${a[1]}">${a[0]}</option>`).join('')}</select></label>
<label>Zoom<input data-k="z" type="range" min="1" max="4" step="0.01" value="1"></label>
<label>Brillo<input data-k="br" type="range" min="50" max="150" value="100"></label>
<label>Contraste<input data-k="ct" type="range" min="50" max="150" value="100"></label>
<div class="ed-btns"><button data-a="izq">Girar ⟲</button><button data-a="der">Girar ⟳</button><button data-a="rest">Restablecer</button><span style="flex:1"></span><button data-a="no">Cancelar</button><button data-a="si" class="pri">Guardar</button></div></div></div>`;
        document.body.appendChild(m);
        const cv = m.querySelector('canvas'), W = 720;
        const dibujar = (c, w, h, k) => {
          c.fillStyle = '#222'; c.fillRect(0, 0, w, h);
          const q = st.rot % 180 !== 0, rw = q ? img.height : img.width, rh = q ? img.width : img.height, base = Math.max(w / rw, h / rh) * st.z;
          c.save(); c.filter = `brightness(${st.br}%) contrast(${st.ct}%)`; c.translate(w / 2 + st.x * k, h / 2 + st.y * k); c.rotate(st.rot * Math.PI / 180); c.scale(base, base); c.drawImage(img, -img.width / 2, -img.height / 2); c.restore();
        };
        const pintar = () => { cv.width = W; cv.height = Math.round(W / st.asp); dibujar(cv.getContext('2d'), cv.width, cv.height, 1); };
        pintar();
        m.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; st[k] = parseFloat(e.target.value); pintar(); });
        let dr = null; cv.onpointerdown = e => { dr = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); };
        cv.onpointermove = e => { if (!dr) return; const f = cv.width / cv.getBoundingClientRect().width; st.x += (e.clientX - dr[0]) * f; st.y += (e.clientY - dr[1]) * f; dr = [e.clientX, e.clientY]; pintar(); };
        cv.onpointerup = () => { dr = null; };
        cv.onwheel = e => { e.preventDefault(); st.z = Math.min(4, Math.max(1, st.z + (e.deltaY < 0 ? 0.1 : -0.1))); m.querySelector('[data-k=z]').value = st.z; pintar(); };
        m.addEventListener('click', e => {
          const a = e.target.dataset.a; if (!a) return;
          if (a === 'izq') st.rot = (st.rot + 270) % 360; else if (a === 'der') st.rot = (st.rot + 90) % 360;
          else if (a === 'rest') { Object.assign(st, { z: 1, x: 0, y: 0, rot: 0, br: 100, ct: 100 }); m.querySelectorAll('input[type=range]').forEach(r => r.value = r.dataset.k === 'z' ? 1 : 100); }
          else { m.remove(); if (a === 'no') return res(null); const o = document.createElement('canvas'); o.width = 1200; o.height = Math.round(1200 / st.asp); dibujar(o.getContext('2d'), o.width, o.height, o.width / W); return o.toBlob(b => res(b), 'image/jpeg', 0.9); }
          pintar();
        });
      };
      img.src = src;
    });
  }
  root.GSED = { abrir };
})(typeof window !== 'undefined' ? window : globalThis);
