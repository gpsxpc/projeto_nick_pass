/**
 * SecGen — app.js
 * Gerador Dinâmico de Identidades e Senhas Seguras (Versão Web)
 *
 * Arquitetura: Módulo ES puro (IIFE) com funções puras e gerenciamento
 * de estado simples via closure. Toda geração usa crypto.getRandomValues()
 * para entropia criptograficamente segura — equivalente ao módulo `secrets` do Python.
 *
 * @author SecGen Web
 * @version 1.0.0
 */

(function () {
  'use strict';

  // ═══════════════════════════════════════════
  // CONSTANTES E CONFIGURAÇÕES
  // ═══════════════════════════════════════════

  /** Conjuntos de caracteres — espelho de string.* do Python */
  const CHARSET = {
    lower:    'abcdefghijklmnopqrstuvwxyz',
    upper:    'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    digits:   '0123456789',
    specials: '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~', // string.punctuation
  };

  /** Dicionário interno para geração de Nicknames semânticos */
  const NICK_WORDS = [
    'Cyber', 'Ninja', 'Ghost', 'Void', 'Shadow', 'Neon',
    'Specter', 'Quantum', 'Vortex', 'Nebula', 'Dragon', 'Storm',
    'Rogue', 'Pixel', 'Cipher', 'Phantom', 'Vector', 'Aether',
  ];

  /** Chave no localStorage para persistência do log de auditoria */
  const LOG_STORAGE_KEY = 'secgen_audit_log';

  /** Limiar de força em % para cada categoria */
  const STRENGTH_LEVELS = [
    { min: 0,  label: 'Muito Fraca',  color: 'var(--color-strength-1)' },
    { min: 20, label: 'Fraca',        color: 'var(--color-strength-2)' },
    { min: 40, label: 'Moderada',     color: 'var(--color-strength-3)' },
    { min: 60, label: 'Forte',        color: 'var(--color-strength-4)' },
    { min: 80, label: 'Muito Forte',  color: 'var(--color-strength-5)' },
  ];

  // ═══════════════════════════════════════════
  // ESTADO DA APLICAÇÃO
  // ═══════════════════════════════════════════

  /** Rastreia o último tipo gerado para o botão "Regerar" */
  let lastGeneratedType = null;

  // ═══════════════════════════════════════════
  // SELEÇÃO DE ELEMENTOS DA DOM
  // ═══════════════════════════════════════════

  const $ = (id) => document.getElementById(id);

  const els = {
    // Checkboxes
    chkLower:    $('chk-lower'),
    chkUpper:    $('chk-upper'),
    chkDigits:   $('chk-digits'),
    chkSpecials: $('chk-specials'),

    // Slider e output
    sliderLength: $('slider-length'),
    lengthOutput: $('length-output'),

    // Botões principais
    btnNickname: $('btn-nickname'),
    btnPassword: $('btn-password'),

    // Resultado
    resultDisplay:  $('result-display'),
    resultPlaceholder: $('result-placeholder'),
    resultValue:    $('result-value'),
    resultTypeBadge: $('result-type-badge'),

    // Força
    strengthWrapper: $('strength-wrapper'),
    strengthFill:    $('strength-fill'),
    strengthLabel:   $('strength-label'),

    // Ações resultado
    btnCopy:    $('btn-copy'),
    btnRefresh: $('btn-refresh'),

    // Status
    statusBar: $('status-bar'),
    statusDot: $('status-dot'),
    statusMsg: $('status-msg'),

    // Charset preview
    charsetDisplay: $('charset-display'),

    // Histórico
    historyList:    $('history-list'),
    historyEmpty:   $('history-empty'),
    btnClearHistory: $('btn-clear-history'),
    btnExportLog:   $('btn-export-log'),
  };

  // ═══════════════════════════════════════════
  // NÚCLEO CRIPTOGRÁFICO
  // ═══════════════════════════════════════════

  /**
   * Seleciona um caractere aleatório do charset usando crypto.getRandomValues().
   * Implementa "rejection sampling" para garantir distribuição uniforme sem viés
   * (equivalente ao algoritmo interno de secrets.choice() do Python).
   *
   * @param {string} charset - String de caracteres permitidos
   * @returns {string} - Um único caractere escolhido com segurança criptográfica
   */
  function secureChoice(charset) {
    const charsetLen = charset.length;
    // Maior múltiplo de charsetLen que cabe em 256 — evita viés de módulo
    const maxValid = Math.floor(256 / charsetLen) * charsetLen;
    const randomBytes = new Uint8Array(1);

    // Rejection sampling: descarta valores que causariam viés
    let randomByte;
    do {
      window.crypto.getRandomValues(randomBytes);
      randomByte = randomBytes[0];
    } while (randomByte >= maxValid);

    return charset[randomByte % charsetLen];
  }

  /**
   * Gera uma string de comprimento N com caracteres escolhidos do charset.
   *
   * @param {string} charset - Conjunto de caracteres permitidos
   * @param {number} length  - Comprimento desejado
   * @returns {string}       - String gerada criptograficamente
   */
  function secureRandom(charset, length) {
    let result = '';
    for (let i = 0; i < length; i++) {
      result += secureChoice(charset);
    }
    return result;
  }

  // ═══════════════════════════════════════════
  // CONSTRUÇÃO DINÂMICA DO CHARSET
  // ═══════════════════════════════════════════

  /**
   * Constrói o charset dinamicamente baseado nos checkboxes marcados.
   * Replica fielmente a lógica de _build_charset() do gerador_seguro.py.
   *
   * @returns {string} - Charset concatenado conforme parâmetros do usuário
   */
  function buildCharset() {
    let charset = '';
    if (els.chkLower.checked)    charset += CHARSET.lower;
    if (els.chkUpper.checked)    charset += CHARSET.upper;
    if (els.chkDigits.checked)   charset += CHARSET.digits;
    if (els.chkSpecials.checked) charset += CHARSET.specials;
    return charset;
  }

  /**
   * Atualiza o preview do charset exibido na UI.
   */
  function updateCharsetPreview() {
    const parts = [];
    if (els.chkLower.checked)    parts.push('a-z');
    if (els.chkUpper.checked)    parts.push('A-Z');
    if (els.chkDigits.checked)   parts.push('0-9');
    if (els.chkSpecials.checked) parts.push('!#$%…');
    els.charsetDisplay.textContent = parts.length ? parts.join(' + ') : '(vazio)';
  }

  // ═══════════════════════════════════════════
  // GERADORES
  // ═══════════════════════════════════════════

  /**
   * Gera uma senha criptograficamente segura.
   *
   * @param {string} charset - Charset construído dinamicamente
   * @param {number} length  - Comprimento
   * @returns {string}
   */
  function generatePassword(charset, length) {
    return secureRandom(charset, length);
  }

  /**
   * Gera um Nickname semântico intercalando palavras do dicionário interno
   * com caracteres aleatórios do charset ativo.
   *
   * @param {string} charset - Charset construído dinamicamente
   * @param {number} length  - Comprimento total desejado
   * @returns {string}
   */
  function generateNickname(charset, length) {
    // Seleciona palavra base com crypto.getRandomValues()
    let word = NICK_WORDS[
      Math.floor(
        parseInt(
          Array.from(window.crypto.getRandomValues(new Uint8Array(1)))[0]
        ) % NICK_WORDS.length
      )
    ];

    // Adapta a capitalização ao charset permitido
    if (els.chkLower.checked && !els.chkUpper.checked) {
      word = word.toLowerCase();
    } else if (els.chkUpper.checked && !els.chkLower.checked) {
      word = word.toUpperCase();
    } else if (!els.chkLower.checked && !els.chkUpper.checked) {
      // Sem letras no charset → ignora a palavra do dicionário
      word = '';
    }

    const remaining = length - word.length;

    if (remaining > 0) {
      // Preenche o restante do comprimento com chars aleatórios do charset
      return word + secureRandom(charset, remaining);
    } else if (remaining === 0) {
      return word || secureRandom(charset, length);
    } else {
      // Palavra maior que o comprimento → trunca a palavra
      return word ? word.slice(0, length) : secureRandom(charset, length);
    }
  }

  // ═══════════════════════════════════════════
  // CÁLCULO DE FORÇA DA SENHA
  // ═══════════════════════════════════════════

  /**
   * Calcula a força de uma senha com base em entropia e comprimento.
   * Retorna um objeto com score (0-100), label e cor.
   *
   * @param {string} value   - A senha ou nickname gerado
   * @param {string} charset - Charset utilizado
   * @returns {{ score: number, label: string, color: string }}
   */
  function calculateStrength(value, charset) {
    if (!value || !charset) return { score: 0, label: '', color: '' };

    // Entropia de Shannon: H = log2(N) * L (bits)
    const entropyBits = Math.log2(charset.length) * value.length;
    // Normaliza para 0-100: considera 128 bits como força máxima
    const score = Math.min(100, Math.round((entropyBits / 128) * 100));

    const level = [...STRENGTH_LEVELS].reverse().find((l) => score >= l.min)
      || STRENGTH_LEVELS[0];

    return { score, label: level.label, color: level.color };
  }

  // ═══════════════════════════════════════════
  // SISTEMA DE AUDITORIA / LOG
  // ═══════════════════════════════════════════

  /**
   * @typedef {Object} AuditEntry
   * @property {string} timestamp - ISO 8601
   * @property {string} type      - 'SENHA' | 'NICKNAME'
   * @property {number} length    - Comprimento
   * @property {string} value     - Valor gerado
   */

  /**
   * Carrega as entradas do log do localStorage.
   * @returns {AuditEntry[]}
   */
  function loadLog() {
    try {
      return JSON.parse(localStorage.getItem(LOG_STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }

  /**
   * Persiste as entradas no localStorage com tratamento de exceção.
   * @param {AuditEntry[]} entries
   */
  function saveLog(entries) {
    try {
      localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(entries));
    } catch (e) {
      console.error('[SecGen] Falha ao salvar log no localStorage:', e);
    }
  }

  /**
   * Faz append de uma nova entrada no log de auditoria.
   * Máscara: [YYYY-MM-DD HH:MM:SS] - TIPO - COMPRIMENTO - VALOR
   *
   * @param {'SENHA'|'NICKNAME'} type
   * @param {number} length
   * @param {string} value
   */
  function logAudit(type, length, value) {
    const entries = loadLog();
    const now = new Date();
    const entry = {
      timestamp: now.toISOString(),
      type,
      length,
      value,
    };
    entries.unshift(entry); // mais recente primeiro
    saveLog(entries);
    renderHistory(entries);
  }

  /**
   * Gera e faz download de um arquivo .log com todas as entradas de auditoria.
   */
  function exportLog() {
    const entries = loadLog();
    if (!entries.length) {
      setStatus('Nenhum registro para exportar.', 'error');
      return;
    }

    const lines = entries
      .map(({ timestamp, type, length, value }) => {
        // Converte ISO para formato legível: YYYY-MM-DD HH:MM:SS
        const dt = new Date(timestamp);
        const formatted =
          `${dt.getFullYear()}-` +
          `${String(dt.getMonth() + 1).padStart(2, '0')}-` +
          `${String(dt.getDate()).padStart(2, '0')} ` +
          `${String(dt.getHours()).padStart(2, '0')}:` +
          `${String(dt.getMinutes()).padStart(2, '0')}:` +
          `${String(dt.getSeconds()).padStart(2, '0')}`;
        return `[${formatted}] - ${type} - ${length} - ${value}`;
      })
      .join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `credential_audit_${Date.now()}.log`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus('Log exportado com sucesso!', 'success');
  }

  /**
   * Limpa todo o histórico do localStorage e atualiza a UI.
   */
  function clearHistory() {
    try {
      localStorage.removeItem(LOG_STORAGE_KEY);
    } catch (e) {
      console.error('[SecGen] Falha ao limpar log:', e);
    }
    renderHistory([]);
    setStatus('Histórico de auditoria apagado.', 'success');
  }

  // ═══════════════════════════════════════════
  // RENDERIZAÇÃO DA UI
  // ═══════════════════════════════════════════

  /**
   * Renderiza a lista de entradas do histórico na DOM.
   * @param {AuditEntry[]} entries
   */
  function renderHistory(entries) {
    // Remove entradas existentes, mantém o placeholder
    const existingEntries = els.historyList.querySelectorAll('.history-entry');
    existingEntries.forEach((el) => el.remove());

    if (!entries.length) {
      els.historyEmpty.style.display = 'flex';
      return;
    }

    els.historyEmpty.style.display = 'none';

    entries.slice(0, 50).forEach(({ timestamp, type, length, value }) => {
      const dt = new Date(timestamp);
      const timeStr =
        `${String(dt.getHours()).padStart(2, '0')}:` +
        `${String(dt.getMinutes()).padStart(2, '0')}`;

      const entry = document.createElement('div');
      entry.className = 'history-entry';
      entry.setAttribute('role', 'listitem');
      entry.innerHTML = `
        <span class="history-entry__badge --${type.toLowerCase()}">${type}</span>
        <span class="history-entry__value" title="${value}">${value}</span>
        <span class="history-entry__meta">${length}c · ${timeStr}</span>
      `;
      els.historyList.appendChild(entry);
    });
  }

  /**
   * Exibe o resultado na área de destaque da UI.
   *
   * @param {string} value    - Valor gerado
   * @param {string} type     - 'Senha' | 'Nickname'
   * @param {string} charset  - Charset usado (para cálculo de força)
   */
  function displayResult(value, type, charset) {
    // Badge de tipo
    const badgeClass = type === 'Senha' ? '--password' : '--nickname';
    els.resultTypeBadge.className = `result-type-badge ${badgeClass}`;
    els.resultTypeBadge.textContent = type.toUpperCase();

    // Exibe o valor
    els.resultValue.textContent = value;
    els.resultDisplay.classList.add('--has-value');

    // Barra de força (só para senhas)
    if (type === 'Senha') {
      const { score, label, color } = calculateStrength(value, charset);
      els.strengthWrapper.classList.add('--visible');
      els.strengthFill.style.width = `${score}%`;
      els.strengthFill.style.backgroundColor = color;
      els.strengthLabel.style.color = color;
      els.strengthLabel.textContent = label;
    } else {
      els.strengthWrapper.classList.remove('--visible');
    }

    // Habilita botões de ação
    els.btnCopy.disabled = false;
    els.btnRefresh.disabled = false;
  }

  /**
   * Atualiza o status bar da UI.
   * @param {string} msg   - Mensagem
   * @param {'success'|'error'|''} state
   */
  function setStatus(msg, state = '') {
    els.statusBar.className = `status-bar${state ? ` --${state}` : ''}`;
    els.statusMsg.textContent = msg;
  }

  /**
   * Atualiza o display do slider e a propriedade CSS de preenchimento.
   */
  function updateSlider() {
    const val = parseInt(els.sliderLength.value);
    els.lengthOutput.textContent = val;
    els.sliderLength.setAttribute('aria-valuenow', val);

    // Calcula % de preenchimento para o CSS gradient do slider
    const min = parseInt(els.sliderLength.min);
    const max = parseInt(els.sliderLength.max);
    const pct = ((val - min) / (max - min)) * 100;
    els.sliderLength.style.setProperty('--slider-pct', `${pct}%`);
  }

  // ═══════════════════════════════════════════
  // ORQUESTRADOR PRINCIPAL
  // ═══════════════════════════════════════════

  /**
   * Função central de geração, chamada pelos dois botões de ação.
   * Replica a função generate() do gerador_seguro.py.
   *
   * @param {'Senha'|'Nickname'} type
   */
  function generate(type) {
    const charset = buildCharset();
    const length  = parseInt(els.sliderLength.value);

    // Validação: ao menos um checkbox deve estar marcado
    if (!charset) {
      setStatus('⚠️ Selecione ao menos um critério nos parâmetros de entropia!', 'error');
      // Efeito visual de shake no painel de resultado
      els.resultDisplay.classList.add('--shake');
      setTimeout(() => els.resultDisplay.classList.remove('--shake'), 500);
      return;
    }

    try {
      let result;
      if (type === 'Senha') {
        result = generatePassword(charset, length);
      } else {
        result = generateNickname(charset, length);
      }

      // Atualiza UI
      displayResult(result, type, charset);
      logAudit(type.toUpperCase(), length, result);
      setStatus(`${type} gerada com sucesso — ${length} caracteres, entropia criptográfica real.`, 'success');

      // Rastreia último tipo para o botão "Regerar"
      lastGeneratedType = type;

    } catch (err) {
      console.error('[SecGen] Erro durante a geração:', err);
      setStatus(`Erro interno: ${err.message}`, 'error');
    }
  }

  // ═══════════════════════════════════════════
  // INICIALIZAÇÃO E EVENT LISTENERS
  // ═══════════════════════════════════════════

  function init() {
    // Carrega histórico persistido
    renderHistory(loadLog());

    // Inicializa slider
    updateSlider();

    // ── Eventos do Slider ──
    els.sliderLength.addEventListener('input', updateSlider);

    // ── Eventos dos Checkboxes ──
    [els.chkLower, els.chkUpper, els.chkDigits, els.chkSpecials].forEach((chk) => {
      chk.addEventListener('change', updateCharsetPreview);
    });

    // ── Botões Principais ──
    els.btnNickname.addEventListener('click', () => generate('Nickname'));
    els.btnPassword.addEventListener('click', () => generate('Senha'));

    // ── Copiar para Clipboard ──
    els.btnCopy.addEventListener('click', async () => {
      const text = els.resultValue.textContent;
      if (!text) return;

      try {
        await navigator.clipboard.writeText(text);
        setStatus('✅ Copiado para a área de transferência!', 'success');
      } catch {
        // Fallback para browsers sem suporte à Clipboard API
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setStatus('✅ Copiado (fallback)!', 'success');
      }
    });

    // ── Regerar ──
    els.btnRefresh.addEventListener('click', () => {
      if (lastGeneratedType) generate(lastGeneratedType);
    });

    // ── Exportar Log ──
    els.btnExportLog.addEventListener('click', exportLog);

    // ── Limpar Histórico ──
    els.btnClearHistory.addEventListener('click', clearHistory);

    // Atualiza o preview inicial do charset
    updateCharsetPreview();
  }

  // Aguarda o DOM estar pronto
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
