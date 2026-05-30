// 1. DADOS DAS FASES
const levels = [
    { target: '🍎', targetName: 'Maçã', distractor: '👞', distractorName: 'Sapato' },
    { target: '⚽', targetName: 'Bola', distractor: '🍌', distractorName: 'Banana' },
    { target: '🚗', targetName: 'Carro', distractor: '🍎', distractorName: 'Maçã' },
    { target: '🧸', targetName: 'Urso', distractor: '⚽', distractorName: 'Bola' },
    { target: '🐱', targetName: 'Gato', distractor: '🐶', distractorName: 'Cachorro' },
    { target: '✈️', targetName: 'Avião', distractor: '🚗', distractorName: 'Carro' },
    { target: '🐢', targetName: 'Tartaruga', distractor: '🐸', distractorName: 'Sapo' },
    { target: '⛵', targetName: 'Barco', distractor: '✈️', distractorName: 'Avião' },
    { target: '🦸‍♂️', targetName: 'Herói', distractor: '🧛‍♂️', distractorName: 'Vampiro' },
    { target: '🚀', targetName: 'Foguete', distractor: '⛵', distractorName: 'Barco' },
    { target: '👸', targetName: 'Princesa', distractor: '🐱', distractorName: 'Gato' },
    { target: '⭐', targetName: 'Estrela', distractor: '🌙', distractorName: 'Lua' }
];

let currentLevelIndex = 0;
let currentScore = 0; 
let isProcessing = false; 
let isAudioMuted = false; 
let currentDifficulty = 'easy'; 

// VARIÁVEIS DE SOM (0 a 100)
let volInstrumental = parseInt(localStorage.getItem('maxVolInstrumental')) || 30;
let volSpeech = parseInt(localStorage.getItem('maxVolSpeech')) || 80;
let volSuccess = parseInt(localStorage.getItem('maxVolSuccess')) || 50;
let volInstructions = parseInt(localStorage.getItem('maxVolInstructions')) || 80; // NOVA VARIÁVEL

// VARIÁVEIS DE DESEMPENHO E HISTÓRICO
let performanceStats = {}; 
let playHistory = JSON.parse(localStorage.getItem('maxPlayHistory')) || []; 
let levelStartTime = 0;

// 2. RECUPERAÇÃO DE DADOS
const progressoSalvo = localStorage.getItem('maxProgresso');
if (progressoSalvo !== null) {
    currentLevelIndex = parseInt(progressoSalvo);
    if (isNaN(currentLevelIndex) || currentLevelIndex >= levels.length) currentLevelIndex = 0; 
}
const pontuacaoSalva = localStorage.getItem('maxScore');
if (pontuacaoSalva !== null) {
    currentScore = parseInt(pontuacaoSalva);
    if (isNaN(currentScore)) currentScore = 0;
}
const dificuldadeSalva = localStorage.getItem('maxDifficulty');
if (dificuldadeSalva !== null) currentDifficulty = dificuldadeSalva;

let nomeSalvo = localStorage.getItem('maxPlayerName');

// 3. MAPEAMENTO DO DOM
const startScreen = document.getElementById('start-screen');
const instructionsScreen = document.getElementById('instructions-screen'); 
const nameScreen = document.getElementById('name-screen');
const phaseScreen = document.getElementById('phase-screen');
const gameContainer = document.getElementById('game-container');

const startButton = document.getElementById('start-button');
const readInstructionsBtn = document.getElementById('read-instructions-btn'); 
const continueToNameBtn = document.getElementById('continue-to-name-btn'); 
const instructionsText = document.getElementById('instructions-text'); 

const continueButton = document.getElementById('continue-button');
const playerNameInput = document.getElementById('player-name');

const greetingName = document.getElementById('greeting-name');
const scoreValue = document.getElementById('score-value');
const phaseValue = document.getElementById('phase-value');
const phaseScreenText = document.getElementById('phase-screen-text');

