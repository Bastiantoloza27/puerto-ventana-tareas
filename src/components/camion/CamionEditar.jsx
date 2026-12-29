import * as D from "@radix-ui/react-dialog";
import CamionForm from "@/components/camion/CamionForm";

// Edición de un checklist registrado, a pantalla completa, con el mismo formulario del registro.
export default function CamionEditar({ c, open, onOpenChange }) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 bg-[#0f2340]/60" />
        <D.Content onInteractOutside={(e) => e.preventDefault()} className="fixed inset-0 z-50 overflow-y-auto bg-[#f4f6f6] focus:outline-none">
          <D.Title className="sr-only">Editar checklist {c.folio}</D.Title>
          <D.Description className="sr-only">Formulario para corregir el checklist de camiones registrado.</D.Description>
          <div className="mx-auto max-w-3xl px-3 sm:px-6 py-4 sm:py-6">
            <CamionForm inicial={c} onClose={() => onOpenChange(false)} />
          </div>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
