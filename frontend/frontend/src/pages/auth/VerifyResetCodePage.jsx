import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiArrowRight,
  FiMail,
  FiRefreshCw,
  FiLock,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";
import api from "../../api/axios";

function VerifyResetCodePage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [counter, setCounter] = useState(120);

  const [codeVerified, setCodeVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    new_password: "",
    new_password_confirmation: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    document.title = "Réinitialisation • CertiCMC";
  }, []);

  useEffect(() => {
    if (counter <= 0) return;

    const timer = setInterval(() => {
      setCounter((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [counter]);

  const verification_code = otp.join("");

  const formatTime = (seconds) => {
    const min = String(Math.floor(seconds / 60)).padStart(2, "0");
    const sec = String(seconds % 60).padStart(2, "0");
    return `${min}:${sec}`;
  };

  const handleOtpChange = (index, value) => {
    if (!/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    if (verification_code.length !== 6) {
      setError("Veuillez entrer le code complet à 6 chiffres.");
      setLoading(false);
      return;
    }

    try {
      const res = await api.post("/verify-reset-code", {
        email,
        verification_code,
      });

      sessionStorage.setItem("token", res.data.token);
      sessionStorage.setItem("user", JSON.stringify(res.data.user));

      setCodeVerified(true);
      setMessage("Code vérifié. Définissez maintenant votre nouveau mot de passe.");
    } catch (err) {
      setError(err.response?.data?.message || "Code incorrect.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    setResetLoading(true);
    setMessage("");
    setError("");

    if (
      !passwordForm.new_password ||
      !passwordForm.new_password_confirmation
    ) {
      setError("Veuillez saisir et confirmer le nouveau mot de passe.");
      setResetLoading(false);
      return;
    }

    try {
      await api.put("/user/force-reset-password", {
        new_password: passwordForm.new_password,
        new_password_confirmation: passwordForm.new_password_confirmation,
      });

      const user = JSON.parse(sessionStorage.getItem("user"));

      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else if (user.role === "formateur") {
        navigate("/formateur/dashboard");
      } else {
        navigate("/stagiaire/dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Impossible de modifier le mot de passe."
      );
    } finally {
      setResetLoading(false);
    }
  };

  const handleResendCode = async () => {
    setResending(true);
    setMessage("");
    setError("");

    try {
      await api.post("/forgot-password", { email });

      setMessage("Un nouveau code a été envoyé.");
      setCounter(120);
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de renvoyer le code.");
    } finally {
      setResending(false);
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

        <Link to="/login" className="font-semibold hover:text-[#5FC2BA]">
          Connexion
        </Link>
      </nav>

      <section className="relative min-h-[calc(100vh-6rem)] overflow-hidden">
        <img
          src="/login-bg.jpg"
          alt="CMC"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-[#0B2D42]/75" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B2D42] via-[#0B2D42]/90 to-transparent" />

        <div className="relative z-10 min-h-[calc(100vh-6rem)] max-w-7xl mx-auto px-8 lg:px-12 grid lg:grid-cols-2 gap-16 items-center">
          <div className="text-white">
            <p className="uppercase tracking-[0.35em] text-[#5FC2BA] font-bold mb-5">
              Réinitialisation sécurisée
            </p>

            <h2 className="text-5xl lg:text-7xl font-black leading-tight max-w-2xl">
              Vérifiez le code puis créez un nouveau mot de passe.
            </h2>

            <p className="text-lg lg:text-xl text-white/80 leading-9 mt-8 max-w-xl">
              Après validation du code, vous devez obligatoirement définir un
              nouveau mot de passe avant d’accéder à votre espace.
            </p>
          </div>

          <div className="lg:pl-10">
            {!codeVerified ? (
              <form
                onSubmit={handleVerifyCode}
                className="bg-white/90 backdrop-blur-xl px-10 py-12 border-l-4 border-[#5FC2BA]"
              >
                <p className="text-[#5FC2BA] font-bold uppercase tracking-[0.25em] text-sm">
                  Vérification
                </p>

                <h1 className="text-4xl font-black text-[#3B556D] mt-3">
                  Code de sécurité
                </h1>

                <p className="text-gray-500 mt-3 mb-8">
                  Entrez le code envoyé à votre email.
                </p>

                {message && (
                  <div className="mb-6 bg-[#5FC2BA]/10 text-[#3B556D] px-4 py-3 border-l-4 border-[#5FC2BA]">
                    {message}
                  </div>
                )}

                {error && (
                  <div className="mb-6 bg-red-50 text-red-600 px-4 py-3 border-l-4 border-red-400">
                    {error}
                  </div>
                )}

                <div className="mb-7">
                  <label className="text-sm font-semibold text-gray-500">
                    Adresse email
                  </label>

                  <div className="flex items-center gap-3 border-b border-gray-300 py-3">
                    <FiMail className="text-[#5FC2BA]" />
                    <input
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      type="email"
                      className="w-full bg-transparent outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-6 gap-3 mb-8">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => (inputRefs.current[index] = el)}
                      value={digit}
                      onChange={(e) =>
                        handleOtpChange(index, e.target.value)
                      }
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      maxLength="1"
                      className="h-14 text-center text-xl font-black border-b-2 border-gray-300 outline-none focus:border-[#5FC2BA] bg-transparent"
                    />
                  ))}
                </div>

                <button
                  disabled={loading}
                  className="w-full bg-[#3B556D] text-white py-4 font-bold flex items-center justify-center gap-3 hover:bg-[#5FC2BA] transition disabled:opacity-50"
                >
                  {loading ? "Vérification..." : "Vérifier le code"}
                  {!loading && <FiArrowRight />}
                </button>

                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={resending || !email || counter > 0}
                  className="w-full mt-4 border border-[#5FC2BA] text-[#3B556D] py-4 font-bold flex items-center justify-center gap-3 hover:bg-[#5FC2BA]/10 transition disabled:opacity-50"
                >
                  <FiRefreshCw />
                  {counter > 0
                    ? `Renvoyer dans ${formatTime(counter)}`
                    : resending
                    ? "Envoi..."
                    : "Renvoyer le code"}
                </button>
              </form>
            ) : (
              <form
                onSubmit={handleResetPassword}
                className="bg-white/90 backdrop-blur-xl px-10 py-12 border-l-4 border-[#5FC2BA]"
              >
                <p className="text-[#5FC2BA] font-bold uppercase tracking-[0.25em] text-sm">
                  Nouveau mot de passe
                </p>

                <h1 className="text-4xl font-black text-[#3B556D] mt-3">
                  Sécurisez votre compte
                </h1>

                <p className="text-gray-500 mt-3 mb-8">
                  Cette étape est obligatoire pour accéder à votre espace.
                </p>

                {message && (
                  <div className="mb-6 bg-[#5FC2BA]/10 text-[#3B556D] px-4 py-3 border-l-4 border-[#5FC2BA]">
                    {message}
                  </div>
                )}

                {error && (
                  <div className="mb-6 bg-red-50 text-red-600 px-4 py-3 border-l-4 border-red-400">
                    {error}
                  </div>
                )}

                <PasswordInput
                  label="Nouveau mot de passe"
                  value={passwordForm.new_password}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      new_password: e.target.value,
                    })
                  }
                  show={showPassword}
                  setShow={setShowPassword}
                />

                <PasswordInput
                  label="Confirmer le mot de passe"
                  value={passwordForm.new_password_confirmation}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      new_password_confirmation: e.target.value,
                    })
                  }
                  show={showConfirmPassword}
                  setShow={setShowConfirmPassword}
                />

                <button
                  disabled={resetLoading}
                  className="w-full bg-[#3B556D] text-white py-4 font-bold flex items-center justify-center gap-3 hover:bg-[#5FC2BA] transition disabled:opacity-50 mt-8"
                >
                  {resetLoading ? "Modification..." : "Enregistrer le mot de passe"}
                  {!resetLoading && <FiArrowRight />}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function PasswordInput({ label, value, onChange, show, setShow }) {
  return (
    <div className="mb-7">
      <label className="text-sm font-semibold text-gray-500">{label}</label>

      <div className="flex items-center gap-3 border-b border-gray-300 py-3 focus-within:border-[#5FC2BA]">
        <FiLock className="text-[#5FC2BA]" />

        <input
          value={value}
          onChange={onChange}
          type={show ? "text" : "password"}
          placeholder={label}
          className="w-full bg-transparent outline-none text-[#3B556D]"
        />

        <button
          type="button"
          onClick={() => setShow(!show)}
          className="text-gray-400 hover:text-[#5FC2BA] transition"
        >
          {show ? <FiEyeOff /> : <FiEye />}
        </button>
      </div>
    </div>
  );
}

export default VerifyResetCodePage;