const themeToggleBtn = document.getElementById('theme-toggle');
const audioToggleBtn = document.getElementById('audio-toggle');
const settingsToggleBtn = document.getElementById('settings-toggle');
const settingsModal = document.getElementById('settings-modal');
const closeSettingsBtn = document.getElementById('close-settings-btn');
const resetProgressBtn = document.getElementById('reset-progress-btn');
const changeNameBtn = document.getElementById('change-name-btn');
const difficultySelect = document.getElementById('difficulty-select');
const feedbackMessage = document.getElementById('feedback-message'); 

// Elementos de Desempenho
const performanceBtn = document.getElementById('performance-btn');
const performanceModal = document.getElementById('performance-modal');
const closePerformanceBtn = document.getElementById('close-performance-btn');
const dashboardStats = document.getElementById('dashboard-stats');
const historyFilterSelect = document.getElementById('history-filter');

// Elementos de Som
const soundBtn = document.getElementById('sound-btn');
const soundModal = document.getElementById('sound-modal');
const closeSoundBtn = document.getElementById('close-sound-btn');

const inputVolInstrumental = document.getElementById('vol-instrumental');
const inputVolSpeech = document.getElementById('vol-speech');
const inputVolSuccess = document.getElementById('vol-success');
const inputVolInstructions = document.getElementById('vol-instructions'); // NOVO ELEMENTO

const valInstrumental = document.getElementById('val-instrumental');
const valSpeech = document.getElementById('val-speech');
const valSuccess = document.getElementById('val-success');
const valInstructions = document.getElementById('val-instructions'); // NOVO ELEMENTO

const targetDisplay = document.getElementById('thought-bubble');
const maxCharacter = document.getElementById('max-character');
const backpack = document.getElementById('backpack');
const optionsSection = document.getElementById('options-section');

let currentCorrectOption = 0; 
difficultySelect.value = currentDifficulty;

// 4. INICIALIZAÇÃO E EVENTOS DE SOM
inputVolInstrumental.value = volInstrumental; valInstrumental.innerText = volInstrumental + "%";
inputVolSpeech.value = volSpeech; valSpeech.innerText = volSpeech + "%";
inputVolSuccess.value = volSuccess; valSuccess.innerText = volSuccess + "%";
inputVolInstructions.value = volInstructions; valInstructions.innerText = volInstructions + "%"; // ATUALIZA A TELA

inputVolInstrumental.addEventListener('input', (e) => {
    volInstrumental = e.target.value;
    valInstrumental.innerText = volInstrumental + "%";
    localStorage.setItem('maxVolInstrumental', volInstrumental);
    updateAmbientVolume(); 
});

inputVolSpeech.addEventListener('input', (e) => {
    volSpeech = e.target.value;
    valSpeech.innerText = volSpeech + "%";
    localStorage.setItem('maxVolSpeech', volSpeech);
});

inputVolSuccess.addEventListener('input', (e) => {
    volSuccess = e.target.value;
    valSuccess.innerText = volSuccess + "%";
    localStorage.setItem('maxVolSuccess', volSuccess);
});

// EVENTO DO NOVO SLIDER
inputVolInstructions.addEventListener('input', (e) => {
    volInstructions = e.target.value;
    valInstructions.innerText = volInstructions + "%";
    localStorage.setItem('maxVolInstructions', volInstructions);
});

soundBtn.addEventListener('click', () => {
    settingsModal.classList.add('hidden'); 
    soundModal.classList.remove('hidden'); 
});

closeSoundBtn.addEventListener('click', () => {
    soundModal.classList.add('hidden');
    settingsModal.classList.remove('hidden'); 
});

// 5. MOTOR DE ÁUDIO E AMBIÊNCIA CALMA (WEB AUDIO API)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let ambientGainNode = audioCtx.createGain();
ambientGainNode.connect(audioCtx.destination);
let ambientOscillators = [];

function updateAmbientVolume() {
    if (isAudioMuted) {
        ambientGainNode.gain.setTargetAtTime(0, audioCtx.currentTime, 0.1);
    } else {
        const targetVol = (volInstrumental / 100) * 0.15; 
        ambientGainNode.gain.setTargetAtTime(targetVol, audioCtx.currentTime, 0.1);
    }
}

