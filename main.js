const {app, BrowserWindow,  ipcMain } = require('electron')
const path = require('path')
var mysql = require('mysql');
var jsdom = require('jsdom');
$ = require('jquery')(new jsdom.JSDOM().window);

var connection = mysql.createConnection({
  host     : 'localhost',
  user     : 'root',
  password : "Codetej",
  database : 'salemanagementapp'
});

connection.connect();

var sql = 'SELECT * FROM `User`';

connection.query(sql, function (error, results, fields) {
  if (error) console.log(error.code);
  else {
      //console.log(results);
      
      $('#resultDiv').text(results[0].Username); //emp_name is column name in your database
  }
 });

function createWindow () {
  const mainWindow = new BrowserWindow({
    width: 1920,
    height: 1080,
    webPreferences:{
      nodeIntegration: true,
      contextIsolation: false,
    }
  })

 

  mainWindow.loadFile('src/dashboard.html')
}

app.whenReady().then(() => {
  createWindow()
  
  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit()
})

var mainProcessVars = {
  somevar: "name",
  anothervar: 33
}

ipcMain.on('variable-request', function (event, arg) {
  event.sender.send('variable-reply', [mainProcessVars[arg[0]], mainProcessVars[arg[1]]]);
});
