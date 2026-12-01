const STORAGE_KEYS = {
  USUARIOS: 'notadez_usuarios_v1',
  MONITORIAS: 'notadez_monitorias_v1',
  SESSAO: 'notadez_sessao_atual_v1'
};

const USUARIOS_PADRAO = [
  {
    perfil: 'tutor',
    nome: 'Lucas Almeida',
    email: 'lucas.tutor@notadez.edu.br',
    whatsapp: '61999990001',
    serie: '3º Ano / ADS',
    materia: 'Matemática',
    senha: '123'
  },
  {
    perfil: 'tutor',
    nome: 'Mariana Souza',
    email: 'mariana.tutora@notadez.edu.br',
    whatsapp: '61999990002',
    serie: '4º Semestre',
    materia: 'Programação',
    senha: '123'
  },
  {
    perfil: 'tutor',
    nome: 'Rafael Costa',
    email: 'rafael.tutor@notadez.edu.br',
    whatsapp: '61999990003',
    serie: '2º Ano',
    materia: 'Física',
    senha: '123'
  }
];

const MONITORIAS_PADRAO = [
  {
    id: 1,
    alunoEmail: 'aluno.teste@notadez.edu.br',
    materia: 'Matemática',
    tutorNome: 'Lucas Almeida',
    data: '2026-12-05',
    hora: '19:00',
    assunto: 'Funções e revisão para prova',
    status: 'Confirmada'
  }
];

function lerStorage(chave, fallback) {
  try {
    const bruto = localStorage.getItem(chave);
    if (!bruto) {
      localStorage.setItem(chave, JSON.stringify(fallback));
      return structuredClone ? structuredClone(fallback) : JSON.parse(JSON.stringify(fallback));
    }
    return JSON.parse(bruto);
  } catch {
    return fallback;
  }
}

function salvarStorage(chave, valor) {
  localStorage.setItem(chave, JSON.stringify(valor));
}

function getUsuarios() {
  return lerStorage(STORAGE_KEYS.USUARIOS, USUARIOS_PADRAO);
}

function setUsuarios(lista) {
  salvarStorage(STORAGE_KEYS.USUARIOS, lista);
}

function getMonitorias() {
  return lerStorage(STORAGE_KEYS.MONITORIAS, MONITORIAS_PADRAO);
}

function setMonitorias(lista) {
  salvarStorage(STORAGE_KEYS.MONITORIAS, lista);
}

function getSessaoAtual() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEYS.SESSAO)) ||
      JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSAO));
  } catch {
    return null;
  }
}

function setSessaoAtual(usuario) {
  sessionStorage.setItem(STORAGE_KEYS.SESSAO, JSON.stringify(usuario));
  localStorage.setItem(STORAGE_KEYS.SESSAO, JSON.stringify(usuario));
}

function limparSessaoAtual() {
  sessionStorage.removeItem(STORAGE_KEYS.SESSAO);
  localStorage.removeItem(STORAGE_KEYS.SESSAO);
}

function abrirCadastro(perfil = 'aluno', materia = '') {
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }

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
    const cadModal = bootstrap.Modal.getOrCreateInstance(cadModalEl);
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

document.addEventListener('hide.bs.modal', () => {
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  getUsuarios();
  getMonitorias();
  atualizarNavbarIndex();
  animarContadores();

  const formCadastro = document.getElementById('formCadastro');
  if (formCadastro) {
    formCadastro.addEventListener('submit', (e) => {
      e.preventDefault();
      const alerta = document.getElementById('cadastroAlert');
      if (alerta) alerta.innerHTML = '';

      const novoUsuario = {
        perfil: document.getElementById('cadPerfil').value,
        nome: document.getElementById('cadNome').value.trim(),
        email: document.getElementById('cadEmail').value.trim().toLowerCase(),
        whatsapp: document.getElementById('cadWhatsapp').value.trim(),
        serie: document.getElementById('cadSerie').value.trim(),
        materia: document.getElementById('cadMateria').value,
        senha: document.getElementById('cadSenha').value
      };

      const usuarios = getUsuarios();
      const jaExiste = usuarios.some(u => u.email.toLowerCase() === novoUsuario.email);
      if (jaExiste) {
        if (alerta) {
          alerta.innerHTML = '<div class="alert alert-danger py-2">Este e-mail já está cadastrado.</div>';
        }
        return;
      }

      usuarios.push(novoUsuario);
      setUsuarios(usuarios);
      setSessaoAtual(novoUsuario);
      window.location.href = './painel.html';
    });
  }

  const formLogin = document.getElementById('formLogin');
  if (formLogin) {
    formLogin.addEventListener('submit', (e) => {
      e.preventDefault();
      const alerta = document.getElementById('loginAlert');
      if (alerta) alerta.innerHTML = '';

      const email = document.getElementById('loginEmail').value.trim().toLowerCase();
      const senha = document.getElementById('loginSenha').value;

      const usuarios = getUsuarios();
      const encontrado = usuarios.find(
        u => u.email.toLowerCase() === email && u.senha === senha
      );

      if (!encontrado) {
        if (alerta) {
          alerta.innerHTML = '<div class="alert alert-danger py-2">E-mail ou senha inválidos.</div>';
        }
        return;
      }

      setSessaoAtual(encontrado);
      window.location.href = './painel.html';
    });
  }

  if (window.location.pathname.includes('painel.html')) {
    carregarPainel();
  }
});

function carregarPainel() {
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
  if (subtitulo) subtitulo.innerText = `${usuario.serie} • Foco em ${usuario.materia}`;

  renderizarTutores();
  renderizarMonitorias();

  const formAgendar = document.getElementById('formAgendar');
  if (formAgendar && !formAgendar.dataset.bound) {
    formAgendar.dataset.bound = 'true';
    formAgendar.addEventListener('submit', (e) => {
      e.preventDefault();

      const novaMonitoria = {
        id: Date.now(),
        alunoEmail: usuario.email,
        materia: document.getElementById('agMateria').value,
        tutorNome: document.getElementById('agTutor').value,
        data: document.getElementById('agData').value,
        hora: document.getElementById('agHora').value,
        assunto: document.getElementById('agAssunto').value.trim(),
        status: 'Confirmada'
      };

      const monitorias = getMonitorias();
      monitorias.push(novaMonitoria);
      setMonitorias(monitorias);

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

  const todas = getMonitorias();
  const minhas = todas.filter(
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
  const atualizadas = getMonitorias().filter(m => m.id !== id);
  setMonitorias(atualizadas);
  renderizarMonitorias();
}
