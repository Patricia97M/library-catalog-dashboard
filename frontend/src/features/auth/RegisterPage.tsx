import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useRegisterMutation } from "./authApi";
import { useAuth } from "../../hooks/useAuth";
import ErrorAlert from "../../shared/components/ErrorAlert";
import FieldInput from "../../shared/components/FieldInput";
import BrandMark from "../../shared/components/BrandMark";
import { getErrorMessage } from "../../utils/errorMessages";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [register, { isLoading }] = useRegisterMutation();
  const { login: setCredentials } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const result = await register({ email, password }).unwrap();
      setCredentials(result);
      navigate("/dashboard");
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Error al registrarse."));
    }
  };

  return (
    <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-[32px] border border-white/70 bg-white/75 shadow-[0_30px_120px_rgba(15,23,42,0.12)] backdrop-blur-xl lg:grid-cols-[0.85fr_1.15fr]">
        <section className="flex items-end overflow-hidden bg-slate-950 px-6 py-8 text-white sm:px-10 sm:py-10 lg:px-12 lg:py-12">
          <div className="max-w-xl">
            <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
              Sistema de Gestión de Catálogo
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-7 text-slate-300 sm:text-base">
              Crea una cuenta para empezar a administrar el catalogo y revisar
              alertas..
            </p>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-10 sm:px-10 lg:px-12">
          <form onSubmit={handleSubmit} className="w-full max-w-md">
            <div className="mb-8">
              <div className="inline-flex items-center gap-3">
                <BrandMark size="md" />
                <div className="mb-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
                    Acceso seguro
                  </p>
                  <h2 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
                    Crear cuenta
                  </h2>
                </div>
              </div>
              <p className="mb-3 text-sm leading-6 text-slate-600">
                Registra un nuevo acceso para empezar a usar la plataforma.
              </p>
            </div>
            {error && (
              <div className="mb-5">
                <ErrorAlert message={error} />
              </div>
            )}

            <div className="space-y-5">
              <FieldInput
                name="email"
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <FieldInput
                name="password"
                label="Contrasena"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-950/15 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? "Registrando..." : "Registrarse"}
            </button>

            <p className="mt-6 text-center text-sm text-slate-500">
              ¿Ya tenes cuenta?{" "}
              <Link
                to="/login"
                className="font-medium text-blue-700 transition hover:text-blue-900"
              >
                Iniciar sesion
              </Link>
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}
