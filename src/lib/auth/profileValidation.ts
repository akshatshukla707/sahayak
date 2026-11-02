export function validFact(key: unknown, value: unknown): boolean {
  if (typeof key !== 'string' || !/^[a-z][a-z0-9_]{0,63}$/.test(key) || ['__proto__','constructor','prototype'].includes(key)) return false;
  if (typeof value === 'string') return value.length <= 500;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'boolean' || value === null) return true;
  if (Array.isArray(value)) return value.length <= 30 && value.every(v => typeof v==='string' && v.length<=100);
  if (typeof value==='object' && value) {
    const r=value as Record<string,unknown>;
    return Object.keys(r).every(k=>['min','max'].includes(k)) && typeof r.min==='number' && typeof r.max==='number' && Number.isFinite(r.min) && Number.isFinite(r.max) && r.min<=r.max;
  }
  return false;
}
export function validFacts(facts: unknown): facts is Record<string, unknown> {
  return typeof facts==='object' && facts!==null && !Array.isArray(facts) && Object.keys(facts).length<=80 && Object.entries(facts).every(([k,v])=>validFact(k,v));
}
