import { useState , useEffect} from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiArrowRight,
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";
import api from "../../api/axios";



function LoginPage() {
  useEffect(() => {
    document.title = "Connexion • CertiCMC";
}, []);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });


  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await api.post("/login", form);

      sessionStorage.setItem("token", res.data.token);
      sessionStorage.setItem("user", JSON.stringify(res.data.user));

      if (res.data.user.role === "admin") {
        navigate("/admin/dashboard");
      } else if (res.data.user.role === "formateur") {
        navigate("/formateur/dashboard");
      } else {
        navigate("/stagiaire/dashboard");
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Email ou mot de passe incorrect."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="accueil" className="min-h-screen bg-[#F7F9FC] text-[#3B556D]">

      {/* NAVBAR */}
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
          <a href="#accueil" className="hover:text-[#5FC2BA] transition">
            Accueil
          </a>
          <a href="#certification" className="hover:text-[#5FC2BA] transition">
            Certification
          </a>
          <a href="#reseau-cmc" className="hover:text-[#5FC2BA] transition">
            Réseau CMC
          </a>
          <a href="#aide" className="hover:text-[#5FC2BA] transition">
            Aide
          </a>
        </div>
      </nav>

      {/* HERO */}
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

          {/* LEFT */}
          <div className="text-white">
            <p className="uppercase tracking-[0.35em] text-[#5FC2BA] font-bold mb-5">
              CMC Casablanca-Settat
            </p>

            <h2 className="text-5xl lg:text-7xl font-black leading-tight max-w-2xl">
              Valorisez vos projets avec une certification officielle.
            </h2>

            <p className="text-lg lg:text-xl text-white/80 leading-9 mt-8 max-w-xl">
              Déposez, évaluez et générez automatiquement des certificats
              numériques vérifiables pour les projets du pôle digital.
            </p>

            <div className="mt-10 flex flex-wrap gap-10 text-white/90">
              <div>
                <p className="text-4xl font-black text-[#5FC2BA]">3</p>
                <p className="text-sm">Formateurs évaluateurs</p>
              </div>

              <div>
                <p className="text-4xl font-black text-[#5FC2BA]">12/20</p>
                <p className="text-sm">Seuil de validation</p>
              </div>

              <div>
                <p className="text-4xl font-black text-[#5FC2BA]">QR</p>
                <p className="text-sm">Certificat vérifiable</p>
              </div>
            </div>
          </div>

          {/* LOGIN */}
          <div className="lg:pl-16">
            <form
              onSubmit={handleLogin}
              className="bg-white/90 backdrop-blur-xl px-10 py-12 border-l-4 border-[#5FC2BA]"
            >
              <p className="text-[#5FC2BA] font-bold uppercase tracking-[0.25em] text-sm">
                Connexion
              </p>

              <h2 className="text-4xl font-black text-[#3B556D] mt-3">
                Accéder à votre espace
              </h2>

              <p className="text-gray-500 mt-3 mb-10">
                Connectez-vous pour continuer vers votre tableau de bord.
              </p>

              {message && (
                <div className="mb-6 bg-red-50 text-red-600 px-4 py-3 border-l-4 border-red-400">
                  {message}
                </div>
              )}

              <div className="mb-7">
                <label className="text-sm font-semibold text-gray-500">
                  Adresse email
                </label>

                <div className="flex items-center gap-3 border-b border-gray-300 py-3 focus-within:border-[#5FC2BA]">
                  <FiMail className="text-[#5FC2BA]" />

                  <input
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    type="email"
                    placeholder="exemple@email.com"
                    className="w-full bg-transparent outline-none text-[#3B556D]"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="text-sm font-semibold text-gray-500">
                  Mot de passe
                </label>

                <div className="flex items-center gap-3 border-b border-gray-300 py-3 focus-within:border-[#5FC2BA]">
                  <FiLock className="text-[#5FC2BA]" />

                  <input
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    type={showPassword ? "text" : "password"}
                    placeholder="Votre mot de passe"
                    className="w-full bg-transparent outline-none text-[#3B556D]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-400 hover:text-[#5FC2BA] transition"
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end mb-8">
                <Link
                  to="/forgot-password"
                  className="text-sm font-bold text-[#5FC2BA] hover:text-[#3B556D] transition"
                >
                  Mot de passe oublié ?
                </Link>
              </div>

              <button
                disabled={loading}
                className="w-full bg-[#3B556D] text-white py-4 font-bold flex items-center justify-center gap-3 hover:bg-[#5FC2BA] transition disabled:opacity-50"
              >
                {loading ? "Connexion..." : "Se connecter"}
                {!loading && <FiArrowRight />}
              </button>

              <p className="text-center mt-8 text-gray-600">
                Pas encore de compte ?{" "}
                <Link to="/register" className="text-[#5FC2BA] font-bold">
                  Créer un compte
                </Link>
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* CERTIFICATION */}
      <section
        id="certification"
        className="py-24 px-8 lg:px-24 bg-white scroll-mt-32"
      >
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <p className="uppercase tracking-[0.25em] text-[#5FC2BA] font-bold mb-5">
              Certification
            </p>

            <h2 className="text-5xl font-black text-[#3B556D] leading-tight mb-6">
              Un processus clair pour valoriser chaque réalisation.
            </h2>

            <p className="text-gray-600 text-lg leading-8">
              Chaque projet est déposé par un stagiaire, affecté à trois
              formateurs de la même filière, évalué avec une note et un
              commentaire, puis certifié automatiquement si la moyenne est
              supérieure ou égale à 12/20.
            </p>

            <div className="mt-10 space-y-5">
              <Step number="01" text="Dépôt du projet avec ZIP et vidéo explicative" />
              <Step number="02" text="Affectation automatique aux formateurs" />
              <Step number="03" text="Évaluation, moyenne et certificat PDF" />
            </div>
          </div>

          <div className="relative">
            <img
              src="/gallery-1.jpg"
              alt="CMC"
              className="w-full h-[520px] object-cover"
            />

            <div className="absolute bottom-0 left-0 right-0 bg-[#0B2D42]/85 text-white p-8">
              <h3 className="text-2xl font-black">
                Dépôt → Évaluation → Certification
              </h3>
              <p className="text-white/70 mt-2">
                Un workflow digital simple, rapide et vérifiable.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* RESEAU */}
      <section
        id="reseau-cmc"
        className="py-24 px-8 lg:px-24 bg-[#F7F9FC] scroll-mt-32"
      >
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div className="grid grid-cols-2 gap-4">
            <img
              src="/reseau-1.jpg"
              alt="CMC"
              className="h-72 w-full object-cover"
            />
            <img
              src="/reseau-2.jpg"
              alt="CMC"
              className="h-72 w-full object-cover mt-12"
            />
            <img
              src="/reseau-3.jpg"
              alt="CMC"
              className="col-span-2 h-72 w-full object-cover"
            />
          </div>

          <div>
            <p className="uppercase tracking-[0.25em] text-[#5FC2BA] font-bold mb-5">
              Réseau CMC
            </p>

            <h2 className="text-5xl font-black text-[#3B556D] leading-tight mb-6">
              Un écosystème moderne au service des compétences.
            </h2>

            <p className="text-gray-600 text-lg leading-8">
              CertiCMC s’inscrit dans la dynamique des Cités des Métiers et des
              Compétences, en donnant une valeur numérique aux projets réalisés
              par les stagiaires du pôle digital.
            </p>
          </div>
        </div>
      </section>

      {/* AIDE */}
      <section id="aide" className="py-20 px-8 lg:px-24 bg-white scroll-mt-32">
        <div className="max-w-7xl mx-auto border-l-4 border-[#5FC2BA] pl-8">
          <h2 className="text-4xl font-black text-[#3B556D] mb-4">
            Besoin d’aide ?
          </h2>

          <p className="text-gray-600 text-lg leading-8 max-w-3xl">
            Créez votre compte, vérifiez votre email, puis attendez la
            validation de l’administrateur. Après validation, vous pouvez
            accéder à votre espace selon votre rôle.
          </p>
        </div>
      </section>
    </div>
  );
}

function Step({ number, text }) {
  return (
    <div className="flex items-center gap-5 border-b border-gray-200 pb-5">
      <span className="text-[#5FC2BA] font-black text-2xl">{number}</span>
      <p className="text-[#3B556D] font-semibold">{text}</p>
    </div>
  );
}

export default LoginPage;