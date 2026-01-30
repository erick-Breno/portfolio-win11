document.addEventListener("DOMContentLoaded", () => {
  if (window.innerWidth < 768) {
    
    // Tela menor - redireciona para Android
    window.location.href = "Android.html";
  } else {
    // Tela maior - exibe Windows 11
    window.portfolioInstance = new Windows11Portfolio();
  }
});

class Windows11Portfolio {
  constructor() {
    // Window Management
    this.windows = new Map()
    this.zIndex = 100 // Reduzir de 200 para 100
    this.activeApp = null

    // Drag & Drop
    this.draggedWindow = null
    this.dragOffset = { x: 0, y: 0 }

    // UI State
    this.isStartMenuOpen = false
    this.isNotificationPanelOpen = false

    // App-specific State
    this.browserHistory = []
    this.browserHistoryIndex = -1

    // Settings & Data
    this.settings = this.loadSettings()
    this.bookmarks = this.loadBookmarks()

    // Calculator State
    this.calc = {
      display: "0",
      operator: null,
      previousValue: null,
      waitingForOperand: false,
      history: "",
    }

    // Minesweeper State
    this.minesweeper = {
      board: [],
      rows: 9,
      cols: 9,
      mines: 10,
      gameStarted: false,
      gameOver: false,
      gameWon: false,
      timer: 0,
      timerInterval: null,
      flagsUsed: 0,
    }

    // Shooter Game State
    this.shooter = {
      player: { x: 50, y: 360, health: 100 },
      enemies: [],
      bullets: [],
      score: 0,
      gameRunning: false,
      gameLoop: null,
      keys: {},
      enemySpawnTimer: 0,
      canvas: null,
      ctx: null,
    }

    this.init()
  }

showTaskManager() {
  this.openWindow("taskmanager");
  this.updateTaskList();
  this.initPerformanceCharts();
}

// Inicializa Chart.js e dados de CPU/RAM
initPerformanceCharts() {
  if (this.cpuChart && this.ramChart) return;

  const cpuCtx = document.getElementById("cpuChart");
  const ramCtx = document.getElementById("ramChart");
  if (!cpuCtx || !ramCtx) return;

  this.cpuData = Array(20).fill(0);
  this.ramData = Array(20).fill(0);

  this.cpuChart = new Chart(cpuCtx, {
    type: "line",
    data: {
      labels: Array(20).fill(""),
      datasets: [{
        label: "CPU (%)",
        data: this.cpuData,
        borderColor: "#0078d4",
        backgroundColor: "rgba(0,120,212,0.3)",
        fill: true,
        tension: 0.3,
      }]
    },
    options: { scales: { y: { min: 0, max: 100 } }, animation: false, responsive: true }
  });

  this.ramChart = new Chart(ramCtx, {
    type: "line",
    data: {
      labels: Array(20).fill(""),
      datasets: [{
        label: "Memória (%)",
        data: this.ramData,
        borderColor: "#107c10",
        backgroundColor: "rgba(16,124,16,0.3)",
        fill: true,
        tension: 0.3,
      }]
    },
    options: { scales: { y: { min: 0, max: 100 } }, animation: false, responsive: true }
  });

  // Atualização simulada
  if (this.performanceInterval) clearInterval(this.performanceInterval);
  this.performanceInterval = setInterval(() => this.updatePerformanceData(), 1500);
}

updatePerformanceData() {
  const cpuUsage = Math.floor(Math.random() * 70 + 20); // Simulação
  const ramUsage = Math.floor(Math.random() * 50 + 30); // Simulação
  
  this.cpuData.push(cpuUsage);
  this.cpuData.shift();
  this.ramData.push(ramUsage);
  this.ramData.shift();

  this.cpuChart.update();
  this.ramChart.update();
}

// Atualiza a lista de apps em execução
updateTaskList() {
  const container = document.getElementById("task-list");
  if (!container) return;

  const windows = Array.from(this.windows.keys());
  if (windows.length === 0) {
    container.innerHTML = "<p>Nenhum aplicativo em execução.</p>";
    return;
  }

  container.innerHTML = "";
  windows.forEach(appId => {
    const div = document.createElement("div");
    div.className = "task-item";
    const appName = document.querySelector(`[data-app='${appId}'] span`)?.textContent || appId;
    div.innerHTML = `
      <span>${appName}</span>
      <button onclick="window.portfolioInstance?.closeWindow('${appId}')">Encerrar</button>
    `;
    container.appendChild(div);
  });
}

// ========================================
// TASKBAR SEARCH
// ========================================

setupTaskbarSearch() {
    const searchInput = document.querySelector('.taskbar-left .search-container input');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        this.handleTaskbarSearch(e.target.value);
    });

    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            this.executeTaskbarSearch(e.target.value);
        }
    });

    searchInput.addEventListener('focus', () => {
        this.showSearchResults();
    });

    searchInput.addEventListener('blur', () => {
        setTimeout(() => this.hideSearchResults(), 200);
    });
}

handleTaskbarSearch(query) {
    if (!query.trim()) {
        this.hideSearchResults();
        return;
    }

    const results = this.searchApps(query);
    this.displaySearchResults(results);
}

searchApps(query) {
    const q = query.toLowerCase();
    const apps = [
        { id: 'about', name: 'Sobre Mim', icon: 'fa-user', description: 'Informações sobre Erick Breno' },
        { id: 'skills', name: 'Habilidades', icon: 'fa-code', description: 'Habilidades técnicas e experiência' },
        { id: 'certificates', name: 'Certificados', icon: 'fa-certificate', description: 'Certificações profissionais' },
        { id: 'projects', name: 'Projetos', icon: 'fa-briefcase', description: 'Portfólio de projetos' },
        { id: 'contact', name: 'Contato', icon: 'fa-envelope', description: 'Entre em contato' },
        { id: 'calculator', name: 'Calculadora', icon: 'fa-calculator', description: 'Calculadora científica' },
        { id: 'notepad', name: 'Bloco de Notas', icon: 'fa-sticky-note', description: 'Editor de texto' },
        { id: 'browser', name: 'Navegador', icon: 'fa-globe', description: 'Navegador web' },
        { id: 'minesweeper', name: 'Campo Minado', icon: 'fa-bomb', description: 'Jogo Campo Minado' },
        { id: 'shooter', name: 'Metal Guns', icon: 'fa-crosshairs', description: 'Jogo de tiro' },
        { id: 'settings', name: 'Configurações', icon: 'fa-cog', description: 'Configurações do sistema' }
    ];

    return apps.filter(app => 
        app.name.toLowerCase().includes(q) || 
        app.description.toLowerCase().includes(q)
    ).slice(0, 5);
}

displaySearchResults(results) {
    let resultsContainer = document.getElementById('search-results');
    
    if (!resultsContainer) {
        resultsContainer = document.createElement('div');
        resultsContainer.id = 'search-results';
        resultsContainer.className = 'search-results-panel';
        document.querySelector('.search-container').appendChild(resultsContainer);
    }

    if (results.length === 0) {
        resultsContainer.innerHTML = '<div class="search-no-results">Nenhum resultado encontrado</div>';
    } else {
        resultsContainer.innerHTML = results.map(app => `
            <div class="search-result-item" data-app="${app.id}">
                <i class="fas ${app.icon}"></i>
                <div class="search-result-info">
                    <h4>${app.name}</h4>
                    <p>${app.description}</p>
                </div>
            </div>
        `).join('');

        // Adicionar eventos de clique
        resultsContainer.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', () => {
                this.openWindow(item.dataset.app);
                this.hideSearchResults();
                document.querySelector('.taskbar-left .search-container input').value = '';
            });
        });
    }

    resultsContainer.style.display = 'block';
}

