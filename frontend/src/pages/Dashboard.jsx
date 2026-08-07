import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebase";

export default function Dashboard() {
  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <div style={{ padding: "40px" }}>
      <h1>🌱 EcoLife Dashboard</h1>

      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}
