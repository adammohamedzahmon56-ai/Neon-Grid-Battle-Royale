let game = {
    isAI: false,
    target: 3,
    p1Name: "",
    p2Name: "",
    scoreO: 0,
    scoreX: 0,
    board: ["","","","","","","","",""],
    turn: "O",
    active: true
};

function showScreen(id) {
    document.querySelectorAll('.container > div').forEach(div => div.classList.add('hidden'));
    document.getElementById('scr-' + id).classList.remove('hidden');
}

function startFlow(ai) {
    game.isAI = ai;
    showScreen('rounds');
    if(ai) document.getElementById('p2-group').classList.add('hidden');
    else document.getElementById('p2-group').classList.remove('hidden');
}

function setTarget(n) {
    game.target = n;
    showScreen('names');
}

function initGame() {
    game.p1Name = document.getElementById('p1-in').value || "Player 1";
    game.p2Name = game.isAI ? "Smart AI" : (document.getElementById('p2-in').value || "Player 2");

    
    localStorage.setItem('neon_p1', game.p1Name);
    localStorage.setItem('neon_p2', game.p2Name);

    document.getElementById('display-o-name').innerText = game.p1Name;
    document.getElementById('display-x-name').innerText = game.p2Name;
    document.getElementById('target-info').innerText = `First to ${game.target} wins the match`;

    showScreen('game');
}

const cells = document.querySelectorAll('.cell');
cells.forEach(cell => cell.addEventListener('click', () => {
    const i = cell.dataset.i;
    if (game.board[i] !== "" || !game.active || (game.isAI && game.turn === "X")) return;

    makeMove(i);

    if (game.active && game.isAI && game.turn === "X") {
        setTimeout(aiMove, 600);
    }
}));

function makeMove(i) {
    game.board[i] = game.turn;
    cells[i].innerText = game.turn;
    cells[i].classList.add(game.turn.toLowerCase());

    if (checkStatus()) return;

    game.turn = game.turn === "O" ? "X" : "O";
}

function checkStatus() {
    const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    let win = wins.find(c => game.board[c[0]] && game.board[c[0]] === game.board[c[1]] && game.board[c[0]] === game.board[c[2]]);

    if (win) {
        game.turn === "O" ? game.scoreO++ : game.scoreX++;
        updateUI();
        resetRound();
        return true;
    }

    if (!game.board.includes("")) {
        resetRound();
        return true;
    }
    return false;
}

function updateUI() {
    document.getElementById('score-o').innerText = game.scoreO;
    document.getElementById('score-x').innerText = game.scoreX;

    if (game.scoreO >= game.target || game.scoreX >= game.target) {
        game.active = false;
        const winner = game.scoreO >= game.target ? game.p1Name : game.p2Name;
        document.getElementById('winner-msg').innerText = `Winner is ${winner}!`;
        document.getElementById('win-modal').style.display = 'flex';
    }
}

function resetRound() {
    game.active = false;
    setTimeout(() => {
        game.board = ["","","","","","","","",""];
        cells.forEach(c => { c.innerText = ""; c.classList.remove('x', 'o'); });
        game.turn = "O";
        game.active = true;
    }, 800);
}


function aiMove() {
    const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    
    const findPriorityMove = (p) => {
        for (let combo of wins) {
            let vals = [game.board[combo[0]], game.board[combo[1]], game.board[combo[2]]];
            if (vals.filter(v => v === p).length === 2 && vals.includes("")) {
                return combo[vals.indexOf("")];
            }
        }
        return null;
    };

    
    let move = findPriorityMove("X");
    
    if (move === null) move = findPriorityMove("O");
    
    if (move === null && game.board[4] === "") move = 4;
    
    if (move === null) {
        let empty = game.board.map((v, i) => v === "" ? i : null).filter(v => v !== null);
        move = empty[Math.floor(Math.random() * empty.length)];
    }

    if (move !== null) makeMove(move);
}