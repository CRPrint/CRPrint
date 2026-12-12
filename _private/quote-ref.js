export function quoteRef(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value || '00';
  const hour = get('hour') === '24' ? '00' : get('hour');
  return `CR-${get('year')}${get('month')}${get('day')}-${hour}${get('minute')}${get('second')}`;
}
