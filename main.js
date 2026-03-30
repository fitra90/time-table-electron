const { app, BrowserWindow, ipcMain, Notification, Tray, Menu } = require('electron')
const path = require('path')
const fs = require('fs')

// Set App User Model ID for Windows notifications
if (process.platform === 'win32') {
  app.setAppUserModelId('com.timereminder.app')
}

let mainWindow
let tray = null
let checkInterval

// Path to store tasks.json
const userDataPath = app.getPath('userData')
const tasksFilePath = path.join(userDataPath, 'tasks.json')
const settingsFilePath = path.join(userDataPath, 'settings.json')

// Helper function to read settings
const getSettings = () => {
  try {
    if (fs.existsSync(settingsFilePath)) {
      return JSON.parse(fs.readFileSync(settingsFilePath, 'utf-8'))
    }
    return { startupAsked: false, runAtStartup: false }
  } catch (error) {
    return { startupAsked: false, runAtStartup: false }
  }
}

// Helper function to save settings
const saveSettings = (settings) => {
  try {
    fs.writeFileSync(settingsFilePath, JSON.stringify(settings, null, 2))

    // Fix: usage of correct path validation
    let executablePath = process.execPath
    if (!app.isPackaged) {
      // Try to find the built executable in dist folders
      const possiblePaths = [
        path.join(__dirname, 'dist_v2', 'win-unpacked', 'Time Reminder.exe'),
        path.join(__dirname, 'dist', 'win-unpacked', 'Time Reminder.exe')
      ]

      for (const p of possiblePaths) {
        if (fs.existsSync(p)) {
          executablePath = p
          break
        }
      }
    }

    // Apply startup setting
    app.setLoginItemSettings({
      openAtLogin: settings.runAtStartup,
      path: executablePath,
      args: [] // Ensure no development args are passed
    })
    return true
  } catch (error) {
    console.error("Error saving settings:", error)
    return false
  }
}

// Helper function to read tasks
const getTasks = () => {
  try {
    if (!fs.existsSync(tasksFilePath)) {
      // Check if seed file exists in project root
      const seedPath = path.join(__dirname, 'tasks.json');
      if (fs.existsSync(seedPath)) {
        fs.copyFileSync(seedPath, tasksFilePath);
      }
    }

    if (fs.existsSync(tasksFilePath)) {
      const data = fs.readFileSync(tasksFilePath, 'utf-8')
      return JSON.parse(data)
    }
    return []
  } catch (error) {
    console.error('Error reading tasks:', error)
    return []
  }
}

// Helper function to save tasks
const saveTasks = (tasks) => {
  try {
    fs.writeFileSync(tasksFilePath, JSON.stringify(tasks, null, 2))
    return true
  } catch (error) {
    console.error('Error saving tasks:', error)
    return false
  }
}

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    },
    title: 'Time Reminder',
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'clock.png')
  })

  // Prevent app from quitting when window is closed
  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault()
      mainWindow.hide()
    }
    return false
  })

  mainWindow.loadFile('index.html')
}

// Check for current task changes
let lastNotifiedTaskId = null

const checkSchedule = () => {
  const now = new Date()
  const day = now.getDay() // 0-6 (Sun-Sat)
  const currentHour = now.getHours().toString().padStart(2, '0')
  const currentMinute = now.getMinutes().toString().padStart(2, '0')
  const currentTime = `${currentHour}:${currentMinute}`

  const tasks = getTasks()

  // Find task that starts at current time
  const activeTask = tasks.find(t => {
    // Check if task handles current day
    if (t.days && !t.days.includes(day)) return false
    return isTimeInRange(currentTime, t.start, t.end)
  })

  if (activeTask) {
    if (activeTask.start === currentTime && lastNotifiedTaskId !== activeTask.id) {
      showNotification(activeTask.task)
      lastNotifiedTaskId = activeTask.id
    }
  } else {
    lastNotifiedTaskId = null
  }
}

function isTimeInRange(current, start, end) {
  return current >= start && current < end
}

const showNotification = (taskName) => {
  // Show system notification
  new Notification({
    title: 'Time Shift!',
    body: `It's time for: ${taskName}`,
    silent: true
  }).show()

  // Show window if hidden and restore if minimized
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.show()
    mainWindow.focus()
    // Send alarm to renderer
    mainWindow.webContents.send('play-alarm', taskName)
  }
}

app.whenReady().then(() => {
  // IPC Handlers
  ipcMain.handle('get-tasks', () => getTasks())
  ipcMain.handle('save-tasks', (event, tasks) => saveTasks(tasks))
  ipcMain.handle('get-settings', () => getSettings())
  ipcMain.handle('save-settings', (event, settings) => saveSettings(settings))

  // Re-apply settings on startup to ensure correct executable path is registered
  saveSettings(getSettings())

  // Create Tray
  const iconPath = path.join(__dirname, 'clock.png')
  tray = new Tray(iconPath)
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show App', click: () => {
        if (mainWindow) {
          if (mainWindow.isMinimized()) mainWindow.restore()
          mainWindow.show()
        }
      }
    },
    {
      label: 'Quit', click: () => {
        app.isQuitting = true;
        app.quit()
      }
    }
  ])
  tray.setToolTip('Time Reminder')
  tray.setContextMenu(contextMenu)
  tray.on('double-click', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.show()
    }
  })

  createWindow()

  // Start background interval (every 10 seconds)
  checkInterval = setInterval(checkSchedule, 10000)
  // Check immediately
  checkSchedule()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
    else mainWindow.show()
  })
})

app.on('before-quit', () => {
  app.isQuitting = true
})

app.on('window-all-closed', () => {
  // Do nothing, keep running in background
})
