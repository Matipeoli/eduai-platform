import type { Course } from "../types/domain";

/** Etiqueta de la barra de progreso del alumno: mide entregas, no avance en la materia. */
export const ETIQUETA_ENTREGAS = "Actividades entregadas";

/** "X de Y actividades entregadas", o "Sin actividades" si la materia no tiene actividades activas. */
export function detalleEntregas(c: Pick<Course, "activitiesDelivered" | "activitiesTotal">): string {
  if (c.activitiesTotal === 0) return "Sin actividades";
  return `${c.activitiesDelivered} de ${c.activitiesTotal} ${c.activitiesTotal === 1 ? "actividad entregada" : "actividades entregadas"}`;
}

/** Porcentaje para mostrar: "—" si no hay actividades (nunca NaN). */
export function porcentajeEntregas(c: Pick<Course, "progress" | "activitiesTotal">): string {
  return c.activitiesTotal === 0 ? "—" : `${c.progress}%`;
}
