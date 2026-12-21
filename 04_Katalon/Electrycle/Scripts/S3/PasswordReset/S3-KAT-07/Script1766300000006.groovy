import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-07 | Password reset | valid partition: a 39-character password has no upper limit and is saved
try {
	def u = U.registerUser('kat07')
	String longPw = ('Ab1' * 13)
	U.startReset(u.email)
	U.fillStep2(longPw, longPw)
	U.expectAlert('Password reset successfully ✅')
	U.waitShow(U.LOGIN_BTN)
	U.check(U.apiLogin(u.email, longPw).status == 200, 'the long password was not saved')
	U.shot('S3-KAT-07')
} finally {
	U.closeAndCleanup()
}
