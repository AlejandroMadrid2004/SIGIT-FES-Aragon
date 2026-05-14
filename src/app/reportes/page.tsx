import { prisma } from "@/lib/prisma";
import ReportesListClient from "@/components/ReportesListClient";
import {cookies} from "next/headers";

export default async function ReportesPage() {
  //Leemos las cookies que configuramos en el login
  const cookieStore = await cookies();
  const rolActual = cookieStore.get("rolUsuario")?.value || "ALUMNO";

  //Traemos los datos de la base de datos
  const reportes = await prisma.reporte.findMany({
    include: { historial: true },
    orderBy: { fechaCreacion: "desc" },
  });

  const ubicaciones = await prisma.ubicacion.findMany();
  const tecnicos = await prisma.usuario.findMany({
    where : {
      rol: 'TECNICO'
    },
    orderBy:{
      nombre: 'asc'
    }
  });

  return (
    <div className="p-10 bg-slate-50 min-h-screen">
      <header className="mb-10">
        <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">
          Gestión de <span className="text-blue-600">Incidencias</span>
          </h1>
        <p className="text-slate-500 font-medium italic">Trazabilidad y control técnico - FES Aragón</p>
      </header>

      {/* Pasamos los datos al componente de cliente que maneja el PDF */}
      <ReportesListClient
       reportes={reportes}
        ubicaciones={ubicaciones}
        tecnicos={tecnicos}
        rolUsuario={rolActual as any}
        />
    </div>
  );
}