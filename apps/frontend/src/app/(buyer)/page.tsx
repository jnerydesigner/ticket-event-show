"use client";

import Link from "next/link";
import { useState } from "react";

function CategoryChip({
  icon,
  onClick,
  children,
}: {
  icon: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      className="flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-surface-container-highest px-5 py-2.5 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container-high"
      onClick={onClick}
      type="button"
    >
      <span className="material-symbols-outlined text-base">{icon}</span>
      {children}
    </button>
  );
}

function FeaturedEvent() {
  return (
    <section className="mb-12">
      <div className="relative rounded-[2rem] overflow-hidden group">
        <div className="w-full h-96 bg-gradient-to-br from-primary via-primary/80 to-primary-container" />
        <div className="absolute inset-0 bg-gradient-to-t from-on-surface/90 via-on-surface/20 to-transparent" />
        <div className="absolute top-6 left-6 flex flex-col gap-2">
          <span className="flex items-center gap-2 bg-secondary text-on-secondary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            Ao vivo
          </span>
        </div>
        <div className="absolute bottom-8 left-8 right-8">
          <p className="text-white/70 font-label text-xs uppercase tracking-[0.2em] mb-2">Serie de verao 2024</p>
          <h2 className="text-3xl font-black text-white leading-tight mb-4 tracking-tight">Festival Ondas Sonoras</h2>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-white/90">
              <span className="material-symbols-outlined">calendar_today</span>
              <span className="text-sm font-medium">12 - 14 ago</span>
            </div>
            <Link href="/organizer" className="kinetic-gradient flex items-center gap-2 px-6 py-2 rounded-xl text-white font-bold text-sm shadow-xl">
              <span className="material-symbols-outlined text-base">confirmation_number</span>
              Reservar
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function BuyerBrowsePage() {
  const [selectedCategory, setSelectedCategory] = useState("Todos");

  return (
    <main className="pt-24 pb-32 px-6 max-w-md mx-auto">
      <section className="mb-10">
        <p className="text-on-surface-variant font-label text-sm uppercase tracking-widest mb-2">Encontre sua proxima</p>
        <h1 className="text-4xl font-extrabold tracking-tighter mb-6 text-on-surface">Experiencia.</h1>
        <div className="relative group">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <span className="material-symbols-outlined text-outline">search</span>
          </div>
          <input
            className="w-full bg-surface-container-low border-0 ring-1 ring-outline-variant/20 focus:ring-2 focus:ring-primary rounded-xl py-4 pl-12 pr-4 transition-all duration-300 text-on-surface placeholder:text-outline"
            placeholder="Buscar artistas, locais, cidades..."
            type="text"
          />
        </div>
      </section>

      <section className="flex gap-3 overflow-x-auto pb-4 mb-8 -mx-6 px-6">
        <CategoryChip icon="apps" onClick={() => setSelectedCategory("Todos")}>Todos</CategoryChip>
        <CategoryChip icon="music_note" onClick={() => setSelectedCategory("Musica")}>Musica</CategoryChip>
        <CategoryChip icon="memory" onClick={() => setSelectedCategory("Tecnologia")}>Tecnologia</CategoryChip>
        <CategoryChip icon="palette" onClick={() => setSelectedCategory("Arte")}>Arte</CategoryChip>
        <CategoryChip icon="sports_soccer" onClick={() => setSelectedCategory("Esportes")}>Esportes</CategoryChip>
      </section>

      <FeaturedEvent />

      <section className="space-y-10">
        <div className="flex justify-between items-end">
          <h3 className="text-2xl font-extrabold tracking-tighter">Proximos</h3>
          <Link href="/organizer" className="flex items-center gap-1 text-primary font-bold text-sm">
            Ver todos
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </Link>
        </div>

        <div className="flex flex-col gap-4 group">
          <div className="relative overflow-hidden rounded-[1.5rem]">
            <div className="w-full h-48 bg-gradient-to-br from-purple-500/20 to-pink-500/20" />
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md text-on-surface font-black px-3 py-1.5 rounded-xl text-xs shadow-lg">
              $45
            </div>
          </div>
          <div className="flex flex-col gap-1 px-1">
            <div className="flex justify-between items-start">
              <h4 className="text-xl font-bold tracking-tight text-on-surface group-hover:text-primary transition-colors">
                Expo Dimensoes Abstratas
              </h4>
              <span className="material-symbols-outlined text-outline text-xl">bookmark</span>
            </div>
            <div className="flex items-center gap-4 mt-1">
              <div className="flex items-center gap-1.5 text-on-surface-variant">
                <span className="material-symbols-outlined text-sm">schedule</span>
                <span className="text-xs font-medium">14 out • 10:00</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 group">
          <div className="relative overflow-hidden rounded-[1.5rem]">
            <div className="w-full h-48 bg-gradient-to-br from-blue-500/20 to-cyan-500/20" />
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md text-on-surface font-black px-3 py-1.5 rounded-xl text-xs shadow-lg">
              $299
            </div>
          </div>
          <div className="flex flex-col gap-1 px-1">
            <div className="flex justify-between items-start">
              <h4 className="text-xl font-bold tracking-tight text-on-surface group-hover:text-primary transition-colors">
                Encontro Futuro da IA
              </h4>
              <span className="material-symbols-outlined text-outline text-xl">bookmark</span>
            </div>
            <div className="flex items-center gap-4 mt-1">
              <div className="flex items-center gap-1.5 text-on-surface-variant">
                <span className="material-symbols-outlined text-sm">schedule</span>
                <span className="text-xs font-medium">02 nov • 09:00</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
