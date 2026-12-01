const API_BASE_URL = 'https://nota-dez-api.onrender.com';
const SESSION_KEY = 'notadez_sessao_atual';

function getSessaoAtual() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

function setSessaoAtual(usuario) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(usuario));
}

function limparSessaoAtual() {
  sessionStorage.removeItem(SESSION_KEY);
}

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Erro HTTP ${response.status}`);
  }
  return data;
}

function abrirCadastro(perfil = 'aluno', materia = '') {
  const loginModalEl = document.getElementById('modalLogin');
  if (loginModalEl && typeof bootstrap !== 'undefined') {
    const loginModal = bootstrap.Modal.getInstance(loginModalEl);
    if (loginModal) loginModal.hide();
  }

  const cadPerfil = document.getElementById('cadPerfil');
  const cadMateria = document.getElementById('cadMateria');
  if (cadPerfil) cadPerfil.value = perfil;
  if (materia && cadMateria) cadMateria.value = materia;

  const cadModalEl = document.getElementById('modalCadastro');
  if (cadModalEl && typeof bootstrap !== 'undefined') {
    const cadModal = new bootstrap.Modal(cadModalEl);
    cadModal.show();
  }
}

function animarContadores() {
  const contadores = document.querySelectorAll('.counter[data-target]');
  contadores.forEach(counter => {
    const alvo = Number(counter.getAttribute('data-target'));
    if (Number.isNaN(alvo)) return;

    let atual = 0;
    const incremento = Math.max(1, Math.ceil(alvo / 40));

    const timer = setInterval(() => {
      atual += incremento;
      if (atual >= alvo) {
        counter.innerText = alvo;
        clearInterval(timer);
      } else {
        counter.innerText = atual;
      }
    }, 30);
  });
}

function atualizarNavbarIndex() {
  const navAuth = document.getElementById('nav-auth-area');
  if (!navAuth) return;

  const usuario = getSessaoAtual();
  if (usuario) {
    const primeiroNome = usuario.nome ? usuario.nome.split(' ')[0] : 'Usuário';
    navAuth.innerHTML = `
      <a href="./painel.html" class="btn btn-warning btn-sm fw-bold">Meu Painel (${primeiroNome})</a>
      <button type="button" class="btn btn-outline-light btn-sm" onclick="fazerLogout()">Sair</button>
    `;
  }
}

function fazerLogout() {
  limparSessaoAtual();
  window.location.href = './index.html';
}

document.addEventListener('DOMContentLoaded', () => {
  atualizarNavbarIndex();
  animarContadores();

  const formCadastro = document.getElementById('formCadastro');
  if (formCadastro) {
    formCadastro.addEventListener('submit', async (e) => {
      e.preventDefault();
      const alerta = document.getElementById('cadastroAlert');
      if (alerta) alerta.innerHTML = '';

      const payload = {
        perfil: document.getElementById('cadPerfil').value,
        nome: document.getElementById('cadNome').value.trim(),
        email: document.getElementById('cadEmail').value.trim().toLowerCase(),
        whatsapp: document.getElementById('cadWhatsapp').value.trim(),
        serie: document.getElementById('cadSerie').value.trim(),
        materia: document.getElementById('cadMateria').value,
        senha: document.getElementById('cadSenha').value
      };

      try {
        const data = await apiRequest('/api/auth/cadastro', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        setSessaoAtual(data.usuario);
        window.location.href = './painel.html';
      } catch (err) {
        if (alerta) {
          alerta.innerHTML = `<div class="alert alert-danger py-2">${err.message}</div>`;
        }
      }
    });
  }

  const formLogin = document.getElementById('formLogin');
  if (formLogin) {
    formLogin.addEventListener('submit', async (e) => {
      e.preventDefault();
      const alerta = document.getElementById('loginAlert');
      if (alerta) alerta.innerHTML = '';

      const payload = {
        email: document.getElementById('loginEmail').value.trim().toLowerCase(),
        senha: document.getElementById('loginSenha').value
      };

      try {
        const data = await apiRequest('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        setSessaoAtual(data.usuario);
        window.location.href = './painel.html';
      } catch (err) {
        if (alerta) {
          alerta.innerHTML = `<div class="alert alert-danger py-2">${err.message}</div>`;
        }
      }
    });
  }

  if (window.location.pathname.includes('painel.html')) {
    carregarPainel();
  }
});

async function carregarPainel() {
  const usuario = getSessaoAtual();
  if (!usuario) {
    window.location.href = './index.html';
    return;
  }

  const badge = document.getElementById('painelUserBadge');
  const titulo = document.getElementById('boasVindasTitulo');
  const subtitulo = document.getElementById('boasVindasSubtitulo');

  if (badge) badge.innerText = `${usuario.nome} (${usuario.perfil.toUpperCase()})`;
  if (titulo) titulo.innerText = `Olá, ${usuario.nome}!`;
  if
