import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-10 | Password reset | after a reset the OLD password is rejected by the login page
try {
	def u = U.registerUser('kat10')
	U.check(U.apiReset(u.email, 'KatPass12').status == 200, 'setup: reset failed')
	U.openFresh('/login')
	WebUI.setText(U.EMAIL, u.email)
	WebUI.setText(U.LOGIN_PW, u.password)
	WebUI.click(U.LOGIN_BTN)
	U.waitShow(U.err('Wrong password ❌'))
	U.expectUrl('/login')
	U.check(U.js("return window.localStorage.getItem('token')") == null, 'a token was stored for a wrong password')
	U.shot('S3-KAT-10')
} finally {
	U.closeAndCleanup()
}
