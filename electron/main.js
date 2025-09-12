const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const { guttmannDelete } = require("./guttmann");

function createWindow() {
	const win = new BrowserWindow({
		width: 600,
		height: 400,
		webPreferences: {
			preload: path.join(__dirname, "preload.js"),
		},
	});
	win.loadFile(path.join(__dirname, "../frontend/index.html"));
}

app.whenReady().then(() => {
	createWindow();

	ipcMain.handle("select-file", async () => {
		const { canceled, filePaths } = await dialog.showOpenDialog({
			properties: ["openFile"],
		});
		return canceled ? null : filePaths[0];
	});

	ipcMain.handle("delete-file", async (event, filePath) => {
		try {
			await guttmannDelete(filePath, (current, total) => {
				console.log(`Progress: ${current}/${total}`);
				event.sender.send("delete-progress", { current, total });
			});
			return { success: true };
		} catch (err) {
			return { success: false, error: err.message };
		}
	});
});

app.on("window-all-closed", () => {
	if (process.platform !== "darwin") app.quit();
});
