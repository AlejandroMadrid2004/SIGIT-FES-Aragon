import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export default async function UbicacionesPage() {
  const ubicaciones = await prisma.ubicacion.findMany({
    orderBy: { nombre: 'asc'}
  });

  // Accion interna para Agregar 
  async function agregarUbicacion(formData : FormData){
    "use server";
    const nombre = formData.get("nombre") as string;
    await prisma.ubicacion.create({ data: { nombre }});
    revalidatePath("/gestion-ubicaciones");
  }

  // Accion interna para Eliminar 
  async function eliminarUbicacion(id : number){
    "use server";
    await prisma.ubicacion.delete({ where: { id }});
    revalidatePath("/gestion-ubicaciones");
  }

  return (
    <div className="p-10 bg-slate-50 min-h-screen">
      <header className="mb-10">
        <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">
        Catálogo de <span className="text-blue-600">Ubicaciones</span>
        </h1>
        <p className="text-slate-500 font-medium italic">Configuración de edificios y zonas de atención</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        {/*FORMULARIO REGISTRO */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200 h-fit">
          <h2 className="font-black uppercase text-sm mb-6 text-slate-400 tracking-widest">Nueva Ubicación</h2>
          <form action={agregarUbicacion} className="space-y-4">
            <input 
              name="nombre" 
              placeholder="Ej. Auditorio A" 
              required 
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-900 transition-all">
              Registrar Zona
            </button>
          </form>
        </div>

        {/* LISTADO DE UBICACIONES */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {ubicaciones.map((u) => (
            <div key={u.id} className="bg-white p-6 rounded-[2rem] border border-slate-200 flex justify-between items-center group hover:border-blue-400 transition-all">
              <span className="font-black text-slate-800 uppercase tracking-tight">{u.nombre}</span>
              <form action={async () => { "use server"; await prisma.ubicacion.delete({ where: { id: u.id } }); revalidatePath("/gestion-ubicaciones"); }}>
                <button className="p-3 bg-red-50 text-red-500 rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
              </form>
            </div>
          ))}
          {ubicaciones.length === 0 && <p className="text-slate-400 italic">No hay ubicaciones registradas.</p>}
        </div>


          </div>
    </div>
  );
}