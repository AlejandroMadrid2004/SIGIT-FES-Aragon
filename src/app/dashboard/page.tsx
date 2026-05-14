import { prisma } from "@/lib/prisma";
import GraficaIncidencias from "@/components/GraficaIncidencias";
import Link from "next/link"; //Para el botón "Ver urgencias"

export default async function DashboardPage() {
  // 1. Obtenemos los reportes actuales de la base de datos
  const reportes = await prisma.reporte.findMany();

  // 2. Cálculos para los KPIs (los que ya tenías pero optimizados)
  const total = reportes.length;
  const finalizados = reportes.filter(r => r.estado === "Finalizado").length;
  const eficiencia = total > 0 ? Math.round((finalizados / total) * 100) : 0;
  const urgentes = reportes.filter(r => r.prioridad === "Alta" && r.estado !== "Finalizado").length;

  // 3. Preparación de datos para la GRÁFICA (Punto clave)
  const zonas = ["Aulas", "Laboratorios", "Baños", "Áreas Comunes"];
  const datosGrafica = zonas.map(zona => ({
    name: zona,
    total: reportes.filter(r => r.ubicacion === zona).length
  }));

  // Identificación de Zona Crítica para el KPI
  const zonaCritica = datosGrafica.length > 0 
    ? [...datosGrafica].sort((a, b) => b.total - a.total)[0].name 
    : "Sin datos";

  return (
    <div className="p-10 bg-slate-50 min-h-screen">
      <header className="mb-10">
        <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">
          Dashboard <span className="text-blue-600">Estratégico</span>
        </h1>
        <p className="text-slate-500 font-medium italic">Análisis de rendimiento institucional - SIGIT</p>
      </header>

      {/* KPIs PRINCIPALES */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200">
          <p className="text-[10px] font-black uppercase text-slate-400 mb-2 tracking-widest">Eficiencia Global</p>
          <p className="text-4xl font-black text-blue-600">{eficiencia}%</p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
            <div className="bg-blue-600 h-1.5 rounded-full transition-all duration-1000" style={{ width: `${eficiencia}%` }}></div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200">
          <p className="text-[10px] font-black uppercase text-slate-400 mb-2 tracking-widest">Zona Crítica</p>
          <p className="text-3xl font-black text-red-500 uppercase leading-none">{zonaCritica}</p>
        </div>

        <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-xl text-white">
          <p className="text-[10px] font-black uppercase text-blue-400 mb-2 tracking-widest">Urgencias Activas</p>
          <p className="text-4xl font-black">{urgentes}</p>
          <p className="text-[9px] text-slate-400 mt-2 font-bold uppercase">Prioridad Alta pendiente</p>
        </div>

        <div className="bg-blue-600 p-8 rounded-[2.5rem] shadow-lg text-white">
          <p className="text-[10px] font-black uppercase opacity-80 mb-2 tracking-widest">Total Tickets</p>
          <p className="text-4xl font-black">{total}</p>
        </div>
      </div>

      {/* SECCIÓN INFERIOR: GRÁFICA + ALERTAS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LA GRÁFICA DE BARRAS */}
        <div className="lg:col-span-2 bg-white p-10 rounded-[3.5rem] border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
             <svg width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3v18h18M18 17l-5-5-3 3-4-4"/></svg>
          </div>
          <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Distribución de Incidencias</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Carga de trabajo por zona</p>
          
          <GraficaIncidencias datos={datosGrafica} />
        </div>

        {/* PANEL DE ATENCIÓN INMEDIATA */}
        <div className="bg-white p-10 rounded-[3.5rem] border border-slate-200 shadow-sm flex flex-col justify-center relative overflow-hidden">
            <h2 className="text-xl font-black text-slate-900 mb-6 uppercase tracking-tight leading-none">Atención<br/>Inmediata</h2>
            {urgentes > 0 ? (
                <div className="space-y-4">
                    <div className="p-6 bg-red-50 border border-red-100 rounded-3xl animate-pulse">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                            <p className="font-black text-red-700 uppercase text-[10px] tracking-widest">Alerta Roja</p>
                        </div>
                        <p className="text-red-600 text-sm font-medium leading-tight">Existen {urgentes} incidencias críticas que requieren atención del equipo técnico.</p>
                    </div>
                    <Link
                      href="/reportes?filtro=Alta"
                      className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-600 transition-all text-center block"
                      >Ver Urgencias</Link>
                </div>
            ) : (
                <div className="text-center py-10">
                    <div className="bg-green-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-100">
                        <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                    </div>
                    <p className="text-slate-400 italic text-sm">Operación estable</p>
                </div>
            )}
        </div>

      </div>
    </div>
  );
}