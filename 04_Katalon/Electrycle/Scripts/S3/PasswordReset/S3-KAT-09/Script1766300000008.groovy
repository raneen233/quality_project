import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-09 | Password reset | the Login link at the bottom of the page opens /login
try {
	U.openFresh('/forgot-password')
	WebUI.click(U.xp("//a[@href='/login'][normalize-space()='Login']"))
	U.waitShow(U.LOGIN_BTN)
	U.expectUrl('/login')
	U.shot('S3-KAT-09')
} finally {
	U.closeAndCleanup()
}
