import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { cookies } from "next/headers";

export default function LoginPage() {
  async function iniciarSesion(formData: FormData) {
    "use server";
    const correo = formData.get("correo") as string;
    const password = formData.get("password") as string;

    const usuario = await prisma.usuario.findFirst({
      where: { correo, password }
    });

    if (!usuario) {
      // Aquí podrías manejar un error, por ahora solo redirecciona
      redirect("/login?error=true");
    }

    // Para tu presentación: Guardaremos el rol en una cookie simple 
    // para que el sistema sepa quién eres sin usar librerías complejas.
    const cookieStore = await cookies();
    cookieStore.set("rolUsuario", usuario.rol);
    cookieStore.set("nombreUsuario", usuario.nombre);

    redirect("/reportes");
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-[3rem] p-10 shadow-2xl">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">
            Sistema <span className="text-blue-600">SIGIT</span>
          </h1>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mt-2">FES ARAGÓN UNAM</p>
        </header>

        <form action={iniciarSesion} className="space-y-4">
          <input name="correo" type="email" placeholder="Correo Institucional" required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" />
          <input name="password" type="password" placeholder="Contraseña" required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500" />
          
          <button type="submit" className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg active:scale-95">
            Entrar al Sistema
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <Link href="/registro" className="text-[10px] font-black text-slate-400 uppercase hover:text-blue-600 transition-colors">
            ¿Eres alumno? Regístrate aquí
          </Link>
        </div>
      </div>
    </div>
  );
}