import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export default function RegisterPage() {
  return (
    <main className="page-wrap">
      <Suspense>
        <AuthForm mode="register" />
      </Suspense>
    </main>
  );
}
