import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-19 | Admin bookings | a booking whose service does not exist shows a dash in the Service column
try {
	String n = U.name('K19')
	U.newBooking(n, '01012345678', null, U.GHOST_ID)
	U.openFresh('/managebooking')
	U.waitShow(U.xp("//tbody/tr[td[1][normalize-space()='" + n + "']]/td[3][normalize-space()='—']"))
	U.shot('S3-KAT-19')
} finally {
	U.closeAndCleanup()
}
