const crypto = require("crypto");

/**
 * Build a wipe certificate JSON object.
 *
 * @param {Object} options
 * @param {string} options.operator - Name of the operator performing the wipe.
 * @param {string} options.deviceNode - Device node or path (e.g. "test-dir:/tmp/testwipe").
 * @param {string} options.methodName - Name of the wipe method (e.g. "erase_directory").
 * @param {Array}  options.auditTrail - Array of { ts, msg } audit log entries.
 * @param {Object} options.result - Result object with status + log.
 *
 * @returns {Object} - Certificate JSON object
 */
function buildCertificate({
	operator = "Unknown",
	deviceNode = "",
	methodName = "erase_directory",
	auditTrail = [],
	result = { status: "unknown", log: "" },
}) {
	return {
		wipe_id: crypto.randomUUID(),
		timestamp_utc: new Date().toISOString(),
		operator,
		device: {
			device_node: deviceNode,
		},
		method: {
			name: methodName,
		},
		audit_trail: auditTrail,
		result: result,
	};
}

module.exports = { buildCertificate };
