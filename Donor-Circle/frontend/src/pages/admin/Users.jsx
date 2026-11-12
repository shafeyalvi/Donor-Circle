import { useEffect, useState } from "react";
import AdminNavbar from "../../components/AdminNavbar";
import { API_URL } from "../../config";

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_URL}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) setUsers(data);
    } catch (err) {
      console.log(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleBlock = async (id) => {
    try {
      const response = await fetch(
        `${API_URL}/api/admin/users/${id}/toggle-block`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (response.ok) fetchUsers();
    } catch (err) {
      alert("Failed to update user");
    }
  };

  return (
    <>
      <AdminNavbar />
      <div className="min-h-screen bg-bgsoft p-8 pt-28">
        <h1 className="text-3xl font-black text-primary-900">Users Management</h1>
        <p className="mt-2 text-slate-600">View and manage all registered donors.</p>

        <div className="mt-8 overflow-hidden rounded-2xl bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-primary-50 text-primary-700">
              <tr>
                <th className="px-6 py-3 font-semibold">Name</th>
                <th className="px-6 py-3 font-semibold">Email</th>
                <th className="px-6 py-3 font-semibold">Role</th>
                <th className="px-6 py-3 font-semibold">Status</th>
                <th className="px-6 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td className="px-6 py-4 text-slate-400" colSpan="5">Loading...</td></tr>
              )}
              {!loading && users.length === 0 && (
                <tr><td className="px-6 py-4 text-slate-400" colSpan="5">No donors found.</td></tr>
              )}
              {users.map((user) => (
                <tr key={user._id} className="border-t border-slate-100">
                  <td className="px-6 py-4 font-semibold text-slate-900">{user.name}</td>
                  <td className="px-6 py-4 text-slate-600">{user.email}</td>
                  <td className="px-6 py-4 text-slate-600">Donor</td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        !user.isBlocked
                          ? "bg-green-50 text-green-600"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      {user.isBlocked ? "Blocked" : "Active"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggleBlock(user._id)}
                      className="text-sm font-semibold text-primary-600 hover:text-primary-700"
                    >
                      {user.isBlocked ? "Unblock" : "Block"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default Users;