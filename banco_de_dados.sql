CREATE DATABASE IF NOT EXISTS notadez_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE notadez_db;

CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    whatsapp VARCHAR(20) NOT NULL,
    serie VARCHAR(50) NOT NULL,
    perfil ENUM('aluno', 'tutor') NOT NULL DEFAULT 'aluno',
    senha_hash VARCHAR(255) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE materias (
    id_materia INT AUTO_INCREMENT PRIMARY KEY,
    nome_materia VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE monitorias (
    id_monitoria INT AUTO_INCREMENT PRIMARY KEY,
    id_aluno INT NOT NULL,
    id_tutor INT NOT NULL,
    id_materia INT NOT NULL,
    data_aula DATE NOT NULL,
    hora_aula TIME NOT NULL,
    assunto TEXT NOT NULL,
    nota_avaliacao DECIMAL(4,2) DEFAULT NULL,
    status ENUM('Agendada', 'Confirmada', 'Concluida', 'Cancelada') DEFAULT 'Agendada',
    CONSTRAINT fk_monitoria_aluno FOREIGN KEY (id_aluno) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_monitoria_tutor FOREIGN KEY (id_tutor) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_monitoria_materia FOREIGN KEY (id_materia) REFERENCES materias(id_materia)
);

INSERT INTO materias (nome_materia) VALUES
('Matemática'),
('Português'),
('Ciências'),
('História'),
('Geografia'),
('Inglês');
