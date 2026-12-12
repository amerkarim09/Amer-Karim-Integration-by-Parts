/*
 * Integration by parts: the working for four standard products, checked against a numerical integral.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ByParts = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Each pair carries what the formula needs and the exact answer for a definite integral.
  var PAIRS = [
    {
      key: 'xexp', label: 'x · eˣ', integrand: function (x) { return x * Math.exp(x); },
      u: 'x', dv: 'eˣ dx', du: 'dx', v: 'eˣ',
      anti: function (x) { return (x - 1) * Math.exp(x); },
      antiText: 'x eˣ − eˣ', min: null
    },
    {
      key: 'xcos', label: 'x · cos x', integrand: function (x) { return x * Math.cos(x); },
      u: 'x', dv: 'cos x dx', du: 'dx', v: 'sin x',
      anti: function (x) { return x * Math.sin(x) + Math.cos(x); },
      antiText: 'x sin x + cos x', min: null
    },
    {
      key: 'xsin', label: 'x · sin x', integrand: function (x) { return x * Math.sin(x); },
      u: 'x', dv: 'sin x dx', du: 'dx', v: '−cos x',
      anti: function (x) { return -x * Math.cos(x) + Math.sin(x); },
      antiText: '−x cos x + sin x', min: null
    },
    {
      key: 'xlnx', label: 'x · ln x', integrand: function (x) { return x * Math.log(x); },
      u: 'ln x', dv: 'x dx', du: 'dx / x', v: 'x² / 2',
      anti: function (x) { return (x * x / 2) * Math.log(x) - x * x / 4; },
      antiText: 'x² ln x / 2 − x² / 4', min: 1e-9
    }
  ];

  function fail(message) {
    throw new Error(message);
  }

  function byKey(key) {
    for (var i = 0; i < PAIRS.length; i += 1) {
      if (PAIRS[i].key === key) return PAIRS[i];
    }
    fail('الزوج غير معروف: ' + key);
  }

  // Simpson's rule with an even number of strips.
  function simpson(f, a, b, strips) {
    var n = strips || 2000;
    if (n % 2 !== 0) n += 1;
    var h = (b - a) / n;
    var total = f(a) + f(b);
    for (var i = 1; i < n; i += 1) {
      total += f(a + i * h) * (i % 2 === 0 ? 2 : 4);
    }
    return total * h / 3;
  }

  // The definite integral both ways: the exact antiderivative and the numerical check.
  function definite(key, a, b) {
    var item = byKey(key);
    var lo = Number(a);
    var hi = Number(b);
    if (!isFinite(lo) || !isFinite(hi)) fail('حدود التكامل لازم تكون أرقام');
    if (hi <= lo) fail('الحد الأعلى لازم يكون أكبر من الحد الأدنى');
    if (item.min !== null && lo <= item.min) fail('الدالة ln x مش معرّفة عند الصفر أو الأعداد السالبة');
    var exact = item.anti(hi) - item.anti(lo);
    var numeric = simpson(item.integrand, lo, hi);
    return { exact: exact, numeric: numeric, gap: Math.abs(exact - numeric), u: item.u, dv: item.dv, du: item.du, v: item.v, antiText: item.antiText, label: item.label };
  }

  // The two terms of the formula at the limits: [u v] minus the second integral.
  function terms(key, a, b) {
    var item = byKey(key);
    var d = definite(key, a, b);
    var lo = Number(a);
    var hi = Number(b);
    // v times u at the limits, using the antiderivative's structure is not general, so v is tabulated per pair.
    var vAt = {
      xexp: function (x) { return Math.exp(x); },
      xcos: function (x) { return Math.sin(x); },
      xsin: function (x) { return -Math.cos(x); },
      xlnx: function (x) { return x * x / 2; }
    }[key];
    var uAt = {
      xexp: function (x) { return x; },
      xcos: function (x) { return x; },
      xsin: function (x) { return x; },
      xlnx: function (x) { return Math.log(x); }
    }[key];
    var boundary = uAt(hi) * vAt(hi) - uAt(lo) * vAt(lo);
    var second = boundary - d.exact;
    return { boundary: boundary, second: second, exact: d.exact, gap: d.gap };
  }

  return {
    pairs: PAIRS,
    byKey: byKey,
    simpson: simpson,
    definite: definite,
    terms: terms
  };
});
