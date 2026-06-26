import { useState, useMemo, type FormEvent } from "react";
import FieldInput from "../../../shared/components/FieldInput";
import Modal from "../../../shared/components/Modal";

interface StockUpdateDialogProps {
  open: boolean;
  bookTitle: string;
  currentStock: number;
  stockType: "PHYSICAL" | "DIGITAL";
  onConfirm: (delta: number, reason?: string) => void;
  onCancel: () => void;
  loading?: boolean;
  error?: string | null;
}

export default function StockUpdateDialog({
  open,
  bookTitle,
  currentStock,
  stockType,
  onConfirm,
  onCancel,
  loading = false,
  error = null,
}: StockUpdateDialogProps) {
  const [deltaInput, setDeltaInput] = useState("");
  const [reason, setReason] = useState("");

  const parsedDelta = useMemo(() => {
    const n = Number(deltaInput);
    return Number.isFinite(n) && Number.isInteger(n) ? n : null;
  }, [deltaInput]);

  const newStock = useMemo(() => {
    if (parsedDelta === null) return null;
    return currentStock + parsedDelta;
  }, [currentStock, parsedDelta]);

  const deltaError =
    parsedDelta === null && deltaInput !== "" ? "Ingresá un número entero válido" : undefined;

  const isValid =
    parsedDelta !== null &&
    parsedDelta !== 0 &&
    (newStock !== null ? newStock >= 0 : true);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isValid || parsedDelta === null) return;
    onConfirm(parsedDelta, reason || undefined);
    setDeltaInput("");
    setReason("");
  };

  const handleClose = () => {
    setDeltaInput("");
    setReason("");
    onCancel();
  };

  if (!open) return null;

  return (
    <Modal open={open} onClose={handleClose} contentClassName="mx-auto max-w-md">
      <div className="rounded-3xl border border-white/70 bg-white p-6 shadow-[0_30px_100px_rgba(15,23,42,0.25)]">
        <h2 className="text-lg font-semibold text-gray-900 mb-1">
          Actualizar Stock
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          Ajustar stock de{" "}
          <span className="font-medium text-gray-700">{bookTitle}</span>
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded px-3 py-2 text-sm mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Stock Actual
              </label>
              <div className="text-lg font-semibold text-gray-900">
                {stockType === "DIGITAL" ? "Ilimitado (Digital)" : currentStock}
              </div>
            </div>

            <FieldInput
              name="delta"
              label="Cambio (positivo para agregar, negativo para quitar)"
              type="number"
              value={deltaInput}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDeltaInput(e.target.value)}
              placeholder="ej. 5 o -3"
              disabled={loading}
              error={deltaError}
            />

            {newStock !== null &&
              parsedDelta !== null &&
              stockType === "PHYSICAL" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nuevo Stock
                  </label>
                  <div
                    className={`text-lg font-semibold ${newStock < 0 ? "text-red-600" : "text-gray-900"}`}
                  >
                    {newStock}
                    {newStock < 0 && (
                      <span className="text-xs ml-1 text-red-500">
                        (no se permite negativo)
                      </span>
                    )}
                  </div>
                </div>
              )}

            <FieldInput
              name="reason"
              label="Motivo (opcional)"
              type="text"
              value={reason}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setReason(e.target.value)}
              placeholder="ej. Reposición de stock"
              disabled={loading}
            />
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="px-4 py-2 text-sm rounded-md border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!isValid || loading}
              className="px-4 py-2 text-sm rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Actualizando..." : "Actualizar Stock"}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
