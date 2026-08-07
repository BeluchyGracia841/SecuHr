import { Link } from "react-router-dom";

export default function ErrorPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--color-primary-bg)] p-4">
      <h1 className="text-2xl font-semibold text-gray-700 mb-2">Page d'erreur</h1>
      <p className="text-gray-500 mb-4">La page que vous cherchez est introuvable.</p>
      <Link
        to="/"
        className="text-white bg-primary hover:bg-primary/90 px-4 py-2 rounded-lg transition"
      >
        Retour à l'accueil
      </Link>
    </div>
  );
}
