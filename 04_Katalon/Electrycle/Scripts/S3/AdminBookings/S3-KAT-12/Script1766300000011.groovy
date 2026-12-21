import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-12 | Admin bookings | a new booking is listed with its name, phone, service name and status Pending
try {
	String n = U.name('K12')
	U.newBooking(n, '01055556666')
	U.openFresh('/managebooking')
	U.waitShow(U.rowWith(n, '01055556666', U.service().name, 'Pending'))
	U.shot('S3-KAT-12')
} finally {
	U.closeAndCleanup()
}
