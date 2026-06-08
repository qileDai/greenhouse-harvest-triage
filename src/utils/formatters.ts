export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatDateShort(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
}

export function formatNumber(num: number, decimals: number = 1): string {
  return num.toFixed(decimals);
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function formatTemperature(temp: number): string {
  return `${temp}°C`;
}

export function formatHumidity(humidity: number): string {
  return `${humidity}%`;
}

export function formatSubstrateMoisture(moisture: number): string {
  return `${moisture}%`;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    active: '#22c55e',
    inactive: '#94a3b8',
    maintenance: '#f59e0b',
    growing: '#22c55e',
    ready: '#3b82f6',
    harvested: '#8b5cf6',
    cancelled: '#ef4444',
    normal: '#22c55e',
    warning: '#f59e0b',
    critical: '#ef4444',
    resolved: '#22c55e',
    pending: '#f59e0b',
    in_progress: '#3b82f6',
    completed: '#22c55e',
    delayed: '#ef4444',
    graded: '#8b5cf6',
    shipped: '#22c55e',
    open: '#ef4444',
    investigating: '#f59e0b',
    closed: '#94a3b8',
    handed_over: '#3b82f6',
    received: '#22c55e',
    created: '#94a3b8',
    processing: '#f59e0b',
    triggered: '#ef4444',
    acknowledged: '#f59e0b'
  };
  return colors[status] || '#94a3b8';
}

export function getSeverityColor(severity: string): string {
  const colors: Record<string, string> = {
    low: '#22c55e',
    medium: '#f59e0b',
    high: '#ef4444',
    critical: '#dc2626'
  };
  return colors[severity] || '#94a3b8';
}

export function getGradeColor(grade: string): string {
  const colors: Record<string, string> = {
    A: '#22c55e',
    B: '#3b82f6',
    C: '#f59e0b',
    reject: '#ef4444'
  };
  return colors[grade] || '#94a3b8';
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

export function generateId(prefix: string): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `${prefix}-${timestamp}-${random}`;
}
