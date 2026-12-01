import { describe, expect, it } from 'vitest';
import { ccnaChecks } from '../src/certifications/ccna-evidence';
import {
  initialCertifications,
  saveLabResult,
  validateCertifications,
} from '../src/certifications/model';

describe('evidências de CLI do CCNA', () => {
  it('identifica os dois /28 e exige código de rota conectada', () => {
    const output =
      'C    192.168.7.160/28 is directly connected, Gi0/0\r\nC    192.168.7.176/28 is directly connected, Gi0/1';
    expect(ccnaChecks('ccna-subnet', output).map((rule) => rule.pass)).toEqual([true, true]);
    expect(
      ccnaChecks('ccna-subnet', output.replace('C    192.168.7.176', 'S    192.168.7.176')).map(
        (rule) => rule.pass,
      ),
    ).toEqual([true, false]);
  });

  it('exige next hop estático e sucesso no ping para o destino da receita', () => {
    const output =
      'S    192.168.20.0/24 [1/0] via 10.0.12.2\nSending 5, 100-byte ICMP Echos to 192.168.20.10, timeout is 2 seconds:\n!!!!!\nSuccess rate is 100 percent (5/5)';
    expect(ccnaChecks('ccna-static', output).map((rule) => rule.pass)).toEqual([true, true]);
    expect(
      ccnaChecks('ccna-static', output.replace('20.10,', '20.11,')).map((rule) => rule.pass),
    ).toEqual([true, false]);
  });

  it('restringe papéis de STP à VLAN 10', () => {
    const output =
      'VLAN0010\n  Spanning tree enabled protocol rstp\nGi0/1 Root FWD 4 128.1 P2p\nGi0/2 Altn BLK 4 128.2 P2p';
    expect(ccnaChecks('ccna-stp', output).map((rule) => rule.pass)).toEqual([true, true]);
    expect(
      ccnaChecks('ccna-stp', output.replace('Gi0/2', 'VLAN0020\nGi0/2')).map((rule) => rule.pass),
    ).toEqual([true, false]);
  });

  it('distingue FULL de 2WAY e descarta rota de outra origem', () => {
    const output =
      '2.2.2.2  1  FULL/DR  00:00:34  10.0.12.2  Gi0/1\nO    192.168.20.0/24 [110/2] via 10.0.12.2, 00:00:02, Gi0/1';
    expect(ccnaChecks('ccna-ospf', output).map((rule) => rule.pass)).toEqual([true, true]);
    expect(
      ccnaChecks('ccna-ospf', output.replace('FULL/DR', '2WAY/DROTHER').replace('\nO', '\nS')).map(
        (rule) => rule.pass,
      ),
    ).toEqual([false, false]);
  });
});

it('mantém backup antigo válido e salva apenas o último resultado de cada lab', () => {
  const old = initialCertifications();
  expect(() => validateCertifications(old)).not.toThrow();
  const first = saveLabResult(old, 'ccna-ospf', [true, false]);
  const updated = saveLabResult(first, 'ccna-ospf', [true, true]);
  expect(updated.labs?.['ccna-ospf']?.passed).toEqual([true, true]);
  expect(() => validateCertifications(JSON.parse(JSON.stringify(updated)))).not.toThrow();
  expect(() => saveLabResult(old, 'kcna-service', [true])).toThrow();
  expect(() =>
    validateCertifications({ ...old, labs: { bogus: first.labs?.['ccna-ospf'] } }),
  ).toThrow();
});
