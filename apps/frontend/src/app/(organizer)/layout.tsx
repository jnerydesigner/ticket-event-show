import type { Metadata } from "next";
import Link from "next/link";
import {
  FaBell,
  FaChartLine,
  FaCog,
  FaSearch,
  FaTable,
  FaThLarge,
  FaTicketAlt,
  FaUserCircle,
  FaUsers,
} from "react-icons/fa";

export const metadata: Metadata = {
  title: "TixFlow - Dashboard do organizador",
  description: "Dashboard do organizador de eventos",
};

function Sidebar() {
  return (
    <aside className="fixed bottom-0 left-0 top-0 z-40 hidden h-screen w-72 flex-col bg-[#f0ecf9] lg:flex">
      <div className="px-8 py-12">
        <span className="text-xl font-bold text-indigo-900 tracking-tighter">
          TixFlow
        </span>
      </div>
      <div className="mb-10 px-8">
        <div className="flex items-center gap-3 p-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800 text-slate-100">
            <FaUserCircle className="text-2xl" />
          </div>
          <div>
            <p className="text-sm font-bold text-on-surface">Controle de eventos</p>
            <p className="text-xs text-on-surface-variant">
              Gerenciando Festival de Verao
            </p>
          </div>
        </div>
      </div>
      <nav className="flex-1 font-medium text-sm">
        <Link
          className="ml-6 flex translate-x-1 items-center gap-4 rounded-l-xl bg-white py-4 pl-5 font-bold text-indigo-700 transition-all"
          href="/organizer"
        >
          <FaThLarge className="text-lg" />
          <span>Visao geral</span>
        </Link>
        <Link
          className="flex items-center gap-4 px-10 py-4 text-slate-500 transition-all hover:text-indigo-600"
          href="/organizer/editor"
        >
          <FaTable className="text-lg" />
          <span>Editor de evento</span>
        </Link>
        <Link
          className="flex items-center gap-4 px-10 py-4 text-slate-500 transition-all hover:text-indigo-600"
          href="/organizer/analytics"
        >
          <FaChartLine className="text-lg" />
          <span>Analises de vendas</span>
        </Link>
        <Link
          className="flex items-center gap-4 px-10 py-4 text-slate-500 transition-all hover:text-indigo-600"
          href="/organizer"
        >
          <FaUsers className="text-lg" />
          <span>Lista de participantes</span>
        </Link>
        <Link
          className="flex items-center gap-4 px-10 py-4 text-slate-500 transition-all hover:text-indigo-600"
          href="/organizer"
        >
          <FaCog className="text-lg" />
          <span>Configuracoes</span>
        </Link>
      </nav>
      <div className="p-8">
        <Link
          className="kinetic-gradient flex w-full items-center justify-center gap-3 rounded-xl py-4 text-sm font-bold text-white shadow-lg shadow-primary/20 transition-transform active:scale-95"
          href="/organizer/editor"
        >
          <FaTicketAlt />
          Criar novo evento
        </Link>
      </div>
    </aside>
  );
}

function TopBar() {
  return (
    <header className="sticky top-0 z-30 bg-white/80 shadow-[0_32px_64px_-4px_rgba(27,27,36,0.05)] backdrop-blur-2xl">
      <div className="mx-auto flex w-full max-w-screen-2xl items-center justify-between px-6 py-6 lg:px-10">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-indigo-700 lg:hidden">
            TixFlow
          </h1>
          <h2 className="hidden text-2xl font-black tracking-tight text-on-surface lg:block">
            Dashboard Visao geral
          </h2>
        </div>
        <div className="flex items-center gap-5">
          <label className="hidden items-center gap-4 rounded-full bg-[#f0edf8] px-6 py-4 md:flex">
            <FaSearch className="text-sm text-slate-500" />
            <input
              className="w-56 border-none bg-transparent text-sm text-on-surface outline-none focus:ring-0"
              placeholder="Buscar eventos..."
              type="text"
            />
          </label>
          <button
            aria-label="Notificacoes"
            className="rounded-full p-2 text-slate-700 hover:bg-indigo-50/50"
            type="button"
          >
            <FaBell className="text-xl" />
          </button>
          <button
            aria-label="Perfil"
            className="rounded-full p-2 text-slate-700 hover:bg-indigo-50/50"
            type="button"
          >
            <FaUserCircle className="text-2xl" />
          </button>
        </div>
      </div>
    </header>
  );
}

function MobileOrganizerNav() {
  return (
    <nav className="fixed bottom-0 left-0 z-50 flex w-full items-end justify-around rounded-t-[1.5rem] bg-white/80 px-4 pb-6 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] backdrop-blur-xl lg:hidden">
      <Link
        className="flex -translate-y-2 flex-col items-center justify-center rounded-2xl bg-indigo-600 p-3 text-white"
        href="/organizer"
      >
        <FaThLarge />
        <span className="mt-1 text-[10px] font-bold uppercase tracking-widest">
          Visao geral
        </span>
      </Link>
      <Link
        className="flex flex-col items-center justify-center p-2 text-slate-400"
        href="/organizer/editor"
      >
        <FaTable />
        <span className="mt-1 text-[10px] font-bold uppercase tracking-widest">
          Editor
        </span>
      </Link>
      <Link
        className="flex flex-col items-center justify-center p-2 text-slate-400"
        href="/organizer/analytics"
      >
        <FaChartLine />
        <span className="mt-1 text-[10px] font-bold uppercase tracking-widest">
          Analises
        </span>
      </Link>
      <Link
        className="flex flex-col items-center justify-center p-2 text-slate-400"
        href="/"
      >
        <FaTicketAlt />
        <span className="mt-1 text-[10px] font-bold uppercase tracking-widest">
          Comprador
        </span>
      </Link>
    </nav>
  );
}

export default function OrganizerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Sidebar />
      <div className="min-h-screen pb-24 lg:ml-72 lg:pb-12">
        <TopBar />
        <main>{children}</main>
      </div>
      <MobileOrganizerNav />
    </>
  );
}
