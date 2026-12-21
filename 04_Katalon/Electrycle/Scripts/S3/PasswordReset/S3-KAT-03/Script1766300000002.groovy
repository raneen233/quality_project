import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-03 | Password reset | unregistered email shows Email not found and stays on step 1
try {
	U.openFresh('/forgot-password')
	WebUI.setText(U.EMAIL, 'ghost.user@example.org')
	WebUI.click(U.NEXT_BTN)
	U.waitShow(U.err('Email not found ❌'))
	WebUI.verifyElementPresent(U.step('Enter your registered email'), 5)
	WebUI.verifyElementNotPresent(U.NEW_PW, 2)
	U.shot('S3-KAT-03')
} finally {
	U.closeAndCleanup()
}
