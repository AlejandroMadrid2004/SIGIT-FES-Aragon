// src/components/Sidebar.tsx
import Link from 'next/link';
import { 
  LayoutDashboard, 
  ClipboardList, 
  PlusCircle, 
  Settings, 
  Users, 
  LogOut 
} from 'lucide-react';
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function Sidebar() {
  // 1. Obtenemos la información de la sesión desde las cookies
  const cookieStore = await cookies();
  const rolUsuario = cookieStore.get("rolUsuario")?.value;
  const nombreUsuario = cookieStore.get("nombreUsuario")?.value || "Usuario";

  // 🔥 SEGURIDAD: Si no hay un rol definido, el Sidebar no se renderiza
  if (!rolUsuario) {
    return null;
  }

  // 2. Definición del Menú con protección por Roles
  const menuItems = [
    { 
      name: 'Dashboard', 
      icon: <LayoutDashboard size={20} />, 
      path: '/dashboard', 
      roles: ['ADMINISTRADOR'] 
    },
    { 
      name: 'Reportes', 
      icon: <ClipboardList size={20} />, 
      path: '/reportes', 
      roles: ['ALUMNO', 'TECNICO', 'ADMINISTRADOR'] 
    },
    { 
      name: 'Levantar Reporte', 
      icon: <PlusCircle size={20} />, 
      path: '/nuevo', 
      roles: ['ALUMNO', 'TECNICO', 'ADMINISTRADOR'] 
    },
    { 
      name: 'Ubicaciones', 
      icon: <Settings size={20} />, 
      path: '/gestion-ubicaciones', 
      roles: ['ADMINISTRADOR'] 
    },
    { 
      name: 'Usuarios', 
      icon: <Users size={20} />, 
      path: '/usuarios', 
      roles: ['ADMINISTRADOR'] 
    },
  ];

  // 3. Función para Cerrar Sesión (Server Action)
  async function cerrarSesion() {
    "use server";
    const cookieStore = await cookies();
    cookieStore.delete("rolUsuario");
    cookieStore.delete("nombreUsuario");
    redirect("/login");
  }

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-900 text-white p-6 shadow-2xl z-50 flex flex-col border-r border-slate-800">
      {/* LOGO E IDENTIDAD */}
      <div className="mb-10">
        <h2 className="text-2xl font-black tracking-tighter text-blue-400 italic">SIGIT</h2>
        <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">FES ARAGÓN UNAM</p>
      </div>

      {/* NAVEGACIÓN DINÁMICA */}
      <nav className="space-y-2 flex-1">
        {menuItems
          .filter((item) => item.roles.includes(rolUsuario)) // Filtro de seguridad visual
          .map((item) => (
            <Link 
              key={item.path} 
              href={item.path}
              className="flex items-center gap-4 p-3 rounded-xl hover:bg-blue-600 transition-all text-sm font-bold group"
            >
              <span className="text-slate-400 group-hover:text-white transition-colors">
                {item.icon}
              </span>
              {item.name}
            </Link>
          ))}
      </nav>

      {/* FOOTER: INFO DE USUARIO Y LOGOUT */}
      <div className="mt-auto space-y-4">
        <div className="p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
          <p className="text-[9px] font-black text-blue-500 uppercase tracking-widest mb-1">
            {rolUsuario}
          </p>
          <p className="text-xs font-bold text-slate-200 truncate">
            {nombreUsuario}
          </p>
        </div>

        <form action={cerrarSesion}>
          <button 
            type="submit"
            className="w-full flex items-center justify-center gap-3 p-3 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-600 hover:text-white transition-all text-[10px] font-black uppercase tracking-widest border border-red-500/20"
          >
            <LogOut size={16} />
            Cerrar Sesión
          </button>
        </form>
      </div>
    </aside>
  );
}
