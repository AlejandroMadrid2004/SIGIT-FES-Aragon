"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeFile } from "fs/promises";
import path from "path";

// Función para guardar imagen
async function guardarImagen(file: File | null) {
  // Verificamos que sea un archivo real y que tenga contenido
  if (!file || !(file instanceof File) || file.size === 0) {
    return null;
  }

  try {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // Limpiamos el nombre del archivo para evitar errores en el servidor
    const nombreLimpio = file.name.replace(/\s+/g, "_");
    const nombreArchivo = `${Date.now()}-${nombreLimpio}`;
    
    // Ruta absoluta en tu MacBook
    const ruta = path.join(process.cwd(), "public/uploads", nombreArchivo);
    
    await writeFile(ruta, buffer);
    return `/uploads/${nombreArchivo}`;
  } catch (error) {
    console.error("Error al guardar la imagen:", error);
    return null;
  }
}

export async function crearReporte(formData: FormData) {
  const reportero = String(formData.get("reportero") || "");
  const ubicacion = String(formData.get("ubicacion") || "");
  const descripcion = String(formData.get("descripcion") || "");
  const prioridad = String(formData.get("prioridad") || "Media");
  const foto = formData.get("foto") as File;

  const imagenEvidencia = await guardarImagen(foto);

  // Usamos el 'any' pero solo con los campos básicos que definimos al inicio
  await (prisma.reporte as any).create({
    data: {
      reportero: reportero,
      ubicacion: ubicacion,
      descripcion: descripcion,
      prioridad: prioridad,
      estado: "Pendiente",
      imagenEvidencia: imagenEvidencia,
      historial: {
        create: {
          accion: `Reporte inicial creado`,
        },
      },
    },
  });

  revalidatePath("/reportes");
  revalidatePath("/dashboard");
  redirect("/reportes");
}

export async function finalizarReporte(formData: FormData) {
  const id = Number(formData.get("id"));
  const responsable = String(formData.get("responsable") || "Técnico");
  const notasTecnico = String(formData.get("notasTecnico") || "");
  
  const archivo = formData.get("imagenResolucion") as File;

  const urlImagen = await guardarImagen(archivo);

  await prisma.reporte.update({
    where: {id},
    data: {
      estado: "Finalizado",
      responsable,
      notasTecnico,
      imagenResolucion: urlImagen, // <--- Agregamos esto
      fechaResolucion: new Date(),
      historial: {
        create: {
          accion: `Reporte finalizado por ${responsable}. Solución: ${notasTecnico}`,
        },
     },
    },
  });
    

  revalidatePath("/reportes");
  revalidatePath("/dashboard");
  redirect("/reportes");
}

export async function actualizarEstado(id: number, nuevoEstado: string) {
  await (prisma as any).$transaction([
    (prisma.reporte as any).update({
      where: { id },
      data: { estado: nuevoEstado },
    }),
    (prisma.bitacora as any).create({
      data: {
        reporteId: id,
        accion: `Estado: ${nuevoEstado}`,
      },
    }),
  ]);
  revalidatePath("/reportes");
  revalidatePath("/");
}