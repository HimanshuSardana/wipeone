const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const fs = require("fs");
const { guttmannDelete } = require("./guttmann");
const { buildCertificate } = require("./cert");
const {
	signCertificate,
	getPublicKeyPath,
	verifyCertificate,
} = require("./cryptoUtils");

function createWindow() {
	const win = new BrowserWindow({
		width: 600,
		height: 400,
		frame: false,
		webPreferences: {
			preload: path.join(__dirname, "preload.js"),
		},
	});
	win.loadFile(path.join(__dirname, "../frontend/index.html"));
}

app.whenReady().then(() => {
	createWindow();

	// IPC handlers
	ipcMain.handle("select-file", async () => {
		const { canceled, filePaths } = await dialog.showOpenDialog({
			properties: ["openFile"],
		});
		if (canceled || filePaths.length === 0) {
			return null;
		}
		return filePaths[0];
	});

	ipcMain.handle("delete-file", async (event, filePath) => {
		try {
			const auditTrail = [];
			await guttmannDelete(filePath, (current, total) => {
				const msg = `Overwrite pass ${current} of ${total}`;
				console.log(msg);
				auditTrail.push({ ts: new Date().toISOString(), msg });
				event.sender.send("delete-progress", { current, total });
			});

			const result = { status: "success", log: "File securely deleted" };
			const cert = buildCertificate({
				operator: "WipeOne User",
				deviceNode: filePath,
				methodName: "guttmannDelete",
				auditTrail,
				result,
			});

			const signature = signCertificate(cert);
			const signedCert = {
				certificate: cert,
				signature: signature,
			};

			const certDir = path.join(app.getPath("userData"), "certificates");
			if (!fs.existsSync(certDir)) {
				fs.mkdirSync(certDir, { recursive: true });
			}
			const certPath = path.join(certDir, `wipe-${cert.wipe_id}.json`);
			fs.writeFileSync(certPath, JSON.stringify(signedCert, null, 2));

			const publicKeyPath = getPublicKeyPath();

			return { success: true, certPath, publicKeyPath };
		} catch (err) {
			return { success: false, error: err.message };
		}
	});

	ipcMain.handle("verify-signature", async (event, certContent, keyContent) => {
		return verifyCertificate(certContent, keyContent);
	});
});

app.on("window-all-closed", () => {
	if (process.platform !== "darwin") app.quit();
});
