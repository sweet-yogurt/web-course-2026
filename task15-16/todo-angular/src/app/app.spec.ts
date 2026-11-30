import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { TodoService } from './todo.service';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the todo form and the empty state', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Todo-лист');
    expect(compiled.querySelector('input[name="newTodoText"]')).toBeTruthy();
    expect(compiled.querySelector('select[name="newTodoCompleted"]')).toBeTruthy();
    expect(compiled.querySelector('.empty-state')?.textContent).toContain(
      'Список пуст',
    );
  });

  it('should render todos from the injected service with *ngFor', () => {
    const fixture = TestBed.createComponent(App);
    const service = TestBed.inject(TodoService);

    service.add('Купить молоко');
    service.add('Полить цветы');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelectorAll('.todo-item').length).toBe(2);
    expect(compiled.textContent).toContain('Купить молоко');
    expect(compiled.textContent).toContain('Полить цветы');
  });
});
