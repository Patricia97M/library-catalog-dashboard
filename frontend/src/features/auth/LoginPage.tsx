import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useLoginMutation } from "./authApi";
import { useAuth } from "../../hooks/useAuth";
import ErrorAlert from "../../shared/components/ErrorAlert";
import FieldInput from "../../shared/components/FieldInput";
import BrandMark from "../../shared/components/BrandMark";
import { getErrorMessage } from "../../utils/errorMessages";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sessionExpired, setSessionExpired] = useState(false);
  const [login, { isLoading }] = useLoginMutation();
  const { login: setCredentials } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (sessionStorage.getItem("sessionExpired") === "1") {
      setSessionExpired(true);
      sessionStorage.removeItem("sessionExpired");
    }
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const result = await login({ email, password }).unwrap();
      setCredentials(result);
      navigate("/dashboard");
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Credenciales invalidas."));
    }
  };

  return (
    <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-[32px] border border-white/70 bg-white/75 shadow-[0_30px_120px_rgba(15,23,42,0.12)] backdrop-blur-xl lg:grid-cols-[1.15fr_0.85fr]">
        <section className="relative flex items-end overflow-hidden bg-slate-950 px-6 py-8 text-white sm:px-10 sm:py-10 lg:px-12 lg:py-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(56,189,248,0.35),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(59,130,246,0.22),transparent_28%),linear-gradient(160deg,#020617_0%,#0f172a_55%,#111827_100%)]" />
          <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.09)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.09)_1px,transparent_1px)] [background-size:28px_28px]" />

          <div className="relative max-w-xl">
            <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
              Sistema de Gestión de Catálogo
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-7 text-slate-300 sm:text-base">
              Controla inventario, movimiento de stock y revisa la analitica de
              tu sistema.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                { value: "KPIs", label: "Visualizacion clara" },
                { value: "Stock", label: "Seguimiento operativo" },
                { value: "Libros", label: "Gestion editorial" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/10 bg-white/6 p-4 backdrop-blur"
                >
                  <div className="text-lg font-semibold text-white">
                    {item.value}
                  </div>
                  <div className="mt-1 text-xs text-slate-400">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-10 sm:px-10 lg:px-12">
          <form onSubmit={handleSubmit} className="w-full max-w-md">
            <div className="mb-8">
              <div className="inline-flex items-center gap-3">
                <BrandMark size="md" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
                    Acceso seguro
                  </p>
                  <h2 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
                    Iniciar sesion
                  </h2>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-600">
                Ingresa con tu cuenta para administrar libros, stock y reportes.
              </p>
            </div>

            {error && (
              <div className="mb-5">
                <ErrorAlert message={error} />
              </div>
            )}

            {sessionExpired && !error && (
              <div className="mb-5">
                <ErrorAlert message="Tu sesión expiró. Iniciá sesión nuevamente." />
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
              {isLoading ? "Ingresando..." : "Iniciar sesion"}
            </button>

            <p className="mt-6 text-center text-sm text-slate-500">
              ¿No tenes cuenta?{" "}
              <Link
                to="/register"
                className="font-medium text-blue-700 transition hover:text-blue-900"
              >
                Registrarse
              </Link>
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}
