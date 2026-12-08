# Mestre da Palavra

Base inicial da plataforma **Mestre da Palavra** — React, TypeScript, Vite e Supabase Auth.

## Estado desta etapa

Implementa identidade visual responsiva, painel inicial, navegação entre áreas planejadas, cadastro e login reais via Supabase Auth, feedback de erros/carregamento e tema claro/escuro. Módulos ainda não implementados são identificados como planejamento; não há dados de demonstração, respostas de IA simuladas ou recursos que aparentem estar ativos.

## Requisitos

- Node.js 20 ou superior
- Projeto Supabase

## Executar localmente

```bash
npm install
cp .env.example .env.local
```

Preencha `.env.local` com a URL do projeto e a chave **publishable/anon** pública. O arquivo `.env.example` é apenas um modelo e não carrega automaticamente:

```dotenv
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-publica
```

Nunca coloque uma chave `service_role` no frontend ou no repositório. Depois execute:

```bash
npm run dev
```

## Banco de dados

Aplique `supabase/migrations/001_initial_schema.sql` e depois `supabase/migrations/002_connection_health.sql` no SQL Editor do projeto. O diagnóstico de conexão consulta o RPC `connection_health`, confirma comunicação real com o banco e verifica a existência da tabela `profiles`; não grava nem retorna dados pessoais.

Ative confirmação de e-mail e configure URLs de redirecionamento em Supabase Auth conforme os domínios de desenvolvimento e produção. As políticas de senha, recuperação de senha e verificação de e-mail devem ser revistas antes da publicação.

## Testes

```bash
npm test
npm run build
```

O teste local cobre o comportamento sem configuração. O fluxo de autenticação e CRUD/RLS requer variáveis reais, migrações aplicadas e usuário de teste controlado; não use service-role para esses testes.

## Arquitetura planejada

- `src/`: interface React; componentes e módulos serão separados progressivamente.
- `src/lib/supabase.ts`: cliente Supabase com configuração exclusivamente por ambiente.
- `supabase/migrations/`: esquema versionado, RLS e políticas por módulo.
- Backend/Edge Functions: operações privilegiadas e integração Gemini; segredos somente no ambiente seguro do servidor.
- Storage e Realtime: adicionar buckets, validação, políticas e canais quando os módulos correspondentes forem implementados.

## Auditoria

Consulte [`docs/supabase-audit.md`](docs/supabase-audit.md) para causa encontrada, mudanças e limitações dos testes realizados.

## Próximos passos

1. Aplicar e validar as migrações no Supabase e testar cadastro, confirmação e login.
2. Implementar perfil e recuperação de senha com políticas e testes.
3. Definir fontes bíblicas e licenças antes de carregar textos; depois construir biblioteca e consulta.
4. Implementar módulos por etapa com esquema, RLS, estados vazios e testes reais.
5. Adicionar backend seguro para IA, uploads, moderação e sincronização offline.
6. Auditar acessibilidade, LGPD, responsividade, segurança e build antes de publicar.

Nenhum módulo listado como futuro é apresentado como funcional nesta etapa.
