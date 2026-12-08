# Auditoria de integração Supabase

## Resultado estático da revisão

- A URL fornecida (`https://nzqglmeexahcziojwbgb.supabase.co`) tem o formato válido de URL de projeto Supabase. A configuração presente no repositório é apenas `.env.example`; esse arquivo **não é carregado automaticamente pelo Vite**. Sem `.env.local` ou variáveis definidas no host de build, `import.meta.env.VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` ficam vazias.
- A chave pública enviada tem prefixo `sb_publishable_`, formato suportado por versões atuais de `supabase-js`. A aplicação não a tinha recebido no ambiente de execução. O valor foi deliberadamente mantido fora do repositório; configure-o como variável de ambiente no provedor de desenvolvimento/deploy.
- Causa imediata encontrada: ausência de configuração de runtime, especialmente chave pública vazia no `.env.example` e inexistência de `.env.local` no repositório. Isso fazia `supabaseConfigured` ser falso e bloqueava login/cadastro antes de qualquer chamada ao Supabase.
- Falhas adjacentes corrigidas: validação superficial de configuração, falta de diagnóstico de conexão real, sessão inicial sem tratamento de rejeição e sign-out que limpava estado mesmo em erro.

## Alterações nesta revisão

- Validação de URL e formato da chave pública; suporte a chaves publishable atuais e anon JWT legado.
- Inicialização singleton do cliente com persistência, renovação de token, detecção de callback e fluxo PKCE.
- Tratamento de erros/rejeições ao restaurar e encerrar sessão.
- Botão de diagnóstico que chama o RPC real `connection_health`; o resultado não é presumido.
- Migração `002_connection_health.sql`: RPC mínima para confirmar acesso ao PostgREST/banco e existência de `public.profiles`, sem consultar dados pessoais ou gravar dados.
- Teste automatizado do comportamento sem credenciais.

## RLS e permissões revisadas

A migração 001 habilita RLS em `profiles` e limita select/insert/update a `auth.uid() = id`; grants são apenas para `authenticated`. A tabela `user_roles` tem RLS habilitada e não recebe grants nem policies de cliente, impedindo o autoatribuimento de privilégios via frontend. Isso é seguro como base, mas não permite ainda ler papéis no cliente (intencional). A migração precisa ser aplicada no projeto real. A migração 002 concede apenas execução do diagnóstico sem acesso a conteúdo.

## Testes / limites de confirmação

A inspeção estática detectou a causa de configuração. Não foi possível confirmar uma conexão ao projeto real nesta execução: não há ferramenta de rede/runtime para chamar o endpoint Supabase, executar build/testes ou acessar o painel do projeto. Também não há usuário de teste autorizado para login nem migrações confirmadas como aplicadas. Portanto, **não afirmo que a aplicação esteja conectada ao banco real**, nem que testes de autenticação ou CRUD tenham passado.

Após configurar variáveis e aplicar as duas migrações:

1. Rode `npm install`, `npm test` e `npm run build`.
2. Inicie o app, use “Testar conexão com Supabase”; sucesso só aparece após a resposta efetiva do RPC e confirmação da tabela.
3. Teste cadastro com e-mail controlado e confirme o e-mail, depois entre e saia.
4. Para CRUD/RLS, com a sessão autenticada, tente inserir/ler/atualizar uma linha `profiles` cujo `id` seja o próprio `auth.uid()`; confirme que acessar outra conta é negado. Não execute operação de teste com service-role.

Nunca configure `service_role` no frontend. Como uma senha apareceu anteriormente em conversa, altere-a imediatamente se ainda for válida; não a reutilize.