showSearchResults() {
    const resultsContainer = document.getElementById('search-results');
    if (resultsContainer && resultsContainer.innerHTML.trim()) {
        resultsContainer.style.display = 'block';
    }
}

hideSearchResults() {
    const resultsContainer = document.getElementById('search-results');
    if (resultsContainer) {
        resultsContainer.style.display = 'none';
    }
}

executeTaskbarSearch(query) {
    const results = this.searchApps(query);
    if (results.length > 0) {
        this.openWindow(results[0].id);
        this.hideSearchResults();
        document.querySelector('.taskbar-left .search-container input').value = '';
    }
}

  

  init() {
    this.setupEventListeners()
    this.setupTaskbarSearch(); 
    this.applySettings()
    this.updateClock()
    this.showWelcomeNotification()
    this.detectSystemSpecs()
    this.updateBookmarksList()
    setInterval(() => this.updateClock(), 1000)

  }

  setupEventListeners() {
    document.querySelectorAll(".desktop-icon, .start-app").forEach((icon) => {
      const appId = icon.dataset.app
      icon.addEventListener("click", () => {
        this.openWindow(appId)
        if (icon.classList.contains("start-app")) this.closeStartMenu()
      })
    // Dentro do constructor() ou de setupEventListeners()
    if (window.emailjs && typeof window.emailjs.init === 'function') {
      window.emailjs.init('y1U99Kd1N_jNMEQWb');
    }

    const form = document.getElementById('contactForm');
    if (form) {
      form.addEventListener('submit', (e) => this.handleContactForm(e));
}

    })

    // --- Taskbar and Panels ---
    document.getElementById("startButton").addEventListener("click", () => this.toggleStartMenu())
    document.getElementById("notificationIcon").addEventListener("click", () => this.toggleNotificationPanel())
    document.querySelector(".clear-notifications").addEventListener("click", () => this.clearNotifications())

    // --- Global Click Listener for closing menus ---
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".start-menu") && !e.target.closest(".start-button")) this.closeStartMenu()
      if (!e.target.closest(".notification-panel") && !e.target.closest(".notification-icon"))
        this.closeNotificationPanel()
      if (!e.target.closest(".power-menu-overlay") && !e.target.closest(".power-button")) this.closePowerMenu()
    })

    // --- Window Interaction (Delegated) ---
    document.addEventListener("mousedown", (e) => {
      const windowEl = e.target.closest(".window")
      if (windowEl) {
        this.focusWindow(windowEl.dataset.app)
        if (e.target.closest(".window-header") && !e.target.closest(".control-btn")) {
          this.startDragging(windowEl, e)
        }
      }
    })

    document.addEventListener("click", (e) => {
      const controlBtn = e.target.closest(".control-btn")
      if (controlBtn) {
        const windowEl = controlBtn.closest(".window")
        const appId = windowEl.dataset.app
        if (controlBtn.classList.contains("close")) this.closeWindow(appId)
        else if (controlBtn.classList.contains("minimize")) this.minimizeWindow(appId)
        else if (controlBtn.classList.contains("maximize")) this.maximizeWindow(appId)
      }
    })

    document.addEventListener("mousemove", (e) => this.dragWindow(e))
    document.addEventListener("mouseup", () => this.stopDragging())

    // --- App-Specific Event Listeners ---
    this.setupCalculatorListeners()
    this.setupNotepadListeners()
    this.setupBrowserListeners()
    this.setupSettingsListeners()

    // --- Other Listeners ---
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => this.filterProjects(e.currentTarget.dataset.filter))
    })
    document.getElementById("startMenuSearch").addEventListener("input", (e) => this.searchStartMenu(e.target.value))
    const cf = document.getElementById('contactForm');
    if (cf) {
      cf.addEventListener('submit', e => this.handleContactForm(e));
    }
    document.addEventListener("keydown", (e) => this.handleKeyboardShortcuts(e))
  }

  // 3. WINDOW MANAGEMENT
  //==================================================
  openWindow(appId) {
    if (!appId) return

    if (this.windows.has(appId)) {
      this.focusWindow(appId)
      return
    }

    const windowElement = document.getElementById(`${appId}-window`)
    if (!windowElement) return

    const { x, y, width, height } = this.getNewWindowPosition()
    windowElement.style.left = `${x}px`
    windowElement.style.top = `${y}px`
    windowElement.style.width = `${width}px`
    windowElement.style.height = `${height}px`

    this.windows.set(appId, {
      element: windowElement,
      isMinimized: false,
      isMaximized: false,
      lastPos: { x, y },
      lastSize: { width, height },
    })

    windowElement.classList.add("active")
    this.addToTaskbar(appId)
    this.focusWindow(appId)

    // Run app-specific init logic
    if (this[appId + "Init"]) this[appId + "Init"]()
  }

  closeWindow(appId) {
    const win = this.windows.get(appId)
    if (!win) return

    if (appId === "shooter") {
      this.stopShooterGame()
    }

    win.element.classList.remove("active")
    this.windows.delete(appId)
    this.removeFromTaskbar(appId)
    if (this.activeApp === appId) this.activeApp = null
  }

  minimizeWindow(appId) {
    const win = this.windows.get(appId)
    if (!win) return
    win.isMinimized = true
    win.element.classList.add("minimized")
    this.updateTaskbar()
  }

  maximizeWindow(appId) {
  const win = this.windows.get(appId);
  if (!win) return;
  const el = win.element;

  if (win.isMaximized) {
    el.classList.remove("maximized");

    // Restaura estado "flutuante"
    el.style.position = "absolute";
    el.style.left = `${win.lastPos.x}px`;
    el.style.top = `${win.lastPos.y}px`;
    el.style.width = `${win.lastSize.width}px`;
    el.style.height = `${win.lastSize.height}px`;
  } else {
    // Usa valores reais da tela antes de maximizar
    const rect = el.getBoundingClientRect();
    win.lastPos = { x: rect.left, y: rect.top };
    win.lastSize = { width: rect.width, height: rect.height };

    // Maximiza
    el.classList.add("maximized");
    el.style.position = "fixed";
    el.style.left = "0px";
    el.style.top = "0px";
    el.style.width = "100vw";
    el.style.height = "100vh";
  }

  win.isMaximized = !win.isMaximized;
}



  focusWindow(appId) {
    if (!this.windows.has(appId) || this.activeApp === appId) return

    this.activeApp = appId
    const win = this.windows.get(appId)
    if (win.isMinimized) {
      win.isMinimized = false
      win.element.classList.remove("minimized")
    }
    // Usar z-index que sempre fica acima dos ícones (z-index 10)
    win.element.style.zIndex = Math.max(100, ++this.zIndex)
    this.updateTaskbar()

    // Start shooter game if it's the shooter app
    if (appId === "shooter") {
      setTimeout(() => this.startShooterGame(), 100)
    } else {
      this.stopShooterGame()
    }
  }

  getNewWindowPosition() {
    const count = this.windows.size
    const isMobile = window.innerWidth <= 768
    const width = isMobile ? Math.min(window.innerWidth - 20, 400) : Math.min(900, window.innerWidth - 100)
    const height = isMobile ? Math.min(window.innerHeight - 100, 600) : Math.min(700, window.innerHeight - 150)
    const x = Math.min(100 + count * 40, window.innerWidth - width - 20)
    const y = Math.min(80 + count * 40, window.innerHeight - height - 60)
    return { x, y, width, height }
  }

  startDragging(windowEl, e) {
    const win = this.windows.get(windowEl.dataset.app)
    if (!win || win.isMaximized) return
    this.draggedWindow = windowEl
    const rect = windowEl.getBoundingClientRect()
    this.dragOffset = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    document.body.style.cursor = "move"
  }

  dragWindow(e) {
    if (!this.draggedWindow) return
    this.draggedWindow.style.left = `${e.clientX - this.dragOffset.x}px`
    this.draggedWindow.style.top = `${e.clientY - this.dragOffset.y}px`
  }

  stopDragging() {
    if (this.draggedWindow) {
      const win = this.windows.get(this.draggedWindow.dataset.app)
      if (win) win.lastPos = { x: this.draggedWindow.offsetLeft, y: this.draggedWindow.offsetTop }
      this.draggedWindow = null
      document.body.style.cursor = ""
    }
  }

  handleKeyboardShortcuts(e) {
    if (e.key === "Escape") {
      this.closeStartMenu()
      this.closeNotificationPanel()
      this.closePowerMenu()
    }
    // Atalho Alt + R para o Gerenciador de Tarefas
    if (e.altKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      this.showTaskManager();
    }

  }

  // 4. UI & TASKBAR
  //==================================================
  addToTaskbar(appId) {
    const runningApps = document.getElementById("runningApps")
    if (runningApps.querySelector(`[data-app="${appId}"]`)) return
    const appButton = document.createElement("button")
    appButton.className = "taskbar-app"
    appButton.dataset.app = appId
    const iconEl = document.querySelector(`.desktop-icon[data-app="${appId}"] i`)
    appButton.innerHTML = iconEl ? iconEl.outerHTML : `<i class="fas fa-window-maximize"></i>`
    appButton.addEventListener("click", () => this.focusWindow(appId))
    runningApps.appendChild(appButton)
  }

  removeFromTaskbar(appId) {
    const appButton = document.querySelector(`.taskbar-app[data-app="${appId}"]`)
    if (appButton) appButton.remove()
  }

  updateTaskbar() {
    document.querySelectorAll(".taskbar-app").forEach((btn) => {
      const appId = btn.dataset.app
      const win = this.windows.get(appId)
      const isActive = appId === this.activeApp && win && !win.isMinimized
      btn.classList.toggle("active", isActive)
    })
  }

  toggleStartMenu() {
    this.isStartMenuOpen = !this.isStartMenuOpen
    document.getElementById("startMenu").classList.toggle("active", this.isStartMenuOpen)
    document.getElementById("startButton").classList.toggle("active", this.isStartMenuOpen)
  }

  closeStartMenu() {
    if (this.isStartMenuOpen) this.toggleStartMenu()
  }

  toggleNotificationPanel() {
    this.isNotificationPanelOpen = !this.isNotificationPanelOpen
    document.getElementById("notificationPanel").classList.toggle("active", this.isNotificationPanelOpen)
  }

  closeNotificationPanel() {
    if (this.isNotificationPanelOpen) this.toggleNotificationPanel()
  }

  updateClock() {
    const now = new Date()
    document.querySelector("#clock .time").textContent = now.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    })
    document.querySelector("#clock .date").textContent = now.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  // 5. POWER MANAGEMENT - Fixed
  //==================================================
  showPowerMenu() {
    const overlay = document.getElementById("power-menu-overlay")
    if (overlay) {
      overlay.classList.add("active")
      overlay.style.display = "flex"
    }
  }

  closePowerMenu() {
    const overlay = document.getElementById("power-menu-overlay")
    if (overlay) {
      overlay.classList.remove("active")
      overlay.style.display = "none"
    }
  }

  // Adicionar método para mostrar menu de energia como janela
  showPowerMenuWindow() {
    const powerWindow = document.getElementById("power-menu-window")
    if (powerWindow) {
      powerWindow.classList.add("active")
    }
  }

  closePowerMenuWindow() {
    const powerWindow = document.getElementById("power-menu-window")
    if (powerWindow) {
      powerWindow.classList.remove("active")
    }
  }

  // 6. MINESWEEPER GAME
  //==================================================
  minesweeperInit() {
    this.newMinesweeperGame()
  }

  newMinesweeperGame() {
    const difficulty = document.getElementById("difficulty").value

    switch (difficulty) {
      case "easy":
        this.minesweeper.rows = 9
        this.minesweeper.cols = 9
        this.minesweeper.mines = 10
        break
      case "medium":
        this.minesweeper.rows = 16
        this.minesweeper.cols = 16
        this.minesweeper.mines = 40
        break
      case "hard":
        this.minesweeper.rows = 16
        this.minesweeper.cols = 30
        this.minesweeper.mines = 99
        break
    }

    this.minesweeper.gameStarted = false
    this.minesweeper.gameOver = false
    this.minesweeper.gameWon = false
    this.minesweeper.timer = 0
    this.minesweeper.flagsUsed = 0

    if (this.minesweeper.timerInterval) {
      clearInterval(this.minesweeper.timerInterval)
    }

    this.createMinesweeperBoard()
    this.updateMinesweeperDisplay()
    document.getElementById("gameStatus").className = "fas fa-smile"
  }

  createMinesweeperBoard() {
    const board = document.getElementById("gameBoard")
    board.innerHTML = ""
    board.style.gridTemplateColumns = `repeat(${this.minesweeper.cols}, 1fr)`

    this.minesweeper.board = []

    for (let row = 0; row < this.minesweeper.rows; row++) {
      this.minesweeper.board[row] = []
      for (let col = 0; col < this.minesweeper.cols; col++) {
        const cell = {
          isMine: false,
          isRevealed: false,
          isFlagged: false,
          neighborMines: 0,
        }

        this.minesweeper.board[row][col] = cell

        const cellElement = document.createElement("div")
        cellElement.className = "mine-cell"
        cellElement.dataset.row = row
        cellElement.dataset.col = col

        cellElement.addEventListener("click", (e) => this.handleCellClick(e))
        cellElement.addEventListener("contextmenu", (e) => this.handleCellRightClick(e))

        board.appendChild(cellElement)
      }
    }
  }

  placeMines(excludeRow, excludeCol) {
    let minesPlaced = 0

    while (minesPlaced < this.minesweeper.mines) {
      const row = Math.floor(Math.random() * this.minesweeper.rows)
      const col = Math.floor(Math.random() * this.minesweeper.cols)

      if (!this.minesweeper.board[row][col].isMine && !(row === excludeRow && col === excludeCol)) {
        this.minesweeper.board[row][col].isMine = true
        minesPlaced++
      }
    }

    // Calculate neighbor mines
    for (let row = 0; row < this.minesweeper.rows; row++) {
      for (let col = 0; col < this.minesweeper.cols; col++) {
        if (!this.minesweeper.board[row][col].isMine) {
          this.minesweeper.board[row][col].neighborMines = this.countNeighborMines(row, col)
        }
      }
    }
  }

  countNeighborMines(row, col) {
    let count = 0
    for (let r = row - 1; r <= row + 1; r++) {
      for (let c = col - 1; c <= col + 1; c++) {
        if (
          r >= 0 &&
          r < this.minesweeper.rows &&
          c >= 0 &&
          c < this.minesweeper.cols &&
          this.minesweeper.board[r][c].isMine
        ) {
          count++
        }
      }
    }
    return count
  }

  handleCellClick(e) {
    if (this.minesweeper.gameOver) return

    const row = Number.parseInt(e.target.dataset.row)
    const col = Number.parseInt(e.target.dataset.col)
    const cell = this.minesweeper.board[row][col]

    if (cell.isFlagged || cell.isRevealed) return

    if (!this.minesweeper.gameStarted) {
      this.placeMines(row, col)
      this.minesweeper.gameStarted = true
      this.startTimer()
    }

    this.revealCell(row, col)
    this.checkWinCondition()
  }

  handleCellRightClick(e) {
    e.preventDefault()
    if (this.minesweeper.gameOver) return

    const row = Number.parseInt(e.target.dataset.row)
    const col = Number.parseInt(e.target.dataset.col)
    const cell = this.minesweeper.board[row][col]

    if (cell.isRevealed) return

    if (cell.isFlagged) {
      cell.isFlagged = false
      this.minesweeper.flagsUsed--
      e.target.textContent = ""
      e.target.classList.remove("flagged")
    } else {
      cell.isFlagged = true
      this.minesweeper.flagsUsed++
      e.target.textContent = "🚩"
      e.target.classList.add("flagged")
    }

    this.updateMinesweeperDisplay()
  }

  revealCell(row, col) {
    const cell = this.minesweeper.board[row][col]
    if (cell.isRevealed || cell.isFlagged) return

    cell.isRevealed = true
    const cellElement = document.querySelector(`[data-row="${row}"][data-col="${col}"]`)
    cellElement.classList.add("revealed")

    if (cell.isMine) {
      cellElement.textContent = "💣"
      cellElement.classList.add("mine")
      this.gameOver(false)
      return
    }

    if (cell.neighborMines > 0) {
      cellElement.textContent = cell.neighborMines
      cellElement.classList.add(`number-${cell.neighborMines}`)
    } else {
      // Reveal adjacent cells if no neighboring mines
      for (let r = row - 1; r <= row + 1; r++) {
        for (let c = col - 1; c <= col + 1; c++) {
          if (r >= 0 && r < this.minesweeper.rows && c >= 0 && c < this.minesweeper.cols) {
            this.revealCell(r, c)
          }
        }
      }
    }
  }

  checkWinCondition() {
    let revealedCells = 0
    const totalCells = this.minesweeper.rows * this.minesweeper.cols

    for (let row = 0; row < this.minesweeper.rows; row++) {
      for (let col = 0; col < this.minesweeper.cols; col++) {
        if (this.minesweeper.board[row][col].isRevealed) {
          revealedCells++
        }
      }
    }

    if (revealedCells === totalCells - this.minesweeper.mines) {
      this.gameOver(true)
    }
  }

  gameOver(won) {
    this.minesweeper.gameOver = true
    this.minesweeper.gameWon = won

    if (this.minesweeper.timerInterval) {
      clearInterval(this.minesweeper.timerInterval)
    }

    const gameStatus = document.getElementById("gameStatus")
    if (won) {
      gameStatus.className = "fas fa-grin-stars"
      this.addNotification({
        title: "Campo Minado",
        message: `Parabéns! Você venceu em ${this.minesweeper.timer} segundos!`,
        type: "success",
      })
    } else {
      gameStatus.className = "fas fa-dizzy"
      // Reveal all mines
      for (let row = 0; row < this.minesweeper.rows; row++) {
        for (let col = 0; col < this.minesweeper.cols; col++) {
          const cell = this.minesweeper.board[row][col]
          if (cell.isMine && !cell.isFlagged) {
            const cellElement = document.querySelector(`[data-row="${row}"][data-col="${col}"]`)
            cellElement.textContent = "💣"
            cellElement.classList.add("mine")
          }
        }
      }
    }
  }

  startTimer() {
    this.minesweeper.timerInterval = setInterval(() => {
      this.minesweeper.timer++
      document.getElementById("timer").textContent = this.minesweeper.timer.toString().padStart(3, "0")
    }, 1000)
  }

  updateMinesweeperDisplay() {
    const remainingMines = this.minesweeper.mines - this.minesweeper.flagsUsed
    document.getElementById("mineCount").textContent = remainingMines
    document.getElementById("timer").textContent = this.minesweeper.timer.toString().padStart(3, "0")
  }

  changeDifficulty() {
    this.newMinesweeperGame()
  }

  // 7. APPS & FEATURES LOGIC
  //==================================================

  // --- Skills App ---
  skillsInit() {
    setTimeout(() => {
      this.animateSkillBars()
    }, 300)
  }

  animateSkillBars() {
    document.querySelectorAll(".skill-progress").forEach((bar, i) => {
      setTimeout(() => (bar.style.width = `${bar.dataset.width}%`), i * 50)
    })
  }

  // Dentro da classe Windows11Portfolio
