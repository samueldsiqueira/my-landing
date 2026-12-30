'use client';

import { useEffect, useState } from 'react';
import { FaWhatsapp } from 'react-icons/fa6';

/**
 * Cabeçalho fixo. O contato está sempre à mão: enquanto o botão dourado da abertura está na tela, o
 * daqui é discreto; quando ele sai, este fica dourado. Sem JavaScript, é dourado desde o começo.
 */
export function TopBar({ name, whatsapp, withProjects }: { name: string; whatsapp: string; withProjects: boolean }) {
  const [quiet, setQuiet] = useState(false);

  useEffect(() => {
    const button = document.querySelector('.l-hero .l-whats');
    if (!button) return;
    const observer = new IntersectionObserver(([entry]) => setQuiet(entry.isIntersecting));
    observer.observe(button);
    return () => observer.disconnect();
  }, []);

  return (
    <header className="l-top">
      <a className="l-name" href="/">
        {name}
      </a>
      <nav aria-label="Seções">
        <a href="#servicos">Serviços</a>
        <a href="#experiencia">Experiência</a>
        {withProjects && <a href="#projetos">Projetos</a>}
        <a href="#contato">Contato</a>
      </nav>
      <a className="l-top-play" href="/jogo">
        Jogar
      </a>
      <a className="l-top-whats" data-quiet={quiet ? '' : undefined} href={whatsapp} target="_blank" rel="noopener noreferrer">
        <FaWhatsapp aria-hidden="true" focusable="false" />
        WhatsApp
        <span className="sr-only"> (abre em nova aba)</span>
      </a>
    </header>
  );
}
