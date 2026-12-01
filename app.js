// =========================================================
// BANCO DE DADOS LOCAL (localStorage) - NOTADEZ
// =========================================================

const DB_KEYS = {
  USERS: 'notadez_usuarios',
  SESSION: 'notadez_sessao_atual',
  SESSIONS_LIST: 'notadez_monitorias'
};

function inicializarBancoDeDados() {
  if (!localStorage.getItem(DB_KEYS.USERS)) {
    const usuariosIniciais = [
      {
        id: 1,
        nome: 'Aluno Teste',
        email: 'aluno@notadez.com',
        whatsapp: '(61) 99999-0001',
        serie: '8º Ano - Fundamental',
        materia: 'Matemática',
        perfil: 'aluno',
        senha: '1234'
      },
      {
        id: 2,
        nome: 'Lucas Almeida',
        email: 'lucas.tutor@notadez.com',
        whatsapp: '(61) 98888-1111',
        serie: '3º Ano - Ensino Médio',
        materia: 'Matemática',
        perfil: 'tutor',
        senha: '1234'
      },
      {
        id: 3,
        nome: 'Mariana Costa',
        email: 'mariana.tutora@notadez.com',
        whatsapp: '(61) 98888-2222',
        serie: '2º Ano - Ensino Médio',
        materia: 'Português',
        perfil: 'tutor',
        senha: '1234'
      },
      {
        id: 4,
        nome: 'Pedro Henrique',
        email: 'pedro.tutor@notadez.com',
        whatsapp: '(61) 98888-3333',
        serie: '3º Ano - Ensino Médio',
        materia: 'Ciências',
        perfil: 'tutor',
        senha: '1234'
      }
    ];
    localStorage.setItem(DB_KEYS.USERS, JSON.stringify(usuariosIniciais));
  }

  if (!localStorage.getItem(DB_KEYS.SESSIONS_LIST)) {
    const monitoriasIniciais = [
      {
        id: 101,
        alunoEmail: 'aluno@notadez.com',
        materia: 'Matemática',
        tutorNome: 'Lucas Almeida',
        data: '2026-12-05',
        hora: '15:00',
        assunto: 'Revisão de Frações e Porcentagem',
        status: 'Confirmada'
      }
    ];
    localStorage.setItem(DB_KEYS.SESSIONS_LIST, JSON.stringify(monitoriasIniciais));
  }
}

function getUsuarios() {
  return JSON.parse(localStorage.getItem(DB_KEYS.USERS)) || [];
}

function getSessaoAtual() {
  return JSON.parse(localStorage.getItem(DB_KEYS.SESSION));
}

function getMonitorias() {
  return JSON.parse(localStorage.getItem(DB_KEYS.SESSIONS_LIST)) || [];
}

