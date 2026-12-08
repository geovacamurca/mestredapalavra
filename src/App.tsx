import { useEffect, useMemo, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import {
  Activity, ArrowRight, BookMarked, BookOpen, BookText, CalendarDays,
  Check, ChevronDown, Church, Compass, GraduationCap, Headphones, HeartHandshake,
  Home, Library, LogOut, Menu, MessageCircle, Moon, Network, PanelLeftClose,
  Presentation, Search, Settings2, ShieldCheck, Sparkles, Sun, Users, X,
} from 'lucide-react'
import { diagnoseSupabaseConnection, getSupabase, supabaseConfiguration, supabaseConfigured } from './lib/supabase'

type ModuleItem = { label: string; icon: typeof BookOpen; group: string; status: 'live' | 'planned' }

const modules: ModuleItem[] = [
  { label: 'Painel inicial', icon: Home, group: 'PRINCIPAL', status: 'live' },
  { label: 'Bíblia e estudos', icon: BookOpen, group: 'ESTUDAR', status: 'planned' },
  { label: 'Mestre IA', icon: Sparkles, group: 'ESTUDAR', status: 'planned' },
  { label: 'Biblioteca', icon: Library, group: 'ESTUDAR', status: 'planned' },
  { label: 'Mapas inteligentes', icon: Network, group: 'ESTUDAR', status: 'planned' },
  { label: 'Modo Professor', icon: GraduationCap, group: 'PREPARAR', status: 'planned' },
  { label: 'Modo Pregador', icon: Church, group: 'PREPARAR', status: 'planned' },
  { label: 'Evangelismo', icon: HeartHandshake, group: 'PREPARAR', status: 'planned' },
  { label: 'Game bíblico', icon: Compass, group: 'APRENDER', status: 'planned' },
  { label: 'Áudio', icon: Headphones, group: 'APRENDER', status: 'planned' },
  { label: 'Comunidade', icon: Users, group: 'CONEXÃO', status: 'planned' },
  { label: 'Agenda ministerial', icon: CalendarDays, group: 'CONEXÃO', status: 'planned' },
]

const quickAccess = [
  { title: 'Bíblia e estudos', description: 'Consulte as Escrituras e organize seus estudos.', icon: BookOpen, label: 'Abrir biblioteca' },
  { title: 'Modo Professor', description: 'Prepare aulas e recursos para a EBD.', icon: GraduationCap, label: 'Preparar aula' },
  { title: 'Modo Pregador', description: 'Organize esboços e mensagens bíblicas.', icon: Church, label: 'Preparar mensagem' },
  { title: 'Mestre IA', description: 'Assistente de estudo, disponível após integração segura.', icon: Sparkles, label: 'Conhecer o módulo' },
]

function AuthScreen({ initialError }: { initialError?: string }) {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [diagnosing, setDiagnosing] = useState(false)
  const [diagnostic, setDiagnostic] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState(initialError ?? '')

  async function testConnection() {
    setDiagnosing(true); setDiagnostic('Verificando conexão real com o Supabase…')
    const result = await diagnoseSupabaseConnection()
    setDiagnostic(result.message)
    setDiagnosing(false)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError(''); setNotice('')
    if (!supabaseConfigured) {
      setError(supabaseConfiguration.message ?? 'Configuração do Supabase incompleta.')
      return
    }
    setBusy(true)
    try {
      const supabase = getSupabase()
      if (mode === 'signup') {
        const { data, error: authError } = await supabase.auth.signUp({
          email, password, options: { data: { display_name: name.trim() } },
        })
        if (authError) throw authError
        if (!data.session) setNotice('Cadastro recebido. Verifique seu e-mail para confirmar a conta antes de entrar.')
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
        if (authError) throw authError
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Não foi possível concluir a autenticação.')
    } finally { setBusy(false) }
  }

  return <main className="auth-page">
    <section className="auth-brand">
      <div className="brand-mark large"><BookOpen size={29} strokeWidth={1.6} /></div>
      <p className="eyebrow">ESTUDO · ENSINO · FORMAÇÃO</p>
      <h1>MESTRE<br /><span>DA PALAVRA</span></h1>
      <p className="auth-slogan">Conhecer a Palavra, compreender a mensagem e transformar vidas.</p>
      <div className="auth-verse"><span>“</span><p>Procura apresentar-te a Deus aprovado, como obreiro que não tem de que se envergonhar, que maneja bem a palavra da verdade.</p><small>2 Timóteo 2:15</small></div>
      <div className="auth-footer">© 2026 Mestre da Palavra · Criado por Geová Camurça</div>
    </section>
    <section className="auth-form-side">
      <div className="auth-box">
        <p className="eyebrow gold-text">SEJA BEM-VINDO</p>
        <h2>{mode === 'login' ? 'Acesse sua conta' : 'Crie sua conta'}</h2>
        <p className="muted">{mode === 'login' ? 'Continue sua jornada de estudo e formação.' : 'Comece sua jornada de estudo da Palavra.'}</p>
        <form onSubmit={submit} className="form-stack">
          {mode === 'signup' && <label>Nome completo<input required autoComplete="name" value={name} onChange={e => setName(e.target.value)} placeholder="Seu nome" /></label>}
          <label>E-mail<input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="voce@exemplo.com" /></label>
          <label>Senha<input required type="password" minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo de 8 caracteres" /></label>
          {error && <div role="alert" className="alert error">{error}</div>}
          {notice && <div role="status" className="alert success">{notice}</div>}
          {!supabaseConfigured && <div className="alert info"><ShieldCheck size={17} /> {supabaseConfiguration.message} Configure as variáveis no ambiente de execução e reinicie o servidor.</div>}
          {diagnostic && <div role="status" className={`alert ${diagnostic.startsWith('Conexão real') ? 'success' : 'info'}`}>{diagnostic}</div>}
          <button className="button primary full" type="submit" disabled={busy || !supabaseConfigured}>{busy ? 'Aguarde…' : mode === 'login' ? 'Entrar na plataforma' : 'Criar conta'} <ArrowRight size={17} /></button>
        </form>
        <button className="connection-test" type="button" disabled={diagnosing} onClick={testConnection}>{diagnosing ? 'Testando…' : 'Testar conexão com Supabase'}</button>
        <p className="switch-auth">{mode === 'login' ? 'Ainda não tem uma conta?' : 'Já tem uma conta?'} <button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); setNotice('') }}>{mode === 'login' ? 'Cadastre-se' : 'Entrar'}</button></p>
        <p className="legal-note">Ao continuar, você concorda com os termos de uso e a política de privacidade da plataforma.</p>
      </div>
    </section>
  </main>
}

