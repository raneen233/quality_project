import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-08 | Password reset | email without a dot after @ is accepted by the browser but not found
try {
	U.openFresh('/forgot-password')
	WebUI.setText(U.EMAIL, 'abc@test')
	WebUI.click(U.NEXT_BTN)
	U.waitShow(U.err('Email not found ❌'))
	WebUI.verifyElementNotPresent(U.NEW_PW, 2)
	U.shot('S3-KAT-08')
} finally {
	U.closeAndCleanup()
}
