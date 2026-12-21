import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-01 | Password reset | valid email and valid new password (8 characters): alert, redirect, password saved
try {
	def u = U.registerUser('katflow')
	U.startReset(u.email)
	WebUI.verifyElementPresent(U.step('Set your new password'), 5)
	U.fillStep2('KatPass12', 'KatPass12')
	U.expectAlert('Password reset successfully ✅')
	U.waitShow(U.LOGIN_BTN)
	U.expectUrl('/login')
	U.check(U.apiLogin(u.email, 'KatPass12').status == 200, 'the new password was not saved')
	U.shot('S3-KAT-01')
} finally {
	U.closeAndCleanup()
}
