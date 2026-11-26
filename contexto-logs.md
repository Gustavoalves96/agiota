# Contexto: logs de auditoria (exercício "APIs - Seguranca2")

Feito em outro PC, **sem MySQL**: o código compila (`npm run typecheck`), o servidor sobe e as rotas aparecem no Swagger, mas **nada que usa o banco foi testado**. Este arquivo existe para terminar a verificação no PC da faculdade.

## O que o exercício pede (PDF, slide 10) e onde está

| Item | Onde |
|---|---|
| 1. Model `Log` (tabela `logs`): id, descricao, complemento, createdAt, usuarioId → Usuario | `prisma/schema.prisma` + `prisma/migrations/20261126120000_add_logs/` |
| 2. Log de login, senha inválida e ação suspeita | `src/routes/login.ts` e `src/routes/pagamentos.ts` (DELETE) |
| 3. Rota que lista os logs com o nome do usuário | `GET /logs` em `src/routes/logs.ts` |
| 4. Rota que pesquisa os logs pelo id do usuário | `GET /logs/usuario/:usuarioId` em `src/routes/logs.ts` |

Decisões:
- `usuarioId` é **opcional** (`Int?`), porque as rotas não exigem token e às vezes não se sabe quem fez a ação.
- **Ação suspeita** = estorno (DELETE) de pagamento com `forma = DINHEIRO`. O log é gravado dentro da mesma transação do estorno. O usuário vem do token, se ele for enviado (`Authorization: Bearer <token>`). Quem lê o token é `usuarioDoToken` em `src/lib/log.ts`.
- O log de login guarda só o IP, sem a senha. Login com e-mail inexistente não grava log, porque não há usuário para relacionar.
- As rotas de log devolvem apenas o `nome` do usuário (`select`), sem e-mail nem senha.

## Passos no PC da faculdade

1. **Pare o servidor** (`Ctrl+C` no `npm run dev`). Com ele rodando, o Windows trava o arquivo do Prisma e o passo 4 falha com `EPERM`.
2. `git status`: se houver alterações não commitadas, faça commit delas antes (ou `git stash`).
3. `git pull`
4. `npx prisma migrate dev`: cria a tabela `logs` e regera o Prisma Client.
5. `npm run dev`

O `.env` não muda. Nenhuma dependência nova foi adicionada, então não precisa de `npm install`.

## Roteiro de teste (Bruno ou Swagger em http://localhost:3000/docs)

1. `POST /login` com a senha **errada** → 400.
2. `POST /login` com a senha certa → 200. Copie o `token` e o `id`.
3. Crie um pagamento com `"forma": "DINHEIRO"` e estorne com `DELETE /pagamentos/:id` mandando o header `Authorization: Bearer <token>` (a requisição "Estornar pagamento" do Bruno está com `auth: none`: ajustar).
4. `GET /logs` → devem aparecer 3 logs (senha inválida, login, estorno), cada um com `usuario.nome`.
5. `GET /logs/usuario/<id>` → só os logs daquele usuário. `GET /logs/usuario/abc` → 400.
6. No MySQL, `SELECT * FROM logs;` confirma a gravação.

## Se algo der errado

| Sintoma | Causa provável | Solução |
|---|---|---|
| `git pull` reclama de alterações locais | Mudanças feitas na faculdade e não commitadas | `git stash`, `git pull`, `git stash pop` (ou commit e depois pull) |
| `git pull` com conflito | Commits feitos lá e não enviados | Resolver o conflito; em `schema.prisma`, manter as duas mudanças |
| `migrate dev` fala em *drift* ou pede para resetar | O banco de lá tem algo que as migrations não têm (ex.: tabela `logs` criada à mão) | **Não aceitar o reset sem pensar: ele apaga os dados.** Ver o que difere; se os dados forem só de teste, aceitar |
| `EPERM ... query_engine` | Servidor rodando durante o `migrate`/`generate` | Parar o servidor e rodar `npx prisma generate` |
| `Property 'log' does not exist on type PrismaClient` | Client não foi regerado | `npx prisma generate` |
| Log do estorno sai com `usuarioId: null` | Token não enviado ou expirado (vale 15 min) | Fazer login de novo e mandar o header |
| `GET /logs` → 500 | Ver o erro no terminal do servidor (geralmente a tabela não existe → passo 4) | |

## Pendências conhecidas (não pedidas no exercício)

- As rotas `/logs` são abertas, como o resto da API (não há middleware de autenticação).
- Não há log para tentativa de login com e-mail inexistente.
