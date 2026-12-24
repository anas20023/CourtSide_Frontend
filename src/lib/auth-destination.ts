export function dashboardForRole(role: unknown) {
  return role === 'admin' || role === 'provider' || role === 'player' ? role : 'player';
}

// Only carry known CourtSide destinations between authentication screens.
export function authDestination(params: Pick<URLSearchParams, 'get'>) {
  const court = params.get('court');
  const date = params.get('date');
  const callback = params.get('callbackURL');
  const next = new URLSearchParams();
  let destination: string | null = null;
  if (court && /^[-\w]+$/.test(court)) {
    next.set('court', court);
    destination = '/courts/' + court;
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      next.set('date', date);
      destination += '?date=' + date;
    }
  } else if (callback && /^\/dashboard\/(player|provider|admin)(\?view=[a-z]+)?$/.test(callback)) {
    destination = callback;
    next.set('callbackURL', callback);
  }
  return { destination, query: next.toString() };
}
