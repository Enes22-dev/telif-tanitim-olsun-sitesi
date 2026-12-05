import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

// Rendered per request so the middleware's CSP nonce reaches the page scripts.
export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm">
        <p className="eyebrow mb-3">(Telif)-Tanıtım-Olsun-Sitesi</p>
        <h1 className="text-3xl">Yönetim Girişi</h1>
        <p className="mt-2 text-sm text-text-soft">
          Devam etmek için hesabınızla giriş yapın.
        </p>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
