// Logger utility for structured logging
type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  [key: string]: any;
}

class Logger {
  private isDevelopment = import.meta.env.DEV;
  private isProduction = import.meta.env.PROD;

  private formatMessage(level: LogLevel, message: string, context?: LogContext): string {
    const timestamp = new Date().toISOString();
    const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
    
    if (context && Object.keys(context).length > 0) {
      return `${prefix} ${message} | Context: ${JSON.stringify(context)}`;
    }
    
    return `${prefix} ${message}`;
  }

  private shouldLog(level: LogLevel): boolean {
    // In production, only log warnings and errors
    if (this.isProduction) {
      return level === 'warn' || level === 'error';
    }
    
    // In development, log everything
    return this.isDevelopment;
  }

  debug(message: string, context?: LogContext): void {
    if (this.shouldLog('debug')) {
      console.debug(this.formatMessage('debug', message, context));
    }
  }

  info(message: string, context?: LogContext): void {
    if (this.shouldLog('info')) {
      console.info(this.formatMessage('info', message, context));
    }
  }

  warn(message: string, context?: LogContext): void {
    if (this.shouldLog('warn')) {
      console.warn(this.formatMessage('warn', message, context));
    }
  }

  error(message: string, error?: Error | any, context?: LogContext): void {
    if (this.shouldLog('error')) {
      const errorContext = {
        ...context,
        ...(error && {
          errorMessage: error.message || error,
          errorStack: error.stack,
        })
      };
      console.error(this.formatMessage('error', message, errorContext));
    }
  }

  // Method to create scoped loggers for specific modules
  scope(scopeName: string) {
    return {
      debug: (message: string, context?: LogContext) => 
        this.debug(`[${scopeName}] ${message}`, context),
      info: (message: string, context?: LogContext) => 
        this.info(`[${scopeName}] ${message}`, context),
      warn: (message: string, context?: LogContext) => 
        this.warn(`[${scopeName}] ${message}`, context),
      error: (message: string, error?: Error | any, context?: LogContext) => 
        this.error(`[${scopeName}] ${message}`, error, context),
    };
  }
}

// Export singleton instance
export const logger = new Logger();

// Export scoped loggers for common modules
export const authLogger = logger.scope('AUTH');
export const apiLogger = logger.scope('API');
export const dbLogger = logger.scope('DATABASE');
export const uiLogger = logger.scope('UI');
export const contractorLogger = logger.scope('CONTRACTOR');
export const tenantLogger = logger.scope('TENANT');