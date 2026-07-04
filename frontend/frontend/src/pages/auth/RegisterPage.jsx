import { useState ,useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiArrowRight,
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiEye,
  FiEyeOff,
  FiBriefcase,
  FiBookOpen,
} from "react-icons/fi";
import api from "../../api/axios";



function RegisterPage() {
  useEffect(() => {
    document.title = "Connexion • CertiCMC";
}, []);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    role: "stagiaire",
    filiere: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setErrors({});

    try {
      await api.post("/register", form);

      setMessage("Inscription réussie. Vérifiez votre email.");

      setTimeout(() => {
        navigate("/verify-code", { state: { email: form.email } });
      }, 1000);
    } catch (error) {
      const backendMessage = error.response?.data?.message || "";

      if (error.response?.status === 422) {
        setErrors(error.response.data);
        setMessage("Veuillez corriger les informations saisies.");
      } else if (backendMessage.includes("users_phone_unique")) {
        setErrors({
          phone: ["Ce numéro de téléphone est déjà utilisé."],
        });
        setMessage("Ce numéro de téléphone est déjà utilisé.");
      } else if (backendMessage.includes("users_email_unique")) {
        setErrors({
          email: ["Cette adresse email est déjà utilisée."],
        });
        setMessage("Cette adresse email est déjà utilisée.");
      } else {
        setMessage(
          "Inscription impossible. Vérifiez vos informations puis réessayez."
        );
      }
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
            Accueil
          </Link>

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
              Rejoindre CertiCMC
            </p>

            <h2 className="text-5xl lg:text-7xl font-black leading-tight max-w-2xl">
              Créez votre compte et valorisez vos projets.
            </h2>

            <p className="text-lg lg:text-xl text-white/80 leading-9 mt-8 max-w-xl">
              Inscrivez-vous, vérifiez votre email puis attendez la validation
              de l’administrateur pour accéder à votre espace.
            </p>

            <div className="mt-10 space-y-5 max-w-xl">
              <Step number="01" text="Création du compte utilisateur" />
              <Step number="02" text="Vérification par code email" />
              <Step number="03" text="Validation administrateur puis accès" />
            </div>
          </div>

          <div className="lg:pl-10">
            <form
              onSubmit={handleRegister}
              className="bg-white/90 backdrop-blur-xl px-10 py-12 border-l-4 border-[#5FC2BA]"
            >
              <p className="text-[#5FC2BA] font-bold uppercase tracking-[0.25em] text-sm">
                Inscription
              </p>

              <h1 className="text-4xl font-black text-[#3B556D] mt-3">
                Créer un compte
              </h1>

              <p className="text-gray-500 mt-3 mb-8">
                Renseignez vos informations pour rejoindre la plateforme.
              </p>

              {message && (
                <div className="mb-6 bg-[#5FC2BA]/10 text-[#3B556D] px-4 py-3 border-l-4 border-[#5FC2BA]">
                  {message}
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-x-6 gap-y-6">
                <InputField
                  icon={<FiUser />}
                  label="Nom complet"
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  placeholder="Votre nom complet"
                  error={errors.full_name?.[0]}
                />

                <InputField
                  icon={<FiPhone />}
                  label="Téléphone"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="06..."
                  error={errors.phone?.[0]}
                />

                <div className="md:col-span-2">
                  <InputField
                    icon={<FiMail />}
                    label="Adresse email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="exemple@email.com"
                    error={errors.email?.[0]}
                  />
                </div>

                <SelectField
                  icon={<FiBriefcase />}
                  label="Rôle"
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  error={errors.role?.[0]}
                  options={[
                    { value: "stagiaire", label: "Stagiaire" },
                    { value: "formateur", label: "Formateur" },
                  ]}
                />

                <SelectField
                  icon={<FiBookOpen />}
                  label="Filière"
                  name="filiere"
                  value={form.filiere}
                  onChange={handleChange}
                  error={errors.filiere?.[0]}
                  options={[
                    { value: "", label: "Choisir une filière" },
                    {
                      value: "intelligence_artificielle",
                      label: "Intelligence Artificielle",
                    },
                    {
                      value: "developpement_digital",
                      label: "Développement Digital",
                    },
                    { value: "design_digital", label: "Design Digital" },
                    {
                      value: "infrastructure_digital",
                      label: "Infrastructure Digital",
                    },
                  ]}
                />

                <div className="md:col-span-2">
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

                  {errors.password && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.password[0]}
                    </p>
                  )}
                </div>
              </div>

              <button
                disabled={loading}
                className="w-full bg-[#3B556D] text-white py-4 font-bold flex items-center justify-center gap-3 hover:bg-[#5FC2BA] transition disabled:opacity-50 mt-8"
              >
                {loading ? "Inscription..." : "Créer mon compte"}
                {!loading && <FiArrowRight />}
              </button>

              <p className="text-center mt-8 text-gray-600">
                Déjà un compte ?{" "}
                <Link to="/login" className="text-[#5FC2BA] font-bold">
                  Se connecter
                </Link>
              </p>
            </form>
          </div>
        </div>
      </section>

      <section
        id="certification"
        className="py-24 px-8 lg:px-24 bg-white scroll-mt-32"
      >
        <div className="max-w-7xl mx-auto border-l-4 border-[#5FC2BA] pl-8">
          <p className="uppercase tracking-[0.25em] text-[#5FC2BA] font-bold mb-5">
            Certification
          </p>

          <h2 className="text-5xl font-black text-[#3B556D] leading-tight mb-6">
            Un compte unique pour accéder à votre espace.
          </h2>

          <p className="text-gray-600 text-lg leading-8 max-w-4xl">
            Après inscription, chaque utilisateur accède à un espace adapté à son
            rôle : dépôt de projet pour les stagiaires, évaluation pour les
            formateurs et supervision complète pour l’administrateur.
          </p>
        </div>
      </section>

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
              Une plateforme connectée aux compétences.
            </h2>

            <p className="text-gray-600 text-lg leading-8">
              CertiCMC accompagne la valorisation des projets réalisés au sein
              du pôle digital des Cités des Métiers et des Compétences.
            </p>
          </div>
        </div>
      </section>

      <section id="aide" className="py-20 px-8 lg:px-24 bg-white scroll-mt-32">
        <div className="max-w-7xl mx-auto border-l-4 border-[#5FC2BA] pl-8">
          <h2 className="text-4xl font-black text-[#3B556D] mb-4">
            Besoin d’aide ?
          </h2>

          <p className="text-gray-600 text-lg leading-8 max-w-3xl">
            Après l’inscription, un code de vérification est envoyé par email.
            Une fois votre email vérifié, votre compte doit être validé par
            l’administrateur.
          </p>
        </div>
      </section>
    </div>
  );
}

