const STOPWORDS = new Set([
  'de',
  'del',
  'la',
  'el',
  'los',
  'las',
  'con',
  'en',
  'y',
  'a',
  'para',
  'por',
]);

interface PreparedField {
  normText: string;
  phoneticPhrase: string;
  words: string[];
  phoneticWords: string[];
  compactNorm: string;
  compactPhonetic: string;
}

interface TokenMatch {
  score: number;
  wordIndex: number;
}

const STRONG_TOKEN_THRESHOLD = 0.7;

export function normalizeSearchText(raw: string): string {
  if (!raw) return '';
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[-/·.,+()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function foldSingleToken(normToken: string): string {
  if (!normToken) return '';

  let w = normToken
    .replace(/v/g, 'b')
    .replace(/sh/g, 'ch')
    .replace(/(?<![cs])h/g, '')
    .replace(/z/g, 's')
    .replace(/c([ei])/g, 's$1')
    .replace(/qu/g, 'k')
    .replace(/c(?!h)/g, 'k')
    .replace(/y/g, 'i')
    .replace(/([bcdfgjklmnpqrstwxz])\1+/g, '$1');

  if (/^bals?$/.test(w) || /^bol(es|as|a|s)?$/.test(w)) {
    return 'bol';
  }
  if (/^rol(es|s)?$/.test(w)) {
    return 'rol';
  }
  if (/^maki(s)?$/.test(w)) {
    return 'maki';
  }
  if (/^alita(s)?$/.test(w)) {
    return 'alita';
  }
  if (/^poke(s)?$/.test(w)) {
    return 'poke';
  }

  if (w.length >= 6 && /[dlnrsz]es$/.test(w)) {
    w = w.slice(0, -2);
  } else if (w.length >= 5 && /[aeiou]s$/.test(w)) {
    w = w.slice(0, -1);
  }

  if (w.length >= 5 && (w.endsWith('o') || w.endsWith('a'))) {
    w = w.slice(0, -1);
  }

  return w;
}

export function phoneticFold(token: string): string {
  const normalized = normalizeSearchText(token);
  if (!normalized) return '';
  if (!normalized.includes(' ')) {
    return foldSingleToken(normalized);
  }
  return normalized
    .split(' ')
    .map((part) => foldSingleToken(part))
    .filter(Boolean)
    .join(' ');
}

export function damerauLevenshtein(a: string, b: string, maxDist: number): number {
  if (a === b) return 0;
  if (maxDist <= 0) return maxDist + 1;

  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > maxDist) return maxDist + 1;
  if (la === 0) return lb <= maxDist ? lb : maxDist + 1;
  if (lb === 0) return la <= maxDist ? la : maxDist + 1;

  let prevPrev = new Array<number>(lb + 1).fill(0);
  let prev = new Array<number>(lb + 1);
  let curr = new Array<number>(lb + 1);

  for (let j = 0; j <= lb; j++) {
    prev[j] = j;
  }

  let prevRowMin = 0;

  for (let i = 1; i <= la; i++) {
    curr[0] = i;
    let rowMin = i;
    const chA = a.charCodeAt(i - 1);
    const prevChA = i > 1 ? a.charCodeAt(i - 2) : -1;

    for (let j = 1; j <= lb; j++) {
      const chB = b.charCodeAt(j - 1);
      const cost = chA === chB ? 0 : 1;

      let val = prev[j] + 1;
      const ins = curr[j - 1] + 1;
      if (ins < val) val = ins;
      const sub = prev[j - 1] + cost;
      if (sub < val) val = sub;

      if (i > 1 && j > 1 && chA === b.charCodeAt(j - 2) && prevChA === chB) {
        const trans = prevPrev[j - 2] + 1;
        if (trans < val) val = trans;
      }

      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }

    if (rowMin > maxDist && prevRowMin >= maxDist) {
      return maxDist + 1;
    }

    prevRowMin = rowMin;
    const tmp = prevPrev;
    prevPrev = prev;
    prev = curr;
    curr = tmp;
  }

  return prev[lb] <= maxDist ? prev[lb] : maxDist + 1;
}

function prepareField(raw?: string | null): PreparedField {
  const normText = normalizeSearchText(raw || '');
  if (!normText) {
    return {
      normText: '',
      phoneticPhrase: '',
      words: [],
      phoneticWords: [],
      compactNorm: '',
      compactPhonetic: '',
    };
  }
  const words = normText.split(' ');
  const phoneticWords = words.map((w) => foldSingleToken(w));
  return {
    normText,
    phoneticPhrase: phoneticWords.join(' '),
    words,
    phoneticWords,
    compactNorm: words.join(''),
    compactPhonetic: phoneticWords.join(''),
  };
}

function passesLen5To7Dist2Guard(queryStr: string, targetStr: string, dist: number): boolean {
  if (dist > 2) return false;
  const maxLen = Math.max(queryStr.length, targetStr.length);
  if (maxLen === 0 || 1 - dist / maxLen < 0.65) return false;
  return queryStr.charCodeAt(0) === targetStr.charCodeAt(0) || maxLen >= 7;
}

function fuzzyScoreSingle(queryStr: string, targetStr: string): number {
  const qLen = queryStr.length;
  if (qLen <= 2 || !targetStr) return 0;

  if (qLen <= 4) {
    const sameHead =
      queryStr.charCodeAt(0) === targetStr.charCodeAt(0) ||
      (qLen >= 2 &&
        targetStr.length >= 2 &&
        queryStr.charCodeAt(0) === targetStr.charCodeAt(1) &&
        queryStr.charCodeAt(1) === targetStr.charCodeAt(0));
    if (!sameHead) return 0;
    return damerauLevenshtein(queryStr, targetStr, 1) <= 1 ? 0.72 : 0;
  }

  if (qLen <= 7) {
    const dist = damerauLevenshtein(queryStr, targetStr, 2);
    if (dist <= 1) return 0.76;
    if (dist === 2 && passesLen5To7Dist2Guard(queryStr, targetStr, 2)) {
      return 0.62;
    }
    return 0;
  }

  const dist = damerauLevenshtein(queryStr, targetStr, 2);
  if (dist <= 1) return 0.75;
  if (dist === 2) return 0.7;
  return 0;
}

function matchTokenInField(qt: string, qp: string, field: PreparedField): TokenMatch {
  if (field.words.length === 0) {
    return { score: 0, wordIndex: -1 };
  }

  let bestScore = 0;
  let bestIndex = -1;

  const updateBest = (score: number, idx: number) => {
    if (score > bestScore || (score === bestScore && (bestIndex === -1 || idx < bestIndex))) {
      bestScore = score;
      bestIndex = idx;
    }
  };

  for (let i = 0; i < field.words.length; i++) {
    const w = field.words[i];
    const pw = field.phoneticWords[i];

    if (w === qt) {
      updateBest(1.0, i);
      continue;
    }
    if (qp && pw === qp) {
      updateBest(0.96, i);
      continue;
    }
    if (qt.length >= 2 && (w.startsWith(qt) || (qp.length >= 2 && pw.startsWith(qp)))) {
      updateBest(0.9, i);
      continue;
    }
    if (qt.length >= 4 && (w.includes(qt) || (qp.length >= 4 && pw.includes(qp)))) {
      updateBest(0.85, i);
      continue;
    }

    const fuzzyNorm = fuzzyScoreSingle(qt, w);
    const fuzzyPhon = qp ? fuzzyScoreSingle(qp, pw) : 0;
    const fuzzyBest = Math.max(fuzzyNorm, fuzzyPhon);
    if (fuzzyBest > 0) {
      updateBest(fuzzyBest, i);
    }
  }

  // Compound forms without spaces (e.g. "sushibol" vs "Sushi Balls", "maracumango" vs "Maracuya Mango")
  if (field.words.length > 1) {
    if (field.compactNorm === qt) {
      updateBest(0.99, 0);
    } else if (qp && field.compactPhonetic === qp) {
      updateBest(0.95, 0);
    } else if (
      qt.length >= 4 &&
      (field.compactNorm.includes(qt) || (qp.length >= 4 && field.compactPhonetic.includes(qp)))
    ) {
      updateBest(0.85, 0);
    } else if (qt.length >= 6) {
      const maxD = qt.length >= 8 ? 2 : 1;
      const distCompactNorm = damerauLevenshtein(qt, field.compactNorm, maxD);
      const distCompactPhon = qp.length >= 5 ? damerauLevenshtein(qp, field.compactPhonetic, maxD) : maxD + 1;
      const minCompactDist = Math.min(distCompactNorm, distCompactPhon);
      if (minCompactDist <= 1) {
        updateBest(0.74, 0);
      } else if (minCompactDist === 2 && qt.length >= 8) {
        updateBest(0.7, 0);
      }
    }
  }

  return { score: bestScore, wordIndex: bestIndex };
}

function areStrictlyIncreasing(indices: number[]): boolean {
  if (indices.length < 2) return false;
  for (let i = 1; i < indices.length; i++) {
    if (indices[i] < 0 || indices[i - 1] < 0 || indices[i] <= indices[i - 1]) {
      return false;
    }
  }
  return true;
}

export function searchAndRankProducts<
  T extends { nombre: string; categoria?: string | null; descripcion?: string | null },
>(products: T[], rawQuery: string): T[] {
  if (!rawQuery.trim()) return products;

  const rawNormQuery = normalizeSearchText(rawQuery);
  if (!rawNormQuery) return products;

  const rawTokens = rawNormQuery.split(' ');
  const nonStopTokens = rawTokens.filter((t) => !STOPWORDS.has(t));
  const queryTokens = nonStopTokens.length > 0 ? nonStopTokens : rawTokens;
  const queryPhonetics = queryTokens.map((t) => foldSingleToken(t));

  const rawPhonetics = rawTokens.map((t) => foldSingleToken(t)).filter(Boolean);
  const rawPhoneticPhrase = rawPhonetics.join(' ');
  const sigNormPhrase = queryTokens.join(' ');
  const sigPhoneticPhrase = queryPhonetics.filter(Boolean).join(' ');
  const rawCompactNorm = rawTokens.join('');
  const rawCompactPhonetic = rawPhonetics.join('');
  const sigCompactNorm = queryTokens.join('');
  const sigCompactPhonetic = queryPhonetics.join('');

  const scored: { item: T; score: number; index: number }[] = [];

  for (let index = 0; index < products.length; index++) {
    const product = products[index];
    const nameField = prepareField(product.nombre);
    const catField = prepareField(product.categoria);
    const descField = prepareField(product.descripcion);

    const nameMatches: TokenMatch[] = new Array(queryTokens.length);
    const catMatches: TokenMatch[] = new Array(queryTokens.length);
    const descMatches: TokenMatch[] = new Array(queryTokens.length);

    let allInName = true;
    let allInNameOrCat = true;
    let allInAny = true;
    let allInCat = true;
    let allInCatOrDesc = true;
    let strongInNameCount = 0;
    let anyInNameCount = 0;
    let descMatchedCount = 0;

    for (let t = 0; t < queryTokens.length; t++) {
      const qt = queryTokens[t];
      const qp = queryPhonetics[t];

      const nm = matchTokenInField(qt, qp, nameField);
      const cm = matchTokenInField(qt, qp, catField);
      const dm = matchTokenInField(qt, qp, descField);

      nameMatches[t] = nm;
      catMatches[t] = cm;
      descMatches[t] = dm;

      if (nm.score === 0) allInName = false;
      if (nm.score > 0) anyInNameCount++;
      if (nm.score >= STRONG_TOKEN_THRESHOLD) strongInNameCount++;

      if (nm.score === 0 && cm.score === 0) allInNameOrCat = false;
      if (nm.score === 0 && cm.score === 0 && dm.score === 0) allInAny = false;
      if (cm.score === 0) allInCat = false;
      if (cm.score === 0 && dm.score === 0) allInCatOrDesc = false;
      if (dm.score > 0) descMatchedCount++;
    }

    let finalScore = 0;

    // NIVEL 1 (1000-1350): Match completo en nombre
    if (allInName && nameField.normText) {
      const isExactNorm =
        nameField.normText === rawNormQuery || nameField.normText === sigNormPhrase;
      const isExactPhonetic =
        (rawPhoneticPhrase && nameField.phoneticPhrase === rawPhoneticPhrase) ||
        (sigPhoneticPhrase && nameField.phoneticPhrase === sigPhoneticPhrase);
      const isExactCompact =
        (rawCompactNorm.length >= 4 && nameField.compactNorm === rawCompactNorm) ||
        (sigCompactNorm.length >= 4 && nameField.compactNorm === sigCompactNorm) ||
        (rawCompactPhonetic.length >= 4 && nameField.compactPhonetic === rawCompactPhonetic) ||
        (sigCompactPhonetic.length >= 4 && nameField.compactPhonetic === sigCompactPhonetic);

      if (isExactNorm) {
        finalScore = 1350;
      } else if (isExactPhonetic) {
        finalScore = 1348;
      } else if (isExactCompact) {
        finalScore = 1345;
      } else {
        const startsNorm =
          nameField.normText.startsWith(rawNormQuery) ||
          nameField.normText.startsWith(sigNormPhrase);
        const startsPhonetic =
          (rawPhoneticPhrase && nameField.phoneticPhrase.startsWith(rawPhoneticPhrase)) ||
          (sigPhoneticPhrase && nameField.phoneticPhrase.startsWith(sigPhoneticPhrase));
        const startsCompact =
          (rawCompactNorm.length >= 4 && nameField.compactNorm.startsWith(rawCompactNorm)) ||
          (rawCompactPhonetic.length >= 4 &&
            nameField.compactPhonetic.startsWith(rawCompactPhonetic));

        const lenCoverage = Math.min(1, rawNormQuery.length / Math.max(1, nameField.normText.length));

        if (startsNorm || startsPhonetic || startsCompact) {
          finalScore = 1240 + Math.round(lenCoverage * 35) + (startsNorm ? 5 : 0);
        } else {
          const containsNorm =
            nameField.normText.includes(rawNormQuery) ||
            nameField.normText.includes(sigNormPhrase);
          const containsPhonetic =
            (rawPhoneticPhrase && nameField.phoneticPhrase.includes(rawPhoneticPhrase)) ||
            (sigPhoneticPhrase && nameField.phoneticPhrase.includes(sigPhoneticPhrase));
          const containsCompact =
            (rawCompactNorm.length >= 4 && nameField.compactNorm.includes(rawCompactNorm)) ||
            (sigCompactNorm.length >= 4 && nameField.compactNorm.includes(sigCompactNorm)) ||
            (rawCompactPhonetic.length >= 4 &&
              nameField.compactPhonetic.includes(rawCompactPhonetic)) ||
            (sigCompactPhonetic.length >= 4 &&
              nameField.compactPhonetic.includes(sigCompactPhonetic));

          if (containsNorm || containsPhonetic || containsCompact) {
            finalScore = 1160 + Math.round(lenCoverage * 25) + (containsNorm ? 5 : 0);
          } else {
            let sumScore = 0;
            const indices: number[] = [];
            for (let t = 0; t < queryTokens.length; t++) {
              sumScore += nameMatches[t].score;
              indices.push(nameMatches[t].wordIndex);
            }
            const avgScore = sumScore / queryTokens.length;
            const inOrderBonus = areStrictlyIncreasing(indices) ? 20 : 0;
            finalScore = Math.min(1140, Math.round(1020 + avgScore * 100 + inOrderBonus));
          }
        }
      }
    }
    // NIVEL 2 (760-940): Todos los tokens en nombre + categoria, >= 1 token fuerte en nombre
    else if (allInNameOrCat && strongInNameCount >= 1) {
      let sumCombined = 0;
      for (let t = 0; t < queryTokens.length; t++) {
        sumCombined += Math.max(nameMatches[t].score, catMatches[t].score * 0.92);
      }
      const avgCombined = sumCombined / queryTokens.length;
      const nameRatio = anyInNameCount / queryTokens.length;
      finalScore = Math.min(940, Math.max(760, Math.round(760 + nameRatio * 80 + avgCombined * 100)));
    }
    // NIVEL 3 (500-690): Match hibrido nombre + categoria + descripcion, >= 1 token fuerte en nombre
    else if (allInAny && strongInNameCount >= 1) {
      let sumBest = 0;
      for (let t = 0; t < queryTokens.length; t++) {
        sumBest += Math.max(
          nameMatches[t].score,
          catMatches[t].score * 0.92,
          descMatches[t].score * 0.85
        );
      }
      const avgBest = sumBest / queryTokens.length;
      const strongNameFraction = strongInNameCount / queryTokens.length;
      finalScore = Math.min(
        690,
        Math.max(500, Math.round(500 + strongNameFraction * 90 + avgBest * 100))
      );
    }
    // NIVEL 4 (300-420): Todos los tokens en categoria
    else if (allInCat && catField.normText) {
      let sumCat = 0;
      for (let t = 0; t < queryTokens.length; t++) {
        sumCat += catMatches[t].score;
      }
      const avgCat = sumCat / queryTokens.length;
      const phraseBoost =
        catField.normText === rawNormQuery ||
        (rawPhoneticPhrase && catField.phoneticPhrase === rawPhoneticPhrase)
          ? 20
          : 0;
      finalScore = Math.min(420, Math.max(300, Math.round(300 + avgCat * 100 + phraseBoost)));
    }
    // NIVEL 5 (80-240): Cobertura en descripcion (o categoria + descripcion sin nombre)
    else {
      const descCoverage = descMatchedCount / queryTokens.length;
      const meetsDescThreshold =
        descMatchedCount === queryTokens.length ||
        (queryTokens.length >= 3 && descCoverage >= 0.75);

      if (allInCatOrDesc) {
        let sumCatDesc = 0;
        for (let t = 0; t < queryTokens.length; t++) {
          sumCatDesc += Math.max(catMatches[t].score, descMatches[t].score * 0.9);
        }
        const avgCatDesc = sumCatDesc / queryTokens.length;
        finalScore = Math.min(240, Math.max(140, Math.round(140 + avgCatDesc * 100)));
      } else if (meetsDescThreshold) {
        let sumDesc = 0;
        for (let t = 0; t < queryTokens.length; t++) {
          sumDesc += descMatches[t].score;
        }
        const avgDesc = sumDesc / queryTokens.length;
        finalScore = Math.min(
          220,
          Math.max(80, Math.round(80 + descCoverage * 50 + avgDesc * 90))
        );
      }
    }

    if (finalScore > 0) {
      scored.push({ item: product, score: finalScore, index });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.index - b.index;
  });

  return scored.map((entry) => entry.item);
}

export function searchAndRankFlavors<
  T extends { nombre: string; descripcion?: string | null },
>(flavors: T[], rawQuery: string, getDisplayName?: (item: T) => string): T[] {
  if (!rawQuery.trim()) return flavors;

  const wrapped = flavors.map((item) => {
    const displayName = getDisplayName ? getDisplayName(item) : item.nombre;
    return {
      _original: item,
      nombre: displayName,
      categoria: displayName !== item.nombre ? item.nombre : null,
      descripcion: item.descripcion ?? null,
    };
  });

  return searchAndRankProducts(wrapped, rawQuery).map((entry) => entry._original);
}
