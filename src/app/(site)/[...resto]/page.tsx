import { notFound } from 'next/navigation';

// Com dois layouts raiz não existe um 404 geral: qualquer endereço desconhecido cai aqui e usa o
// not-found.tsx da landing (com status 404).
export default function Unknown() {
  notFound();
}
