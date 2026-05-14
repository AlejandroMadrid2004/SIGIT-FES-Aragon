import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";

export default function RegistroPage() {
  async function crearCuentaAlumno(formData: FormData) {
    "use server";
    const nombre = formData.get("nombre") as string;
    const correo = formData.get("correo") as string;
    const password = formData.get("password") as string;

    await prisma.usuario.create({
      data: {
        nombre,
        correo,
        password,
        rol: "ALUMNO", // Rol automático por seguridad
      },
    });
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-[3rem] p-10 shadow-xl border border-slate-200">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">
            Crear <span className="text-blue-600">Cuenta</span>
          </h1>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-2">Portal de Alumnos SIGIT</p>
        </header>

        <form action={crearCuentaAlumno} className="space-y-4">
          <input name="nombre" placeholder="Nombre Completo" required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" />
          <input name="correo" type="email" placeholder="Correo @aragon.unam.mx" required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" />
          <input name="password" type="password" placeholder="Contraseña" required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" />
          
          <button type="submit" className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-900 transition-all shadow-lg active:scale-95">
            Registrarse
          </button>
        </form>

        <p className="text-center mt-6 text-[10px] font-bold text-slate-400 uppercase">
          ¿Ya tienes cuenta? <Link href="/login" className="text-blue-600 hover:underline">Inicia Sesión</Link>
        </p>
      </div>
    </div>
  );
}