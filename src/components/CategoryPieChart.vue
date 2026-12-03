<template>
  <div class="chart-container">
    <template v-if="isEmpty">
      <EmptyState
        :icon="pieChartOutline"
        title="No spending yet"
        body="Expenses for this month will appear here, broken down by category."
      />
    </template>

    <template v-else>
      <div class="chart-visual">
        <canvas ref="canvasEl" aria-hidden="true"></canvas>
        <div class="chart-center" aria-hidden="true">
          <span class="chart-center__label">Total spent</span>
          <strong class="chart-center__value money">{{ formatCurrency(total, currency) }}</strong>
        </div>
      </div>

      <ul class="chart-summary" aria-label="Spending by category">
        <li v-for="(label, index) in labels" :key="label">
          <span class="chart-summary__dot" :style="{ backgroundColor: colors[index] }"></span>
          <span class="chart-summary__name">{{ label }}</span>
          <span class="chart-summary__value money">
            {{ formatCurrency(values[index] ?? 0, currency) }}
          </span>
          <span class="chart-summary__share money">{{ share(values[index] ?? 0) }}%</span>
        </li>
      </ul>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from "vue";
import { Chart, DoughnutController, ArcElement, Tooltip } from "chart.js";
import { pieChartOutline } from "ionicons/icons";
import EmptyState from "@/components/EmptyState.vue";
import { formatCurrency } from "@/utils/currency";

Chart.register(DoughnutController, ArcElement, Tooltip);

const props = defineProps<{
  labels: string[];
  values: number[];
  colors: string[];
  currency: string;
}>();

const canvasEl = ref<HTMLCanvasElement | null>(null);
let chart: Chart | null = null;

const total = computed(() => props.values.reduce((sum, value) => sum + value, 0));
const isEmpty = computed(() => props.values.length === 0 || props.values.every((v) => v === 0));

function share(value: number): string {
  if (total.value <= 0 || value <= 0) return "0";
  const percent = (value / total.value) * 100;
  return percent < 1 ? "<1" : String(Math.round(percent));
}

function renderChart() {
  if (!canvasEl.value || isEmpty.value) return;
  chart?.destroy();

  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  chart = new Chart(canvasEl.value, {
    type: "doughnut",
    data: {
      labels: props.labels,
      datasets: [
        {
          data: props.values,
          backgroundColor: props.colors,
          borderWidth: 0,
          spacing: 2,
          hoverOffset: 5,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "72%",
      animation: reducedMotion ? false : { duration: 600 },
      plugins: {
        legend: { display: false },
        tooltip: {
          displayColors: false,
          callbacks: {
            label: (context) => `${formatCurrency(context.parsed, props.currency)}`,
          },
        },
      },
    },
  });
}

onMounted(renderChart);
onBeforeUnmount(() => chart?.destroy());

watch(
  () => [props.labels, props.values, props.colors],
  () => {
    if (isEmpty.value) {
      chart?.destroy();
      chart = null;
      return;
    }
    renderChart();
  },
  { deep: true },
);
</script>

<style scoped>
.chart-container {
  display: grid;
  gap: var(--s-5);
}

.chart-visual {
  position: relative;
  width: 100%;
  height: 230px;
}

.chart-center {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 2px;
  pointer-events: none;
  text-align: center;
}

.chart-center__label {
  color: var(--text-3);
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.chart-center__value {
  color: var(--text);
  font-size: 1.2rem;
  font-weight: 800;
}

.chart-summary {
  display: grid;
  gap: var(--s-1);
  margin: 0;
  padding: 0;
  list-style: none;
}

.chart-summary li {
  display: grid;
  grid-template-columns: 10px minmax(0, 1fr) auto auto;
  gap: var(--s-3);
  align-items: center;
  min-height: 40px;
  padding: var(--s-1) 0;
  border-bottom: 1px solid var(--border);
}

.chart-summary li:last-child {
  border-bottom: 0;
}

.chart-summary__dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.chart-summary__name {
  overflow: hidden;
  font-size: 0.82rem;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chart-summary__value {
  color: var(--text-2);
  font-size: 0.8rem;
  font-weight: 700;
}

.chart-summary__share {
  min-width: 40px;
  color: var(--text-3);
  font-size: 0.74rem;
  font-weight: 700;
  text-align: right;
}

@media (min-width: 640px) {
  .chart-container {
    grid-template-columns: minmax(220px, 280px) minmax(0, 1fr);
    align-items: center;
    gap: var(--s-6);
  }

  .chart-visual {
    height: 250px;
  }
}
</style>
