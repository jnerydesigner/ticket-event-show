import Link from "next/link";

function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-header bg-white/70 shadow-[0_32px_64px_-4px_rgba(27,27,36,0.06)]">
      <div className="flex justify-between items-center w-full px-6 py-4 max-w-screen-2xl mx-auto">
        <div className="flex items-center gap-8">
          <span className="text-2xl font-black tracking-tighter text-indigo-700">TixFlow</span>
          <nav className="hidden md:flex gap-6 font-medium text-sm">
            <Link className="flex items-center gap-1.5 border-b-2 border-indigo-700 pb-1 font-bold text-indigo-700" href="/">
              <span className="material-symbols-outlined text-base">explore</span>
              Descobrir
            </Link>
            <Link className="flex items-center gap-1.5 text-slate-600 transition-colors hover:text-indigo-600" href="/">
              <span className="material-symbols-outlined text-base">confirmation_number</span>
              Meus ingressos
            </Link>
            <Link className="flex items-center gap-1.5 text-slate-600 transition-colors hover:text-indigo-600" href="/organizer">
              <span className="material-symbols-outlined text-base">dashboard</span>
              Organizar
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <button aria-label="Notificacoes" className="p-2 text-slate-600 hover:bg-indigo-50/50 rounded-full transition-colors" type="button">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <button aria-label="Perfil" className="p-2 text-slate-600 hover:bg-indigo-50/50 rounded-full transition-colors" type="button">
            <span className="material-symbols-outlined">account_circle</span>
          </button>
        </div>
      </div>
    </header>
  );
}

function BottomNav() {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-end px-4 pb-6 bg-white/80 backdrop-blur-xl shadow-[0_-10px_30px_rgba(0,0,0,0.05)] rounded-t-[1.5rem]">
      <Link className="flex flex-col items-center justify-center bg-indigo-600 text-white rounded-2xl p-3 mb-1 transform -translate-y-2" href="/">
        <span className="material-symbols-outlined">explore</span>
        <span className="text-[10px] font-bold uppercase tracking-widest mt-1">Explorar</span>
      </Link>
      <Link className="flex flex-col items-center justify-center text-slate-400 p-2" href="/">
        <span className="material-symbols-outlined">search</span>
        <span className="text-[10px] font-bold uppercase tracking-widest mt-1">Buscar</span>
      </Link>
      <Link className="flex flex-col items-center justify-center text-slate-400 p-2" href="/">
        <span className="material-symbols-outlined">confirmation_number</span>
        <span className="text-[10px] font-bold uppercase tracking-widest mt-1">Ingressos</span>
      </Link>
      <Link className="flex flex-col items-center justify-center text-slate-400 p-2" href="/organizer">
        <span className="material-symbols-outlined">dashboard</span>
        <span className="text-[10px] font-bold uppercase tracking-widest mt-1">Organizar</span>
      </Link>
    </nav>
  );
}

export default function BuyerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="pt-24 min-h-screen pb-24 lg:pb-12">{children}</main>
      <BottomNav />
    </>
  );
}
