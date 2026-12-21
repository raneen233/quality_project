import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-04 | Password reset | both password fields empty are blocked by the required fields on step 2
try {
	def u = U.registerUser('kat04')
	U.startReset(u.email)
	WebUI.click(U.RESET_BTN)
	String msg = U.js("return document.querySelector('input[placeholder=\"New Password\"]').validationMessage")
	U.check(msg != null && msg.length() > 0, 'no validation message on the empty password field')
	WebUI.verifyElementPresent(U.step('Set your new password'), 5)
	U.expectUrl('/forgot-password')
	U.shot('S3-KAT-04')
} finally {
	U.closeAndCleanup()
}
