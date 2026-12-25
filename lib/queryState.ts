export type QueryState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: T };

export type QueryEvent<T> =
  | { type: 'reload' }
  | { type: 'loaded'; data: T }
  | { type: 'failed'; message: string };

export function initialQueryState<T>(): QueryState<T> {
  return { status: 'loading' };
}

export function queryReducer<T>(state: QueryState<T>, event: QueryEvent<T>): QueryState<T> {
  switch (event.type) {
    case 'reload':
      return state;
    case 'loaded':
      return { status: 'ready', data: event.data };
    case 'failed':
      return { status: 'error', message: event.message };
  }
}
