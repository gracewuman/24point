/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// 24 Point Solver Logic

export function solve24(numbers: number[]): string | null {
  const ops = ['+', '-', '*', '/'];
  
  function evaluate(a: number, b: number, op: string): number {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return b === 0 ? NaN : a / b;
      default: return NaN;
    }
  }

  function solve(nums: { val: number, expr: string }[]): string | null {
    if (nums.length === 1) {
      if (Math.abs(nums[0].val - 24) < 0.0001) {
        return nums[0].expr;
      }
      return null;
    }

    for (let i = 0; i < nums.length; i++) {
      for (let j = 0; j < nums.length; j++) {
        if (i === j) continue;

        const remaining = nums.filter((_, idx) => idx !== i && idx !== j);
        const a = nums[i];
        const b = nums[j];

        for (const op of ops) {
          // Optimization: skip redundant commutative operations
          if ((op === '+' || op === '*') && i > j) continue;

          const res = evaluate(a.val, b.val, op);
          if (!isNaN(res)) {
            const solution = solve([...remaining, { val: res, expr: `(${a.expr}${op}${b.expr})` }]);
            if (solution) return solution;
          }
        }
      }
    }
    return null;
  }

  return solve(numbers.map(n => ({ val: n, expr: n.toString() })));
}

export function generateSolvableDeck(): number[] {
  while (true) {
    const nums = Array.from({ length: 4 }, () => Math.floor(Math.random() * 13) + 1);
    if (solve24(nums)) return nums;
  }
}

export function validateExpression(expr: string, expectedNumbers: number[]): boolean {
  try {
    // Basic security check: only allow numbers, operators, and parentheses
    if (/[^0-9+\-*/().\s]/.test(expr)) return false;
    
    // Check if all numbers are used exactly once
    const usedNumbers = expr.match(/\d+/g)?.map(Number) || [];
    if (usedNumbers.length !== expectedNumbers.length) return false;
    
    const sortedUsed = [...usedNumbers].sort((a, b) => a - b);
    const sortedExpected = [...expectedNumbers].sort((a, b) => a - b);
    
    for (let i = 0; i < sortedExpected.length; i++) {
      if (sortedUsed[i] !== sortedExpected[i]) return false;
    }

    // Evaluate
    // eslint-disable-next-line no-eval
    const result = eval(expr);
    return Math.abs(result - 24) < 0.0001;
  } catch (e) {
    return false;
  }
}
