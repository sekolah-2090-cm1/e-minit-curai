export const formatMalayTime = (date: Date = new Date()): string => {
  const hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const h12 = hours % 12 || 12;

  let period = 'Pagi';
  if (hours >= 19 || hours < 6) {
    period = 'Malam';
  } else if (hours >= 14) {
    period = 'Petang';
  } else if (hours >= 12) {
    period = 'Tengah Hari';
  } else {
    period = 'Pagi';
  }

  return `${h12}:${minutes} ${period}`;
};