function AppShell({ session, onSignOut }: { session: Session; onSignOut: () => void }) {
  const [active, setActive] = useState('Painel inicial')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [dark, setDark] = useState(false)
  const [search, setSearch] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [toast, setToast] = useState('')
  const displayName = session.user.user_metadata?.display_name || session.user.email?.split('@')[0] || 'Estudante'
  const initials = displayName.slice(0, 1).toUpperCase()
  const groups = useMemo(() => [...new Set(modules.map(item => item.group))], [])

  const navigate = (label: string) => {
    setActive(label); setSidebarOpen(false)
    if (label !== 'Painel inicial') setToast(`${label}: este módulo está no planejamento de desenvolvimento.`)
  }
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3500)
    return () => window.clearTimeout(timer)
  }, [toast])

  const filteredModules = modules.filter(item => item.label.toLowerCase().includes(search.toLowerCase()))
  return <div className={`app-shell ${dark ? 'dark-mode' : ''}`}>
    {sidebarOpen && <button aria-label="Fechar menu" className="mobile-scrim" onClick={() => setSidebarOpen(false)} />}
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${sidebarOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-brand"><div className="brand-mark"><BookOpen size={22} /></div>{!collapsed && <div className="brand-name">MESTRE <span>DA PALAVRA</span></div>}<button className="icon-button collapse-button" aria-label="Recolher menu" onClick={() => setCollapsed(!collapsed)}><PanelLeftClose size={18} /></button></div>
      <div className="workspace-label">{!collapsed && 'ESPAÇO DE ESTUDO'}</div>
      <nav className="side-nav" aria-label="Navegação principal">
        {groups.map(group => <div className="nav-group" key={group}>{!collapsed && <p className="nav-heading">{group}</p>}{modules.filter(item => item.group === group).map(item => <button key={item.label} title={collapsed ? item.label : undefined} onClick={() => navigate(item.label)} className={`nav-item ${active === item.label ? 'selected' : ''}`}><item.icon size={18} /><span>{!collapsed && item.label}</span>{!collapsed && item.status === 'planned' && <i className="planned-dot" />}</button>)}</div>)}
      </nav>
      <div className="sidebar-bottom"><button className="nav-item" onClick={() => navigate('Sobre o aplicativo')}><BookText size={18} />{!collapsed && <span>Sobre o aplicativo</span>}</button><div className="profile-mini"><div className="avatar">{initials}</div>{!collapsed && <><div className="profile-text"><b>{displayName}</b><span>Conta pessoal</span></div><button title="Sair da conta" className="icon-button logout" onClick={onSignOut}><LogOut size={17} /></button></>}</div></div>
    </aside>
    <div className="main-column">
      <header className="topbar"><button className="icon-button mobile-menu" aria-label="Abrir menu" onClick={() => setSidebarOpen(true)}><Menu size={21} /></button><div className="breadcrumb">Mestre da Palavra <span>/</span> <b>{active}</b></div><div className="top-actions"><div className={`search-box ${searchOpen ? 'search-active' : ''}`}><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} onFocus={() => setSearchOpen(true)} onBlur={() => window.setTimeout(() => setSearchOpen(false), 160)} placeholder="Buscar módulos" aria-label="Buscar módulos" />{search && <div className="search-results">{filteredModules.length ? filteredModules.map(item => <button key={item.label} onMouseDown={() => navigate(item.label)}><item.icon size={16} />{item.label}</button>) : <p>Nenhum módulo encontrado.</p>}</div>}</div><button className="icon-button theme-toggle" aria-label={dark ? 'Ativar modo claro' : 'Ativar modo escuro'} onClick={() => setDark(!dark)}>{dark ? <Sun size={19} /> : <Moon size={19} />}</button><button className="user-chip" onClick={onSignOut} title="Sair da conta"><span className="avatar small-avatar">{initials}</span><span>{displayName}</span><ChevronDown size={15} /></button></div></header>
      <main className="content-area">
        {active === 'Painel inicial' ? <>
          <div className="welcome-row"><div><p className="eyebrow gold-text">JORNADA DE APRENDIZADO</p><h1>Que bom ter você aqui, {displayName}.</h1><p className="muted">Um espaço para estudar, ensinar e compartilhar a Palavra com responsabilidade.</p></div><div className="welcome-icon"><BookMarked size={29} /></div></div>
          <section className="verse-card"><div className="verse-symbol">“</div><div><p className="verse-label">PALAVRA PARA REFLETIR</p><blockquote>“Procura apresentar-te a Deus aprovado, como obreiro que não tem de que se envergonhar, que maneja bem a palavra da verdade.”</blockquote><span>2 Timóteo 2:15</span></div><div className="verse-decoration"><BookOpen size={52} /></div></section>
          <div className="section-title-row"><div><p className="eyebrow">COMECE POR AQUI</p><h2>Acessos principais</h2></div><span className="section-caption">Módulos serão ativados progressivamente</span></div>
          <section className="quick-grid">{quickAccess.map((item, index) => <button className={`quick-card quick-${index}`} key={item.title} onClick={() => navigate(item.title)}><div className="quick-icon"><item.icon size={21} /></div><div className="quick-copy"><h3>{item.title}</h3><p>{item.description}</p><span>{item.label}<ArrowRight size={14} /></span></div></button>)}</section>
          <div className="section-title-row lower-title"><div><p className="eyebrow">SUA PLATAFORMA</p><h2>Explore por objetivo</h2></div></div>
          <section className="objective-grid">
            <button onClick={() => navigate('Bíblia e estudos')} className="objective-card"><div className="objective-icon blue"><BookText size={20} /></div><div><h3>Estudar as Escrituras</h3><p>Bíblia, referências e estudos bíblicos.</p></div><ArrowRight size={17} /></button>
            <button onClick={() => navigate('Modo Professor')} className="objective-card"><div className="objective-icon gold"><Presentation size={20} /></div><div><h3>Ensinar e preparar</h3><p>Ambientes de Professor e Pregador.</p></div><ArrowRight size={17} /></button>
            <button onClick={() => navigate('Comunidade')} className="objective-card"><div className="objective-icon green"><MessageCircle size={20} /></div><div><h3>Compartilhar e crescer</h3><p>Comunidade e recursos de aprendizagem.</p></div><ArrowRight size={17} /></button>
          </section>
          <section className="next-step"><div className="next-step-icon"><Activity size={20} /></div><div><b>Construído por etapas, com fontes e permissões responsáveis.</b><p>Recursos que dependem de integrações ou conteúdo autorizado serão identificados antes de serem disponibilizados.</p></div><Check size={18} className="check-icon" /></section>
          <footer className="app-footer">© 2026 Mestre da Palavra. Criado por Geová Camurça. Todos os direitos reservados, respeitados os direitos de terceiros.</footer>
        </> : <section className="module-state"><div className="module-state-icon"><Settings2 size={26} /></div><p className="eyebrow gold-text">PLANEJAMENTO DO PRODUTO</p><h1>{active}</h1><p>Este módulo consta na arquitetura do Mestre da Palavra, mas ainda não foi implementado. Ele será disponibilizado quando suas integrações, fontes de conteúdo e requisitos de segurança estiverem prontos.</p><button className="button secondary" onClick={() => setActive('Painel inicial')}>Voltar ao painel <ArrowRight size={16} /></button></section>}
      </main>
    </div>
    {toast && <div className="toast" role="status"><Check size={16} />{toast}<button aria-label="Fechar aviso" onClick={() => setToast('')}><X size={15} /></button></div>}
  </div>
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [initialError, setInitialError] = useState('')
  useEffect(() => {
    let mounted = true
    if (!supabaseConfigured) { setLoading(false); return }
    const supabase = getSupabase()
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) setSession(nextSession)
    })
    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!mounted) return
        if (error) setInitialError(`Não foi possível restaurar a sessão: ${error.message}`)
        setSession(data.session)
      })
      .catch(reason => {
        if (mounted) setInitialError(reason instanceof Error ? `Falha ao inicializar a sessão: ${reason.message}` : 'Falha ao inicializar a sessão Supabase.')
      })
      .finally(() => { if (mounted) setLoading(false) })
    return () => { mounted = false; listener.subscription.unsubscribe() }
  }, [])
  async function signOut() {
    try {
      const { error } = await getSupabase().auth.signOut()
      if (error) throw error
      setSession(null)
    } catch (reason) {
      setInitialError(reason instanceof Error ? `Não foi possível encerrar a sessão: ${reason.message}` : 'Não foi possível encerrar a sessão.')
    }
  }
  if (loading) return <div className="loading-screen"><div className="brand-mark"><BookOpen size={22} /></div><span>Carregando sua plataforma…</span></div>
  return session ? <AppShell session={session} onSignOut={signOut} /> : <AuthScreen initialError={initialError} />
}
