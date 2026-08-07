import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebase/firebase";

export default function Login() {
  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);

      console.log(result.user);

      alert(`Welcome ${result.user.displayName}`);
    } catch (error) {
      console.error(error);

      alert(error.message);
    }
  };

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: "20px",
      }}
    >
      <h1>🌱 EcoLife</h1>

      <button onClick={handleGoogleLogin}>Continue with Google</button>
    </div>
  );
}
