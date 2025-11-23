function mostrarToast(mensagem) {
    const toast = document.getElementById('toast');
    toast.textContent = mensagem;
    toast.classList.add('show');

    // Desaparece depois de 2 segundos
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

// Função para adicionar ponto
function pontuar(idQuestao) {
    // pega pontuação atual
    let pontos = parseInt(localStorage.getItem('pontos')) || 0;

    // verifica se o usuário já pontuou esta questão
    let jaFez = JSON.parse(localStorage.getItem('questoesFeitas') || '{}');

    if (!jaFez[idQuestao]) {
        pontos += 1; // adiciona 1 ponto
        jaFez[idQuestao] = true; // marca como feita
        localStorage.setItem('pontos', pontos);
        localStorage.setItem('questoesFeitas', JSON.stringify(jaFez));

        mostrarPontos();
        mostrarToast(`Você ganhou 1 ponto! Total: ${pontos}`);
    } else {
        console.log(`Você já pontuou esta questão! Total: ${pontos}`);
    }
}

// Função para mostrar pontos atuais (opcional)
function mostrarPontos() {
    let pontos = parseInt(localStorage.getItem('pontos')) || 0;
    document.getElementById('placar').textContent = `Pontos: ${pontos}`;
}

// Atualiza o placar ao carregar a página
window.addEventListener('load', mostrarPontos);