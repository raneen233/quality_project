import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-06 | Password reset | extreme low value: 1-character password is rejected by the page
try {
	def u = U.registerUser('kat06')
	U.startReset(u.email)
	U.fillStep2('a', 'a')
	U.waitShow(U.err('Password must be at least 6 characters ❌'))
	WebUI.verifyElementPresent(U.step('Set your new password'), 5)
	U.shot('S3-KAT-06')
} finally {
	U.closeAndCleanup()
}
