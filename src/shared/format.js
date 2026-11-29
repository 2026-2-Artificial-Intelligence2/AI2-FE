export const number = value => value.toLocaleString('ko-KR');
export const won = value => number(value) + '원';
export const signed = (value, format = number) => (value > 0 ? '+' : '') + format(value);
export const clock = seconds => {
  const elapsed = Math.abs(seconds);
  return (seconds < 0 ? '−' : '') + Math.floor(elapsed / 60) + ':' + String(elapsed % 60).padStart(2, '0');
};

/** 뉴스 종류 이름: 찌라시, 후속 보도, 출근 전 지난 소식, 그 밖에는 속보. */
export const newsLabel = kind => ({ rumor: '찌라시', followup: '후속', past: '지난 소식' })[kind] ?? '속보';
