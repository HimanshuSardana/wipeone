const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { app } = require("electron");

const KEY_DIR = path.join(app.getPath("userData"), "keys");
const PRIVATE_KEY_PATH = path.join(KEY_DIR, "private.pem");
const PUBLIC_KEY_PATH = path.join(KEY_DIR, "public.pem");

function ensureKeyPair() {
	if (!fs.existsSync(KEY_DIR)) fs.mkdirSync(KEY_DIR, { recursive: true });

	// Generate only if keys don’t exist
	if (!fs.existsSync(PRIVATE_KEY_PATH) || !fs.existsSync(PUBLIC_KEY_PATH)) {
		const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
			modulusLength: 2048,
			publicKeyEncoding: { type: "spki", format: "pem" },
			privateKeyEncoding: { type: "pkcs8", format: "pem" },
		});

		fs.writeFileSync(PRIVATE_KEY_PATH, privateKey);
		fs.writeFileSync(PUBLIC_KEY_PATH, publicKey);
	}
}

function signCertificate(certObj) {
	ensureKeyPair();
	const privateKey = fs.readFileSync(PRIVATE_KEY_PATH, "utf8");

	const sign = crypto.createSign("SHA256");
	sign.update(JSON.stringify(certObj));
	sign.end();

	const signature = sign.sign(privateKey, "base64");
	return signature;
}

function getPublicKeyPath() {
	ensureKeyPair();
	return PUBLIC_KEY_PATH;
}

function verifyCertificate(signedCertContent, publicKey) {
  try {
    const signedCert = JSON.parse(signedCertContent);
    const { certificate, signature } = signedCert;

    const verify = crypto.createVerify('SHA256');
    verify.update(JSON.stringify(certificate));
    verify.end();

    return verify.verify(publicKey, signature, 'base64');
  } catch (error) {
    console.error("Verification error:", error);
    return false;
  }
}

module.exports = {
	ensureKeyPair,
	signCertificate,
	getPublicKeyPath,
	verifyCertificate,
};
