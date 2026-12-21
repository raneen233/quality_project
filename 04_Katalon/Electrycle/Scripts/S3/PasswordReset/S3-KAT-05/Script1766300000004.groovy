import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-05 | Password reset | different AND short passwords: the mismatch message wins (checked first)
try {
	def u = U.registerUser('kat05')
	U.startReset(u.email)
	U.fillStep2('abc', 'abd')
	U.waitShow(U.err('Passwords do not match ❌'))
	WebUI.verifyElementNotPresent(U.err('Password must be at least 6 characters ❌'), 2)
	U.shot('S3-KAT-05')
} finally {
	U.closeAndCleanup()
}
