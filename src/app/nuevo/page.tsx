import { prisma } from "@/lib/prisma";
import { crearReporte } from "@/app/actions";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function NuevoReportePage() {
  // 1. Validamos la sesión y obtenemos datos del usuario
  const cookieStore = await cookies();
  const nombreSesion = cookieStore.get("nombreUsuario")?.value;
  const rolUsuario = cookieStore.get("rolUsuario")?.value || "ALUMNO";

  if (!nombreSesion) {
    redirect("/login");
  }

  // 2. Traemos las ubicaciones reales de la base de datos
  const ubicacionesData = await prisma.ubicacion.findMany({
    orderBy: { nombre: 'asc' }
  });

  return (
    <div className="p-10 bg-slate-50 min-h-screen">
      {/* HEADER INSTITUCIONAL */}
      <header className="mb-10">
        <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">
          Levantar <span className="text-blue-600">Reporte</span>
        </h1>
        <p className="text-slate-500 font-medium italic">Registro oficial de incidencias - SIGIT FES Aragón</p>
      </header>

      <div className="max-w-3xl">
        <form action={crearReporte} className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-200 space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* NOMBRE DEL SOLICITANTE (AUTOMÁTICO) */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Nombre del Solicitante</label>
              <input 
                name="reportero" 
                defaultValue={nombreSesion} // Se llena con el nombre de la cookie
                readOnly={rolUsuario !== "ADMINISTRADOR"} // Solo el Admin puede editarlo si quiere
                required 
                className={`w-full p-4 border border-slate-200 rounded-2xl text-sm font-bold outline-none transition-all ${
                  rolUsuario === "ADMINISTRADOR" 
                    ? "bg-white text-slate-800 focus:ring-2 focus:ring-blue-500" 
                    : "bg-slate-100 text-slate-500 cursor-not-allowed shadow-inner"
                }`}
              />
              {rolUsuario !== "ADMINISTRADOR" && (
                <p className="text-[8px] text-slate-400 ml-4 italic">Nombre asignado por el sistema</p>
              )}
            </div>

            {/* SELECTOR DE UBICACIÓN */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Ubicación</label>
              <div className="relative">
                <select 
                  name="ubicacion" 
                  required 
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
                >
                  <option value="">Selecciona una zona...</option>
                  {ubicacionesData.map((u) => (
                    <option key={u.id} value={u.nombre}>{u.nombre}</option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                  <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Nivel de Prioridad</label>
              <select 
                name="prioridad" 
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
              >
                <option value="Baja">Baja (Mantenimiento)</option>
                <option value="Media">Media (Operativo)</option>
                <option value="Alta">Alta (Urgente / Riesgo)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Evidencia Fotográfica Inicial</label>
              <input 
                type="file" 
                name="imagen" 
                accept="image/*"
                className="w-full text-xs text-slate-500 file:mr-4 file:py-3 file:px-6 file:rounded-2xl file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100 cursor-pointer"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-4 tracking-widest">Descripción de la falla</label>
            <textarea 
              name="descripcion" 
              required 
              className="w-full p-6 bg-slate-50 border border-slate-200 rounded-[2rem] h-40 outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 font-medium italic placeholder:text-slate-400 shadow-inner resize-none" 
              placeholder="Describe el problema técnico detalladamente..."
            />
          </div>

          <div className="pt-4">
            <button 
              type="submit" 
              className="w-full py-5 bg-slate-900 text-white rounded-[2rem] font-black text-[12px] uppercase tracking-[0.2em] hover:bg-blue-600 transition-all shadow-xl active:scale-[0.98]"
            >
              Registrar en Bitácora SIGIT
            </button>
          </div>
        </form>

        <div className="mt-8 ml-4">
          <Link href="/reportes" className="text-[10px] font-black uppercase text-slate-400 hover:text-blue-600 transition-colors tracking-widest">
            ← Volver al listado principal
          </Link>
        </div>
      </div>
    </div>
  );
}