// playground.js — Integrado com Brython + CodeMirror

// Elementos DOM
const stdinEl = document.getElementById('stdin');
const runBtn = document.getElementById('run');
const clearBtn = document.getElementById('clear');
const downloadBtn = document.getElementById('download');
const examplesEl = document.getElementById('examples');
const outputEl = document.getElementById('brython-output');
const statusDotEl = document.getElementById('statusDot');
const statusTextEl = document.getElementById('statusText');
const codeTextarea = document.getElementById('code');

// Inicializa CodeMirror
const editor = CodeMirror.fromTextArea(codeTextarea, {
    mode: "python",
    theme: "dracula",
    lineNumbers: true,
    indentUnit: 4,
    tabSize: 4,
    autoCloseBrackets: true,
    viewportMargin: Infinity
});
editor.setSize("100%", "100%");

// Queue para simular input()
let inputQueue = [];
let inputIndex = 0;

// Exemplos de código
const examples = {
    ex1: '# for 1..5\nfor i in range(1,6):\n    print(i)',
    ex2: '# Pares < 10\nfor i in range(10):\n    if i % 2 == 0:\n        print(i)',
    ex3: '# Acumulador\nsoma = 0\nfor i in range(1,6):\n    soma += i\nprint("Soma:", soma)',
    ex4: '# While contador\ni=1\nwhile i<=5:\n    print(i)\n    i+=1',
    ex5: '# Laço aninhado (grade 3x3)\nfor i in range(3):\n    for j in range(3):\n        print(f"Pos: ({i}, {j})")',
    ex6: '# Input simulado\nn=int(input("Digite um número: "))\nfor i in range(n):\n    print(i)'
};

examplesEl.addEventListener('change', (e) => {
    if (e.target.value) {
        editor.setValue(examples[e.target.value]);
        stdinEl.value = '';
    }
});

// Inicializa Brython
document.addEventListener('DOMContentLoaded', () => {
    try {
        brython({ debug: 1 });
        console.log('Brython versão:', __BRYTHON__.version_info);
        statusTextEl.textContent = 'Pronto';
        statusDotEl.style.background = 'green';
    } catch (err) {
        console.error('Erro ao iniciar Brython:', err);
        outputEl.textContent = 'ERRO: falha ao inicializar Brython\n';
        statusTextEl.textContent = 'Erro';
        statusDotEl.style.background = 'red';
    }

    // Configurar stdout
    __BRYTHON__.stdout.write = function (text) {
        outputEl.textContent += text;
        outputEl.scrollTop = outputEl.scrollHeight;
    };
    __BRYTHON__.stdio.stdout = function (text) {
        outputEl.textContent += text;
        outputEl.scrollTop = outputEl.scrollHeight;
    };

    // Configurar input()
    __BRYTHON__.builtins.input = function (prompt = '') {
        console.log('INPUT prompt:', prompt)
        if (inputIndex < inputQueue.length) {
            const val = inputQueue[inputIndex++];
            outputEl.textContent += prompt + val + '\n';
            return val;
        } else {
            throw new Error('Sem mais entradas para input()');
        }
    };
});

// Executa código Python
function executeCode() {
    outputEl.textContent = '';
    inputQueue = stdinEl.value.split('\n').filter(l => l.trim() !== '');
    inputIndex = 0;

    statusTextEl.textContent = 'Executando...';
    statusDotEl.style.background = 'orange';

    const code = editor.getValue();

    if (!code.trim()) {
        outputEl.textContent = 'ERRO: Nenhum código para executar\n';
        statusTextEl.textContent = 'Erro';
        statusDotEl.style.background = 'red';
        return;
    }

    try {
        const jsCode = __BRYTHON__.python_to_js(code, '__main__');
        eval(jsCode);
        statusTextEl.textContent = 'Executado!';
        statusDotEl.style.background = 'green';
    } catch (err) {
        outputEl.textContent += `ERRO: ${err.message}\nLinha: ${err.lineno || 'desconhecida'}\n`;
        statusTextEl.textContent = 'Erro';
        statusDotEl.style.background = 'red';
    }
}

// Eventos
runBtn.addEventListener('click', executeCode);
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        executeCode();
    }
});
clearBtn.addEventListener('click', () => {
    outputEl.textContent = '';
    stdinEl.value = '';
    inputQueue = [];
    inputIndex = 0;
    statusTextEl.textContent = 'Pronto';
    statusDotEl.style.background = 'orange';
});
downloadBtn.addEventListener('click', () => {
    const blob = new Blob([editor.getValue()], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'codigo.py';
    a.click();
    URL.revokeObjectURL(url);
});

setTimeout(() => {
    __BRYTHON__.builtins.input = function (prompt = '') {
        console.log('Custom INPUT called with prompt:', prompt);
        if (inputIndex < inputQueue.length) {
            const val = inputQueue[inputIndex++];
            return val;
        } else {
            throw new Error('Sem mais entradas para input(). Insira valores no campod de entrada.')
        }
    };
    console.log('Função input redefinida:', __BRYTHON__.builtins.input);
}, 100);