import { useRef, useState } from 'react';

const topologies: Record<string, { name: string; bytes: number; sha256: string }> = {
  edge: {
    name: 'Day 08 Lab - IPv4 Addresses.pkt',
    bytes: 48552,
    sha256: 'e272ab68e4da97c4f0b33f943a2a39c19d1da3dd0cf32ed05fa4f59d3ed729b7',
  },
  packet: {
    name: 'Day 12 Lab - Life of a Packet.pkt',
    bytes: 56206,
    sha256: '738b6905d6887c4e40693066ae064bf6f12c88a8e945e1c5a6ba1398d33abdb3',
  },
  vlsm: {
    name: 'Day 15 Lab - VLSM.pkt',
    bytes: 50503,
    sha256: '8425cdcc68e50442ec9b15d7d97927b586a0cc3795512fef0136c33173013a9e',
  },
};

export function CcnaLocalTopology({ kind }: { kind: string }) {
  const [status, setStatus] = useState('');
  const request = useRef(0);
  const expected = topologies[kind];
  if (!expected) return null;

  async function verify(file: File | undefined) {
    const current = ++request.current;
    setStatus('');
    if (!file) return;
    if (file.name !== expected.name || file.size !== expected.bytes) {
      setStatus('Escolha o .pkt com o nome e tamanho do inventário.');
      return;
    }
    setStatus('Conferindo o arquivo local…');
    try {
      const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
      const hex = Array.from(new Uint8Array(digest), (byte) =>
        byte.toString(16).padStart(2, '0'),
      ).join('');
      if (current === request.current) {
        setStatus(
          hex === expected.sha256
            ? 'Topologia conferida. Abra esse arquivo no Packet Tracer para a prática complementar.'
            : 'O conteúdo diverge do inventário. Selecione o original do acervo.',
        );
      }
    } catch {
      if (current === request.current)
        setStatus(
          'O navegador não conseguiu verificar o arquivo. Use localhost ou HTTPS e tente novamente.',
        );
    }
  }

  return (
    <details className="week-row">
      <summary>Topologia complementar do acervo</summary>
      <p>
        Abra a pasta <code>CCNA/Labs-Packet-Tracer</code> do seu acervo local. O cenário original
        pode ter equipamentos e endereços próprios. Para a correção abaixo, monte a bancada com os
        parâmetros do Hub.
      </p>
      <label>
        Conferir {expected.name}
        <input
          type="file"
          accept=".pkt"
          onChange={(event) => void verify(event.target.files?.[0])}
        />
      </label>
      {status && <p role="status">{status}</p>}
    </details>
  );
}
