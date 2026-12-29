import { auth } from "./auth";

async function main() {
  const result = await auth.api.signUpEmail({
    body: {
      name: "Cliente de Prueba",
      email: "clienteprueba@lalointernet.com",
      password: "ClienteTest2026!",
    },
  });

  console.log("Usuario creado:", result.user.email);
  console.log("ID:", result.user.id);
}

main().catch(console.error);
