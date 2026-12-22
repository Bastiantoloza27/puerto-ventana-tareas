import MATRIZ from "@/lib/matrizCausas.json";

// Matriz de factores de causas (Anexo I de la Guía del árbol de causas, Anexo 3 del P-011-SGI):
// [{ c: código, g: glosa, e: explicación, grupo: subtítulo, familia }]. Va incluida en la app.
export const FAMILIAS = MATRIZ.familias;
export const GRUPOS = MATRIZ.grupos;

export default function useMatriz() {
  return MATRIZ.causas;
}
