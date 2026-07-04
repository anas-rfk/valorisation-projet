import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  FiHome,
  FiUserCheck,
  FiUsers,
  FiLogOut,
  FiUser,
  FiFolder,
  FiAward,
  FiCheckCircle,
  FiChevronRight,
} from "react-icons/fi";
import api from "../api/axios";

function AdminLayout() {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user"));

  const [pendingCount, setPendingCount] = useState(0);
  const [showBadge, setShowBadge] = useState(true);

  useEffect(() => {
    const fetchPendingUsers = async () => {
      try {
        const res = await api.get("/admin/pending-users");
        setPendingCount(res.data.length);
      } catch (error) {
        console.log(error);
      }
    };

    fetchPendingUsers();
  }, []);

  const logout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/");
  };

  const profilePhotoUrl = user?.profile_photo
    ? `http://127.0.0.1:8000/storage/profile_photos/${user.profile_photo}`
    : null;

  return (
    <div className="min-h-screen bg-[#F7F9FC]">
      <aside className="fixed left-0 top-0 h-screen w-80 bg-[#12324A] text-white z-50 overflow-hidden">
        <div className="absolute -top-24 -left-20 w-64 h-64 bg-[#5FC2BA]/30 rounded-full blur-3xl" />
        <div className="absolute top-32 -right-24 w-72 h-72 bg-[#F59E0B]/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 -left-20 w-72 h-72 bg-[#5FC2BA]/20 rounded-full blur-3xl" />

        <div className="relative h-full px-7 py-7 flex flex-col justify-between overflow-y-auto">
          <div>
            <div className="flex items-center gap-4 mb-9">
              <div className="w-16 h-16 bg-white/10 border border-white/15 flex items-center justify-center">
                <img
                  src="/logo-cmc.png"
                  alt="CMC"
                  className="w-12 h-12 object-contain"
                />
              </div>

              <div>
                <h1 className="text-3xl font-black tracking-tight">
                  CertiCMC
                </h1>

                <p className="text-white/60 text-sm">
                  Espace administrateur
                </p>
              </div>
            </div>

            <div className="relative mb-9 border-l-4 border-[#5FC2BA] pl-5 py-2">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-[#5FC2BA] overflow-hidden flex items-center justify-center text-2xl font-black ring-4 ring-white/10">
                  {profilePhotoUrl ? (
                    <img
                      src={profilePhotoUrl}
                      alt="Profil"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    user?.full_name?.charAt(0)?.toUpperCase() || "A"
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="text-xl font-bold leading-tight truncate">
                    {user?.full_name || "Administrateur"}
                  </h3>

                  <p className="text-[#5FC2BA] text-sm font-bold">
                    Administrateur
                  </p>
                </div>
              </div>
            </div>

            <p className="text-white/35 uppercase tracking-[0.25em] text-xs font-bold mb-4">
              Navigation
            </p>

            <nav className="space-y-2">
              <SidebarLink
                to="/admin/profile"
                icon={<FiUser />}
                label="Profil"
              />

              <SidebarLink
                to="/admin/dashboard"
                icon={<FiHome />}
                label="Dashboard"
              />

              <SidebarLink
                to="/admin/users"
                icon={<FiUsers />}
                label="Utilisateurs"
              />

              <SidebarLink
                to="/admin/projects"
                icon={<FiFolder />}
                label="Projets"
              />

              <SidebarLink
                to="/admin/certificates"
                icon={<FiAward />}
                label="Certificats"
              />

              <SidebarLink
                to="/admin/history"
                icon={<FiCheckCircle />}
                label="Historique"
              />

              <NavLink
                to="/admin/pending-users"
                onClick={() => setShowBadge(false)}
                className={({ isActive }) =>
                  `group relative flex items-center gap-4 px-4 py-4 font-bold transition-all duration-300 overflow-hidden ${
                    isActive
                      ? "bg-white text-[#12324A]"
                      : "text-white/75 hover:text-white hover:bg-white/10"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`absolute left-0 top-0 h-full w-1 ${
                        isActive ? "bg-[#F59E0B]" : "bg-transparent"
                      }`}
                    />

                    <span
                      className={`text-xl ${
                        isActive
                          ? "text-[#5FC2BA]"
                          : "text-white/60 group-hover:text-[#5FC2BA]"
                      }`}
                    >
                      <FiUserCheck />
                    </span>

                    <span className="flex-1">Demandes d’accès</span>

                    {showBadge && pendingCount > 0 && (
                      <span className="bg-red-500 text-white text-xs font-black px-2 py-1">
                        {pendingCount}
                      </span>
                    )}

                    <FiChevronRight
                      className={`transition ${
                        isActive
                          ? "opacity-100 translate-x-0"
                          : "opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0"
                      }`}
                    />
                  </>
                )}
              </NavLink>
            </nav>
          </div>

          <div className="pt-8 border-t border-white/10">
            <button
              onClick={logout}
              className="group w-full flex items-center justify-between px-4 py-4 text-white/70 hover:text-red-400 transition duration-300"
            >
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 flex items-center justify-center bg-white/5 group-hover:bg-red-500/20 transition">
                  <FiLogOut className="text-xl" />
                </div>

                <div className="text-left">
                  <p className="font-semibold">
                    Déconnexion
                  </p>

                  <p className="text-xs text-white/40">
                    Quitter la plateforme
                  </p>
                </div>
              </div>

              <FiChevronRight className="group-hover:translate-x-1 transition" />
            </button>
          </div>
        </div>
      </aside>

      <main className="ml-80 min-h-screen p-8 overflow-y-auto">
        <div className="relative w-full h-48 flex flex-col justify-center px-10 text-white bg-gradient-to-r from-[#5FC2BA] via-[#35A6A7] to-[#12324A] mb-8 overflow-hidden">
          <div className="absolute -right-20 -top-20 w-72 h-72 bg-white/10 rounded-full" />
          <div className="absolute right-32 -bottom-20 w-48 h-48 bg-[#F59E0B]/25 rounded-full" />
          <div className="absolute left-0 top-0 h-full w-2 bg-[#F59E0B]" />

          <p className="uppercase tracking-[0.3em] text-white/75 text-sm font-bold mb-3">
            Espace administrateur
          </p>

          <h1 className="text-4xl font-black relative z-10">
            Bonjour, {user?.full_name || "Admin"} 👋
          </h1>

          <p className="text-white/85 mt-2 text-lg relative z-10">
            Gérez les utilisateurs, les projets, les évaluations et les certificats.
          </p>
        </div>

        <Outlet />
      </main>
    </div>
  );
}

function SidebarLink({ to, icon, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `group relative flex items-center gap-4 px-4 py-4 font-bold transition-all duration-300 overflow-hidden ${
          isActive
            ? "bg-white text-[#12324A]"
            : "text-white/75 hover:text-white hover:bg-white/10"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={`absolute left-0 top-0 h-full w-1 ${
              isActive ? "bg-[#F59E0B]" : "bg-transparent"
            }`}
          />

          <span
            className={`text-xl ${
              isActive
                ? "text-[#5FC2BA]"
                : "text-white/60 group-hover:text-[#5FC2BA]"
            }`}
          >
            {icon}
          </span>

          <span className="flex-1">{label}</span>

          <FiChevronRight
            className={`transition ${
              isActive
                ? "opacity-100 translate-x-0"
                : "opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0"
            }`}
          />
        </>
      )}
    </NavLink>
  );
}

export default AdminLayout;