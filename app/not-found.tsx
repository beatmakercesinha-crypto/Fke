import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center">
      <h2 className="text-2xl font-bold mb-2">404 - Página Não Encontrada</h2>
      <p className="text-slate-400 text-sm mb-6">A página solicitada não existe ou foi movida.</p>
      <Link
        href="/"
        className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold text-sm text-white transition-all"
      >
        Voltar ao Painel
      </Link>
    </div>
  );
}
