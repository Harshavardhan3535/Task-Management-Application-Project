import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { NgChartsModule } from 'ng2-charts'; 
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { AuthService } from '../../core/services/auth.service';
import { TaskService, Task } from '../../services/task.service';
import { WeatherService } from '../../core/services/weather.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, NgChartsModule], 
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {

  stats = { total: 0, completed: 0, inProgress: 0, todo: 0, overdue: 0 };
  upcomingTasks: Task[] = [];
  weatherData: any = null;
  currentTime: Date = new Date(); 
  private observer: MutationObserver | null = null;

  // Weather properties
  forecastData: any[] = [];
  humidity: number = 0;
  windSpeed: number = 0;

  // Chart Data
  public barChartType: ChartType = 'bar';
  public barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [{ data: [], backgroundColor: '#1E3A8A', borderRadius: 6 }]
  };
  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    scales: { 
      x: { ticks: { color: '#94A3B8' }, grid: { display: false } }, 
      y: { ticks: { color: '#94A3B8' }, grid: { color: '#334155' } } 
    },
    plugins: { legend: { display: false } }
  };

  public doughnutChartType: ChartType = 'doughnut';
  public doughnutChartData: ChartData<'doughnut'> = {
    labels: ['Completed', 'In Progress', 'To Do'],
    datasets: [{ 
      data: [0, 0, 0], 
      backgroundColor: ['#1E3A8A', '#FACC15', '#94A3B8'] 
    }]
  };

  // 👇 HOURLY CHART (UPDATED)
  public hourlyChartType: ChartType = 'line';
  public hourlyChartData: ChartData<'line'> = {
    labels: [],
    datasets: [{
      data: [],
      label: 'Temperature (°C)',
      borderColor: '#A3E635',
      backgroundColor: 'rgba(163, 230, 53, 0.1)',
      borderWidth: 2,
      pointBackgroundColor: '#A3E635',
      pointRadius: 3,
      fill: true,
      tension: 0.4
    }]
  };

  public hourlyChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        ticks: { color: '#94A3B8', font: { size: 12 } },
        grid: { display: false }
      },
      y: {
        ticks: { color: '#94A3B8', font: { size: 12 }, stepSize: 2 },
        grid: { color: 'rgba(255, 255, 255, 0.1)' }
      }
    },
    plugins: { legend: { display: false } }
  };

  constructor(
    private router: Router,
    public authService: AuthService,
    private taskService: TaskService,
    private weatherService: WeatherService
  ) {}

  ngOnInit(): void {
    this.updateChartColors();

    this.observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          this.updateChartColors();
        }
      });
    });
    this.observer.observe(document.body, { attributes: true });

    setInterval(() => {
      this.currentTime = new Date();
    }, 1000);

    this.getUserLocation();

    this.taskService.loadTasks().subscribe();
    this.taskService.tasks$.subscribe((tasks: Task[]) => {
      this.calculateStats(tasks);
    });
  }

  ngOnDestroy(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  private getUserLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          
          this.weatherService.getWeatherByCoords(lat, lon).subscribe({
            next: (data) => {
              this.weatherData = data;
              this.humidity = data.main.humidity;
              this.windSpeed = data.wind.speed;
              this.fetchForecast(data.name); // 👈 Fetch forecast by city name
            },
            error: (err) => {
              console.error('Weather by coords failed', err);
              this.fallbackToDefaultCity();
            }
          });
        },
        (error) => {
          console.warn('Geolocation failed, using default city');
          this.fallbackToDefaultCity();
        }
      );
    } else {
      this.fallbackToDefaultCity();
    }
  }

  private fallbackToDefaultCity() {
    this.weatherService.getWeather('Hyderabad').subscribe({
      next: (data) => {
        this.weatherData = data;
        this.humidity = data.main.humidity;
        this.windSpeed = data.wind.speed;
        this.fetchForecast(data.name); // 👈 Fetch forecast by city name
      }
    });
  }

  private fetchForecast(city: string) {
    this.weatherService.getForecast(city).subscribe({
      next: (forecast) => {
        this.forecastData = forecast.list.filter((_: any, index: number) => index % 8 === 0).slice(1, 5);

        // Hourly trend (next 8 data points = 24 hours)
        const hourlyList = forecast.list.slice(0, 8);
        const hourlyLabels = hourlyList.map((item: any) => {
          const date = new Date(item.dt * 1000);
          return date.toLocaleTimeString([], { hour: '2-digit' }); // e.g., "10 AM"
        });
        const hourlyTemps = hourlyList.map((item: any) => item.main.temp);

        this.hourlyChartData = {
          labels: hourlyLabels,
          datasets: [{
            data: hourlyTemps,
            label: 'Temperature (°C)',
            borderColor: '#A3E635',
            backgroundColor: 'rgba(163, 230, 53, 0.1)',
            borderWidth: 2,
            pointBackgroundColor: '#A3E635',
            pointRadius: 3,
            fill: true,
            tension: 0.4
          }]
        };
      }
    });
  }

  private updateChartColors() {
    const isDarkMode = document.body.classList.contains('dark-mode');
    
    const barColor = isDarkMode ? '#A3E635' : '#1E3A8A';
    if (this.barChartData.datasets[0]) {
      this.barChartData.datasets[0].backgroundColor = barColor;
    }

    const doughnutColors = isDarkMode 
      ? ['#A3E635', '#3B82F6', '#64748B'] 
      : ['#1E3A8A', '#FACC15', '#94A3B8'];
    if (this.doughnutChartData.datasets[0]) {
      this.doughnutChartData.datasets[0].backgroundColor = doughnutColors;
    }

    this.barChartData = { ...this.barChartData };
    this.doughnutChartData = { ...this.doughnutChartData };
  }

  private calculateStats(tasks: Task[]): void {
    this.stats.total = tasks.length;
    this.stats.completed = tasks.filter(t => t.status === 'completed').length;
    this.stats.inProgress = tasks.filter(t => t.status === 'in-progress').length;
    this.stats.todo = tasks.filter(t => t.status === 'todo').length;
    this.stats.overdue = tasks.filter(t => this.taskService.isOverdue(t)).length;
    
    this.doughnutChartData.datasets[0].data = [this.stats.completed, this.stats.inProgress, this.stats.todo];

    if (this.authService.isAdmin()) {
      const userTaskCounts: { [key: string]: number } = {};
      tasks.forEach(t => {
        const userName = t.user?.name || 'Unknown';
        userTaskCounts[userName] = (userTaskCounts[userName] || 0) + 1;
      });
      
      const isDarkMode = document.body.classList.contains('dark-mode');
      this.barChartData = {
        labels: Object.keys(userTaskCounts),
        datasets: [{
          data: Object.values(userTaskCounts),
          backgroundColor: isDarkMode ? '#A3E635' : '#1E3A8A',
          borderRadius: 6
        }]
      };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    this.upcomingTasks = tasks
      .filter(t => t.dueDate && new Date(t.dueDate) >= today && t.status !== 'completed')
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
      .slice(0, 5);
  }

  goToTasks(): void {
    this.router.navigate(['/tasks']);
  }
}