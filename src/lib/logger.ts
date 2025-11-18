/**
 * Centralized logging utility with structured context
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface LogContext {
  userId?: string
  communityId?: string
  guideId?: string
  requestId?: string
  [key: string]: any
}

class Logger {
  private context: LogContext = {}

  setContext(context: LogContext) {
    this.context = { ...this.context, ...context }
  }

  clearContext() {
    this.context = {}
  }

  private log(level: LogLevel, message: string, meta?: any) {
    const timestamp = new Date().toISOString()
    const logEntry = {
      timestamp,
      level,
      message,
      ...this.context,
      ...meta,
    }

    // In production, this would integrate with a proper logging service
    // (e.g., Winston, Pino, DataDog, etc.)
    const output = JSON.stringify(logEntry)

    switch (level) {
      case 'error':
        console.error(output)
        break
      case 'warn':
        console.warn(output)
        break
      case 'debug':
        if (process.env.NODE_ENV === 'development') {
          console.debug(output)
        }
        break
      default:
        console.log(output)
    }
  }

  debug(message: string, meta?: any) {
    this.log('debug', message, meta)
  }

  info(message: string, meta?: any) {
    this.log('info', message, meta)
  }

  warn(message: string, meta?: any) {
    this.log('warn', message, meta)
  }

  error(message: string, error?: Error | any, meta?: any) {
    this.log('error', message, {
      error: error instanceof Error ? {
        name: error.name,
        message: error.message,
        stack: error.stack,
      } : error,
      ...meta,
    })
  }
}

// Export singleton instance
export const logger = new Logger()

// Export function to create contextual logger
export function createLogger(context: LogContext): Logger {
  const contextLogger = new Logger()
  contextLogger.setContext(context)
  return contextLogger
}
