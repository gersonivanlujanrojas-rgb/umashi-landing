import { Link } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';

export function NotFoundPage() {
  return (
    <main className="min-h-screen bg-[#000000] text-[#F5F5F5] flex items-center justify-center px-5 py-12">
      <section className="w-full max-w-md bg-[#181818] border border-white/10 rounded-2xl p-8 text-center">
        <p className="caption-3 uppercase tracking-[0.18em] text-[#E2C285]">
          Umashi Makibar
        </p>
        <h1 className="heading-2 font-mono-ui text-white mt-3">404</h1>
        <h2 className="heading-5 text-[#F5F5F5] mt-4">
          Esta página no existe en nuestra carta
        </h2>
        <p className="body-3 text-[#A1A1AA] mt-3">
          El enlace que abriste no está disponible o fue movido. Regresa al
          inicio para explorar nuestros makis, alitas y barcos Nikkei.
        </p>
        <Link
          to="/"
          className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-[#D91A2A] hover:bg-[#B91C1C] text-white px-6 py-3 button-md transition-colors duration-200"
        >
          <ArrowLeft size={18} weight="bold" aria-hidden="true" />
          <span>Volver a la carta</span>
        </Link>
      </section>
    </main>
  );
}

export default NotFoundPage;
