import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { Link } from "react-router-dom";
import { db } from "../../firebase/firebase";

type UserProfile = {
  name?: string;
  email?: string;
  phone?: string;
  profileImageUrl?: string;
};

type UserDoc = {
  id: string;
  profile?: UserProfile;
  wishlist?: string[];
  cart?: unknown[];
  selectedAddressId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
};

export function UserListPage() {
  const [users, setUsers] = useState<UserDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUsers() {
      try {
        setLoading(true);
        setError("");

        const snap = await getDocs(collection(db, "users"));

        const rows: UserDoc[] = snap.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<UserDoc, "id">),
        }));

        setUsers(rows);
      } catch (err) {
        console.error("Failed to load users:", err);
        setError("Failed to load users.");
      } finally {
        setLoading(false);
      }
    }

    void loadUsers();
  }, []);

  if (loading) {
    return <div>Loading users...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  return (
    <div className="card">
      <div className="cardInner">
        <div className="h1">Users</div>
        <div className="sub">Manage app users</div>

        {users.length === 0 ? (
          <div style={{ marginTop: 16 }}>No users found.</div>
        ) : (
          <div style={{ overflowX: "auto", marginTop: 16 }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={thStyle}>Name</th>
                  <th style={thStyle}>Email</th>
                  <th style={thStyle}>Phone</th>
                  <th style={thStyle}>Wishlist</th>
                  <th style={thStyle}>Cart</th>
                  <th style={thStyle}>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td style={tdStyle}>{user.profile?.name || "-"}</td>
                    <td style={tdStyle}>{user.profile?.email || "-"}</td>
                    <td style={tdStyle}>{user.profile?.phone || "-"}</td>
                    <td style={tdStyle}>{user.wishlist?.length ?? 0}</td>
                    <td style={tdStyle}>{user.cart?.length ?? 0}</td>
                    <td style={tdStyle}>
                      <Link to={`/users/${user.id}`}>View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  textAlign: "left",
  padding: "10px",
  borderBottom: "1px solid #ddd",
};

const tdStyle: React.CSSProperties = {
  padding: "10px",
  borderBottom: "1px solid #eee",
};