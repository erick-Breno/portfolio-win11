document.addEventListener("DOMContentLoaded", () => {
  if (window.innerWidth < 768) {
    window.location.href = "Android.html";
  } else {
    window.portfolioInstance = new Windows11Portfolio();
  }
});

class Windows11Portfolio {
  constructor() {
    this.windows = new Map();
    this.zIndex = 100;
    this.activeApp = null;
    this.draggedWindow = null;
    this.dragOffset = { x: 0, y: 0 };
    this.isStartMenuOpen = false;
    this.isNotificationPanelOpen = false;
    this.browserHistory = [];
    this.browserHistoryIndex = -1;
    this.settings = this.loadSettings();
    this.bookmarks = this.loadBookmarks();

    this.calc = {
      display: "0",
      operator: null,
      previousValue: null,
      waitingForOperand: false,
      history: "",
    };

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
    };

    this.performanceInterval = null;
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.setupTaskbarSearch(); 
    this.applySettings();
    this.updateClock();
    this.showWelcomeNotification();
    this.detectSystemSpecs();
    this.updateBookmarksList();
    setInterval(() => this.updateClock(), 1000);
  }

  showWelcomeNotification() {
    setTimeout(() => {
      this.addNotification({ 
        title: "Bem-vindo ao meu Portfolio!", 
        message: "Clique nos ícones para explorar.", 
        type: "info" 
      });
    }, 1000);
  }

  showTaskManager() {
    this.openWindow("taskmanager");
    this.updateTaskList();
    this.initPerformanceCharts();
  }

  initPerformanceCharts() {
    if (this.cpuChart && this.ramChart) {
      if (!this.performanceInterval) {
        this.performanceInterval = setInterval(() => this.updatePerformanceData(), 1500);
      }
      return;
    }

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

    this.performanceInterval = setInterval(() => this.updatePerformanceData(), 1500);
  }

  updatePerformanceData() {
    if (!this.windows.has("taskmanager") || this.windows.get("taskmanager").isMinimized) {
        if(this.performanceInterval) {
            clearInterval(this.performanceInterval);
            this.performanceInterval = null;
        }
        return;
    }

    const cpuUsage = Math.floor(Math.random() * 70 + 20); 
    const ramUsage = Math.floor(Math.random() * 50 + 30); 
    
    this.cpuData.push(cpuUsage);
    this.cpuData.shift();
    this.ramData.push(ramUsage);
    this.ramData.shift();

    this.cpuChart.update();
    this.ramChart.update();
  }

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

  setupTaskbarSearch() {
      const searchInput = document.querySelector('.taskbar-left .search-container input');
      if (!searchInput) return;

      searchInput.addEventListener('input', (e) => this.handleTaskbarSearch(e.target.value));
      searchInput.addEventListener('keypress', (e) => {
          if (e.key === 'Enter') this.executeTaskbarSearch(e.target.value);
      });
      searchInput.addEventListener('focus', () => this.showSearchResults());
      searchInput.addEventListener('blur', () => setTimeout(() => this.hideSearchResults(), 200));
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
          { id: 'shooter', name: 'Metal Guns', icon: 'fa-crosshairs', description: 'Jogo de tiro (DOOM)' },
          { id: 'settings', name: 'Configurações', icon: 'fa-cog', description: 'Configurações do sistema' }
      ];
      return apps.filter(app => app.name.toLowerCase().includes(q) || app.description.toLowerCase().includes(q)).slice(0, 5);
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
      if (resultsContainer && resultsContainer.innerHTML.trim()) resultsContainer.style.display = 'block';
  }

  hideSearchResults() {
      const resultsContainer = document.getElementById('search-results');
      if (resultsContainer) resultsContainer.style.display = 'none';
  }

  executeTaskbarSearch(query) {
      const results = this.searchApps(query);
      if (results.length > 0) {
          this.openWindow(results[0].id);
          this.hideSearchResults();
          document.querySelector('.taskbar-left .search-container input').value = '';
      }
  }

  setupEventListeners() {
    document.querySelectorAll(".desktop-icon, .start-app").forEach((icon) => {
      const appId = icon.dataset.app;
      icon.addEventListener("click", () => {
        this.openWindow(appId);
        if (icon.classList.contains("start-app")) this.closeStartMenu();
      });
    });

    if (window.emailjs && typeof window.emailjs.init === 'function') window.emailjs.init('y1U99Kd1N_jNMEQWb');
    const form = document.getElementById('contactForm');
    if (form) form.addEventListener('submit', (e) => this.handleContactForm(e));

    document.getElementById("startButton").addEventListener("click", () => this.toggleStartMenu());
    document.getElementById("notificationIcon").addEventListener("click", () => this.toggleNotificationPanel());
    
    const clearBtn = document.querySelector(".clear-notifications");
    if(clearBtn) clearBtn.addEventListener("click", () => this.clearNotifications());

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".start-menu") && !e.target.closest(".start-button")) this.closeStartMenu();
      if (!e.target.closest(".notification-panel") && !e.target.closest(".notification-icon")) this.closeNotificationPanel();
      if (!e.target.closest(".power-menu-window") && !e.target.closest(".power-button")) {
          if (typeof window.closePowerMenuWindow === "function") window.closePowerMenuWindow();
      }
    });

    document.addEventListener("mousedown", (e) => {
      const windowEl = e.target.closest(".window");
      if (windowEl) {
        this.focusWindow(windowEl.dataset.app);
        if (e.target.closest(".window-header") && !e.target.closest(".control-btn")) {
          this.startDragging(windowEl, e);
        }
      }
    });

    document.addEventListener("click", (e) => {
      const controlBtn = e.target.closest(".control-btn");
      if (controlBtn) {
        const windowEl = controlBtn.closest(".window");
        const appId = windowEl.dataset.app;
        if (controlBtn.classList.contains("close")) this.closeWindow(appId);
        else if (controlBtn.classList.contains("minimize")) this.minimizeWindow(appId);
        else if (controlBtn.classList.contains("maximize")) this.maximizeWindow(appId);
      }
    });

    document.addEventListener("mousemove", (e) => this.dragWindow(e));
    document.addEventListener("mouseup", () => this.stopDragging());

    this.setupCalculatorListeners();
    this.setupNotepadListeners();
    this.setupBrowserListeners();
    this.setupSettingsListeners();

    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => this.filterProjects(e.currentTarget.dataset.filter));
    });
    
    const searchInput = document.getElementById("startMenuSearch");
    if (searchInput) searchInput.addEventListener("input", (e) => this.searchStartMenu(e.target.value));
    
    document.addEventListener("keydown", (e) => this.handleKeyboardShortcuts(e));
  }



  setupNotepadListeners() {
    const editor = document.getElementById("notepadEditor");
    if (editor) {
      editor.addEventListener("input", () => this.notepadUpdateStats());
      this.notepadUpdateStats(); 
    }
  }

  setupBrowserListeners() {
    const addressBar = document.getElementById("addressBar");
    if (addressBar) {
      addressBar.addEventListener("keypress", (e) => {
        if (e.key === "Enter") this.browserNavigate();
      });
    }
    document.querySelectorAll(".quick-link").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const onclickAttr = link.getAttribute("onclick");
        if (onclickAttr) {
          const match = onclickAttr.match(/'([^']+)'/);
          if (match) this.browserNavigate(match[1]);
        }
      });
    });
  }

  setupSettingsListeners() {
    document.querySelectorAll(".settings-nav .nav-item").forEach((item) =>
      item.addEventListener("click", (e) => this.showSettingsSection(e.currentTarget.dataset.section))
    );
    document.querySelectorAll(".theme-option").forEach((opt) => 
      opt.addEventListener("click", (e) => this.changeTheme(e.currentTarget.dataset.theme))
    );
    document.querySelectorAll(".wallpaper-option").forEach((opt) => 
      opt.addEventListener("click", (e) => this.changeWallpaper(e.currentTarget.dataset.wallpaper))
    );
  }

  openWindow(appId) {
    if (!appId) return;
    if (this.windows.has(appId)) {
      this.focusWindow(appId);
      return;
    }

    const windowElement = document.getElementById(`${appId}-window`);
    if (!windowElement) return;

    const { x, y, width, height } = this.getNewWindowPosition();
    windowElement.style.left = `${x}px`;
    windowElement.style.top = `${y}px`;
    windowElement.style.width = `${width}px`;
    windowElement.style.height = `${height}px`;

    this.windows.set(appId, {
      element: windowElement,
      isMinimized: false,
      isMaximized: false,
      lastPos: { x, y },
      lastSize: { width, height },
    });

    windowElement.classList.add("active");
    this.addToTaskbar(appId);
    this.focusWindow(appId);

    if (this[appId + "Init"]) this[appId + "Init"]();
    
    if(this.windows.has("taskmanager") && !this.windows.get("taskmanager").isMinimized) {
        this.updateTaskList();
    }
  }

  closeWindow(appId) {
    const win = this.windows.get(appId);
    if (!win) return;

    if (appId === "shooter") this.stopShooterGame();

    win.element.classList.remove("active");
    this.windows.delete(appId);
    this.removeFromTaskbar(appId);
    if (this.activeApp === appId) this.activeApp = null;
    
    if(this.windows.has("taskmanager") && !this.windows.get("taskmanager").isMinimized) {
        this.updateTaskList();
    }
  }

  minimizeWindow(appId) {
    const win = this.windows.get(appId);
    if (!win) return;
    win.isMinimized = true;
    win.element.classList.add("minimized");
    this.updateTaskbar();
  }

  maximizeWindow(appId) {
    const win = this.windows.get(appId);
    if (!win) return;
    const el = win.element;

    if (win.isMaximized) {
      el.classList.remove("maximized");
      el.style.position = "absolute";
      el.style.left = `${win.lastPos.x}px`;
      el.style.top = `${win.lastPos.y}px`;
      el.style.width = `${win.lastSize.width}px`;
      el.style.height = `${win.lastSize.height}px`;
    } else {
      const rect = el.getBoundingClientRect();
      win.lastPos = { x: rect.left, y: rect.top };
      win.lastSize = { width: rect.width, height: rect.height };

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
    if (!this.windows.has(appId) || this.activeApp === appId) return;
    this.activeApp = appId;
    const win = this.windows.get(appId);
    if (win.isMinimized) {
      win.isMinimized = false;
      win.element.classList.remove("minimized");
    }
    win.element.style.zIndex = Math.max(100, ++this.zIndex);
    this.updateTaskbar();
  }

  getNewWindowPosition() {
    const count = this.windows.size;
    const isMobile = window.innerWidth <= 768;
    const width = isMobile ? Math.min(window.innerWidth - 20, 400) : Math.min(900, window.innerWidth - 100);
    const height = isMobile ? Math.min(window.innerHeight - 100, 600) : Math.min(700, window.innerHeight - 150);
    const x = Math.min(100 + count * 40, window.innerWidth - width - 20);
    const y = Math.min(80 + count * 40, window.innerHeight - height - 60);
    return { x, y, width, height };
  }

  startDragging(windowEl, e) {
    const win = this.windows.get(windowEl.dataset.app);
    if (!win || win.isMaximized) return;
    this.draggedWindow = windowEl;
    const rect = windowEl.getBoundingClientRect();
    this.dragOffset = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    document.body.style.cursor = "move";
  }

  dragWindow(e) {
    if (!this.draggedWindow) return;
    this.draggedWindow.style.left = `${e.clientX - this.dragOffset.x}px`;
    this.draggedWindow.style.top = `${e.clientY - this.dragOffset.y}px`;
  }

  stopDragging() {
    if (this.draggedWindow) {
      const win = this.windows.get(this.draggedWindow.dataset.app);
      if (win) win.lastPos = { x: this.draggedWindow.offsetLeft, y: this.draggedWindow.offsetTop };
      this.draggedWindow = null;
      document.body.style.cursor = "";
    }
  }

  handleKeyboardShortcuts(e) {
    if (e.key === "Escape") {
      this.closeStartMenu();
      this.closeNotificationPanel();
      if (typeof window.closePowerMenuWindow === "function") window.closePowerMenuWindow();
    }
    if (e.ctrlKey && e.key.toLowerCase() === "f") {
      e.preventDefault();
      this.showTaskManager();
    }
  }

  addToTaskbar(appId) {
    const runningApps = document.getElementById("runningApps");
    if (runningApps.querySelector(`[data-app="${appId}"]`)) return;
    const appButton = document.createElement("button");
    appButton.className = "taskbar-app";
    appButton.dataset.app = appId;
    const iconEl = document.querySelector(`.desktop-icon[data-app="${appId}"] i`);
    appButton.innerHTML = iconEl ? iconEl.outerHTML : `<i class="fas fa-window-maximize"></i>`;
    appButton.addEventListener("click", () => this.focusWindow(appId));
    runningApps.appendChild(appButton);
  }

  removeFromTaskbar(appId) {
    const appButton = document.querySelector(`.taskbar-app[data-app="${appId}"]`);
    if (appButton) appButton.remove();
  }

  updateTaskbar() {
    document.querySelectorAll(".taskbar-app").forEach((btn) => {
      const appId = btn.dataset.app;
      const win = this.windows.get(appId);
      const isActive = appId === this.activeApp && win && !win.isMinimized;
      btn.classList.toggle("active", isActive);
    });
  }

  toggleStartMenu() {
    this.isStartMenuOpen = !this.isStartMenuOpen;
    document.getElementById("startMenu").classList.toggle("active", this.isStartMenuOpen);
    document.getElementById("startButton").classList.toggle("active", this.isStartMenuOpen);
  }
  closeStartMenu() { if (this.isStartMenuOpen) this.toggleStartMenu(); }
  
  toggleNotificationPanel() {
    this.isNotificationPanelOpen = !this.isNotificationPanelOpen;
    document.getElementById("notificationPanel").classList.toggle("active", this.isNotificationPanelOpen);
  }
  closeNotificationPanel() { if (this.isNotificationPanelOpen) this.toggleNotificationPanel(); }
  
  updateClock() {
    const now = new Date();
    const timeEl = document.querySelector("#clock .time");
    const dateEl = document.querySelector("#clock .date");
    if(timeEl) timeEl.textContent = now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    if(dateEl) dateEl.textContent = now.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
  }

  minesweeperInit() { this.newMinesweeperGame(); }
  newMinesweeperGame() {
    const difficulty = document.getElementById("difficulty").value;
    switch (difficulty) {
      case "easy": this.minesweeper.rows = 9; this.minesweeper.cols = 9; this.minesweeper.mines = 10; break;
      case "medium": this.minesweeper.rows = 16; this.minesweeper.cols = 16; this.minesweeper.mines = 40; break;
      case "hard": this.minesweeper.rows = 16; this.minesweeper.cols = 30; this.minesweeper.mines = 99; break;
    }
    this.minesweeper.gameStarted = false; this.minesweeper.gameOver = false; this.minesweeper.gameWon = false; this.minesweeper.timer = 0; this.minesweeper.flagsUsed = 0;
    if (this.minesweeper.timerInterval) clearInterval(this.minesweeper.timerInterval);
    this.createMinesweeperBoard();
    this.updateMinesweeperDisplay();
    document.getElementById("gameStatus").className = "fas fa-smile";
  }
  createMinesweeperBoard() {
    const board = document.getElementById("gameBoard");
    board.innerHTML = "";
    board.style.gridTemplateColumns = `repeat(${this.minesweeper.cols}, 1fr)`;
    this.minesweeper.board = [];
    for (let row = 0; row < this.minesweeper.rows; row++) {
      this.minesweeper.board[row] = [];
      for (let col = 0; col < this.minesweeper.cols; col++) {
        const cell = { isMine: false, isRevealed: false, isFlagged: false, neighborMines: 0 };
        this.minesweeper.board[row][col] = cell;
        const cellElement = document.createElement("div");
        cellElement.className = "mine-cell";
        cellElement.dataset.row = row; cellElement.dataset.col = col;
        cellElement.addEventListener("click", (e) => this.handleCellClick(e));
        cellElement.addEventListener("contextmenu", (e) => this.handleCellRightClick(e));
        board.appendChild(cellElement);
      }
    }
  }
  placeMines(excludeRow, excludeCol) {
    let minesPlaced = 0;
    while (minesPlaced < this.minesweeper.mines) {
      const row = Math.floor(Math.random() * this.minesweeper.rows);
      const col = Math.floor(Math.random() * this.minesweeper.cols);
      if (!this.minesweeper.board[row][col].isMine && !(row === excludeRow && col === excludeCol)) {
        this.minesweeper.board[row][col].isMine = true;
        minesPlaced++;
      }
    }
    for (let row = 0; row < this.minesweeper.rows; row++) {
      for (let col = 0; col < this.minesweeper.cols; col++) {
        if (!this.minesweeper.board[row][col].isMine) this.minesweeper.board[row][col].neighborMines = this.countNeighborMines(row, col);
      }
    }
  }
  countNeighborMines(row, col) {
    let count = 0;
    for (let r = row - 1; r <= row + 1; r++) {
      for (let c = col - 1; c <= col + 1; c++) {
        if (r >= 0 && r < this.minesweeper.rows && c >= 0 && c < this.minesweeper.cols && this.minesweeper.board[r][c].isMine) count++;
      }
    }
    return count;
  }
  handleCellClick(e) {
    if (this.minesweeper.gameOver) return;
    const row = Number.parseInt(e.target.dataset.row);
    const col = Number.parseInt(e.target.dataset.col);
    const cell = this.minesweeper.board[row][col];
    if (cell.isFlagged || cell.isRevealed) return;
    if (!this.minesweeper.gameStarted) { this.placeMines(row, col); this.minesweeper.gameStarted = true; this.startTimer(); }
    this.revealCell(row, col);
    this.checkWinCondition();
  }
  handleCellRightClick(e) {
    e.preventDefault();
    if (this.minesweeper.gameOver) return;
    const row = Number.parseInt(e.target.dataset.row);
    const col = Number.parseInt(e.target.dataset.col);
    const cell = this.minesweeper.board[row][col];
    if (cell.isRevealed) return;
    if (cell.isFlagged) {
      cell.isFlagged = false; this.minesweeper.flagsUsed--; e.target.textContent = ""; e.target.classList.remove("flagged");
    } else {
      cell.isFlagged = true; this.minesweeper.flagsUsed++; e.target.textContent = "🚩"; e.target.classList.add("flagged");
    }
    this.updateMinesweeperDisplay();
  }
  revealCell(row, col) {
    const cell = this.minesweeper.board[row][col];
    if (cell.isRevealed || cell.isFlagged) return;
    cell.isRevealed = true;
    const cellElement = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    cellElement.classList.add("revealed");
    if (cell.isMine) {
      cellElement.textContent = "💣"; cellElement.classList.add("mine");
      this.gameOver(false); return;
    }
    if (cell.neighborMines > 0) {
      cellElement.textContent = cell.neighborMines; cellElement.classList.add(`number-${cell.neighborMines}`);
    } else {
      for (let r = row - 1; r <= row + 1; r++) {
        for (let c = col - 1; c <= col + 1; c++) {
          if (r >= 0 && r < this.minesweeper.rows && c >= 0 && c < this.minesweeper.cols) this.revealCell(r, c);
        }
      }
    }
  }
  checkWinCondition() {
    let revealedCells = 0;
    const totalCells = this.minesweeper.rows * this.minesweeper.cols;
    for (let row = 0; row < this.minesweeper.rows; row++) {
      for (let col = 0; col < this.minesweeper.cols; col++) {
        if (this.minesweeper.board[row][col].isRevealed) revealedCells++;
      }
    }
    if (revealedCells === totalCells - this.minesweeper.mines) this.gameOver(true);
  }
  gameOver(won) {
    this.minesweeper.gameOver = true;
    this.minesweeper.gameWon = won;
    if (this.minesweeper.timerInterval) clearInterval(this.minesweeper.timerInterval);
    const gameStatus = document.getElementById("gameStatus");
    if (won) {
      gameStatus.className = "fas fa-grin-stars";
      this.addNotification({ title: "Campo Minado", message: `Venceu em ${this.minesweeper.timer} seg!`, type: "success" });
    } else {
      gameStatus.className = "fas fa-dizzy";
      for (let row = 0; row < this.minesweeper.rows; row++) {
        for (let col = 0; col < this.minesweeper.cols; col++) {
          const cell = this.minesweeper.board[row][col];
          if (cell.isMine && !cell.isFlagged) {
            const el = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
            el.textContent = "💣"; el.classList.add("mine");
          }
        }
      }
    }
  }
  startTimer() {
    this.minesweeper.timerInterval = setInterval(() => {
      this.minesweeper.timer++;
      document.getElementById("timer").textContent = this.minesweeper.timer.toString().padStart(3, "0");
    }, 1000);
  }
  updateMinesweeperDisplay() {
    document.getElementById("mineCount").textContent = this.minesweeper.mines - this.minesweeper.flagsUsed;
    document.getElementById("timer").textContent = this.minesweeper.timer.toString().padStart(3, "0");
  }
  changeDifficulty() { this.newMinesweeperGame(); }

  calcUpdateDisplay() {
    const display = document.getElementById("calcDisplay");
    const history = document.getElementById("calcHistory");
    if (display) display.textContent = this.calc.display.length > 12 ? Number.parseFloat(this.calc.display).toExponential(5) : this.calc.display;
    if (history) history.textContent = this.calc.history;
  }
  calcInputNumber(num) {
    if (this.calc.waitingForOperand) { this.calc.display = num; this.calc.waitingForOperand = false; } 
    else { this.calc.display = this.calc.display === "0" ? num : this.calc.display + num; }
    this.calcUpdateDisplay();
  }
  setupCalculatorListeners() {
    // REMOVIDO: O HTML já possui os eventos nativos onclick="inputNumber()", etc.
    // Manter eventListeners aqui fazia o JavaScript registrar os cliques em dobro (digitando 77 ao invés de 7).
  }

  calcInputOperator(op) {
    const val = Number.parseFloat(this.calc.display);
    
    if (this.calc.previousValue === null) {
      this.calc.previousValue = val;
    } else if (this.calc.operator && !this.calc.waitingForOperand) {
      // O !this.calc.waitingForOperand permite que o usuário troque de operador (+ para -) sem fazer cálculos acidentais
      const result = { "+": (a, b) => a + b, "-": (a, b) => a - b, "*": (a, b) => a * b, "/": (a, b) => a / b }[this.calc.operator](this.calc.previousValue, val);
      
      // parseFloat(result.toFixed(10)) limpa bugs de precisão decimal do JavaScript
      this.calc.display = String(parseFloat(result.toFixed(10))); 
      this.calc.previousValue = parseFloat(result.toFixed(10));
    }
    
    this.calc.waitingForOperand = true; 
    this.calc.operator = op; 
    this.calc.history = `${this.calc.previousValue} ${op}`;
    this.calcUpdateDisplay();
  }

  calcCalculate() {
    // Se não tem valor prévio ou o usuário não digitou o próximo número ainda, ignora o clique no "="
    if (this.calc.previousValue === null || !this.calc.operator || this.calc.waitingForOperand) return;
    
    const val = Number.parseFloat(this.calc.display);
    const result = { "+": (a, b) => a + b, "-": (a, b) => a - b, "*": (a, b) => a * b, "/": (a, b) => a / b }[this.calc.operator](this.calc.previousValue, val);
    
    this.calc.history = `${this.calc.previousValue} ${this.calc.operator} ${val} =`;
    this.calc.display = String(parseFloat(result.toFixed(10))); 
    this.calc.previousValue = null; 
    this.calc.operator = null;
    this.calcUpdateDisplay();
  }
  calcClear() { this.calc = { display: "0", operator: null, previousValue: null, waitingForOperand: false, history: "" }; this.calcUpdateDisplay(); }
  calcClearEntry() { this.calc.display = "0"; this.calcUpdateDisplay(); }
  calcBackspace() { this.calc.display = this.calc.display.slice(0, -1) || "0"; this.calcUpdateDisplay(); }
  calcInputDecimal() { if (!this.calc.display.includes(".")) this.calc.display += "."; this.calcUpdateDisplay(); }

  notepadUpdateStats() {
    const editor = document.getElementById("notepadEditor");
    if (!editor) return;
    const content = editor.value;
    document.getElementById("wordCount").textContent = `Palavras: ${content.trim().split(/\s+/).filter(Boolean).length}`;
    document.getElementById("charCount").textContent = `Caracteres: ${content.length}`;
    document.getElementById("lineCount").textContent = `Linhas: ${content.split("\n").length}`;
  }
  notepadNew() { if (confirm("Deseja criar uma nova nota?")) { document.getElementById("notepadEditor").value = ""; this.notepadUpdateStats(); } }
  notepadSave() {
    const blob = new Blob([document.getElementById("notepadEditor").value], { type: "text/plain" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "nota.txt"; a.click(); URL.revokeObjectURL(a.href);
  }
  notepadOpen() {
    const input = document.createElement("input"); input.type = "file"; input.accept = ".txt";
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) { const reader = new FileReader(); reader.onload = (ev) => { document.getElementById("notepadEditor").value = ev.target.result; this.notepadUpdateStats(); }; reader.readAsText(file); }
    };
    input.click();
  }
  notepadChangeFontSize(size) { document.getElementById("notepadEditor").style.fontSize = `${size}px`; }
  notepadToggleBold() { const e = document.getElementById("notepadEditor"); e.style.fontWeight = e.style.fontWeight === "bold" ? "normal" : "bold"; }
  notepadToggleItalic() { const e = document.getElementById("notepadEditor"); e.style.fontStyle = e.style.fontStyle === "italic" ? "normal" : "italic"; }

  browserNavigate(url, addToHistory = true) {
    const addressBar = document.getElementById("addressBar");
    let targetUrl = url || addressBar.value;
    if (!targetUrl) return;

    if (!/^https?:\/\//i.test(targetUrl)) targetUrl = 'https://' + targetUrl;
    addressBar.value = targetUrl;

    const loading = document.getElementById("loadingScreen");
    const home = document.getElementById("browserHome");
    const iframe = document.getElementById("browserIframe");

    loading.style.display = "flex";
    if(home) home.style.display = "none";
    iframe.style.display = "none";

    setTimeout(() => {
      const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`;
      
      iframe.onload = () => {
          loading.style.display = "none";
          iframe.style.display = "block";
      };
      
      iframe.onerror = () => {
          loading.style.display = "none";
          if(home) home.style.display = "block";
          this.addNotification({ title: "Navegador", message: "A página recusou a conexão.", type: "error" });
      };

      iframe.src = proxyUrl;
      
      if (addToHistory) {
          this.browserHistory.push(targetUrl);
          this.browserHistoryIndex = this.browserHistory.length - 1;
      }
      this.updateBrowserNavigation();
    }, 300);
  }
  browserBack() {
    if (this.browserHistoryIndex > 0) {
      this.browserHistoryIndex--;
      this.browserNavigate(this.browserHistory[this.browserHistoryIndex], false);
    }
  }
  browserForward() {
    if (this.browserHistoryIndex < this.browserHistory.length - 1) {
      this.browserHistoryIndex++;
      this.browserNavigate(this.browserHistory[this.browserHistoryIndex], false);
    }
  }
  updateBrowserNavigation() {
    const back = document.getElementById("backBtn");
    const fwd = document.getElementById("forwardBtn");
    if(back) back.disabled = this.browserHistoryIndex <= 0;
    if(fwd) fwd.disabled = this.browserHistoryIndex >= this.browserHistory.length - 1;
  }
  
  addBookmark() {
    const url = document.getElementById("addressBar").value;
    const title = prompt("Nome do favorito:", url);
    if (title && url) {
      this.bookmarks.push({ title, url });
      this.saveBookmarks();
      this.updateBookmarksList();
    }
  }
  showBookmarks() {
    const bs = document.getElementById("bookmarksSection");
    if(bs) bs.scrollIntoView({ behavior: "smooth" });
  }
  updateBookmarksList() {
    const list = document.getElementById("bookmarksList");
    if(!list) return;
    list.innerHTML = this.bookmarks.map((b, i) => `
          <div class="bookmark-item" data-url="${b.url}" data-index="${i}">
              <i class="fas fa-bookmark"></i>
              <span>${b.title}</span>
              <button>×</button>
          </div>`).join("");
    list.querySelectorAll(".bookmark-item").forEach((item) => {
      item.querySelector("span").addEventListener("click", () => this.browserNavigate(item.dataset.url));
      item.querySelector("button").addEventListener("click", () => {
        this.bookmarks.splice(Number.parseInt(item.dataset.index), 1);
        this.saveBookmarks(); this.updateBookmarksList();
      });
    });
  }

  shooterInit() { setTimeout(() => { this.loadDoom(); }, 500); }
  loadDoom() {
    const container = document.getElementById('dosbox');
    if (!container) return;
    container.innerHTML = '<canvas id="jsdos-canvas" style="width: 100%; height: 100%;"></canvas>';
    
    try {
        if (window.Dos) {
            window.dosInst = Dos(document.getElementById("jsdos-canvas"), {
                wdosboxUrl: "https://js-dos.com/6.22/current/wdosbox.js"
            }).ready((fs, main) => {
                fs.extract("https://js-dos.com/cdn/upload/DOOM-@evilution.zip").then(() => {
                    main(["-c", "cd DOOM", "-c", "DOOM.EXE"]).then((ci) => {
                        window.dosCommandInterface = ci;
                        this.addNotification({ title: 'DOOM', message: 'Jogo carregado! Pressione Enter.', type: 'success' });
                    });
                });
            });
        }
    } catch (error) { this.showDoomError(); }
  }
  showDoomError() {
    const box = document.getElementById('dosbox');
    if (box) box.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100%;background:#000;color:white;flex-direction:column;padding:40px;"><i class="fas fa-exclamation-triangle" style="font-size: 64px; color: #e74c3c; margin-bottom: 20px;"></i><button onclick="window.portfolioInstance.loadDoom()" style="padding:10px 20px;">Tentar Novamente</button></div>`;
  }
  stopShooterGame() {
    if (window.dosCommandInterface) { window.dosCommandInterface.exit(); window.dosCommandInterface = null; }
    const container = document.getElementById('dosbox');
    if (container) container.innerHTML = '';
  }

  loadSettings() {
    const defaults = { theme: "dark", transparency: 95, wallpaper: "default", customWallpaper: null, animations: true, systemNotifications: true, iconSize: 32, autoHideTaskbar: false, reduceAnimations: false, highContrast: false };
    try { const saved = localStorage.getItem("portfolio-settings"); return saved ? { ...defaults, ...JSON.parse(saved) } : defaults; } catch (e) { return defaults; }
  }
  saveSettings() { localStorage.setItem("portfolio-settings", JSON.stringify(this.settings)); }
  loadBookmarks() {
    try { return JSON.parse(localStorage.getItem("portfolio-bookmarks")) || [{ title: "Meu Portfolio", url: "https://portfolio.erickbreno.dev" }]; } 
    catch (e) { return [{ title: "Meu Portfolio", url: "https://portfolio.erickbreno.dev" }]; }
  }
  saveBookmarks() { localStorage.setItem("portfolio-bookmarks", JSON.stringify(this.bookmarks)); }
  
  applySettings() {
    document.body.className = "";
    if (this.settings.theme === "light") document.body.classList.add("theme-light");
    else if (this.settings.theme === "purple") document.body.classList.add("theme-purple");
    else if (this.settings.theme === "green") document.body.classList.add("theme-green");

    document.documentElement.style.setProperty("--glass-bg", `rgba(45, 45, 48, ${this.settings.transparency / 100})`);
    this.setWallpaper();
    document.getElementById("taskbar").classList.toggle("auto-hide", this.settings.autoHideTaskbar);
    document.body.classList.toggle("reduce-animations", this.settings.animations === false || this.settings.reduceAnimations);
    document.body.classList.toggle("high-contrast", this.settings.highContrast);
    document.documentElement.style.setProperty("--icon-size", `${this.settings.iconSize}px`);
  }

  setWallpaper() {
    let bg = "";
    switch (this.settings.wallpaper) {
      case "gradient1": bg = "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"; break;
      case "gradient2": bg = "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)"; break;
      case "gradient3": bg = "linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)"; break;
      case "solid": bg = "#2c3e50"; break;
      case "custom": bg = this.settings.customWallpaper ? `url(${this.settings.customWallpaper})` : `url('https://images6.alphacoders.com/115/thumb-1920-1152265.jpg')`; break;
      default: bg = `url('https://images6.alphacoders.com/115/thumb-1920-1152265.jpg')`;
    }
    document.body.style.background = bg;
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundPosition = "center center";
    document.body.style.backgroundRepeat = "no-repeat";
    document.body.style.backgroundAttachment = "fixed";
  }

  showSettingsSection(sectionId) {
    document.querySelectorAll(".settings-section").forEach((s) => s.classList.remove("active"));
    document.getElementById(`${sectionId}-section`).classList.add("active");
    document.querySelectorAll(".nav-item").forEach((i) => i.classList.remove("active"));
    document.querySelector(`[data-section="${sectionId}"]`).classList.add("active");
  }

  changeTheme(theme) {
    this.settings.theme = theme; this.saveSettings(); this.applySettings();
    document.querySelectorAll(".theme-option").forEach((o) => o.classList.toggle("active", o.dataset.theme === theme));
  }

  changeWallpaper(wallpaper) {
    this.settings.wallpaper = wallpaper; this.saveSettings(); this.applySettings();
    document.querySelectorAll(".wallpaper-option").forEach((o) => o.classList.toggle("active", o.dataset.wallpaper === wallpaper));
    const custom = document.getElementById("customWallpaperSection");
    if(custom) custom.style.display = wallpaper === "custom" ? "block" : "none";
  }

  uploadWallpaper(input) {
    const file = input.files[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => { this.settings.customWallpaper = e.target.result; this.changeWallpaper("custom"); };
      reader.readAsDataURL(file);
    }
  }

  changeTransparency(value) {
    this.settings.transparency = Number.parseInt(value); this.saveSettings(); this.applySettings();
    document.getElementById("transparencyValue").textContent = `${value}%`;
  }
  changeIconSize(size) {
    this.settings.iconSize = Number.parseInt(size); this.saveSettings(); this.applySettings();
    document.getElementById("iconSizeValue").textContent = `${size}px`;
  }
  toggleSetting(key, value) { this.settings[key] = value; this.saveSettings(); this.applySettings(); }
  resetAllSettings() {
    if (confirm("Tem certeza que deseja restaurar todas as configurações para os valores padrão? A página será recarregada.")) {
      localStorage.clear(); location.reload();
    }
  }

  detectSystemSpecs() {
    const p = document.getElementById("processorInfo");
    const m = document.getElementById("memoryInfo");
    const r = document.getElementById("resolutionInfo");
    if(p) p.textContent = navigator.hardwareConcurrency ? `${navigator.hardwareConcurrency} cores` : "Não disponível";
    if(m) m.textContent = navigator.deviceMemory ? `${navigator.deviceMemory} GB (aprox.)` : "Não disponível";
    if(r) r.textContent = `${screen.width} x ${screen.height}`;
  }
  
  handleContactForm(e) {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalHtml = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) { submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...'; submitBtn.disabled = true; }
    if (!window.emailjs || typeof window.emailjs.sendForm !== 'function') {
      alert('Falha ao carregar o EmailJS.');
      if (submitBtn) { submitBtn.innerHTML = originalHtml || '<i class="fas fa-paper-plane"></i> Enviar Mensagem'; submitBtn.disabled = false; }
      return;
    }
    window.emailjs.sendForm('service_glfu4ak', 'template_g9boo8j', form)
      .then(() => {
        alert('Mensagem enviada com sucesso!'); form.reset();
        this.addNotification({ title: 'Mensagem Enviada', message: 'Sua mensagem foi enviada com sucesso!', type: 'success' });
      }).catch((error) => {
        console.error('EmailJS error:', error); alert('Falha ao enviar a mensagem. Tente novamente mais tarde.');
        this.addNotification({ title: 'Erro no envio', message: 'Não foi possível enviar sua mensagem.', type: 'info' });
      }).then(() => {
        if (submitBtn) { submitBtn.innerHTML = originalHtml || '<i class="fas fa-paper-plane"></i> Enviar Mensagem'; submitBtn.disabled = false; }
      });
  }
  
  skillsInit() { setTimeout(() => { document.querySelectorAll(".skill-progress").forEach((bar, i) => { setTimeout(() => (bar.style.width = `${bar.dataset.width}%`), i * 50); }); }, 300); }
  filterProjects(filter) {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b.dataset.filter === filter));
    document.querySelectorAll(".project-card").forEach((p) => { p.style.display = filter === "all" || p.dataset.category === filter ? "flex" : "none"; });
  }
  searchStartMenu(query) {
    const q = query.toLowerCase();
    document.querySelectorAll(".start-app").forEach((app) => {
      const name = app.querySelector("span").textContent.toLowerCase();
      app.style.display = name.includes(q) ? "flex" : "none";
    });
    document.querySelectorAll(".app-category").forEach((cat) => {
      cat.style.display = cat.querySelectorAll('.start-app[style*="flex"]').length > 0 ? "block" : "none";
    });
  }
  addNotification({ title, message, type = "info" }) {
    if (!this.settings.systemNotifications) return;
    const list = document.querySelector(".notifications-list");
    const item = document.createElement("div");
    item.className = "notification-item";
    const icon = type === "success" ? "fa-check-circle" : (type === "error" ? "fa-exclamation-triangle" : "fa-info-circle");
    item.innerHTML = `<div class="notification-icon"><i class="fas ${icon}"></i></div><div class="notification-content"><h4>${title}</h4><p>${message}</p><span class="notification-time">${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span></div>`;
    if(list) {
        list.prepend(item);
        if (list.children.length > 5) list.lastChild.remove();
    }
  }
  clearNotifications() {
    const list = document.querySelector(".notifications-list");
    if(list) list.innerHTML = "";
  }
}

// =======================================================
// EXPORTAÇÃO GLOBAL OBRIGATÓRIA (SOLUÇÃO DOS ERROS DE CLIQUE)
// =======================================================
window.showPowerMenuWindow = () => { const p = document.getElementById('power-menu-window'); if (p) p.classList.add('active'); };
window.closePowerMenuWindow = () => { const p = document.getElementById('power-menu-window'); if (p) p.classList.remove('active'); };
window.shutdownSystem = () => {
    window.closePowerMenuWindow();
    const powerOffScreen = document.getElementById('power-off-screen');
    if (!powerOffScreen) return;
    powerOffScreen.style.display = 'flex';
    document.querySelector('.desktop').style.display = 'none';
    document.getElementById('taskbar').style.display = 'none';
    setTimeout(() => {
        powerOffScreen.innerHTML = `
            <div style="text-align: center;">
                <i class="fas fa-power-off" style="font-size: 64px; color: #e74c3c; margin-bottom: 30px;"></i>
                <p style="font-size: 24px; margin-bottom: 15px;">Sistema desligado</p>
                <button onclick="powerOnSystem()" style="background: #0078d4; color: white; border: none; padding: 15px 40px; font-size: 18px; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 10px;">
                    Ligar Sistema
                </button>
            </div>
        `;
        document.body.style.background = '#000';
    }, 2000);
};
window.powerOnSystem = () => {
    const powerOffScreen = document.getElementById('power-off-screen');
    const bootScreen = document.getElementById('boot-screen');
    powerOffScreen.style.display = 'none'; bootScreen.style.display = 'flex'; document.body.style.background = '';
    setTimeout(() => {
        bootScreen.style.display = 'none'; document.querySelector('.desktop').style.display = 'block';
        document.getElementById('taskbar').style.display = 'flex';
        if (window.portfolioInstance) window.portfolioInstance.showWelcomeNotification();
    }, 3000);
};
window.restartSystem = () => {
    window.closePowerMenuWindow();
    const powerOffScreen = document.getElementById('power-off-screen');
    document.querySelector('.desktop').style.display = 'none'; document.getElementById('taskbar').style.display = 'none';
    powerOffScreen.style.display = 'flex';
    powerOffScreen.innerHTML = `<div style="text-align: center;"><i class="fas fa-redo" style="font-size: 48px; margin-bottom: 20px;"></i><p>Reiniciando...</p></div>`;
    setTimeout(() => { location.reload(); }, 2000);
};
window.sleepSystem = () => {
    window.closePowerMenuWindow();
    const sleepOverlay = document.createElement('div');
    sleepOverlay.id = 'sleep-overlay';
    sleepOverlay.style.cssText = `position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: #000; z-index: 99999; display: flex; align-items: center; justify-content: center; flex-direction: column; color: white; cursor: pointer;`;
    sleepOverlay.innerHTML = `<i class="fas fa-moon" style="font-size: 64px; margin-bottom: 20px;"></i><p>Suspensão</p>`;
    sleepOverlay.addEventListener('click', () => { sleepOverlay.remove(); });
    document.body.appendChild(sleepOverlay);
};
window.toggleDoomFullscreen = () => {
    const canvas = document.getElementById('jsdos-canvas');
    
    if (!canvas) {
        alert("O jogo precisa estar rodando para entrar em tela cheia.");
        return;
    }
    
    // Suporte cross-browser para Tela Cheia nativa
    if (canvas.requestFullscreen) {
        canvas.requestFullscreen();
    } else if (canvas.webkitRequestFullscreen) { /* Safari */
        canvas.webkitRequestFullscreen();
    } else if (canvas.msRequestFullscreen) { /* IE11 */
        canvas.msRequestFullscreen();
    }
};
window.clearCalculator = () => window.portfolioInstance?.calcClear();
window.clearEntry = () => window.portfolioInstance?.calcClearEntry();
window.backspace = () => window.portfolioInstance?.calcBackspace();
window.inputNumber = (num) => window.portfolioInstance?.calcInputNumber(num);
window.inputOperator = (op) => window.portfolioInstance?.calcInputOperator(op);
window.inputDecimal = () => window.portfolioInstance?.calcInputDecimal();
window.calculate = () => window.portfolioInstance?.calcCalculate();

window.newNote = () => window.portfolioInstance?.notepadNew();
window.saveNote = () => window.portfolioInstance?.notepadSave();
window.openNote = () => window.portfolioInstance?.notepadOpen();
window.changeFontSize = (size) => window.portfolioInstance?.notepadChangeFontSize(size);
window.toggleBold = () => window.portfolioInstance?.notepadToggleBold();
window.toggleItalic = () => window.portfolioInstance?.notepadToggleItalic();

window.browserBack = () => window.portfolioInstance?.browserBack();
window.browserForward = () => window.portfolioInstance?.browserForward();
window.browserRefresh = () => window.portfolioInstance?.browserNavigate();
window.navigateToUrl = () => window.portfolioInstance?.browserNavigate();
window.navigateToSite = (url) => window.portfolioInstance?.browserNavigate(url);
window.addBookmark = () => window.portfolioInstance?.addBookmark();
window.showBookmarks = () => window.portfolioInstance?.showBookmarks();
window.removeBookmark = (btn) => btn.closest(".bookmark-item").remove();
window.handleAddressBarEnter = (e) => { if (e.key === "Enter") window.navigateToUrl(); };

window.newMinesweeperGame = () => window.portfolioInstance?.newMinesweeperGame();
window.changeDifficulty = () => window.portfolioInstance?.changeDifficulty();

window.changeTheme = (theme) => window.portfolioInstance?.changeTheme(theme);
window.changeWallpaper = (wallpaper) => window.portfolioInstance?.changeWallpaper(wallpaper);
window.changeTransparency = (value) => window.portfolioInstance?.changeTransparency(value);
window.changeIconSize = (size) => window.portfolioInstance?.changeIconSize(size);
window.toggleAnimations = (enabled) => window.portfolioInstance?.toggleSetting("animations", enabled);
window.toggleAutoHideTaskbar = (enabled) => window.portfolioInstance?.toggleSetting("autoHideTaskbar", enabled);
window.toggleReduceAnimations = (enabled) => window.portfolioInstance?.toggleSetting("reduceAnimations", enabled);
window.toggleHighContrast = (enabled) => window.portfolioInstance?.toggleSetting("highContrast", enabled);
window.toggleSystemNotifications = (enabled) => window.portfolioInstance?.toggleSetting("systemNotifications", enabled);
window.toggleNotificationSounds = (enabled) => window.portfolioInstance?.toggleSetting("notificationSounds", enabled);
window.toggleLockScreenNotifications = (enabled) => window.portfolioInstance?.toggleSetting("lockScreenNotifications", enabled);
window.uploadWallpaper = (input) => window.portfolioInstance?.uploadWallpaper(input);
window.resetAllSettings = () => window.portfolioInstance?.resetAllSettings();
window.clearAllNotifications = () => window.portfolioInstance?.clearNotifications();
window.searchStartMenu = (query) => window.portfolioInstance?.searchStartMenu(query);