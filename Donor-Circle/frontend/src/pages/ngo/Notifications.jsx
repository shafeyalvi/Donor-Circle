import { useEffect, useState } from "react";
import NGONavbar from "../../components/NGONavbar";
import { API_URL } from "../../config";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await fetch(`${API_URL}/api/notifications`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (response.ok) setNotifications(data);
      } catch (err) {
        console.log(err);
      }
      setLoading(false);
    };

    fetchNotifications();
  }, []);

  return (
    <>
      <NGONavbar />

      <div className="min-h-screen bg-bgsoft p-8 pt-28">

        <h1 className="text-3xl font-black text-primary-900">Notifications</h1>
        <p className="mt-2 text-slate-500">
          Stay updated on donor activity for your needs.
        </p>

        <div className="mt-8 space-y-4 max-w-2xl">

          {loading && <p className="text-slate-500">Loading...</p>}

          {!loading && notifications.length === 0 && (
            <p className="text-slate-500">No notifications yet.</p>
          )}

          {notifications.map((note) => (
            <div
              key={note._id}
              className={`rounded-2xl border p-5 ${
                !note.isRead
                  ? "border-primary-200 bg-primary-50"
                  : "border-slate-200 bg-white"
              }`}
            >
              <p className="text-sm text-slate-800">{note.message}</p>
              <p className="mt-2 text-xs font-semibold text-slate-400">
                {new Date(note.createdAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>

      </div>
    </>
  );
}

export default Notifications;