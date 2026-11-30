import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  FILTERS,
  FilterId,
  SORT_OPTIONS,
  SortId,
  Todo,
  TodoService,
} from './todo.service';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
})
export class App {
  protected readonly filters = FILTERS;
  protected readonly sortOptions = SORT_OPTIONS;

  protected newTodoText = '';
  protected newTodoCompleted = false;
  protected warningMessage = '';

  protected editingId: string | null = null;
  protected editingText = '';
  protected editWarning = '';

  constructor(protected readonly todoService: TodoService) {}

  protected addTodo(): void {
    if (!this.todoService.add(this.newTodoText, this.newTodoCompleted)) {
      this.warningMessage = 'Введите текст задачи';
      return;
    }

    this.newTodoText = '';
    this.newTodoCompleted = false;
    this.warningMessage = '';
  }

  protected onNewTodoInput(): void {
    if (this.newTodoText.trim()) {
      this.warningMessage = '';
    }
  }

  protected toggleTodo(id: string): void {
    this.todoService.toggle(id);
  }

  protected deleteTodo(id: string): void {
    this.todoService.remove(id);
  }

  protected startEdit(todo: Todo): void {
    this.editingId = todo.id;
    this.editingText = todo.text;
    this.editWarning = '';
  }

  protected saveEdit(): void {
    if (this.editingId === null) {
      return;
    }

    if (!this.todoService.edit(this.editingId, this.editingText)) {
      this.editWarning = 'Текст не может быть пустым';
      return;
    }

    this.cancelEdit();
  }

  protected cancelEdit(): void {
    this.editingId = null;
    this.editingText = '';
    this.editWarning = '';
  }

  protected setFilter(filter: FilterId): void {
    this.todoService.setFilter(filter);
  }

  protected setSort(sort: SortId): void {
    this.todoService.setSort(sort);
  }

  protected clearCompleted(): void {
    this.todoService.clearCompleted();
  }

  protected trackByTodoId(_index: number, todo: Todo): string {
    return todo.id;
  }
}
