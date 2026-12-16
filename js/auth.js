(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KU = 'gse-usuarios-v1', KS = 'gse-sesion-v1';
  const ROLES = ['Administrador', 'Usuario'];
  const leer = () => { try { return JSON.parse(localStorage.getItem(KU)) || []; } catch (e) { return []; } };
  const guardar = l => localStorage.setItem(KU, JSON.stringify(l));
  const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u)));
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function hash(pw, salt) {
    const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
    return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' }, k, 256));
  }
  async function crear(usuario, pw, rol) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    return { usuario, rol, salt: b64(salt), h: await hash(pw, salt) };
  }
  async function verificar(usuario, pw) {
    const u = leer().find(x => x.usuario.toLowerCase() === usuario.trim().toLowerCase());
    if (!u) return null;
    return (await hash(pw, unb64(u.salt))) === u.h ? u : null;
  }
  const yo = () => { try { return JSON.parse(sessionStorage.getItem(KS)); } catch (e) { return null; } };
  const FOOT = '<small class="dev">Desarrollado por Heidi Díaz</small>';

  function pantalla() {
    const primera = leer().length === 0;
    let el = $('#login');
    if (!el) { el = document.createElement('div'); el.id = 'login'; document.body.appendChild(el); }
    el.innerHTML = `<form class="lg"><div class="brand"><span class="gs">GS</span><b>Engineering</b></div><h2>${primera ? 'Crear administrador' : 'Ingresar'}</h2>
<label class="f">Usuario<input name="u" autocomplete="username" required autofocus></label>
<label class="f">Contraseña<input name="p" type="password" autocomplete="${primera ? 'new-password' : 'current-password'}" required minlength="${primera ? 6 : 1}"></label>
${primera ? '<label class="f">Confirmar contraseña<input name="p2" type="password" autocomplete="new-password" required></label>' : ''}
<div class="err" id="lgErr"></div><button class="pri" type="submit">${primera ? 'Crear y entrar' : 'Entrar'}</button>${FOOT}</form>`;
    $('form', el).onsubmit = async e => {
      e.preventDefault();
      const f = e.target, u = f.u.value.trim(), p = f.p.value, err = $('#lgErr');
      if (primera) {
        if (p !== f.p2.value) { err.textContent = 'Las contraseñas no coinciden'; return; }
        const n = await crear(u, p, 'Administrador'); guardar([n]); entrar(n);
      } else {
        const n = await verificar(u, p);
        if (!n) { err.textContent = 'Usuario o contraseña incorrectos'; return; }
        entrar(n);
      }
    };
  }
  function entrar(u) {
    sessionStorage.setItem(KS, JSON.stringify({ usuario: u.usuario, rol: u.rol }));
    const el = $('#login'); if (el) el.remove();
    document.body.classList.remove('lock');
    aplicar();
  }
  function salir() { sessionStorage.removeItem(KS); location.reload(); }

  function aplicar() {
    const s = yo(); if (!s) return;
    const admin = s.rol === 'Administrador';
    const bu = $('#tabs button[data-t=usuarios]'); if (bu) bu.hidden = !admin;
    const info = $('#sesion'); if (info) info.innerHTML = `<span>${esc(s.usuario)}</span><button class="ghost" id="btnSalir">Salir</button>`;
    const bs = $('#btnSalir'); if (bs) bs.onclick = salir;
    if (admin) panelUsuarios();
  }

  function panelUsuarios(msg) {
    const sec = $('#usuarios'); if (!sec) return;
    const l = leer().slice().sort((a, b) => a.usuario.localeCompare(b.usuario, 'es')), s = yo();
    sec.innerHTML = `<div class="ph"><div><small>ACCESO</small><h1>Usuarios</h1></div></div>
<div class="card"><h3>Nuevo usuario</h3><form class="row" id="nu"><label class="f">Usuario<input name="u" required autocomplete="off"></label><label class="f">Contraseña<input name="p" type="password" required minlength="6" autocomplete="new-password"></label><label class="f">Rol<select name="r">${ROLES.map(r => `<option>${r}</option>`).join('')}</select></label><button class="pri" type="submit">Crear</button><span class="muted">${esc(msg || '')}</span></form></div>
<div class="card"><table><thead><tr><th>Usuario</th><th>Rol</th><th></th></tr></thead><tbody>${l.map(u => `<tr><td>${esc(u.usuario)}</td><td>${u.rol}</td><td class="r"><button data-cp="${esc(u.usuario)}">Cambiar contraseña</button> ${u.usuario === s.usuario ? '' : `<button class="x" data-del="${esc(u.usuario)}">Eliminar</button>`}</td></tr>`).join('')}</tbody></table></div>
<footer>Desarrollado por Heidi Díaz</footer>`;
    $('#nu').onsubmit = async e => {
      e.preventDefault(); const f = e.target, u = f.u.value.trim();
      if (leer().some(x => x.usuario.toLowerCase() === u.toLowerCase())) return panelUsuarios('Ese usuario ya existe');
      const n = await crear(u, f.p.value, f.r.value); guardar([...leer(), n]); panelUsuarios('Usuario creado');
    };
    sec.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.del) { if (!confirm('¿Eliminar a ' + b.dataset.del + '?')) return; guardar(leer().filter(x => x.usuario !== b.dataset.del)); panelUsuarios('Usuario eliminado'); }
      if (b.dataset.cp) {
        const p = prompt('Nueva contraseña para ' + b.dataset.cp + ' (mínimo 6 caracteres)'); if (!p || p.length < 6) return;
        const L = leer(), i = L.findIndex(x => x.usuario === b.dataset.cp), n = await crear(L[i].usuario, p, L[i].rol); L[i] = n; guardar(L); panelUsuarios('Contraseña actualizada');
      }
    };
  }

  document.body.classList.add('lock');
  if (yo()) { document.body.classList.remove('lock'); aplicar(); } else pantalla();
})();
