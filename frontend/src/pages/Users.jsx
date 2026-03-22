import { useEffect, useState } from "react";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  /* LOAD USERS */
  const loadUsers = async () => {
    const data = await window.api.getUsers();
    setUsers(data);
  };

  /* CREATE STAFF */
  const createStaff = async () => {
    if (!username || !password) {
      alert("Username & Password required");
      return;
    }

    setLoading(true);
    await window.api.createStaff({ username, password });
    setUsername("");
    setPassword("");
    setLoading(false);
    loadUsers();
  };

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <div className="p-6 bg-white min-h-full text-black rounded shadow space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-semibold">Users Management</h1>

        <button
          onClick={createStaff}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-white text-sm"
        >
          + Create Staff
        </button>
      </div>

      {/* CREATE STAFF FORM */}
      <div className="bg-gray-50 rounded p-4 mb-6 flex gap-3">
        <input
          className="bg-gray-50 border border-gray-600 rounded px-3 py-2 text-sm w-56 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          className="bg-gray-50 border border-gray-600 rounded px-3 py-2 text-sm w-56 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      {/* USERS TABLE */}
      <div className="bg-gray-150 rounded-lg shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-700 text-gray-300">
            <tr>
              <th className="text-left px-4 py-3">Username</th>
              <th className="text-left px-4 py-3">Role</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr
                key={user.id}
                className="border-b border-gray-700 hover:bg-gray-750"
              >
                <td className="px-4 py-3">{user.username}</td>

                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      user.role === "admin"
                        ? "bg-purple-900 text-purple-300"
                        : "bg-blue-900 text-blue-300"
                    }`}
                  >
                    {user.role}
                  </span>
                </td>

                <td className="px-4 py-3">
                  <span className="px-2 py-1 rounded text-xs bg-green-900 text-green-300">
                    Active
                  </span>
                </td>

                <td className="px-4 py-3 flex gap-3">
                  <button className="text-blue-400 hover:underline">
                    Edit
                  </button>
                  {user.role !== "admin" && (
                    <button className="text-red-400 hover:underline">
                      Disable
                    </button>
                  )}
                </td>
              </tr>
            ))}

            {users.length === 0 && (
              <tr>
                <td
                  colSpan="4"
                  className="text-center py-6 text-gray-400"
                >
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Users;