handleContactForm(e) {
  e.preventDefault();

  const form = e.target; // #contactForm
  const submitBtn = form.querySelector('button[type="submit"]');
  const originalHtml = submitBtn ? submitBtn.innerHTML : '';

  if (submitBtn) {
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
    submitBtn.disabled = true;
  }

  if (!window.emailjs || typeof window.emailjs.sendForm !== 'function') {
    alert('Falha ao carregar o EmailJS. Verifique a tag do SDK no index.html.');
    if (submitBtn) {
      submitBtn.innerHTML = originalHtml || '<i class="fas fa-paper-plane"></i> Enviar Mensagem';
      submitBtn.disabled = false;
    }
    return;
  }

  window.emailjs
    .sendForm('service_glfu4ak', 'template_g9boo8j', form)
    .then(() => {
      alert('Mensagem enviada com sucesso!');
      form.reset();
      this.addNotification({ title: 'Mensagem Enviada', message: 'Sua mensagem foi enviada com sucesso!', type: 'success' });
    })
    .catch((error) => {
      console.error('EmailJS error:', error);
      alert('Falha ao enviar a mensagem. Tente novamente mais tarde.');
      this.addNotification({ title: 'Erro no envio', message: 'Não foi possível enviar sua mensagem.', type: 'info' });
    })
    .then(() => {
      if (submitBtn) {
        submitBtn.innerHTML = originalHtml || '<i class="fas fa-paper-plane"></i> Enviar Mensagem';
        submitBtn.disabled = false;
      }
    });
}

  // --- Notifications ---
  addNotification({ title, message, type = "info" }) {
    if (!this.settings.systemNotifications) return
    const list = document.querySelector(".notifications-list")
    const item = document.createElement("div")
    item.className = "notification-item"
    const icon = type === "success" ? "fa-check-circle" : "fa-info-circle"
    item.innerHTML = `<div class="notification-icon"><i class="fas ${icon}"></i></div><div class="notification-content"><h4>${title}</h4><p>${message}</p><span class="notification-time">${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span></div>`
    list.prepend(item)
    if (list.children.length > 5) list.lastChild.remove()
  }

  clearNotifications() {
    document.querySelector(".notifications-list").innerHTML = ""
  }
  showWelcomeNotification() {
    setTimeout(
      () => this.addNotification({ title: "Bem-vindo ao meu Portfolio!", message: "Clique nos ícones para explorar." }),
      1000,
    )
  }

  // --- Projects App ---
  filterProjects(filter) {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b.dataset.filter === filter))
    document.querySelectorAll(".project-card").forEach((p) => {
      p.style.display = filter === "all" || p.dataset.category === filter ? "flex" : "none"
    })
  }

  // --- Search ---
  searchStartMenu(query) {
    const q = query.toLowerCase()
    document.querySelectorAll(".start-app").forEach((app) => {
      const name = app.querySelector("span").textContent.toLowerCase()
      app.style.display = name.includes(q) ? "flex" : "none"
    })
    document.querySelectorAll(".app-category").forEach((cat) => {
      cat.style.display = cat.querySelectorAll('.start-app[style*="flex"]').length > 0 ? "block" : "none"
    })
  }

  // 8. APP-SPECIFIC EVENT LISTENERS SETUP
  //==================================================

  // --- Calculator ---
  setupCalculatorListeners() {
    document.querySelectorAll(".calc-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.textContent
        if (btn.classList.contains("number")) this.calcInputNumber(val)
        else if (btn.classList.contains("operator"))
          this.calcInputOperator(btn.textContent === "×" ? "*" : btn.textContent === "÷" ? "/" : val)
        else if (val === "=") this.calcCalculate()
        else if (val === "C") this.calcClear()
        else if (val === "CE") this.calcClearEntry()
        else if (val === "⌫") this.calcBackspace()
        else if (val === ".") this.calcInputDecimal()
      })
    })
  }

  // --- Notepad ---
  setupNotepadListeners() {
    const editor = document.getElementById("notepadEditor")
    if (editor) {
      editor.addEventListener("input", () => this.notepadUpdateStats())
      this.notepadUpdateStats() // Initial call
    }

    const newBtn = document.querySelector(".notepad-toolbar .fa-file")
    const saveBtn = document.querySelector(".notepad-toolbar .fa-save")
    const openBtn = document.querySelector(".notepad-toolbar .fa-folder-open")
    const fontSelect = document.querySelector(".font-select")
    const boldBtn = document.querySelector(".notepad-toolbar .fa-bold")
    const italicBtn = document.querySelector(".notepad-toolbar .fa-italic")

    if (newBtn && newBtn.parentElement) {
      newBtn.parentElement.addEventListener("click", () => this.notepadNew())
    }
    if (saveBtn && saveBtn.parentElement) {
      saveBtn.parentElement.addEventListener("click", () => this.notepadSave())
    }
    if (openBtn && openBtn.parentElement) {
      openBtn.parentElement.addEventListener("click", () => this.notepadOpen())
    }
    if (fontSelect) {
      fontSelect.addEventListener("change", (e) => this.notepadChangeFontSize(e.target.value))
    }
    if (boldBtn && boldBtn.parentElement) {
      boldBtn.parentElement.addEventListener("click", () => this.notepadToggleBold())
    }
    if (italicBtn && italicBtn.parentElement) {
      italicBtn.parentElement.addEventListener("click", () => this.notepadToggleItalic())
    }
  }

  // --- Browser ---
  setupBrowserListeners() {
    const backBtn = document.getElementById("backBtn")
    const forwardBtn = document.getElementById("forwardBtn")
    const goBtn = document.querySelector(".go-btn")
    const addressBar = document.getElementById("addressBar")
    const bookmarkBtn = document.querySelector(".browser-actions .fa-bookmark")
    const listBtn = document.querySelector(".browser-actions .fa-list")

    if (backBtn) backBtn.addEventListener("click", () => this.browserBack())
    if (forwardBtn) forwardBtn.addEventListener("click", () => this.browserForward())
    if (goBtn) goBtn.addEventListener("click", () => this.browserNavigate())
    if (addressBar) {
      addressBar.addEventListener("keypress", (e) => {
        if (e.key === "Enter") this.browserNavigate()
      })
    }
    if (bookmarkBtn && bookmarkBtn.parentElement) {
      bookmarkBtn.parentElement.addEventListener("click", () => this.addBookmark())
    }
    if (listBtn && listBtn.parentElement) {
      listBtn.parentElement.addEventListener("click", () => this.showBookmarks())
    }

    document.querySelectorAll(".quick-link").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault()
        const onclickAttr = link.getAttribute("onclick")
        if (onclickAttr) {
          const match = onclickAttr.match(/'([^']+)'/)
          if (match) {
            this.browserNavigate(match[1])
          }
        }
      })
    })
  }

  // --- Settings ---
  setupSettingsListeners() {
    document
      .querySelectorAll(".settings-nav .nav-item")
      .forEach((item) =>
        item.addEventListener("click", (e) => this.showSettingsSection(e.currentTarget.dataset.section)),
      )
    document
      .querySelectorAll(".theme-option")
      .forEach((opt) => opt.addEventListener("click", (e) => this.changeTheme(e.currentTarget.dataset.theme)))
    document
      .querySelectorAll(".wallpaper-option")
      .forEach((opt) => opt.addEventListener("click", (e) => this.changeWallpaper(e.currentTarget.dataset.wallpaper)))

    const transparencySlider = document.getElementById("transparencySlider")
    const iconSizeSlider = document.getElementById("iconSizeSlider")
    const animationsToggle = document.getElementById("animationsToggle")
    const autoHideTaskbar = document.getElementById("autoHideTaskbar")
    const reduceAnimations = document.getElementById("reduceAnimations")
    const highContrast = document.getElementById("highContrast")
    const systemNotifications = document.getElementById("systemNotifications")
    const wallpaperUpload = document.getElementById("wallpaperUpload")
    const resetBtn = document.querySelector(".btn-danger")

    if (transparencySlider) {
      transparencySlider.addEventListener("input", (e) => this.changeTransparency(e.target.value))
    }
    if (iconSizeSlider) {
      iconSizeSlider.addEventListener("input", (e) => this.changeIconSize(e.target.value))
    }
    if (animationsToggle) {
      animationsToggle.addEventListener("change", (e) => this.toggleSetting("animations", e.target.checked))
    }
    if (autoHideTaskbar) {
      autoHideTaskbar.addEventListener("change", (e) => this.toggleSetting("autoHideTaskbar", e.target.checked))
    }
    if (reduceAnimations) {
      reduceAnimations.addEventListener("change", (e) => this.toggleSetting("reduceAnimations", e.target.checked))
    }
    if (highContrast) {
      highContrast.addEventListener("change", (e) => this.toggleSetting("highContrast", e.target.checked))
    }
    if (systemNotifications) {
      systemNotifications.addEventListener("change", (e) => this.toggleSetting("systemNotifications", e.target.checked))
    }
    if (wallpaperUpload) {
      wallpaperUpload.addEventListener("change", (e) => this.uploadWallpaper(e.target))
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", () => this.resetAllSettings())
    }
  }

  // 9. APP LOGIC IMPLEMENTATION
  //==================================================

  // --- Calculator Logic ---
  calcUpdateDisplay() {
    const display = document.getElementById("calcDisplay")
    const history = document.getElementById("calcHistory")
    if (display)
      display.textContent =
        this.calc.display.length > 12 ? Number.parseFloat(this.calc.display).toExponential(5) : this.calc.display
    if (history) history.textContent = this.calc.history
  }
  calcInputNumber(num) {
    if (this.calc.waitingForOperand) {
      this.calc.display = num
      this.calc.waitingForOperand = false
    } else {
      this.calc.display = this.calc.display === "0" ? num : this.calc.display + num
    }
    this.calcUpdateDisplay()
  }
  calcInputOperator(op) {
    const val = Number.parseFloat(this.calc.display)
    if (this.calc.previousValue === null) this.calc.previousValue = val
    else if (this.calc.operator) {
      const result = { "+": (a, b) => a + b, "-": (a, b) => a - b, "*": (a, b) => a * b, "/": (a, b) => a / b }[
        this.calc.operator
      ](this.calc.previousValue, val)
      this.calc.display = String(result)
      this.calc.previousValue = result
    }
    this.calc.waitingForOperand = true
    this.calc.operator = op
    this.calc.history = `${this.calc.previousValue} ${op}`
    this.calcUpdateDisplay()
  }
  calcCalculate() {
    if (this.calc.previousValue === null || !this.calc.operator) return
    const val = Number.parseFloat(this.calc.display)
    const result = { "+": (a, b) => a + b, "-": (a, b) => a - b, "*": (a, b) => a * b, "/": (a, b) => a / b }[
      this.calc.operator
    ](this.calc.previousValue, val)
    this.calc.history = `${this.calc.previousValue} ${this.calc.operator} ${val} =`
    this.calc.display = String(result)
    this.calc.previousValue = null
    this.calc.operator = null
    this.calcUpdateDisplay()
  }
  calcClear() {
    this.calc = { display: "0", operator: null, previousValue: null, waitingForOperand: false, history: "" }
    this.calcUpdateDisplay()
  }
  calcClearEntry() {
    this.calc.display = "0"
    this.calcUpdateDisplay()
  }
  calcBackspace() {
    this.calc.display = this.calc.display.slice(0, -1) || "0"
    this.calcUpdateDisplay()
  }
  calcInputDecimal() {
    if (!this.calc.display.includes(".")) this.calc.display += "."
    this.calcUpdateDisplay()
  }

  // --- Notepad Logic ---
  notepadUpdateStats() {
    const editor = document.getElementById("notepadEditor")
    if (!editor) return
    const content = editor.value
    const words = content.trim().split(/\s+/).filter(Boolean).length
    document.getElementById("wordCount").textContent = `Palavras: ${words}`
    document.getElementById("charCount").textContent = `Caracteres: ${content.length}`
    document.getElementById("lineCount").textContent = `Linhas: ${content.split("\n").length}`
  }
  notepadNew() {
    if (confirm("Deseja criar uma nova nota?")) {
      document.getElementById("notepadEditor").value = ""
      this.notepadUpdateStats()
    }
  }
  notepadSave() {
    const blob = new Blob([document.getElementById("notepadEditor").value], { type: "text/plain" })
    const a = document.createElement("a")
    a.href = URL.createObjectURL(blob)
    a.download = "nota.txt"
    a.click()
    URL.revokeObjectURL(a.href)
  }
  notepadOpen() {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = ".txt"
    input.onchange = (e) => {
      const file = e.target.files[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (e) => {
          document.getElementById("notepadEditor").value = e.target.result
          this.notepadUpdateStats()
        }
        reader.readAsText(file)
      }
    }
    input.click()
  }
  notepadChangeFontSize(size) {
    document.getElementById("notepadEditor").style.fontSize = `${size}px`
  }
  notepadToggleBold() {
    const editor = document.getElementById("notepadEditor")
    editor.style.fontWeight = editor.style.fontWeight === "bold" ? "normal" : "bold"
  }
  notepadToggleItalic() {
    const editor = document.getElementById("notepadEditor")
    editor.style.fontStyle = editor.style.fontStyle === "italic" ? "normal" : "italic"
  }

  // --- Browser Logic ---
  browserNavigate(url, addToHistory = true) {
    const addressBar = document.getElementById("addressBar")
    const targetUrl = url || addressBar.value
    if (!targetUrl) return
    addressBar.value = targetUrl

    const loading = document.getElementById("loadingScreen")
    const home = document.querySelector(".browser-home")
    const iframe = document.getElementById("browserIframe")

    loading.style.display = "flex"
    home.style.display = "none"
    iframe.style.display = "none"

    setTimeout(() => {
      loading.style.display = "none"
      const isValidUrl = targetUrl.startsWith("http")
      iframe.style.display = isValidUrl ? "block" : "none"
      home.style.display = isValidUrl ? "none" : "block"
      if (isValidUrl) {
        // Use a CORS proxy to prevent X-Frame-Options issues
        iframe.src = `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`
        if (addToHistory) {
          this.browserHistory.push(targetUrl)
          this.browserHistoryIndex = this.browserHistory.length - 1
        }
      }
      this.updateBrowserNavigation()
    }, 1000)
  }
  browserBack() {
    if (this.browserHistoryIndex > 0) {
      this.browserHistoryIndex--
      this.browserNavigate(this.browserHistory[this.browserHistoryIndex], false)
    }
  }
  browserForward() {
    if (this.browserHistoryIndex < this.browserHistory.length - 1) {
      this.browserHistoryIndex++
      this.browserNavigate(this.browserHistory[this.browserHistoryIndex], false)
    }
  }
  updateBrowserNavigation() {
    document.getElementById("backBtn").disabled = this.browserHistoryIndex <= 0
    document.getElementById("forwardBtn").disabled = this.browserHistoryIndex >= this.browserHistory.length - 1
  }
  browserInit() {
    this.browserNavigate("https://google.com", true)
  }

  // --- Bookmarks Logic ---
  addBookmark() {
    const url = document.getElementById("addressBar").value
    const title = prompt("Nome do favorito:", url)
    if (title && url) {
      this.bookmarks.push({ title, url })
      this.saveBookmarks()
      this.updateBookmarksList()
    }
  }
  showBookmarks() {
    document.getElementById("bookmarksSection").scrollIntoView({ behavior: "smooth" })
  }
  updateBookmarksList() {
    const list = document.getElementById("bookmarksList")
    list.innerHTML = this.bookmarks
      .map(
        (b, i) => `
          <div class="bookmark-item" data-url="${b.url}" data-index="${i}">
              <i class="fas fa-bookmark"></i>
              <span>${b.title}</span>
              <button>×</button>
          </div>`,
      )
      .join("")
    list.querySelectorAll(".bookmark-item").forEach((item) => {
      item.querySelector("span").addEventListener("click", () => this.browserNavigate(item.dataset.url))
      item.querySelector("button").addEventListener("click", () => {
        this.bookmarks.splice(Number.parseInt(item.dataset.index), 1)
        this.saveBookmarks()
        this.updateBookmarksList()
      })
    })
  }

  // 10. SETTINGS & DATA PERSISTENCE
  //==================================================
  loadSettings() {
    const defaults = {
      theme: "dark", // Changed from "default" to "dark"
      transparency: 95,
      wallpaper: "default",
      customWallpaper: null,
      animations: true,
      systemNotifications: true,
      iconSize: 32,
      autoHideTaskbar: false,
      reduceAnimations: false,
      highContrast: false,
    }
    try {
      const saved = localStorage.getItem("portfolio-settings")
      return saved ? { ...defaults, ...JSON.parse(saved) } : defaults
    } catch (e) {
      return defaults
    }
  }
  saveSettings() {
    localStorage.setItem("portfolio-settings", JSON.stringify(this.settings))
  }

  loadBookmarks() {
    try {
      return (
        JSON.parse(localStorage.getItem("portfolio-bookmarks")) || [
          { title: "Meu Portfolio", url: "https://google.com" },
        ]
      )
    } catch (e) {
      return [{ title: "Meu Portfolio", url: "https://google.com" }]
    }
  }
  saveBookmarks() {
    localStorage.setItem("portfolio-bookmarks", JSON.stringify(this.bookmarks))
  }

  applySettings() {
    // Apply theme classes
    document.body.className = ""
    if (this.settings.theme === "light") {
      document.body.classList.add("theme-light")
    } else if (this.settings.theme === "purple") {
      document.body.classList.add("theme-purple")
    } else if (this.settings.theme === "green") {
      document.body.classList.add("theme-green")
    }
    // Default is dark theme (no class needed)

    document.documentElement.style.setProperty("--glass-bg", `rgba(45, 45, 48, ${this.settings.transparency / 100})`)
    this.setWallpaper()
    document.getElementById("taskbar").classList.toggle("auto-hide", this.settings.autoHideTaskbar)
    document.body.classList.toggle(
      "reduce-animations",
      this.settings.animations === false || this.settings.reduceAnimations,
    )
    document.body.classList.toggle("high-contrast", this.settings.highContrast)
    document.documentElement.style.setProperty("--icon-size", `${this.settings.iconSize}px`)
  }

  setWallpaper() {
    let bg = ""
    switch (this.settings.wallpaper) {
      case "gradient1":
        bg = "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
        break
      case "gradient2":
        bg = "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)"
        break
      case "gradient3":
        bg = "linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)"
        break
      case "solid":
        bg = "#2c3e50"
        break
      case "custom":
        bg = this.settings.customWallpaper
          ? `url(${this.settings.customWallpaper})`
          : `url('https://images6.alphacoders.com/115/thumb-1920-1152265.jpg')`
        break
      default:
        bg = `url('https://images6.alphacoders.com/115/thumb-1920-1152265.jpg')`
    }
    document.body.style.background = bg
    document.body.style.backgroundSize = "cover"
    document.body.style.backgroundPosition = "center center"
    document.body.style.backgroundRepeat = "no-repeat"
    document.body.style.backgroundAttachment = "fixed"
  }

  showSettingsSection(sectionId) {
    document.querySelectorAll(".settings-section").forEach((s) => s.classList.remove("active"))
    document.getElementById(`${sectionId}-section`).classList.add("active")
    document.querySelectorAll(".nav-item").forEach((i) => i.classList.remove("active"))
    document.querySelector(`[data-section="${sectionId}"]`).classList.add("active")
  }

  changeTheme(theme) {
    this.settings.theme = theme
    this.saveSettings()
    this.applySettings()
    document.querySelectorAll(".theme-option").forEach((o) => o.classList.toggle("active", o.dataset.theme === theme))
  }

  changeWallpaper(wallpaper) {
    this.settings.wallpaper = wallpaper
    this.saveSettings()
    this.applySettings()
    document
      .querySelectorAll(".wallpaper-option")
      .forEach((o) => o.classList.toggle("active", o.dataset.wallpaper === wallpaper))
    document.getElementById("customWallpaperSection").style.display = wallpaper === "custom" ? "block" : "none"
  }

  uploadWallpaper(input) {
    const file = input.files[0]
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader()
      reader.onload = (e) => {
        this.settings.customWallpaper = e.target.result
        this.changeWallpaper("custom") // This will save and apply
      }
      reader.readAsDataURL(file)
    }
  }

  changeTransparency(value) {
    this.settings.transparency = Number.parseInt(value)
    this.saveSettings()
    this.applySettings()
    document.getElementById("transparencyValue").textContent = `${value}%`
  }

  changeIconSize(size) {
    this.settings.iconSize = Number.parseInt(size)
    this.saveSettings()
    this.applySettings()
    document.getElementById("iconSizeValue").textContent = `${size}px`
  }

  toggleSetting(key, value) {
    this.settings[key] = value
    this.saveSettings()
    this.applySettings()
  }

  resetAllSettings() {
    if (
      confirm(
        "Tem certeza que deseja restaurar todas as configurações para os valores padrão? A página será recarregada.",
      )
    ) {
      localStorage.clear()
      location.reload()
    }
  }

  detectSystemSpecs() {
    document.getElementById("processorInfo").textContent = navigator.hardwareConcurrency
      ? `${navigator.hardwareConcurrency} cores`
      : "Não disponível"
    document.getElementById("memoryInfo").textContent = navigator.deviceMemory
      ? `${navigator.deviceMemory} GB (aprox.)`
      : "Não disponível"
    document.getElementById("resolutionInfo").textContent = `${screen.width} x ${screen.height}`
  }

