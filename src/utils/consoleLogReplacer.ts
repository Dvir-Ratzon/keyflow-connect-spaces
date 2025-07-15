// Utility to help replace console.log statements with proper logging
// This script can be used to find and replace console.log statements

import { logger, authLogger, apiLogger, dbLogger, uiLogger, contractorLogger, tenantLogger } from './logger';

// Mapping console.log contexts to appropriate loggers
export const getLoggerForContext = (context: string) => {
  if (context.includes('auth') || context.includes('login') || context.includes('signup')) {
    return authLogger;
  }
  if (context.includes('api') || context.includes('fetch') || context.includes('request')) {
    return apiLogger;
  }
  if (context.includes('database') || context.includes('supabase') || context.includes('query')) {
    return dbLogger;
  }
  if (context.includes('ui') || context.includes('render') || context.includes('component')) {
    return uiLogger;
  }
  if (context.includes('contractor')) {
    return contractorLogger;
  }
  if (context.includes('tenant')) {
    return tenantLogger;
  }
  return logger;
};

// Helper functions for common log replacements
export const logInfo = (message: string, data?: any) => logger.info(message, data);
export const logError = (message: string, error?: any, data?: any) => logger.error(message, error, data);
export const logDebug = (message: string, data?: any) => logger.debug(message, data);
export const logWarn = (message: string, data?: any) => logger.warn(message, data);