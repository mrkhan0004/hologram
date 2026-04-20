// frontend/src/types/metrics.ts
// ============================================================================
// ELSA Performance Metrics Interfaces
// ============================================================================

export interface MetricsData {
  timestamp: number;
  vram_used_gb: number;
  vram_total_gb: number;
  gpu_util_percent: number;
  latency_ms?: number;
}
