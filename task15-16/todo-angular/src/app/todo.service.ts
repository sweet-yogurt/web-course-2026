import { Injectable, computed, signal } from '@angular/core';

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export type FilterId = 'all' | 'active' | 'completed';
export type SortId = 'date-desc' | 'date-asc' | 'alpha-asc' | 'alpha-desc';

export interface FilterOption {
  id: FilterId;
  label: string;
}

export interface SortOption {
  id: SortId;
  label: string;
}

export interface TodoStats {
  total: number;
  completed: number;
  remaining: number;
}

export const FILTERS: FilterOption[] = [
  { id: 'all', label: 'Все' },
  { id: 'active', label: 'Активные' },
  { id: 'completed', label: 'Завершённые' },
];

export const SORT_OPTIONS: SortOption[] = [
  { id: 'date-desc', label: 'Сначала новые' },
  { id: 'date-asc', label: 'Сначала старые' },
  { id: 'alpha-asc', label: 'По алфавиту: А → Я' },
  { id: 'alpha-desc', label: 'По алфавиту: Я → А' },
];

const STORAGE_KEY = 'todo-angular-items';

const filterPredicates: Record<FilterId, (todo: Todo) => boolean> = {
  all: () => true,
  active: (todo) => !todo.completed,
  completed: (todo) => todo.completed,
};

const comparators: Record<SortId, (a: Todo, b: Todo) => number> = {
  'date-desc': (a, b) => b.createdAt - a.createdAt,
  'date-asc': (a, b) => a.createdAt - b.createdAt,
  'alpha-asc': (a, b) =>
    a.text.localeCompare(b.text, 'ru', { sensitivity: 'base' }),
  'alpha-desc': (a, b) =>
    b.text.localeCompare(a.text, 'ru', { sensitivity: 'base' }),
};

export function filterTodos(todos: Todo[], filter: FilterId): Todo[] {
  return todos.filter(filterPredicates[filter] ?? filterPredicates.all);
}

export function sortTodos(todos: Todo[], sort: SortId): Todo[] {
  return [...todos].sort(comparators[sort] ?? comparators['date-desc']);
}

export function getStats(todos: Todo[]): TodoStats {
  const completed = todos.filter((todo) => todo.completed).length;

  return {
    total: todos.length,
    completed,
    remaining: todos.length - completed,
  };
}

export function createTodo(text: string, completed = false): Todo {
  return {
    id: crypto.randomUUID(),
    text: text.trim(),
    completed,
    createdAt: Date.now(),
  };
}

function loadTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter(
        (item): item is Partial<Todo> =>
          !!item && typeof item === 'object' && typeof item.text === 'string',
      )
      .map((item) => ({
        id:
          typeof item.id === 'string' && item.id
            ? item.id
            : crypto.randomUUID(),
        text: item.text!.trim(),
        completed: Boolean(item.completed),
        createdAt: Number.isFinite(item.createdAt) ? item.createdAt! : Date.now(),
      }))
      .filter((item) => item.text.length > 0);
  } catch {
    return [];
  }
}

function saveTodos(todos: Todo[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch {
    // localStorage may be unavailable in private mode or when the quota is full.
  }
}

@Injectable({
  providedIn: 'root',
})
export class TodoService {
  private readonly todosState = signal<Todo[]>(loadTodos());
  private readonly filterState = signal<FilterId>('all');
  private readonly sortState = signal<SortId>('date-desc');

  readonly todos = this.todosState.asReadonly();
  readonly filter = this.filterState.asReadonly();
  readonly sort = this.sortState.asReadonly();

  readonly visibleTodos = computed(() =>
    sortTodos(filterTodos(this.todosState(), this.filterState()), this.sortState()),
  );

  readonly stats = computed(() => getStats(this.todosState()));

  add(text: string, completed = false): boolean {
    const trimmed = text.trim();
    if (!trimmed) {
      return false;
    }

    this.commit([createTodo(trimmed, completed), ...this.todosState()]);
    return true;
  }

  toggle(id: string): void {
    this.commit(
      this.todosState().map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  }

  remove(id: string): void {
    this.commit(this.todosState().filter((todo) => todo.id !== id));
  }

  edit(id: string, text: string): boolean {
    const trimmed = text.trim();
    if (!trimmed) {
      return false;
    }

    this.commit(
      this.todosState().map((todo) =>
        todo.id === id ? { ...todo, text: trimmed } : todo,
      ),
    );
    return true;
  }

  clearCompleted(): void {
    this.commit(this.todosState().filter((todo) => !todo.completed));
  }

  setFilter(filter: FilterId): void {
    this.filterState.set(filter);
  }

  setSort(sort: SortId): void {
    this.sortState.set(sort);
  }

  private commit(todos: Todo[]): void {
    this.todosState.set(todos);
    saveTodos(todos);
  }
}
