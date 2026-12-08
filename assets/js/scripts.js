let state = {
  alignments: ['left', 'left', 'left'],
  rows: [
    ['Coluna 1', 'Coluna 2', 'Coluna 3'],
    ['Dado 1', 'Dado 2', 'Dado 3'],
    ['Dado 4', 'Dado 5', 'Dado 6']
  ]
};

const tableEl = document.getElementById('editor-table');
const outputEl = document.getElementById('md-output');

function renderTable() {
  tableEl.innerHTML = '';

  state.rows.forEach((row, rIndex) => {
    const tr = document.createElement('tr');

    row.forEach((cellValue, cIndex) => {
      const cell = document.createElement(rIndex === 0 ? 'th' : 'td');

      // Controles do cabeçalho (alinhamento + deletar coluna)
      if (rIndex === 0) {
        const controls = document.createElement('div');
        controls.className = 'th-controls';

        const select = document.createElement('select');
        select.className = 'align-select';
        select.innerHTML = `
          <option value="left" ${state.alignments[cIndex] === 'left' ? 'selected' : ''}>⬅ Esquerda</option>
          <option value="center" ${state.alignments[cIndex] === 'center' ? 'selected' : ''}>⬍ Centro</option>
          <option value="right" ${state.alignments[cIndex] === 'right' ? 'selected' : ''}>➡ Direita</option>
        `;
        select.onchange = (e) => {
          state.alignments[cIndex] = e.target.value;
          generateMarkdown();
        };
        controls.appendChild(select);

        // Só permite deletar coluna se houver mais de 1
        if (state.alignments.length > 1) {
          const delColBtn = document.createElement('button');
          delColBtn.className = 'btn-del';
          delColBtn.title = 'Excluir coluna';
          delColBtn.textContent = '×';
          delColBtn.onclick = () => removeCol(cIndex);
          controls.appendChild(delColBtn);
        }

        cell.appendChild(controls);
      }

      const input = document.createElement('input');
      input.type = 'text';
      input.value = cellValue;
      input.placeholder = rIndex === 0 ? 'Cabeçalho' : 'Valor';
      input.oninput = (e) => {
        state.rows[rIndex][cIndex] = e.target.value;
        generateMarkdown();
      };

      cell.appendChild(input);
      tr.appendChild(cell);
    });

    // Célula de ação no final de cada linha
    const actionCell = document.createElement(rIndex === 0 ? 'th' : 'td');
    actionCell.className = 'row-action-cell';

    // Permite deletar qualquer linha de dados (mantém o cabeçalho e pelo menos 1 linha)
    if (rIndex > 0 && state.rows.length > 2) {
      const delRowBtn = document.createElement('button');
      delRowBtn.className = 'btn-del';
      delRowBtn.title = 'Excluir linha';
      delRowBtn.textContent = '×';
      delRowBtn.onclick = () => removeRow(rIndex);
      actionCell.appendChild(delRowBtn);
    }

    tr.appendChild(actionCell);
    tableEl.appendChild(tr);
  });

  generateMarkdown();
}

function generateMarkdown() {
  const colCount = state.alignments.length;

  const colWidths = Array(colCount).fill(3);
  state.rows.forEach(row => {
    row.forEach((val, cIndex) => {
      const escaped = escapePipes(val);
      if (escaped.length > colWidths[cIndex]) {
        colWidths[cIndex] = escaped.length;
      }
    });
  });

  const lines = state.rows.map((row) => {
    const formattedCells = row.map((val, cIndex) => {
      return escapePipes(val).padEnd(colWidths[cIndex], ' ');
    });
    return `| ${formattedCells.join(' | ')} |`;
  });

  const separatorCells = state.alignments.map((align, cIndex) => {
    const w = colWidths[cIndex];
    if (align === 'center') return `:${'-'.repeat(Math.max(1, w - 2))}:`;
    if (align === 'right') return `${'-'.repeat(Math.max(2, w - 1))}:`;
    return '-'.repeat(w);
  });

  lines.splice(1, 0, `| ${separatorCells.join(' | ')} |`);
  outputEl.value = lines.join('\n');
}

function escapePipes(str) {
  return (str || '').replace(/\|/g, '\\|');
}

function addRow() {
  const cols = state.alignments.length;
  state.rows.push(Array(cols).fill(''));
  renderTable();
}

function removeRow(index) {
  if (state.rows.length > 2 && index > 0) {
    state.rows.splice(index, 1);
    renderTable();
  }
}

function addCol() {
  state.alignments.push('left');
  state.rows.forEach((row, idx) => {
    row.push(idx === 0 ? `Coluna ${row.length + 1}` : '');
  });
  renderTable();
}

function removeCol(index) {
  if (state.alignments.length > 1) {
    state.alignments.splice(index, 1);
    state.rows.forEach(row => row.splice(index, 1));
    renderTable();
  }
}

function resetTable() {
  state = {
    alignments: ['left', 'left'],
    rows: [
      ['Cabeçalho 1', 'Cabeçalho 2'],
      ['', '']
    ]
  };
  renderTable();
}

async function copyMarkdown() {
  const btn = document.getElementById('copy-btn');
  try {
    await navigator.clipboard.writeText(outputEl.value);
    btn.textContent = 'Copiado!';
    btn.classList.add('success');
    setTimeout(() => {
      btn.textContent = 'Copiar Markdown';
      btn.classList.remove('success');
    }, 1800);
  } catch (err) {
    outputEl.select();
    document.execCommand('copy');
  }
}

renderTable();