function startAmbientMusic() {
    if (ambientOscillators.length > 0) return; 
    
    const freqs = [130.81, 164.81, 196.00, 246.94]; 
    
    freqs.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const lfo = audioCtx.createOscillator(); 
        const lfoGain = audioCtx.createGain();
        const oscGain = audioCtx.createGain();
        
        osc.type = 'sine'; 
        osc.frequency.value = freq;
        
        lfo.type = 'sine';
        lfo.frequency.value = 0.05 + (i * 0.01); 
        
        lfoGain.gain.value = 0.5; 
        lfo.connect(lfoGain);
        lfoGain.connect(oscGain.gain);
        
        oscGain.gain.value = 0.5; 
        
        osc.connect(oscGain);
        oscGain.connect(ambientGainNode);
        
        osc.start();
        lfo.start();
        ambientOscillators.push({osc, lfo});
    });

    updateAmbientVolume();
}

function playSuccessSound() {
    if (isAudioMuted || volSuccess == 0) return; 
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.type = 'sine'; 
    oscillator.frequency.setValueAtTime(440, audioCtx.currentTime); 
    oscillator.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.1); 
    
    const targetSuccessVol = 0.2 * (volSuccess / 100);

    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(targetSuccessVol, audioCtx.currentTime + 0.05); 
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.5);
}

function speakWord(index) {
    if (isAudioMuted || volSpeech == 0) return;
    const textToSpeak = document.getElementById('label-' + index).innerText;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'pt-BR'; 
    utterance.rate = 0.8; 
    utterance.volume = (volSpeech / 100); 
    window.speechSynthesis.speak(utterance);
}

// MUDANÇA GLOBAL DE ÁUDIO
audioToggleBtn.addEventListener('click', () => {
    isAudioMuted = !isAudioMuted;
    audioToggleBtn.innerText = isAudioMuted ? '🔇' : '🔊';
    if(isAudioMuted) {
        window.speechSynthesis.cancel(); 
    }
    updateAmbientVolume();
});


// 6. EVENTOS DE INTERFACE E DESEMPENHO
themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    themeToggleBtn.innerText = document.body.classList.contains('dark-theme') ? '🌙' : '☀️';
});

settingsToggleBtn.addEventListener('click', () => settingsModal.classList.remove('hidden'));
closeSettingsBtn.addEventListener('click', () => settingsModal.classList.add('hidden'));

// Modal de Desempenho
performanceBtn.addEventListener('click', () => {
    renderDashboard();
    settingsModal.classList.add('hidden'); 
    performanceModal.classList.remove('hidden'); 
});

closePerformanceBtn.addEventListener('click', () => {
    performanceModal.classList.add('hidden');
    settingsModal.classList.remove('hidden'); 
});

historyFilterSelect.addEventListener('change', renderDashboard);

