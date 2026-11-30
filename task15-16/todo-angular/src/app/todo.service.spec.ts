import { TestBed } from '@angular/core/testing';
import { TodoService } from './todo.service';

describe('TodoService', () => {
  let service: TodoService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(TodoService);
  });

  it('should add a trimmed todo and ignore empty text', () => {
    expect(service.add('  Купить хлеб  ')).toBe(true);
    expect(service.todos().length).toBe(1);
    expect(service.todos()[0].text).toBe('Купить хлеб');

    expect(service.add('   ')).toBe(false);
    expect(service.todos().length).toBe(1);
  });

  it('should toggle, edit and remove a todo', () => {
    service.add('Задача');
    const id = service.todos()[0].id;

    service.toggle(id);
    expect(service.todos()[0].completed).toBe(true);

    expect(service.edit(id, ' Обновлённая задача ')).toBe(true);
    expect(service.todos()[0].text).toBe('Обновлённая задача');

    service.remove(id);
    expect(service.todos()).toEqual([]);
  });

  it('should filter and sort visible todos', () => {
    service.add('Б');
    service.add('А');
    service.add('В', true);

    service.setFilter('active');
    service.setSort('alpha-asc');

    expect(service.visibleTodos().map((todo) => todo.text)).toEqual(['А', 'Б']);
    expect(service.stats()).toEqual({
      total: 3,
      completed: 1,
      remaining: 2,
    });
  });
});
