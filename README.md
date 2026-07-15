# SolidView — React + Laravel

Visualizador 3D no estilo SolidWorks com backend Laravel para gerenciar projetos (nome, descrição, modelo e preview).

## Estrutura

- Frontend React (raiz do repositório)
- Backend Laravel em `backend/`

## Como rodar

### 1. API Laravel

```bash
cd backend
php artisan serve --host=127.0.0.1 --port=8000
```

### 2. Frontend

```bash
npm install
npm run dev
```

Abra http://localhost:5173/

O Vite faz proxy de `/api` e `/storage` para o Laravel.

## Fluxo no navegador

1. **Novo projeto** — defina o nome e a descrição
2. **Abrir arquivo** — STL/OBJ/GLTF/GLB (exportado do SolidWorks)
3. **Salvar modelo no servidor** — envia o arquivo para o Laravel
4. **Renomear / editar descrição** — no painel do projeto ativo
5. **Salvar projeto** — guarda cor, grade e modo de exibição
6. **Gerar imagem** — baixa PNG e salva preview no servidor

## API

| Método | Rota | Ação |
|--------|------|------|
| GET | `/api/projects` | Listar |
| POST | `/api/projects` | Criar |
| GET | `/api/projects/{id}` | Detalhe |
| PUT | `/api/projects/{id}` | Atualizar |
| DELETE | `/api/projects/{id}` | Excluir |
| POST | `/api/projects/{id}/model` | Upload do modelo 3D |
| POST | `/api/projects/{id}/preview` | Upload do preview PNG |
