"use client";
import { useState, useEffect } from "react";
import { jsPDF } from "jspdf";
import { finalizarReporte } from "@/app/actions";
import autoTable from "jspdf-autotable";
import { useSearchParams } from "next/navigation";

export default function ReportesListClient({ 
  reportes,
  ubicaciones,
  tecnicos,
  rolUsuario = "ALUMNO" // Rol por defecto para pruebas
 }: { 
  reportes: any[],
  ubicaciones: any[],
  tecnicos: any[],
  rolUsuario: "ALUMNO" | "TECNICO" | "ADMINISTRADOR"
 }) {
  const [filtroEdificio, setFiltroEdificio] = useState("Todos");
  const [filtroPrioridad, setFiltroPrioridad] = useState("Todos");
  const searchParams = useSearchParams();

  useEffect(() => {
    const prioridadUrl = searchParams.get("filtro");
    if (prioridadUrl) {
      setFiltroPrioridad(prioridadUrl);
    }
  }, [searchParams]);

  const reportesFiltrados = reportes.filter((r) => {
    const coincideEdificio = filtroEdificio === "Todos" || r.ubicacion === filtroEdificio;
    const coincidePrioridad = filtroPrioridad === "Todos" || r.prioridad === filtroPrioridad;
    return coincideEdificio && coincidePrioridad;
  });

  const getColorPrioridad = (prioridad: string) => {
    switch (prioridad) {
      case "Alta": return "bg-red-50 text-red-600 border-red-200";
      case "Media": return "bg-amber-50 text-amber-600 border-amber-200";
      case "Baja": return "bg-blue-50 text-blue-600 border-blue-200";
      default: return "bg-slate-50 text-slate-500 border-slate-200";
    }
  };

  const generarPDF = (r: any) => {
    try {
      const doc = new jsPDF();
      doc.setFontSize(18);
      doc.text("DICTAMEN TÉCNICO DE INCIDENCIAS", 14, 22);
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text("SISTEMA SIGIT - FES ARAGÓN UNAM", 14, 30);

      autoTable(doc, {
        startY: 40,
        head: [['Campo', 'Información']],
        body: [
          ['ID Reporte', `#${r.id || 'N/A'}`],
          ['Solicitante', r.reportero || 'No especificado'],
          ['Ubicación', r.ubicacion || 'General'],
          ['Prioridad', r.prioridad || 'Media'],
          ['Descripción Falla', r.descripcion || 'Sin detalles'],
          ['Estado Final', r.estado || 'Finalizado'],
          ['Técnico Responsable', r.responsable || 'Técnico Asignado'],
          ['Solución Técnica', r.notasTecnico || 'Incidencia resuelta'],
          ['Fecha Resolución', r.fechaResolucion ? new Date(r.fechaResolucion).toLocaleDateString() : 'Pendiente'],
        ],
        theme: 'striped',
        headStyles: { fillColor: [30, 41, 59] }
      });

      doc.save(`Reporte_${r.id}.pdf`);
    } catch (error) {
      console.error("Error al generar PDF:", error);
      alert("Error al crear el documento.");
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* SECCIÓN DE FILTROS (Visible para todos) */}
      <div className="flex flex-col gap-4">
        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-2">Filtrar por Edificio / Zona</p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFiltroEdificio("Todos")}
            className={`px-6 py-2 rounded-2xl text-[10px] font-black uppercase border ${filtroEdificio === "Todos" ? "bg-blue-600 text-white" : "bg-white text-slate-500"}`}
          >
            Todos
          </button>
          {ubicaciones?.map((loc) => (
            <button
              key={loc.id}
              onClick={() => setFiltroEdificio(loc.nombre)}
              className={`px-6 py-2 rounded-2xl text-[10px] font-black uppercase transition-all border ${filtroEdificio === loc.nombre ? "bg-blue-600 text-white border-blue-600 shadow-lg" : "bg-white text-slate-500 border-slate-200"}`}
            >
              {loc.nombre}
            </button>
          ))}
        </div>

        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-2 mt-2">Nivel de Urgencia</p>
        <div className="flex flex-wrap gap-2">
          {["Todos", "Alta", "Media", "Baja"].map((prio) => (
            <button
              key={prio}
              onClick={() => setFiltroPrioridad(prio)}
              className={`px-6 py-2 rounded-2xl text-[10px] font-black uppercase transition-all border ${filtroPrioridad === prio ? "bg-red-600 text-white border-red-600 shadow-lg shadow-red-200" : "bg-white text-slate-500 border-slate-200 hover:border-red-400"}`}
            >
              {prio}
            </button>
          ))}
        </div>
      </div>

      {/* LISTADO ÚNICO DE REPORTES */}
      <div className="grid grid-cols-1 gap-6">
        {reportesFiltrados.map((r) => (
          <div key={r.id} className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm relative transition-all hover:shadow-md overflow-hidden">
            
            {/* PRIORIDAD */}
            <div className={`absolute top-0 right-12 px-5 py-1.5 rounded-b-2xl text-[9px] font-black uppercase border-x border-b tracking-tighter ${getColorPrioridad(r.prioridad || "Media")}`}>
              Prioridad {r.prioridad || "Media"}
            </div>

            {/* HEADER DEL TICKET */}
            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-black text-blue-500 bg-blue-50 px-2 py-1 rounded uppercase tracking-widest">Ticket #{r.id}</span>
                  <span className="text-[10px] font-black text-slate-500 bg-slate-100 px-2 py-1 rounded uppercase tracking-widest">📍 {r.ubicacion}</span>
                </div>
                <h3 className="font-black text-2xl text-slate-900 uppercase leading-none">{r.reportero}</h3>
                <p className="text-[11px] font-bold text-slate-400 mt-1" suppressHydrationWarning>{new Date(r.fechaCreacion).toLocaleString()}</p>
              </div>
              <span className={`px-4 py-2 text-[10px] font-black uppercase rounded-2xl border ${r.estado === "Pendiente" ? "bg-amber-50 text-amber-600 border-amber-100" : r.estado === "En Proceso" ? "bg-blue-50 text-blue-600 border-blue-100" : "bg-green-100 text-green-700 border-green-200"}`}>
                ● {r.estado}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
              
              {/* SECCIÓN IZQUIERDA: IMÁGENES Y PDF */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {r.imagenEvidencia && (
                    <div className="space-y-1">
                      <p className="text-[8px] font-black uppercase text-slate-400 text-center">Inicial</p>
                      <div className="rounded-[2rem] overflow-hidden border border-slate-100 h-40 shadow-inner">
                        <img src={r.imagenEvidencia} className="w-full h-full object-cover" alt="Evidencia" />
                      </div>
                    </div>
                  )}
                  {r.imagenResolucion && (
                    <div className="space-y-1">
                      <p className="text-[8px] font-black uppercase text-green-500 text-center">Solución</p>
                      <div className="rounded-[2rem] overflow-hidden border border-green-100 h-40 shadow-inner">
                        <img src={r.imagenResolucion} className="w-full h-full object-cover" alt="Resolución" />
                      </div>
                    </div>
                  )}
                </div>

                {/* BOTÓN PDF: Solo Técnicos y Admins */}
                {(rolUsuario === "TECNICO" || rolUsuario === "ADMINISTRADOR") && r.estado === "Finalizado" && (
                  <button 
                    onClick={() => generarPDF(r)} 
                    className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg active:scale-95"
                  >
                    Generar Dictamen PDF
                  </button>
                )}
              </div>

              {/* SECCIÓN DERECHA: DESCRIPCIÓN Y RESOLUCIÓN */}
              <div className="flex flex-col justify-between">
                <div className="p-6 bg-slate-900 rounded-[2rem] mb-4 relative">
                  <span className="absolute -top-2 left-8 px-2 bg-slate-900 text-[9px] font-black text-blue-400 uppercase tracking-widest">Descripción Técnica</span>
                  <p className="text-slate-300 italic text-sm leading-relaxed">"{r.descripcion}"</p>
                </div>

                {/* FORMULARIO DE CIERRE: Solo Técnicos y Admins si el reporte está activo */}
                {(rolUsuario === "TECNICO" || rolUsuario === "ADMINISTRADOR") && (r.estado === "Pendiente" || r.estado === "En Proceso") ? (
                  <form action={finalizarReporte} className="bg-blue-50/50 p-6 rounded-[2rem] border border-blue-100 space-y-3">
                    <input type="hidden" name="id" value={r.id} />
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase text-blue-400 ml-2">Asignar Técnico</label>
                      <select name="responsable" required className="w-full p-3 bg-white border border-blue-200 rounded-xl text-xs font-bold text-slate-900 appearance-none outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer">
                        <option value="">Seleccionar...</option>
                        {tecnicos.map((t) => <option key={t.id} value={t.nombre}>{t.nombre}</option>)}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase text-blue-400 ml-2">Foto de Solución</label>
                      <input type="file" name="imagenResolucion" accept="image/*" className="w-full text-[10px] text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-[9px] file:font-black file:uppercase file:bg-blue-50 file:text-blue-600" />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase text-blue-400 ml-2">Notas</label>
                      <textarea name="notasTecnico" placeholder="¿Cómo se reparó?" required className="w-full p-3 bg-white border border-blue-200 rounded-xl text-xs h-20 resize-none outline-none focus:ring-2 focus:ring-blue-400 italic" />
                    </div>
                    <button type="submit" className="w-full py-3 bg-green-600 text-white rounded-xl font-black text-[10px] uppercase hover:bg-green-700 shadow-md">Finalizar Ticket</button>
                  </form>
                ) : (
                  // Vista para Alumnos o reportes ya finalizados
                  r.estado === "Finalizado" && (
                    <div className="bg-green-50 p-5 rounded-[2rem] border border-green-100">
                      <p className="text-[10px] font-black text-green-700 uppercase mb-1">Dictamen de Resolución</p>
                      <p className="text-xs font-bold text-slate-800 tracking-tight">Responsable: <span className="font-normal">{r.responsable}</span></p>
                      <p className="text-xs text-slate-600 italic mt-1 leading-relaxed">"{r.notasTecnico}"</p>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* BITÁCORA (Visible para todos) */}
            <div className="mt-6 pt-4 border-t border-slate-100">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 italic">Bitácora de Seguimiento</p>
              <div className="space-y-1">
                {r.historial?.map((h: any) => (
                  <div key={h.id} className="flex gap-4 text-[10px] text-slate-500">
                    <span className="font-bold text-slate-800 w-16" suppressHydrationWarning>{new Date(h.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    <span className="text-slate-300">|</span>
                    <span className="italic">{h.accion}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}