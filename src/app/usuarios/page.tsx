import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export default async function UsuariosPage() {
  // Traemos todos los usuarios registrados
  const usuarios = await prisma.usuario.findMany({
    orderBy: { nombre: 'asc' }
  });

  // Server Action para registrar nuevos usuarios
  async function registrarUsuario(formData: FormData) {
    "use server";
    const nombre = formData.get("nombre") as string;
    const correo = formData.get("correo") as string;
    const password = formData.get("password") as string;
    const rol = formData.get("rol") as any;

    await prisma.usuario.create({
      data: { nombre, correo, password, rol }
    });
    revalidatePath("/usuarios");
  }

  return (
    <div className="p-10 bg-slate-50 min-h-screen">
      <header className="mb-10">
        <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">
          Gestión de <span className="text-blue-600">Usuarios</span>
        </h1>
        <p className="text-slate-500 font-medium italic">Control de acceso y roles del personal - FES Aragón</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* FORMULARIO DE REGISTRO */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200 h-fit">
          <h2 className="font-black uppercase text-sm mb-6 text-slate-400 tracking-widest">Nuevo Integrante</h2>
          <form action={registrarUsuario} className="space-y-4">
            <input name="nombre" placeholder="Nombre Completo" required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" />
            <input name="correo" type="email" placeholder="Correo Institucional" required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" />
            <input name="password" type="password" placeholder="Contraseña Provisional" required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" />
            
            <select name="rol" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer">
              <option value="ALUMNO">Alumno / Administrativo</option>
              <option value="TECNICO">Técnico de Mantenimiento</option>
              <option value="ADMINISTRADOR">Administrador de Sistema</option>
            </select>

            <button type="submit" className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-900 transition-all shadow-lg active:scale-95">
              Dar de Alta
            </button>
          </form>
        </div>

        {/* TABLA DE USUARIOS */}
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-black uppercase text-slate-400 border-b border-slate-100">
                <th className="pb-4 px-4">Usuario</th>
                <th className="pb-4 px-4">Rol</th>
                <th className="pb-4 px-4">Correo</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {usuarios.map((u) => (
                <tr key={u.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors group">
                  <td className="py-4 px-4 font-bold text-slate-800 uppercase tracking-tight">{u.nombre}</td>
                  <td className="py-4 px-4">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${
                      u.rol === 'ADMINISTRADOR' ? 'bg-purple-50 text-purple-600' :
                      u.rol === 'TECNICO' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {u.rol}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-slate-400 italic">{u.correo}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {usuarios.length === 0 && <p className="text-center py-10 text-slate-400 italic">No hay usuarios registrados.</p>}
        </div>
      </div>
    </div>
  );
}