import { useEffect, useState } from "react";
import {
  FiEye,
  FiCheck,
  FiX,
  FiUser,
  FiMail,
  FiPhone,
  FiBookOpen,
  FiShield,
} from "react-icons/fi";
import api from "../../api/axios";

function PendingUsersPage() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    document.title = "Demandes d'accès • CertiCMC";

    const loadUsers = async () => {
      try {
        const res = await api.get("/admin/pending-users");
        setUsers(res.data || []);
      } catch (error) {
        console.log(error);
      }
    };

    loadUsers();
  }, []);

  const reloadUsers = async () => {
    try {
      const res = await api.get("/admin/pending-users");
      setUsers(res.data || []);
    } catch (error) {
      console.log(error);
    }
  };

  const approveUser = async (userId) => {
    try {
      await api.post(`/admin/user/${userId}/approve`);
      setMessage("Utilisateur accepté avec succès.");
      reloadUsers();
    } catch (error) {
      console.log(error);
      setMessage("Impossible d’accepter cet utilisateur.");
    }
  };

  const rejectUser = async (userId) => {
    if (!window.confirm("Refuser et supprimer cet utilisateur ?")) return;

    try {
      await api.post(`/admin/reject-user/${userId}`);
      setMessage("Utilisateur refusé et supprimé.");
      reloadUsers();
    } catch (error) {
      console.log(error);
      setMessage("Impossible de refuser cet utilisateur.");
    }
  };

  const formatText = (value) => {
    if (!value) return "-";
    return value.replaceAll("_", " ");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-[#3B556D]">
          Demandes d’accès
        </h1>

        <p className="text-gray-500 mt-1">
          Comptes vérifiés par email en attente de validation admin.
        </p>
      </div>

      {message && (
        <div className="bg-[#5FC2BA]/10 text-[#3B556D] px-4 py-3">
          {message}
        </div>
      )}

      {users.length === 0 ? (
        <div className="text-center text-gray-500 py-10 border-b">
          Aucune demande en attente.
        </div>
      ) : (
        <div>
          {users.map((user) => (
            <div key={user.id} className="border-b py-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                
                <div className="lg:col-span-3">
                  <h2 className="text-2xl font-bold text-[#3B556D] flex items-center gap-3">
                    <FiUser className="text-[#5FC2BA]" />
                    {user.full_name}
                  </h2>

                  <p className="text-gray-500 mt-1">
                    Compte en attente
                  </p>
                </div>

                <div className="lg:col-span-3">
                  <p className="text-gray-500 text-sm flex items-center gap-2">
                    <FiMail className="text-[#5FC2BA]" />
                    Email
                  </p>

                  <p className="font-semibold text-[#3B556D] break-all">
                    {user.email}
                  </p>
                </div>

                <div className="lg:col-span-2">
                  <p className="text-gray-500 text-sm flex items-center gap-2">
                    <FiShield className="text-[#5FC2BA]" />
                    Rôle
                  </p>

                  <p className="font-semibold text-[#3B556D] capitalize">
                    {user.role}
                  </p>
                </div>

                <div className="lg:col-span-2">
                  <p className="text-gray-500 text-sm flex items-center gap-2">
                    <FiBookOpen className="text-[#5FC2BA]" />
                    Filière
                  </p>

                  <p className="font-semibold text-[#3B556D] capitalize">
                    {formatText(user.filiere)}
                  </p>
                </div>

                <div className="lg:col-span-2 flex lg:justify-end gap-3">
                  <button
                    onClick={() => setSelectedUser(user)}
                    className="text-[#3B556D] hover:text-[#5FC2BA] text-2x1"
                    title="Voir les informations"
                  >
                    <FiEye />
                  </button>

                  <button
                    onClick={() => approveUser(user.id)}
                    className="text-[#5FC2BA] hover:text-[#3B556D] text-2xl"
                    title="Accepter"
                  >
                    <FiCheck />
                  </button>

                  <button
                    onClick={() => rejectUser(user.id)}
                    className="text-red-500 hover:text-red-700 text-2xl"
                    title="Refuser"
                  >
                    <FiX />
                  </button>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}

      {selectedUser && (
        <UserDetailsModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
          formatText={formatText}
        />
      )}
    </div>
  );
}

function UserDetailsModal({ user, onClose, formatText }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-50">
      <div className="bg-white p-8 w-full max-w-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-[#3B556D]">
            Informations du compte
          </h2>

          <button
            onClick={onClose}
            className="text-gray-500 text-2xl hover:text-red-500"
          >
            <FiX />
          </button>
        </div>

        <div className="border-b pb-5 mb-5">
          <p className="text-gray-500">Utilisateur</p>

          <h3 className="text-2xl font-bold text-[#3B556D]">
            {user.full_name}
          </h3>

          <p className="text-[#5FC2BA] font-semibold mt-1">
            Email vérifié
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Info
            icon={<FiMail />}
            label="Email"
            value={user.email}
          />

          <Info
            icon={<FiPhone />}
            label="Téléphone"
            value={user.phone}
          />

          <Info
            icon={<FiShield />}
            label="Rôle"
            value={user.role}
          />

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

export default PendingUsersPage;