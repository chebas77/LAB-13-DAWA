"use client";

import React from "react";
import { useState } from "react";
import { registerUser, findUserByEmail } from "../lib/users";
import { useRouter } from "next/navigation";

export default function SignUpPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    } as any);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const exists = findUserByEmail(form.email);
    if (exists) {
      alert("El correo ya está registrado");
      return;
    }

    registerUser(form);
    alert("Registro exitoso");
    router.push("/signIn");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-200">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded shadow-md w-96"
      >
        <h1 className="text-xl font-bold mb-4">Crear cuenta</h1>

        <input
          name="name"
          type="text"
          placeholder="Nombre"
          onChange={handleChange}
          className="w-full mb-2 p-2 border rounded"
        />

        <input
          name="email"
          type="email"
          placeholder="Email"
          onChange={handleChange}
          className="w-full mb-2 p-2 border rounded"
        />

        <input
          name="password"
          type="password"
          placeholder="Contraseña"
          onChange={handleChange}
          className="w-full mb-4 p-2 border rounded"
        />

        <button className="bg-blue-600 text-white w-full py-2 rounded">
          Registrarse
        </button>
      </form>
    </div>
  );
}
