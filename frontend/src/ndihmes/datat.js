const muajt = [
  'janar',
  'shkurt',
  'mars',
  'prill',
  'maj',
  'qershor',
  'korrik',
  'gusht',
  'shtator',
  'tetor',
  'nëntor',
  'dhjetor',
];

export function dataShqip(teksti) {
  if (!teksti) return '';
  const [v, m, d] = teksti.slice(0, 10).split('-').map(Number);
  return `${d} ${muajt[m - 1]} ${v}`;
}

export function mosha(dataELindjes) {
  const sot = new Date();
  const l = new Date(dataELindjes);
  let vjet = sot.getFullYear() - l.getFullYear();
  if (sot.getMonth() < l.getMonth() || (sot.getMonth() === l.getMonth() && sot.getDate() < l.getDate()))
    vjet -= 1;
  return vjet;
}