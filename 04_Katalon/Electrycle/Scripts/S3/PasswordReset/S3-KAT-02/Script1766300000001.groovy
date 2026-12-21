import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-02 | Password reset | boundary: new password of exactly 6 characters (min) is accepted and saved
try {
	def u = U.registerUser('kat6')
	U.startReset(u.email)
	WebUI.verifyElementPresent(U.step('Set your new password'), 5)
	U.fillStep2('abcdef', 'abcdef')
	U.expectAlert('Password reset successfully ✅')
	U.waitShow(U.LOGIN_BTN)
	U.expectUrl('/login')
	U.check(U.apiLogin(u.email, 'abcdef').status == 200, 'the new password was not saved')
	U.shot('S3-KAT-02')
} finally {
	U.closeAndCleanup()
}
