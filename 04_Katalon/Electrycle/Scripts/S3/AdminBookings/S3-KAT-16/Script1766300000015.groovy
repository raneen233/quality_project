import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-16 | Admin bookings | bookings of two different users are both listed
try {
	String n1 = U.name('K16a')
	String n2 = U.name('K16b')
	Map other = U.registerUser('katb')
	U.newBooking(n1)
	U.newBooking(n2, '01012345678', other)
	U.openFresh('/managebooking')
	U.waitShow(U.row(n1))
	U.waitShow(U.row(n2))
	U.shot('S3-KAT-16')
} finally {
	U.closeAndCleanup()
}
