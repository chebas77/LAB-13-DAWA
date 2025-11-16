"use client";

import React from 'react';
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FaGoogle, FaGithub } from "react-icons/fa";
import { useState } from "react";

export default function SignInPage() {
  const router = useRouter();
  const [data, setData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCredentialsLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn("credentials", {
      redirect: false,
      email: data.email,
      password: data.password,
    } as any);

    setLoading(false);
    if (res?.error) {
      setError(res.error as string);
      return;
    }

    router.push("/dashboard");
  }

  const handleSocial = async (provider: string) => {
    setLoading(true);
    setError(null);
    const res = await signIn(provider as any, { redirect: false });
    setLoading(false);
    if (res?.error) {
      setError(res.error as string);
      return;
    }
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-6 rounded shadow-md w-96">

        <h1 className="text-xl font-bold mb-4">Iniciar sesión</h1>

        {error && <div className="text-red-600 mb-3 text-center">{error}</div>}

        <form onSubmit={handleCredentialsLogin}>
          <input
            className="w-full p-2 mb-2 border rounded"
            type="email"
            placeholder="Email"
            value={data.email}
            onChange={(e) => setData({ ...data, email: e.target.value })}
            required
          />

          <input
            className="w-full p-2 mb-4 border rounded"
            type="password"
            placeholder="Contraseña"
            value={data.password}
            onChange={(e) => setData({ ...data, password: e.target.value })}
            required
          />

          <button disabled={loading} className="bg-blue-600 text-white w-full p-2 rounded">
            {loading ? 'Cargando...' : 'Acceder'}
          </button>
        </form>

        <button
          onClick={() => handleSocial('google')}
          className="mt-4 bg-red-500 text-white w-full p-2 rounded flex items-center justify-center gap-2"
          disabled={loading}
        >
          <FaGoogle /> Iniciar con Google
        </button>

        <button
          onClick={() => handleSocial('github')}
          className="mt-2 bg-black text-white w-full p-2 rounded flex items-center justify-center gap-2"
          disabled={loading}
        >
          <FaGithub /> Iniciar con GitHub
        </button>

      </div>
    </div>
  );
}
