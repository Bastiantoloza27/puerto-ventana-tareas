import { useAuth } from "@/lib/AuthContext";
import usePerfil from "@/hooks/usePerfil";
import SoporteAdmin from "@/components/soporte/SoporteAdmin";
import SoporteAsesor from "@/components/soporte/SoporteAsesor";

export default function Soporte() {
  const { user } = useAuth();
  const { perfil } = usePerfil();
  const esJefatura = user?.role === "admin" && perfil === "jefatura";
  return esJefatura ? <SoporteAdmin user={user} /> : <SoporteAsesor user={user} />;
}