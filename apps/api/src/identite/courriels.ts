import type { Courriel } from '../courriel/courriel.service.js';

const echapper = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/**
 * E-mail sobre et accessible : version texte complète, HTML simple, langue déclarée,
 * lien écrit en entier (pas seulement un bouton), contraste élevé.
 */
function courriel(a: string, sujet: string, paragraphes: string[], bouton: string, lien: string, fin: string[]): Courriel {
  const texte = ['Bonjour,', '', ...paragraphes, lien, '', ...fin, '', 'RE2T Association · re2t.fr'].join('\n');
  const p = (t: string) => `<p>${echapper(t)}</p>`;
  const html = `<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><title>${echapper(sujet)}</title></head>
<body style="font-family:Arial,sans-serif;font-size:17px;line-height:1.5;color:#24103f;background:#ffffff;margin:0;padding:24px">
  <p>Bonjour,</p>
  ${paragraphes.map(p).join('\n  ')}
  <p><a href="${echapper(lien)}" style="display:inline-block;background:#6d3be8;color:#ffffff;padding:14px 24px;border-radius:999px;text-decoration:underline;font-weight:700">${echapper(bouton)}</a></p>
  <p style="word-break:break-all"><a href="${echapper(lien)}" style="color:#4b22b8">${echapper(lien)}</a></p>
  ${fin.map(p).join('\n  ')}
  <p>RE2T Association · re2t.fr</p>
</body>
</html>`;
  return { a, sujet, texte, html };
}

export function courrielConnexion(a: string, lien: string, minutes: number): Courriel {
  return courriel(
    a,
    'Votre lien de connexion à l’espace RE2T',
    ['Pour vous connecter à l’espace de gestion de RE2T, ouvrez ce lien :'],
    'Me connecter',
    lien,
    [
      `Ce lien fonctionne une seule fois, pendant ${minutes} minutes. Le code de votre appli d’authentification vous sera ensuite demandé.`,
      'Si vous n’avez rien demandé, ignorez cet e-mail : personne ne peut se connecter sans ce lien et sans votre code.',
    ],
  );
}

export function courrielInvitation(a: string, prenom: string, invitePar: string, role: string, lien: string, jours: number): Courriel {
  return courriel(
    a,
    'Invitation à l’espace de gestion de RE2T',
    [
      `${prenom}, ${invitePar} vous invite à rejoindre l’espace de gestion de l’association RE2T (re2t.fr/espace), avec le rôle « ${role} ».`,
      'Pour accepter, ouvrez ce lien. Vous configurerez ensuite la double authentification avec une appli de votre téléphone (Google Authenticator, Microsoft Authenticator, FreeOTP…).',
    ],
    'Accepter l’invitation',
    lien,
    [`Ce lien fonctionne une seule fois, pendant ${jours} jours.`, 'Si vous ne vous attendiez pas à cette invitation, ignorez cet e-mail.'],
  );
}
