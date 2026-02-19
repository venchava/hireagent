"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Trophy, PlusCircle, Cpu } from "lucide-react";
import { ParticleNetwork } from "./ParticleNetwork";

const navItems = [
  { href: "/", label: "Command Center", icon: BarChart3 },
  { href: "/agents/new", label: "New Candidate", icon: PlusCircle },
  { href: "/leaderboard", label: "Rankings", icon: Trophy },
];

export function NavBar() {
  const pathname = usePathname();

  return (
    <>
      <ParticleNetwork />
      <nav className="glass-strong sticky top-0 z-50 border-b border-white/[0.03]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center group-hover:shadow-lg group-hover:shadow-blue-500/20 transition-shadow">
                <Cpu className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-[#030305] status-dot" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base tracking-tight leading-none">
                Hire<span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Agent</span>
              </span>
              <span className="text-[9px] text-gray-600 font-mono tracking-[0.2em] uppercase leading-none mt-0.5">
                AI Evaluation Protocol
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm transition-all duration-200 ${
                    isActive
                      ? "bg-white/[0.06] text-blue-300 font-medium"
                      : "text-gray-500 hover:text-gray-300 hover:bg-white/[0.03]"
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              );
            })}
            <div className="ml-4 pl-4 border-l border-white/[0.05]">
              <div className="flex items-center gap-2 text-[10px] font-mono text-gray-600 tracking-wider">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                ONLINE
              </div>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
