import { useState, useEffect } from "react";
import api from "../../api/axios";

function AdminProfilePage() {
  useEffect(() => {
    document.title = "Profil • CertiCMC";
  }, []);

  const storedUser = JSON.parse(sessionStorage.getItem("user"));

  const [user, setUser] = useState(storedUser);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const [profileForm, setProfileForm] = useState({
    full_name: storedUser?.full_name || "",
    phone: storedUser?.phone || "",
    filiere: storedUser?.filiere || "",
  });

  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    new_password_confirmation: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const roleLabel =
    user?.role === "admin"
      ? "Administrateur"
      : user?.role === "formateur"
      ? "Formateur"
      : user?.role === "stagiaire"
      ? "Stagiaire"
      : "Utilisateur";

  const profilePhotoUrl =
    user?.profile_photo?.startsWith("http")
      ? user.profile_photo
      : user?.profile_photo
      ? `http://127.0.0.1:8000/storage/profile_photos/${user.profile_photo}`
      : null;

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const uploadPhoto = async () => {
    if (!selectedPhoto) {
      setError("Veuillez choisir une photo.");
      return;
    }

    setMessage("");
    setError("");

    const formData = new FormData();
    formData.append("photo", selectedPhoto);

    try {
      const res = await api.post("/user/profile-photo", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const updatedUser = {
        ...user,
        profile_photo:
          res.data.user?.profile_photo ||
          res.data.profile_photo ||
          res.data.photo_url?.split("/").pop(),
      };

      setUser(updatedUser);
      sessionStorage.setItem("user", JSON.stringify(updatedUser));

      setSelectedPhoto(null);
      setPhotoPreview(null);
      setMessage("Photo de profil mise à jour avec succès.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Impossible de mettre à jour la photo."
      );
    }
  };

  const updateProfile = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      const res = await api.put("/user/update-profile", profileForm);

      setUser(res.data.user);
      sessionStorage.setItem("user", JSON.stringify(res.data.user));

      setMessage("Profil mis à jour avec succès.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Erreur lors de la modification."
      );
    }
  };

  const updatePassword = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      await api.put("/user/update-password", {
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password,
        new_password_confirmation: passwordForm.new_password_confirmation,
      });

      setPasswordForm({
        current_password: "",
        new_password: "",
        new_password_confirmation: "",
      });

      setMessage("Mot de passe modifié avec succès.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Erreur lors du changement de mot de passe."
      );
    }
  };

  return (
    <div className="space-y-10">
      {/* HEADER */}
      <div>
        <h1 className="text-4xl font-bold text-[#3B556D]">
          Profil {roleLabel}
        </h1>
        <p className="text-gray-500 mt-1">
          Gérez vos informations personnelles et sécurité
        </p>
      </div>

      {/* MESSAGES */}
      {message && (
        <div className="bg-[#5FC2BA]/10 text-[#3B556D] px-4 py-3 rounded-xl">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      {/* GRID */}
      <div className="grid lg:grid-cols-3 gap-10">
        {/* LEFT */}
        <div className="space-y-8">
          {/* PHOTO */}
          <div className="flex flex-col items-center text-center">
            <div className="w-28 h-28 rounded-full bg-[#5FC2BA]/20 flex items-center justify-center text-4xl font-bold overflow-hidden">
              {photoPreview ? (
                <img src={photoPreview} className="w-full h-full object-cover" />
              ) : profilePhotoUrl ? (
                <img src={profilePhotoUrl} className="w-full h-full object-cover" />
              ) : (
                user?.full_name?.charAt(0)
              )}
            </div>

            <h2 className="text-2xl font-bold text-[#3B556D] mt-4">
              {user?.full_name}
            </h2>

            <p className="text-gray-500">{user?.email}</p>

            <span className="text-sm mt-2 text-[#3B556D]">
              {roleLabel}
            </span>
          </div>

          {/* INFOS */}
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-500">Rôle</span>
              <span className="font-semibold">{roleLabel}</span>
            </div>

            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-500">Téléphone</span>
              <span className="font-semibold">{user?.phone}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Filière</span>
              <span className="font-semibold">
                {user?.filiere || "-"}
              </span>
            </div>
          </div>

          {/* PHOTO UPLOAD */}
          <div className="space-y-3">
            <input
              id="photoInput"
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />

            <label
              htmlFor="photoInput"
              className="group w-full cursor-pointer flex items-center justify-between border-b border-[#3B556D]/20 px-1 py-4 text-[#3B556D] font-bold hover:text-[#5FC2BA] hover:border-[#5FC2BA] transition"
            >
              <span>Choisir une photo</span>
              <span className="text-xl group-hover:translate-x-1 transition">
                →
              </span>
            </label>

            <button
              onClick={uploadPhoto}
              type="button"
              className="group w-full flex items-center justify-between bg-[#3B556D] text-white px-5 py-4 font-bold hover:bg-[#5FC2BA] transition"
            >
              <span>Mettre à jour photo</span>
              <span className="text-xl group-hover:translate-x-1 transition">
                →
              </span>
            </button>
          </div>
        </div>

        {/* RIGHT */}
        <form onSubmit={updateProfile} className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-bold text-[#3B556D]">
            Modifier les informations
          </h2>

          <input
            value={profileForm.full_name}
            onChange={(e) =>
              setProfileForm({ ...profileForm, full_name: e.target.value })
            }
            className="w-full border-b p-3 outline-none"
            placeholder="Nom complet"
          />

          <input
            value={profileForm.phone}
            onChange={(e) =>
              setProfileForm({ ...profileForm, phone: e.target.value })
            }
            className="w-full border-b p-3 outline-none"
            placeholder="Téléphone"
          />

          <select
            value={profileForm.filiere}
            onChange={(e) =>
              setProfileForm({ ...profileForm, filiere: e.target.value })
            }
            className="w-full border-b p-3"
          >
            <option value="">Filière</option>
            <option value="developpement_digital">Developpement digital</option>
            <option value="design_digital">Design digital</option>
            <option value="infrastructure_digital">Infrastructure digital</option>
            <option value="intelligence_artificielle">
              Itelligence artificielle
            </option>
          </select>

          <button className="group inline-flex items-center gap-4 bg-[#5FC2BA] text-white px-7 py-4 font-bold hover:bg-[#3B556D] transition">
            <span>Enregistrer</span>
            <span className="text-xl group-hover:translate-x-1 transition">
              →
            </span>
          </button>

          {/* PASSWORD */}
          <div className="pt-10 space-y-4">
            <h2 className="text-2xl font-bold text-[#3B556D]">
              Sécurité
            </h2>

            <input
              type="password"
              placeholder="Mot de passe actuel"
              className="w-full border-b p-3"
              value={passwordForm.current_password}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  current_password: e.target.value,
                })
              }
            />

            <input
              type="password"
              placeholder="Nouveau mot de passe"
              className="w-full border-b p-3"
              value={passwordForm.new_password}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  new_password: e.target.value,
                })
              }
            />

            <input
              type="password"
              placeholder="Confirmer"
              className="w-full border-b p-3"
              value={passwordForm.new_password_confirmation}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  new_password_confirmation: e.target.value,
                })
              }
            />

            <button
              type="submit"
              onClick={updatePassword}
              className="group inline-flex items-center gap-4 bg-[#3B556D] text-white px-7 py-4 font-bold hover:bg-[#5FC2BA] transition"
            >
              <span>Modifier mot de passe</span>
              <span className="text-xl group-hover:translate-x-1 transition">
                →
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AdminProfilePage;