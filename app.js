const express = require('express');
const app = express();
app.use(express.json());

// Arrays simulando as tabelas do banco de dados
let filmes = [
    { id: 1, titulo: "Matrix", genero: "Ficção Científica", ano_lancamento: 1999 },
    { id: 2, titulo: "O Poderoso Chefão", genero: "Drama", ano_lancamento: 1972 },
    { id: 3, titulo: "Interestelar", genero: "Ficção Científica", ano_lancamento: 2014 }
];

let usuarios = [
    { id: 1, nome: "João Silva", email: "joao@email.com", plano: "Premium" },
    { id: 2, nome: "Maria Santos", email: "maria@email.com", plano: "Básico" },
    { id: 3, nome: "Pedro Oliveira", email: "pedro@email.com", plano: "Básico" }
];

let favoritos = [
    { id: 1, id_usuario: 1, id_filme: 1 },
    { id: 2, id_usuario: 1, id_filme: 3 },
    { id: 3, id_usuario: 2, id_filme: 2 }
];

// Contadores para IDs únicos
let proximoIdFilme = 4;
let proximoIdUsuario = 4;
let proximoIdFavorito = 4;

// ============ ENDPOINTS DE FILMES ============

// GET /filmes - Listar todos os filmes
app.get('/filmes', (req, res) => {
    res.json(filmes);
});

// POST /filmes - Cadastrar novo filme
app.post('/filmes', (req, res) => {
    const { titulo, genero, ano_lancamento } = req.body;
    
    const novoFilme = {
        id: proximoIdFilme,
        titulo: titulo,
        genero: genero,
        ano_lancamento: ano_lancamento
    };
    
    filmes.push(novoFilme);
    proximoIdFilme++;
    
    res.status(201).json(novoFilme);
});

// DELETE /filmes/:id - Remover filme
app.delete('/filmes/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = filmes.findIndex(filme => filme.id === id);
    
    filmes.splice(index, 1);
    favoritos = favoritos.filter(fav => fav.id_filme !== id);
    
    res.json({ mensagem: "Filme removido com sucesso" });
});

// ============ ENDPOINTS DE USUÁRIOS ============

// GET /usuarios - Listar todos os usuários
app.get('/usuarios', (req, res) => {
    res.json(usuarios);
});

// POST /usuarios - Cadastrar novo usuário
app.post('/usuarios', (req, res) => {
    const { nome, email, plano } = req.body;
    
    const novoUsuario = {
        id: proximoIdUsuario,
        nome: nome,
        email: email,
        plano: plano
    };
    
    usuarios.push(novoUsuario);
    proximoIdUsuario++;
    
    res.status(201).json(novoUsuario);
});

// PUT /usuarios/:id - Atualizar usuário
app.put('/usuarios/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const usuario = usuarios.find(user => user.id === id);
    
    const { nome, email, plano } = req.body;
    
    if (nome) usuario.nome = nome;
    if (email) usuario.email = email;
    if (plano) usuario.plano = plano;
    
    res.json(usuario);
});

// ============ ENDPOINTS DE FAVORITOS ============

// POST /favoritos - Adicionar filme aos favoritos
app.post('/favoritos', (req, res) => {
    const { id_usuario, id_filme } = req.body;
    
    const novoFavorito = {
        id: proximoIdFavorito,
        id_usuario: id_usuario,
        id_filme: id_filme
    };
    
    favoritos.push(novoFavorito);
    proximoIdFavorito++;
    
    res.status(201).json(novoFavorito);
});

// GET /favoritos - Listar todos os favoritos
app.get('/favoritos', (req, res) => {
    const favoritosDetalhados = favoritos.map(fav => {
        const usuario = usuarios.find(u => u.id === fav.id_usuario);
        const filme = filmes.find(f => f.id === fav.id_filme);
        
        return {
            id: fav.id,
            usuario: usuario.nome,
            email: usuario.email,
            filme: filme.titulo,
            genero: filme.genero,
            id_usuario: fav.id_usuario,
            id_filme: fav.id_filme
        };
    });
    
    res.json(favoritosDetalhados);
});

// GET /favoritos/usuario/:id_usuario - Favoritos de um usuário específico
app.get('/favoritos/usuario/:id_usuario', (req, res) => {
    const id_usuario = parseInt(req.params.id_usuario);
    const usuario = usuarios.find(u => u.id === id_usuario);
    
    const favoritosUsuario = favoritos
        .filter(fav => fav.id_usuario === id_usuario)
        .map(fav => {
            const filme = filmes.find(f => f.id === fav.id_filme);
            return {
                id_favorito: fav.id,
                id_filme: fav.id_filme,
                titulo: filme.titulo,
                genero: filme.genero,
                ano_lancamento: filme.ano_lancamento
            };
        });
    
    res.json({
        usuario: usuario.nome,
        email: usuario.email,
        plano: usuario.plano,
        favoritos: favoritosUsuario
    });
});

// Rota inicial
app.get('/', (req, res) => {
    res.json({
        mensagem: "Bem-vindo à API CineStream!",
        rotas_disponiveis: {
            filmes: {
                get: "/filmes",
                post: "/filmes",
                delete: "/filmes/:id"
            },
            usuarios: {
                get: "/usuarios",
                post: "/usuarios",
                put: "/usuarios/:id"
            },
            favoritos: {
                post: "/favoritos",
                get: "/favoritos",
                getUsuario: "/favoritos/usuario/:id_usuario"
            }
        }
    });
});

// Inicia o servidor
function iniciarServidor(porta) {
    const server = app.listen(porta, () => {
        console.log(`Servidor CineStream rodando na porta ${porta}`);
        console.log(`Acesse: http://localhost:${porta}`);
    });

    server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.log(`Porta ${porta} ocupada, tentando porta ${porta + 1}...`);
            iniciarServidor(porta + 1);
        }
    });
}

iniciarServidor(3000);