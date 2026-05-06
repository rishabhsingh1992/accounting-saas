import { Component, input } from '@angular/core';
import { ExpenseCategory } from '../../models/dashboard.models';

// import { Chart, registerables } from 'chart.js';
// Chart.register(...registerables);

@Component({
  selector: 'app-expense-donut',
  templateUrl: './expense-donut.component.html',
  styleUrls: ['./expense-donut.component.scss'],
  imports: [],
})
export class ExpenseDonutComponent {
  categories = input.required<ExpenseCategory[]>();

  // @ViewChild('donutCanvas') donutCanvas!: ElementRef<HTMLCanvasElement>;
  // private chart?: Chart;

  total = () => this.categories().reduce((sum, c) => sum + c.amount, 0);
  pct = (amount: number) => ((amount / this.total()) * 100).toFixed(1);

  // constructor() {
  //   effect(() => {
  //     const cats = this.categories();
  //     if (this.chart) {
  //       this.chart.data.labels = cats.map(c => c.category);
  //       (this.chart.data.datasets[0] as any).data = cats.map(c => c.amount);
  //       (this.chart.data.datasets[0] as any).backgroundColor = cats.map(c => c.color);
  //       this.chart.update();
  //     }
  //   });
  // }

  // ngAfterViewInit() {
  //   const ctx = this.donutCanvas.nativeElement.getContext('2d')!;
  //   const cats = this.categories();
  //   this.chart = new Chart(ctx, {
  //     type: 'doughnut',
  //     data: {
  //       labels: cats.map(c => c.category),
  //       datasets: [{
  //         data: cats.map(c => c.amount),
  //         backgroundColor: cats.map(c => c.color),
  //         borderWidth: 2,
  //         borderColor: 'var(--ion-background-color, #fff)',
  //         hoverOffset: 8,
  //       }],
  //     },
  //     options: {
  //       responsive: true,
  //       maintainAspectRatio: false,
  //       cutout: '65%',
  //       plugins: {
  //         legend: { display: false },
  //         tooltip: {
  //           callbacks: {
  //             label: (ctx) => ` ${ctx.label}: $${Number(ctx.raw).toLocaleString('en-US')} (${this.pct(Number(ctx.raw))}%)`,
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