function renderDashboard() {
    dashboardStats.innerHTML = '';
    const filterVal = historyFilterSelect.value;
    const now = new Date();

    const filteredHistory = playHistory.filter(record => {
        const recordDate = new Date(record.date);
        if (filterVal === 'day') {
            return recordDate.toDateString() === now.toDateString();
        } else if (filterVal === 'week') {
            const diffTime = Math.abs(now - recordDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays <= 7;
        } else if (filterVal === 'month') {
            return recordDate.getMonth() === now.getMonth() && recordDate.getFullYear() === now.getFullYear();
        } else if (filterVal === 'year') {
            return recordDate.getFullYear() === now.getFullYear();
        }
        return true; 
    });

    if (filteredHistory.length === 0) {
        dashboardStats.innerHTML = '<p style="font-size: 1.5rem; text-align: center; margin-top: 20px;">Nenhum dado encontrado para o período selecionado.</p>';
        return;
    }

    const groupedByPlayer = {};
    filteredHistory.forEach(record => {
        if (!groupedByPlayer[record.playerName]) groupedByPlayer[record.playerName] = [];
        groupedByPlayer[record.playerName].push(record);
    });

    const diffNames = { easy: "Fácil", medium: "Médio", hard: "Difícil" };

    for (const player in groupedByPlayer) {
        const playerDiv = document.createElement('div');
        playerDiv.className = 'player-group';
        
        const title = document.createElement('h3');
        title.className = 'player-name-title';
        title.innerHTML = `👤 Jogador: ${player}`;
        playerDiv.appendChild(title);

        const tableWrapper = document.createElement('div');
        tableWrapper.className = 'table-responsive';

        let tableHTML = `
            <table class="history-table">
                <thead>
                    <tr>
                        <th>Data e Hora</th>
                        <th>Fase</th>
                        <th>Alvo</th>
                        <th>Tempo (s)</th>
                        <th>Tentativas</th>
                        <th>Erros</th>
                    </tr>
                </thead>
                <tbody>
        `;

        const playerRecords = groupedByPlayer[player];
        for (let i = playerRecords.length - 1; i >= 0; i--) {
            const row = playerRecords[i];
            const dateObj = new Date(row.date);
            const formattedDate = dateObj.toLocaleDateString('pt-BR') + ' às ' + dateObj.toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'});
            
            const errClass = row.mistakes === 0 ? 'cell-success' : 'cell-error';
            const diffName = diffNames[row.difficulty] || "Fácil";
            const levelText = row.level ? ` - Nível ${row.level}` : '';

            tableHTML += `
                <tr>
                    <td>${formattedDate}</td>
                    <td>Fase ${row.phase}${levelText} (${diffName})</td>
                    <td>${row.target}</td>
                    <td>${row.timeSpent}s</td>
                    <td>${row.attempts}</td>
                    <td class="${errClass}">${row.mistakes}</td>
                </tr>
            `;
        }

        tableHTML += `</tbody></table>`;
        tableWrapper.innerHTML = tableHTML;
        playerDiv.appendChild(tableWrapper);
        dashboardStats.appendChild(playerDiv);
    }
}

difficultySelect.addEventListener('change', (e) => {
    currentDifficulty = e.target.value;
    localStorage.setItem('maxDifficulty', currentDifficulty);
    if(!gameContainer.classList.contains('hidden')) loadLevel(); 
});

resetProgressBtn.addEventListener('click', () => {
    if(confirm('Tem certeza que deseja recomeçar a jornada e APAGAR O HISTÓRICO do zero?')) {
        localStorage.removeItem('maxProgresso');
        localStorage.removeItem('maxScore');
        localStorage.removeItem('maxPlayHistory'); 
        currentLevelIndex = 0;
        currentScore = 0;
        playHistory = [];
        scoreValue.innerText = currentScore;
        phaseValue.innerText = "1";
        
        alert('Progresso e Desempenho zerados! Divirta-se recomeçando.');
        settingsModal.classList.add('hidden');
        if(!gameContainer.classList.contains('hidden')) loadLevel();
    }
});

changeNameBtn.addEventListener('click', () => {
    localStorage.removeItem('maxPlayerName');
    playerNameInput.value = '';
    alert('Seu nome foi removido. Ao entrar no jogo novamente, você poderá digitar um novo!');
    settingsModal.classList.add('hidden');
    
    if(!gameContainer.classList.contains('hidden')) {
        gameContainer.classList.add('fade-out');
        setTimeout(() => {
            gameContainer.classList.add('hidden');
            nameScreen.classList.remove('hidden');
            setTimeout(() => nameScreen.classList.remove('fade-out'), 50);
            playerNameInput.focus();
        }, 1000);
    }
});


// 7. FLUXO DE TELAS (INÍCIO -> INSTRUÇÕES -> NOME -> JOGO)
startButton.addEventListener('click', () => {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    startAmbientMusic(); 

    startScreen.classList.add('fade-out');
    setTimeout(() => {
        startScreen.classList.add('hidden');
        instructionsScreen.classList.remove('hidden');
        setTimeout(() => instructionsScreen.classList.remove('fade-out'), 50);
    }, 1000); 
});

// AQUI ESTÁ A IMPLEMENTAÇÃO DO NOVO CONTROLE DE VOZ DAS INSTRUÇÕES
readInstructionsBtn.addEventListener('click', () => {
    if (isAudioMuted || volInstructions == 0) return; // Agora respeita a variável certa (volInstructions)
    
    window.speechSynthesis.cancel(); 
    
    const textToSpeak = instructionsText.innerText; 
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'pt-BR'; 
    utterance.rate = 0.8; 
    utterance.volume = (volInstructions / 100); // Usa o volume escolhido no painel de configurações
    
    window.speechSynthesis.speak(utterance);
});

continueToNameBtn.addEventListener('click', () => {
    window.speechSynthesis.cancel(); 

    instructionsScreen.classList.add('fade-out');
    setTimeout(() => {
        instructionsScreen.classList.add('hidden');
        nameScreen.classList.remove('hidden');
        setTimeout(() => nameScreen.classList.remove('fade-out'), 50);
        
        nomeSalvo = localStorage.getItem('maxPlayerName');
        if(nomeSalvo) playerNameInput.value = nomeSalvo;
        playerNameInput.focus();
    }, 1000);
});

continueButton.addEventListener('click', () => {
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const playerName = playerNameInput.value.trim() || 'Amiguinho';
    localStorage.setItem('maxPlayerName', playerName);
    greetingName.innerText = playerName;
    scoreValue.innerText = currentScore;
    
    nameScreen.classList.add('fade-out');
    setTimeout(() => {
        nameScreen.classList.add('hidden');
        gameContainer.classList.remove('hidden');
        loadLevel(); 
    }, 1000);
});


// 8. FUNCIONAMENTO DO JOGO
function animateToBackpack(element) {
    const elRect = element.getBoundingClientRect();
    const bpRect = backpack.getBoundingClientRect();
    const deltaX = (bpRect.left + bpRect.width/2) - (elRect.left + elRect.width/2);
    const deltaY = (bpRect.top + bpRect.height/2) - (elRect.top + elRect.height/2);

    element.style.transition = 'transform 1s cubic-bezier(0.25, 1, 0.5, 1), opacity 1s ease';
    element.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(0.2)`;
    element.style.opacity = '0';
}

function loadLevel() {
    isProcessing = false;
    levelStartTime = Date.now(); 
    
    const phase = Math.floor(currentLevelIndex / 4) + 1;
    phaseValue.innerText = phase;
    
    const levelData = levels[currentLevelIndex];
    targetDisplay.innerText = levelData.target;
    
    let numOptions = 2;
    if (currentDifficulty === 'medium') numOptions = 3;
    if (currentDifficulty === 'hard') numOptions = 4;

    optionsSection.className = `difficulty-${currentDifficulty}`; 
    currentCorrectOption = Math.floor(Math.random() * numOptions);

    let availableDistractors = levels
        .map(l => ({ emoji: l.target, name: l.targetName }))
        .filter(d => d.emoji !== levelData.target);
    
    availableDistractors.push({ emoji: levelData.distractor, name: levelData.distractorName });
    availableDistractors.sort(() => Math.random() - 0.5); 

    let currentOptions = new Array(numOptions).fill(null);
    currentOptions[currentCorrectOption] = { emoji: levelData.target, name: levelData.targetName };

    let distractorIndex = 0;
    for (let i = 0; i < numOptions; i++) {
        if (i === currentCorrectOption) continue;
        while (currentOptions.some(opt => opt && opt.emoji === availableDistractors[distractorIndex].emoji)) {
            distractorIndex++;
        }
        currentOptions[i] = availableDistractors[distractorIndex];
        distractorIndex++;
    }

    if (!performanceStats[currentLevelIndex]) {
        performanceStats[currentLevelIndex] = { attempts: 0, mistakes: 0 };
    } else {
        performanceStats[currentLevelIndex].attempts = 0;
        performanceStats[currentLevelIndex].mistakes = 0;
    }

    for (let i = 0; i < 4; i++) {
        const container = document.getElementById(`container-${i}`);
        const optionBox = document.getElementById(`option-${i}`);
        
        optionBox.style.transform = '';
        optionBox.style.opacity = '';
        optionBox.style.transition = 'transform 0.2s, background-color 0.8s';
        optionBox.classList.remove('shake-animation');

        if (i < numOptions) {
            container.classList.remove('hidden');
            optionBox.innerText = currentOptions[i].emoji;
            document.getElementById(`label-${i}`).innerText = currentOptions[i].name;
        } else {
            container.classList.add('hidden');
        }
    }

    maxCharacter.classList.remove('jump-animation');
    setTimeout(() => gameContainer.classList.remove('fade-out'), 50);
}

function checkAnswer(selectedIndex) {
    if (isProcessing) return; 

    if (!performanceStats[currentLevelIndex]) {
        performanceStats[currentLevelIndex] = { attempts: 0, mistakes: 0 };
    }

    performanceStats[currentLevelIndex].attempts++;

    const clickedElement = document.getElementById('option-' + selectedIndex);

    if (selectedIndex === currentCorrectOption) {
        isProcessing = true;
        
        const timeInSeconds = Math.floor((Date.now() - levelStartTime) / 1000);
        const phaseNum = Math.floor(currentLevelIndex / 4) + 1;
        const levelNum = (currentLevelIndex % 4) + 1; 

        playHistory.push({
            id: Date.now(),
            date: new Date().toISOString(),
            playerName: greetingName.innerText || 'Amiguinho',
            phase: phaseNum,
            level: levelNum, 
            difficulty: currentDifficulty, 
            target: levels[currentLevelIndex].targetName,
            timeSpent: timeInSeconds,
            attempts: performanceStats[currentLevelIndex].attempts,
            mistakes: performanceStats[currentLevelIndex].mistakes
        });

        localStorage.setItem('maxPlayHistory', JSON.stringify(playHistory));
        
        currentScore += 10;
        scoreValue.innerText = currentScore;
        localStorage.setItem('maxScore', currentScore);
        
        scoreValue.style.transform = "scale(1.5)";
        setTimeout(() => scoreValue.style.transform = "scale(1)", 300);

        feedbackMessage.innerText = "Parabéns, você acertou!";
        feedbackMessage.className = "feedback-success feedback-show";

        playSuccessSound();
        maxCharacter.classList.add('jump-animation');
        
        confetti({ 
            particleCount: 100, spread: 70, origin: { y: 0.6 },
            colors: ['#FFD700', '#87CEEB', '#98FB98'] 
        });

        animateToBackpack(clickedElement);
        
        setTimeout(() => {
            feedbackMessage.classList.remove('feedback-show'); 

            let previousPhase = Math.floor(currentLevelIndex / 4) + 1;
            currentLevelIndex++;
            localStorage.setItem('maxProgresso', currentLevelIndex);
            let nextPhase = Math.floor(currentLevelIndex / 4) + 1;
            
            gameContainer.classList.add('fade-out'); 
            
            setTimeout(() => {
                if (currentLevelIndex >= levels.length) {
                    currentLevelIndex = 0; currentScore = 0; 
                    localStorage.setItem('maxProgresso', 0); 
                    localStorage.setItem('maxScore', 0);
                    scoreValue.innerText = currentScore; nextPhase = 1;
                }
                
                if (nextPhase > previousPhase && currentLevelIndex !== 0) {
                    gameContainer.classList.add('hidden');
                    phaseScreenText.innerText = "Fase " + nextPhase;
                    
                    phaseScreen.classList.remove('hidden');
                    setTimeout(() => phaseScreen.classList.remove('fade-out'), 50);

                    setTimeout(() => {
                        phaseScreen.classList.add('fade-out');
                        setTimeout(() => {
                            phaseScreen.classList.add('hidden');
                            gameContainer.classList.remove('hidden');
                            loadLevel();
                        }, 1000);
                    }, 2500); 

                } else {
                    loadLevel(); 
                }
            }, 1000); 
            
        }, 2000); 

    } else {
        isProcessing = true; 
        
        performanceStats[currentLevelIndex].mistakes++;
        clickedElement.classList.add('shake-animation');
        
        feedbackMessage.innerText = "Ops, vamos tentar novamente?";
        feedbackMessage.className = "feedback-error feedback-show";

        setTimeout(() => {
            clickedElement.classList.remove('shake-animation');
            feedbackMessage.classList.remove('feedback-show');
            isProcessing = false; 
        }, 1500);
    }
}