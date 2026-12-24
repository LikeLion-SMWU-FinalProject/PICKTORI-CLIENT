const weekdays = ['일', '월', '화', '수', '목', '금', '토'];

/** 'YYYY-MM-DD' → '12/27 (일)' */
export function formatDate(date: string) {
  const day = new Date(date + 'T00:00:00');
  return `${day.getMonth() + 1}/${day.getDate()} (${weekdays[day.getDay()]})`;
}
