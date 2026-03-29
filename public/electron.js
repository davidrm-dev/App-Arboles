const { app, BrowserWindow } = require('electron');
const path = require('path');
const isDev = !app.isPackaged; // Simplificado para evitar problemas con la dependencia en el asar

/**
 * Crea la ventana principal de la aplicación Electron.
 * Se configura con un tamaño inicial y soporte para integrarse con React.
 */
function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false // Simplificado para este caso práctico
    },
    backgroundColor: '#0a0a0a' // Negro carbón según requerimiento
  });

  // En desarrollo carga de localhost, en producción carga el build de React
  const startUrl = isDev 
    ? 'http://localhost:3000' 
    : `file://${path.join(__dirname, '../build/index.html')}`;

  mainWindow.loadURL(startUrl);

  // Ocultar el menú superior en Windows/Linux para un look más limpio
  mainWindow.setMenuBarVisibility(false);
}

// Evento que se dispara cuando Electron está listo para crear ventanas
app.whenReady().then(createWindow);

// Evento para cerrar la app cuando todas las ventanas se cierran (excepto en macOS)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
