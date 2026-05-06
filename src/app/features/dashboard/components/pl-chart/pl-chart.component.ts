import { Component, input } from '@angular/core';
import { MonthlyPL } from '../../models/dashboard.models';

// import { Chart, registerables } from 'chart.js';
// Chart.register(...registerables);

@Component({
  selector: 'app-pl-chart',
  templateUrl: './pl-chart.component.html',
  styleUrls: ['./pl-chart.component.scss'],
  imports: [],
})
export class PlChartComponent {
  data = input.required<MonthlyPL[]>();

  // @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  // private chart?: Chart;

  // constructor() {
  //   effect(() => {
  //     const d = this.data();
  //     if (this.chart) {
  //       this.chart.data.labels = d.map(m => m.month);
  //       (this.chart.data.datasets[0] as any).data = d.map(m => m.revenue);
  //       (this.chart.data.datasets[1] as any).data = d.map(m => m.expenses);
  //       (this.chart.data.datasets[2] as any).data = d.map(m => m.profit);
  //       this.chart.update();
  //     }
  //   });
  // }

  // ngAfterViewInit() {
  //   const ctx = this.chartCanvas.nativeElement.getContext('2d')!;
  //   const d = this.data();
  //   this.chart = new Chart(ctx, {
  //     type: 'bar',
  //     data: {
  //       labels: d.map(m => m.month),
  //       datasets: [
  //         {
  //           label: 'Revenue',
  //           data: d.map(m => m.revenue),
  //           backgroundColor: 'rgba(56, 128, 255, 0.7)',
  //           borderColor: '#3880ff',
  //           borderWidth: 1,
  //           borderRadius: 4,
  //           order: 2,
  //         },
  //         {
  //           label: 'Expenses',
  //           data: d.map(m => m.expenses),
  //           backgroundColor: 'rgba(255, 196, 9, 0.7)',
  //           borderColor: '#ffc409',
  //           borderWidth: 1,
  //           borderRadius: 4,
  //           order: 2,
  //         },
  //         {
  //           label: 'Net Profit',
  //           data: d.map(m => m.profit),
  //           type: 'line',
  //           borderColor: '#2dd36f',
  //           backgroundColor: 'rgba(45, 211, 111, 0.1)',
  //           borderWidth: 2,
  //           pointBackgroundColor: '#2dd36f',
  //           pointRadius: 3,
  //           fill: true,
  //           tension: 0.4,
  //           order: 1,
  //         } as any,
  //       ],
  //     },
  //     options: {
  //       responsive: true,
  //       maintainAspectRatio: false,
  //       interaction: { mode: 'index', intersect: false },
  //       plugins: {
  //         legend: {
  //           position: 'top',
  //           labels: { usePointStyle: true, padding: 16, font: { size: 12 } },
  //         },
  //         tooltip: {
  //           callbacks: {
  //             label: (ctx) => ` ${ctx.dataset.label}: $${Number(ctx.raw).toLocaleString('en-US')}`,
  //           },
  //         },
  //       },
  //       scales: {
  //         x: { grid: { display: false }, ticks: { font: { size: 11 } } },
  //         y: {
  //           grid: { color: 'rgba(0,0,0,0.05)' },
  //           ticks: {
  //             font: { size: 11 },
  //             callback: (v) => '$' + Number(v).toLocaleString('en-US'),
  //           },
  //         },
  //       },
  //     },
  //   });
  // }

  // ngOnDestroy() {
  //   this.chart?.destroy();
  // }
}
