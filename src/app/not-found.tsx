import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <p className="num text-sm text-sky">404</p>
      <h1 className="mt-2 text-xl font-semibold">Módulo no encontrado</h1>
      <Link href="/" className="mt-4 inline-block text-sm text-sky underline">Volver a Executive Intelligence</Link>
    </div>
  );
}
