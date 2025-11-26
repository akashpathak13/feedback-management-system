"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role: "STUDENT" }),
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setError(data.error || "Sign Up failed. Please try again.");
        return;
      }

      const loginRes = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const loginData = await loginRes.json();
      if (!loginRes.ok) {
        setError(loginData.error || "Login after sign-up failed.");
        return;
      }

      localStorage.setItem("user", JSON.stringify(loginData));

      router.push("/student/dashboard");
    } catch (err) {
      console.error(err);
      setLoading(false);
      setError("Something went wrong during sign-up.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-purple-100 to-pink-100">
      <form
        onSubmit={handleSignUp}
        className="bg-white shadow-xl rounded-2xl p-10 w-full max-w-sm border border-gray-200"
      >
        <h1 className="text-3xl font-extrabold mb-8 text-center text-gray-800">
          Create Account
        </h1>
        {error && (
          <p className="text-red-600 bg-red-100 p-2 rounded mb-4 text-center">
            {error}
          </p>
        )}

        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className=" text-gray-900 w-full p-3 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          required
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className=" text-gray-900 w-full p-3 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          required
        />

        <input
          type="password"
          placeholder="Password (min 6 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="text-gray-900 w-full p-3 border border-gray-300 rounded-lg mb-6 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 bg-purple-600 text-white font-semibold rounded-lg transition duration-300 shadow-md ${
            loading ? "opacity-50 cursor-not-allowed" : "hover:bg-purple-700"
          }`}
        >
          {loading ? "Creating Account..." : "Sign Up"}
        </button>

        <p className="text-center text-gray-500 mt-4 text-sm">
          Already have an account?
          <Link href="/" passHref legacyBehavior>
            <a className="text-purple-600 font-medium hover:text-purple-800 cursor-pointer ml-1">
              Log In
            </a>
          </Link>
        </p>
      </form>
    </div>
  );
}
