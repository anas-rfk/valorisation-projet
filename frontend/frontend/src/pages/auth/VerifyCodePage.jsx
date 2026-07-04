import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiArrowRight,
  FiMail,
  
  FiRefreshCw,
} from "react-icons/fi";
import api from "../../api/axios";

function VerifyCodePage() {
  useEffect(() => {
    document.title = "Verification • CertiCMC";
}, []);
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [counter, setCounter] = useState(120);

  const inputRefs = useRef([]);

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

  const handleVerify = async (e) => {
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
      const res = await api.post("/verify-code", {
        email,
        verification_code,
      });

      setMessage(res.data.message || "Compte vérifié avec succès.");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message || "Code incorrect ou erreur serveur."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setResending(true);
    setMessage("");
    setError("");

    try {
      const res = await api.post("/resend-code", { email });
      setMessage(res.data.message || "Un nouveau code a été envoyé.");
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
            <h1 className="text-3xl font-black tracking-tight">
              CertiCMC
            </h1>

            <p className="text-gray-500 text-sm">
              Certification digitale des projets
            </p>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-10 font-semibold">
          <Link to="/login" className="hover:text-[#5FC2BA] transition">
            Accueil
          </Link>

          <Link to="/login" className="hover:text-[#5FC2BA] transition">
            Certification
          </Link>

          <Link to="/login" className="hover:text-[#5FC2BA] transition">
            Réseau CMC
          </Link>

          <Link to="/login" className="hover:text-[#5FC2BA] transition">
            Aide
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
              Vérification sécurisée
            </p>

            <h2 className="text-5xl lg:text-7xl font-black leading-tight max-w-2xl">
              Confirmez votre adresse email.
            </h2>

            <p className="text-lg lg:text-xl text-white/80 leading-9 mt-8 max-w-xl">
              Un code à 6 chiffres vous a été envoyé par email. Cette étape
              permet de sécuriser votre compte avant la validation par
              l’administrateur.
            </p>

            <div className="mt-10 space-y-5 max-w-xl">
              <Step number="01" text="Réception du code par email" />
              <Step number="02" text="Saisie du code de vérification" />
              <Step number="03" text="Compte en attente de validation admin" />
            </div>
          </div>

          <div className="lg:pl-10">
            <form
              onSubmit={handleVerify}
              className="bg-white/90 backdrop-blur-xl px-10 py-12 border-l-4 border-[#5FC2BA]"
            >
              <p className="text-[#5FC2BA] font-bold uppercase tracking-[0.25em] text-sm">
                Validation
              </p>

              <h1 className="text-4xl font-black text-[#3B556D] mt-3">
                Vérification Email
              </h1>

              <p className="text-gray-500 mt-3 mb-8">
                Entrez le code reçu pour activer votre compte.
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

                <div className="flex items-center gap-3 border-b border-gray-300 py-3 focus-within:border-[#5FC2BA]">
                  <FiMail className="text-[#5FC2BA]" />

                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="exemple@email.com"
                    type="email"
                    className="w-full bg-transparent outline-none text-[#3B556D]"
                  />
                </div>
              </div>

              <div className="mb-7">
                <label className="text-sm font-semibold text-gray-500">
                  Code de vérification
                </label>

                <div className="grid grid-cols-6 gap-3 mt-3">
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
                      className="h-14 text-center text-xl font-black border-b-2 border-gray-300 outline-none focus:border-[#5FC2BA] text-[#3B556D] bg-transparent"
                    />
                  ))}
                </div>
              </div>

              <button
                disabled={loading}
                className="w-full bg-[#3B556D] text-white py-4 font-bold flex items-center justify-center gap-3 hover:bg-[#5FC2BA] transition disabled:opacity-50"
              >
                {loading ? "Vérification..." : "Vérifier le compte"}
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

      <section className="py-20 px-8 lg:px-24 bg-white">
        <div className="max-w-7xl mx-auto border-l-4 border-[#5FC2BA] pl-8">
          <p className="uppercase tracking-[0.25em] text-[#5FC2BA] font-bold mb-5">
            Sécurité
          </p>

          <h2 className="text-4xl font-black text-[#3B556D] mb-4">
            Une vérification nécessaire avant l’accès.
          </h2>

          <p className="text-gray-600 text-lg leading-8 max-w-4xl">
            Cette étape confirme que l’adresse email appartient bien à
            l’utilisateur. Après vérification, le compte reste en attente de
            validation par l’administrateur.
          </p>
        </div>
      </section>
    </div>
  );
}

function Step({ number, text }) {
  return (
    <div className="flex items-center gap-5 border-b border-white/20 pb-5">
      <span className="text-[#5FC2BA] font-black text-2xl">
        {number}
      </span>

      <p className="text-white font-semibold">{text}</p>
    </div>
  );
}

export default VerifyCodePage;