function InputField({
  icon,
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  error,
}) {
  return (
    <div>
      <label className="text-sm font-semibold text-gray-500">
        {label}
      </label>

      <div className="flex items-center gap-3 border-b border-gray-300 py-3 focus-within:border-[#5FC2BA]">
        <span className="text-[#5FC2BA]">{icon}</span>

        <input
          name={name}
          value={value}
          onChange={onChange}
          type={type}
          placeholder={placeholder}
          className="w-full bg-transparent outline-none text-[#3B556D]"
        />
      </div>

      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
}

function SelectField({ icon, label, name, value, onChange, options, error }) {
  return (
    <div>
      <label className="text-sm font-semibold text-gray-500">
        {label}
      </label>

      <div className="flex items-center gap-3 border-b border-gray-300 py-3 focus-within:border-[#5FC2BA]">
        <span className="text-[#5FC2BA]">{icon}</span>

        <select
          name={name}
          value={value}
          onChange={onChange}
          className="w-full bg-transparent outline-none text-[#3B556D]"
        >
          {options.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
}

function Step({ number, text }) {
  return (
    <div className="flex items-center gap-5 border-b border-white/20 pb-5">
      <span className="text-[#5FC2BA] font-black text-2xl">{number}</span>
      <p className="text-white font-semibold">{text}</p>
    </div>
  );
}

export default RegisterPage;