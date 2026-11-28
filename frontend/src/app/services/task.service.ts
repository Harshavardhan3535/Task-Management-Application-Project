import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export interface Task {
  _id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  user?: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export type TaskStatus = Task['status'];

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private apiUrl = 'http://localhost:5000/api/tasks';

  private tasksSubject = new BehaviorSubject<Task[]>([]);
  tasks$ = this.tasksSubject.asObservable();

  private selectedDateSubject = new BehaviorSubject<string | null>(null);
  selectedDate$ = this.selectedDateSubject.asObservable();
  
  filterByDate(date: string | null) {
    this.selectedDateSubject.next(date);
  }

  constructor(private http: HttpClient) {}

  loadTasks(): Observable<{ tasks: Task[] }> {
    return this.http.get<{ tasks: Task[] }>(this.apiUrl).pipe(
      tap(res => {
        const normalized = res.tasks.map(task => ({
          ...task,
          status: task.status.toLowerCase() as TaskStatus,
          priority: task.priority.toLowerCase() as Task['priority']
        }));
        this.tasksSubject.next(normalized);
      })
    );
  }

  addTask(task: Omit<Task, '_id'>): Observable<Task> {
    return this.http.post<Task>(this.apiUrl, task).pipe(
      tap((savedTask) => {
        const current = this.tasksSubject.value;
        this.tasksSubject.next([...current, savedTask]);
      })
    );
  }

  updateTask(id: string, updates: Partial<Task>): Observable<Task> {
    // Optimistic UI update
    const originalTasks = this.tasksSubject.value;
    const updated = originalTasks.map(t =>
      t._id === id ? { ...t, ...updates } : t
    );
    this.tasksSubject.next(updated);

    // Send to backend
    return this.http.put<Task>(`${this.apiUrl}/${id}`, updates).pipe(
      catchError(error => {
        // If backend fails, revert the UI
        this.tasksSubject.next(originalTasks);
        return throwError(() => error);
      })
    );
  }

  updateTaskStatus(id: string, status: TaskStatus): Observable<Task> {
    // 1. Optimistic UI update (instant visual feedback)
    const originalTasks = this.tasksSubject.value;
    const updated = originalTasks.map(t =>
      t._id === id ? { ...t, status } : t
    );
    this.tasksSubject.next(updated);

    // 2. Send PATCH request to backend
    return this.http.patch<Task>(`${this.apiUrl}/${id}/status`, { status }).pipe(
      catchError(error => {
        // 3. If backend fails, revert UI
        this.tasksSubject.next(originalTasks);
        return throwError(() => error);
      })
    );
  }

  deleteTask(id: string): Observable<void> {
    // Optimistic UI update
    const originalTasks = this.tasksSubject.value;
    this.tasksSubject.next(originalTasks.filter(t => t._id !== id));

    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        this.tasksSubject.next(originalTasks);
        return throwError(() => error);
      })
    );
  }

  isOverdue(task: Task): boolean {
    if (!task.dueDate) return false;
    
    const today = new Date();
    const due = new Date(task.dueDate);
    
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);
    
    return due < today && task.status !== 'completed';
  }
}