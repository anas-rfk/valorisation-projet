import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowRight, FiMail } from "react-icons/fi";
import api from "../../api/axios";

function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Mot de passe oublié • CertiCMC";
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      await api.post("/forgot-password", { email });

      navigate("/verify-reset-code", {
        state: { email },
      });
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Impossible d’envoyer le code. Vérifiez votre email."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="accueil" className="min-h-screen bg-[#F7F9FC] text-[#3B556D]">
      <nav className="h-24 bg-white/90 backdrop-blur-md flex items-center justify-between px-10 lg:px-24 border-b border-gray-100 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <img src="/logo-cmc.png" alt="CMC" className="w-20 object-contain" />

          <div>
            <h1 className="text-3xl font-black tracking-tight">CertiCMC</h1>
            <p className="text-gray-500 text-sm">
              Certification digitale des projets
            </p>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-10 font-semibold">
          <Link to="/login" className="hover:text-[#5FC2BA] transition">
            Connexion
          </Link>
        </div>
      </nav>

      <section className="relative min-h-[calc(100vh-6rem)] overflow-hidden">
        <img
          src="/login-bg.jpg"
          alt="CMC"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-[#0B2D42]/75" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B2D42] via-[#0B2D42]/90 to-transparent" />
        <div className="absolute -top-32 -right-32 w-[420px] h-[420px] bg-[#5FC2BA]/25 blur-3xl rounded-full" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#5FC2BA]/10 blur-3xl rounded-full" />

        <div className="relative z-10 min-h-[calc(100vh-6rem)] max-w-7xl mx-auto px-8 lg:px-12 grid lg:grid-cols-2 gap-16 items-center">
          <div className="text-white">
            <p className="uppercase tracking-[0.35em] text-[#5FC2BA] font-bold mb-5">
              Récupération sécurisée
            </p>

            <h2 className="text-5xl lg:text-7xl font-black leading-tight max-w-2xl">
              Réinitialisez votre mot de passe.
            </h2>

            <p className="text-lg lg:text-xl text-white/80 leading-9 mt-8 max-w-xl">
              Entrez votre adresse email. Vous recevrez un code de vérification
              pour confirmer votre identité et créer un nouveau mot de passe.
            </p>
          </div>

          <div className="lg:pl-10">
            <form
              onSubmit={handleSubmit}
              className="bg-white/90 backdrop-blur-xl px-10 py-12 border-l-4 border-[#5FC2BA]"
            >
              <p className="text-[#5FC2BA] font-bold uppercase tracking-[0.25em] text-sm">
                Mot de passe oublié
              </p>

              <h1 className="text-4xl font-black text-[#3B556D] mt-3">
                Recevoir un code
              </h1>

              <p className="text-gray-500 mt-3 mb-8">
                Saisissez l’email lié à votre compte.
              </p>

              {message && (
                <div className="mb-6 bg-red-50 text-red-600 px-4 py-3 border-l-4 border-red-400">
                  {message}
                </div>
              )}

              <div className="mb-8">
                <label className="text-sm font-semibold text-gray-500">
                  Adresse email
                </label>

                <div className="flex items-center gap-3 border-b border-gray-300 py-3 focus-within:border-[#5FC2BA]">
                  <FiMail className="text-[#5FC2BA]" />

                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    placeholder="exemple@email.com"
                    className="w-full bg-transparent outline-none text-[#3B556D]"
                  />
                </div>
              </div>

              <button
                disabled={loading}
                className="w-full bg-[#3B556D] text-white py-4 font-bold flex items-center justify-center gap-3 hover:bg-[#5FC2BA] transition disabled:opacity-50"
              >
                {loading ? "Envoi..." : "Envoyer le code"}
                {!loading && <FiArrowRight />}
              </button>

              <p className="text-center mt-8 text-gray-600">
                Retour à{" "}
                <Link to="/login" className="text-[#5FC2BA] font-bold">
                  la connexion
                </Link>
              </p>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ForgotPasswordPage;