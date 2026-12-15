import { describe, expect, it } from 'vitest';
import { realLabCriteria, realLabs } from '../src/certifications/real-lab-catalog';
import { packetChecks, packetCommands } from '../src/certifications/packet-tracer-evidence';
import { azureChecks } from '../src/certifications/azure-real-evidence';
import {
  initialCertifications,
  saveLabResult,
  validateCertifications,
} from '../src/certifications/model';

const r1 = `!
version 15.1
hostname R1
!
ip dhcp excluded-address 192.0.2.1 192.0.2.20
!
ip dhcp pool LAN
 network 192.0.2.0 255.255.255.0
 default-router 192.0.2.1
 dns-server 203.0.113.53
!
interface GigabitEthernet0/0
 ip address 192.0.2.1 255.255.255.0
 duplex auto
 speed auto
!
interface GigabitEthernet0/1
 no ip address
 shutdown
!
end
`;

describe('bancadas externas', () => {
  it('aceita uma correção da missão removida em backups anteriores', () => {
    const backup = {
      ...initialCertifications(),
      labs: {
        'noc-route-blackhole-01': {
          version: 1,
          at: '2026-12-14T19:20:00Z',
          passed: [true, false, true, false],
        },
      },
    };
    expect(() => validateCertifications(backup)).not.toThrow();
  });

  it('confere a exportação nativa por contexto e preserva a correção sem o arquivo', () => {
    const key = 'real-ccna-build-dhcp';
    const lab = realLabs.get(key)!;
    const result = packetChecks(lab, [r1], 'guided');
    expect('checks' in result && result.checks.map(({ pass }) => pass)).toEqual([true, true, true]);
    expect(packetChecks(lab, [r1.replace(' duplex auto', ' shutdown')], 'guided')).toMatchObject({
      checks: [{ pass: false }, { pass: true }, { pass: true }],
    });
    expect(packetChecks(lab, [r1], 'challenge')).toMatchObject({
      checks: [{ pass: false }, { pass: false }, { pass: false }],
    });
    expect(packetChecks(lab, [r1.replace('hostname R1', 'hostname R2')], 'guided')).toHaveProperty(
      'error',
    );
    const saved = saveLabResult(initialCertifications(), key, [true, true, true]);
    expect(() => validateCertifications(saved)).not.toThrow();
    expect(JSON.stringify(saved)).not.toContain('192.0.2');
  });

  it('mostra a ordem de aplicação da ACL e rejeita regra extra que altera a política', () => {
    const lab = realLabs.get('real-ccna-build-acl')!;
    expect(packetCommands(lab, 'guided')[0].text).toContain('exit\ninterface GigabitEthernet0/0');
    const config =
      'hostname R1\nip access-list extended WEB\n 10 permit tcp 192.0.2.32 0.0.0.15 host 203.0.113.20 eq https\n 20 deny ip any any log\n!\ninterface GigabitEthernet0/0\n ip access-group WEB in\n!\n';
    expect(packetChecks(lab, [config], 'guided')).toMatchObject({
      checks: [{ pass: true }, { pass: true }, { pass: true }],
    });
    expect(
      packetChecks(lab, [config.replace(' 20 deny', ' 15 permit ip any any\n 20 deny')], 'guided'),
    ).toMatchObject({ checks: [{ pass: true }, { pass: false }, { pass: true }] });
  });

  it('prepara a encapsulação antes de habilitar o trunk nos 3560', () => {
    const lab = realLabs.get('real-ccna-build-vlan')!;
    expect(packetCommands(lab, 'guided')).toHaveLength(2);
    for (const { text } of packetCommands(lab, 'guided'))
      expect(text).toContain('switchport trunk encapsulation dot1q\nswitchport mode trunk');
  });

  it('todos os labs de Azure validam a forma da coleta e reprovam quando um valor diverge', () => {
    for (const [id, lab] of realLabs) {
      if (!lab.id.startsWith('az104-')) continue;
      const fields = realLabCriteria(id);
      const values = Object.fromEntries(fields.map(({ id, expected }) => [id, expected[0]]));
      const evidence = { version: 1, lab: lab.id, mode: 'guided', values };
      const valid = azureChecks(lab, JSON.stringify(evidence), 'guided');
      expect('checks' in valid && valid.checks.every(({ pass }) => pass)).toBe(true);
      expect(azureChecks(lab, JSON.stringify(evidence), 'challenge')).toHaveProperty('error');
      const first = fields[0].id;
      values[first] = '';
      expect(azureChecks(lab, JSON.stringify(evidence), 'guided')).toMatchObject({
        checks: [{ pass: false }, ...fields.slice(1).map(() => ({ pass: true }))],
      });
    }
  });
});
