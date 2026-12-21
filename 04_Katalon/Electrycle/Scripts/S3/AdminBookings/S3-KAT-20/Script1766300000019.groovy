import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-20 | Admin bookings | Logout in the admin sidebar goes to /login and clears the stored session
try {
	U.openFresh('/managebooking')
	WebUI.executeJavaScript("window.localStorage.setItem('token','kat-test-token'); window.localStorage.setItem('loggedInUser', JSON.stringify({role:'admin'}))", null)
	U.waitShow(U.LOGOUT_LINK)
	WebUI.click(U.LOGOUT_LINK)
	U.waitShow(U.LOGIN_BTN)
	U.expectUrl('/login')
	String token = U.js("return window.localStorage.getItem('token')")
	U.check(token == null, 'the token is still stored after Logout: ' + token)
	U.shot('S3-KAT-20')
} finally {
	U.closeAndCleanup()
}
