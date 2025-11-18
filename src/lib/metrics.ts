/**
 * Metrics collection abstraction
 * Provides a consistent interface for tracking application metrics
 */

export interface MetricLabels {
  [key: string]: string | number
}

export interface MetricValue {
  value: number
  labels?: MetricLabels
  timestamp?: Date
}

class MetricsCollector {
  private metrics: Map<string, MetricValue[]> = new Map()

  /**
   * Record a counter increment
   */
  incrementCounter(name: string, labels?: MetricLabels, value: number = 1) {
    this.recordMetric(name, value, labels)
  }

  /**
   * Record a gauge value
   */
  recordGauge(name: string, value: number, labels?: MetricLabels) {
    this.recordMetric(name, value, labels)
  }

  /**
   * Record a histogram/timing value (in milliseconds)
   */
  recordTiming(name: string, durationMs: number, labels?: MetricLabels) {
    this.recordMetric(name, durationMs, labels)
  }

  /**
   * Record a generic metric
   */
  private recordMetric(name: string, value: number, labels?: MetricLabels) {
    const metric: MetricValue = {
      value,
      labels,
      timestamp: new Date(),
    }

    if (!this.metrics.has(name)) {
      this.metrics.set(name, [])
    }

    this.metrics.get(name)!.push(metric)

    // In production, send to metrics service (Prometheus, DataDog, etc.)
    if (process.env.NODE_ENV === 'development') {
      console.log('[METRIC]', name, metric)
    }

    // Keep only last 1000 metrics in memory
    const values = this.metrics.get(name)!
    if (values.length > 1000) {
      values.shift()
    }
  }

  /**
   * Get all recorded metrics (useful for debugging/testing)
   */
  getMetrics(name?: string): Map<string, MetricValue[]> {
    if (name) {
      const values = this.metrics.get(name)
      return new Map(values ? [[name, values]] : [])
    }
    return new Map(this.metrics)
  }

  /**
   * Clear all metrics
   */
  clear() {
    this.metrics.clear()
  }

  /**
   * Measure execution time of a function
   */
  async measure<T>(
    name: string,
    fn: () => Promise<T> | T,
    labels?: MetricLabels
  ): Promise<T> {
    const start = Date.now()
    try {
      const result = await fn()
      const duration = Date.now() - start
      this.recordTiming(name, duration, labels)
      return result
    } catch (error) {
      const duration = Date.now() - start
      this.recordTiming(name, duration, { ...labels, error: 'true' })
      throw error
    }
  }
}

// Export singleton instance
export const metrics = new MetricsCollector()

// Common metric names
export const MetricNames = {
  API_REQUEST: 'api.request',
  API_ERROR: 'api.error',
  STYLE_CHECK: 'style.check',
  STYLE_CHECK_DURATION: 'style.check.duration',
  RULE_VIOLATION: 'rule.violation',
  GUIDE_CREATED: 'guide.created',
  GUIDE_UPDATED: 'guide.updated',
  COMMUNITY_CREATED: 'community.created',
  USER_CREATED: 'user.created',
  DB_QUERY: 'db.query.duration',
} as const
