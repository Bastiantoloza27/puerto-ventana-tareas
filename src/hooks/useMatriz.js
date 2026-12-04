import { useQuery } from "@tanstack/react-query";
import { MATRIZ_URL } from "@/lib/investigacion";

// Causas del Anexo 3 del P-011: [{ c: código, g: glosa, e: explicación, grupo }].
export default function useMatriz() {
  const q = useQuery({
    queryKey: ["matriz-causas-p011"],
    queryFn: async () => (await (await fetch(MATRIZ_URL)).json()).causas,
    staleTime: Infinity,
  });
  return q.data || [];
}