// =========================================================
// FUNÇÕES DA PÁGINA INICIAL (index.html)
// =========================================================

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
      <a href="painel.html" class="btn btn-warning btn-sm fw-bold me-2">
        <i class="bi bi-speedometer2 me-1"></i>Meu Painel (${primeiroNome})
      </a>
      <button type="button" class="btn btn-outline-light btn-sm" onclick="fazerLogout()">Sair</button>
    `;
  }
}

function fazerLogout() {
  localStorage.removeItem(DB_KEYS.SESSION);
  window.location.href = 'index.html';
}

// =========================================================
// AUTENTICAÇÃO (CADASTRO, LOGIN E LOGOUT)
// =========================================================

document.addEventListener('DOMContentLoaded', () => {
  inicializarBancoDeDados();
  atualizarNavbarIndex();
  animarContadores();

  const formCadastro = document.getElementById('formCadastro');
  if (formCadastro) {
    formCadastro.addEventListener('submit', (e) => {
      e.preventDefault();
      const usuarios = getUsuarios();
      const email = document.getElementById('cadEmail').value.trim().toLowerCase();
      const alerta = document.getElementById('cadastroAlert');

      if (usuarios.some(u => u.email === email)) {
        if (alerta) {
          alerta.innerHTML = `<div class="alert alert-danger py-2">Este e-mail já está cadastrado! Faça login.</div>`;
        }
        return;
      }

      const novoUsuario = {
        id: Date.now(),
        perfil: document.getElementById('cadPerfil').value,
        nome: document.getElementById('cadNome').value.trim(),
        email,
        whatsapp: document.getElementById('cadWhatsapp').value.trim(),
        serie: document.getElementById('cadSerie').value,
        materia: document.getElementById('cadMateria').value,
        senha: document.getElementById('cadSenha').value
      };

      usuarios.push(novoUsuario);
      localStorage.setItem(DB_KEYS.USERS, JSON.stringify(usuarios));
      localStorage.setItem(DB_KEYS.SESSION, JSON.stringify(novoUsuario));

      window.location.href = 'painel.html';
    });
  }

  const formLogin = document.getElementById('formLogin');
  if (formLogin) {
    formLogin.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim().toLowerCase();
      const senha = document.getElementById('loginSenha').value;
      const alerta = document.getElementById('loginAlert');

      const usuarios = getUsuarios();
      const usuarioEncontrado = usuarios.find(u => u.email === email && u.senha === senha);

      if (!usuarioEncontrado) {
        if (alerta) {
          alerta.innerHTML = `<div class="alert alert-danger py-2">E-mail ou senha incorretos.</div>`;
        }
        return;
      }

      localStorage.setItem(DB_KEYS.SESSION, JSON.stringify(usuarioEncontrado));
      window.location.href = 'painel.html';
    });
  }

  if (window.location.pathname.includes('painel.html')) {
    carregarPainel();
  }
});

// =========================================================
// FUNÇÕES DO PAINEL (painel.html)
// =========================================================

function carregarPainel() {
  const usuario = getSessaoAtual();
  if (!usuario) {
    window.location.href = 'index.html';
    return;
  }

  const badge = document.getElementById('painelUserBadge');
  const titulo = document.getElementById('boasVindasTitulo');
  const subtitulo = document.getElementById('boasVindasSubtitulo');

  if (badge) badge.innerText = `${usuario.nome} (${usuario.perfil.toUpperCase()})`;
  if (titulo) titulo.innerText = `Olá, ${usuario.nome}!`;
  if (subtitulo) subtitulo.innerText = `${usuario.serie} • Foco em ${usuario.materia}`;

  renderizarTutores();
  renderizarMonitorias();

  const formAgendar = document.getElementById('formAgendar');
  if (formAgendar) {
    formAgendar.addEventListener('submit', (e) => {
      e.preventDefault();
      const monitorias = getMonitorias();

      const novaMonitoria = {
        id: Date.now(),
        alunoEmail: usuario.email,
        materia: document.getElementById('agMateria').value,
        tutorNome: document.getElementById('agTutor').value,
        data: document.getElementById('agData').value,
        hora: document.getElementById('agHora').value,
        assunto: document.getElementById('agAssunto').value.trim(),
        status: 'Agendada'
      };

      monitorias.push(novaMonitoria);
      localStorage.setItem(DB_KEYS.SESSIONS_LIST, JSON.stringify(monitorias));

      const modalEl = document.getElementById('modalAgendar');
      if (modalEl && typeof bootstrap !== 'undefined') {
        const modalInst = bootstrap.Modal.getInstance(modalEl);
        if (modalInst) modalInst.hide();
      }

      formAgendar.reset();
      renderizarMonitorias();
    });
  }
}

function renderizarTutores() {
  const container = document.getElementById('listaTutoresContainer');
  const selectTutor = document.getElementById('agTutor');
  if (!container || !selectTutor) return;

  const tutores = getUsuarios().filter(u => u.perfil === 'tutor');
  container.innerHTML = '';
  selectTutor.innerHTML = '';

  tutores.forEach(tutor => {
    const digitos = (tutor.whatsapp || '').replace(/\D/g, '');
    const foneWa = digitos.startsWith('55') ? digitos : `55${digitos}`;

    container.innerHTML += `
      <div class="border rounded p-3 mb-2 d-flex justify-content-between align-items-center">
        <div>
          <h6 class="fw-bold mb-0">${tutor.nome}</h6>
          <small class="text-muted">${tutor.serie} • <span class="badge bg-info text-dark">${tutor.materia}</span></small>
        </div>
        <a href="https://wa.me/${foneWa}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-success btn-sm" title="Chamar no WhatsApp">
          <i class="bi bi-whatsapp"></i>
        </a>
      </div>
    `;

    selectTutor.innerHTML += `<option value="${tutor.nome}">${tutor.nome} (${tutor.materia})</option>`;
  });
}

function formatarDataBR(dataISO) {
  if (!dataISO || !dataISO.includes('-')) return dataISO || '';
  return dataISO.split('-').reverse().join('/');
}

function renderizarMonitorias() {
  const usuario = getSessaoAtual();
  const contador = document.getElementById('contadorMonitorias');
  const tbody = document.getElementById('tabelaMonitorias');
  if (!usuario || !tbody) return;

  const minhas = getMonitorias().filter(
    m => m.alunoEmail === usuario.email || m.tutorNome === usuario.nome
  );

  if (contador) contador.innerText = minhas.length;
  tbody.innerHTML = '';

  if (minhas.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center text-muted py-4">
          Nenhuma monitoria agendada ainda. Clique em "Nova Monitoria".
        </td>
      </tr>
    `;
    return;
  }

  minhas.forEach(m => {
    tbody.innerHTML += `
      <tr>
        <td class="fw-semibold">
          ${m.materia}<br>
          <small class="text-muted fw-normal">${m.assunto}</small>
        </td>
        <td>${m.tutorNome}</td>
        <td>${formatarDataBR(m.data)} às ${m.hora}</td>
        <td><span class="badge bg-success">${m.status}</span></td>
        <td>
          <button type="button" class="btn btn-outline-danger btn-sm" onclick="cancelarMonitoria(${m.id})">
            Cancelar
          </button>
        </td>
      </tr>
    `;
  });
}

function cancelarMonitoria(id) {
  const monitorias = getMonitorias().filter(m => m.id !== id);
  localStorage.setItem(DB_KEYS.SESSIONS_LIST, JSON.stringify(monitorias));
  renderizarMonitorias();
}
