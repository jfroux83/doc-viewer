/**
 * Join conditional class names. A tiny, dependency-free helper — falsy values
 * are dropped so `cn('a', cond && 'b', undefined)` works as expected.
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
    return classes.filter(Boolean).join(' ');
}