// ========================================
// DOOM GAME - JS-DOS WORKING VERSION
// ========================================

shooterInit() {
    // Inicializar DOOM quando a janela abrir
    if (typeof Dosbox !== 'undefined' && !window.dosbox) {
        setTimeout(() => {
            this.loadDoom();
        }, 500);
    }
}

loadDoom() {
    try {
        window.dosbox = new Dosbox({
            id: "dosbox",
            onload: function (dosbox) {
                console.log("DOSBox carregado!");
                dosbox.run("https://js-dos.com/cdn/upload/DOOM-@evilution.zip", "./DOOM/DOOM.EXE");
            },
            onrun: function (dosbox, app) {
                console.log("DOOM iniciado: " + app);
                if (window.portfolio) {
                    portfolio.showNotification('DOOM', 'Jogo carregado! Clique e pressione Enter para começar.');
                }
            }
        });
    } catch (error) {
        console.error("Erro ao carregar DOOM:", error);
        this.showDoomError();
    }
}

showDoomError() {
    const dosboxContainer = document.getElementById('dosbox');
    if (dosboxContainer) {
        dosboxContainer.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: center; height: 400px; background: #000; color: white; flex-direction: column; padding: 40px;">
                <i class="fas fa-exclamation-triangle" style="font-size: 64px; color: #e74c3c; margin-bottom: 20px;"></i>
                <h3 style="margin: 0 0 10px 0;">Erro ao carregar DOOM</h3>
                <p style="margin: 0; color: #888;">Não foi possível inicializar o DOSBox.</p>
                <button onclick="location.reload()" style="margin-top: 20px; background: #a00; color: white; border: none; padding: 10px 20px; border-radius: 4px; cursor: pointer; font-weight: bold;">
                    Recarregar Página
                </button>
            </div>
        `;
    }
}

stopShooterGame() {
    if (window.dosbox) {
        try {
            // Limpar o container
            const dosboxEl = document.getElementById('dosbox');
            if (dosboxEl) {
                dosboxEl.innerHTML = '';
            }
            window.dosbox = null;
        } catch (error) {
            console.error("Erro ao parar DOOM:", error);
        }
    }
}
}

// ========================================
// POWER MANAGEMENT - FIXED
// ========================================

function showPowerMenuWindow() {
    const powerWindow = document.getElementById('power-menu-window');
    if (powerWindow) {
        powerWindow.classList.add('active');
        powerWindow.style.display = 'flex';
    }
}

function closePowerMenuWindow() {
    const powerWindow = document.getElementById('power-menu-window');
    if (powerWindow) {
        powerWindow.classList.remove('active');
        powerWindow.style.display = 'none';
    }
}

function shutdownSystem() {
    closePowerMenuWindow();
    
    const powerOffScreen = document.getElementById('power-off-screen');
    if (!powerOffScreen) return;
    
    // Mostrar tela de desligamento
    powerOffScreen.style.display = 'flex';
    powerOffScreen.style.background = 'linear-gradient(135deg, #1a1a1a 0%, #000000 100%)';
    
    // Esconder desktop e taskbar
    document.querySelector('.desktop').style.display = 'none';
    document.getElementById('taskbar').style.display = 'none';
    
    // Após 2 segundos, mostrar mensagem final com opção de religar
    setTimeout(() => {
        powerOffScreen.innerHTML = `
            <div style="text-align: center;">
                <i class="fas fa-power-off" style="font-size: 64px; color: #e74c3c; margin-bottom: 30px;"></i>
                <p style="font-size: 24px; margin-bottom: 15px;">Sistema desligado com segurança</p>
                <p style="font-size: 16px; color: #888; margin-bottom: 30px;">Você pode fechar esta aba ou religar o sistema</p>
                <button onclick="powerOnSystem()" style="
                    background: linear-gradient(135deg, #0078d4, #106ebe);
                    color: white;
                    border: none;
                    padding: 15px 40px;
                    font-size: 18px;
                    border-radius: 8px;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 15px rgba(0, 120, 212, 0.3);
                " onmouseover="this.style.transform='scale(1.05)'; this.style.boxShadow='0 6px 20px rgba(0, 120, 212, 0.5)';" 
                   onmouseout="this.style.transform='scale(1)'; this.style.boxShadow='0 4px 15px rgba(0, 120, 212, 0.3)';">
                    <i class="fas fa-power-off"></i>
                    Ligar Sistema
                </button>
            </div>
        `;
        document.body.style.background = '#000';
    }, 2000);
}

function powerOnSystem() {
    const powerOffScreen = document.getElementById('power-off-screen');
    const bootScreen = document.getElementById('boot-screen');
    
    // Esconder tela de desligamento
    powerOffScreen.style.display = 'none';
    
    // Mostrar boot screen
    bootScreen.style.display = 'flex';
    bootScreen.innerHTML = `
        <div style="text-align: center;">
            <div class="windows-logo-boot">
                <div class="windows-logo"></div>
            </div>
            <div class="boot-spinner"></div>
            <p style="color: white; margin-top: 20px;">Iniciando Windows 11...</p>
        </div>
    `;
    
    // Resetar fundo do body
    document.body.style.background = '';
    
    // Após 3 segundos, mostrar desktop novamente
    setTimeout(() => {
        bootScreen.style.display = 'none';
        document.querySelector('.desktop').style.display = 'block';
        document.getElementById('taskbar').style.display = 'flex';
        
        // Mostrar notificação de boas-vindas
        if (window.portfolio) {
            window.portfolio.showNotification('Sistema Iniciado', 'Bem-vindo de volta ao Windows 11!');
        }
    }, 3000);
}



function restartSystem() {
    closePowerMenuWindow();
    
    const powerOffScreen = document.getElementById('power-off-screen');
    const bootScreen = document.getElementById('boot-screen');
    
    if (!powerOffScreen || !bootScreen) return;
    
    // Esconder desktop e taskbar
    document.querySelector('.desktop').style.display = 'none';
    document.getElementById('taskbar').style.display = 'none';
    
    // Mostrar tela de desligamento
    powerOffScreen.style.display = 'flex';
    powerOffScreen.innerHTML = `
        <div style="text-align: center;">
            <i class="fas fa-redo" style="font-size: 48px; margin-bottom: 20px; animation: spin 2s linear infinite;"></i>
            <p>Reiniciando...</p>
        </div>
    `;
    
    // Após 2 segundos, mostrar boot screen
    setTimeout(() => {
        powerOffScreen.style.display = 'none';
        bootScreen.style.display = 'flex';
        
        // Após 3 segundos, recarregar página
        setTimeout(() => {
            location.reload();
        }, 3000);
    }, 2000);
}

function sleepSystem() {
    closePowerMenuWindow();
    
    // Criar overlay de suspensão
    const sleepOverlay = document.createElement('div');
    sleepOverlay.id = 'sleep-overlay';
    sleepOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: #000;
        z-index: 99999;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        color: white;
        cursor: pointer;
        animation: fadeIn 1s ease;
    `;
    
    sleepOverlay.innerHTML = `
        <i class="fas fa-moon" style="font-size: 64px; margin-bottom: 20px; opacity: 0.7;"></i>
        <p style="font-size: 24px; margin-bottom: 10px;">Sistema em suspensão</p>
        <p style="font-size: 16px; opacity: 0.7;">Clique em qualquer lugar para acordar</p>
    `;
    
    // Ao clicar, remover overlay
    sleepOverlay.addEventListener('click', () => {
        sleepOverlay.style.animation = 'fadeOut 0.5s ease';
        setTimeout(() => {
            sleepOverlay.remove();
        }, 500);
    });
    
    document.body.appendChild(sleepOverlay);
}


window.showPowerMenuWindow = showPowerMenuWindow;
window.closePowerMenuWindow = closePowerMenuWindow;
window.shutdownSystem = shutdownSystem;
window.restartSystem = restartSystem;
window.sleepSystem = sleepSystem;
window.powerOnSystem = powerOnSystem;

// calculadora
function clearCalculator() {
  window.portfolioInstance?.calcClear()
}
function clearEntry() {
  window.portfolioInstance?.calcClearEntry()
}
function backspace() {
  window.portfolioInstance?.calcBackspace()
}
function inputNumber(num) {
  window.portfolioInstance?.calcInputNumber(num)
}
function inputOperator(op) {
  window.portfolioInstance?.calcInputOperator(op)
}
function inputDecimal() {
  window.portfolioInstance?.calcInputDecimal()
}
function calculate() {
  window.portfolioInstance?.calcCalculate()
}

// Global functions for notepad (legacy support)
function newNote() {
  window.portfolioInstance?.notepadNew()
}
function saveNote() {
  window.portfolioInstance?.notepadSave()
}
function openNote() {
  window.portfolioInstance?.notepadOpen()
}
function changeFontSize(size) {
  window.portfolioInstance?.notepadChangeFontSize(size)
}
function toggleBold() {
  window.portfolioInstance?.notepadToggleBold()
}
function toggleItalic() {
  window.portfolioInstance?.notepadToggleItalic()
}

// Global functions for browser (legacy support)
function browserBack() {
  window.portfolioInstance?.browserBack()
}
function browserForward() {
  window.portfolioInstance?.browserForward()
}
function browserRefresh() {
  window.portfolioInstance?.browserNavigate()
}
function navigateToUrl() {
  window.portfolioInstance?.browserNavigate()
}
function navigateToSite(url) {
  window.portfolioInstance?.browserNavigate(url)
}
function addBookmark() {
  window.portfolioInstance?.addBookmark()
}
function showBookmarks() {
  window.portfolioInstance?.showBookmarks()
}
function removeBookmark(btn) {
  btn.closest(".bookmark-item").remove()
}
function handleAddressBarEnter(e) {
  if (e.key === "Enter") navigateToUrl()
}

// Global functions for minesweeper
function newMinesweeperGame() {
  window.portfolioInstance?.newMinesweeperGame()
}
function changeDifficulty() {
  window.portfolioInstance?.changeDifficulty()
}

// Global functions for settings (legacy support)
function changeTheme(theme) {
  window.portfolioInstance?.changeTheme(theme)
}
function changeWallpaper(wallpaper) {
  window.portfolioInstance?.changeWallpaper(wallpaper)
}
function changeTransparency(value) {
  window.portfolioInstance?.changeTransparency(value)
}
function changeIconSize(size) {
  window.portfolioInstance?.changeIconSize(size)
}
function toggleAnimations(enabled) {
  window.portfolioInstance?.toggleSetting("animations", enabled)
}
function toggleAutoHideTaskbar(enabled) {
  window.portfolioInstance?.toggleSetting("autoHideTaskbar", enabled)
}
function toggleReduceAnimations(enabled) {
  window.portfolioInstance?.toggleSetting("reduceAnimations", enabled)
}
function toggleHighContrast(enabled) {
  window.portfolioInstance?.toggleSetting("highContrast", enabled)
}
function toggleSystemNotifications(enabled) {
  window.portfolioInstance?.toggleSetting("systemNotifications", enabled)
}
function toggleNotificationSounds(enabled) {
  window.portfolioInstance?.toggleSetting("notificationSounds", enabled)
}
function toggleLockScreenNotifications(enabled) {
  window.portfolioInstance?.toggleSetting("lockScreenNotifications", enabled)
}
function uploadWallpaper(input) {
  window.portfolioInstance?.uploadWallpaper(input)
}
function resetAllSettings() {
  window.portfolioInstance?.resetAllSettings()
}
function clearAllNotifications() {
  window.portfolioInstance?.clearNotifications()
}
function searchStartMenu(query) {
  window.portfolioInstance?.searchStartMenu(query)
}

// Initialize the application once the DOM is ready.
document.addEventListener("DOMContentLoaded", () => {
  window.portfolioInstance = new Windows11Portfolio()
})
