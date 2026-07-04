import { useEffect, useState } from "react";
import {
  FiTrash2,
  FiEdit2,
  FiX,
  FiEye,
  FiSearch,
  FiUser,
  FiMail,
  FiPhone,
  FiBookOpen,
  FiShield,
} from "react-icons/fi";
import api from "../../api/axios";

const filieres = [
  { value: "", label: "Toutes les filières" },
  { value: "intelligence_artificielle", label: "Intelligence Artificielle" },
  { value: "developpement_digital", label: "Développement Digital" },
  { value: "design_digital", label: "Design Digital" },
  { value: "infrastructure_digital", label: "Infrastructure Digital" },
];

function UsersPage() {
  const [users, setUsers] = useState([]);
  const [formateurSearch, setFormateurSearch] = useState("");
  const [formateurFiliere, setFormateurFiliere] = useState("");
  const [stagiaireSearch, setStagiaireSearch] = useState("");
  const [stagiaireFiliere, setStagiaireFiliere] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [viewUser, setViewUser] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    document.title = "Utilisateurs • CertiCMC";
  }, []);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get("/admin/users", {
          params: { per_page: 100 },
        });

        setUsers(res.data.data || []);
        console.log(res.data.data);
      } catch (error) {
        console.log(error);
      }
    };

    fetchUsers();
  }, []);

  const reloadUsers = async () => {
    try {
      const res = await api.get("/admin/users", {
        params: { per_page: 100 },
      });

      setUsers(res.data.data || []);
    } catch (error) {
      console.log(error);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Supprimer cet utilisateur ?")) return;

    try {
      await api.delete(`/admin/user/${id}`);
      setMessage("Utilisateur supprimé avec succès.");
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (error) {
      console.log(error);
      setMessage("Impossible de supprimer cet utilisateur.");
    }
  };

  const filterByNameStart = (user, search) => {
    if (search.trim() === "") return true;
    return user.full_name?.toLowerCase().startsWith(search.toLowerCase());
  };

  const formateurs = users.filter((user) => {
    return (
      user.role === "formateur" &&
      Number(user.is_approved) === 1 &&
      filterByNameStart(user, formateurSearch) &&
      (formateurFiliere === "" || user.filiere === formateurFiliere)
    );
  });

  const stagiaires = users.filter((user) => {
    return (
      user.role === "stagiaire" &&
      Number(user.is_approved) === 1 &&
      filterByNameStart(user, stagiaireSearch) &&
      (stagiaireFiliere === "" || user.filiere === stagiaireFiliere)
    );
  });

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-4xl font-bold text-[#3B556D]">
          Gestion des utilisateurs
        </h1>

        <p className="text-gray-500 mt-1">
          Consultez, modifiez ou supprimez les comptes validés.
        </p>
      </div>

      {message && (
        <div className="bg-[#5FC2BA]/10 text-[#3B556D] px-4 py-3">
          {message}
        </div>
      )}

      <UserSection
        title="Formateurs"
        users={formateurs}
        search={formateurSearch}
        setSearch={setFormateurSearch}
        filiere={formateurFiliere}
        setFiliere={setFormateurFiliere}
        onEdit={setSelectedUser}
        onView={setViewUser}
        onDelete={deleteUser}
      />

      <UserSection
        title="Stagiaires"
        users={stagiaires}
        search={stagiaireSearch}
        setSearch={setStagiaireSearch}
        filiere={stagiaireFiliere}
        setFiliere={setStagiaireFiliere}
        onEdit={setSelectedUser}
        onView={setViewUser}
        onDelete={deleteUser}
      />

      {selectedUser && (
        <EditModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
          refresh={reloadUsers}
        />
      )}

      {viewUser && (
        <ViewModal
          user={viewUser}
          onClose={() => setViewUser(null)}
        />
      )}
    </div>
  );
}

function UserSection({
  title,
  users,
  search,
  setSearch,
  filiere,
  setFiliere,
  onEdit,
  onView,
  onDelete,
}) {
  const formatText = (value) => {
    if (!value) return "-";
    return value.replaceAll("_", " ");
  };

  const photoUrl = (photo) => {
    return photo
      ? `http://127.0.0.1:8000/storage/profile_photos/${photo}`
      : null;
  };

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-3xl font-bold text-[#3B556D]">
          {title}
        </h2>

        <p className="text-gray-500 mt-3">
          {users.length} utilisateur(s) trouvé(s)
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-5 border-b pb-5">
        <div className="relative md:col-span-2">
          <FiSearch className="absolute top-4 left-1 text-gray-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par début du nom..."
            className="w-full bg-transparent border-b py-3 pl-10 pr-4 outline-none text-[#3B556D] focus:border-[#5FC2BA]"
          />
        </div>

        <select
          value={filiere}
          onChange={(e) => setFiliere(e.target.value)}
          className="w-full bg-transparent border-b py-3 outline-none text-[#3B556D] focus:border-[#5FC2BA]"
        >
          {filieres.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="text-left border-b-2 border-[#3B556D]">
              <th className="py-5 pr-6 text-xs uppercase tracking-[0.25em] text-[#3B556D]">
                Utilisateur
              </th>

              <th className="py-5 pr-6 text-xs uppercase tracking-[0.25em] text-[#3B556D]">
                Email
              </th>

              <th className="py-5 pr-6 text-xs uppercase tracking-[0.25em] text-[#3B556D]">
                Téléphone
              </th>

              <th className="py-5 pr-6 text-xs uppercase tracking-[0.25em] text-[#3B556D]">
                Rôle
              </th>

              <th className="py-5 pr-6 text-xs uppercase tracking-[0.25em] text-[#3B556D]">
                Filière
              </th>

              <th className="py-5 text-right text-xs uppercase tracking-[0.25em] text-[#3B556D]">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-16 text-center text-gray-500 border-b">
                  Aucun utilisateur trouvé.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr
                  key={user.id}
                  className="group border-b border-gray-200 hover:bg-[#5FC2BA]/5 transition"
                >
                  <td className="py-6 pr-6">
                    <div className="flex items-center gap-3">
                      {photoUrl(user.profile_photo) ? (
                        <img
                          src={photoUrl(user.profile_photo)}
                          alt="Profil"
                          className="w-11 h-11 object-cover rounded-full"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-[#5FC2BA]/20 text-[#3B556D] flex items-center justify-center font-bold">
                          {user.full_name?.charAt(0)?.toUpperCase() || <FiUser />}
                        </div>
                      )}

                      <div>
                        <p className="font-bold text-[#3B556D]">
                          {user.full_name || "-"}
                        </p>

                        <p className="text-xs text-gray-400 mt-1">
                          ID #{user.id}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-6 pr-6">
                    <div className="flex items-center gap-2">
                      <FiMail className="text-[#5FC2BA]" />

                      <span className="font-semibold text-[#3B556D] break-all">
                        {user.email || "-"}
                      </span>
                    </div>
                  </td>

                  <td className="py-6 pr-6">
                    <div className="flex items-center gap-2 text-gray-600">
                      <FiPhone className="text-[#5FC2BA]" />
                      {user.phone || "-"}
                    </div>
                  </td>

                  <td className="py-6 pr-6">
                    <span className="inline-flex items-center gap-2 px-3 py-1 text-sm font-bold border bg-[#3B556D]/5 text-[#3B556D] border-[#3B556D]/10 capitalize">
                      <FiShield />
                      {user.role || "-"}
                    </span>
                  </td>

                  <td className="py-6 pr-6 text-gray-600 capitalize">
                    {formatText(user.filiere)}
                  </td>

                  <td className="py-6 text-right">
                    <div className="flex justify-end items-center gap-3">
                      <button
                        onClick={() => onView(user)}
                        title="Voir détails"
                        className="w-10 h-10 bg-green-50 text-green-600 flex items-center justify-center hover:bg-green-600 hover:text-white transition"
                      >
                        <FiEye />
                      </button>

                      <button
                        onClick={() => onEdit(user)}
                        title="Modifier"
                        className="w-10 h-10 bg-[#3B556D] text-white flex items-center justify-center hover:bg-[#5FC2BA] transition"
                      >
                        <FiEdit2 />
                      </button>

                      <button
                        onClick={() => onDelete(user.id)}
                        title="Supprimer"
                        className="w-10 h-10 bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-600 hover:text-white transition"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ViewModal({ user, onClose }) {
  const formatText = (value) => {
    if (!value) return "-";
    return value.replaceAll("_", " ");
  };

  const photoUrl = user?.profile_photo
    ? `http://127.0.0.1:8000/storage/profile_photos/${user.profile_photo}`
    : null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-50">
      <div className="bg-white p-8 w-full max-w-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-[#3B556D]">
            Détails utilisateur
          </h2>

          <button
            onClick={onClose}
            className="text-gray-500 text-2xl hover:text-red-500"
          >
            <FiX />
          </button>
        </div>

        <div className="border-b pb-5 mb-5">
          <div className="flex items-center gap-4">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt="Profil"
                className="w-16 h-16 object-cover rounded-full"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#5FC2BA]/20 text-[#3B556D] flex items-center justify-center text-2xl font-bold">
                {user.full_name?.charAt(0)?.toUpperCase() || <FiUser />}
              </div>
            )}

            <div>
              <p className="text-gray-500">Utilisateur</p>

              <h3 className="text-2xl font-bold text-[#3B556D]">
                {user.full_name}
              </h3>

              <p className="text-[#5FC2BA] font-semibold mt-1 capitalize">
                {user.role}
              </p>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Info icon={<FiMail />} label="Email" value={user.email} />
          <Info icon={<FiPhone />} label="Téléphone" value={user.phone} />
          <Info icon={<FiShield />} label="Rôle" value={user.role} />
          <Info
            icon={<FiBookOpen />}
            label="Filière"
            value={formatText(user.filiere)}
          />
        </div>

        <button
          onClick={onClose}
          className="mt-8 w-full bg-[#3B556D] text-white py-3 font-bold hover:bg-[#5FC2BA] transition"
        >
          Fermer
        </button>
      </div>
    </div>
  );
}

function EditModal({ user, onClose, refresh }) {
  const [form, setForm] = useState({
    full_name: user.full_name || "",
    email: user.email || "",
    phone: user.phone || "",
    role: user.role || "",
    filiere: user.filiere || "",
  });

  const handleUpdate = async () => {
    try {
      await api.put(`/admin/user/${user.id}`, form);
      await refresh();
      onClose();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-50">
      <div className="bg-white p-8 w-full max-w-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-[#3B556D]">
            Modifier utilisateur
          </h2>

          <button
            onClick={onClose}
            className="text-gray-500 text-2xl hover:text-red-500"
          >
            <FiX />
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <EditInput
            label="Nom complet"
            value={form.full_name}
            onChange={(e) =>
              setForm({ ...form, full_name: e.target.value })
            }
          />

          <EditInput
            label="Email"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />

          <EditInput
            label="Téléphone"
            value={form.phone}
            onChange={(e) =>
              setForm({ ...form, phone: e.target.value })
            }
          />

          <div>
            <label className="text-sm text-gray-500">Filière</label>

            <select
              value={form.filiere}
              onChange={(e) =>
                setForm({ ...form, filiere: e.target.value })
              }
              className="w-full border-b py-3 outline-none text-[#3B556D]"
            >
              {filieres.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={handleUpdate}
          className="mt-8 w-full bg-[#3B556D] text-white py-3 font-bold hover:bg-[#5FC2BA] transition"
        >
          Enregistrer
        </button>
      </div>
    </div>
  );
}

function Info({ icon, label, value }) {
  return (
    <div className="border-b pb-4">
      <p className="text-gray-500 text-sm flex items-center gap-2">
        <span className="text-[#5FC2BA]">{icon}</span>
        {label}
      </p>

      <p className="font-semibold text-[#3B556D] mt-1 break-words">
        {value || "-"}
      </p>
    </div>
  );
}

function EditInput({ label, value, onChange }) {
  return (
    <div>
      <label className="text-sm text-gray-500">{label}</label>

      <input
        value={value}
        onChange={onChange}
        className="w-full border-b py-3 outline-none text-[#3B556D]"
      />
    </div>
  );
}

export default UsersPage;